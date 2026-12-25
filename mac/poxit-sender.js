/*
 * Poxit sender for the Mac
 *
 * Sends the CRM's APPROVED texts from this Mac, from Dom's own number in Messages, checks that
 * each one was delivered, and tells the CRM what happened. Run every 5 minutes by launchd:
 *
 *     /usr/bin/osascript -l JavaScript poxit-sender.js
 *
 * What it will and will not do:
 *   - It only sends what the CRM hands it: Outbox rows that are Approved, due, inside sending
 *     hours, to an Australian mobile, for a client who is not marked Do not contact. The CRM
 *     decides all of that. With Script Property CRM_SEND off, the CRM hands it nothing.
 *   - Every text is written in a small ledger file BEFORE it is sent, so a text is never sent
 *     twice, even when the Mac sleeps part way through or the internet drops before the CRM
 *     hears it was sent.
 *   - It tries iMessage first (or SMS when the last message with that number was an SMS), looks in
 *     the Messages database for the result, and tries the other way once if the first one fails.
 *   - Texts come from Dom's mobile number, never from the Apple ID email. A chat that Messages has
 *     tied to the email goes as an SMS and nothing else. A new chat that went out from the email
 *     anyway (the Start new conversations from setting slipped) is reported to Dom straight away.
 *   - Delivered (iMessage) or sent (SMS): the Outbox row is marked Sent with the time.
 *     Sent but not delivered yet: marked Sent, watched for 3 hours, then handed back to Dom as
 *     NOT DELIVERED. Failed: handed back as SEND FAILED. Dom also gets a text on his own number.
 *   - If the Messages database cannot be read, nothing is sent at all (no check, no send).
 *
 * Files, all in ~/Library/Application Support/PoxitSender:
 *   config.json   { "api": "https://script.google.com/macros/s/.../exec", "me": "+614..." }
 *   ledger.json   what this Mac has sent and what is still being watched
 *   paused        when this file has anything in it, nothing is sent
 *   mode.txt      "check" or "test" asks the next run to do that instead (see sender.sh)
 * The sender key lives in the macOS keychain (service PoxitSender). It is never in a file,
 * never on a command line and never inside this script.
 */

var PS = {
  NAME: 'PoxitSender',
  WAIT: 60,           // seconds to wait for a text to show as delivered
  APPEAR: 20,         // seconds for Messages to record a text at all
  APPEAR_ERR: 8,      // the same, when Messages already said no
  SMS_SETTLE: 12,     // an SMS counts as sent once it has shown as sent for this long with no error
  STEP: 4,            // seconds between looks at the Messages database
  SETTLE: 6,          // one more look before a failure is believed
  GAP: 5,             // seconds between two texts
  RECHECK_HOURS: 3,   // how long an undelivered text is watched before Dom is told
  MAX_TRIES: 30,      // how many runs keep trying to tell the CRM about one text
  KEEP_DAYS: 14       // how long finished texts stay in the ledger
};

/* ------------------------------------------------------------------ small helpers */

/** An Australian mobile as +614xxxxxxxx, or '' for anything else. */
function mobile_(v) {
  var d = String(v || '').replace(/[^\d+]/g, '');
  if (/^\+?614\d{8}$/.test(d)) return '+' + d.replace(/^\+/, '');
  if (/^04\d{8}$/.test(d)) return '+61' + d.slice(1);
  return '';
}

/** One shell word. */
function q_(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }

function clock_(ms) {
  var d = new Date(ms), h = d.getHours(), m = d.getMinutes();
  return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'am' : 'pm');
}

