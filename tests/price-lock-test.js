// Accepted jobs keep their price.
// Tests the tool (index.html, in jsdom) and the sheet's script (apps-script/*.gs) together: every phone here talks to the
// same in-memory sheet, the way the real ones talk to the real sheet. Every name, address and figure is made up.
//
//   Run:  NODE_PATH=<node_modules> node tests/price-lock-test.js
//   To see what used to go wrong, point it at an older copy of the repo:
//         POXIT_ROOT=/path/to/old/copy NODE_PATH=<node_modules> node tests/price-lock-test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM } = require('jsdom');
const { makeEnv } = require('./gas-mock');
const ROOT = process.env.POXIT_ROOT || path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---- the checks. A check that throws has failed, so the whole file also runs against code that has none of this
let passes = 0, fails = 0, group = '';
const tally = {};
function section(t) { group = t; tally[t] = [0, 0]; console.log('\n== ' + t); }
// each part stands on its own, so one that cannot go on does not hide the rest
async function part(fn) { try { await fn(); } catch (e) { const m = String((e && e.message) || e); await check('the rest of this part could run', () => m); } }
async function check(name, fn) {
  let good = false, why = '';
  try { const r = await fn(); good = r === true; if (!good) why = typeof r === 'string' ? r : JSON.stringify(r); } catch (e) { why = String((e && e.message) || e); }
  console.log((good ? 'PASS ' : 'FAIL ') + name + (good ? '' : '   [' + String(why).replace(/\s+/g, ' ').slice(0, 170) + ']'));
  if (good) { passes++; tally[group][0]++; } else { fails++; tally[group][1]++; process.exitCode = 1; }
}
const show = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
const is = (got, want, what) => (typeof want === 'number' ? Math.abs(got - want) < 0.005 : got === want) ? true : (what ? what + ': ' : '') + 'got ' + show(got) + ', wanted ' + show(want);
const isnt = (got, not, what) => Math.abs(got - not) > 0.005 ? true : (what ? what + ': ' : '') + 'is ' + show(got) + ' and should have moved';
const all = (...list) => { const bad = list.find(x => x !== true); return bad === undefined ? true : bad; };
const has = (text, bit) => String(text).indexOf(bit) > -1 ? true : 'missing "' + bit + '"';
const hasnt = (text, bit) => String(text).indexOf(bit) < 0 ? true : 'should not have "' + bit + '"';
const r2 = n => Math.round(n * 100) / 100;
const money = n => '$' + r2(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const words = html => String(html).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const wait = ms => new Promise(r => setTimeout(r, ms || 5));

// ---- prices that move after a job is accepted
const DEARER = { 'epoxy|Flake Internal': 99, 'seal|Premium Next-Day Sealer': 36, 'crackRate': 46, 'travelRate': 3, 'waste|Light': 2, 'gs|Premium Grind & Seal': 97, 'wasteRun': 180 };
// A later version of the tool: other starting prices, and its own lines (waste, tip run, travel, days) worked out differently
const LATER = [["'Flake Internal':90", "'Flake Internal':97"], ["waste: { 'Light':1, 'Medium':2, 'Heavy':3 }", "waste: { 'Light':2, 'Medium':3, 'Heavy':4 }"],
  ['travelFreeKm: 25, travelRate: 2', 'travelFreeKm: 20, travelRate: 3'], ['S.waste.runFee = false;', 'S.waste.runFee = true;'], ['epoxy:[2,80]', 'epoxy:[3,40]']];
const edits = list => text => list.reduce((t, x) => { if (t.indexOf(x[0]) < 0) throw new Error('the test could not find ' + x[0]); return t.split(x[0]).join(x[1]); }, text);
const later = edits(LATER);

// ---- one sheet with its script
let seq = 0;
function shop() {
  const env = makeEnv(), s = { env: env, offline: false, slow: 0 };
  s.install = function (edit) {   // paste in a (newer) version of the script, on the same sheet
    const ctx = vm.createContext(Object.assign({}, env.globals));
    ['PoxitPricing.gs', 'PoxitInvoicing.gs', 'PoxitApi.gs'].forEach(function (f) {
      const text = read('apps-script/' + f);
      vm.runInContext(edit && f === 'PoxitPricing.gs' ? edit(text) : text, ctx, { filename: f });
    });
    s.ctx = ctx; s.run = code => vm.runInContext(code, ctx);
  };
  s.install(); s.run('PXI_setup(); PXA_setup();');
  s.post = body => JSON.parse(s.ctx.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
  s.api = (action, body) => s.post(Object.assign({ action: action, key: env.props.PXA_API_KEY }, body));
  s.must = (action, body) => { const r = s.api(action, body); if (r.status !== 'ok') throw new Error(action + ': ' + r.message); return r; };
  s.prices = map => s.must('savePrices', { prices: map });
  s.rows = () => env.sheets.Sheet1.rows.filter(r => r && r[0]);
  s.row = key => s.rows().find(r => r[0] === key);
  s.state = key => JSON.parse(s.row(key)[6]).state;
  s.edit = (key, fn) => { const r = s.row(key), p = JSON.parse(r[6]); fn(p.state, r); r[6] = JSON.stringify(p); };
  s.bills = key => env.sheets.Invoices.rows.slice(1).filter(r => r[2] === key);
  s.bill = (key, type, total, amount, o) => { o = o || {}; const no = o.no || 'INV-2026-' + (700 + ++seq); env.sheets.Invoices.rows.push([no, s.row(key)[5], key, 'x', type, '01/12/2026', total, amount, r2(amount / 11), !!o.paid, '', '', 'Company', '', '', o.progress || '', false, '', !!o.void]); return no; };
  s.request = (ref, type, amount) => {   // the Invoice Requests tab
    const t = env.sheets['Invoice Requests'], at = Math.max(1, t.getLastRow()) + 1;
    t.getRange(at, 1, 1, 4).setValues([[ref, '', type, amount || '']]); s.run('PXI_processInvoiceRequests()');
    const r = t.rows[at - 1]; if (r[5] !== 'Done') throw new Error(type + ' request: ' + r[5] + ' ' + r[14]);
    return { no: r[6], total: r[7], due: r[9], doc: words(env.files[r[12]].data) };
  };
  s.pdf = key => { const f = env.sheets['Drive Files'].rows.slice(1).filter(r => r[0] === 'Quote' && r[1] === key).pop(); return words(env.files[f[4]].data); };
  // the web address the tool opens quotes from: these columns only, as the live one answers
  s.asked = [];
  s.get = function (url) {
    const a = new URL(url).searchParams.get('action'); s.asked.push(a);
    if (a === 'load') return { status: 'ok', quotes: s.rows().map(r => ({ key: r[0], name: r[1], address: r[2], total: r[3], date: r[4], ref: r[5], payload: r[6] })) };
    return a === 'getJobs' ? { jobs: [] } : { status: 'error', message: 'no ' + a };
  };
  s.fetch = function (url, o) {
    if (s.offline) return Promise.reject(new Error('no signal'));
    return wait(s.slow).then(function () { const text = JSON.stringify(o && o.method === 'POST' ? s.post(JSON.parse(o.body)) : s.get(url));
      return { ok: true, text: () => Promise.resolve(text), json: () => Promise.resolve(JSON.parse(text)) }; });
  };
  return s;
}
const SAM = { first: 'Sam', last: 'Sample', phone: '0400 000 000', email: 'sam@example.com', address: '1 Example St', suburb: 'Burleigh Heads', location: 'Internal', jobType: 'Commercial' };
// a quote made straight on the sheet
function quote(s, o) {
  o = o || {};
  return s.must('createQuote', Object.assign({ allowDuplicate: true, client: Object.assign({}, SAM, o.who || {}),
    areas: [{ type: 'epoxy', name: 'Garage', area: 51.5, system: 'Flake Internal' }, { type: 'seal', name: 'Patio', area: 33, system: 'Premium Next-Day Sealer' }],
    state: { cracks: [{ lm: 9, qty: 1 }] } }, o.more || {}));
}
// marks it accepted the way old quotes were: a tick with the date and warranty words, no price kept with it
const tick = (s, key, w) => s.edit(key, st => { st.accepted = { date: '01/12/2026', how: 'in person', warranty: w || '5 year workmanship warranty', offers: [], priority: false }; });

// ---- one phone (or laptop) with the tool open
async function phone(s, o) {
  o = o || {};
  const p = { said: [], asked: [], yes: true, words: null, errors: [] };
  const html = o.edit ? o.edit(read('index.html')) : read('index.html');
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.github.io/tool/' + (o.search || ''),
    beforeParse(w) {
      w.alert = m => { p.said.push(String(m)); }; w.confirm = m => { p.asked.push(String(m)); return p.yes; }; w.prompt = () => p.words;
      w.scrollTo = () => {}; w.fetch = (u, q) => s.fetch(u, q); w.addEventListener('error', e => p.errors.push(e.message));
    } });
  p.win = dom.window; p.run = code => dom.window.eval(code);
  p.json = code => JSON.parse(p.run('JSON.stringify(' + code + ')'));
  await wait(60);
  p.run("window.__pdf=''; renderPdfBlob=function(h){ window.__pdf=h; return Promise.resolve(new Blob([h],{type:'application/pdf'})); };");
  p.settle = async () => { for (let i = 0; i < 6; i++) await wait(4); };
  p.open = async key => { await p.run("loadQuote('" + key + "')"); await p.run("typeof lockReady==='function' ? lockReady() : null"); await p.settle(); };
  p.save = async mode => { await p.run("saveQuote('" + (mode || 'update') + "')"); await p.settle(); };
  p.inc = () => p.run('quoteMoney().incGst');
  p.lines = () => p.json('quoteMoney().sections.map(function(x){ return [x.key, x.zoneName, x.desc, effSub(x), x.addons.map(function(a){ return a.label; }).join(",")]; })');
  p.amount = key => p.run("(function(){ var x=quoteMoney().sections.filter(function(y){ return y.key==='" + key + "'; })[0]; return x ? effSub(x) : null; })()");
  p.quote = () => words(p.run('quoteDocHtml()'));
  p.bar = () => words(p.run("(document.getElementById('lockBar')||{innerHTML:''}).innerHTML"));
  p.note = () => p.run("(document.getElementById('driveNote')||{textContent:''}).textContent");
  p.invoice = async (stage, amount) => {   // the invoice button: { no, total, due, doc }
    const made = await p.run("makeInvoice('" + stage + "'," + (amount || 0) + ",'',true)"); await p.settle();
    if (made === null) return null;
    const x = p.json('({ no:docCtx.invNo, total:docCtx.jobTotal, due:docCtx.amountDue })'); x.doc = words(p.run('docCtx.html')); return x;
  };
  p.file = async () => { const r = await p.run("saveDocToDrive(new File([docCtx.html],'x.pdf',{type:'application/pdf'}))"); await p.settle(); return r; };   // Export: the PDF goes to Drive
  p.prices = map => p.run('applyPriceOverrides(' + JSON.stringify(map) + '); calcAll()');
  return p;
}
const sameLines = (a, b) => is(JSON.stringify(a), JSON.stringify(b), 'lines');

