/**
 * PoxitCrmSync.gs  (Poxit CRM, Stage 1: quote handoff + invoice ticks)
 *
 * Runs every 10 minutes on a time trigger inside the quote sheet's Apps Script.
 *  1. Sheet1 (quotes)  -> Notion "Clients and Jobs"
 *     - Deduped on the quote KEY (column A, PXT-<timestamp>), never on the quote ref,
 *       because refs restarted when the Pty Ltd started (PXT-2026-002 is used three times).
 *     - A quote already on a CRM row updates that row. A new quote for a client who
 *       already has an open (Lead or Quoted) row is added to that row. Otherwise a new row.
 *     - Stage only ever moves Lead -> Quoted (when the quote PDF exists). Booked, Done
 *       and Lost rows are never moved by this script.
 *  2. Invoices tab -> Deposit paid / Final paid ticks, invoice numbers and final amount.
 *
 * Never sends anything to anyone. Never stores the Notion token anywhere but
 * Script Properties. Skips Rosemary, unnamed quotes and $0 quotes.
 *
 * Script Properties needed (Project Settings > Script Properties):
 *   NOTION_TOKEN     the internal integration secret (starts ntn_ or secret_)
 *   CRM_SYNC_FROM    optional, dd/mm/yyyy, only quotes saved on or after this date (default 01/12/2026)
 */

var CRM = {
  DB_ID: '428d7092f2e7819b928bf42eb99627d5', // Clients and Jobs
  NOTION_VERSION: '2022-06-28',
  SHEET: 'Sheet1',
  INVOICES: 'Invoices',
  LOG_SHEET: 'CRM Sync',
  NEVER_CONTACT: ['rosemary'],
  OPEN_STAGES: ['Lead', 'Site visit', 'Quoted'],
  LOCKED_STAGES: ['Accepted', 'Booked', 'In progress', 'Invoiced', 'Paid', 'Done', 'Lost'],
  // The pipeline, in order. Stages move by themselves from what has actually happened (22 Dec).
  STAGES: ['Lead', 'Site visit', 'Quoted', 'Accepted', 'Booked', 'In progress', 'Invoiced', 'Paid'],
  CALENDAR: 'dominic@poxitflooring.com.au',
  VISIT_WORDS: /site (visit|look|meeting)|\bquote\b|\bmeasure/i
};

/* ------------------------------------------------------------------ entry points */

function PXC_syncAll() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    var ctx = PXC_context_();
    var q = PXC_syncQuotes_(ctx);
    var i = PXC_syncInvoices_(ctx);
    var st = PXC_syncStages_(ctx);
    PXC_log_(ctx, 'run', '', 'quotes ' + JSON.stringify(q) + ' | invoices ' + JSON.stringify(i) + ' | stages ' + JSON.stringify(st));
    return { quotes: q, invoices: i, stages: st };
  } finally {
    lock.releaseLock();
  }
}

/** Run once after pasting: checks the token, then installs the 10 minute trigger. */
function PXC_setup() {
  var ctx = PXC_context_();
  var db = PXC_notion_(ctx, 'get', '/databases/' + CRM.DB_ID);
  if (!db || !db.properties || !db.properties['Quote key']) {
    throw new Error('Token works but Clients and Jobs is not shared with the integration, or the Quote key field is missing.');
  }
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'PXC_syncAll') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('PXC_syncAll').timeBased().everyMinutes(10).create();
  return 'Connected to Clients and Jobs. Sync runs every 10 minutes.';
}

/** Dry run: works out every change and writes them to the CRM Sync tab without touching Notion. */
function PXC_dryRun() {
  var ctx = PXC_context_();
  ctx.dryRun = true;
  var q = PXC_syncQuotes_(ctx);
  var i = PXC_syncInvoices_(ctx);
  PXC_log_(ctx, 'dry run', '', 'quotes ' + JSON.stringify(q) + ' | invoices ' + JSON.stringify(i));
  return { quotes: q, invoices: i };
}

/* ------------------------------------------------------------------ context */

function PXC_context_() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('NOTION_TOKEN');
  if (!token) throw new Error('Add NOTION_TOKEN in Project Settings > Script Properties first.');
  var ss = SpreadsheetApp.getActive();
  return {
    token: token,
    ss: ss,
    props: props,
    syncFrom: PXC_parseDate_(props.getProperty('CRM_SYNC_FROM') || '01/12/2026'),
    dryRun: false,
    planned: []
  };
}

