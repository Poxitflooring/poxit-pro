/*
 * Tests for mac/poxit-sender.js: the rules the Mac follows when it sends the CRM's texts.
 * The Mac itself (Messages, the keychain, the timer) is replaced by a stand-in, so these tests
 * prove the decisions, not that macOS does what it is asked. Invented people and numbers only.
 *
 *   node tests/mac-sender-test.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passes = 0, fails = 0;
function ok(cond, name) { if (cond) passes++; else { fails++; console.log('FAIL ' + name); } }

const SRC = fs.readFileSync(path.join(__dirname, '..', 'mac', 'poxit-sender.js'), 'utf8');
const API = 'https://script.google.com/macros/s/AKfycbTESTtest_test-123/exec';
const T0 = Date.parse('2026-12-29T09:00:00+10:00');
const ME_ADDR = '+61491570110', ME_EMAIL = 'me@example.com';

/**
 * A stand-in Mac. phones: { '+61491570156': { imessage: true, deliverAfter: 8 } ... } says how each number behaves.
 *   imessage: false          an iMessage to it fails with error 22
 *   deliverAfter: n | null   seconds until an iMessage shows delivered (null: never)
 *   sms: false               an SMS to it fails with error 1
 *   refuse: 'text'           Messages refuses the send outright and records nothing
 *   downgrade: true          a failed iMessage is turned into a sent SMS by Messages itself
 *   from: 'x@y'              the address its blue bubbles go out from (the Apple ID email); the mobile when left out
 * tied: { '491570156': 'x@y' }  the address an old blue bubble chat with that number is tied to
 */
