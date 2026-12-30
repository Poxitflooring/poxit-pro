/**
 * PoxitCrmDaily.gs  (Poxit CRM stages 2 to 5: the daily Outbox drafts)
 *
 * Lives in the quote sheet's Apps Script next to PoxitCrmSync.gs (uses its PXC_* helpers and
 * NOTION_TOKEN). Once a day it reads Clients and Jobs, the Invoices tab and the work calendar,
 * and DRAFTS texts into the Notion Outbox with Status Drafted. It never sends anything and never
 * approves anything: Dom approves each text in the phone app, then the Mac sends Approved rows.
 *
 *  - Payment reminder: final invoice still not ticked Paid PAY_DAYS after the job's last calendar
 *    day. The early payment discount (3% on contracts of $3,000 inc GST and up) ends at 11:59pm on
 *    the completion date, so a reminder always asks for the full amount on the invoice.
 *    A future Next follow up date on the row holds reminders until then.
 *  - Review request: on the completion day (or up to REVIEW_CATCHUP days after) for every homeowner,
 *    and for a business only when Review = Approved. Nudges on day 4 and day 10 once the request has
 *    been sent. Set Review to Received (or No) on the row to stop them.
 *  - Care Plan offer: 10 months after the job's last day (or the row's Care Plan check in date).
 *  - Past client check in: every 3 months after the job, carrying the news line in Script Property
 *    CRM_NEWS. No news line, no check in.
 *  - Contract and deposit check: GATE_DAYS before a booked start when the signed contract or the
 *    deposit is still missing.
 *  - Quote follow ups (Script Property CRM_FOLLOWUPS = on): day 3, 7, 14, 30, 60 and 90 counted from
 *    the day the quote was emailed (found in Gmail's sent mail), one at a time, never two within 2 days.
 *    A week after the day 90 message with no booking the row is set to Lost. No sent email and no
 *    Last contact date means no follow up, only a note.
 *  - Appointment confirmation: once per start date, for Booked rows with a start date ahead.
 *  - Appointment reminder: the day before the start, any day of the week, held until 4pm.
 *  - Calendar: a Booked row whose dates are only in the CRM gets its job event made in the calendar.
 *  - Christmas Day: nothing is drafted.
 *  - Refer a friend offer: homeowners only, once per job, 10am on day two (11am on a one day job). Only once
 *    the contract is signed, and never after the final invoice is raised, because the $100 per friend comes
 *    off that invoice. It is not on the quote (Dom, 30 Dec 2026). Script Property CRM_REFERRAL = off stops it.
 *  - Aftercare: on the last job day, thanks plus curing basics and that the final invoice is coming.
 *  - Site visit confirmation: up to 3 days before a calendar event with the client's name and
 *    "site visit", "measure", "quote visit" or "inspection" in the title (Lead or Quoted rows).
 *  - Review note (no draft): job finished 3+ days ago, final paid, Review not Approved.
 *  Rows with no mobile but an email get the email channel instead of a text.
 *
 * Every draft carries a tag in Why flagged, e.g. [auto pay INV-2026-072], so a second run on the
 * same day, or the next day, never drafts the same thing twice.
 *
 * Do not contact rows and anyone named Rosemary are never drafted, on any channel.
 * No bank details, TFN or API keys go in any text: reminders point to the invoice for payment details.
 *
 * Script Properties (optional): CRM_FOLLOWUPS (off), CRM_PAY_DAYS (3), CRM_GATE_DAYS (7),
 * CRM_CALENDAR (dominic@poxitflooring.com.au), CRM_FOLLOW_STEPS (3,7,14,30,60,90), CRM_FOLLOW_PROOF (on),
 * CRM_NEW_COPY (off: the per day follow up lines, review nudges and check ins wait for Dom's yes),
 * CRM_NEWS (the line every check in carries), CRM_CALENDAR_WRITE (on).
 *
 * Run PXD_dryRun first (logs what it would draft to the CRM Sync tab), then PXD_setup once.
 */

var PXD = {
  OUTBOX_DB: '435d7092f2e781bc8fe0fa2b83f9e1e4',
  CALENDAR: 'dominic@poxitflooring.com.au',
  REVIEW_LINK: 'https://g.page/r/CeyLbkWqNQ_hEBM/review',
  PAY_DAYS: 3,
  GATE_DAYS: 7,
  REVIEW_CATCHUP: 7,
  CARE_WINDOW: 60,
  FOLLOW_UP_MAX_AGE: 180,
  FOLLOW_STEPS: [3, 7, 14, 30, 60, 90],
  FOLLOW_GAP: 2,
  LOST_GRACE: 7,
  CARE_MONTHS: 10,
  CHECKIN_MONTHS: [3, 6, 9, 12, 15, 18, 21, 24],
  REMIND_AT: '16:00',
  REFERRAL_PER: 100,
  REFERRAL_MAX: 300,
  CALENDAR_AHEAD: 370,
  REPEAT_DAYS: 7,
  INVOICE_TERMS: 7,
  PHONE: '0478 495 995',
  EARLY_PAY_MIN: 3000,
  EARLY_PAY_PCT: 3,
  BUSINESS_WORDS: /\b(pty|ltd|inc|club|league|detailing|stone|tiles|constructions?|cafe|diner|gym|solar|kitchen|qld|group|services|homes|builders?|flooring|concrete|pools?|landscaping)\b/i
};

/* ------------------------------------------------------------------ entry points */

function PXD_run() { return PXD_go_(false); }
function PXD_dryRun() { return PXD_go_(true); }

/** Run once to switch quote follow ups on (or off) without touching Project Settings. */
function PXD_followUpsOn() { PropertiesService.getScriptProperties().setProperty('CRM_FOLLOWUPS', 'on'); Logger.log('Quote follow ups are ON'); return 'Quote follow ups are ON'; }
function PXD_followUpsOff() { PropertiesService.getScriptProperties().setProperty('CRM_FOLLOWUPS', 'off'); Logger.log('Quote follow ups are OFF'); return 'Quote follow ups are OFF'; }

/** Run once: installs the 6:40am daily trigger (Brisbane time). Asks for Calendar permission. */
function PXD_setup() {
  PXD_settings_(PropertiesService.getScriptProperties());
  CalendarApp.getCalendarById(PXD.CALENDAR);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'PXD_run') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('PXD_run').timeBased().everyDays(1).atHour(6).nearMinute(40).inTimezone('Australia/Brisbane').create();
  return 'Daily Outbox drafts set for about 6:40am. Quote follow ups are ' + (PXD_settings_(PropertiesService.getScriptProperties()).followUps ? 'ON' : 'OFF') + '.';
}

