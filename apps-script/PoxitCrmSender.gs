/**
 * PoxitCrmSender.gs  (Poxit CRM stage 2: sending)
 *
 * Lives in the "Poxit CRM API" script next to PoxitCrmApi.gs (uses its CAPI_* helpers, its Notion
 * token and its web entry). The daily script only DRAFTS into the Outbox. This file is the part
 * that sends, and it only ever sends rows whose Status is Approved:
 *
 *   - Emails go from here, from Dom's Gmail, every 10 minutes (CSND_run on a timer).
 *   - Texts go from the Mac, from Dom's own number in Messages. The Mac asks this script what is
 *     due (senderDue), sends, checks delivery, and reports back (senderMark). The Mac uses its own
 *     key (Script Property CRM_SENDER_KEY, 24+ characters), never the app PIN.
 *   - A row is marked Sent with the time and how it went.
 *   - Anything Dom needs to look at goes back to Drafted with the reason in capitals at the front
 *     of Why flagged, so it shows in the app's Outbox: SEND FAILED, NOT DELIVERED, TOO LATE,
 *     LANDLINE, NO NUMBER, NO EMAIL, EMPTY, DO NOT CONTACT, NO CLIENT. A flagged row is never sent or
 *     approved by the script. It goes again only when Dom approves it again.
 *   - A message with a set time (the 4pm reminder) that is more than 4 hours late is not sent.
 *   - Nothing is sent outside sending hours, and nothing on Christmas Day.
 *
 * SAFE BY DEFAULT. Script Properties:
 *   CRM_SEND        off. While it is off this file sends nothing, changes nothing and hands the Mac nothing.
 *   CRM_AUTO_FROM   blank. Every message waits for Dom's Approve. Set a date (2026-12-29) and clean
 *                   drafts made by the daily rules and dated from that day on are approved here.
 *   CRM_SENDER_KEY  made on the Mac by the installer and pasted in by Dom. Never typed by anyone else.
 *   CRM_SEND_HOURS  07:30-19:30. Nothing goes to a client outside these hours. It waits for the morning.
 *
 * Order: CSND_dryRun (shows what it would do), CRM_SEND = on, CSND_setup (the 10 minute timer).
 */

var CSND = { BATCH: 5, MAX_EMAILS: 10, MEMO_DAYS: 3, TZ: 'Australia/Brisbane', HOURS: '07:30-19:30', LATE_HOURS: 4, UPDATE_HOURS: 24,
  SEP: ' || ', FLAGS: /^(DO NOT CONTACT|NO CLIENT|LANDLINE|NO NUMBER|NO EMAIL|EMPTY|SEND FAILED|NOT DELIVERED|TOO LATE)/,
  AUTO_TAG: /\[auto [a-z]+ /, NO_AUTO_TYPES: { 'Other': 1, 'Weather change': 1, 'Payment reminder': 1 } };

/* ------------------------------------------------------------------ entry points */

function CSND_run() { return CSND_go_(false); }
function CSND_dryRun() { var r = CSND_go_(true); Logger.log(JSON.stringify(r)); return r; }

/** Run once: installs the 10 minute timer. Asks for permission to send from Gmail. */
function CSND_setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'CSND_run') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('CSND_run').timeBased().everyMinutes(10).create();
  var s = CSND_settings_(PropertiesService.getScriptProperties());
  return 'Sender timer set for every 10 minutes. Sending is ' + (s.send ? 'ON' : 'OFF') + '. Automatic approval ' + (s.autoFrom ? 'from ' + s.autoFrom : 'is off') + '.';
}

/** Stops the timer. Sending from the Mac stops when CRM_SEND is set to off. */
function CSND_stop() {
  var n = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'CSND_run') { ScriptApp.deleteTrigger(t); n++; } });
  return 'Sender timer removed (' + n + ').';
}