function stampTime_(ms) {
  var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

function parse_(s) { try { return JSON.parse(s); } catch (e) { return null; } }
function msg_(e) { return String((e && e.message) || e).replace(/\s+/g, ' ').slice(0, 140); }

/* ------------------------------------------------------------------ questions for the Messages database (read only) */

function sqlMax_() { return '/*max*/ SELECT coalesce(max(ROWID), 0) FROM message;'; }

/** iMessage or SMS: how the last message with this number went. */
function sqlLast_(to) {
  return "/*last*/ SELECT m.service FROM message m JOIN handle h ON h.ROWID = m.handle_id WHERE h.id LIKE '%" + to.slice(-9) + "' ORDER BY m.ROWID DESC LIMIT 1;";
}

/** The address Messages last used for the blue bubble chat with this number: Dom's mobile, or the Apple ID email. */
function sqlFrom_(to) {
  return "/*from*/ SELECT coalesce(last_addressed_handle, '') FROM chat WHERE service_name = 'iMessage' AND chat_identifier LIKE '%" + to.slice(-9) + "' ORDER BY ROWID DESC LIMIT 1;";
}

/** The newest text from this Mac to this number that is newer than a known row. */
function sqlAfter_(to, after) {
  var tail = to.slice(-9);
  return '/*after*/ SELECT m.ROWID, m.service, m.is_sent, m.is_delivered, m.error, m.destination_caller_id FROM message m ' +
    'LEFT JOIN handle h ON h.ROWID = m.handle_id LEFT JOIN chat_message_join j ON j.message_id = m.ROWID LEFT JOIN chat c ON c.ROWID = j.chat_id ' +
    'WHERE m.is_from_me = 1 AND m.ROWID > ' + Number(after) + " AND (h.id LIKE '%" + tail + "' OR c.chat_identifier LIKE '%" + tail + "') ORDER BY m.ROWID DESC LIMIT 1;";
}

function sqlRow_(rowid) {
  return '/*row*/ SELECT m.ROWID, m.service, m.is_sent, m.is_delivered, m.error, m.destination_caller_id FROM message m WHERE m.ROWID = ' + Number(rowid) + ';';
}

function rowOf_(r) {
  return r ? { rowid: Number(r[0]), service: String(r[1] || ''), sent: String(r[2]) === '1', delivered: String(r[3]) === '1', error: Number(r[4] || 0),
    byEmail: isEmail_(r[5]) } : null;
}

/** True when an address Messages used is an email, not a phone number. */
function isEmail_(v) { return /@/.test(String(v || '')); }

function maxRow_(io) { return Number((io.db(sqlMax_())[0] || [0])[0]) || 0; }

/* ------------------------------------------------------------------ sending one text */

/** What a Messages row means so far: delivered, sent (SMS), failed, missing, or wait. */
function judge_(row, elapsed, appear) {
  if (!row) return elapsed >= appear ? 'missing' : 'wait';
  if (row.error) return 'failed';
  if (row.service === 'SMS') return (row.sent && elapsed >= PS.SMS_SETTLE) ? 'sent' : 'wait';
  return row.delivered ? 'delivered' : 'wait';
}

/** One try, one way (iMessage or SMS). Returns { state: delivered | sent | pending | failed, kind, rowid, reason }. */
function attempt_(io, to, text, kind) {
  var after = maxRow_(io);
  var err = io.send(to, text, kind);            // '' when Messages took it
  var t0 = io.now(), appear = err ? PS.APPEAR_ERR : PS.APPEAR, settled = false;
  for (;;) {
    var row = rowOf_(io.db(sqlAfter_(to, after))[0]);
    var elapsed = (io.now() - t0) / 1000;
    var verdict = judge_(row, elapsed, appear);
    if (verdict === 'failed' && !settled) { settled = true; io.sleep(PS.SETTLE); continue; }   // look twice before believing a failure
    if (verdict === 'failed') return { state: 'failed', kind: kind, rowid: row.rowid, reason: 'not delivered (Messages error ' + row.error + ')' };
    if (verdict === 'missing') return { state: 'failed', kind: kind, reason: err || 'Messages did not take the text' };
    if (verdict === 'delivered' || verdict === 'sent') return { state: verdict, kind: row.service || kind, rowid: row.rowid, byEmail: row.byEmail };
    if (elapsed >= PS.WAIT) return { state: 'pending', kind: row.service || kind, rowid: row.rowid, byEmail: row.byEmail };
    io.sleep(PS.STEP);
  }
}

/**
 * iMessage first unless the last message with this number was an SMS. The other way is tried once, and only after a definite failure.
 * A blue bubble chat that is tied to the Apple ID email would go out from the email again, so that one goes as an SMS (always the
 * mobile number) and is handed back to Dom if the SMS fails.
 */
function sendOne_(io, to, text) {
  var last = io.db(sqlLast_(to))[0];
  var tied = false;
  try { tied = isEmail_((io.db(sqlFrom_(to))[0] || [''])[0]); } catch (e) {}      // an older macOS may not keep this: carry on as before
  var first = (tied || (last && last[0] === 'SMS')) ? 'SMS' : 'iMessage';
  var a = attempt_(io, to, text, first);
  if (a.state !== 'failed') return a;
  if (tied) return { state: 'failed', kind: '', reason: 'SMS ' + a.reason + '. The blue bubble chat with them is tied to your Apple ID email, so it was not tried' };
  var second = first === 'SMS' ? 'iMessage' : 'SMS';
  var b = attempt_(io, to, text, second);
  if (b.state !== 'failed') return b;
  return { state: 'failed', kind: '', reason: first + ' ' + a.reason + ', ' + second + ' ' + b.reason };
}

function noteFor_(r, at) {
  if (r.byEmail) return noteFor_({ state: r.state, kind: r.kind }, at) + ', FROM YOUR APPLE ID EMAIL, not your mobile';
  if (r.state === 'delivered') return 'Delivered ' + clock_(at) + ' (iMessage)';
  if (r.state === 'sent') return 'Sent as SMS ' + clock_(at) + ' (SMS gives no delivery receipt)';
  if (r.state === 'pending') return 'Sent by ' + (r.kind || 'iMessage') + ' ' + clock_(at) + ', not delivered yet';
  return 'Not sent: ' + r.reason;
}

/* ------------------------------------------------------------------ telling the CRM */

/** Tells the CRM what happened to one text. Marks the ledger entry reported when the CRM has it. */
function report_(io, url, id, e) {
  e.tries = (e.tries || 0) + 1;
  try {
    var r = io.api(url, { action: 'senderMark', id: id, result: e.result, note: e.note });
    if (r && (r.status === 'ok' || r.code === 'state')) e.reported = true;     // 'state': the row has moved on, there is nothing more to tell
    else e.lastError = (r && r.message) || 'no answer';
  } catch (err) { e.lastError = msg_(err); }
  if (!e.reported && e.tries >= PS.MAX_TRIES) { e.reported = true; e.gaveUp = true; }
  return e.reported;
}

/* ------------------------------------------------------------------ one run */

function main_(io) {
  var cfg = parse_(io.read('config.json')) || {};
  var okApi = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(String(cfg.api || ''));
  var mode = String(io.read('mode.txt') || '').trim();
  if (mode === 'check' || mode === 'test') {
    io.write('mode.txt', '');
    var res = !okApi ? 'Not set up yet: run install.sh first.' : (mode === 'check' ? check_(io, cfg) : test_(io, cfg));
    io.write('result.txt', res);
    return res;
  }
  if (!okApi) return stamp_(io, 'not set up yet (run install.sh)');
  if (String(io.read('paused') || '').trim()) return stamp_(io, 'paused, nothing sent');

  // no delivery check, no sending
  try { maxRow_(io); } catch (e) { return stamp_(io, 'cannot read the Messages database, so nothing is sent. Give /usr/bin/osascript Full Disk Access. (' + msg_(e) + ')'); }

  var ledger = parse_(io.read('ledger.json')) || {};
  var save = function () { io.write('ledger.json', JSON.stringify(ledger)); };
  var alerts = [], count = { sent: 0, failed: 0, watching: 0, delivered: 0 };

  // 1. finish what earlier runs started
  Object.keys(ledger).forEach(function (id) {
    var e = ledger[id], row;
    if (e.state === 'attempting') {                    // the Mac stopped part way through this one: look, never resend blind
      row = rowOf_(io.db(sqlAfter_(e.to, e.after))[0]);
      if (!row) { delete ledger[id]; return; }         // Messages never took it, so it can go again
      if (row.error) { e.state = 'done'; e.result = 'failed'; e.note = noteFor_({ state: 'failed', reason: 'not delivered (Messages error ' + row.error + ')' }, e.at); }
      else if (row.delivered || (row.service === 'SMS' && row.sent)) { e.state = 'done'; e.result = 'sent'; e.note = noteFor_({ state: row.service === 'SMS' ? 'sent' : 'delivered' }, e.at); }
      else { e.state = 'pending'; e.result = 'sent'; e.rowid = row.rowid; e.kind = row.service; e.note = noteFor_({ state: 'pending', kind: row.service }, e.at); }
      e.reported = false;
    }
    if (!e.reported) report_(io, cfg.api, id, e);
    if (e.state === 'pending' && e.reported) {         // sent earlier, not delivered then: look again
      row = rowOf_(io.db(sqlRow_(e.rowid))[0]);
      var upd = null;
      if (row && row.error) upd = { result: 'failed', note: 'Not delivered (Messages error ' + row.error + '), sent ' + clock_(e.at) };
      else if (row && (row.delivered || (row.service === 'SMS' && row.sent))) upd = { result: 'delivered', note: 'Delivered by ' + clock_(io.now()) };
      else if (io.now() - e.at >= PS.RECHECK_HOURS * 3600000) upd = { result: 'undelivered', note: 'Sent by ' + (e.kind || 'iMessage') + ' ' + clock_(e.at) + ', still not delivered after ' + PS.RECHECK_HOURS + ' hours.' };
      if (upd) {
        e.state = 'done'; e.result = upd.result; e.note = upd.note; e.reported = false; e.tries = 0;
        report_(io, cfg.api, id, e);
        if (upd.result === 'delivered') count.delivered++;
        else alerts.push((e.client || 'A text') + ': ' + upd.note);
      } else count.watching++;
    }
  });
  save();

  // 2. what is due now
  var due;
  try { due = io.api(cfg.api, { action: 'senderDue' }); } catch (e) { return stamp_(io, 'could not reach the CRM (' + msg_(e) + ')'); }
  if (!due || due.status !== 'ok') return stamp_(io, 'the CRM said: ' + ((due && due.message) || 'no answer'));
  var sentNow = 0;
  (due.due || []).forEach(function (item) {
    var id = String(item.id || ''), to = mobile_(item.to), text = String(item.text || ''), e = ledger[id];
    if (!id) return;
    if (e) {
      if ((e.result === 'failed' || e.result === 'undelivered') && e.reported) delete ledger[id];    // Dom approved it again after a failure: it goes again
      else {                                                                                         // already sent from this Mac: never twice
        if (e.reported && e.result !== 'failed' && e.result !== 'undelivered') { try { io.api(cfg.api, { action: 'senderMark', id: id, result: 'sent', note: e.note }); } catch (err) {} }
        return;
      }
    }
    if (!to || !text.trim()) {
      ledger[id] = { state: 'done', result: 'failed', note: 'Not sent: ' + (!to ? 'not an Australian mobile' : 'no message text'), at: io.now(), client: String(item.client || ''), reported: false };
      report_(io, cfg.api, id, ledger[id]); count.failed++; save();
      return;
    }
    if (sentNow > 0) io.sleep(PS.GAP);
    sentNow++;
    ledger[id] = { state: 'attempting', to: to, after: maxRow_(io), at: io.now(), client: String(item.client || '') };
    save();                                            // written down before anything is sent
    var r = sendOne_(io, to, text), n = ledger[id];
    n.state = r.state === 'pending' ? 'pending' : 'done';
    n.result = r.state === 'failed' ? 'failed' : 'sent';
    n.kind = r.kind || ''; n.rowid = r.rowid || 0;
    n.note = noteFor_(r, n.at);
    n.reported = false;
    save();
    report_(io, cfg.api, id, n);
    save();
    if (r.byEmail) alerts.push((n.client || 'A text') + ': went out from your Apple ID email, not your mobile. On the Mac open Messages, Settings, iMessage and set Start new conversations from to your number');
    if (r.state === 'failed') { count.failed++; alerts.push((n.client || 'A text') + ': ' + n.note); }
    else if (r.state === 'pending') { count.sent++; count.watching++; }
    else count.sent++;
  });

  // 3. tidy up, tell Dom about anything that went wrong
  Object.keys(ledger).forEach(function (id) {
    var e = ledger[id];
    if (e.state === 'done' && e.reported && io.now() - e.at > PS.KEEP_DAYS * 86400000) delete ledger[id];
  });
  save();
  if (alerts.length) { try { io.alert('Poxit sender: ' + alerts.map(function (a) { return a.replace(/\.$/, ''); }).join(' / ') + '. Check the Outbox in the CRM app.', cfg.me); } catch (e) {} }
  var busy = count.sent || count.failed || count.delivered || alerts.length;
  return stamp_(io, (due.note ? due.note + ' ' : '') + 'sent ' + count.sent + ', failed ' + count.failed + ', later delivered ' + count.delivered + ', still watching ' + count.watching, busy);
}

/** Notes the run in last-run.txt. Returns a line for the log when something happened or the message changed. */
function stamp_(io, text, loud) {
  var before = String(io.read('last-run.txt') || '');
  var same = before.slice(17) === text;
  io.write('last-run.txt', stampTime_(io.now()) + ' ' + text);
  return (loud || !same) ? stampTime_(io.now()) + ' ' + text : undefined;
}

/* ------------------------------------------------------------------ check and test (asked for through sender.sh) */

/** Looks at every part and sends nothing. */
function check_(io, cfg) {
  var out = ['Poxit sender check, ' + stampTime_(io.now())];
  var me = mobile_(cfg.me);
  out.push('1. Settings: OK. Alerts and the test text go to ' + (me ? 'your number ending ' + me.slice(-3) : 'NOBODY (no number set)') + '.');
  var keyOk = false;
  try { keyOk = io.keyOk(); } catch (e) {}
  out.push('2. Sender key in the keychain: ' + (keyOk ? 'OK' : 'MISSING. Run install.sh again.'));
  try {
    var p = io.api(cfg.api, { action: 'senderPing' });
    out.push('3. The CRM answers: ' + (p && p.status === 'ok' ? 'OK. Sending is ' + String(p.sending).toUpperCase() + ', hours ' + p.hours + ', automatic approval ' + p.auto + '.' : 'NO. It said: ' + ((p && p.message) || 'nothing')));
  } catch (e) { out.push('3. The CRM answers: NO (' + msg_(e) + ')'); }
  try { maxRow_(io); out.push('4. Messages database can be read: OK'); }
  catch (e) { out.push('4. Messages database can be read: NO. Give /usr/bin/osascript Full Disk Access (System Settings, Privacy and Security). (' + msg_(e) + ')'); }
  try { out.push('5. Messages can be driven: OK (' + io.accounts() + ')'); }
  catch (e) { out.push('5. Messages can be driven: NO. Say OK when the Mac asks to let osascript control Messages. (' + msg_(e) + ')'); }
  out.push('Nothing was sent.');
  return out.join('\n');
}

/** Sends one test text to Dom's own number and says how it went. */
function test_(io, cfg) {
  var me = mobile_(cfg.me);
  if (!me) return 'No test sent: your own mobile is not in the settings.';
  try { maxRow_(io); } catch (e) { return 'No test sent: the Messages database cannot be read yet (Full Disk Access for /usr/bin/osascript).'; }
  var at = io.now();
  var r = sendOne_(io, me, 'Poxit sender test, ' + clock_(at) + '. Texts from the CRM will come from this number.');
  return 'Test text to your own number: ' + noteFor_(r, at) + '.';
}

/* ------------------------------------------------------------------ the real Mac (not used by the tests) */

function realIo_() {
  var app = Application.currentApplication();
  app.includeStandardAdditions = true;
  var sh = function (cmd) { return String(app.doShellScript(cmd, { alteringLineEndings: false })); };
  var home = sh('printf %s "$HOME"');
  var dir = home + '/Library/Application Support/' + PS.NAME;
  return {
    now: function () { return Date.now(); },
    sleep: function (s) { delay(s); },
    read: function (name) { try { return sh('/bin/cat ' + q_(dir + '/' + name) + ' 2>/dev/null || true'); } catch (e) { return ''; } },
    write: function (name, text) {
      sh('umask 077; printf %s ' + q_(text) + ' > ' + q_(dir + '/' + name + '.tmp') + ' && /bin/mv -f ' + q_(dir + '/' + name + '.tmp') + ' ' + q_(dir + '/' + name));
    },
    // The key is read from the keychain by the shell and goes straight into a private file for curl. It never enters this script.
    api: function (url, body) {
      var req = dir + '/req.json', rest = JSON.stringify(body).slice(1);
      var out = sh('umask 077; K=$(/usr/bin/security find-generic-password -s ' + PS.NAME + ' -a sender -w 2>/dev/null) || { echo NOKEY; exit 0; }; ' +
        'printf ' + q_('{"sender":"%s",%s') + ' "$K" ' + q_(rest) + ' > ' + q_(req) + '; ' +
        '/usr/bin/curl -sS -L --max-time 45 -H "Content-Type: application/json" --data-binary @' + q_(req) + ' ' + q_(url) + '; S=$?; /bin/rm -f ' + q_(req) + '; exit $S');
      if (out.trim() === 'NOKEY') throw new Error('no sender key in the keychain');
      var j = parse_(out);
      if (!j) throw new Error('the CRM did not answer properly');
      return j;
    },
    send: function (to, text, kind) {
      try { sh('/usr/bin/osascript ' + q_(dir + '/send.applescript') + ' ' + q_(to) + ' ' + q_(text) + ' ' + q_(kind)); return ''; }
      catch (e) { return msg_(e) || 'Messages said no'; }
    },
    db: function (sql) {
      var cmd = '/usr/bin/sqlite3 -readonly -separator "|" ' + q_(home + '/Library/Messages/chat.db') + ' ' + q_(sql), out;
      try { out = sh(cmd); } catch (e) { delay(1); out = sh(cmd); }      // the database can be busy for a moment
      return out.split(/\r\n|\n|\r/).filter(function (l) { return l !== ''; }).map(function (l) { return l.split('|'); });
    },
    keyOk: function () { return sh('/usr/bin/security find-generic-password -s ' + PS.NAME + ' -a sender >/dev/null 2>&1 && echo yes || echo no').trim() === 'yes'; },
    accounts: function () { return sh('/usr/bin/osascript ' + q_(dir + '/check.applescript')).trim(); },
    alert: function (text, me) {
      try { app.displayNotification(text, { withTitle: 'Poxit sender' }); } catch (e) {}
      var to = mobile_(me);
      if (to) { try { sh('/usr/bin/osascript ' + q_(dir + '/send.applescript') + ' ' + q_(to) + ' ' + q_(text) + ' iMessage'); } catch (e) {} }
    }
  };
}

/** osascript calls this. */
function run() { return main_(realIo_()); }