function PXD_go_(dry) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Another CRM job is running, try again in a minute.');
  try {
    var ctx = PXC_context_();
    ctx.dryRun = dry;
    var settings = PXD_settings_(ctx.props);
    var today = Utilities.formatDate(new Date(), 'Australia/Brisbane', 'yyyy-MM-dd');
    var pages = PXC_allPages_(ctx);
    var invoices = PXD_invoiceList_(ctx.ss.getSheetByName(CRM.INVOICES).getDataRange().getValues());
    var events = PXD_calendarEvents_(settings.calendar, today);
    var outbox = PXD_outboxRows_(ctx);
    var proof = (settings.followUps && settings.needProof) ? PXD_sentProof_(pages) : null;
    var plan = PXD_plan_({ pages: pages, invoices: invoices, events: events, outbox: outbox, today: today, settings: settings, proof: proof });
    plan.drafts.forEach(function (d) {
      PXC_log_(ctx, (dry ? 'would draft ' : 'draft ') + d.type, '', d.client + ' : ' + d.text + ' | ' + d.why);
      if (!dry) PXD_writeDraft_(ctx, d, today);
    });
    plan.notes.forEach(function (n) { PXC_log_(ctx, 'note', '', n); });
    plan.held.forEach(function (h) { PXC_log_(ctx, 'held', '', h); });
    (plan.lost || []).forEach(function (l) {
      PXC_log_(ctx, dry ? 'would mark Lost' : 'marked Lost', '', l.client + ' : ' + l.why);
      if (!dry) PXD_markLost_(ctx, l);
    });
    (plan.events || []).forEach(function (ev) {
      var write = !dry && settings.calendarWrite;
      PXC_log_(ctx, write ? 'added to calendar' : 'would add to calendar', '', ev.title + ' : ' + ev.start + ' to ' + ev.end);
      if (write) PXD_createEvent_(settings.calendar, ev);
    });
    PXC_log_(ctx, dry ? 'daily dry run' : 'daily run', '', JSON.stringify(plan.counts));
    return plan.counts;
  } finally {
    lock.releaseLock();
  }
}

function PXD_settings_(props) {
  var n = function (k, d) { var v = Number(props.getProperty(k)); return v > 0 ? v : d; };
  return {
    followUps: String(props.getProperty('CRM_FOLLOWUPS') || 'off').toLowerCase() === 'on',
    // Payment reminders moved to Xero (Dec 2026). Off unless Script Property CRM_PAYMENTS = on.
    payments: String(props.getProperty('CRM_PAYMENTS') || 'off').toLowerCase() === 'on',
    payDays: n('CRM_PAY_DAYS', PXD.PAY_DAYS),
    gateDays: n('CRM_GATE_DAYS', PXD.GATE_DAYS),
    followSteps: (function () { var a = String(props.getProperty('CRM_FOLLOW_STEPS') || '').split(',').map(Number).filter(function (x) { return x > 0; }); return a.length ? a : null; })(),
    needProof: String(props.getProperty('CRM_FOLLOW_PROOF') || 'on').toLowerCase() !== 'off',
    newCopy: String(props.getProperty('CRM_NEW_COPY') || 'off').toLowerCase() === 'on',
    referral: String(props.getProperty('CRM_REFERRAL') || 'on').toLowerCase() !== 'off',
    news: String(props.getProperty('CRM_NEWS') || '').trim(),
    calendarWrite: String(props.getProperty('CRM_CALENDAR_WRITE') || 'on').toLowerCase() !== 'off',
    calendar: props.getProperty('CRM_CALENDAR') || PXD.CALENDAR
  };
}

/* ------------------------------------------------------------------ the plan (pure, no Google calls) */

/**
 * input: { pages, invoices, events, outbox, today 'yyyy-mm-dd', settings }
 *   invoices: [{ no, key, type, due, date 'yyyy-mm-dd', paid, isVoid }]
 *   events:   [{ title, start 'yyyy-mm-dd', end 'yyyy-mm-dd' (last day, inclusive) }]
 *   outbox:   [{ why, status, sendOn 'yyyy-mm-dd' }]
 * returns { drafts: [...], notes: [...], held: [...], counts }
 */
// Stage names since 22 Dec: a finished job is Invoiced or Paid (Done on old rows); a locked in job is Booked or In progress.
function PXD_doneLike_(stage) { return stage === 'Done' || stage === 'Invoiced' || stage === 'Paid'; }
/** One key per person: the last 9 digits of the phone, else the email. '' when there is neither. */
function PXD_contactKey_(phone, email) {
  var d = String(phone || '').replace(/\D/g, '');
  if (d.length >= 9) return 'p' + d.slice(-9);
  var e = String(email || '').trim().toLowerCase();
  return e ? 'e' + e : '';
}
function PXD_bookedLike_(stage) { return stage === 'Booked' || stage === 'In progress'; }