/* ------------------------------------------------------------------ quotes */

function PXC_syncQuotes_(ctx) {
  var sh = ctx.ss.getSheetByName(CRM.SHEET);
  var values = sh.getDataRange().getValues();
  var quotes = PXC_latestQuotes_(values, ctx.syncFrom);

  var pages = PXC_allPages_(ctx);
  var byKey = {};
  pages.forEach(function (p) {
    PXC_split_(PXC_text_(p, 'Quote key')).forEach(function (k) { byKey[k] = p; });
  });

  var stats = { checked: quotes.length, created: 0, updated: 0, unchanged: 0, skipped: 0 };
  var hashes = PXC_loadHashes_(ctx);

  quotes.forEach(function (q) {
    if (PXC_isNeverContact_(q.name)) { stats.skipped++; return; }

    var hash = PXC_hash_(q);
    var page = byKey[q.key];
    if (page && hashes[q.key] === hash) { stats.unchanged++; return; }

    if (!page) page = PXC_findOpenClientPage_(pages, q);

    if (page) {
      if (PXC_checkbox_(page, 'Do not contact') && PXC_isNeverContact_(PXC_title_(page))) { stats.skipped++; return; }
      var props = PXC_mergeProps_(page, q);
      if (Object.keys(props).length) {
        PXC_write_(ctx, 'update', page, props, q);
        PXC_applyLocal_(page, props);
        stats.updated++;
      } else {
        stats.unchanged++;
      }
    } else {
      var created = PXC_write_(ctx, 'create', null, PXC_newProps_(q), q);
      if (created) pages.push(created);
      byKey[q.key] = created;
      stats.created++;
    }
    hashes[q.key] = hash;
  });

  if (!ctx.dryRun) PXC_saveHashes_(ctx, hashes);
  return stats;
}

/** One entry per quote key: the most recently saved row wins (Update can leave copies). */
function PXC_latestQuotes_(values, syncFrom) {
  var byKey = {};
  values.forEach(function (r, i) {
    var key = String(r[0] || '').trim();
    if (!/^PXT-\d{10,}$/.test(key)) return;
    var name = PXC_clean_(r[1]);
    if (!name || /^unnamed quote$/i.test(name)) return;
    var saved = PXC_parseDate_(r[4]);
    if (!saved || (syncFrom && saved < syncFrom)) return;

    var snap = {};
    try { snap = JSON.parse(r[11] || '{}'); } catch (e) { snap = {}; }
    var client = snap.client || {};
    var ex = PXC_num_(r[9]) || PXC_num_(snap.exGst) || PXC_num_(r[3]);
    var inc = PXC_num_(r[10]) || PXC_num_(snap.incGst) || (ex ? Math.round(ex * 110) / 100 : 0);
    if (inc < 50) return; // $0 and test quotes (e.g. a $11.55 quote) stay out of the CRM

    var q = {
      row: i + 1,
      key: key,
      ref: String(r[5] || '').trim(),
      name: PXC_clean_(client.name || name),
      phone: PXC_clean_(client.phone || ''),
      email: PXC_clean_(client.email || '').toLowerCase(),
      address: PXC_clean_(client.address || r[2]),
      suburb: PXC_clean_(client.suburb || ''),
      location: PXC_location_(r[8]),
      ex: PXC_round2_(ex),
      inc: PXC_round2_(inc),
      services: PXC_services_(snap),
      jobType: PXC_jobTypes_(snap),
      area: PXC_area_(snap),
      pdf: /^https?:\/\//.test(String(r[12] || '')) ? String(r[12]).trim() : '',
      sent: PXC_parseDate_(r[13]),
      saved: saved
    };
    var prev = byKey[key];
    if (!prev || q.saved >= prev.saved) byKey[key] = q;
  });
  return Object.keys(byKey).map(function (k) { return byKey[k]; })
    .sort(function (a, b) { return a.saved - b.saved; });
}

/**
 * Which existing row does a brand new quote belong on?
 *  - the client's open (Lead or Quoted) row, or
 *  - their Booked row if the quote was saved before the job starts (an alternate option
 *    on the same job, e.g. Knightly's pressure clean prep quote).
 * Otherwise null, so a new row is made (a new job for a past client).
 * Two possible matches means a new row rather than a guess.
 */
