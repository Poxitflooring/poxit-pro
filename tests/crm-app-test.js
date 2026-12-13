// Poxit CRM phone app (crm/index.html) tests in JSDOM with a fake backend. Synthetic data only.
// Run:  TZ=Australia/Brisbane node tests/crm-app-test.js   (needs jsdom: npm install --no-save jsdom)
'use strict';
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'crm', 'index.html'), 'utf8');
let passes = 0, fails = 0;
function ok(c, m) { console.log((c ? 'PASS ' : 'FAIL ') + m); if (c) passes++; else { fails++; process.exitCode = 1; } }

function iso(offset) { const d = new Date(); d.setDate(d.getDate() + offset); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
function job(o) {
  return Object.assign({ id: 'id' + Math.random().toString(16).slice(2, 10) + '0000000000000000000000', client: 'Someone', stage: 'Quoted', phone: null, email: null, address: null, suburb: null,
    location: null, leadSource: null, referredBy: null, jobType: [], areaM2: null, quoteRef: null, quoteKey: null, quotePdf: null, quoteSent: null,
    totalEx: null, totalInc: null, services: '', jobDate: null, nextFollowUp: null, lastContact: null, contractSigned: false, contractPdf: null,
    depositPaid: false, depositInvoice: null, finalPaid: false, finalInvoice: null, finalAmount: null, photosFolder: null, review: null, carePlan: false,
    careCheckIn: null, firstContact: null, doNotContact: false, talkOften: false, lostReason: null, weather: null, notes: '', bookingCleared: false }, o);
}

const JOBS = [
  job({ id: 'a1', client: 'Quoted But Done', stage: 'Quoted', jobDate: { start: iso(-4), end: iso(-3) }, finalInvoice: 'INV-2026-900 $4000.00 (not paid)', finalAmount: 4000, depositPaid: true }),
  job({ id: 'a2', client: 'Done No Date', stage: 'Done', finalInvoice: 'INV-2026-901 $499.99 (not paid)', finalAmount: 499.99 }),
  job({ id: 'a3', client: 'Lost Void', stage: 'Lost', finalInvoice: 'Void: INV-2026-902', finalAmount: 100, jobDate: { start: iso(-10) } }),
  job({ id: 'a4', client: 'Paid Done', stage: 'Done', finalInvoice: 'INV-2026-903 $10.00 (Paid)', finalPaid: true, jobDate: { start: iso(-10) } }),
  job({ id: 'a5', client: 'Starts Soon', stage: 'Quoted', jobDate: { start: iso(4), end: iso(6) }, depositPaid: true, phone: '0400 000 000' }),
  job({ id: 'a6', client: 'Old Lead <b>x</b>', stage: 'Quoted', firstContact: { start: '2026-06-01', end: null }, totalInc: 1000 }),
  job({ id: 'a7', client: 'Newer Lead', stage: 'Quoted', firstContact: { start: '2026-09-01', end: null }, totalInc: 2000, quoteRef: 'PXT-2026-777' }),
  job({ id: 'a8', client: 'Care Person', stage: 'Done', careCheckIn: { start: '2027-05-30', end: null }, jobDate: { start: '2026-05-30' } })
];
for (let i = 0; i < 45; i++) JOBS.push(job({ client: 'Backfill ' + i, stage: ['Lead', 'Quoted', 'Done'][i % 3], firstContact: { start: '2026-0' + (1 + (i % 9)) + '-10', end: null }, totalInc: 1000 + i }));
const OUTBOX = [{ id: 'ob1', message: 'Payment reminder: Quoted But Done', text: 'Hi, invoice 900 for $4,000.00', status: 'Drafted', type: 'Payment reminder', sendTo: '0400 000 001', sendOn: { start: iso(0) }, why: 'x [auto pay INV-2026-900]', photo: null, client: ['a1'] }];

const calls = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://poxitflooring.github.io/poxit-pro/crm/',
  beforeParse(w) {
    w.localStorage.setItem('pxcrm.v1', JSON.stringify({ cfg: { url: 'https://script.google.com/macros/s/x/exec', pin: '246810' } }));
    w.confirm = () => true; w.scrollTo = () => {};
    w.fetch = (url, o) => {
      const b = JSON.parse(o.body); calls.push(b);
      let out = { status: 'ok' };
      if (b.action === 'list') out.jobs = JSON.parse(JSON.stringify(JOBS));
      if (b.action === 'outbox') out.items = JSON.parse(JSON.stringify(OUTBOX));
      if (b.action === 'update') { const j = JSON.parse(JSON.stringify(JOBS.find(x => x.id === b.id))); Object.assign(j, b.changes); out.job = j; }
      return Promise.resolve({ json: () => Promise.resolve(out) });
    };
  }
});
const w = dom.window, doc = w.document;
const errs = [];
w.addEventListener('error', e => errs.push(e.message));
const tick = () => new Promise(r => setTimeout(r, 30));
const $ = s => doc.querySelector(s), $$ = s => Array.from(doc.querySelectorAll(s));
const section = title => { const h = $$('h2').find(x => x.textContent.indexOf(title) === 0); const out = []; let n = h && h.nextElementSibling; while (n && n.tagName !== 'H2') { out.push(n); n = n.nextElementSibling; } return out; };