function PXD_plan_(input) {
  var today = input.today, s = input.settings || {};
  var payDays = s.payDays || PXD.PAY_DAYS, gateDays = s.gateDays || PXD.GATE_DAYS;
  var tags = PXD_tagIndex_(input.outbox || []);
  var invByKey = {};
  (input.invoices || []).forEach(function (v) {
    if (v.isVoid || /void/i.test(v.type) || !/^PXT-\d+$/.test(v.key || '')) return;
    (invByKey[v.key] = invByKey[v.key] || []).push(v);
  });
  var drafts = [], notes = [], held = [], lost = [], newEvents = [];
  if (/-12-25$/.test(today)) {
    return { drafts: [], notes: ['Christmas Day: nothing drafted.'], held: [], lost: [], events: [], counts: { drafts: 0, held: 0, notes: 1 } };
  }
  var proof = input.proof || null;
  var followHist = {}, followContact = {}, followedNow = {};
  (input.outbox || []).forEach(function (r) {
    var m = String(r.why || '').match(/\[auto follow ([0-9a-z]+) [^\]]+\]/i);
    if (!m) return;
    (followHist[m[1]] = followHist[m[1]] || []).push(r);
    var k = PXD_contactKey_(r.sendTo, r.emailTo);
    if (k) (followContact[k] = followContact[k] || []).push(r);
  });

  function canDraft(tag, repeat) {
    var hits = tags[tag] || [];
    if (!hits.length) return true;
    if (!repeat) return false;
    return !hits.some(function (h) {
      if (h.status === 'Drafted' || h.status === 'Approved') return true;
      return h.sendOn && PXD_daysBetween_(h.sendOn, today) < repeat;
    });
  }

  (input.pages || []).forEach(function (p) {
    if (p.archived || p.in_trash) return;
    var title = PXC_title_(p);
    var stage = PXC_status_(p, 'Stage');
    if (PXC_isNeverContact_(title) || PXC_checkbox_(p, 'Do not contact')) return;
    if (stage === 'Lost') return;

    var keys = PXC_split_(PXC_text_(p, 'Quote key'));
    var invs = [];
    keys.forEach(function (k) { invs = invs.concat(invByKey[k] || []); });
    var dates = PXD_jobDates_(p, input.events || [], today);
    var base = { pageId: p.id, client: title, sendTo: PXC_phone_(p), first: PXD_firstName_(title), talkOften: PXC_checkbox_(p, 'Talk often'),
      email: PXC_email_(p), accounts: PXC_prop_(p, 'Accounts email').email || '' };
    var hold = PXC_date_(p, 'Next follow up');

    /* ---- payment reminders */
    var finals = invs.filter(function (v) { return /final|full payment|progress/i.test(v.type) && !v.paid; });
    if (finals.length && s.payments !== false) {
      var trigger = null, why;
      if (dates.end) {
        trigger = PXD_addDays_(dates.end, payDays);
        why = 'Final unpaid ' + payDays + ' days after the job\'s last day (' + PXD_nice_(dates.end) + (dates.source === 'calendar' ? ', from the calendar' : ', from the CRM job date') + ').';
      } else if (PXD_doneLike_(stage) || PXD_bookedLike_(stage)) {
        var latest = finals.map(function (v) { return v.date; }).filter(Boolean).sort().pop();
        if (latest) {
          trigger = PXD_addDays_(latest, 7 + payDays);
          why = 'No job date on file, so counted from the invoice date (' + PXD_nice_(latest) + ') plus 7 days to pay plus ' + payDays + '.';
        }
      }
      if (trigger && today >= trigger) {
        var total = PXC_number_(p, 'Quote total inc GST') || 0;
        var jobTotal = Math.max.apply(null, finals.map(function (v) { return v.jobTotal || 0; }).concat([total]));
        var early = jobTotal >= PXD.EARLY_PAY_MIN && dates.end
          ? ' Early payment discount (' + PXD.EARLY_PAY_PCT + '%) closed at 11:59pm ' + PXD_nice_(dates.end) + ', so the full amount is due.'
          : '';
        var tag = '[auto pay ' + finals.map(function (v) { return v.no; }).join(' ') + ']';
        if (hold && hold > today) {
          held.push(title + ': payment reminder held until ' + PXD_nice_(hold) + ' (Next follow up on the row).');
        } else if (canDraft(tag, PXD.REPEAT_DAYS)) {
          if (base.email || base.accounts) drafts.push(PXD_payEmail_(base, finals, today, why + early + ' ' + tag));
          else drafts.push(PXD_draft_(base, 'Payment reminder', PXD_payText_(base, finals), why + early + ' ' + tag));
        }
      }
    }

    /* ---- appointment confirmation and day before reminder (Booked jobs with a start date ahead) */
    var addr = PXD_address_(p);
    if (stage === 'Booked' && dates.start && today < dates.start) {
      if (dates.source !== 'calendar' && PXD_daysBetween_(today, dates.start) <= PXD.CALENDAR_AHEAD) newEvents.push({ pageId: p.id, client: title, title: title + ' - ' + (PXD_jobWords_(p) || 'job') + ' (CONFIRMED)', start: dates.start, end: dates.end || dates.start });
      var atag = '[auto confirm ' + PXD_shortId_(p.id) + ' ' + dates.start + ']';
      if (canDraft(atag, 0)) {
        drafts.push(PXD_viaEmail_(base, PXD_draft_(base, 'Appointment confirmation', PXD_confirmText_(base, dates, addr),
          'Booked to start ' + PXD_nice_(dates.start) + (dates.source === 'calendar' ? ' (from the calendar).' : ' (from the CRM job date).') + ' ' + atag),
          'Your Poxit Flooring booking, ' + PXD_dayName_(dates.start)));
      }
      var remindOn = PXD_remindDay_(dates.start);
      if (today >= remindOn) {
        var mtag = '[auto remind ' + PXD_shortId_(p.id) + ' ' + dates.start + ']';
        if (canDraft(mtag, 0)) {
          var md = PXD_viaEmail_(base, PXD_draft_(base, 'Appointment reminder', PXD_remindText_(base, dates, addr),
            'Starts ' + PXD_dayName_(dates.start) + ', reminder goes out ' + PXD_nice_(remindOn) + ' at 4pm. ' + mtag),
            'Reminder: we start ' + PXD_dayName_(dates.start));
          md.sendAt = remindOn + 'T' + PXD.REMIND_AT + ':00+10:00';
          drafts.push(md);
        }
      }
    }

    /* ---- site visit confirmation (calendar event with the client's name and site visit or measure in the title) */
    if (stage === 'Lead' || stage === 'Site visit' || stage === 'Quoted') {
      PXD_siteVisits_(p, input.events || [], today).forEach(function (v) {
        var vtag = '[auto visit ' + PXD_shortId_(p.id) + ' ' + v.start + ']';
        if (canDraft(vtag, 0)) {
          drafts.push(PXD_viaEmail_(base, PXD_draft_(base, 'Site visit confirmation', PXD_visitText_(base, v.start, addr),
            'Calendar has "' + v.title + '" on ' + PXD_nice_(v.start) + '. ' + vtag), 'Confirming your site visit, ' + PXD_dayName_(v.start)));
        }
      });
    }

    /* ---- contract and deposit check before the start */
    if (dates.start && !PXD_doneLike_(stage) && today <= dates.start && PXD_daysBetween_(today, dates.start) <= gateDays) {
      var needContract = !PXC_checkbox_(p, 'Contract signed');
      var needDeposit = !PXC_checkbox_(p, 'Deposit paid');
      if (needContract || needDeposit) {
        var gtag = '[auto gate ' + PXD_shortId_(p.id) + ' ' + dates.start + ']';
        if (canDraft(gtag, 0)) {
          var dep = invs.filter(function (v) { return /deposit/i.test(v.type) && !v.paid; })[0];
          drafts.push(PXD_draft_(base, 'Contract and deposit', PXD_gateText_(base, dates.start, needContract, needDeposit, dep),
            'Starts ' + PXD_nice_(dates.start) + ' with no ' + [needContract ? 'signed contract' : '', needDeposit ? 'deposit ticked Paid' : ''].filter(Boolean).join(' and no ') + '. ' + gtag));
        }
      }
    }

    /* ---- refer a friend offer, mid job: after they have signed, before the final invoice */
    if (s.referral !== false && PXD_bookedLike_(stage) && dates.start && dates.end && PXC_checkbox_(p, 'Contract signed')
        && !/[()]/.test(title) && !PXD.BUSINESS_WORDS.test(title)) {
      var oneDay = dates.end === dates.start, offerDay = oneDay ? dates.start : PXD_addDays_(dates.start, 1);
      var finalRaised = invs.some(function (v) { return /final|full payment/i.test(v.type); });
      var ftagR = '[auto referral ' + PXD_shortId_(p.id) + ']';
      if (today >= offerDay && today <= dates.end && !finalRaised && canDraft(ftagR, 0)) {
        // Type Other: never approved by the script, always waits for Dom
        var rd = PXD_viaEmail_(base, PXD_draft_(base, 'Other', PXD_referralText_(base),
          'Refer a friend offer, ' + (oneDay ? 'one day job, so today' : 'mid job') + '. Contract is signed and the final invoice is not raised yet. Take $' + PXD.REFERRAL_PER + ' off the final for each friend who books, up to $' + PXD.REFERRAL_MAX + '. ' + ftagR), 'Money off your final invoice');
        rd.sendAt = today + 'T' + (oneDay ? '11:00' : '10:00') + ':00+10:00';
        drafts.push(rd);
      }
    }

    /* ---- thank you and aftercare on the last job day */
    if (dates.end && (PXD_bookedLike_(stage) || PXD_doneLike_(stage)) && today >= dates.end && PXD_daysBetween_(dates.end, today) <= 1) {
      var ktag = '[auto aftercare ' + PXD_shortId_(p.id) + ' ' + dates.end + ']';
      if (canDraft(ktag, 0)) {
        drafts.push(PXD_viaEmail_(base, PXD_draft_(base, 'Aftercare', PXD_aftercareText_(base, p),
          'Job finished ' + PXD_nice_(dates.end) + '. ' + ktag), 'Looking after your new floor'));
      }
    }

    /* ---- review request on the completion day, then nudges on day 4 and day 10 */
    var review = PXC_select_(p, 'Review');
    var homeowner = !/[()]/.test(title) && !PXD.BUSINESS_WORDS.test(title);
    var askReview = review === 'Approved' || (!review && homeowner);
    var rtag = '[auto review ' + PXD_shortId_(p.id) + ']';
    // Only a job that has been done. A Lead, Quoted or Booked row can have a past calendar entry with the
    // client's name on it (a site visit), and that is not a finished job.
    var jobDone = stage === 'In progress' || PXD_doneLike_(stage);
    if (jobDone && dates.end && today >= dates.end && PXD_daysBetween_(dates.end, today) <= PXD.REVIEW_CATCHUP) {
      if (askReview) {
        if (canDraft(rtag, 0)) {
          var d = PXD_draft_(base, 'Review request', PXD_reviewText_(base, p),
            'Job finished ' + PXD_nice_(dates.end) + (review === 'Approved' ? ' and Review is Approved. ' : '. Homeowner, so asked by default. ') + rtag);
          d.photo = PXC_url_(p, 'Photos folder') || '';
          drafts.push(d);
        }
      } else if (!review && dates.end === today) {
        notes.push(title + ' finishes today. Business client and Review is not Approved, so no review request drafted.');
      }
    }
    if (jobDone && askReview && dates.end && (tags[rtag] || []).some(function (h) { return h.status === 'Sent'; })) {
      [[4, 'n4'], [10, 'n10']].forEach(function (n) {
        var since = PXD_daysBetween_(dates.end, today);
        if (since < n[0] || since > n[0] + 5) return;
        var ntag = '[auto review ' + PXD_shortId_(p.id) + ' ' + n[1] + ']';
        if (!canDraft(ntag, 0)) return;
        var nd = PXD_draft_(base, 'Review request', PXD_reviewNudgeText_(base, p, n[0]),
          'Review asked ' + PXD_nice_(dates.end) + ', nudge on day ' + n[0] + '. Set Review to Received on the row to stop these. ' + ntag);
        if (s.newCopy) drafts.push(nd); else held.push(title + ': review nudge (day ' + n[0] + ') waits on the new wording being approved: ' + nd.text);
      });
    }

    /* ---- past clients: Care Plan offer at 10 months, and a check in every 3 months that carries something new */
    var finished = dates.end && (PXD_doneLike_(stage) || PXC_checkbox_(p, 'Final paid'));
    var careDate = PXC_date_(p, 'Care Plan check in') || (finished ? PXD_addMonths_(dates.end, PXD.CARE_MONTHS) : '');
    if (careDate && !PXC_checkbox_(p, 'Care Plan') && today >= careDate && PXD_daysBetween_(careDate, today) <= PXD.CARE_WINDOW) {
      var ctag = '[auto care ' + PXD_shortId_(p.id) + ' ' + careDate + ']';
      if (canDraft(ctag, 0)) drafts.push(PXD_draft_(base, 'Care Plan check in', PXD_careText_(base, p), PXD.CARE_MONTHS + ' months since the job (' + (dates.end ? PXD_nice_(dates.end) : 'see row') + '). ' + ctag));
    }
    if (finished) {
      PXD.CHECKIN_MONTHS.forEach(function (m) {
        var due = PXD_addMonths_(dates.end, m);
        if (today < due || PXD_daysBetween_(due, today) > 30) return;
        var qtag = '[auto checkin ' + PXD_shortId_(p.id) + ' m' + m + ']';
        if (!canDraft(qtag, 0)) return;
        if (!s.newCopy || !s.news) {
          held.push(title + ': ' + m + ' month check in is due, but ' + (!s.news ? 'there is no news line yet (Script Property CRM_NEWS).' : 'the new wording is not approved yet.'));
          return;
        }
        drafts.push(PXD_viaEmail_(base, PXD_draft_(base, 'Care Plan check in', PXD_checkinText_(base, p, s.news),
          m + ' months since the job (' + PXD_nice_(dates.end) + '). ' + qtag), 'A quick one from Poxit Flooring'));
      });
    }

    /* ---- quote follow ups on day 3, 7, 14, 30, 60 and 90 from the day the quote went out, then Lost */
    if (stage === 'Quoted' && !dates.start) {
      var sid = PXD_shortId_(p.id);
      var quoted = PXC_date_(p, 'Quote sent');
      var sentOn = proof ? (proof[p.id] || PXC_date_(p, 'Last contact') || '') : quoted;
      if (!sentOn) {
        if (quoted) held.push(title + ': no sent email found for this quote, so no follow up. If it went another way, set Last contact on the row.');
      } else {
        var age = PXD_daysBetween_(sentOn, today);
        var steps = s.followSteps || PXD.FOLLOW_STEPS, lastStep = steps[steps.length - 1], step = 0;
        steps.forEach(function (n) { if (age >= n) step = n; });
        var hist = followHist[sid] || [];
        var pending = hist.some(function (h) { return h.status === 'Drafted' || h.status === 'Approved'; });
        var recent = hist.some(function (h) { return h.sendOn && PXD_daysBetween_(h.sendOn, today) < PXD.FOLLOW_GAP; });
        // Without the per day wording there is only one follow up line, and nobody is sent the same line twice.
        var hadLine = !s.newCopy && hist.some(function (h) { return h.status === 'Sent'; });
        var finalRow = (tags['[auto follow ' + sid + ' d' + lastStep + ']'] || [])[0];
        if (hold && hold > today) {
          if (step) held.push(title + ': follow up held until ' + PXD_nice_(hold) + ' (Next follow up on the row).');
        } else if (finalRow) {
          if ((finalRow.status === 'Sent' || finalRow.status === 'Skipped') && finalRow.sendOn && PXD_daysBetween_(finalRow.sendOn, today) >= PXD.LOST_GRACE && s.followUps) {
            lost.push({ pageId: p.id, client: title, why: 'Last follow up was ' + PXD_nice_(finalRow.sendOn) + ' and no booking came of it.' });
          }
        } else if (age > PXD.FOLLOW_UP_MAX_AGE) {
          if (s.followUps) lost.push({ pageId: p.id, client: title, why: 'Quote went out ' + PXD_nice_(sentOn) + ', ' + age + ' days ago, with no booking. Too old for a last message.' });
        } else if (hadLine && !pending && age >= lastStep + PXD.LOST_GRACE) {
          if (s.followUps) lost.push({ pageId: p.id, client: title, why: 'Quote went out ' + PXD_nice_(sentOn) + ', ' + age + ' days ago. Followed up, no booking.' });
        } else if (step && !pending && !recent) {
          var ftag = '[auto follow ' + sid + ' d' + step + ']';
          // The same person can be on two rows. One follow up per phone or email, not one per row.
          var ckey = PXD_contactKey_(base.sendTo, base.email), chist = ckey ? (followContact[ckey] || []) : [];
          var otherRow = chist.some(function (h) { return h.status === 'Drafted' || h.status === 'Approved' || (h.sendOn && PXD_daysBetween_(h.sendOn, today) < PXD.FOLLOW_GAP); });
          if (ckey && (followedNow[ckey] || otherRow)) {
            if (canDraft(ftag, 0)) held.push(title + ': no follow up drafted. ' + (followedNow[ckey] ? followedNow[ckey] + ' has the same phone or email and already has one today' : 'Another row with the same phone or email has a follow up waiting or just sent') + '. Merge the two rows.');
          } else if (canDraft(ftag, 0)) {
            if (ckey && !hadLine) followedNow[ckey] = title;
            var fd = PXD_draft_(base, 'Quote follow up', s.newCopy ? PXD_followStepText_(base, p, step) : PXD_followText_(base, p),
              'Quote sent ' + PXD_nice_(sentOn) + ', day ' + step + ' follow up. ' + ftag);
            if (hadLine) held.push(title + ': day ' + step + ' follow up not drafted. They have had the one approved follow up line already, and the other lines wait on Dom\'s yes (CRM_NEW_COPY).');
            else if (s.followUps) drafts.push(fd);
            else held.push(title + ': quote follow up would be drafted (follow ups are paused): ' + fd.text + ' | ' + fd.why);
          }
        }
      }
    }
  });

  drafts.forEach(function (d) {
    if (!d.sendTo) d.why = 'No mobile on file: send by email or add the number before approving. ' + d.why;
  });
  var counts = { drafts: drafts.length, held: held.length, notes: notes.length };
  ['Payment reminder', 'Contract and deposit', 'Review request', 'Care Plan check in', 'Quote follow up',
   'Appointment confirmation', 'Appointment reminder', 'Aftercare', 'Site visit confirmation'].forEach(function (t) {
    counts[t] = drafts.filter(function (d) { return d.type === t; }).length;
  });
  counts.lost = lost.length;
  counts.calendar = newEvents.length;
  return { drafts: drafts, notes: notes, held: held, lost: lost, events: newEvents, counts: counts };
}