function PXC_findOpenClientPage_(pages, q) {
  var phone = PXC_digits_(q.phone), email = q.email, name = PXC_normName_(q.name);
  var same = pages.filter(function (p) {
    var pPhone = PXC_digits_(PXC_phone_(p)), pEmail = (PXC_email_(p) || '').toLowerCase();
    var pName = PXC_normName_(PXC_title_(p));
    if (phone.length >= 8 && pPhone === phone) return true;
    if (email && pEmail === email) return true;
    return name.length > 3 && (pName === name || pName.indexOf(name + ' (') === 0 || pName.indexOf('(' + name + ')') >= 0);
  });
  var open = same.filter(function (p) { return CRM.OPEN_STAGES.indexOf(PXC_status_(p, 'Stage')) >= 0; });
  if (open.length === 1) return open[0];
  if (open.length > 1) return null;
  var booked = same.filter(function (p) {
    var start = PXC_date_(p, 'Job date');
    return PXC_status_(p, 'Stage') === 'Booked' && start && PXC_iso_(q.saved) < start;
  });
  return booked.length === 1 ? booked[0] : null;
}

function PXC_newProps_(q) {
  var p = {
    'Client': { title: [{ text: { content: q.name } }] },
    'Stage': { status: { name: q.pdf ? 'Quoted' : 'Lead' } },
    'Quote key': PXC_rt_(q.key),
    'Quote ref': PXC_rt_(q.ref),
    'Quote total ex GST': { number: q.ex },
    'Quote total inc GST': { number: q.inc },
    'Services': PXC_rt_(PXC_serviceLine_(q)),
    'Job address': PXC_rt_(q.address),
    'Suburb': PXC_rt_(q.suburb),
    'Notes': PXC_rt_('Added by quote sync ' + PXC_fmt_(new Date()) + ' from ' + q.ref + '.')
  };
  if (q.location) p['Location'] = { select: { name: q.location } };
  if (q.pdf) p['Quote PDF'] = { url: q.pdf };
  if (q.sent && q.pdf) p['Quote sent'] = { date: { start: PXC_iso_(q.sent) } };
  if (q.phone) p['Phone'] = { phone_number: q.phone };
  if (q.email) p['Email'] = { email: q.email };
  if (q.area) p['Area m2'] = { number: q.area };
  if (q.jobType.length) p['Job type'] = { multi_select: q.jobType.map(function (n) { return { name: n }; }) };
  if (q.sent && q.pdf) p['Next follow up'] = { date: { start: PXC_iso_(PXC_addDays_(q.sent, 7)) } };
  return p;
}

/** Only fields that changed. Never blanks a field Dom filled in, never moves a locked stage. */
function PXC_mergeProps_(page, q) {
  var out = {};
  var stage = PXC_status_(page, 'Stage');
  var keys = PXC_split_(PXC_text_(page, 'Quote key'));
  var refs = PXC_split_(PXC_text_(page, 'Quote ref'));
  var isNewQuote = keys.indexOf(q.key) < 0;

  if (isNewQuote) {
    keys.push(q.key);
    if (q.ref && refs.indexOf(q.ref) < 0) refs.push(q.ref);
    out['Quote key'] = PXC_rt_(keys.join(', '));
    out['Quote ref'] = PXC_rt_(refs.join(', '));
  }

  // Services: one line per quote, replaced in place for this key.
  var lines = PXC_text_(page, 'Services').split('\n').filter(function (l) {
    return l.trim() && l.indexOf('[' + q.key + ']') < 0;
  });
  lines.push(PXC_serviceLine_(q));
  var svc = lines.join('\n');
  if (svc !== PXC_text_(page, 'Services')) out['Services'] = PXC_rt_(svc);

  // Totals follow the newest quote on the row, unless the job is already locked in.
  if (CRM.LOCKED_STAGES.indexOf(stage) < 0) {
    if (PXC_number_(page, 'Quote total ex GST') !== q.ex) out['Quote total ex GST'] = { number: q.ex };
    if (PXC_number_(page, 'Quote total inc GST') !== q.inc) out['Quote total inc GST'] = { number: q.inc };
  }

  var locked = CRM.LOCKED_STAGES.indexOf(stage) >= 0;
  var curPdf = PXC_url_(page, 'Quote PDF');
  if (q.pdf && curPdf !== q.pdf && (!curPdf || !locked)) out['Quote PDF'] = { url: q.pdf };
  var curLoc = PXC_select_(page, 'Location');
  if (q.location && curLoc !== q.location && (!curLoc || !locked)) out['Location'] = { select: { name: q.location } };
  if (!PXC_text_(page, 'Job address') && q.address) out['Job address'] = PXC_rt_(q.address);
  if (!PXC_text_(page, 'Suburb') && q.suburb) out['Suburb'] = PXC_rt_(q.suburb);
  if (!PXC_phone_(page) && q.phone) out['Phone'] = { phone_number: q.phone };
  if (!PXC_email_(page) && q.email) out['Email'] = { email: q.email };
  if (!PXC_number_(page, 'Area m2') && q.area) out['Area m2'] = { number: q.area };

  if (q.pdf && q.sent) {
    var sentIso = PXC_iso_(q.sent);
    var curSent = PXC_date_(page, 'Quote sent');
    if (!curSent || (sentIso > curSent && !locked)) out['Quote sent'] = { date: { start: sentIso } };
    if (stage === 'Lead') {
      out['Stage'] = { status: { name: 'Quoted' } };
      if (!PXC_date_(page, 'Next follow up')) out['Next follow up'] = { date: { start: PXC_iso_(PXC_addDays_(q.sent, 7)) } };
    }
  }
  return out;
}