function CSND_settings_(props) {
  var hours = String(props.getProperty('CRM_SEND_HOURS') || '').trim(), from = String(props.getProperty('CRM_AUTO_FROM') || '').trim();
  return {
    send: String(props.getProperty('CRM_SEND') || 'off').toLowerCase() === 'on',
    autoFrom: /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : '',
    key: String(props.getProperty('CRM_SENDER_KEY') || ''),
    hours: /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(hours) ? hours : CSND.HOURS
  };
}

/* ------------------------------------------------------------------ the plan (pure, no Google calls) */

/** An Australian mobile as +614xxxxxxxx, or '' when the number cannot take a text. */
function CSND_mobile_(v) {
  var d = String(v || '').replace(/[^\d+]/g, '');
  if (/^\+?614\d{8}$/.test(d)) return '+' + d.replace(/^\+/, '');
  if (/^04\d{8}$/.test(d)) return '+61' + d.slice(1);
  return '';
}

/** A date (start of that day in Brisbane) or a full date and time, as milliseconds. */
function CSND_time_(v) {
  var s = String(v || '');
  return new Date(s.length <= 10 ? s + 'T00:00:00+10:00' : s).getTime();
}

/**
 * input: { rows, now 'yyyy-mm-ddThh:mm:ss+10:00', settings, blocked: { clientId: true } }
 *   rows: [{ id, status, channel, sendTo, emailTo, emailCc, subject, text, why, type, message, sendOn, clientIds }]
 * returns { approve: [id], flag: [{ id, why }], emails: [row], texts: [{ id, to, text, type, client }], note }
 */
function CSND_plan_(input) {
  var s = input.settings || {}, now = String(input.now), today = now.slice(0, 10), nowMs = CSND_time_(now);
  var out = { approve: [], flag: [], emails: [], texts: [], note: '' };
  if (/-12-25$/.test(today)) { out.note = 'Christmas Day: nothing is sent.'; return out; }
  var hours = String(s.hours || CSND.HOURS).split('-'), clock = now.slice(11, 16);
  var open = clock >= hours[0] && clock <= hours[1];
  if (!open) out.note = 'Outside sending hours (' + hours.join(' to ') + '): messages wait.';
  (input.rows || []).forEach(function (r) {
    var isText = r.channel !== 'Email';
    var timed = String(r.sendOn || '').length > 10;
    var dueMs = r.sendOn ? CSND_time_(r.sendOn) : 0;
    var due = dueMs <= nowMs;
    var marks = (r.clientIds || []).map(function (id) { return (input.blocked && input.blocked[id]) || ''; });
    var blocked = !!r.never || marks.some(function (m) { return m === true || m === 'y'; });
    var gone = marks.some(function (m) { return m === 'missing'; });
    var flagged = CSND.FLAGS.test(String(r.why || ''));
    var problem = '';
    if (blocked) problem = 'DO NOT CONTACT: this client is marked Do not contact.';
    else if (gone) problem = 'NO CLIENT: the client row for this message could not be read, so Do not contact could not be checked. Fix the row, then approve it again.';
    else if (isText && !CSND_mobile_(r.sendTo)) problem = r.sendTo ? 'LANDLINE: ' + r.sendTo + ' cannot take a text. Switch it to email or call.' : 'NO NUMBER: add a mobile or switch it to email.';
    else if (!isText && !r.emailTo) problem = 'NO EMAIL: add an email address.';
    else if (!String(r.text || '').trim()) problem = 'EMPTY: there is no message text.';
    else if (timed && nowMs - dueMs > CSND.LATE_HOURS * 3600000) problem = 'TOO LATE: this was due at ' + String(r.sendOn).slice(11, 16) + ' on ' + String(r.sendOn).slice(0, 10) + ' and was not sent in time. Call or text them yourself.';
    if (problem) {
      if (r.status === 'Approved' || !flagged) out.flag.push({ id: r.id, why: problem });
      return;
    }
    if (r.status === 'Approved') {
      if (!s.send || !due || !open) return;
      if (isText) out.texts.push({ id: r.id, to: CSND_mobile_(r.sendTo), text: r.text, type: r.type || '', client: r.message || '' });
      else out.emails.push(r);
    } else if (r.status === 'Drafted') {
      var auto = s.autoFrom && today >= s.autoFrom && String(r.sendOn || '').slice(0, 10) >= s.autoFrom;
      if (auto && !flagged && CSND.AUTO_TAG.test(String(r.why || '')) && !CSND.NO_AUTO_TYPES[r.type || 'Other']) out.approve.push(r.id);
    }
  });
  out.texts = out.texts.slice(0, CSND.BATCH);
  out.emails = out.emails.slice(0, CSND.MAX_EMAILS);
  return out;
}

