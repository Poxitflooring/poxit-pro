// Poxit Xero link tests (apps-script/PoxitXero.gs). Synthetic clients only (no real client data in this public repo).
// Run:  TZ=Australia/Brisbane node tests/xero-test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
let passes = 0, fails = 0;
function ok(c, m) { console.log((c ? 'PASS ' : 'FAIL ') + m); if (c) passes++; else { fails++; process.exitCode = 1; } }

const HEAD = ['Invoice No', 'Quote Ref', 'Quote Key', 'Client', 'Type', 'Invoice Date', 'Job Total (inc GST)', 'Amount Due (inc GST)', 'GST In Amount Due', 'Paid', 'Paid Date', 'Source', 'Entity', 'File ID', 'Link', 'Progress No', 'Paid On Time', 'Early Payment Discount', 'Void'];
function inv(no, ref, key, client, type, date, job, due, paid) { return [no, ref, key, client, type, date, job, due, Math.round(due / 11 * 100) / 100, paid ? 'TRUE' : 'FALSE', '', 'Quote tool']; }
function quote(key, inc, entity, email) { return [key, 'x', 'y', inc / 1.1, '1/12/2026', 'PXT-2026-300', JSON.stringify({ state: { client: { email: email || '' } } }), entity, 'Internal', inc / 1.1, inc]; }

function baseInvoices() {
  return [HEAD.slice(),
    inv('INV-2026-101', 'PXT-2026-301', 'K1', 'Alex  Tester', 'Deposit', '1/12/2026', 5000, 500, true),
    inv('INV-2026-102', 'PXT-2026-301', 'K1', 'Alex Tester', 'Final', '10/12/2026', 5000, 4500, false),
    ['INV-2026-103', 'VOID PXT-2026-302', 'VOID', 'Sam Sample (void)', 'Void', '2/12/2026', 900, 900, 81.82, 'FALSE', '', 'Quote tool'],
    inv('INV-2026-104', 'PXT-2026-012', 'K2', 'Old Client', 'Final', '5/12/2026', 3000, 1500, false).concat(['Sole Trader']),
    inv('INV-2026-112', 'PXT-2026-013', 'K7', 'Older Client', 'Final', '6/12/2026', 900, 900, false),
    inv('INV-2026-105', 'PXT-2026-303', 'K3', 'Early Bird', 'Final', '1/9/2026', 800, 800, true),
    inv('INV-2026-106', 'PXT-2026-304', 'K3', 'Twin One', 'Final', '19/11/2026', 110, 110, true),
    inv('INV-2026-106', 'PXT-2026-305', 'K3', 'Twin Two', 'Deposit', '20/11/2026', 6000, 3000, true),
    inv('INV-2026-107', 'PXT-2026-306', 'K4', 'Fin Double', 'Final', '18/12/2026', 1700, 1700, false),
    inv('INV-2026-108', 'PXT-2026-306', 'K4', 'Fin Double', 'Final', '20/12/2026', 1600, 1600, false),
    inv('INV-2026-109', 'PXT-2026-307', 'K5', 'Price Drift', 'Final', '22/12/2026', 5682, 5182, false),
    inv('INV-2026-110', 'PXT-2026-002', 'KX', 'Manual Row', 'Deposit', '8/10/2026', 6500, 3250, true),
    inv('INV-2026-111', 'PXT-2026-308', 'K6', 'Paid Up', 'Full Payment', '19/11/2026', 110, 110, true),
    inv('INV-2026-113', 'PXT-2026-308', 'K6', 'Void By Tick', 'Final', '7/12/2026', 500, 500, false).concat(['', '', '', '', '', '', true])
  ];
}
function baseQuotes() {
  return [['key', 'name', 'address', 'total', 'date', 'ref', 'payload', 'entity', 'location', 'ex', 'inc'],
    quote('K1', 5000, 'Company', 'alex@example.com'), quote('K2', 3000, ''), quote('K7', 900, 'Sole Trader'), quote('K3', 800, 'Company'),
    quote('K4', 1600, 'Company'), quote('K5', 5000, 'Company'), quote('K6', 110, 'Company')];
}