/* ------------------------------------------------------------------ invoices */

function PXC_syncInvoices_(ctx) {
  var sh = ctx.ss.getSheetByName(CRM.INVOICES);
  var rows = sh.getDataRange().getValues();
  var head = rows.shift().map(function (h) { return String(h).trim(); });
  var col = function (n) { return head.indexOf(n); };
  var c = {
    no: col('Invoice No'), key: col('Quote Key'), type: col('Type'), date: col('Invoice Date'),
    due: col('Amount Due (inc GST)'), paid: col('Paid'), paidDate: col('Paid Date'), void: col('Void')
  };

  var byKey = {};
  rows.forEach(function (r) {
    var key = String(r[c.key] || '').trim();
    var type = String(r[c.type] || '').trim();
    var voided = c.void >= 0 && (r[c.void] === true || String(r[c.void]).toUpperCase() === 'TRUE');
    if (!/^PXT-\d+$/.test(key) || /void/i.test(type) || voided) return;
    (byKey[key] = byKey[key] || []).push({
      no: String(r[c.no]).trim(),
      type: type,
      due: PXC_num_(r[c.due]),
      paid: r[c.paid] === true || String(r[c.paid]).toUpperCase() === 'TRUE',
      paidDate: PXC_parseDate_(r[c.paidDate])
    });
  });

  ctx._invByKey = byKey;
  var pages = PXC_allPages_(ctx);
  var stats = { rowsChecked: pages.length, updated: 0 };
  pages.forEach(function (p) {
    var invs = [];
    PXC_split_(PXC_text_(p, 'Quote key')).forEach(function (k) { invs = invs.concat(byKey[k] || []); });
    if (!invs.length) return;

    var deps = invs.filter(function (v) { return /deposit/i.test(v.type); });
    var finals = invs.filter(function (v) { return /final|full payment/i.test(v.type); });
    var out = {};

    // Ticks only ever go on (never off). Invoice text is only written over when it is empty
    // or was written by this script, so notes Dom or Chrome Claude typed are kept.
    if (deps.length) {
      var depPaid = deps.some(function (v) { return v.paid; });
      var depText = deps.map(PXC_invText_).join('; ');
      if (depPaid && !PXC_checkbox_(p, 'Deposit paid')) out['Deposit paid'] = { checkbox: true };
      if (PXC_canOverwrite_(PXC_text_(p, 'Deposit invoice'), depText)) out['Deposit invoice'] = PXC_rt_(depText);
    }
    if (finals.length) {
      var last = finals[finals.length - 1];
      var finPaid = finals.every(function (v) { return v.paid; });
      var finText = finals.map(PXC_invText_).join('; ');
      if (finPaid && !PXC_checkbox_(p, 'Final paid')) out['Final paid'] = { checkbox: true };
      if (PXC_canOverwrite_(PXC_text_(p, 'Final invoice'), finText)) out['Final invoice'] = PXC_rt_(finText);
      if (last.due && !PXC_number_(p, 'Final amount inc GST')) out['Final amount inc GST'] = { number: last.due };
    }
    if (Object.keys(out).length) {
      PXC_write_(ctx, 'update', p, out, { key: PXC_text_(p, 'Quote key'), name: PXC_title_(p) });
      stats.updated++;
    }
  });
  return stats;
}

