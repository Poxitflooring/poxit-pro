/**
 * PoxitXero.gs  (Poxit CRM stage 3: the Xero link)
 *
 * Lives in the quote sheet's Apps Script next to PoxitInvoicing.gs. It reads the Invoices tab
 * (the list every invoice from the quote tool lands in) and:
 *   1. pushes each company invoice into Xero as the same invoice: same number (INV-2026-xxx),
 *      same date, same amount due inc GST, deposit and final kept as separate invoices;
 *   2. checks Xero once an hour for invoices that have been paid and ticks them Paid in the
 *      Invoices tab, which is what moves the CRM stage to Paid.
 *
 * It never emails anyone, never deletes or voids anything in Xero, and never stores bank details.
 * Xero's own overdue reminders (3, 7, 14, 21 days) do the chasing; they are switched on in Xero.
 *
 * SAFE BY DEFAULT: nothing is written to Xero unless Script Property XERO_LIVE = on.
 * With it off, PXX_sync and PXX_dryRun only log what they would do to the "Xero Sync" tab.
 *
 * What is held back, with the reason logged (never pushed until fixed):
 *   - void rows, and invoices whose Entity (on the row, else on the quote) is Sole Trader: they stay out of the company file
 *   - invoices dated before XERO_START (28 Sep 2026) or, when no entity is recorded,
 *     before 15 Oct 2026 when the tool still printed sole trader details (one for Bilal)
 *   - an invoice number that is on more than one live row
 *   - more than one unpaid invoice of the same type for the same quote
 *   - a job total that does not match the total saved on the quote
 *   - a number already in Xero for a different amount
 * Put "force" in the row's Xero status cell to push a held row anyway (number clashes excepted).
 *
 * Script Properties: XERO_CLIENT_ID and XERO_CLIENT_SECRET (typed in by Dom, never in the repo),
 * XERO_LIVE (off), XERO_START (2026-09-28), XERO_ACCOUNT (200), XERO_DUE_DAYS (7).
 * XERO_TOKENS is written by the script when Dom connects.
 *
 * Order: PXX_authUrl (open the link, approve), PXX_check, PXX_dryRun, then XERO_LIVE = on, PXX_setup.
 */

var PXX = {
  INVOICES: 'Invoices',
  QUOTES: 'Sheet1',
  LOG: 'Xero Sync',
  START: '2026-09-28',
  ENTITY_SWITCH: '2026-10-15',
  ACCOUNT: '200',
  TAX: 'OUTPUT',
  DUE_DAYS: 7,
  MAX_PUSH: 10,
  TZ: 'Australia/Brisbane',
  AUTH_URL: 'https://login.xero.com/identity/connect/authorize',
  TOKEN_URL: 'https://identity.xero.com/connect/token',
  CONNECTIONS_URL: 'https://api.xero.com/connections',
  API: 'https://api.xero.com/api.xro/2.0',
  // Granular scopes: Xero apps made after 2 March 2026 no longer accept accounting.transactions.
  SCOPES: 'offline_access accounting.invoices accounting.contacts accounting.settings.read',
  HEADERS: ['Xero ID', 'Xero status', 'Xero checked']
};

/* ------------------------------------------------------------------ entry points */

/** Step 1. Run, then open the link in the log, pick POXIT FLOORING PTY LTD and approve. */
function PXX_authUrl() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('XERO_CLIENT_ID');
  if (!id || !props.getProperty('XERO_CLIENT_SECRET')) throw new Error('Add XERO_CLIENT_ID and XERO_CLIENT_SECRET in Script Properties first.');
  var state = ScriptApp.newStateToken().withMethod('PXX_authCallback').withTimeout(900).createToken();
  var url = PXX.AUTH_URL + '?response_type=code&client_id=' + encodeURIComponent(id) +
    '&redirect_uri=' + encodeURIComponent(PXX_redirect_()) + '&scope=' + encodeURIComponent(PXX.SCOPES) + '&state=' + encodeURIComponent(state);
  Logger.log('Redirect URI to paste into the Xero app: ' + PXX_redirect_());
  Logger.log('Open this link to connect Xero: ' + url);
  return url;
}