/* ------------------------------------------------------------------ copy (no hyphens, no dashes, no apologies) */

function PXD_hi_(b) {
  var hi = 'Hi' + (b.first ? ' ' + b.first : '') + ', ';
  return b.talkOften ? hi : hi + 'Dom here from Poxit Flooring. ';
}

/**
 * Payment reminder as an email, to the client with their accounts team copied in when the CRM row
 * has an Accounts email. Overdue days count from the invoice date plus the invoice's 7 day terms.
 * Still only a draft: it waits in the Outbox (Status Drafted) until Dom approves it.
 */
function PXD_payEmail_(b, finals, today, why) {
  var oldest = finals.map(function (v) { return v.date; }).filter(Boolean).sort()[0];
  var over = oldest ? PXD_daysBetween_(PXD_addDays_(oldest, PXD.INVOICE_TERMS), today) : 0;
  var list = finals.map(function (v) { return 'invoice ' + v.no + ' for ' + PXD_money_(v.due); });
  var one = finals.length === 1;
  var to = b.email || b.accounts;
  var cc = b.email && b.accounts && b.accounts.toLowerCase() !== b.email.toLowerCase() ? b.accounts : '';
  var hello = 'Hi ' + (b.first || 'there') + (cc ? ' and the accounts team' : '') + ',';
  var status = over > 0 ? (' as ' + (one ? 'it\'s' : 'they\'re') + ' now ' + over + ' day' + (over === 1 ? '' : 's') + ' overdue')
                        : (' as ' + (one ? 'it\'s' : 'they\'re') + ' still showing as unpaid');
  var body = hello + '\n\n' +
    'Just wanted to check in on ' + PXD_join_(list) + status + ', and ' + (one ? 'it hasn\'t' : 'they haven\'t') + ' come through on our end yet.\n\n' +
    'The payment details are on the invoice. Could you please let me know when it\'s going out?\n\n' +
    'Thanks,\nDominic\nPoxit Flooring\n' + PXD.PHONE;
  var d = PXD_draft_(b, 'Payment reminder', body, why);
  d.channel = 'Email';
  d.emailTo = to;
  d.emailCc = cc;
  d.subject = (one ? 'Invoice ' + finals[0].no : 'Invoices ' + finals.map(function (v) { return v.no; }).join(', ')) + ', Poxit Flooring';
  return d;
}