/* ------------------------------------------------------------------ stages */

/**
 * Stages move on their own, from facts only, and only ever forwards:
 *   quote sent                          -> Quoted
 *   deposit invoice raised              -> Accepted
 *   contract signed and deposit paid    -> Booked
 *   job dates have started (calendar)   -> In progress
 *   final invoice raised                -> Invoiced
 *   final invoice paid                  -> Paid
 * A site visit on the calendar puts a Lead on Site visit. Lost is set by a person (or the
 * 90 day rule later) and only comes back if a deposit invoice is raised. Old "Done" rows
 * become Invoiced or Paid once there is a final invoice or the Final paid tick to go by.
 */
function PXC_syncStages_(ctx) {
  var pages = PXC_allPages_(ctx);
  var byKey = ctx._invByKey || {};
  var events = PXC_events_(ctx);
  var today = ctx.today || Utilities.formatDate(new Date(), 'Australia/Brisbane', 'yyyy-MM-dd');
  var stats = { checked: pages.length, moved: 0, calendar: events === null ? 'not available' : events.length };
  pages.forEach(function (p) {
    if (p.archived || p.in_trash) return;
    var cur = PXC_status_(p, 'Stage');
    var invs = [];
    PXC_split_(PXC_text_(p, 'Quote key')).forEach(function (k) { invs = invs.concat(byKey[k] || []); });
    var deps = invs.filter(function (v) { return /deposit/i.test(v.type); });
    var finals = invs.filter(function (v) { return /final|full payment/i.test(v.type); });
    var cal = PXC_calendarFacts_(PXC_title_(p), events || [], today);
    var jobStart = cal.jobStart || PXC_date_(p, 'Job date');
    var f = {
      stage: cur,
      hasQuote: !!(PXC_url_(p, 'Quote PDF') || PXC_date_(p, 'Quote sent')),
      visit: cal.visit,
      depInvoice: deps.length > 0,
      depPaid: deps.some(function (v) { return v.paid; }) || PXC_checkbox_(p, 'Deposit paid'),
      contract: PXC_checkbox_(p, 'Contract signed'),
      finals: finals.length,
      finalsPaid: finals.length > 0 && finals.every(function (v) { return v.paid; }),
      finalTick: PXC_checkbox_(p, 'Final paid'),
      hasDates: !!jobStart,
      jobStarted: !!jobStart && String(jobStart).slice(0, 10) <= today
    };
    var next = PXC_stageFor_(f);
    if (!next || next === cur) return;
    var out = { 'Stage': { status: { name: next } } };
    if (cal.jobStart && !PXC_date_(p, 'Job date')) out['Job date'] = { date: cal.jobEnd && cal.jobEnd !== cal.jobStart ? { start: cal.jobStart, end: cal.jobEnd } : { start: cal.jobStart } };
    PXC_write_(ctx, 'update', p, out, { key: 'stage ' + (cur || 'none') + ' > ' + next, name: PXC_title_(p) });
    PXC_applyLocal_(p, out);
    stats.moved++;
  });
  return stats;
}

function PXC_rank_(stage) {
  if (stage === 'Done') return CRM.STAGES.indexOf('Invoiced'); // old name for a finished job
  return CRM.STAGES.indexOf(stage);
}