/* ------------------------------------------------------------------ the 10 minute run: flags, automatic approval, emails */

function CSND_go_(dry) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { status: 'busy' };
  try {
    var s = CSND_settings_(PropertiesService.getScriptProperties());
    if (!s.send && !dry) return { sending: 'off', note: 'Sending is switched off (Script Property CRM_SEND). Nothing was read or changed.' };
    var nowD = new Date(), rows = CSND_rows_();
    var plan = CSND_plan_({ rows: rows, now: CSND_now_(nowD), settings: dry ? { send: true, autoFrom: s.autoFrom, hours: s.hours } : s, blocked: CSND_blocked_(rows) });
    var done = { sending: s.send ? 'on' : 'off', approved: 0, flagged: 0, emailed: 0, failed: 0, textsWaiting: plan.texts.length, note: plan.note };
    if (dry) {
      done.wouldApprove = plan.approve.length; done.wouldEmail = plan.emails.length; done.wouldText = plan.texts.length;
      done.wouldFlag = plan.flag.map(function (f) { return f.why.split(':')[0]; });
      return done;
    }
    plan.flag.forEach(function (f) { CSND_flag_(f.id, f.why); done.flagged++; });
    plan.approve.forEach(function (id) { CAPI_notion_('patch', '/pages/' + id, { properties: { 'Status': { status: { name: 'Approved' } } } }); done.approved++; });
    var props = PropertiesService.getScriptProperties();
    plan.emails.forEach(function (r) {
      // An email that has gone is written down here before Notion is told. If Notion does not take the
      // update, the next run marks the row and does NOT send the email a second time.
      var key = 'CSND_SENT_' + String(r.id).replace(/-/g, ''), memo = null;
      try { memo = JSON.parse(props.getProperty(key) || 'null'); } catch (e0) { memo = null; }
      if (memo && nowD.getTime() - memo.at > CSND.MEMO_DAYS * 86400000) memo = null;
      if (!memo) {
        try {
          GmailApp.sendEmail(r.emailTo, r.subject || 'Poxit Flooring', r.text, r.emailCc ? { cc: r.emailCc } : {});
        } catch (e) {
          try { CSND_flag_(r.id, 'SEND FAILED: ' + String((e && e.message) || e).slice(0, 140)); } catch (e1) {}
          done.failed++;
          return;
        }
        memo = { at: nowD.getTime(), note: 'Emailed ' + Utilities.formatDate(nowD, CSND.TZ, 'd MMM h:mm a') };
        props.setProperty(key, JSON.stringify(memo));
        done.emailed++;
      }
      try { CSND_markSent_(r.id, r.clientIds, new Date(memo.at), memo.note); props.deleteProperty(key); }
      catch (e2) { done.unmarked = (done.unmarked || 0) + 1; }
    });
    console.log(JSON.stringify(done));
    return done;
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ the Mac sender's calls */

function CSND_handle_(body) {
  var s = CSND_settings_(PropertiesService.getScriptProperties());
  if (s.key.length < 24) return { status: 'error', code: 'setup', message: 'Set CRM_SENDER_KEY (24 or more characters) in Script Properties.' };
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('csnd_fails') || 0);
  if (fails >= CAPI.MAX_FAILS) return { status: 'error', code: 'locked', message: 'Too many wrong sender keys. Try again in 15 minutes.' };
  if (String(body.sender || '') !== s.key) {
    cache.put('csnd_fails', String(fails + 1), 900);
    return { status: 'error', code: 'key', message: 'Wrong sender key.' };
  }
  var nowD = new Date();
  if (body.action === 'senderPing') return { status: 'ok', sending: s.send ? 'on' : 'off', hours: s.hours, auto: s.autoFrom || 'off' };
  if (body.action === 'senderDue') {
    if (!s.send) return { status: 'ok', due: [], note: 'Sending is switched off (Script Property CRM_SEND).' };
    var rows = CSND_rows_().filter(function (r) { return r.status === 'Approved' && r.channel !== 'Email'; });
    var plan = CSND_plan_({ rows: rows, now: CSND_now_(nowD), settings: s, blocked: CSND_blocked_(rows) });
    plan.flag.forEach(function (f) { CSND_flag_(f.id, f.why); });
    return { status: 'ok', due: plan.texts, note: plan.note };
  }
  if (body.action === 'senderMark') {
    var id = CAPI_id_(body.id);
    var page = CAPI_notion_('get', '/pages/' + id);
    var db = String((page && page.parent && page.parent.database_id) || '').replace(/-/g, '');
    if (db !== CAPI.OUTBOX) return { status: 'error', code: 'state', message: 'Not an Outbox message.' };
    var P = page.properties, status = CAPI_read_(P['Status'], 'status');
    var note = String(body.note || '').replace(/\s+/g, ' ').replace(/\|/g, '/').slice(0, 160);
    var clients = CAPI_read_(P['Client'], 'relation') || [];
    if (CAPI_read_(P['Channel'], 'select') === 'Email') return { status: 'error', code: 'state', message: 'Emails are sent by the script, not the Mac.' };
    if (status === 'Approved') {
      if (body.result === 'sent') CSND_markSent_(id, clients, nowD, note || 'Sent from the Mac');
      else if (body.result === 'failed') CSND_flag_(id, 'SEND FAILED: ' + (note || 'no reason given'));
      else return { status: 'error', code: 'state', message: 'A message waiting to be sent can only be marked sent or failed.' };
      return { status: 'ok' };
    }
    // a later delivery report on a text the Mac sent in the last day
    var sentAt = P['Sent at'] && P['Sent at'].date ? P['Sent at'].date.start : '';
    var fresh = sentAt && nowD.getTime() - new Date(sentAt).getTime() < CSND.UPDATE_HOURS * 3600000;
    if (status !== 'Sent' || !fresh) return { status: 'error', code: 'state', message: 'That message is not waiting on the Mac.' };
    if (body.result === 'sent') return { status: 'ok', note: 'Already marked Sent.' };   // the Mac telling us twice
    if (body.result === 'delivered') CSND_note_(id, note || 'Delivered');
    else if (body.result === 'undelivered') CSND_flag_(id, 'NOT DELIVERED: ' + (note || 'sent but not delivered') + ' Call them, or approve it again to resend.');
    else if (body.result === 'failed') CSND_flag_(id, 'SEND FAILED: ' + (note || 'no reason given'));
    else return { status: 'error', code: 'state', message: 'result must be sent, delivered, undelivered or failed' };
    return { status: 'ok' };
  }
  return { status: 'error', message: 'Unknown action' };
}