/** Use email when the row has no mobile but does have an email. Drafts only; nothing is sent from here. */
function PXD_viaEmail_(b, d, subject) {
  if (d.sendTo || !b.email) return d;
  d.channel = 'Email';
  d.emailTo = b.email;
  d.emailCc = '';
  d.subject = subject;
  return d;
}

function PXD_address_(p) {
  var a = PXC_clean_(PXC_text_(p, 'Job address')), sub = PXC_clean_(PXC_text_(p, 'Suburb'));
  if (sub && a.toLowerCase().indexOf(sub.toLowerCase()) < 0) a = a ? a + ', ' + sub : sub;
  return a;
}

function PXD_when_(dates) {
  if (!dates.end || dates.end === dates.start) return PXD_dayName_(dates.start);
  return PXD_dayName_(dates.start) + ' to ' + PXD_dayName_(dates.end);
}

/** The day before the start, any day of the week. The draft carries a 4pm send time. */
function PXD_remindDay_(start) {
  return PXD_addDays_(start, -1);
}

function PXD_confirmText_(b, dates, addr) {
  return PXD_clean_(PXD_hi_(b) + 'Just confirming your booking with us for ' + PXD_when_(dates) + (addr ? ' at ' + addr : '') + '. ' +
    'Before we arrive, can you please clear the area, make sure we\'ve got power and water available, and keep pets and kids off the floor while we work. ' +
    'If anything changes, just reply here and we\'ll sort it out. Thanks, Dom');
}