/** Pure. f = the facts for one row. Returns the stage it should be on (never earlier than it is now). */
function PXC_stageFor_(f) {
  var cur = f.stage || 'Lead';
  var target = 'Lead';
  if (f.visit) target = 'Site visit';
  if (f.hasQuote) target = 'Quoted';
  // An invoice for the whole job raised before the job starts works like a deposit invoice.
  var upfront = f.finals > 0 && f.hasDates && !f.jobStarted;
  if (f.depInvoice || upfront) target = 'Accepted';
  if (f.contract && (f.depPaid || (upfront && f.finalsPaid))) target = 'Booked';
  if (f.jobStarted && PXC_rank_(target) >= PXC_rank_('Accepted')) target = 'In progress';
  if (f.finals > 0 && !upfront) target = f.finalsPaid ? 'Paid' : 'Invoiced';

  if (cur === 'Done') {
    if (target === 'Paid' || f.finalTick) return 'Paid';
    return f.finals > 0 ? 'Invoiced' : 'Done';
  }
  if (cur === 'Lost') return PXC_rank_(target) >= PXC_rank_('Accepted') ? target : 'Lost';
  if (PXC_rank_(cur) < 0) return target; // empty or unknown stage
  return PXC_rank_(target) > PXC_rank_(cur) ? target : cur;
}

/** Calendar events from the last 4 months to 2 months ahead, or null when the calendar can't be read. */
function PXC_events_(ctx) {
  if (ctx.events !== undefined) return ctx.events;
  try {
    var cal = CalendarApp.getCalendarById(ctx.props.getProperty('CRM_CALENDAR') || CRM.CALENDAR);
    if (!cal) return (ctx.events = null);
    var now = new Date(), tz = 'Australia/Brisbane';
    ctx.events = cal.getEvents(new Date(now.getTime() - 120 * 86400000), new Date(now.getTime() + 60 * 86400000)).map(function (e) {
      var all = e.isAllDayEvent();
      var s = all ? e.getAllDayStartDate() : e.getStartTime();
      var en = all ? new Date(e.getAllDayEndDate().getTime() - 86400000) : e.getEndTime();
      return { title: e.getTitle(), start: Utilities.formatDate(s, tz, 'yyyy-MM-dd'), end: Utilities.formatDate(en, tz, 'yyyy-MM-dd') };
    });
  } catch (e) {
    ctx.events = null; // not authorised yet: stages still move from invoices and the CRM job date
  }
  return ctx.events;
}

/** The client's job event (most recent one that has started, else the next one) and whether a site visit is on the calendar. */
function PXC_calendarFacts_(title, events, today) {
  var out = { visit: false, jobStart: '', jobEnd: '' };
  var who = PXC_personTokens_(title);
  if (!who.length) return out;
  var jobs = [];
  events.forEach(function (e) {
    if (!who.some(function (pair) { return PXC_titleHasName_(e.title, pair); })) return;
    if (CRM.VISIT_WORDS.test(e.title)) { out.visit = true; return; }
    if (e.end > e.start || /m2|seal|epoxy|grind|flake|coat|polish|job/i.test(e.title)) jobs.push(e);
  });
  if (!jobs.length) return out;
  jobs.sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });
  var started = jobs.filter(function (e) { return e.start <= today; });
  var pick = started.length ? started[started.length - 1] : jobs[0];
  out.jobStart = pick.start; out.jobEnd = pick.end || pick.start;
  return out;
}
/** Name pairs to look for: "Jo Smith" gives one, "Acme Gym (Jo Smith)" gives both sides of the brackets. */
function PXC_personTokens_(title) {
  var t = String(title || '');
  var m = t.match(/^(.*?)\s*\((.*?)\)\s*$/);
  var parts = m ? [m[1], m[2]] : [t];
  return parts.map(function (x) {
    var w = PXC_normName_(x).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(function (y) { return y.length > 1 && y !== 'and'; });
    return w.length >= 2 ? [w[0], w[w.length - 1]] : null;
  }).filter(Boolean);
}
/** First name must be in the event title; the surname may be one letter out (a typo on the calendar). */
function PXC_titleHasName_(eventTitle, who) {
  var words = PXC_normName_(eventTitle).replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.indexOf(who[0]) < 0) return false;
  return words.some(function (w) { return w === who[1] || (who[1].length >= 5 && PXC_oneOff_(w, who[1])); });
}
function PXC_oneOff_(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

var PXC_MACHINE_INV_ = /^(INV-\d{4}-\d{3} \$\d+\.\d{2} \((Paid[^)]*|not paid)\)(; )?)+$/;
function PXC_canOverwrite_(current, next) {
  if (current === next) return false;
  return !current || PXC_MACHINE_INV_.test(current);
}

function PXC_invText_(v) {
  return v.no + ' $' + v.due.toFixed(2) + (v.paid ? ' (Paid' + (v.paidDate ? ' ' + PXC_fmt_(v.paidDate) : '') + ')' : ' (not paid)');
}