/* ------------------------------------------------------------------ Notion I/O */

function CSND_now_(d) { return Utilities.formatDate(d, CSND.TZ, "yyyy-MM-dd'T'HH:mm:ss") + '+10:00'; }

/** Drafted and Approved Outbox rows with every field the sender needs. */
function CSND_rows_() {
  return CAPI_queryAll_(CAPI.OUTBOX, { filter: { or: [
    { property: 'Status', status: { equals: 'Drafted' } },
    { property: 'Status', status: { equals: 'Approved' } }
  ] } }).map(function (p) {
    var P = p.properties, so = P['Send on'] && P['Send on'].date;
    return { id: p.id, status: CAPI_read_(P['Status'], 'status'), channel: CAPI_read_(P['Channel'], 'select') || 'Text',
      sendTo: CAPI_read_(P['Send to'], 'phone_number') || '', emailTo: CAPI_read_(P['Email to'], 'email') || '',
      emailCc: CAPI_read_(P['Email cc'], 'rich_text') || '', subject: CAPI_read_(P['Subject'], 'rich_text') || '',
      text: CAPI_read_(P['Text'], 'rich_text') || '', why: CAPI_read_(P['Why flagged'], 'rich_text') || '',
      type: CAPI_read_(P['Type'], 'select') || '', message: CAPI_read_(P['Message'], 'title') || '',
      sendOn: so ? so.start : '', clientIds: CAPI_read_(P['Client'], 'relation') || [],
      never: CAPI_isNeverContact_(CAPI_read_(P['Message'], 'title') || '') };
  });
}