function PXD_remindText_(b, dates, addr) {
  var day = PXD_daysBetween_(PXD_remindDay_(dates.start), dates.start) === 1 ? 'tomorrow' : PXD_dayName_(dates.start);
  return PXD_clean_(PXD_hi_(b) + 'Quick reminder we\'re starting ' + day + (addr ? ' at ' + addr : '') + '. We\'ll be there in the morning. ' +
    'Please have the area cleared, power and water on, and pets and kids kept off the floor. See you then. Thanks, Dom');
}

function PXD_aftercareText_(b, p) {
  var what = PXD_jobWords_(p) || 'floor';
  return PXD_clean_('Hi' + (b.first ? ' ' + b.first : '') + ', thanks for having us out. Your ' + what + ' is all done. ' +
    PXD_cureText_(p) + ' Your final invoice is on its way. Any questions at all, just give me a call. Thanks, Dom');
}

/** Curing times by floor system (Dom, 22 Dec 2026). The slowest system on the job wins. */
function PXD_cureText_(p) {
  var types = (PXC_prop_(p, 'Job type').multi_select || []).map(function (x) { return x.name; });
  var has = function (t) { return types.indexOf(t) >= 0; };
  if (has('Epoxy') || has('Flake') || has('Metallic epoxy')) {
    return 'For the next 24 hours keep it to light foot traffic only with clean shoes or socks, and keep it dry. ' +
      'Give it 72 hours before any heavy furniture, and 4 days before any cars. It reaches full strength after 7 days, so go easy on it until then.';
  }
  if (has('Grind and seal') || has('Tinted sealer')) {
    return 'For the next 24 hours keep it to light foot traffic only with clean shoes or socks, and keep it dry. ' +
      'Give it 72 hours before any cars, heavy furniture or rolling anything across it.';
  }
  if (has('Line marking')) {
    return 'Keep foot traffic off the new lines for the next few hours, and give them 24 hours before any vehicles drive over them.';
  }
  if (has('Pressure washing')) {
    return 'It will be dry to walk on within a couple of hours.';
  }
  return 'For the next 24 hours keep it to light foot traffic only and keep it dry. ' +
    'Give it 72 hours before any cars, heavy furniture or rolling anything across it.';
}

function PXD_visitText_(b, day, addr) {
  return PXD_clean_(PXD_hi_(b) + 'Just confirming I\'ll come out on ' + PXD_dayName_(day) + (addr ? ' to ' + addr : '') +
    ' to measure up and have a look. Let me know if that still works for you. Thanks, Dom');
}

/** Upcoming calendar events (next 3 days) with the client's name and "site visit", "measure" or "quote" in the title. */
function PXD_siteVisits_(p, events, today) {
  var names = PXD_nameTokens_(PXC_title_(p));
  if (!names.length) return [];
  return events.filter(function (e) {
    var t = PXC_normName_(e.title || '');
    if (!/site visit|measure|quote visit|inspection/.test(t)) return false;
    if (!names.every(function (n) { return t.indexOf(n) >= 0; })) return false;
    return e.start > today && PXD_daysBetween_(today, e.start) <= 3;
  });
}

function PXD_payText_(b, finals) {
  var list = finals.map(function (v) { return 'invoice ' + PXD_invShort_(v.no) + ' for ' + PXD_money_(v.due); });
  var one = finals.length === 1;
  return PXD_clean_(PXD_hi_(b) + 'Just a reminder that ' + PXD_join_(list) + (one ? ' is' : ' are') +
    ' still showing as unpaid. The payment details are on the invoice. Can you get that paid this week? Thanks, Dom');
}

function PXD_gateText_(b, start, needContract, needDeposit, dep) {
  var when = PXD_dayName_(start);
  var t = PXD_hi_(b) + 'We\'re locked in to start ' + when + '. ';
  if (needContract && needDeposit) {
    t += 'Before we start I need the signed Work Contract back and the deposit' + (dep ? ' (' + PXD_money_(dep.due) + ')' : '') +
      ' paid. Both came with your deposit invoice, and the payment details are on it.';
  } else if (needContract) {
    t += 'Before we start I need the signed Work Contract back. It came with your deposit invoice. Sign it and send it straight back to me.';
  } else {
    t += 'The deposit' + (dep ? ' of ' + PXD_money_(dep.due) : '') + ' is still showing as unpaid. The payment details are on the invoice.';
  }
  return PXD_clean_(t + ' Thanks, Dom');
}

/** Mid job refer a friend offer. The saving comes off the final invoice, so it says so. */
function PXD_referralText_(b) {
  return PXD_clean_('Hey' + (b.first ? ' ' + b.first : '') + ', your floor\'s coming along really well! Before I send your final invoice, here\'s an easy way to bring it down. ' +
    'For every friend who books a job with us before then, I\'ll take $' + PXD.REFERRAL_PER + ' off your final invoice, up to $' + PXD.REFERRAL_MAX + '. ' +
    'Who do you know that\'s been talking about getting a garage, patio or driveway done? Just give them my number and get them to mention your name. Cheers, Dom');
}

function PXD_reviewText_(b, p) {
  var what = PXD_jobWords_(p);
  return PXD_clean_('Hi' + (b.first ? ' ' + b.first : '') + ', thanks for having us out. ' +
    (what ? 'Your ' + what + ' came up really well. ' : 'Your floor came up really well. ') +
    'If you\'ve got a minute, a quick Google review helps us a lot: ' + PXD.REVIEW_LINK + ' Cheers, Dom');
}

function PXD_careText_(b, p) {
  var what = PXD_jobWords_(p) || 'floor';
  return PXD_clean_(PXD_hi_(b) + 'It\'s been ' + PXD.CARE_MONTHS + ' months since we did your ' + what +
    '. It\'s due for its Care Plan check in, where we clean it, check the coating and touch up anything that needs it so it stays looking new. ' +
    'Want me to lock in a time? Thanks, Dom');
}

function PXD_followText_(b, p) {
  var what = PXD_jobWords_(p);
  // Dom's wording, 22 Dec 2026: short, works any time of year, assumes they're going ahead
  return PXD_clean_('Hey' + (b.first ? ' ' + b.first : '') + ', just touching base on your ' + (what ? what + ' ' : '') +
    'quote. The calendar\'s starting to fill up, so let me know when suits and I\'ll lock in your dates. Cheers, Dom');
}