/* ------------------------------------------------------------------ Notion I/O */

function PXC_allPages_(ctx) {
  if (ctx._pages) return ctx._pages;
  var out = [], cursor = null;
  do {
    var body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    var res = PXC_notion_(ctx, 'post', '/databases/' + CRM.DB_ID + '/query', body);
    out = out.concat(res.results || []);
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);
  ctx._pages = out;
  return out;
}

function PXC_write_(ctx, kind, page, props, q) {
  var label = (kind === 'create' ? 'create ' : 'update ') + (q.name || '') + ' ' + (q.key || '');
  ctx.planned.push({ kind: kind, page: page ? page.id : null, props: props });
  PXC_log_(ctx, kind, q.key || '', label + ' : ' + Object.keys(props).join(', '));
  if (ctx.dryRun) return kind === 'create' ? PXC_fakePage_(props) : page;
  if (kind === 'create') {
    return PXC_notion_(ctx, 'post', '/pages', { parent: { database_id: CRM.DB_ID }, properties: props });
  }
  return PXC_notion_(ctx, 'patch', '/pages/' + page.id, { properties: props });
}

function PXC_notion_(ctx, method, path, body) {
  var opts = {
    method: method,
    muteHttpExceptions: true,
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ctx.token, 'Notion-Version': CRM.NOTION_VERSION }
  };
  if (body) opts.payload = JSON.stringify(body);
  for (var attempt = 0; attempt < 4; attempt++) {
    var res = UrlFetchApp.fetch('https://api.notion.com/v1' + path, opts);
    var code = res.getResponseCode();
    if (code === 429 || code >= 500) { Utilities.sleep(1000 * (attempt + 1)); continue; }
    var json = JSON.parse(res.getContentText() || '{}');
    if (code >= 300) throw new Error('Notion ' + code + ' on ' + path + ': ' + (json.message || res.getContentText()));
    return json;
  }
  throw new Error('Notion kept failing on ' + path);
}

/* ------------------------------------------------------------------ sync log + hashes */