(async function main() {
  // =====================================================================================================
  section('1. What counts as accepted');
  await part(async () => {
    const s = shop(), ways = {};
    const add = (name, fn) => { const q = quote(s); ways[name] = q; if (fn) fn(q); };
    add('ticked or signed on the quote', q => tick(s, q.key));
    ['Accepted', 'Invoiced', 'Paid', 'accepted '].forEach(st => add('status ' + st.trim() + (st === 'accepted ' ? ' typed by hand' : ''), q => { s.row(q.key)[17] = st; }));
    ['Deposit', 'Progress', 'Final', 'Full Payment', 'Paid'].forEach(t => add('a live ' + t + (t === 'Paid' ? ' receipt on its own' : ' invoice'), q => s.bill(q.key, t, q.totals.incGst, 500, { progress: t === 'Progress' ? 1 : '' })));
    const yes = Object.keys(ways);
    add('nothing yet'); add('status Quoted', q => { s.row(q.key)[17] = 'Quoted'; }); add('status Declined', q => { s.row(q.key)[17] = 'Declined'; });
    add('only a voided deposit invoice', q => s.bill(q.key, 'Deposit', q.totals.incGst, 500, { void: true }));
    add('only a voided paid receipt', q => s.bill(q.key, 'Paid', q.totals.incGst, 0, { void: true }));
    s.prices(DEARER);
    const p = await phone(s);
    const now = s.must('createQuote', { allowDuplicate: true, client: SAM, areas: [{ type: 'epoxy', name: 'Garage', area: 51.5, system: 'Flake Internal' }, { type: 'seal', name: 'Patio', area: 33, system: 'Premium Next-Day Sealer' }], state: { cracks: [{ lm: 9, qty: 1 }] } }).totals.incGst;
    for (const name of Object.keys(ways)) {
      const q = ways[name], kept = yes.indexOf(name) > -1, want = kept ? q.totals.incGst : now;
      await check((kept ? 'accepted, price stays: ' : 'not accepted, follows today\'s prices: ') + name, async () => {
        await p.open(q.key);
        const g = s.must('getQuoteByRef', { quoteKey: q.key, ref: q.key });
        return all(is(p.inc(), want, 'tool'), is(g.recalculated.incGst, want, 'sheet'));
      });
    }
    await check('the prices really did move in this test', () => isnt(now, ways['nothing yet'].totals.incGst));
  });

  // =====================================================================================================
  section('2. Accepted: the lines and total stay, whatever the prices do later');
  await part(async () => {
    // made on a phone, sent, accepted, deposit invoice made
    const s = shop(), p = await phone(s);
    p.run("S.client.first='Toni'; S.client.last='Tester'; S.client.phone='0400 000 001'; S.client.address='2 Example St'; S.client.location='Internal'; S.client.area='Garage'; S.client.jobType='Commercial'; S.client.suburb='Burleigh Heads'; S.travel.mode='suburb';" +
      "S.services.epoxy=true; addZone('epoxy'); S.epoxyZones[0].name='Garage'; S.epoxyZones[0].area=47.3; S.cracks=[{lm:7,qty:1}]; S.custom.items=[{desc:'Move shelving',price:85}]; calcAll();");
    await p.save('new');
    const key = p.run('S.saveKey'), ref = p.run('S.client.ref'), inc = p.inc(), lines = p.lines(), days = p.run('S.custom.travelDays');
    await p.run("setAccepted(true)"); await p.save();
    const D = s.row(key)[3], K = s.row(key)[10];
    await check('saved on the sheet at the accepted total', () => all(is(K, inc), is(r2(D * 1.1), inc)));
    const dep = await p.invoice('deposit'); await p.file();
    s.prices(DEARER); s.install(later);
    const l = await phone(s, { edit: later });   // the tool a few weeks on: new price table, new defaults, its own lines worked out another way
    await l.open(key);
    await check('opened again: same total', () => is(l.inc(), inc));
    await check('opened again: same lines and amounts (waste, travel and no new tip run)', () => sameLines(l.lines(), lines));
    await check('opened again: same days on site and travel', () => all(is(l.run('S.custom.travelDays'), days), is(l.run('S.waste.runFee'), false)));
    await check('every page of the tool leaves it alone', () => { for (const t of ['client', 'measure', 'services', 'site', 'review', 'save', 'close']) { l.run("showTab('" + t + "')"); const r = is(l.inc(), inc, t); if (r !== true) return r; } return true; });
    await l.save(); await l.save();
    await check('Update pressed twice: the row keeps the accepted total', () => all(is(s.row(key)[10], inc, 'inc GST'), is(r2(s.row(key)[3] * 1.1), inc, 'ex GST'), is(l.inc(), inc, 'screen')));
    await check('the quote PDF from the tool says the accepted total', () => all(has(l.quote(), money(inc)), sameLines(l.lines(), lines)));
    await check('deposit invoice made before the change was right', () => is(dep.total, inc));
    s.env.sheets.Invoices.rows.filter(r => r[2] === key).forEach(r => { r[9] = true; });
    await l.open(key);
    const prog = await l.invoice('progress', 1000), filed = await l.file();
    await check('progress invoice from the tool: accepted total', () => all(is(prog.total, inc), has(prog.doc, money(inc))));
    await check('its PDF goes to Drive and the row still has the accepted total', () => all(is(!!(filed && filed.status === 'ok'), true, 'saved'), is(s.row(key)[10], inc)));
    s.env.sheets.Invoices.rows.filter(r => r[2] === key).forEach(r => { r[9] = true; });
    await l.open(key);
    const fin = await l.invoice('final');
    await check('final invoice from the tool: accepted total less what was paid', () => all(is(fin.total, inc), is(fin.due, r2(inc - dep.due - 1000))));
    const paid = await l.invoice('paid');
    await check('paid receipt from the tool: accepted total', () => all(is(paid.total, inc), has(paid.doc, money(inc))));
    const up = s.api('updateQuote', { ref: ref, client: { phone: '0400 000 002' } });
    await check('updateQuote on the sheet: accepted total and lines, new phone number saved', () => all(is(up.status, 'ok'), is(up.totals.incGst, inc), is(s.row(key)[10], inc), is(s.state(key).client.phone, '0400 000 002'), is(up.lines.map(x => x.amount).join(), lines.map(x => r2(x[3])).join())));
    const re = s.api('regeneratePdf', { ref: ref });
    await check('regeneratePdf on the sheet: accepted total, on the row and on the PDF', () => all(is(re.totals && re.totals.incGst, inc), is(s.row(key)[10], inc), has(s.pdf(key), money(inc))));
    await check('no errors on the phones', () => is(p.errors.concat(l.errors).join('; '), ''));
  });
  await part(async () => {
    // the same with the invoices made from the sheet
    const s = shop(), q = quote(s), inc = q.totals.incGst; s.row(q.key)[17] = 'Accepted';
    s.prices(DEARER); s.install(later);
    let d, pr, f;
    await check('deposit invoice from the Invoice Requests tab: accepted total', () => { d = s.request(q.ref, 'Deposit'); return all(is(d.total, inc), is(d.due, r2(inc / 2)), has(d.doc, money(inc))); });
    await check('progress invoice from the tab: accepted total', () => { s.bills(q.key).forEach(r => { r[9] = true; }); pr = s.request(q.ref, 'Progress', 800); return is(pr.total, inc); });
    await check('final invoice from the tab: accepted total less what was paid', () => { s.bills(q.key).forEach(r => { r[9] = true; }); f = s.request(q.ref, 'Final'); return all(is(f.total, inc), is(f.due, r2(inc - d.due - 800))); });
    await check('and the row says the same', () => { s.must('regeneratePdf', { ref: q.ref }); return is(s.row(q.key)[10], inc); });
  });

  await part(async () => {
    // offers, both spalling options, a system comparison, priority booking and the deposit are part of what was agreed too
    const s = shop(), p = await phone(s);
    p.run("S.client.first='Kit'; S.client.last='Example'; S.client.location='Internal'; S.client.area='Kitchen'; S.client.jobType='Commercial'; S.client.suburb='Tweed Heads'; S.travel.mode='suburb';" +
      "S.services.epoxy=true; addZone('epoxy'); S.epoxyZones[0].name='Kitchen'; S.epoxyZones[0].area=38; S.spalling.small=6; S.spallingCem.small=6; S.spallingOpt={alternatives:true,include:'epoxy'};" +
      "S.commAreas=[Object.assign(zoneDefaults('comm'),{name:'Cool room',floor:21,wall:12,system:'Hychem Premium'})]; offersState().priority=true; offersState().promo=true; calcAll();");
    await p.save('new'); const key = p.run('S.saveKey'), ref = p.run('S.client.ref'), inc = p.inc(), m = p.json('quoteMoney()'), dated = s.row(key)[4];
    const box = (t, from) => { const at = t.indexOf(from); return at < 0 ? '' : t.slice(at, at + 420); };
    const options = box(p.quote(), 'Spalling Repair Options'), systems = box(p.quote(), 'Choose Your System');
    p.run('setAccepted(true)'); await p.save();
    const up = { 'epoxy|Flake Internal': 99, 'spall|small': 44, 'spallCem|small': 39, 'comm|Hychem Premium|floor': 141, 'comm|Sika Standard|floor': 88, 'offers|promoPct': 25, 'offers|priorityPct': 9, 'offers|priorityDays': 21, 'offers|depositCommercialPct': 30, 'offers|maxOffers': 1 };
    s.prices(up); const l = await phone(s); await l.open(key);
    await check('discounts and upgrades keep the amounts they went in at', () => all(is(l.inc(), inc), is(JSON.stringify(l.json('quoteMoney()').extras), JSON.stringify(m.extras))));
    await check('both spalling options still show the prices that were quoted', () => all(is(options.length > 100, true, 'shown'), is(box(l.quote(), 'Spalling Repair Options'), options)));
    await check('so does the side by side of the two commercial systems', () => all(is(systems.length > 100, true, 'shown'), is(box(l.quote(), 'Choose Your System'), systems)));
    await check('priority booking keeps the 7 days it was sold with', () => all(has(l.quote(), 'within 7 days'), hasnt(l.quote(), 'within 21 days')));
    const d = await l.invoice('deposit');
    await check('the deposit is still the one on the quote', () => all(is(d.total, inc), is(d.due, m.deposit.amount), is(d.due, r2(inc / 2))));
    await l.file();
    await check('no "accept by" date prints on a job that is already accepted', () => all(hasnt(l.quote(), 'Accept by'), hasnt(l.quote(), 'expires on'), has(l.quote(), 'accepted and locked in')));
    const r = s.must('renumberInvoice', { invoiceNo: d.no });
    await check('an invoice given a new number is rebuilt at the accepted total', () => is(s.bills(key).filter(x => x[0] === r.invNo)[0][6], inc));
    // picked after the job was accepted
    l.run("S.client.suburb='Tweed Heads'; showTab('client'); showClientPage(2); var sel=document.querySelector('.suburb-sel'); sel.value='Miami'; onSuburbChange(sel);"); await l.save();
    await check('a different suburb can be put on it without re-pricing the travel', () => all(is(s.state(key).client.suburb, 'Miami'), is(s.row(key)[10], inc)));
    // unlock and change one thing: everything else on it still stands
    l.run("showTab('services'); unlockPrice(); S.epoxyZones[0].area=40; calcAll();"); const now = l.inc(); await l.save();
    await check('after an unlock and a change to one area, the options and other lines keep their prices', () => all(isnt(now, inc), is(l.amount('spalling'), 6 * 35), is(l.json('S.acceptedPrice.options')[1].exGst, 6 * 25), is(l.amount('comm-0'), 21 * 120 + 12 * 100), is(l.json('S.acceptedPrice.options')[0].quoteIncGst, r2(l.json('S.acceptedPrice').jobEx * 1.1))));
  });
  await part(async () => {
    const s = shop(), q = quote(s), p = await phone(s), was = s.row(q.key)[4] = '01/12/2026 9:00 am'; await p.open(q.key); await p.invoice('deposit');
    await check('locking a price when an invoice is made does not touch the date on the quote', () => is(s.row(q.key)[4], was));
    // ticked accepted before there is anything on it
    const e = await phone(s); e.run("S.client.first='Lee'; S.client.last='Blank'; S.client.location='Internal'; S.client.area='Garage'; S.client.jobType='Commercial'; setAccepted(true); S.services.epoxy=true; addZone('epoxy'); S.epoxyZones[0].area=30; calcAll();");
    await e.save('new'); const k = e.run('S.saveKey'), inc = s.row(k)[10]; s.prices(DEARER); const f = await phone(s); await f.open(k);
    await check('accepted before it was priced: locks at the first total it is saved with', () => all(is(inc > 0, true, 'priced'), is(f.inc(), inc)));
  });

  // =====================================================================================================
  section('3. Not accepted: follows today\'s prices, as before');
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst; s.prices(DEARER);
    const p = await phone(s); await p.open(q.key); const now = p.inc();
    await check('opened again: today\'s price', () => isnt(now, inc));
    await p.save();
    await check('Update saves today\'s price', () => is(s.row(q.key)[10], now));
    s.prices({ 'epoxy|Flake Internal': 104 });
    const re = s.must('regeneratePdf', { ref: q.ref });
    await check('regeneratePdf follows the next change too', () => all(isnt(re.totals.incGst, now), is(s.row(q.key)[10], re.totals.incGst)));
    const u = s.must('updateQuote', { ref: q.ref, set: { 'epoxyZones.0.area': 60 } });
    await check('its size can be changed freely', () => isnt(u.totals.incGst, re.totals.incGst));
    await check('no lock shows on it', async () => { await p.open(q.key); return all(hasnt(p.bar(), 'locked'), is(p.run('!!S.acceptedPrice'), false)); });
  });

  // =====================================================================================================
  section('4. It freezes at the total it had when it was accepted');
  await part(async () => {
    const s = shop(), a = quote(s), b = quote(s), c = quote(s), d = quote(s), e = quote(s), f = quote(s), g = quote(s), inc = a.totals.incGst;
    s.prices(DEARER);
    const p = await phone(s); await p.open(a.key); const now = p.inc();
    p.run("showTab('save'); setAccepted(true)");
    await check('Job accepted ticked on an older quote: the price that was sent, not today\'s', () => all(isnt(now, inc), is(p.inc(), inc)));
    await check('and it says so, with today\'s price beside it', () => all(has(p.note(), money(inc)), has(p.note(), money(now))));
    await p.save();
    await check('and it is saved like that', () => all(is(s.row(a.key)[10], inc), is(s.state(a.key).acceptedPrice.inc, inc)));

    const h = quote(s, { who: { suburb: 'Miami' } });   // sent at today's prices, then the price table reaches this phone while it is open
    await p.open(h.key); p.prices(Object.assign({}, DEARER, { 'epoxy|Flake Internal': 103, travelFreeKm: 20 })); const moved = p.inc(); p.run("showTab('save'); setAccepted(true)");
    await check('new prices arriving while a quote is open are not a change: accepted at the price that was sent', () => all(isnt(moved, h.totals.incGst), is(p.inc(), h.totals.incGst)));
    await p.open(h.key); p.run("S.client.suburb='Coolangatta'; calcAll();"); const far = p.inc(); p.run('setAccepted(true)');
    await check('a new suburb before it is accepted is one: the price on the screen, with the longer drive', () => all(isnt(far, moved), is(p.inc(), far)));
    p.prices(DEARER);
    await p.open(b.key); p.run('S.epoxyZones[0].area=60; calcAll();'); const asked = p.inc(); p.run('setAccepted(true)');
    await check('accepted after changing the size on this screen: the new price on the screen', () => is(p.inc(), asked));

    await p.open(c.key); const shown = p.inc(); await p.run("showTab('close')"); await p.run('bookIt({ skipSign:true })'); await p.settle();
    await check('booked with the client in front of the Close screen: the price they were looking at', () => all(is(s.state(c.key).acceptedPrice.inc, shown), is(p.run('docCtx.jobTotal'), shown)));

    const m = s.must('updateQuote', { ref: d.ref, status: 'Accepted' });
    await check('marked Accepted through the sheet: the price that was sent', () => all(is(m.totals.incGst, inc), is(s.row(d.key)[10], inc), is(s.state(d.key).acceptedPrice.inc, inc)));
    const m2 = s.must('updateQuote', { ref: e.ref, status: 'Accepted', set: { 'epoxyZones.0.area': 40 } });
    await check('accepted and changed in one request: the new total', () => all(isnt(m2.totals.incGst, inc), is(s.state(e.key).acceptedPrice.inc, m2.totals.incGst)));

    const i = quote(s), m3 = s.must('updateQuote', { ref: i.ref, status: 'Accepted', client: { suburb: 'Coolangatta' } });
    await check('accepted with a new suburb in the same request: the new total too', () => all(isnt(m3.totals.incGst, i.totals.incGst), is(s.state(i.key).acceptedPrice.inc, m3.totals.incGst)));

    const r = s.request(f.ref, 'Deposit');
    await check('invoiced from the sheet with nobody ticking accepted: made out at the price that was sent, and locked', () => all(is(r.total, inc), is(s.state(f.key).acceptedPrice.inc, inc)));
    await p.open(g.key); const t = await p.invoice('deposit');
    await check('invoiced from the tool with nobody ticking accepted: the same', () => all(is(t.total, inc), is(p.inc(), inc), is(s.state(g.key).acceptedPrice.inc, inc)));

    const y = s.must('createQuote', { client: Object.assign({}, SAM, { suburb: 'Upper Coomera', area: 'Garage' }), allowDuplicate: true, status: 'Accepted' });
    await check('accepted on the sheet with nothing on it yet: lines can still go on, and it locks at that first total', () => { const x = s.must('updateQuote', { ref: y.ref, addAreas: [{ type: 'epoxy', name: 'Garage', area: 22, system: 'Flake Internal' }] }); return all(is(y.totals.incGst, 0), is(x.totals.incGst > 0, true, 'priced'), is(s.state(y.key).acceptedPrice.inc, x.totals.incGst), has(s.api('updateQuote', { ref: y.ref, days: 5 }).message, 'LOCKED')); });
    s.prices({ 'epoxy|Flake Internal': 120 });
    await check('whatever happens to prices after that, all of them stay', async () => {
      for (const x of [[a, inc], [b, null], [c, shown], [d, inc], [e, m2.totals.incGst], [f, inc], [g, inc]]) { if (x[1] === null) continue; await p.open(x[0].key); const z = is(p.inc(), x[1], x[0].ref); if (z !== true) return z; }
      return true; });
    const n = s.must('createQuote', { client: SAM, status: 'Accepted', allowDuplicate: true, areas: [{ type: 'seal', name: 'Path', area: 41, system: 'Same-Day Sealer' }] });
    s.prices({ 'seal|Same-Day Sealer': 31 });
    await check('a quote made already accepted locks at once', () => is(s.must('regeneratePdf', { ref: n.ref }).totals.incGst, n.totals.incGst));
  });
  await part(async () => {
    // the client signs on their own phone
    const s = shop(), q = quote(s), inc = q.totals.incGst, p = await phone(s); await p.open(q.key);
    const link = await p.run('makeSignLink()'), c = await phone(s, { search: '?sign=' + String(link).split('?sign=')[1] }); await c.settle();
    c.run("document.getElementById('signPad').toDataURL=function(){ return 'data:image/png;base64,AA=='; }; SIGN.drawn=true; document.getElementById('signName').value='Sam Sample'; document.getElementById('signAgree').checked=true;");
    const signed = await c.run('submitSignature()'); s.prices(DEARER); await p.open(q.key);
    await check('signed from a link: locked at the price they signed', () => all(is(!!signed, true, 'signed'), is(p.inc(), inc), is(s.state(q.key).acceptedPrice.inc, inc)));
    await check('the deposit invoice that comes with it is at that price', () => is(s.bills(q.key)[0][6], inc));
    await check('the client never sees a lock bar or today\'s price', () => all(hasnt(words(c.run("document.getElementById('signScreen').innerHTML")), 'locked'), is(c.run("document.body.classList.contains('sign-only')"), true)));
    // the link is opened again after the job is locked and prices have moved
    const c2 = await phone(s, { search: '?sign=' + String(link).split('?sign=')[1] }); await c2.settle();
    s.edit(q.key, st => { st.acceptedPrice.note = 'check which total was agreed'; st.acceptedPrice.log = [{ on: '02/12/2026', from: 1, to: 2 }]; });
    await check('notes about the accepted price never go to the client\'s phone', () => { const t = JSON.stringify(s.post({ action: 'signInfo', token: String(link).split('?sign=')[1] })); return all(hasnt(t, 'which total was agreed'), hasnt(t, '"log"'), has(t, '"acceptedPrice"')); });
    await check('the same link later still shows the signed job, not "needs updating"', () => has(words(c2.run("document.getElementById('signScreen').innerHTML")), 'accepted'));
  });

  // =====================================================================================================
  section('5. Extra work goes on top, and changing the job itself takes an unlock');
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst; tick(s, q.key);
    s.prices(DEARER);
    const p = await phone(s); await p.open(q.key);
    p.run("addOnsiteArea('seal'); S.sealZones[1].name='Side path'; S.sealZones[1].area=20; S.sealZones[1].type='Premium Next-Day Sealer'; calcAll();");
    const v = () => p.json('variationList().map(function(x){ return { vid:x.vid, inc:x.inc, approved:x.approved }; })');
    const extra = (m2, rate) => r2(r2(m2 * rate * 0.85) * 1.1);   // work added on site is 15% off
    await check('an area added on site is priced at today\'s rate, on its own', () => all(is(v()[0].inc, extra(20, 36)), is(p.inc(), inc)));
    const v1 = v()[0].inc; p.run("approveVariation('V1',true)");
    await check('approved: the contract is the accepted price plus the variation', () => is(p.run("invoiceCalc('final',{ledger:[]}).totalInc"), r2(inc + v1)));
    await p.save(); s.prices({ 'seal|Premium Next-Day Sealer': 50 });
    const p2 = await phone(s); await p2.open(q.key);
    await check('the approved variation keeps its price as well', () => all(is(p2.json('variationList()')[0].inc, v1), is(p2.run("invoiceCalc('final',{ledger:[]}).totalInc"), r2(inc + v1))));
    const f = s.request(q.ref, 'Final');
    await check('a final invoice from the sheet: accepted price plus the approved variation', () => all(is(f.total, r2(inc + v1)), has(f.doc, 'Approved variation V1')));
    p2.run("addOnsiteArea('grind'); S.grindZones[0].name='Step'; S.grindZones[0].area=4; calcAll();");
    await check('grinding added on site goes on as a variation too', () => { const g = p2.json('variationList()').filter(x => x.vid === 'V2')[0]; return all(is(!!g && g.inc > 0, true, 'it has a price of its own'), is(p2.inc(), inc)); });
    const vary = vid => p2.json('variationList()').filter(x => x.vid === vid)[0] || {};
    p2.run("approveVariation('V2',true)"); const v2 = vary('V2').inc; await p2.save();
    const sheet = s.must('updateQuote', { ref: q.ref, addAreas: [{ type: 'seal', name: 'Bin area', area: 6, system: 'Premium Next-Day Sealer', onsite: { vid: 'V3', approved: false, days: 0 } }] });
    await check('a new variation can be added through the sheet without unlocking', () => all(is(sheet.totals.incGst, inc), is(s.state(q.key).sealZones.length, 3)));
    await check('and approved through the sheet, at today\'s price', () => { s.must('updateQuote', { ref: q.ref, set: { 'sealZones.2.onsite.approved': true } }); return is(s.state(q.key).acceptedPrice.vars.V3.inc, extra(6, 50)); });
    await check('but an approved one cannot be changed quietly', () => { const r = s.api('updateQuote', { ref: q.ref, set: { 'sealZones.2.area': 60 } }); return all(is(r.status, 'error'), has(r.message, 'LOCKED'), is(s.state(q.key).sealZones[2].area, 6)); });
    await check('all three stay put when prices move again', async () => { const up = { 'seal|Premium Next-Day Sealer': 70, 'grindType|Medium Grind': 80 }; s.prices(up); p2.prices(up); await p2.open(q.key); return is(p2.run('approvedVariationsInc()'), r2(v1 + v2 + extra(6, 50))); });
    await check('taking an approval back and approving it again uses today\'s price', () => { p2.run("approveVariation('V3',false); approveVariation('V3',true)"); return is(vary('V3').inc, extra(6, 70)); });
  });
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst; tick(s, q.key); s.prices(DEARER);
    const p = await phone(s); await p.open(q.key); const lines = p.lines(); p.run("showTab('services')");
    const put = async (what, code) => check('changing ' + what + ' on an accepted job: put back, and it says so', () => {
      p.run("if (typeof LOCKBAR!=='undefined') LOCKBAR.note=''; " + code + '; calcAll();'); return all(is(p.inc(), inc), sameLines(p.lines(), lines), has(p.bar(), 'Not changed')); });
    await put('the size', 'S.epoxyZones[0].area=80');
    await put('the system', "S.epoxyZones[0].sys='Metallic Internal'");
    await put('an amount on the summary', "S.lineEdits['epoxy-0']={amount:9000}");
    await put('the typed lines', "S.custom.items.push({desc:'Extra',price:300})");
    await put('the discount', "S.custom.adjustType='discount_flat'; S.custom.adjustAmount=100");
    await put('the offers', 'offersState().promo=true');
    await put('the days or travel', 'S.auto.days=false; S.custom.travelDays=6');
    await put('the waste', 'S.auto.waste=false; S.waste.tier="Heavy"');
    await put('an area, by deleting it', 'S.sealZones=[]');
    await put('the services ticked', 'S.services.seal=false; S.sealZones=[]');
    await check('and the service it belongs to stays ticked', () => is(p.run('S.services.seal'), true));
    await check('the lock shows plainly, with the accepted total', () => all(has(p.bar(), '🔒'), has(p.bar(), money(inc)), has(p.bar(), 'Unlock price')));
    await check('and the summary has no Edit or Add Line buttons', () => { p.run("showTab('review')"); const h = p.run("document.getElementById('summaryLines').innerHTML"); return all(hasnt(h, '✎ Edit'), hasnt(h, 'Add Line')); });
    p.run("showTab('client')");
    await check('the page the client looks at shows the lock but no figures or buttons', () => all(has(p.bar(), 'Accepted'), hasnt(p.bar(), '$'), hasnt(p.bar(), 'Unlock')));
    await check('and a job locking there never flashes up today\'s price', async () => { const x = quote(s, { more: { areas: [{ type: 'epoxy', name: 'Shed', area: 26, system: 'Quartz Internal' }, { type: 'seal', name: 'Path', area: 31, system: 'Premium Next-Day Sealer' }] } }); s.row(x.key)[17] = 'Accepted'; const o = await phone(s); s.prices({ 'epoxy|Quartz Internal': 111 }); o.prices({ 'epoxy|Quartz Internal': 111 }); await o.open(x.key); const t = o.note(); s.prices(DEARER); return all(is(o.run('priceHeld()'), true), has(t, money(o.inc())), hasnt(t, 'Today')); });
    p.run("S.client.phone='0400 000 009'; S.client.internalNotes='Gate at the side'; S.epoxyZones[0].colour='Pebble Grey'; calcAll();"); await p.save();
    await check('client details, notes and the colour can still change', () => all(is(s.state(q.key).client.phone, '0400 000 009'), is(s.state(q.key).client.internalNotes, 'Gate at the side'), has(p.quote(), 'Pebble Grey'), is(p.inc(), inc)));

    // unlocking on purpose
    p.yes = false; p.asked = [];
    await check('Unlock price asks first, and Cancel leaves it locked', () => { p.run('unlockPrice()'); return all(is(p.asked.length, 1), has(p.asked[0], money(inc)), has(p.bar(), '🔒')); });
    p.yes = true; p.run('unlockPrice()');
    await check('unlocked: nothing has moved yet, and it says it is open', () => all(is(p.inc(), inc), has(p.bar(), 'unlocked')));
    await check('no invoice can be made while it is open', async () => { const n = s.bills(q.key).length; p.said = []; const x = await p.invoice('deposit'); return all(is(x, null), is(s.bills(q.key).length, n), has(p.said.join(), 'unlocked')); });
    p.run('S.cracks[0].lm=12; calcAll();');
    const want = r2((r2(inc / 1.1) - 9 * 40 + 12 * 46) * 1.1);
    await check('only the line that was changed goes to today\'s price', () => all(is(p.amount('cracks'), 12 * 46), is(p.amount('epoxy-0'), 51.5 * 90), is(p.amount('seal-0'), 33 * 30), is(p.inc(), want)));
    await check('Put it back undoes it', () => { p.run('undoUnlock()'); return all(is(p.inc(), inc), is(p.run('S.cracks[0].lm'), 9), has(p.bar(), '🔒')); });
    p.run('unlockPrice(); S.cracks[0].lm=12; calcAll();'); await p.save();
    await check('Update locks it at the new total, with a note of the change', () => all(has(p.bar(), '🔒'), is(s.row(q.key)[10], want), is(s.state(q.key).acceptedPrice.log[0].from, inc), is(s.state(q.key).acceptedPrice.log[0].to, want)));
    s.prices(Object.assign({}, DEARER, { crackRate: 90 })); await p.open(q.key);
    await check('and it stays there from then on', () => is(p.inc(), want));
    p.run("unlockPrice(); addCustomLine(); S.custom.items[0].desc='Step nosing'; S.custom.items[0].price=150; calcAll();"); await p.save();
    await check('a line typed in after unlocking goes on at its own price, and the rest stays', () => is(s.row(q.key)[10], r2(want + 165)));
    await check('no errors on the phone', () => is(p.errors.join('; '), ''));
  });
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst; s.row(q.key)[17] = 'Accepted'; s.prices(DEARER);
    const before = JSON.stringify(s.row(q.key));
    const no = async (what, body) => check('sheet: ' + what + ' on an accepted job is refused and nothing is written', () => { const r = s.api('updateQuote', Object.assign({ ref: q.ref }, body)); return all(is(r.status, 'error'), has(r.message, 'LOCKED'), has(r.message, money(inc)), is(JSON.stringify(s.row(q.key)), before)); });
    await no('a new size', { set: { 'epoxyZones.0.area': 70 } });
    await no('a new amount on a line', { lineEdits: { 'epoxy-0': { amount: 9000 } } });
    await no('an area added without calling it a variation', { addAreas: [{ type: 'seal', name: 'Path', area: 10, system: 'Same-Day Sealer' }] });
    await no('days on site', { days: 6 });
    await no('taking it back to not accepted', { status: 'Quoted' });
    const u = s.must('updateQuote', { ref: q.ref, unlock: true, lineEdits: { cracks: { amount: 500 } } });
    await check('sheet: with "unlock": true only that line moves, and the change is noted', () => all(is(u.totals.incGst, r2((r2(inc / 1.1) - 360 + 500) * 1.1)), is(u.locked.changes.length, 1), is(u.lines.filter(x => x.key === 'epoxy-0')[0].amount, 51.5 * 90)));
    await check('sheet: and it is locked again after', () => { s.prices({ 'epoxy|Flake Internal': 130 }); return all(is(s.must('regeneratePdf', { ref: q.ref }).totals.incGst, u.totals.incGst), is(s.api('updateQuote', { ref: q.ref, days: 9 }).status, 'error')); });
    const back = s.must('updateQuote', { ref: q.ref, unlock: true, status: 'Quoted' });
    await check('sheet: unlocked and set back to Quoted, it follows today\'s prices again', () => all(isnt(back.totals.incGst, u.totals.incGst), is(!!s.state(q.key).acceptedPrice, false)));
  });

  // =====================================================================================================
  section('6. Accepted before any of this: held from the lines and total it was last saved with');
  await part(async () => {
    const s = shop(), a = quote(s), b = quote(s), c = quote(s), d = quote(s), e = quote(s), f = quote(s), g = quote(s), n = quote(s), inc = a.totals.incGst;
    const amounts = q => q.lines.map(x => x.amount).join();
    // a: saved lines. b: lines as they used to be worded, rates and all, with a tip run the tool no longer adds. c: no lines kept
    tick(s, a.key); s.row(b.key)[17] = 'Invoiced'; tick(s, c.key);
    const old = JSON.parse(s.row(b.key)[11]), oldEx = r2(b.totals.exGst + 150 - 51.5 + 20.09);
    old.lines.forEach(x => { if (/^Epoxy/.test(x.category)) x.addons = ['Flake Internal (51.5m² @ $90/m²)']; if (/^Waste/.test(x.category)) { x.desc = 'Light grind · 51.5m² @ $0.39/m²'; x.amount = 20.09; } if (/^Travel/.test(x.category)) { x.zoneName = ''; x.desc = 'Burleigh Heads — 28.5km one way, 3.5km each way beyond 25km free zone @ $2/km'; } });
    old.lines.push({ category: 'Disposal Run Travel', zoneName: '', desc: '1 tip run @ $150/run', amount: 150, addons: [] });
    const oldInc = r2(oldEx * 1.1); old.exGst = oldEx; old.incGst = oldInc;
    s.row(b.key)[3] = oldEx; s.row(b.key)[9] = oldEx; s.row(b.key)[10] = oldInc; s.row(b.key)[11] = JSON.stringify(old);
    s.row(c.key)[9] = ''; s.row(c.key)[10] = ''; s.row(c.key)[11] = '';
    // d: a voided receipt exported at a wrong price later wrote over the totals on its row. The deposit invoice says what was agreed
    s.bill(d.key, 'Deposit', inc, 500, { paid: true }); s.bill(d.key, 'Paid', inc + 77, 0, { void: true });
    s.row(d.key)[9] = r2((inc + 77) / 1.1); s.row(d.key)[10] = inc + 77; s.row(d.key)[11] = '{}';
    // e: held by hand, every line typed over so it comes back to the agreed total
    s.must('updateQuote', { ref: e.ref, lineEdits: { 'epoxy-0': { amount: 4400 }, 'seal-0': { amount: 900 }, cracks: { amount: 300 }, waste: { amount: 20 }, travel: { amount: 14.55 } } });
    const eInc = s.row(e.key)[10]; tick(s, e.key);
    // f: ex GST kept to the cent, where the total it was sent at is a cent under ex GST x 1.1
    s.edit(f.key, st => { st.epoxyZones = []; st.sealZones = []; st.cracks = []; st.auto = { days: false, travel: false, waste: false }; st.waste.enabled = false; st.custom.travelKm = 0; st.custom.items = [{ desc: 'Agreed works', price: 1234.4677 }]; st.accepted = { date: '01/12/2026', how: 'in person', warranty: '' }; });
    s.row(f.key)[3] = 1234.47; s.row(f.key)[9] = 1234.47; s.row(f.key)[10] = 1357.91; s.row(f.key)[11] = '';
    s.bill(g.key, 'Full Payment', inc + 500, inc + 500);   // g: invoiced at a different total from the one it was saved at
    const z = quote(s); s.row(z.key)[17] = 'Accepted'; [3, 9, 10, 11].forEach(i => { s.row(z.key)[i] = ''; }); s.edit(z.key, st => { st.epoxyZones = []; st.sealZones = []; st.cracks = []; });   // accepted, but nothing on it
    s.env.sheets.Sheet1.rows.push(['PXT-1700000000001', 'Old Format', '3 Example St', 900, '01/06/2026', 'PXT-2026-901', JSON.stringify({ client: { first: 'Old' }, zones: [] })]);   // saved before quotes kept their data this way
    s.bill('PXT-1700000000001', 'Full Payment', 990, 990);
    const bad = quote(s); s.row(bad.key)[17] = 'Accepted'; s.edit(bad.key, st => { st.epoxyZones = 'damaged'; }); s.env.sheets.Sheet1.rows.unshift(s.env.sheets.Sheet1.rows.pop());   // what was saved is damaged, and it is the first one the one off lock comes to
    s.prices(DEARER); s.install(later);
    const p = await phone(s, { edit: later });

    await p.open(a.key);
    await check('saved lines: held at that total, every line at its saved amount', () => all(is(p.inc(), inc), is(p.lines().map(x => r2(x[3])).join(), amounts(a))));
    const re = s.must('regeneratePdf', { ref: b.ref });
    await check('lines worded the old way, with a tip run the tool no longer adds: held', () => all(is(re.totals.incGst, oldInc), is(re.lines.length, old.lines.length), is(re.lines.filter(x => /Disposal Run/.test(x.category))[0].amount, 150)));
    await check('and no rates, grind levels or travel details print from the old wording', () => { const t = s.pdf(b.key); return all(hasnt(t, '@ $'), hasnt(t, '/m²'), hasnt(t, 'Light grind'), hasnt(t, 'free zone'), has(t, money(oldInc))); });
    await p.open(c.key); p.run("showTab('services')");
    await check('no lines kept: the total is held and line prices are left blank, not guessed', () => all(is(p.inc(), inc), is(p.lines().every(x => x[3] === null), true, 'blank'), has(p.quote(), money(inc)), hasnt(p.quote(), 'NaN'), hasnt(p.quote(), 'null'), has(p.bar(), 'total only')));
    await check('and it can still be invoiced at that total', () => is(s.request(c.ref, 'Deposit').total, inc));
    await p.open(d.key);
    await check('a stray export wrote another total on the row: the saved and invoiced total wins', () => is(p.inc(), inc));
    await p.open(e.key);
    await check('held by hand with line edits: stays exactly as it was put', () => all(is(p.inc(), eInc), is(p.amount('epoxy-0'), 4400), is(p.amount('travel'), 14.55)));
    await p.open(f.key);
    await check('the inc GST total it was sent at is kept to the cent', () => is(p.inc(), 1357.91));

    const rows = JSON.stringify(s.env.sheets), files = Object.keys(s.env.files).length;
    let r; await check('the dry run lists them and writes nothing', () => { s.env.logs.length = 0; r = s.run('PXA_checkAccepted()'); return all(is(JSON.stringify(s.env.sheets), rows), is(Object.keys(s.env.files).length, files), is(r.count, 7), has(s.env.logs.join('\n'), 'WOULD LOCK ' + a.ref), has(s.env.logs.join('\n'), 'Nothing was written')); });
    await check('a quote in the oldest format does not trip it up', () => all(is(s.post({ action: 'ledger', quoteKey: 'PXT-1700000000001' }).invoices.length, 1), hasnt(s.env.logs.join(), 'PXT-2026-901')));
    await check('an accepted quote with no total to hold is pointed out, not guessed', () => has(s.env.logs.join('\n'), 'NOT LOCKED ' + z.ref));
    await check('it points out a job invoiced at a different total', () => has(r.jobs.filter(x => x.ref === g.ref)[0].note, money(inc + 500)));
    await check('it shows today\'s price beside each one', () => isnt(r.jobs.filter(x => x.ref === a.ref)[0].today, inc));
    await check('the one off lock puts the price on each of them, and puts a wrong row total right', () => { s.run('PXA_lockAccepted()'); return all(is(s.state(a.key).acceptedPrice.inc, inc), is(s.state(b.key).acceptedPrice.inc, oldInc), is(s.state(c.key).acceptedPrice.inc, inc), is(s.state(d.key).acceptedPrice.inc, inc), is(s.row(d.key)[10], inc), is(s.state(e.key).acceptedPrice.inc, eInc), is(s.state(f.key).acceptedPrice.inc, 1357.91)); });
    await check('one with damaged data is pointed out and left alone, and the rest still get done', () => all(has(s.env.logs.join('\n'), 'NOT LOCKED ' + bad.ref + ': something is wrong'), is(r.notLocked.map(x => x.ref).join(), [bad.ref, z.ref].join()), is(s.state(bad.key).epoxyZones, 'damaged'), is(!!s.state(bad.key).acceptedPrice, false)));
    await check('a quote nobody accepted is not touched by it', () => is(!!s.state(n.key).acceptedPrice, false));
    await check('running it again changes nothing', () => { const t = JSON.stringify(s.env.sheets); s.run('PXA_lockAccepted()'); return is(JSON.stringify(s.env.sheets), t); });
    await check('after that a phone gets the lock with the quote, even with no answer about invoices', async () => { s.edit(a.key, () => {}); const o = await phone(s, { edit: later }); const real = s.post; s.post = b2 => { if (b2.action === 'ledger') throw new Error('timeout'); return real(b2); }; await o.open(a.key); s.post = real; return is(o.inc(), inc); });
  });

  // =====================================================================================================
  section('7. Warranty words stay, and no document is a cent out');
  await part(async () => {
    const one = edits([['warrantyStdYears:5', 'warrantyStdYears:1']]);
    const s = shop(); s.install(one); const q = quote(s), inc = q.totals.incGst; s.row(q.key)[17] = 'Accepted';
    s.install();   // the standard warranty goes from 1 to 5 years
    const p = await phone(s); await p.open(q.key);
    const good = t => all(has(t, '1 year workmanship warranty'), hasnt(t, '5 year workmanship'), hasnt(t, 'warranty: 5 years'));
    await check('the quote said 1 year: the quote PDF from the tool still does', () => good(p.quote()));
    const dep = await p.invoice('deposit');
    await check('so does the invoice, and the contract on the back of it', () => good(dep.doc));
    await check('so does the PDF made on the sheet', () => { s.must('regeneratePdf', { ref: q.ref }); return good(s.pdf(q.key)); });
    await check('so does an invoice made on the sheet', () => good(s.request(q.ref, 'Final').doc));
    await check('a new quote gets today\'s 5 years', () => { const x = quote(s); return has(s.pdf(x.key), '5 year workmanship warranty'); });

    const w = quote(s); tick(s, w.key, '1 year workmanship warranty');
    await p.open(w.key);
    await check('ticked accepted with 1 year: that is what prints, whatever the lines say now', () => good(p.quote()));
    // sealer only: quoted with a warranty, before the rule that sealers carry none
    const t = s.must('createQuote', { client: SAM, allowDuplicate: true, areas: [{ type: 'tinted', name: 'Pool surround', area: 44 }] }); tick(s, t.key, '1 year workmanship warranty');
    await p.open(t.key); const ti = await p.invoice('deposit');
    await check('quoted with 1 year on a sealer job, before sealers had none: the invoice still gives it', () => all(has(ti.doc, '1 year workmanship warranty'), hasnt(ti.doc, 'No workmanship warranty')));
    await check('words that were lost can be put right on the sheet, and stay', () => { const x = quote(s); s.row(x.key)[17] = 'Accepted'; s.must('updateQuote', { ref: x.ref, acceptedWarranty: '1 year workmanship warranty' }); return all(good(s.pdf(x.key)), is(s.must('regeneratePdf', { ref: x.ref }).locked.warranty, '1 year workmanship warranty')); });
    await check('and in the tool', async () => { const x = quote(s); s.row(x.key)[17] = 'Accepted'; await p.open(x.key); p.words = '1 year workmanship warranty'; p.run('editHeldWarranty()'); p.words = null; await p.save(); await p.open(x.key); return all(good(p.quote()), is(p.inc(), x.totals.incGst)); });

    // cents: ex GST amounts whose GST lands on half a cent used to print a cent under the saved total
    const c = await phone(s); c.run("S.client.first='Pat'; S.client.last='Placeholder'; S.client.location='External'; S.client.area='Driveway'; S.auto={days:false,travel:false,waste:false}; S.custom.items=[{desc:'Agreed works',price:100.05}]; calcAll();"); await c.save('new');
    const key = c.run('S.saveKey'), K = s.row(key)[10];
    await check('ex GST $100.05: the sheet, the screen, the quote and the invoice all say $110.06', async () => { const i = await c.invoice('full'); return all(is(K, 110.06), has(c.quote(), '$110.06'), hasnt(c.quote(), '$110.05'), has(words(c.run("document.getElementById('totalIncGst').textContent")), '$110.06'), has(i.doc, '$110.06'), hasnt(i.doc, '$110.05'), is(i.total, 110.06)); });
    await check('and the GST shown plus ex GST adds up to it', () => { const x = c.json('quoteMoney()'); return all(is(r2(x.totalEx) + x.gst, 110.06), has(c.quote(), '$10.01')); });
    c.run("delete S.acceptedPrice; if (typeof resetHold==='function') { resetHold(); forgetSaved(); } LEDGER={key:'',rows:[],loaded:false};");
    await check('4,000 more amounts: the quote always shows the total that is saved', () => { const bad = c.json("(function(){ var bad=[]; for (var i=0;i<4000;i++) { var ex=Math.round((37.05+i*3.35)*100)/100; S.custom.items[0].price=ex; var m=quoteMoney(), saved=quoteSnapshot().incGst; if (fmt(m.incGst)!=='$'+saved.toFixed(2).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')) bad.push(ex); } return bad; })()"); return is(bad.length, 0, bad.length + ' a cent out, first ' + bad[0]); });
  });

  // =====================================================================================================
  section('8. Old copies and other phones cannot undo it');
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst, stale = await phone(s); await stale.open(q.key);   // open here before it is accepted
    const p = await phone(s); await p.open(q.key); p.run('setAccepted(true)'); await p.save(); s.prices(DEARER);
    stale.prices(DEARER); const wrong = stale.inc(); stale.run("S.client.phone='0400 000 005'; calcAll();"); stale.said = []; await stale.save();
    await check('a phone that had it open before it was accepted: its Update keeps the accepted price', () => all(isnt(wrong, inc), is(s.row(q.key)[10], inc), is(r2(s.row(q.key)[3] * 1.1), inc)));
    await check('takes the new phone number, and tells whoever pressed it', () => all(is(s.state(q.key).client.phone, '0400 000 005'), has(stale.said.join(), 'accepted'), is(stale.inc(), inc)));
    // an old copy of the tool that knows nothing about any of this
    const st = JSON.parse(JSON.stringify(s.state(q.key))); delete st.acceptedPrice; st.epoxyZones[0].area = 77;
    const r = s.post({ action: 'saveQuote', key: q.key, name: 'Sam Sample', address: '1 Example St', total: 9999, date: '25/12/2026 9:00 am', ref: q.ref, location: 'Internal', payload: JSON.stringify({ state: st, measureShapes: [] }) });
    await check('an old copy of the tool: the same', () => all(is(r.status, 'ok'), is(r2(s.row(q.key)[3] * 1.1), inc), is(s.state(q.key).epoxyZones[0].area, 51.5), is(!!(r.kept && r.kept.inc), true)));
    s.post({ action: 'quoteMeta', key: q.key, ref: q.ref, entity: 'Company', location: 'Internal', snapshot: { exGst: 8181.82, incGst: 9000, lines: [] } });
    await check('its totals do not get onto the row either', () => is(s.row(q.key)[10], inc));
    const pdf = (total, kind) => s.post({ action: 'savePdf', kind: kind || 'Invoice', key: q.key, ref: q.ref, invNo: 'INV-2026-650', invType: 'Deposit', client: 'Sam Sample', fileName: 'x.pdf', entity: 'Company', location: 'Internal', jobTotal: total, amountDue: 100, snapshot: { exGst: r2(total / 1.1), incGst: total, lines: [] }, base64: 'AA==' });
    await check('an invoice PDF at any other price is turned away', () => { const n = Object.keys(s.env.files).length, x = pdf(9000); return all(is(x.status, 'error'), has(x.message, money(inc)), is(Object.keys(s.env.files).length, n)); });
    await check('so is a quote PDF', () => is(pdf(9000, 'Quote').status, 'error'));
    await check('one at the accepted price goes through', () => is(pdf(inc).status, 'ok'));
    // the lock can never cost a save: if working it out fails, what was sent is still saved and the accepted price stays with it
    const real = s.ctx.PXA_guardSave_; s.ctx.PXA_guardSave_ = () => { throw new Error('no'); }; st.client.phone = '0400 000 006';
    const r2nd = s.post({ action: 'saveQuote', key: q.key, name: 'Sam Sample', total: 9999, ref: q.ref, location: 'Internal', payload: JSON.stringify({ state: st, measureShapes: [] }) }); s.ctx.PXA_guardSave_ = real;
    await check('a save is never lost because of the lock', () => all(is(r2nd.saved, true), is(s.state(q.key).client.phone, '0400 000 006'), is(s.state(q.key).acceptedPrice.inc, inc), is(s.must('regeneratePdf', { ref: q.ref }).totals.incGst, inc)));
    const g = s.must('getQuoteByRef', { ref: q.ref });
    await check('getQuoteByRef gives the locked price with today\'s beside it', () => all(is(g.locked.incGst, inc), isnt(g.todaysPrices.incGst, inc), is(g.totals.incGst, inc)));
    const l = s.post({ action: 'ledger', quoteKey: q.key });
    await check('the sheet tells every phone it is accepted, and why', () => all(is(l.accepted, true), has(l.why, 'Accepted')));
  });
  await part(async () => {
    const s = shop(), q = quote(s), inc = q.totals.incGst, first = await phone(s); await first.open(q.key); first.run('setAccepted(true)'); await first.save(); s.row(q.key)[17] = 'Accepted'; s.prices(DEARER);
    const p = await phone(s); await p.open(q.key);
    // Save New from an accepted job
    p.asked = []; await p.save('new'); const k2 = p.run('S.saveKey');
    await check('Save New from an accepted job asks, then makes a separate quote at today\'s prices, not accepted', () => all(is(k2 !== q.key, true, 'new key'), has(p.asked.join(), 'accepted'), isnt(s.row(k2)[10], inc), is(!!s.state(k2).accepted, false), is(!!s.state(k2).acceptedPrice, false)));
    await check('and leaves the accepted job as it was', () => all(is(s.row(q.key)[10], inc), is(s.state(q.key).acceptedPrice.inc, inc)));
    // switched off on purpose
    await p.open(q.key); p.asked = []; p.run('setAccepted(false)');
    await check('Job accepted switched off: it asks, then follows today\'s prices', () => all(is(p.asked.length > 0, true, 'asked'), isnt(p.inc(), inc)));
    await p.save(); const off = p.inc();
    await check('and stays off once it is saved', async () => { const o = await phone(s); await o.open(q.key); return all(is(s.row(q.key)[10], off), is(s.row(q.key)[17], 'Quoted'), is(o.inc(), off), is(o.run('priceHeld()'), false)); });
    // with a live invoice it cannot be
    await p.run('setAccepted(true)'); await p.save(); const at = p.inc(), no = s.bill(q.key, 'Deposit', at, 300); s.prices({ 'epoxy|Flake Internal': 140 }); p.prices({ 'epoxy|Flake Internal': 140 }); await p.open(q.key); p.run('setAccepted(false)');
    await check('switched off while an invoice is live: the price stays locked, and it says which invoice', () => all(is(p.inc(), at), has(p.note(), no)));
    // the only invoice is voided
    s.must('setVoid', { invNo: no, void: true }); s.edit(q.key, x => { x.accepted = null; }); await p.open(q.key);
    await check('its only invoice voided and nothing else says accepted: back to today\'s prices', () => isnt(p.inc(), at));
    const again = await p.invoice('deposit');
    await check('invoiced again after that: at the price that was agreed, not today\'s', () => is(again.total, at));
  });
  await part(async () => {
    // slow signal: Update pressed before the sheet has said whether the job is accepted
    const s = shop(), q = quote(s), inc = q.totals.incGst; s.bill(q.key, 'Deposit', inc, 500, { paid: true }); s.prices(DEARER);
    const p = await phone(s); s.slow = 40; await p.run("loadQuote('" + q.key + "')"); await p.save(); await wait(150); s.slow = 0; await p.settle();
    await check('Update pressed straight after opening waits for the answer, so today\'s price never lands', () => all(is(s.row(q.key)[10], inc), is(p.inc(), inc)));
    const r = quote(s, { more: { areas: [{ type: 'epoxy', name: 'Shed', area: 28, system: 'Flake Internal' }] } }); s.prices({}); // back to where it was sent
    s.row(r.key)[17] = 'Accepted'; s.prices(DEARER); const p3 = await phone(s); const sent = s.row(r.key)[10]; s.slow = 40; await p3.run("loadQuote('" + r.key + "')"); p3.run("LEDGER={key:'',rows:[],loaded:false}; __ledgerReady=null"); const quick = await p3.run("makeInvoice('deposit',0,'',true)").then(() => p3.json('({ total:docCtx.jobTotal })')); await wait(200); s.slow = 0; await p3.settle();
    await check('Make Invoice pressed straight after opening waits as well', () => is(quick.total, sent));
    s.offline = true; const o = await phone(s); s.offline = false; await o.open(q.key); o.prices(DEARER); s.offline = true; await o.run('loadLedger()'); await o.settle();
    await check('no signal later on: it stays locked', () => is(o.inc(), inc));
    s.offline = false;
  });

  await part(async () => {
    // a quote so full of drawings that the accepted price does not fit in its cell any more
    const s = shop(), fill = (key, size) => { const row = s.row(key), p = JSON.parse(row[6]); p.measureShapes = [{ name: 'Big plan', pts: '' }]; p.measureShapes[0].pts = 'x'.repeat(size - JSON.stringify(p).length); row[6] = JSON.stringify(p); };
    const a = quote(s), b = quote(s), inc = a.totals.incGst; fill(a.key, 49500); fill(b.key, 49500); s.prices(DEARER);
    const d = s.request(a.ref, 'Deposit');
    await check('an invoice is still made when the price cannot be written on the quote', () => all(is(d.total, inc), is(s.bills(a.key).length, 1), is(!!s.state(a.key).acceptedPrice, false)));
    s.prices({ 'epoxy|Flake Internal': 140 });
    await check('and the next invoice is at the same price, whatever the prices do', () => is(s.request(a.ref, 'Final').total, inc));
    const link = s.post({ action: 'signLink', key: b.key, ref: b.ref }).token;
    const signed = s.post({ action: 'signSubmit', token: link, signer: 'Sam Sample', signedAt: '02/12/2026 9:00 am', base64: 'AA==', accepted: { date: '02/12/2026' } });
    await check('signed from a link with no room for the price: the signature is kept, and the deposit is at the price that was sent', () => all(is(signed.status, 'ok'), is(s.state(b.key).accepted.signedBy, 'Sam Sample'), is(s.bills(b.key)[0][6], inc)));
    const p = await phone(s), was = JSON.stringify(s.row(a.key)); await p.open(a.key); s.asked = []; p.said = []; await p.save();
    await check('Update when it no longer fits says so, and the saved copy is not deleted or changed', () => all(has(p.said.join(), 'Not saved'), hasnt(s.asked.join(), 'delete'), is(JSON.stringify(s.row(a.key)), was), is(p.run('S.saveKey'), a.key)));
  });

  // =====================================================================================================
  section('9. Every service, at random: accepted ones stay and the rest follow');
  await part(async () => {
    // Three copies of the pricing: as it is, and with every rate in the code moved up or down, the way an across the board change is made.
    // Not only the rates in the Price Table: some, like the care plan refresh, are only in the code.
    const src = read('apps-script/PoxitPricing.gs'), at = 'const PRICE_DEFAULTS = ';
    const load = by => {
      const move = '(function move(o) { Object.keys(o).forEach(function(k) { if (/max|years|days|hours|tier|visits|months|limit|licensed|free|over|kitM2|flood/i.test(k)) return; if (typeof o[k] === "number") o[k] = Math.round(o[k] * ' + by + ' * 100) / 100; else if (o[k] && typeof o[k] === "object") move(o[k]); }); })(PRICE);\n';
      const ctx = vm.createContext({ Utilities: {} }); vm.runInContext(by === 1 ? src : src.replace(at, move + at), ctx); return vm.runInContext('PXP', ctx);
    };
    const P = load(1), UP = load(1.17), DOWN = load(0.83), copy = x => JSON.parse(JSON.stringify(x)), types = Object.keys(P.zoneLists);
    let seed = 20261225; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, some = p => rnd() < p, num = (a, b) => r2(a + rnd() * (b - a)), one = list => list[Math.floor(rnd() * list.length)];
    const zone = t => {
      const z = P.zoneDefaults(t); z.name = one(['Garage', 'Patio', 'Shop floor', '']);
      if ('area' in z) z.area = num(4, 140);
      if (t === 'comm') { z.floor = num(5, 90); z.wall = num(0, 40); z.joints = num(0, 20); }
      if (t === 'epoxy') { z.sys = one(['Flake Internal', 'Flake External', 'Quartz Internal', 'Metallic Internal', 'Solid Colour — Full System']); z.tier = one(['classic', 'gold', 'platinum', 'blackLabel']); z.addons.nonslip = some(0.3); }
      return z;
    };
    const job = i => {
      const st = P.freshState(), add = t => { const l = P.zoneLists[t]; (st[l] = st[l] || []).push(zone(t)); st.services[t] = true; };
      add(types[i % types.length]); while (some(0.4)) add(one(types));
      Object.assign(st.client, SAM, { suburb: one(['Palm Beach', 'Upper Coomera', 'Bundall', 'Kingscliff']), jobType: one(['Domestic', 'Commercial']), date: '01/12/2026', valid: '31/12/2026', ref: 'PXT-2026-900' });
      if (some(0.3)) st.cracks = [{ lm: num(1, 30), qty: 1 }];
      if (some(0.2)) st.joints = [{ name: '', lm: num(2, 30), routed: some(0.5) }];
      if (some(0.2)) st.softCuts = [{ name: '', lm: num(2, 40) }];
      if (some(0.2)) st.siliconeJoints = [{ name: '', lm: num(2, 40) }];
      if (some(0.2)) st.polyJoints = [{ name: '', lm: num(2, 40) }];
      if (some(0.15)) st.coreHoles = [{ name: '', size: 'Up to 75mm', qty: 2, pvc: true, silicone: false }];
      if (some(0.15)) st.ramps = [{ name: '', rise: 40, width: 2, ratio: 12, material: one(['epoxysand', 'rapidset']) }];
      if (some(0.15)) st.cancerPatches = [{ name: '', lengthMm: 600, widthMm: 400, qty: 2 }];
      if (some(0.2)) st.spalling = { small: 5, med: 2, large: 1, area: 0 };
      if (some(0.15)) { st.spallingCem = { small: 4, med: 1, large: 0 }; st.spallingOpt = { alternatives: true, include: one(['epoxy', 'cem']) }; }
      if (some(0.15)) st.demo.vinyl = num(5, 60);
      if (some(0.15)) st.skim.area = num(5, 60);
      if (some(0.1)) st.lmLines = [{ type: 'safety', name: '', qty: 30 }];
      if (some(0.1)) st.fitout = { trades: true, on: true, hours: 2 };
      if (some(0.3)) st.custom.items = [{ desc: 'Extra bits', note: '', qty: 1, unit: '', rate: null, price: num(20, 900) }];
      if (some(0.3)) { st.custom.adjustType = one(['discount_pct', 'discount_flat', 'markup_pct']); st.custom.adjustAmount = num(1, 20); }
      if (some(0.4)) Object.assign(st.offers, { priority: some(0.5), bookNow: some(0.5), promo: some(0.3), bundle: some(0.3), afterHours: one(['none', 'evening', 'night']) });
      return st;
    };
    const seen = {}, N = types.length * 24; let stay = '', bills = '', follow = '', done = 0;
    for (let i = 0; i < N; i++) {
      const t = types[i % types.length], was = P.run({ state: job(i), prices: {}, saveKey: 'K', withHtml: false });
      if (!(was.totals.incGst > 0)) continue;
      seen[t] = (seen[t] || 0) + 1; done++;
      const hold = { on: '01/12/2026', by: 'status', why: 'Marked Accepted', total: { ex: was.totals.exGst, inc: was.totals.incGst }, snapshot: copy(was.snapshot) };
      const all$ = x => x.totals.incGst + ' ' + x.totals.exGst + ' ' + x.snapshot.lines.map(l => l.amount).join(' ');
      const up = UP.run({ state: copy(was.state), prices: {}, saveKey: 'K', accepted: true, hold: hold, withHtml: false }), down = DOWN.run({ state: copy(up.state), prices: {}, saveKey: 'K', accepted: true, withHtml: false });
      if (!stay && (all$(up) !== all$(was) || all$(down) !== all$(was))) stay = t + ' job ' + i + ': ' + all$(was) + ' became ' + all$(up) + ' then ' + all$(down);
      const inv = DOWN.invoice({ state: copy(up.state), prices: {}, saveKey: 'K', accepted: true, stage: 'final', invNo: 'INV-2026-902', date: '2026-12-10T00:00:00Z', completion: '20/12/2026', ledger: [{ invNo: 'INV-2026-901', type: 'Deposit', date: '02/12/2026', amount: 10, paid: true }] });
      if (!bills && (Math.abs(inv.totalInc - was.totals.incGst) > 0.005 || Math.abs(inv.balanceBefore - r2(was.totals.incGst - 10)) > 0.005)) bills = t + ' job ' + i + ': invoiced at ' + inv.totalInc + ' with ' + inv.balanceBefore + ' to pay, wanted ' + was.totals.incGst;
      const open = copy(up.state); delete open.acceptedPrice;
      const free = UP.run({ state: copy(up.state), prices: {}, saveKey: 'K', accepted: false, withHtml: false }), now = UP.run({ state: open, prices: {}, saveKey: 'K', withHtml: false });
      if (!follow && (all$(free) !== all$(now) || Math.abs(free.totals.incGst - was.totals.incGst) < 0.005)) follow = t + ' job ' + i + ': ' + all$(free) + ', today is ' + all$(now) + ', it was ' + all$(was);
    }
    await check(done + ' made up jobs over all ' + types.length + ' services, every rate moved up and then down: accepted ones keep every line and total', () => stay || all(is(done > N * 0.9, true, 'priced ' + done), is(types.filter(t => !seen[t]).join(), '', 'services never tried')));
    await check('the final invoice on each of them is the accepted total less what was paid', () => bills || true);
    await check('the same jobs not accepted: every one of them follows the new prices', () => follow || true);
  });

  console.log('\n' + Object.keys(tally).map(t => (tally[t][1] ? tally[t][1] + ' FAILED of ' + (tally[t][0] + tally[t][1]) : tally[t][0] + ' passed') + '  ' + t).join('\n'));
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL the test itself stopped: ' + (e && e.stack || e)); console.log('\n' + passes + ' passed, ' + (fails + 1) + ' failed'); process.exit(1); });