/** A different line for each follow up day. Used only once Dom has approved the set (Script Property CRM_NEW_COPY = on). */
function PXD_followStepText_(b, p, step) {
  if (step <= 3) return PXD_followText_(b, p);
  var what = PXD_jobWords_(p), q = (what ? what + ' ' : '') + 'quote', hey = 'Hey' + (b.first ? ' ' + b.first : '') + ', ', t;
  if (step <= 7) t = hey + 'your ' + q + ' is ready to go whenever you are. Got any questions on it? Send them through and I\'ll sort them out. Cheers, Dom';
  else if (step <= 14) t = hey + 'we\'re locking in jobs for the next few weeks now. Pick a week that suits and I\'ll put your ' + (what || 'job') + ' in the calendar. Cheers, Dom';
  else if (step <= 30) t = hey + 'your ' + q + ' has just run past its 30 days. Say the word and I\'ll refresh it and lock your dates in. Cheers, Dom';
  else if (step <= 60) t = hey + 'checking in on your ' + (what || 'job') + '. Send me a quick photo of how it looks now and I\'ll refresh your quote. Cheers, Dom';
  else t = hey + 'I\'ll leave your ' + q + ' with you for now. Whenever you\'re ready to get it done, message me and I\'ll come out and walk you through it. Cheers, Dom';
  return PXD_clean_(t);
}

function PXD_reviewNudgeText_(b, p, day) {
  var what = PXD_jobWords_(p) || 'floor', hey = 'Hey' + (b.first ? ' ' + b.first : '') + ', ';
  return PXD_clean_(day < 10
    ? hey + 'hope you\'re loving the new ' + what + '. When you get a minute, a quick Google review would mean a lot to us: ' + PXD.REVIEW_LINK + ' Cheers, Dom'
    : hey + 'last one from me on this. A Google review from you helps a local business like ours a lot: ' + PXD.REVIEW_LINK + ' Cheers, Dom');
}

/** The 3 monthly check in. The news line is Dom's (Script Property CRM_NEWS), so it always carries something new. */
function PXD_checkinText_(b, p, news) {
  var hey = 'Hey' + (b.first ? ' ' + b.first : '') + ', ';
  var line = String(news || '').trim().replace(/([^.!?])$/, '$1.');
  return PXD_clean_(hey + 'quick one from Poxit. ' + line + ' Got another area you\'ve been thinking about? Send me a photo and I\'ll price it for you. Cheers, Dom');
}

/** Plain words for the job from Job type (e.g. "flake floor", "tinted seal"). */
function PXD_jobWords_(p) {
  var types = (PXC_prop_(p, 'Job type').multi_select || []).map(function (x) { return x.name; });
  var map = { 'Flake': 'flake floor', 'Metallic epoxy': 'metallic floor', 'Epoxy': 'epoxy floor', 'Grind and seal': 'grind and seal',
    'Tinted sealer': 'tinted seal', 'Pressure washing': 'clean', 'Line marking': 'line marking' };
  for (var i = 0; i < types.length; i++) if (map[types[i]]) return map[types[i]];
  return '';
}