function PXC_logSheet_(ctx) {
  var sh = ctx.ss.getSheetByName(CRM.LOG_SHEET);
  if (!sh) {
    sh = ctx.ss.insertSheet(CRM.LOG_SHEET);
    sh.appendRow(['When', 'What', 'Quote key', 'Detail']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function PXC_log_(ctx, what, key, detail) {
  PXC_logSheet_(ctx).appendRow([new Date(), (ctx.dryRun ? 'DRY ' : '') + what, key, String(detail).slice(0, 2000)]);
}

function PXC_loadHashes_(ctx) {
  try { return JSON.parse(ctx.props.getProperty('CRM_HASHES') || '{}'); } catch (e) { return {}; }
}

function PXC_saveHashes_(ctx, h) {
  ctx.props.setProperty('CRM_HASHES', JSON.stringify(h));
}

function PXC_hash_(q) {
  return [q.ref, q.name, q.ex, q.inc, q.pdf, q.location, q.services, q.suburb, q.address,
    q.phone, q.email, q.sent ? PXC_iso_(q.sent) : ''].join('|');
}

/* ------------------------------------------------------------------ snapshot parsing */

function PXC_services_(snap) {
  var seen = [];
  (snap.lines || []).forEach(function (l) {
    var c = String(l.category || '').trim();
    if (!c || /^(travel|waste disposal|disposal run travel|book today discount)$/i.test(c)) return;
    if (seen.indexOf(c) < 0) seen.push(c);
  });
  if (!seen.length && snap.service) seen.push(String(snap.service));
  return seen.join(', ');
}

function PXC_jobTypes_(snap) {
  var t = [];
  var add = function (n) { if (t.indexOf(n) < 0) t.push(n); };
  (snap.lines || []).forEach(function (l) {
    var s = (String(l.category) + ' ' + String(l.desc)).toLowerCase();
    if (/metallic/.test(s)) add('Metallic epoxy');
    else if (/flake/.test(s)) add('Flake');
    else if (/epoxy|hychem|solid colour/.test(s)) add('Epoxy');
    if (/tint/.test(s)) add('Tinted sealer');
    else if (/grind and seal|grind & seal|clear seal/.test(s)) add('Grind and seal');
    if (/pressure/.test(s)) add('Pressure washing');
    if (/repair|crack|spall|joint|concrete cancer/.test(s)) add('Repairs');
    if (/line mark/.test(s)) add('Line marking');
  });
  return t;
}

function PXC_area_(snap) {
  var total = 0;
  (snap.lines || []).forEach(function (l) {
    if (/waste|disposal|travel|add-ons|demolition/i.test(String(l.category))) return;
    var m = String(l.desc || '').match(/([\d.]+)\s*m²/);
    if (m) total += parseFloat(m[1]);
  });
  return total ? Math.round(total * 100) / 100 : 0;
}

function PXC_serviceLine_(q) {
  return q.ref + ' ' + (q.services || 'Quote') + ', $' + q.inc.toFixed(2) + ' inc GST [' + q.key + ']';
}

function PXC_location_(v) {
  var s = String(v || '').trim().toLowerCase();
  if (s === 'internal') return 'Internal';
  if (s === 'external') return 'External';
  if (s === 'both') return 'Both';
  return '';
}

/* ------------------------------------------------------------------ property readers */

function PXC_prop_(p, n) { return (p && p.properties && p.properties[n]) || {}; }
function PXC_title_(p) { return ((PXC_prop_(p, 'Client').title || [])[0] || {}).plain_text || PXC_plain_(PXC_prop_(p, 'Client').title); }
function PXC_text_(p, n) { return PXC_plain_(PXC_prop_(p, n).rich_text); }
function PXC_plain_(arr) { return (arr || []).map(function (t) { return t.plain_text || (t.text && t.text.content) || ''; }).join(''); }
function PXC_number_(p, n) { var v = PXC_prop_(p, n).number; return v === undefined ? null : v; }
function PXC_url_(p, n) { return PXC_prop_(p, n).url || ''; }
function PXC_phone_(p) { return PXC_prop_(p, 'Phone').phone_number || ''; }
function PXC_email_(p) { return PXC_prop_(p, 'Email').email || ''; }
function PXC_checkbox_(p, n) { return PXC_prop_(p, n).checkbox === true; }
function PXC_status_(p, n) { var s = PXC_prop_(p, n).status; return s ? s.name : ''; }
function PXC_select_(p, n) { var s = PXC_prop_(p, n).select; return s ? s.name : ''; }
function PXC_date_(p, n) { var d = PXC_prop_(p, n).date; return d ? d.start : ''; }

/** After a dry-run or live update, mirror the change locally so later quotes in the same run see it. */
function PXC_applyLocal_(page, props) {
  Object.keys(props).forEach(function (k) {
    var v = props[k];
    if (v.rich_text) v = { rich_text: v.rich_text.map(function (t) { return { plain_text: t.text.content, text: t.text }; }) };
    page.properties[k] = v;
  });
}

function PXC_fakePage_(props) {
  var page = { id: 'dry-' + Math.random().toString(36).slice(2), properties: {} };
  PXC_applyLocal_(page, props);
  page.properties['Client'] = { title: [{ plain_text: props.Client.title[0].text.content }] };
  return page;
}

/* ------------------------------------------------------------------ small helpers */

function PXC_rt_(s) { return { rich_text: s ? [{ text: { content: String(s).slice(0, 1990) } }] : [] }; }
function PXC_split_(s) { return String(s || '').split(/[,;\s]+/).map(function (x) { return x.trim(); }).filter(function (x) { return /^PXT-/.test(x); }); }
function PXC_clean_(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
function PXC_normName_(s) { return PXC_clean_(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function PXC_digits_(s) { var d = String(s || '').replace(/\D/g, ''); return d.replace(/^61/, '0'); }
function PXC_num_(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/[$,\s]/g, '')); return isNaN(n) ? 0 : n; }
function PXC_round2_(n) { return Math.round(n * 100) / 100; }
function PXC_isNeverContact_(name) {
  var n = PXC_normName_(name);
  return CRM.NEVER_CONTACT.some(function (x) { return n.indexOf(x) >= 0; });
}
function PXC_parseDate_(v) {
  if (!v) return null;
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v) ? null : new Date(v.getFullYear(), v.getMonth(), v.getDate());
  var m = String(v).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
}
function PXC_addDays_(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function PXC_iso_(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function PXC_fmt_(d) { return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