function PXX_redirect_() { return 'https://script.google.com/macros/d/' + ScriptApp.getScriptId() + '/usercallback'; }

/** Xero sends the browser back here after Dom approves. */
function PXX_authCallback(e) {
  var msg;
  try {
    var code = e && e.parameter && e.parameter.code;
    if (!code) throw new Error((e && e.parameter && e.parameter.error) || 'No code came back from Xero.');
    var tok = PXX_tokenCall_({ grant_type: 'authorization_code', code: code, redirect_uri: PXX_redirect_() });
    var conns = JSON.parse(UrlFetchApp.fetch(PXX.CONNECTIONS_URL, { headers: { Authorization: 'Bearer ' + tok.access_token, Accept: 'application/json' }, muteHttpExceptions: true }).getContentText() || '[]');
    var orgs = (conns || []).filter(function (c) { return c.tenantType === 'ORGANISATION'; });
    if (orgs.length !== 1) throw new Error('Expected one Xero organisation, found ' + orgs.length + '. Connect only POXIT FLOORING PTY LTD.');
    PXX_saveTokens_(tok, orgs[0].tenantId, orgs[0].tenantName);
    msg = 'Connected to ' + orgs[0].tenantName + '. You can close this tab.';
  } catch (err) {
    msg = 'Xero did not connect: ' + (err && err.message || err);
  }
  return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">' + String(msg).replace(/[<>&]/g, '') + '</p>');
}

/** Step 2. Confirms the connection and that the sales account is right. Writes nothing. */
function PXX_check() {
  var ctx = PXX_context_();
  var org = PXX_api_(ctx, 'get', '/Organisation').Organisations[0];
  var acc = (PXX_api_(ctx, 'get', '/Accounts?where=' + encodeURIComponent('Code=="' + ctx.account + '"')).Accounts || [])[0];
  var out = 'Xero: ' + org.Name + ' (' + org.BaseCurrency + '). Account ' + ctx.account + ': ' +
    (acc ? acc.Name + ', ' + acc.Type + ', tax ' + acc.TaxType : 'NOT FOUND, set XERO_ACCOUNT to your sales account code') + '. Live writes are ' + (ctx.live ? 'ON' : 'OFF') + '.';
  PXX_log_(ctx, 'check', '', out);
  return out;
}

/** Step 3. Logs exactly what would be pushed and what is held, without touching Xero or the list. */
function PXX_dryRun() { return PXX_go_(true); }

/** The hourly job: push new invoices (only when XERO_LIVE = on), then tick off what Xero shows as paid. */
function PXX_sync() { return PXX_go_(false); }

/** Step 5. Run once: installs the hourly timer. */
function PXX_setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'PXX_sync') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('PXX_sync').timeBased().everyHours(1).create();
  return 'Xero check set for every hour. Live writes are ' + (PXX_context_().live ? 'ON' : 'OFF') + '.';
}

function PXX_disconnect() { PropertiesService.getScriptProperties().deleteProperty('XERO_TOKENS'); return 'Xero tokens removed.'; }

/* ------------------------------------------------------------------ the run */

function PXX_context_() {
  var props = PropertiesService.getScriptProperties();
  var n = Number(props.getProperty('XERO_DUE_DAYS'));
  return {
    props: props,
    ss: SpreadsheetApp.getActiveSpreadsheet(),
    live: String(props.getProperty('XERO_LIVE') || 'off').toLowerCase() === 'on',
    start: props.getProperty('XERO_START') || PXX.START,
    account: props.getProperty('XERO_ACCOUNT') || PXX.ACCOUNT,
    dueDays: n > 0 ? n : PXX.DUE_DAYS,
    connected: !!props.getProperty('XERO_TOKENS')
  };
}