/** Copy rules: no hyphens or dashes anywhere, single spaces. */
function PXD_clean_(t) {
  return String(t).replace(/\s*[‒–—―]\s*/g, ', ').replace(/(\w)-(\w)/g, '$1 $2').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ dates and people */

/** Start and last day from the work calendar when an event matches, else the CRM Job date. */
function PXD_jobDates_(p, events, today) {
  var jd = PXC_prop_(p, 'Job date').date;
  var crm = jd ? { start: jd.start.slice(0, 10), end: (jd.end || jd.start).slice(0, 10), source: 'crm' } : { start: '', end: '', source: '' };
  var names = PXD_nameTokens_(PXC_title_(p));
  if (!names.length) return crm;
  var hits = events.filter(function (e) {
    var t = PXC_normName_(e.title || '');
    return names.every(function (n) { return t.indexOf(n) >= 0; });
  });
  if (!hits.length) return crm;
  // Pick the event closest to the CRM date, else the next or most recent one.
  var anchor = crm.start || today;
  hits.sort(function (a, b) { return Math.abs(PXD_daysBetween_(anchor, a.start)) - Math.abs(PXD_daysBetween_(anchor, b.start)); });
  var e = hits[0];
  if (crm.start && Math.abs(PXD_daysBetween_(crm.start, e.start)) > 60) return crm;
  return { start: e.start, end: e.end || e.start, source: 'calendar', moved: !!crm.start && (crm.start !== e.start || crm.end !== (e.end || e.start)) };
}

function PXD_nameTokens_(title) {
  var who = PXD_person_(title);
  var w = PXC_normName_(who).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(function (x) { return x.length > 1 && x !== 'and'; });
  return w.length >= 2 ? [w[0], w[w.length - 1]] : w;
}

/** "Acme Gym (Jo Smith)" -> "Jo Smith"; "Kim Test (Shiny Detailing)" -> "Kim Test". */
function PXD_person_(title) {
  var m = String(title || '').match(/^(.*?)\s*\((.*?)\)\s*$/);
  if (!m) return String(title || '').trim();
  var outer = m[1].trim(), inner = m[2].trim();
  var personish = function (s) { var n = s.split(/\s+/).length; return n >= 2 && n <= 4 && !PXD.BUSINESS_WORDS.test(s); };
  if (personish(outer) && !personish(inner)) return outer;
  if (personish(inner)) return inner;
  return outer;
}

function PXD_firstName_(title) {
  var who = PXD_person_(title);
  var m = who.match(/^(\S+)\s+and\s+(\S+)\s+\S+$/i); // "Chris and Dana Sample"
  if (m) return m[1] + ' and ' + m[2];
  var f = who.split(/\s+/)[0] || '';
  if (PXD.BUSINESS_WORDS.test(who) && who.split(/\s+/).length > 2) return '';
  return f.charAt(0).toUpperCase() + f.slice(1);
}

function PXD_isoToUtc_(iso) { var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/); return Date.UTC(+m[1], +m[2] - 1, +m[3]); }
function PXD_utcToIso_(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
function PXD_addDays_(iso, n) { return PXD_utcToIso_(PXD_isoToUtc_(iso) + n * 86400000); }
function PXD_daysBetween_(a, b) { return Math.round((PXD_isoToUtc_(b) - PXD_isoToUtc_(a)) / 86400000); }
function PXD_addMonths_(iso, n) {
  var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  var y = +m[1], mo = +m[2] - 1 + n, d = +m[3];
  y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
  var last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return PXD_utcToIso_(Date.UTC(y, mo, Math.min(d, last)));
}
var PXD_DAYS_ = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var PXD_MONTHS_ = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function PXD_dayName_(iso) { var d = new Date(PXD_isoToUtc_(iso)); return PXD_DAYS_[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + PXD_MONTHS_[d.getUTCMonth()]; }
function PXD_nice_(iso) { var d = new Date(PXD_isoToUtc_(iso)); return d.getUTCDate() + ' ' + PXD_MONTHS_[d.getUTCMonth()].slice(0, 3); }
function PXD_money_(n) { return '$' + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
/** "INV-2026-072" -> "072" so client texts carry no hyphens. */
function PXD_invShort_(no) { var m = String(no).match(/(\d+)\s*$/); return m ? m[1] : String(no); }
function PXD_join_(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function PXD_shortId_(id) { return String(id || '').replace(/-/g, '').slice(-8); }

function PXD_draft_(base, type, text, why) {
  return { type: type, pageId: base.pageId, client: base.client, sendTo: base.sendTo || '', text: text, why: why, tag: (why.match(/\[auto [^\]]+\]/) || [''])[0], photo: '' };
}

function PXD_tagIndex_(rows) {
  var idx = {};
  rows.forEach(function (r) {
    (String(r.why || '').match(/\[auto [^\]]+\]/g) || []).forEach(function (t) { (idx[t] = idx[t] || []).push(r); });
  });
  return idx;
}

/* ------------------------------------------------------------------ Google and Notion I/O */

function PXD_invoiceList_(rows) {
  if (!rows || !rows.length) return [];
  var head = rows[0].map(function (h) { return String(h).trim(); });
  var c = function (n) { return head.indexOf(n); };
  return rows.slice(1).map(function (r) {
    var v = c('Void') >= 0 ? r[c('Void')] : '';
    var d = PXC_parseDate_(r[c('Invoice Date')]);
    return {
      no: String(r[c('Invoice No')] || '').trim(), key: String(r[c('Quote Key')] || '').trim(), type: String(r[c('Type')] || '').trim(),
      due: PXC_num_(r[c('Amount Due (inc GST)')]), jobTotal: PXC_num_(r[c('Job Total (inc GST)')]), date: d ? PXC_iso_(d) : '',
      paid: r[c('Paid')] === true || String(r[c('Paid')]).toUpperCase() === 'TRUE',
      isVoid: v === true || String(v).toUpperCase() === 'TRUE'
    };
  });
}

/** Work calendar events from 400 days back to 60 days ahead. All day end dates are exclusive in Google. */
function PXD_calendarEvents_(calId, today) {
  var cal = CalendarApp.getCalendarById(calId);
  if (!cal) return [];
  var from = new Date(PXD_isoToUtc_(PXD_addDays_(today, -400))), to = new Date(PXD_isoToUtc_(PXD_addDays_(today, PXD.CALENDAR_AHEAD)));
  return cal.getEvents(from, to).map(function (e) {
    var tz = 'Australia/Brisbane';
    var s = e.isAllDayEvent() ? e.getAllDayStartDate() : e.getStartTime();
    var en = e.isAllDayEvent() ? new Date(e.getAllDayEndDate().getTime() - 86400000) : e.getEndTime();
    return { title: e.getTitle(), start: Utilities.formatDate(s, tz, 'yyyy-MM-dd'), end: Utilities.formatDate(en, tz, 'yyyy-MM-dd') };
  });
}

/** For Quoted rows: the day the quote was last emailed, from Gmail's sent mail. { pageId: 'yyyy-mm-dd' or '' } */
function PXD_sentProof_(pages) {
  var out = {};
  (pages || []).forEach(function (p) {
    if (p.archived || p.in_trash || PXC_status_(p, 'Stage') !== 'Quoted') return;
    out[p.id] = '';
    var email = PXC_email_(p);
    if (!email) return;
    try {
      var best = 0;
      GmailApp.search('in:sent to:' + email + ' (quote OR PXT) newer_than:200d', 0, 5).forEach(function (t) {
        t.getMessages().forEach(function (m) {
          if (String(m.getFrom()).toLowerCase().indexOf('poxitflooring') < 0) return;
          var d = m.getDate().getTime();
          if (d > best) best = d;
        });
      });
      if (best) out[p.id] = Utilities.formatDate(new Date(best), 'Australia/Brisbane', 'yyyy-MM-dd');
    } catch (e) { out[p.id] = ''; }
  });
  return out;
}

/** Sets a row to Lost. The stage engine brings it back by itself if a deposit invoice ever turns up. */
function PXD_markLost_(ctx, l) {
  var res = PXC_notion_(ctx, 'patch', '/pages/' + l.pageId, { properties: { 'Stage': { status: { name: 'Lost' } }, 'Lost reason': { select: { name: 'No reply' } } } });
  if (res && res.object === 'error') res = PXC_notion_(ctx, 'patch', '/pages/' + l.pageId, { properties: { 'Stage': { status: { name: 'Lost' } } } });
  return res;
}

/** All day job event on the work calendar, first to last day inclusive. */
function PXD_createEvent_(calId, ev) {
  var cal = CalendarApp.getCalendarById(calId);
  if (!cal) return null;
  var day = function (iso) { var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/); return new Date(+m[1], +m[2] - 1, +m[3]); };
  // never the same event twice, whatever the daily read did or did not see
  var same = cal.getEventsForDay(day(ev.start)).some(function (e) { return e.getTitle() === ev.title; });
  if (same) return null;
  return cal.createAllDayEvent(ev.title, day(ev.start), day(PXD_addDays_(ev.end, 1)));
}

function PXD_outboxRows_(ctx) {
  var out = [], cursor = null;
  do {
    var body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    var res = PXC_notion_(ctx, 'post', '/databases/' + PXD.OUTBOX_DB + '/query', body);
    (res.results || []).forEach(function (p) {
      var so = PXC_prop_(p, 'Send on').date;
      out.push({ why: PXC_text_(p, 'Why flagged'), status: PXC_status_(p, 'Status'), sendOn: so ? so.start.slice(0, 10) : '',
        sendTo: PXC_prop_(p, 'Send to').phone_number || '', emailTo: PXC_prop_(p, 'Email to').email || '' });
    });
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);
  return out;
}

function PXD_writeDraft_(ctx, d, today) {
  var props = {
    'Message': { title: [{ text: { content: (d.type + ': ' + d.client).slice(0, 200) } }] },
    'Text': PXC_rt_(d.text),
    'Status': { status: { name: 'Drafted' } },
    'Type': { select: { name: d.type } },
    'Send on': { date: { start: d.sendAt || today } },
    'Why flagged': PXC_rt_(d.why),
    'Client': { relation: [{ id: d.pageId }] }
  };
  if (d.channel === 'Email') {
    props['Channel'] = { select: { name: 'Email' } };
    props['Email to'] = { email: d.emailTo };
    props['Email cc'] = PXC_rt_(d.emailCc || '');
    props['Subject'] = PXC_rt_(d.subject || '');
  } else {
    props['Channel'] = { select: { name: 'Text' } };
  }
  if (d.sendTo && d.channel !== 'Email') props['Send to'] = { phone_number: d.sendTo };
  if (d.photo) props['Photo'] = { url: d.photo };
  return PXC_notion_(ctx, 'post', '/pages', { parent: { database_id: PXD.OUTBOX_DB }, properties: props });
}
