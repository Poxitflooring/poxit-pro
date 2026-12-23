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
const OUTBOX = [{ id: 'ob1', message: 'Payment reminder: Quoted But Done', text: 'Hi, invoice 900 for $4,000.00', status: 'Drafted', type: 'Payment reminder', sendTo: '0400 000 001', sendOn: { start: iso(0) }, why: 'x [auto pay INV-2026-900]', photo: null, client: ['a1'] },
  { id: 'ob2', message: 'Aftercare: Emailed Person', text: 'Hi, here is how to look after the floor', status: 'Approved', type: 'Aftercare', sendTo: null, channel: 'Email', emailTo: 'emailed@example.com', sendOn: { start: iso(1) }, why: 'Job finished [auto aftercare zz]', photo: null, client: [] },
  { id: 'ob3', message: 'Appointment reminder: Late <b>Person</b>', text: 'Quick reminder', status: 'Drafted', type: 'Appointment reminder', sendTo: '0400 000 003', sendOn: { start: iso(2) }, why: 'SEND FAILED: iMessage not delivered <img src=x onerror=alert(1)> || Booked. [auto remind yy]', photo: null, client: [] }];

const LEADS = [
  { id: 'l1', name: 'Due Lead', status: 'Contacted', type: 'Builder', campaign: 'Builder outreach', nextFollowUp: { start: iso(-1) }, phone: '0400 555 555', followUps: 0, doNotContact: false, converted: [] },
  { id: 'l2', name: 'Quiet Lead', status: 'Opted out', nextFollowUp: { start: iso(-1) }, phone: '0400 666 666', doNotContact: true, converted: [] },
  { id: 'l3', name: 'Later Lead', status: 'Interested', temperature: 'Hot', nextFollowUp: { start: iso(5) }, doNotContact: false, converted: [] }
];
const MONEY = { a1: { quotes: [{ key: 'PXT-1', ref: 'PXT-2026-900', saved: '2026-12-01', inc: 4500, ex: 4090.91, pdf: 'https://drive.google.com/x' }],
  invoices: [{ no: 'INV-2026-990', type: 'Deposit', amountInc: 500, paid: true, paidDate: '2026-12-02', void: false, link: 'https://drive.google.com/d' },
    { no: 'INV-2026-900', type: 'Final', amountInc: 4000, paid: false, void: false, link: '' },
    { no: 'INV-2026-989', type: 'Void', amountInc: 450, paid: false, void: true, link: '' }], invoicedInc: 4500, paidInc: 500, revenueEx: 4090.91 } };