function makeWorld(opts) {
  opts = opts || {};
  const props = Object.assign({}, opts.props || {});
  const sheets = {};
  function Sheet(name, rows) { this.name = name; this.rows = rows || []; }
  Sheet.prototype.getDataRange = function () { const r = this.rows; const w = Math.max.apply(null, r.map(x => x.length).concat([0])); return { getValues: () => r.map(x => { const y = x.slice(); while (y.length < w) y.push(''); return y; }) }; };
  Sheet.prototype.appendRow = function (r) { this.rows.push(r); };
  Sheet.prototype.getRange = function (row, col) {
    const rows = this.rows;
    return { setValue: v => { while (rows.length < row) rows.push([]); while (rows[row - 1].length < col) rows[row - 1].push(''); rows[row - 1][col - 1] = v; }, getValue: () => (rows[row - 1] || [])[col - 1] };
  };
  Object.keys(opts.sheets || {}).forEach(n => { sheets[n] = new Sheet(n, opts.sheets[n]); });
  const ss = { getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = new Sheet(n, [])) };
  const xero = { invoices: Object.assign({}, opts.xeroInvoices || {}), calls: [], seq: 0, rejectNumbers: opts.rejectNumbers || [], orgs: opts.orgs || [{ tenantId: 'tenant-1', tenantName: 'TEST PTY LTD', tenantType: 'ORGANISATION' }], refreshes: 0 };
  const resp = (code, body) => ({ getResponseCode: () => code, getContentText: () => (typeof body === 'string' ? body : JSON.stringify(body)) });
  const triggers = [];
  const globals = {
    console, JSON, Math, Date, String, Number, Object, Array, RegExp, Error, isFinite, isNaN, encodeURIComponent, decodeURIComponent,
    Logger: { log: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; } }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    HtmlService: { createHtmlOutput: s => ({ content: s }) },
    Utilities: {
      formatDate: (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d),
      base64Encode: s => Buffer.from(String(s)).toString('base64')
    },
    ScriptApp: {
      getScriptId: () => 'SCRIPT123',
      newStateToken: () => { const b = { withMethod: () => b, withTimeout: () => b, createToken: () => 'STATE' }; return b; },
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: t => { triggers.splice(triggers.indexOf(t), 1); },
      newTrigger: fn => { const b = { timeBased: () => b, everyHours: h => { b.hours = h; return b; }, create: () => { triggers.push({ getHandlerFunction: () => fn, hours: b.hours }); } }; return b; }
    },
    UrlFetchApp: {
      fetch: (url, o) => {
        o = o || {};
        const method = String(o.method || 'get').toLowerCase();
        xero.calls.push({ method, url, payload: o.payload, headers: o.headers || {} });
        if (url.indexOf('identity.xero.com/connect/token') > -1) {
          if (o.payload.grant_type === 'refresh_token') xero.refreshes++;
          if (opts.tokenFails) return resp(400, { error: 'invalid_grant' });
          return resp(200, { access_token: 'AT' + (++xero.seq), refresh_token: 'RT' + xero.seq, expires_in: 1800 });
        }
        if (url.indexOf('/connections') > -1) return resp(200, xero.orgs);
        if (url.indexOf('/Organisation') > -1) return resp(200, { Organisations: [{ Name: 'TEST PTY LTD', BaseCurrency: 'AUD' }] });
        if (url.indexOf('/Accounts') > -1) return resp(200, { Accounts: [{ Code: '200', Name: 'Sales', Type: 'REVENUE', TaxType: 'OUTPUT' }] });
        if (url.indexOf('/Invoices') > -1 && method === 'get') {
          const nums = decodeURIComponent((url.match(/InvoiceNumbers=([^&]+)/) || [])[1] || '').split(',');
          return resp(200, { Invoices: nums.filter(n => xero.invoices[n]).map(n => xero.invoices[n]) });
        }
        if (url.indexOf('/Invoices') > -1 && method === 'post') {
          const p = JSON.parse(o.payload).Invoices[0];
          if (xero.rejectNumbers.indexOf(p.InvoiceNumber) > -1) return resp(400, { Invoices: [{ StatusAttributeString: 'ERROR', ValidationErrors: [{ Message: 'Account code is not valid.' }] }] });
          const made = { Type: 'ACCREC', InvoiceID: 'XID-' + p.InvoiceNumber, InvoiceNumber: p.InvoiceNumber, Total: p.LineItems[0].UnitAmount, Status: 'AUTHORISED', StatusAttributeString: 'OK', sent: p };
          xero.invoices[p.InvoiceNumber] = made;
          return resp(200, { Invoices: [made] });
        }
        return resp(404, { Message: 'not found' });
      }
    }
  };
  const ctx = vm.createContext(globals);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script', 'PoxitXero.gs'), 'utf8'), ctx, { filename: 'PoxitXero.gs' });
  return { run: code => vm.runInContext(code, ctx), props, sheets, xero, triggers };
}
const TOKENS = exp => JSON.stringify({ access_token: 'AT0', refresh_token: 'RT0', expires_at: Date.now() + (exp === undefined ? 1500000 : exp), tenant_id: 'tenant-1', tenant_name: 'TEST PTY LTD' });
const posts = w => w.xero.calls.filter(c => c.method === 'post' && c.url.indexOf('/Invoices') > -1);
const logged = (w, what) => (w.sheets['Xero Sync'] ? w.sheets['Xero Sync'].rows : []).filter(r => r[1] === what);