function PXX_go_(dry) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Another job is running, try again in a minute.');
  try {
    var ctx = PXX_context_();
    ctx.dryRun = dry;
    var sheet = ctx.ss.getSheetByName(PXX.INVOICES);
    var values = sheet.getDataRange().getValues();
    var write = !dry && ctx.live && ctx.connected;
    var cols = PXX_cols_(sheet, values, !write);
    var invoices = PXX_rows_(values, cols);
    var quotes = PXX_quotes_(ctx.ss.getSheetByName(PXX.QUOTES).getDataRange().getValues());
    var live = invoices.filter(function (v) { return !v.isVoid && /^INV-\d{4}-\d{3,5}$/.test(v.no); });
    var xero = ctx.connected ? PXX_fetchXero_(ctx, live.map(function (v) { return v.no; })) : {};
    var today = Utilities.formatDate(new Date(), PXX.TZ, 'yyyy-MM-dd');
    var plan = PXX_plan_({ invoices: invoices, quotes: quotes, xero: xero, start: ctx.start, dueDays: ctx.dueDays, account: ctx.account, today: today });
    var pushed = 0, failed = 0;

    plan.push.slice(0, PXX.MAX_PUSH).forEach(function (p) {
      if (!write) { PXX_log_(ctx, 'would push', p.no, p.client + ' ' + p.type + ' $' + p.amount.toFixed(2) + ' dated ' + p.payload.Date + ' due ' + p.payload.DueDate); return; }
      try {
        var res = PXX_api_(ctx, 'post', '/Invoices?summarizeErrors=false', { Invoices: [p.payload] });
        var inv = (res.Invoices || [])[0] || {};
        if (inv.StatusAttributeString === 'ERROR' || !inv.InvoiceID) {
          throw new Error((inv.ValidationErrors || []).map(function (x) { return x.Message; }).join(' ') || 'Xero did not accept it.');
        }
        PXX_mark_(sheet, cols, p.row, inv.InvoiceID, 'In Xero');
        PXX_log_(ctx, 'pushed', p.no, p.client + ' $' + p.amount.toFixed(2));
        pushed++;
      } catch (err) {
        PXX_mark_(sheet, cols, p.row, '', 'Error: ' + String(err && err.message || err).slice(0, 180));
        PXX_log_(ctx, 'push failed', p.no, String(err && err.message || err));
        failed++;
      }
    });
    plan.known.forEach(function (k) { if (write && !k.hadId) PXX_mark_(sheet, cols, k.row, k.id, 'In Xero'); });
    plan.blocked.forEach(function (b) {
      PXX_log_(ctx, 'held', b.no, b.client + ': ' + b.why);
      if (write) PXX_mark_(sheet, cols, b.row, null, 'Held: ' + b.why);
    });

    var paid = PXX_paidUpdates_(invoices, xero);
    paid.forEach(function (u) {
      PXX_log_(ctx, write ? 'paid in Xero' : 'would tick paid', u.no, 'Paid ' + u.paidDate);
      if (write) {
        sheet.getRange(u.row, 10).setValue(true);
        sheet.getRange(u.row, 11).setValue(u.paidDate);
        PXX_mark_(sheet, cols, u.row, null, 'Paid in Xero');
      }
    });

    var counts = { toPush: plan.push.length, pushed: pushed, failed: failed, held: plan.blocked.length, skipped: plan.skipped.length,
      alreadyInXero: plan.known.length, paid: paid.length, live: ctx.live, connected: ctx.connected };
    PXX_log_(ctx, dry ? 'dry run' : 'run', '', JSON.stringify(counts));
    return counts;
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ the plan (pure, no Google or Xero calls) */

/** Invoices tab rows as objects. cols = { id, status } zero based column indexes, or -1 when the column is not there yet. */
function PXX_rows_(values, cols) {
  cols = cols || { id: -1, status: -1 };
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    var no = String(r[0] || '').trim();
    if (!no) continue;
    var type = String(r[4] || '').trim();
    out.push({
      row: i + 1, no: no, ref: String(r[1] || '').trim(), key: String(r[2] || '').trim(), client: PXX_name_(r[3]), type: type,
      date: PXX_iso_(r[5]), jobTotal: PXX_num_(r[6]), amount: PXX_num_(r[7]), gst: PXX_num_(r[8]),
      paid: r[9] === true || String(r[9]).toUpperCase() === 'TRUE', paidDate: PXX_iso_(r[10]), source: String(r[11] || ''),
      entity: String(r[12] || '').trim(),
      isVoid: /void/i.test(type) || /^void$/i.test(String(r[2] || '').trim()) || r[18] === true || String(r[18]).toUpperCase() === 'TRUE',
      xeroId: cols.id >= 0 ? String(r[cols.id] || '').trim() : '',
      xeroStatus: cols.status >= 0 ? String(r[cols.status] || '').trim() : ''
    });
  }
  return out;
}