function makeMac(opts) {
  opts = opts || {};
  const files = Object.assign({ 'config.json': JSON.stringify({ api: API, me: '0491 570 110' }) }, opts.files || {});
  const phones = opts.phones || {};
  const db = { rows: [], seq: 500, history: Object.assign({}, opts.history || {}) };
  const mac = { files, db, sends: [], calls: [], alerts: [], sleeps: [], now: T0, dbFails: !!opts.dbFails, apiFails: {}, server: opts.server };
  const state = r => {
    const age = (mac.now - r.at) / 1000;
    let service = r.service, error = 0, sent = 0, delivered = 0;
    if (r.errorAfter !== null && age >= r.errorAfter) {
      if (r.downgrade && age >= r.errorAfter + 3) { service = 'SMS'; sent = 1; } else error = r.errorCode;
    } else {
      if (age >= 2) sent = 1;
      if (r.deliverAfter !== null && age >= r.deliverAfter) delivered = 1;
    }
    return [String(r.rowid), service, String(sent), String(delivered), String(error), service === 'SMS' ? ME_ADDR : (r.from || ME_ADDR)];
  };
  const io = {
    now: () => mac.now,
    sleep: s => { mac.sleeps.push(s); mac.now += s * 1000; },
    read: n => (n in files ? files[n] : ''),
    write: (n, t) => { files[n] = t; },
    api: (url, body) => {
      mac.calls.push(Object.assign({ url }, body));
      if (mac.apiFails[body.action] > 0) { mac.apiFails[body.action]--; throw new Error('Could not resolve host'); }
      return mac.server.handle(body);
    },
    send: (to, text, kind) => {
      mac.sends.push({ to, text, kind });
      const p = phones[to] || {};
      if (p.refuse) return p.refuse;
      const row = { rowid: ++db.seq, to, service: kind, at: mac.now, deliverAfter: null, errorAfter: null, errorCode: 0, downgrade: false, from: (opts.tied || {})[to.slice(-9)] || p.from };
      if (kind === 'iMessage') {
        if (p.imessage === false) { row.errorAfter = 3; row.errorCode = 22; row.downgrade = !!p.downgrade; }
        else row.deliverAfter = ('deliverAfter' in p) ? p.deliverAfter : 6;
      } else if (p.sms === false) { row.errorAfter = 5; row.errorCode = 1; }
      db.rows.push(row);
      if (mac.crashAfterSend) throw new Error('the Mac went to sleep');
      return '';
    },
    db: sql => {
      if (mac.dbFails) throw new Error('unable to open database file');
      let m;
      if (/^\/\*max\*\//.test(sql)) return [[String(db.rows.reduce((a, r) => Math.max(a, r.rowid), db.seq))]];
      if ((m = sql.match(/^\/\*last\*\/.*LIKE '%(\d{9})'/))) {
        const mine = db.rows.filter(r => r.to.slice(-9) === m[1]);
        if (mine.length) return [[state(mine[mine.length - 1])[1]]];
        return db.history[m[1]] ? [[db.history[m[1]]]] : [];
      }
      if ((m = sql.match(/^\/\*from\*\/.*FROM chat .*LIKE '%(\d{9})'/))) {
        if (opts.oldMac) throw new Error('no such column: last_addressed_handle');
        const h = (opts.tied || {})[m[1]];
        return h ? [[h]] : [];
      }
      if ((m = sql.match(/^\/\*after\*\/.*m\.ROWID > (\d+) AND \(h\.id LIKE '%(\d{9})'/))) {
        const mine = db.rows.filter(r => r.rowid > Number(m[1]) && r.to.slice(-9) === m[2]);
        return mine.length ? [state(mine[mine.length - 1])] : [];
      }
      if ((m = sql.match(/^\/\*row\*\/.*m\.ROWID = (\d+);/))) {
        const r = db.rows.find(x => x.rowid === Number(m[1]));
        return r ? [state(r)] : [];
      }
      throw new Error('unknown question: ' + sql);
    },
    keyOk: () => !opts.noKey,
    accounts: () => 'iMessage accounts: 1, SMS accounts: 1',
    alert: (t, me) => { mac.alerts.push({ text: t, me }); }
  };
  const ctx = vm.createContext({ console });
  vm.runInContext(SRC, ctx, { filename: 'poxit-sender.js' });
  mac.io = io;
  mac.ctx = ctx;
  mac.run = () => ctx.main_(io);
  mac.ledger = () => JSON.parse(files['ledger.json'] || '{}');
  mac.later = minutes => { mac.now += minutes * 60000; };
  return mac;
}

/** A stand-in CRM that keeps the same rules as the real script for what a row may become. */
function makeServer(rows) {
  const s = { rows: rows.map(r => Object.assign({ status: 'Approved', note: '', flag: '' }, r)), sending: true };
  s.row = id => s.rows.find(r => r.id === id);
  s.handle = body => {
    if (body.action === 'senderPing') return { status: 'ok', sending: s.sending ? 'on' : 'off', hours: '07:30-19:30', auto: 'off' };
    if (body.action === 'senderDue') return { status: 'ok', due: s.sending ? s.rows.filter(r => r.status === 'Approved').slice(0, 5).map(r => ({ id: r.id, to: r.to, text: r.text, client: r.client })) : [], note: '' };
    if (body.action === 'senderMark') {
      const r = s.row(body.id);
      if (!r) return { status: 'error', code: 'state', message: 'Not an Outbox message.' };
      if (r.status === 'Approved') {
        if (body.result === 'sent') { r.status = 'Sent'; r.note = body.note; r.flag = ''; return { status: 'ok' }; }
        if (body.result === 'failed') { r.status = 'Drafted'; r.flag = 'SEND FAILED: ' + body.note; return { status: 'ok' }; }
        return { status: 'error', code: 'state', message: 'A message waiting to be sent can only be marked sent or failed.' };
      }
      if (r.status !== 'Sent') return { status: 'error', code: 'state', message: 'That message is not waiting on the Mac.' };
      if (body.result === 'sent') return { status: 'ok' };
      if (body.result === 'delivered') { r.note += ' | ' + body.note; return { status: 'ok' }; }
      if (body.result === 'undelivered') { r.status = 'Drafted'; r.flag = 'NOT DELIVERED: ' + body.note; return { status: 'ok' }; }
      if (body.result === 'failed') { r.status = 'Drafted'; r.flag = 'SEND FAILED: ' + body.note; return { status: 'ok' }; }
    }
    return { status: 'error', message: 'Unknown action' };
  };
  return s;
}

const A = '+61491570156', B = '+61491570157', C = '+61491570158', ME = '+61491570110';
const msg = (id, to, client) => ({ id, to, text: 'Hi, just confirming your booking with us. Thanks, Dom', client: client || 'Appointment confirmation: Ann Example' });
const marks = mac => mac.calls.filter(c => c.action === 'senderMark');

/* ------------------------------------------------------------------ helpers */
(function () {
  const m = makeMac({ server: makeServer([]) }).ctx;
  ok(m.mobile_('0491 570 156') === A && m.mobile_('+61 491 570 156') === A && m.mobile_('07 5550 0123') === '' && m.mobile_('') === '', 'mobile: only Australian mobiles, always as +614');
  ok(m.q_("it's") === "'it'\\''s'" && m.q_('$(rm -rf ~) `x` "y"') === '\'$(rm -rf ~) `x` "y"\'', 'shell words: a text is passed as one quoted word, nothing in it can run');
  ok(m.clock_(Date.parse('2026-12-29T09:02:00+10:00')) === '9:02 am' && m.clock_(Date.parse('2026-12-29T16:00:00+10:00')) === '4:00 pm' && m.clock_(Date.parse('2026-12-29T00:05:00+10:00')) === '12:05 am', 'clock: times read the way Dom would say them');
  ok(/LIKE '%491570156'/.test(m.sqlAfter_(A, 12)) && /m\.ROWID > 12 /.test(m.sqlAfter_(A, 12)) && /is_from_me = 1/.test(m.sqlAfter_(A, 12)) && !/[;]\s*\S/.test(m.sqlAfter_(A, '12; DROP TABLE message')) && /ROWID > NaN/.test(m.sqlAfter_(A, '12; DROP')), 'database questions: read only, by number, and a bad row number cannot change the question');
})();

/* ------------------------------------------------------------------ the normal cases */
(function () {
  const server = makeServer([msg('a1', A)]);
  const mac = makeMac({ server, phones: { [A]: { deliverAfter: 6 } } });
  const line = mac.run();
  ok(mac.sends.length === 1 && mac.sends[0].kind === 'iMessage' && mac.sends[0].to === A && /confirming your booking/.test(mac.sends[0].text), 'iMessage: one text goes, to the number the CRM gave, with the approved words');
  ok(server.row('a1').status === 'Sent' && server.row('a1').note === 'Delivered 9:00 am (iMessage)' && mac.alerts.length === 0, 'iMessage: delivered, so the Outbox row is marked Sent with the time');
  ok(/sent 1, failed 0/.test(line) && mac.ledger().a1.state === 'done' && mac.ledger().a1.reported === true, 'iMessage: the run is logged and the ledger shows it finished');
  mac.later(5);
  const quiet = mac.run();
  ok(mac.sends.length === 1 && marks(mac).length === 1, 'next run: nothing is due, nothing more is sent or reported');
  ok(mac.calls.every(c => c.url === API), 'every call goes to the one web app address in the settings');
})();

(function () {
  const server = makeServer([msg('g1', B)]);
  const mac = makeMac({ server, phones: { [B]: { imessage: false } } });
  mac.run();
  ok(mac.sends.length === 2 && mac.sends[0].kind === 'iMessage' && mac.sends[1].kind === 'SMS', 'green bubble number: iMessage fails, so it goes once more as an SMS');
  ok(server.row('g1').status === 'Sent' && /^Sent as SMS 9:00 am/.test(server.row('g1').note) && mac.alerts.length === 0, 'green bubble number: marked Sent as SMS');
  const server2 = makeServer([msg('g2', B)]);
  const mac2 = makeMac({ server: server2, phones: { [B]: { imessage: false } }, history: { '491570157': 'SMS' } });
  mac2.run();
  ok(mac2.sends.length === 1 && mac2.sends[0].kind === 'SMS' && server2.row('g2').status === 'Sent', 'a number whose last message was an SMS goes straight out as an SMS');
})();

(function () {
  const server = makeServer([msg('d1', B)]);
  const mac = makeMac({ server, phones: { [B]: { imessage: false, downgrade: true } } });
  mac.run();
  ok(mac.sends.length === 1 && server.row('d1').status === 'Sent' && /^Sent as SMS/.test(server.row('d1').note), 'when Messages itself turns a failed iMessage into an SMS, no second text is sent');
})();

/* ------------------------------------------------------------------ failures */
(function () {
  const server = makeServer([msg('f1', C, 'Appointment reminder: Cy Sample')]);
  const mac = makeMac({ server, phones: { [C]: { imessage: false, sms: false } } });
  mac.run();
  ok(mac.sends.length === 2 && server.row('f1').status === 'Drafted' && /^SEND FAILED: Not sent: iMessage not delivered \(Messages error 22\), SMS not delivered \(Messages error 1\)$/.test(server.row('f1').flag), 'both ways fail: the row goes back to Dom as SEND FAILED with both reasons');
  ok(mac.alerts.length === 1 && mac.alerts[0].me === '0491 570 110' && /^Poxit sender: Appointment reminder: Cy Sample: Not sent: .*\. Check the Outbox in the CRM app\.$/.test(mac.alerts[0].text), 'both ways fail: Dom gets one alert on his own number');
  mac.later(5); mac.run(); mac.later(5); mac.run();
  ok(mac.sends.length === 2 && mac.alerts.length === 1, 'a failed text is not tried again by itself and Dom is not alerted twice');
  server.row('f1').status = 'Approved';                       // Dom approves it again
  mac.later(5);
  const before = mac.sends.length;
  mac.run();
  ok(mac.sends.length === before + 2 && mac.alerts.length === 2 && server.row('f1').status === 'Drafted', 'after Dom approves a failed text again, it is tried again (and reported again when it still fails)');
})();

(function () {
  const server = makeServer([msg('f2', C)]);
  const mac = makeMac({ server, phones: { [C]: { imessage: false, sms: false } } });
  mac.apiFails.senderMark = 2;                                  // it fails both ways AND the CRM cannot be told
  mac.run();
  ok(mac.sends.length === 2 && server.row('f2').status === 'Approved' && mac.ledger().f2.reported === false, 'failed and the CRM cannot be told: the row still looks Approved to the CRM');
  mac.later(5); mac.run();
  ok(mac.sends.length === 2, 'failed and the CRM cannot be told: it is NOT tried again by itself on the next run');
  mac.later(5); mac.run();
  ok(mac.sends.length === 2 && server.row('f2').status === 'Drafted' && /^SEND FAILED/.test(server.row('f2').flag), 'once the CRM can be told, the row goes back to Dom as SEND FAILED');
})();

(function () {
  const server = makeServer([msg('r1', A)]);
  const mac = makeMac({ server, phones: { [A]: { refuse: 'Messages got an error: Can\u2019t get participant' } } });
  mac.run();
  ok(mac.sends.length === 2 && server.row('r1').status === 'Drafted' && /Can\u2019t get participant/.test(server.row('r1').flag), 'Messages refuses outright: nothing was recorded, so it is reported as failed with what Messages said');
})();

(function () {
  const server = makeServer([msg('x1', '07 5550 0123'), msg('x2', A)]);
  server.rows[1].text = '   ';
  const mac = makeMac({ server });
  mac.run();
  ok(mac.sends.length === 0 && server.row('x1').status === 'Drafted' && /not an Australian mobile/.test(server.row('x1').flag) && /no message text/.test(server.row('x2').flag), 'a landline or an empty text is never sent, even if the CRM handed it over');
})();

/* ------------------------------------------------------------------ sent but not delivered yet */
(function () {
  const server = makeServer([msg('p1', A)]);
  const mac = makeMac({ server, phones: { [A]: { deliverAfter: 20 * 60 } } });     // the phone is off for 20 minutes
  mac.run();
  ok(mac.sends.length === 1 && server.row('p1').status === 'Sent' && server.row('p1').note === 'Sent by iMessage 9:00 am, not delivered yet' && mac.ledger().p1.state === 'pending', 'phone off: one text, marked Sent with "not delivered yet", and watched');
  ok((mac.now - T0) / 1000 >= 60 && (mac.now - T0) / 1000 < 90, 'phone off: it waits about a minute, not longer');
  mac.later(5); mac.run();
  ok(server.row('p1').status === 'Sent' && mac.sends.length === 1 && mac.ledger().p1.state === 'pending', 'phone off: still watching 5 minutes later, no second text');
  mac.later(20); mac.run();
  ok(/not delivered yet \| Delivered by 9:2\d am$/.test(server.row('p1').note) && mac.ledger().p1.state === 'done' && mac.alerts.length === 0, 'phone back on: the row gets "Delivered" added and the watch ends');
})();

(function () {
  const server = makeServer([msg('u1', A, 'Quote follow up: Una Test')]);
  const mac = makeMac({ server, phones: { [A]: { deliverAfter: null } } });
  mac.run();
  mac.later(60); mac.run(); mac.later(60); mac.run();
  ok(server.row('u1').status === 'Sent' && mac.alerts.length === 0, 'never delivered: nothing is said for the first 3 hours');
  mac.later(65); mac.run();
  ok(server.row('u1').status === 'Drafted' && /^NOT DELIVERED: Sent by iMessage 9:00 am, still not delivered after 3 hours\.$/.test(server.row('u1').flag) && mac.alerts.length === 1 && /Una Test/.test(mac.alerts[0].text), 'never delivered: after 3 hours the row goes back to Dom as NOT DELIVERED and he is alerted');
  ok(mac.sends.length === 1, 'never delivered: it was only ever sent once');
})();

/* ------------------------------------------------------------------ never twice */
(function () {
  const server = makeServer([msg('n1', A)]);
  const mac = makeMac({ server });
  mac.apiFails.senderMark = 3;                                  // the internet drops right after the text goes
  mac.run();
  ok(mac.sends.length === 1 && server.row('n1').status === 'Approved' && mac.ledger().n1.reported === false, 'internet drops after sending: the CRM still thinks it is waiting');
  mac.later(5); mac.run();
  ok(mac.sends.length === 1, 'internet drops after sending: the next run does NOT send it again');
  mac.later(5); mac.run(); mac.later(5); mac.run();
  ok(mac.sends.length === 1 && server.row('n1').status === 'Sent' && /^Delivered 9:00 am/.test(server.row('n1').note), 'internet back: the CRM is told, with the real time it went');
})();

(function () {
  const server = makeServer([msg('c1', A)]);
  const mac = makeMac({ server });
  mac.crashAfterSend = true;                                    // the Mac sleeps the moment after Messages takes the text
  let threw = false;
  try { mac.run(); } catch (e) { threw = true; }
  ok(threw && mac.sends.length === 1 && mac.ledger().c1.state === 'attempting' && server.row('c1').status === 'Approved', 'Mac stops mid send: the ledger already says a send was under way');
  mac.crashAfterSend = false; mac.later(30);
  mac.run();
  ok(mac.sends.length === 1 && server.row('c1').status === 'Sent' && /^Delivered/.test(server.row('c1').note), 'Mac wakes: it finds the text in Messages, reports it, and does not send it again');
})();

(function () {
  const server = makeServer([msg('c2', A)]);
  const mac = makeMac({ server, files: { 'ledger.json': JSON.stringify({ c2: { state: 'attempting', to: A, after: 500, at: T0 - 60000, client: 'x' } }) } });
  mac.run();
  ok(mac.sends.length === 1 && server.row('c2').status === 'Sent', 'Mac stopped before Messages took the text: nothing was recorded, so it goes now');
})();

(function () {
  const server = makeServer([msg('s1', A)]);
  const mac = makeMac({ server });
  mac.run();
  server.row('s1').status = 'Approved';                         // someone sets a sent row back to Approved by hand
  mac.later(5); mac.run();
  ok(mac.sends.length === 1 && server.row('s1').status === 'Sent', 'a text this Mac already sent is never sent again, even if its row is set back to Approved');
})();

/* ------------------------------------------------------------------ when it must do nothing */
(function () {
  const server = makeServer([msg('q1', A)]);
  const mac = makeMac({ server, dbFails: true });
  const line = mac.run();
  ok(mac.sends.length === 0 && mac.calls.length === 0 && /cannot read the Messages database, so nothing is sent/.test(line), 'no access to the Messages database: nothing is sent and the CRM is not even asked');
  ok(mac.run() === undefined && mac.calls.length === 0, 'the same problem is logged once, not every 5 minutes');

  const paused = makeMac({ server, files: { paused: 'yes' } });
  paused.run();
  ok(paused.sends.length === 0 && paused.calls.length === 0 && /paused/.test(paused.files['last-run.txt']), 'paused: nothing is sent and the CRM is not asked');

  const bad = makeMac({ server, files: { 'config.json': JSON.stringify({ api: 'https://example.com/steal', me: '0491 570 110' }) } });
  bad.run();
  const none = makeMac({ server, files: { 'config.json': '' } });
  none.run();
  ok(bad.calls.length === 0 && bad.sends.length === 0 && none.calls.length === 0, 'no settings, or an address that is not a Google web app: nothing is called, the key goes nowhere');

  server.sending = false;
  const off = makeMac({ server });
  off.run();
  ok(off.sends.length === 0 && server.row('q1').status === 'Approved', 'CRM_SEND off: the CRM hands over nothing, so nothing is sent');
  server.sending = true;

  const down = makeMac({ server });
  down.apiFails.senderDue = 1;
  const l2 = down.run();
  ok(down.sends.length === 0 && /could not reach the CRM/.test(l2), 'CRM cannot be reached: nothing is sent, it tries again next run');
})();

/* ------------------------------------------------------------------ several at once */
(function () {
  const server = makeServer([msg('m1', A), msg('m2', B), msg('m3', C)]);
  const mac = makeMac({ server, phones: { [B]: { imessage: false } } });
  mac.run();
  ok(mac.sends.filter(s => s.to === A).length === 1 && mac.sends.filter(s => s.to === B).length === 2 && mac.sends.filter(s => s.to === C).length === 1 && server.rows.every(r => r.status === 'Sent'), 'three due: each client gets exactly one text that arrives');
  ok(mac.sleeps.filter(s => s === mac.ctx.PS.GAP).length === 2 && mac.ctx.PS.GAP !== mac.ctx.PS.STEP && mac.ctx.PS.GAP !== mac.ctx.PS.SETTLE, 'three due: there is a pause between one text and the next');
})();

/* ------------------------------------------------------------------ check and test */
(function () {
  const server = makeServer([msg('k1', A)]);
  const mac = makeMac({ server, files: { 'mode.txt': 'check' } });
  const out = mac.run();
  ok(mac.sends.length === 0 && server.row('k1').status === 'Approved' && mac.files['mode.txt'] === '' && mac.files['result.txt'] === out, 'check: sends nothing, touches no client message, and leaves its answer for sender.sh');
  ok(/1\. Settings: OK\. Alerts and the test text go to your number ending 110\./.test(out) && /2\. Sender key in the keychain: OK/.test(out) && /3\. The CRM answers: OK\. Sending is ON, hours 07:30-19:30/.test(out) && /4\. Messages database can be read: OK/.test(out) && /5\. Messages can be driven: OK/.test(out) && /Nothing was sent\.$/.test(out), 'check: reports all five parts');
  ok(!/491570110|0491 570 110/.test(out), 'check: does not print the whole phone number');
  const blind = makeMac({ server, files: { 'mode.txt': 'check' }, dbFails: true, noKey: true });
  const o2 = blind.run();
  ok(/2\. Sender key in the keychain: MISSING/.test(o2) && /4\. Messages database can be read: NO\. Give \/usr\/bin\/osascript Full Disk Access/.test(o2), 'check: says plainly what is missing');

  const t = makeMac({ server, files: { 'mode.txt': 'test' } });
  const o3 = t.run();
  ok(t.sends.length === 1 && t.sends[0].to === ME && /^Poxit sender test, 9:00 am\./.test(t.sends[0].text) && /^Test text to your own number: Delivered 9:00 am/.test(o3) && server.row('k1').status === 'Approved' && t.calls.length === 0, 'test: one text to Dom\'s own number only, no client message is touched');
  const t2 = makeMac({ server, files: { 'mode.txt': 'test', 'config.json': JSON.stringify({ api: API, me: '' }) } });
  ok(/No test sent/.test(t2.run()) && t2.sends.length === 0, 'test: with no own number set, nothing is sent');
})();

/* ------------------------------------------------------------------ the files that go on the Mac */
(function () {
  const dir = path.join(__dirname, '..', 'mac');
  const all = ['poxit-sender.js', 'send.applescript', 'check.applescript', 'install.sh', 'sender.sh', 'README.md'].map(f => fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : '');
  ok(all.every(t => t.length > 0), 'mac folder: all six files are there');
  ok(!all.some(t => /AKfyc[A-Za-z0-9_-]{20,}|secret_[A-Za-z0-9]{20,}|\+614\d{8}|04\d{2} ?\d{3} ?\d{3}/.test(t.replace(/\+61400000000|04xx xxx xxx/g, ''))), 'mac folder: no web app address, key or real phone number is written into any file');
  ok(/-readonly/.test(all[0]) && !/sqlite3(?![^\n]*-readonly)/.test(all[0].split('\n').filter(l => /usr\/bin\/sqlite3/.test(l)).join('\n')), 'the Messages database is only ever opened read only');
  const code = all[0].replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.replace(/\s\/\/ .*$/, '')).join('\n');
  const reads = code.split('\n').filter(l => /find-generic-password[^\n]* -w/.test(l));
  ok(reads.length === 1 && /K=\$\(/.test(reads[0]) && !/\bkey\s*[:=]/i.test(code) && !/console\.log/.test(code), 'the sender key is read by the shell into the request file only: it never enters the script, a log or a command line');
  ok(!/-w "\$KEY".*echo|echo[^\n]*\$KEY/.test(all[3]) && /pbcopy/.test(all[3]) && /printf '' \| pbcopy/.test(all[3]), 'installer: the key is never printed, and the clipboard is cleared after');
  ok(/CRM_SEND/.test(all[3]) && /Nothing has been sent/.test(all[3]), 'installer: says nothing is sent until CRM_SEND is on');
})();

/* ------------------------------------------------------------------ always from Dom's mobile, never from the Apple ID email */
(function () {
  const tied = { [A.slice(-9)]: ME_EMAIL };
  let server = makeServer([msg('t1', A), msg('t2', B)]);
  let mac = makeMac({ server, tied, history: { [A.slice(-9)]: 'iMessage', [B.slice(-9)]: 'iMessage' } });
  mac.run();
  ok(mac.sends.filter(s => s.to === A).map(s => s.kind).join() === 'SMS' && /Sent as SMS/.test(server.row('t1').note), 'mobile only: a chat tied to the Apple ID email goes as an SMS, although the last message was a blue bubble');
  ok(mac.sends.filter(s => s.to === B).map(s => s.kind).join() === 'iMessage' && /iMessage/.test(server.row('t2').note), 'mobile only: everyone else still gets a blue bubble first');
  ok(mac.alerts.length === 0, 'mobile only: no alert when nothing is wrong');

  server = makeServer([msg('t3', A)]);
  mac = makeMac({ server, tied, phones: { [A]: { sms: false } } });
  mac.run();
  ok(mac.sends.length === 1 && mac.sends[0].kind === 'SMS' && server.row('t3').status === 'Drafted' && /^SEND FAILED: .*tied to your Apple ID email/.test(server.row('t3').flag), 'mobile only: when that SMS fails it comes back to Dom, it is never sent from the email instead');
  ok(mac.alerts.length === 1, 'mobile only: and Dom is told');

  server = makeServer([msg('t4', C)]);
  mac = makeMac({ server, phones: { [C]: { from: ME_EMAIL } } });
  mac.run();
  ok(server.row('t4').status === 'Sent' && /FROM YOUR APPLE ID EMAIL, not your mobile/.test(server.row('t4').note), 'mobile only: a new chat that still went out from the email says so on the row');
  ok(mac.alerts.length === 1 && /Start new conversations from/.test(mac.alerts[0].text) && mac.sends.length === 1, 'mobile only: Dom is told how to fix it, and it is not sent twice');

  server = makeServer([msg('t5', A)]);
  mac = makeMac({ server, tied, oldMac: true });
  mac.run();
  ok(server.row('t5').status === 'Sent' && mac.sends[0].kind === 'iMessage', 'mobile only: a Mac that does not keep the chat address carries on as before');
})();

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