/* ------------------------------------------------------------------ the plan */
{
  const w = makeWorld({ sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  const plan = JSON.parse(w.run("JSON.stringify(PXX_plan_({ invoices: PXX_rows_(SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Invoices').getDataRange().getValues()), quotes: PXX_quotes_(SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1').getDataRange().getValues()), xero: {}, today: '2026-12-23' }))"));
  const nos = a => a.map(x => x.no).join(',');
  ok(nos(plan.push) === 'INV-2026-101,INV-2026-102,INV-2026-111', 'PLAN pushes the clean company invoices only (' + nos(plan.push) + ')');
  ok(nos(plan.skipped) === 'INV-2026-103,INV-2026-104,INV-2026-112,INV-2026-105,INV-2026-113', 'PLAN skips the voids (by type or by the Void tick), the sole trader invoice (by its own Entity, else its quote) and the one dated before the start');
  ok(plan.skipped[1].why.indexOf('sole trader') > -1 && plan.skipped[2].why.indexOf('sole trader') > -1 && plan.skipped[3].why.indexOf('2026-09-28') > -1, 'PLAN says why each one was skipped');
  const why = n => (plan.blocked.filter(b => b.no === n)[0] || {}).why || '';
  ok(plan.blocked.filter(b => b.no === 'INV-2026-106').length === 2 && why('INV-2026-106').indexOf('2 rows') > -1, 'PLAN holds both rows of a number used twice');
  ok(why('INV-2026-107').indexOf('2 unpaid final') > -1 && why('INV-2026-108').indexOf('2 unpaid final') > -1, 'PLAN holds two open finals on one quote');
  ok(why('INV-2026-109').indexOf('$5682.00') > -1 && why('INV-2026-109').indexOf('$5000.00') > -1, 'PLAN holds a job total that does not match the saved quote');
  ok(why('INV-2026-110').indexOf('Bilal') > -1, 'PLAN holds an invoice from the sole trader window when its quote is not in the sheet');
  const p = plan.push[1].payload;
  ok(p.Type === 'ACCREC' && p.InvoiceNumber === 'INV-2026-102' && p.Reference === 'PXT-2026-301' && p.Status === 'AUTHORISED' && p.SentToContact === true && p.CurrencyCode === 'AUD', 'PAYLOAD same number and quote ref, approved, marked as sent so Xero reminders apply');
  ok(p.Date === '2026-12-10' && p.DueDate === '2026-12-17', 'PAYLOAD invoice date kept, due 7 days later');
  ok(p.Contact.Name === 'Alex Tester' && p.Contact.EmailAddress === 'alex@example.com' && plan.push[0].payload.Contact.Name === 'Alex Tester', 'PAYLOAD contact name has single spaces and carries the quote email');
  ok(p.LineAmountTypes === 'Inclusive' && p.LineItems.length === 1 && p.LineItems[0].UnitAmount === 4500 && p.LineItems[0].AccountCode === '200' && p.LineItems[0].TaxType === 'OUTPUT', 'PAYLOAD one line, amount due inc GST, sales account, GST on income');
  ok(p.LineItems[0].Description === 'Final invoice, quote PXT-2026-301 (job total $5000.00 inc GST)' && plan.push[2].payload.LineItems[0].Description === 'Full Payment invoice, quote PXT-2026-308', 'PAYLOAD line wording');
  ok(w.run("PXX_iso_('7/12/2026')") === '2026-12-07' && w.run("PXX_iso_(new Date(Date.UTC(2026, 11, 6, 14, 0, 0)))") === '2026-12-07' && w.run("PXX_iso_('nope')") === '' && w.run("PXX_addDays_('2026-12-28', 7)") === '2027-01-04', 'DATES read both ways and roll into the new year');
  ok(w.run("PXX_xeroDate_('/Date(1797292800000+0000)/')") === '2026-12-15' && w.run("PXX_auDate_('2026-12-05')") === '5/12/2026', 'DATES Xero paid date reads back as a sheet date');
}

/* ------------------------------------------------------------------ not connected, or live off: nothing leaves the sheet */
{
  const w = makeWorld({ sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  const c = w.run('PXX_sync()');
  ok(w.xero.calls.length === 0 && c.toPush === 3 && c.pushed === 0 && c.connected === false, 'OFF not connected: no Xero calls at all');
  ok(logged(w, 'would push').length === 3 && logged(w, 'held').length === 6, 'OFF logs what it would push and what is held');
  ok(w.sheets.Invoices.rows[0].length === 19 && w.sheets.Invoices.rows[2].length === 12 && w.run("PXX_quotes_([['K9','n','a',100,'d','r','{}','Company','',100,110]]).K9.inc") === 110, 'OFF the invoice list is not touched; the quote sheet is read from its first row');
  const w2 = makeWorld({ props: { XERO_TOKENS: TOKENS() }, sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  w2.run('PXX_sync()');
  ok(posts(w2).length === 0 && w2.sheets.Invoices.rows[0].length === 19, 'OFF connected but XERO_LIVE off: reads only, writes nothing');
  const w3 = makeWorld({ props: { XERO_TOKENS: TOKENS(), XERO_LIVE: 'on' }, sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  w3.run('PXX_dryRun()');
  ok(posts(w3).length === 0 && w3.sheets.Invoices.rows[0].length === 19 && logged(w3, 'DRY would push').length === 3, 'DRY RUN never writes, even with live on');
}

/* ------------------------------------------------------------------ live */
{
  const w = makeWorld({ props: { XERO_TOKENS: TOKENS(), XERO_LIVE: 'on' }, sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  const c = w.run('PXX_sync()');
  const inv = w.sheets.Invoices.rows;
  ok(posts(w).length === 3 && c.pushed === 3 && c.failed === 0, 'LIVE pushes the three clean invoices');
  ok(inv[0].slice(19).join('|') === 'Xero ID|Xero status|Xero checked', 'LIVE adds its three columns after the last header (after Void)');
  ok(inv[2][19] === 'XID-INV-2026-102' && inv[2][20] === 'In Xero' && inv[11][20].indexOf('Held: job total') === 0 && !inv[3][20], 'LIVE writes the Xero ID back, marks held rows, leaves void rows alone');
  ok(posts(w)[0].headers['Xero-tenant-id'] === 'tenant-1' && posts(w)[0].headers.Authorization === 'Bearer AT0', 'LIVE calls carry the token and the organisation');
  const c2 = w.run('PXX_sync()');
  ok(posts(w).length === 3 && c2.pushed === 0 && c2.alreadyInXero === 3, 'LIVE a second run pushes nothing twice');
  w.xero.invoices['INV-2026-102'].Status = 'PAID';
  w.xero.invoices['INV-2026-102'].FullyPaidOnDate = '/Date(1797292800000+0000)/';
  const c3 = w.run('PXX_sync()');
  ok(c3.paid === 1 && inv[2][9] === true && inv[2][10] === '15/12/2026' && inv[2][20] === 'Paid in Xero', 'PAID an invoice paid in Xero is ticked Paid with its date');
  const c4 = w.run('PXX_sync()');
  ok(c4.paid === 0 && inv[1][9] === 'TRUE', 'PAID rows already ticked are left alone');
}
{
  const rows = baseInvoices();
  rows[0] = rows[0].concat(['', '', 'Xero ID', 'Xero status', 'Xero checked']);
  rows[11] = rows[11].concat(new Array(10).fill(''), ['force']);
  const w = makeWorld({ props: { XERO_TOKENS: TOKENS(-5000), XERO_LIVE: 'on' }, sheets: { Invoices: rows, Sheet1: baseQuotes() }, rejectNumbers: ['INV-2026-101'],
    xeroInvoices: { 'INV-2026-111': { Type: 'ACCREC', InvoiceID: 'OLD-111', InvoiceNumber: 'INV-2026-111', Total: 999, Status: 'AUTHORISED' } } });
  const c = w.run('PXX_sync()');
  const inv = w.sheets.Invoices.rows;
  ok(w.xero.refreshes === 1 && JSON.parse(w.props.XERO_TOKENS).refresh_token === 'RT1', 'TOKEN an expired token is refreshed and the new one saved');
  ok(inv[0].length === 24 && inv[2][21] === 'XID-INV-2026-102', 'COLUMNS existing Xero columns are found by their header, wherever they sit');
  ok(inv[11][21] === 'XID-INV-2026-109' && inv[11][22] === 'In Xero', 'FORCE a held row marked force is pushed');
  ok(c.failed === 1 && inv[1][22].indexOf('Error: Account code is not valid.') === 0 && c.pushed === 2, 'ERROR a rejected invoice is marked and the rest still go');
  ok((logged(w, 'held').filter(r => r[2] === 'INV-2026-111')[0] || [])[3].indexOf('already in Xero for $999.00') > -1, 'CLASH a number already in Xero for a different amount is held, never overwritten');
}
{
  const rows = [HEAD.slice()], quotes = [baseQuotes()[0]];
  for (let i = 1; i <= 12; i++) { rows.push(inv('INV-2026-2' + ('0' + i).slice(-2), 'PXT-2026-4' + ('0' + i).slice(-2), 'M' + i, 'Client ' + i, 'Final', '1/12/2026', 1000, 1000, false)); quotes.push(quote('M' + i, 1000, 'Company')); }
  const w = makeWorld({ props: { XERO_TOKENS: TOKENS(), XERO_LIVE: 'on' }, sheets: { Invoices: rows, Sheet1: quotes } });
  w.run('PXX_sync()');
  ok(posts(w).length === 10, 'CAP at most 10 invoices go in one run');
  w.run('PXX_sync()');
  ok(posts(w).length === 12, 'CAP the rest follow on the next run');
}

/* ------------------------------------------------------------------ connecting */
{
  const w = makeWorld({ props: { XERO_CLIENT_ID: 'cid', XERO_CLIENT_SECRET: 'sec' }, sheets: { Invoices: baseInvoices(), Sheet1: baseQuotes() } });
  const url = w.run('PXX_authUrl()');
  ok(url.indexOf('https://login.xero.com/identity/connect/authorize?response_type=code&client_id=cid') === 0 && url.indexOf(encodeURIComponent('https://script.google.com/macros/d/SCRIPT123/usercallback')) > -1, 'CONNECT the sign in link carries the client id and the callback address');
  ok(url.indexOf('accounting.invoices') > -1 && url.indexOf('accounting.transactions') < 0 && url.indexOf('offline_access') > -1, 'CONNECT asks for the granular invoice scope, not the retired broad one');
  const out = w.run("PXX_authCallback({ parameter: { code: 'abc' } }).content");
  const t = JSON.parse(w.props.XERO_TOKENS || '{}');
  ok(out.indexOf('Connected to TEST PTY LTD') > -1 && t.tenant_id === 'tenant-1' && t.refresh_token === 'RT1', 'CONNECT the callback saves the tokens and the organisation');
  ok(w.xero.calls[0].headers.Authorization === 'Basic ' + Buffer.from('cid:sec').toString('base64') && w.xero.calls[0].payload.redirect_uri.indexOf('/usercallback') > -1, 'CONNECT the code is swapped with the client id and secret');
  ok(w.run('PXX_check()').indexOf('Account 200: Sales, REVENUE, tax OUTPUT') > -1, 'CHECK reports the organisation and the sales account');
  ok(w.run('PXX_setup()').indexOf('every hour') > -1 && w.triggers.length === 1 && w.triggers[0].hours === 1 && (w.run('PXX_setup()'), w.triggers.length === 1), 'SETUP one hourly timer, never doubled');
  const w2 = makeWorld({ props: { XERO_CLIENT_ID: 'cid', XERO_CLIENT_SECRET: 'sec' }, orgs: [{ tenantId: 'a', tenantName: 'A', tenantType: 'ORGANISATION' }, { tenantId: 'b', tenantName: 'B', tenantType: 'ORGANISATION' }] });
  ok(w2.run("PXX_authCallback({ parameter: { code: 'abc' } }).content").indexOf('Expected one Xero organisation, found 2') > -1 && !w2.props.XERO_TOKENS, 'CONNECT two organisations on the link is refused');
  ok(w2.run("PXX_authCallback({ parameter: { error: 'access_denied' } }).content").indexOf('did not connect') > -1, 'CONNECT a declined sign in says so');
  let threw = '';
  try { makeWorld({}).run('PXX_authUrl()'); } catch (e) { threw = e.message; }
  ok(threw.indexOf('XERO_CLIENT_ID') > -1, 'CONNECT without the client id it stops and says what to add');
}

console.log(passes + ' passed, ' + fails + ' failed');