/** Sheet1 quotes by key: { inc, entity, email, phone }. Sheet1 has no header row, so every row is read. */
function PXX_quotes_(values) {
  var out = {};
  for (var i = 0; i < values.length; i++) {
    var r = values[i], key = String(r[0] || '').trim();
    if (!key) continue;
    var c = {};
    try { var p = JSON.parse(String(r[6] || '{}')); c = (p && p.state && p.state.client) || {}; } catch (e) { c = {}; }
    var ex = PXX_num_(r[9]) || PXX_num_(r[3]);
    out[key] = { inc: PXX_num_(r[10]) || (ex ? Math.round(ex * 110) / 100 : 0), entity: String(r[7] || c.entity || '').trim(),
      email: String(c.email || '').trim(), phone: String(c.phone || '').trim() };
  }
  return out;
}

/**
 * input: { invoices, quotes, xero: { 'INV-2026-001': { id, total, status } }, start, dueDays, account, today }
 * returns { push: [{ row, no, client, type, amount, payload }], blocked: [{ row, no, client, why }], skipped: [...], known: [{ row, no, id, hadId }] }
 */
function PXX_plan_(input) {
  var start = input.start || PXX.START, dueDays = input.dueDays || PXX.DUE_DAYS, account = input.account || PXX.ACCOUNT;
  var quotes = input.quotes || {}, xero = input.xero || {};
  var live = (input.invoices || []).filter(function (v) { return !v.isVoid; });
  var byNo = {}, open = {};
  live.forEach(function (v) {
    byNo[v.no] = (byNo[v.no] || 0) + 1;
    if (!v.paid && v.key) { var k = v.key + '|' + PXX_kind_(v.type); open[k] = (open[k] || 0) + 1; }
  });
  var push = [], blocked = [], skipped = [], known = [];
  var hold = function (v, why) { blocked.push({ row: v.row, no: v.no, client: v.client, why: why }); };

  (input.invoices || []).forEach(function (v) {
    if (v.isVoid) { skipped.push({ no: v.no, why: 'void' }); return; }
    if (!/^INV-\d{4}-\d{3,5}$/.test(v.no)) { hold(v, 'invoice number is not in the INV-2026-001 form'); return; }
    if (byNo[v.no] > 1) { hold(v, 'number is on ' + byNo[v.no] + ' rows, each invoice needs its own number'); return; }
    if (!v.date) { hold(v, 'no invoice date'); return; }
    var q = quotes[v.key] || null;
    var entity = v.entity || (q && q.entity) || '';
    if (/sole/i.test(entity)) { skipped.push({ no: v.no, why: 'sole trader invoice, stays out of the company file' }); return; }
    if (v.date < start) { skipped.push({ no: v.no, why: 'dated before ' + start }); return; }
    var force = /^force$/i.test(v.xeroStatus);
    if (!(v.amount > 0)) { hold(v, 'amount due is not above zero'); return; }
    var x = xero[v.no];
    if (x) {
      if (Math.abs((x.total || 0) - v.amount) > 0.011) { hold(v, 'already in Xero for $' + Number(x.total || 0).toFixed(2) + ', the list says $' + v.amount.toFixed(2)); return; }
      known.push({ row: v.row, no: v.no, id: x.id, hadId: !!v.xeroId });
      return;
    }
    if (!force) {
      if (!entity && v.date < PXX.ENTITY_SWITCH) { hold(v, 'dated before 15 Oct 2026, when invoices still carried sole trader details: confirm with Bilal'); return; }
      var kind = PXX_kind_(v.type);
      if (!v.paid && v.key && open[v.key + '|' + kind] > 1) { hold(v, open[v.key + '|' + kind] + ' unpaid ' + kind + ' invoices are open for this quote, void the extras first'); return; }
      if (q && q.inc > 0 && v.jobTotal > 0 && Math.abs(q.inc - v.jobTotal) > 0.05) {
        hold(v, 'job total $' + v.jobTotal.toFixed(2) + ' does not match the saved quote total $' + q.inc.toFixed(2)); return;
      }
    }
    push.push({ row: v.row, no: v.no, client: v.client, type: v.type, amount: v.amount, payload: PXX_payload_(v, q, dueDays, account) });
  });
  return { push: push, blocked: blocked, skipped: skipped, known: known };
}