/**
 * { clientId: true } for clients who must not be contacted, { clientId: 'missing' } for a client row that
 * cannot be read (one bad row must never stop everyone else's messages). Looked up for Approved rows only
 * and remembered for 5 minutes, so a client ticked Do not contact is respected on the next run.
 */
function CSND_blocked_(rows) {
  var out = {}, cache = CacheService.getScriptCache(), seen = {};
  (rows || []).forEach(function (r) {
    if (r.status !== 'Approved') return;
    (r.clientIds || []).forEach(function (id) {
      if (seen[id]) return;
      seen[id] = true;
      var hit = cache.get('csnd_dnc_' + id);
      if (hit === null || hit === undefined) {
        try {
          var c = CAPI_toJob_(CAPI_notion_('get', '/pages/' + id));
          hit = (c.doNotContact || CAPI_isNeverContact_(c.client)) ? 'y' : 'n';
          cache.put('csnd_dnc_' + id, hit, 300);
        } catch (e) { hit = 'missing'; }
      }
      if (hit === 'y') out[id] = true;
      else if (hit === 'missing') out[id] = 'missing';
    });
  });
  return out;
}

/** The Why flagged text without a flag this file put at the front of it. */
function CSND_unflag_(why) {
  var w = String(why || ''), i = w.indexOf(CSND.SEP);
  return (CSND.FLAGS.test(w) && i >= 0) ? w.slice(i + CSND.SEP.length) : w;
}

function CSND_why_(id) {
  var page = CAPI_notion_('get', '/pages/' + id);
  return (page && page.properties && CAPI_read_(page.properties['Why flagged'], 'rich_text')) || '';
}

/** Back to Drafted with the reason at the front of Why flagged, so Dom sees it in the app. */
function CSND_flag_(id, why) {
  return CAPI_notion_('patch', '/pages/' + id, { properties: { 'Status': { status: { name: 'Drafted' } },
    'Why flagged': CAPI_rt_(String(why).replace(/\|/g, '/') + CSND.SEP + CSND_unflag_(CSND_why_(id))) } });
}

/** Adds a short note to the end of Why flagged (a later "Delivered"). */
function CSND_note_(id, note) {
  return CAPI_notion_('patch', '/pages/' + id, { properties: { 'Why flagged': CAPI_rt_(CSND_why_(id) + ' | ' + note) } });
}

function CSND_markSent_(id, clientIds, nowD, note) {
  CAPI_notion_('patch', '/pages/' + id, { properties: {
    'Status': { status: { name: 'Sent' } },
    'Sent at': { date: { start: CSND_now_(nowD) } },
    'Why flagged': CAPI_rt_(CSND_unflag_(CSND_why_(id)) + ' | ' + note)
  } });
  // The row is what matters. A client row that will not take the date must not make a sent message look unsent.
  var today = CSND_now_(nowD).slice(0, 10);
  (clientIds || []).forEach(function (cid) {
    try { CAPI_notion_('patch', '/pages/' + cid, { properties: { 'Last contact': { date: { start: today } } } }); } catch (e) {}
  });
}