const COSTS = { a1: [
  { id: 'k1', line: 'Flake', kind: 'Product', qty: 3, unit: 144, checked: true },
  { id: 'k2', line: 'Brad wages', kind: 'Labour', qty: 13.5, unit: 36, checked: true },
  { id: 'k3', line: 'Fuel', kind: 'Extra', qty: 1, unit: 46, checked: false }
] };
JOBS[0].feesEx = 129.5; JOBS[0].realCost = 964;
const calls = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://poxitflooring.github.io/poxit-pro/crm/',
  beforeParse(w) {
    w.localStorage.setItem('pxcrm.v1', JSON.stringify({ cfg: { url: 'https://script.google.com/macros/s/x/exec', pin: '246810' } }));
    w.confirm = () => true; w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false }); // phone width
    w.fetch = (url, o) => {
      const b = JSON.parse(o.body); calls.push(b);
      let out = { status: 'ok' };
      if (b.action === 'list') out.jobs = JSON.parse(JSON.stringify(JOBS));
      if (b.action === 'outbox') out.items = JSON.parse(JSON.stringify(OUTBOX));
      if (b.action === 'update') { const j = JSON.parse(JSON.stringify(JOBS.find(x => x.id === b.id))); Object.assign(j, b.changes); out.job = j; }
      if (b.action === 'leads') out.leads = JSON.parse(JSON.stringify(LEADS));
      if (b.action === 'money') { if (b.id) Object.assign(out, MONEY[b.id] || { quotes: [], invoices: [], revenueEx: null, invoicedInc: 0, paidInc: 0 }); else out.jobs = { a1: { revenueEx: 4090.91, invoicedInc: 4500, paidInc: 500 } }; }
      if (b.action === 'prices') out.items = [];
      if (b.action === 'costs') out.lines = JSON.parse(JSON.stringify(COSTS[b.id] || []));
      if (b.action === 'costSave') { out.line = Object.assign({ id: b.lineId || 'newline', job: [b.jobId] }, b.fields); }
      if (b.action === 'leadSave') { const l = Object.assign({}, LEADS.find(x => x.id === b.id) || { id: 'newlead', status: 'Contacted' }, b.fields); out.lead = l; }
      if (b.action === 'leadConvert') { out.job = job({ id: 'conv1', client: 'Due Lead', stage: 'Lead' }); out.lead = Object.assign({}, LEADS[0], { status: 'Converted', converted: ['conv1'] }); }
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
  ok(/2 texts waiting/.test($('#view').textContent), 'today: shows the waiting Outbox count');
  ok(/1 message did not go\. Tap to sort it out/.test($('#view').textContent), 'today: says when a message failed to send');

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
  const obs = $$('.ob');
  ok(obs.length === 3 && /Late <b>Person<\/b>/.test(obs[0].textContent) && obs[0].classList.contains('flagged') && /^SEND FAILED: iMessage not delivered <img/.test(obs[0].querySelector('.flag').textContent) && obs[0].querySelector('.why').textContent === 'Booked. [auto remind yy]' && !obs[0].querySelector('img') && !obs[0].querySelector('b'), 'outbox: a message that failed to send comes first with the reason in red, shown as plain text');
  ok(/Quoted But Done/.test(obs[1].textContent) && /Payment reminder/.test(obs[1].textContent) && !obs[1].querySelector('.flag') && !obs[1].classList.contains('flagged'), 'outbox: shows the draft with its client and type');
  ok(/emailed@example\.com/.test(obs[2].querySelector('.sub').textContent), 'outbox: an email shows the address it will go to');
  obs[1].querySelector('[data-obact=Approved]').click(); await tick();
  const set = calls.filter(c => c.action === 'outboxSet').pop();
  ok(set && set.status === 'Approved' && set.id === 'ob1', 'outbox: Approve only marks the row Approved');
  ok(!calls.some(c => /send/i.test(c.action)), 'outbox: the app never asks to send anything');

  // ---- v2: leads, invoices, job costing, charity, board
  $$('nav button').find(b => b.dataset.tab === 'today').click(); await tick();
  const dueSec = section('Leads to follow up').map(e => e.textContent).join('|');
  ok(/Due Lead/.test(dueSec) && !/Quiet Lead|Later Lead/.test(dueSec), 'today: leads due show, Do not contact and future ones do not');
  ok(/Charity 20% this month/.test($('#view').textContent) || new Date().getDate() < 5, 'today: charity card for jobs finished this month');

  $$('nav button').find(b => b.dataset.tab === 'leads').click(); await tick();
  ok(/Due Lead/.test($('#view').textContent) && $$('#view .card[data-lead]').length === 1, 'leads: Due filter shows only the due lead');
  $$('.chip').find(c => /^All/.test(c.textContent)).click(); await tick();
  ok($$('#view .card[data-lead]').length === 3, 'leads: All shows every lead');
  w.__pxcrm.openLead('l2'); await tick();
  ok($$('#sheet .act.off').length >= 3 && /Do not contact/.test($('#sheet').textContent) && $('#loggedBtn').disabled, 'leads: Do not contact lead has call, text and follow up disabled');
  ok($('#sheet [name=doNotContact]').disabled, 'leads: Do not contact can\'t be unticked in the app');
  $('#backBtn').click(); await tick();
  w.__pxcrm.openLead('l1'); await tick();
  $('#loggedBtn').click(); await tick(); await tick();
  const ls = calls.filter(c => c.action === 'leadSave').pop();
  ok(ls && ls.id === 'l1' && ls.fields.followUps === 1 && ls.fields.lastContact.start === iso(0) && ls.fields.nextFollowUp.start === iso(7), 'leads: I followed up today logs the contact, counts it and sets next follow up a week out');
  $('#convertBtn').click(); await tick(); await tick();
  ok(calls.some(c => c.action === 'leadConvert' && c.id === 'l1') && w.__pxcrm.state.open && w.__pxcrm.state.open.id === 'conv1', 'leads: Make client converts and opens the new job');
  $('#backBtn').click(); await tick();
  w.__pxcrm.openLead(null); await tick();
  const nm = $('#sheet [name=name]'); nm.value = 'Fresh Lead'; nm.dispatchEvent(new w.Event('input')); await tick();
  ok($('#saveBtn').textContent === 'Add lead', 'leads: new lead form shows Add lead');
  $('#saveBtn').click(); await tick(); await tick();
  ok(calls.some(c => c.action === 'leadSave' && !c.id && c.fields.name === 'Fresh Lead'), 'leads: new lead saved');
  $('#backBtn').click(); await tick();

  w.__pxcrm.openJob('a1'); await tick(); await tick(); await tick();
  const sh = $('#sheet').textContent;
  ok(/INV-2026-990/.test(sh) && /INV-2026-989/.test(sh) && /Void/.test(sh) && /Still owing\$4,000\.00/.test(sh), 'job card: invoices from the quote sheet, Void shown, owing $4,000');
  ok(/Revenue ex GST \(invoices\)\$4,090\.91/.test(sh), 'job card: revenue ex GST from invoices');
  // 4090.91 - 129.50 - (432 + 486 + 46) = 2997.41, 20% = 599.48
  ok(/Profit\$2,997\.41/.test(sh) && /Charity 20%\$599\.48/.test(sh), 'job card: profit and 20% charity per the rule');
  ok(/Estimate: 1 cost line not checked/.test(sh), 'job card: unchecked lines make it an estimate');
  const fee = $('#sheet [name=feesEx]'); fee.value = '0'; fee.dispatchEvent(new w.Event('input')); await tick();
  ok(/Charity 20%\$625\.38/.test($('#sheet').textContent) && w.__pxcrm.state.edits.feesEx === 0, 'job card: changing fees updates the charity figure live');
  $('#undoBtn').click(); await tick();
  $('#addLine').click(); await tick();
  const box = $('.ledit[data-ledit=new]');
  const pick = box.querySelector('[data-pick]'); pick.value = '10'; pick.dispatchEvent(new w.Event('change')); await tick();
  ok(box.querySelector('[data-lf=line]').value.indexOf('Brad wages') === 0 && box.querySelector('[data-lf=unit]').value === '36' && box.querySelector('[data-lf=kind]').value === 'Labour', 'job card: price pick fills line, kind and unit cost');
  box.querySelector('[data-lf=qty]').value = '8';
  box.querySelector('[data-lsave]').click(); await tick(); await tick();
  const cs = calls.filter(c => c.action === 'costSave').pop();
  ok(cs && cs.jobId === 'a1' && cs.fields.qty === 8 && cs.fields.unit === 36 && cs.fields.checked === true, 'job card: add cost line sends qty, unit and Checked');
  ok(/Crew wages\$774\.00/.test($('#sheet').textContent), 'job card: new line counted in crew wages');
  $$('.line[data-line]')[0].click(); await tick();
  const ed = $('.ledit[data-ledit=k1]'); ed.querySelector('[data-lf=qty]').value = '-2'; ed.querySelector('[data-lsave]').click(); await tick();
  ok(/0 or more/.test($('#toast').textContent), 'job card: negative qty refused in the app');
  ok(!w.__pxcrm.state.edits.undefined, 'job card: line editor fields do not leak into job edits');
  $('#backBtn').click(); await tick();

  w.__pxcrm.state.board = true; w.__pxcrm.state.q = ''; $$('nav button').find(b => b.dataset.tab === 'pipeline').click(); await tick();
  ok($$('.board .colh').length === 10 && /Lead/.test($$('.board .colh')[0].textContent) && ['Lead', 'Site visit', 'Quoted', 'Accepted', 'Booked', 'In progress', 'Invoiced', 'Paid', 'Done', 'Lost'].every((n, i) => $$('.board .colh')[i].textContent.indexOf(n) === 0), 'pipeline: board has the nine stages in order, plus Done while old rows still use it (' + $$('.board .colh').map(e => e.textContent).join(' | ') + ')');
  ok(!calls.some(c => /send|delete|invoice|paid/i.test(c.action)), 'never asks to send, delete or change invoices');

  ok(errs.length === 0, 'no script errors' + (errs.length ? ': ' + errs.join('; ') : ''));
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(process.exitCode || 0);
})();