function PXX_kind_(type) {
  var t = String(type || '').toLowerCase();
  if (/deposit/.test(t)) return 'deposit';
  if (/progress/.test(t)) return 'progress';
  return 'final';
}

/** One line, amount inc GST, so Xero works out the same GST as the PDF (one eleventh, rounded to the cent). */
function PXX_payload_(v, q, dueDays, account) {
  var contact = { Name: v.client };
  if (q && q.email) contact.EmailAddress = q.email;
  var label = v.type + ' invoice' + (v.ref ? ', quote ' + v.ref : '') + (v.jobTotal > 0 && Math.abs(v.jobTotal - v.amount) > 0.011 ? ' (job total $' + v.jobTotal.toFixed(2) + ' inc GST)' : '');
  return {
    Type: 'ACCREC', Contact: contact, Date: v.date, DueDate: PXX_addDays_(v.date, dueDays), InvoiceNumber: v.no, Reference: v.ref,
    CurrencyCode: 'AUD', LineAmountTypes: 'Inclusive', Status: 'AUTHORISED', SentToContact: true,
    LineItems: [{ Description: label, Quantity: 1, UnitAmount: Math.round(v.amount * 100) / 100, AccountCode: String(account), TaxType: PXX.TAX }]
  };
}

/** Rows the list still shows unpaid that Xero shows as PAID. */
function PXX_paidUpdates_(invoices, xero) {
  var out = [];
  (invoices || []).forEach(function (v) {
    var x = (xero || {})[v.no];
    if (v.isVoid || v.paid || !x || x.status !== 'PAID') return;
    if (Math.abs((x.total || 0) - v.amount) > 0.011) return;
    out.push({ row: v.row, no: v.no, paidDate: PXX_auDate_(x.paidOn) });
  });
  return out;
}

/* ------------------------------------------------------------------ Xero calls */

function PXX_fetchXero_(ctx, numbers) {
  var out = {};
  for (var i = 0; i < numbers.length; i += 40) {
    var res = PXX_api_(ctx, 'get', '/Invoices?InvoiceNumbers=' + encodeURIComponent(numbers.slice(i, i + 40).join(',')) + '&summaryOnly=true');
    (res.Invoices || []).forEach(function (inv) {
      if (inv.Type !== 'ACCREC' || inv.Status === 'DELETED' || inv.Status === 'VOIDED') return;
      out[inv.InvoiceNumber] = { id: inv.InvoiceID, total: Number(inv.Total), status: inv.Status, paidOn: PXX_xeroDate_(inv.FullyPaidOnDate) };
    });
  }
  return out;
}

function PXX_api_(ctx, method, path, body) {
  var t = PXX_token_(ctx);
  var opt = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + t.access_token, 'Xero-tenant-id': t.tenant_id, Accept: 'application/json' } };
  if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  var res = UrlFetchApp.fetch(PXX.API + path, opt);
  var code = res.getResponseCode(), text = res.getContentText() || '';
  if (code === 429) throw new Error('Xero is rate limiting, it will try again next run.');
  var json;
  try { json = JSON.parse(text); } catch (e) { json = null; }
  if (code >= 400 && !(json && json.Invoices)) throw new Error('Xero ' + code + ': ' + String((json && (json.Message || json.Detail || json.Title)) || text).slice(0, 200));
  return json || {};
}