(async () => {
  await tick(); await tick();
  ok($('#app').style.display === 'block', 'app: opens straight into the app with a saved link and PIN');
  ok(calls.some(c => c.action === 'list') && calls.some(c => c.action === 'outbox'), 'app: loads jobs and the Outbox');
  const owed = section('Money owed').map(e => e.textContent).join('|');
  ok(/Quoted But Done/.test(owed), 'today: a finished job still at Quoted shows under Money owed');
  ok(/Done No Date/.test(owed) && /Final unpaid, \$499\.99/.test(owed), 'today: a Done job with no job date and an unpaid final shows under Money owed');
  ok(!/Lost Void|Paid Done/.test(owed), 'today: Lost, void and paid jobs are not owed');
  ok(/Starts Soon/.test(section('Chase before the job').map(e => e.textContent).join('|')), 'today: job starting within 7 days without a contract is in Chase before the job');
  ok(/1 text waiting/.test($('#view').textContent), 'today: shows the waiting Outbox count');

  $$('nav button').find(b => b.dataset.tab === 'pipeline').click(); await tick();
  const counts = {}; JOBS.forEach(j => { counts[j.stage] = (counts[j.stage] || 0) + 1; });
  const chips = $$('.chip').map(c => c.textContent);
  ok(['Lead', 'Quoted', 'Done', 'Lost'].every(s => chips.indexOf(s + ' ' + counts[s]) >= 0), 'pipeline: stage counts match all ' + JOBS.length + ' rows (' + chips.join(', ') + ')');
  const names = $$('.card .name').map(n => n.textContent);
  const iNew = names.indexOf('Newer Lead'), iOld = names.indexOf('Old Lead <b>x</b>');
  ok(iNew >= 0 && iOld > iNew, 'pipeline: undated quotes listed newest first');
  ok(!doc.querySelector('.card .name b'), 'pipeline: client names are escaped, no HTML injected');
  ok(/First quote/.test($$('.card').find(c => /Newer Lead/.test(c.textContent)).textContent), 'pipeline: backfilled rows show their first quote date');
  const se = $('#search'); se.value = 'PXT-2026-777'; se.dispatchEvent(new w.Event('input')); await tick();
  ok($$('.card .name').map(n => n.textContent).join() === 'Newer Lead', 'pipeline: search by quote ref');

  w.__pxcrm.openJob('a8'); await tick();
  const ci = $('#sheet [name=careCheckIn]');
  ok(!!ci && ci.value === '2027-05-30', 'job card: shows the Care Plan check in date');
  ci.value = '2027-06-15'; ci.dispatchEvent(new w.Event('input')); await tick();
  $('#saveBtn').click(); await tick();
  const up = calls.filter(c => c.action === 'update').pop();
  ok(up && up.changes.careCheckIn && up.changes.careCheckIn.start === '2027-06-15', 'job card: saving sends the new Care Plan check in date');
  $('#backBtn').click(); await tick();

  w.__pxcrm.openJob('a5'); await tick();
  $$('[data-setstage]').find(b => b.dataset.setstage === 'Booked').click(); await tick();
  ok(!w.__pxcrm.state.edits.stage && /Can't book yet/.test($('#toast').textContent), 'job card: Booked is locked without the signed contract');
  $('#backBtn').click(); await tick();

  $$('nav button').find(b => b.dataset.tab === 'outbox').click(); await tick();
  ok(/Quoted But Done/.test($('.ob').textContent) && /Payment reminder/.test($('.ob').textContent), 'outbox: shows the draft with its client and type');
  $('[data-obact=Approved]').click(); await tick();
  const set = calls.filter(c => c.action === 'outboxSet').pop();
  ok(set && set.status === 'Approved' && set.id === 'ob1', 'outbox: Approve only marks the row Approved');
  ok(!calls.some(c => /send/i.test(c.action)), 'outbox: the app never asks to send anything');

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.join('; ') : ''));
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(process.exitCode || 0);
})();