function PXX_token_(ctx) {
  var raw = ctx.props.getProperty('XERO_TOKENS');
  if (!raw) throw new Error('Xero is not connected yet. Run PXX_authUrl.');
  var t = JSON.parse(raw);
  if (t.expires_at - 120000 > Date.now()) return t;
  var fresh = PXX_tokenCall_({ grant_type: 'refresh_token', refresh_token: t.refresh_token });
  return PXX_saveTokens_(fresh, t.tenant_id, t.tenant_name);
}

function PXX_tokenCall_(form) {
  var props = PropertiesService.getScriptProperties();
  var basic = Utilities.base64Encode(props.getProperty('XERO_CLIENT_ID') + ':' + props.getProperty('XERO_CLIENT_SECRET'));
  var res = UrlFetchApp.fetch(PXX.TOKEN_URL, { method: 'post', payload: form, muteHttpExceptions: true, headers: { Authorization: 'Basic ' + basic } });
  var json = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 400 || !json.access_token) throw new Error('Xero sign in failed (' + (json.error || res.getResponseCode()) + '). Run PXX_authUrl to connect again.');
  return json;
}

function PXX_saveTokens_(tok, tenantId, tenantName) {
  var t = { access_token: tok.access_token, refresh_token: tok.refresh_token, expires_at: Date.now() + (Number(tok.expires_in) || 1800) * 1000, tenant_id: tenantId, tenant_name: tenantName };
  PropertiesService.getScriptProperties().setProperty('XERO_TOKENS', JSON.stringify(t));
  return t;
}

/* ------------------------------------------------------------------ sheet helpers */

/** Finds the three Xero columns by their header, adding them after the last header when missing (not on a dry run). */
function PXX_cols_(sheet, values, dry) {
  var head = (values[0] || []).map(function (h) { return String(h || '').trim(); });
  var find = function (name) { return head.indexOf(name); };
  var cols = { id: find(PXX.HEADERS[0]), status: find(PXX.HEADERS[1]), checked: find(PXX.HEADERS[2]) };
  if (dry) return cols;
  var next = head.length;
  ['id', 'status', 'checked'].forEach(function (k, i) {
    if (cols[k] >= 0) return;
    cols[k] = next++;
    sheet.getRange(1, cols[k] + 1).setValue(PXX.HEADERS[i]);
  });
  return cols;
}

function PXX_mark_(sheet, cols, row, id, status) {
  if (id !== null && id !== undefined && cols.id >= 0) sheet.getRange(row, cols.id + 1).setValue(id);
  if (cols.status >= 0) sheet.getRange(row, cols.status + 1).setValue(status);
  if (cols.checked >= 0) sheet.getRange(row, cols.checked + 1).setValue(new Date());
}

function PXX_log_(ctx, what, no, detail) {
  var sh = ctx.ss.getSheetByName(PXX.LOG) || ctx.ss.insertSheet(PXX.LOG);
  sh.appendRow([new Date(), (ctx.dryRun ? 'DRY ' : '') + what, no, String(detail).slice(0, 1000)]);
}

/* ------------------------------------------------------------------ small helpers */

function PXX_name_(v) { return String(v || '').replace(/\s+/g, ' ').trim(); }
function PXX_num_(v) { var n = Number(String(v === undefined || v === null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) ? n : 0; }

/** 'dd/mm/yyyy', a Date or 'yyyy-mm-dd' to 'yyyy-mm-dd' ('' when it is not a date). */
function PXX_iso_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v) ? '' : Utilities.formatDate(v, PXX.TZ, 'yyyy-MM-dd');
  var s = String(v).trim();
  var m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}

function PXX_addDays_(iso, n) {
  var p = iso.split('-');
  var d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n));
  return d.toISOString().slice(0, 10);
}

/** Xero sends dates as /Date(1518685950940+0000)/ or an ISO string. */
function PXX_xeroDate_(v) {
  if (!v) return '';
  var m = String(v).match(/\/Date\((\d+)/);
  if (m) return new Date(Number(m[1])).toISOString().slice(0, 10);
  return PXX_iso_(String(v).slice(0, 10));
}

function PXX_auDate_(iso) {
  var p = String(iso || '').split('-');
  return p.length === 3 ? Number(p[2]) + '/' + Number(p[1]) + '/' + p[0] : '';
}
