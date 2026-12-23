/**
 * PoxitCrmApi.gs  (Poxit CRM phone app backend)
 *
 * A STANDALONE Apps Script project (not the quote sheet's script, whose doGet and doPost
 * belong to the quote tool). It sits between the phone app and Notion so the Notion token
 * never leaves Google, and every call needs Dom's PIN.
 *
 * Script Properties:
 *   NOTION_TOKEN   the Poxit CRM integration secret (same one as the quote sheet sync)
 *   CRM_PIN        the app PIN, at least 6 characters
 *
 * Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 * The app sends POST text/plain JSON: { pin, action, ... }.
 *
 * Rules enforced here (not just in the app):
 *  - A job can't be set to Booked unless Contract signed and Deposit paid are both ticked.
 *  - Deposit paid and Final paid come from the Invoices tab via the sync; the app can't tick them.
 *  - Anyone named Rosemary is always Do not contact.
 *  - Nothing here sends a text or email. Outbox actions only change a row's Status.
 */

var CAPI = {
  CLIENTS: '428d7092f2e7819b928bf42eb99627d5',
  OUTBOX: '435d7092f2e781bc8fe0fa2b83f9e1e4',
  COSTS: '435d7092f2e78159b3cbc1bb1d17b229',   // Job Cost Lines
  PRICES: '435d7092f2e78166820df15465b5484b',  // Supplier Price List
  LEADS: '428d7092f2e78176aac3cccea2de557e',   // Leads and Outreach
  QUOTE_SHEET: '1-41Kv6dmOyzEYQe60wELvcYCy8_4lXyisGZ-1ol7p1M', // read only; Script Property QUOTE_SHEET_ID overrides
  CHARITY_RATE: 0.2,
  NOTION_VERSION: '2022-06-28',
  MAX_FAILS: 8,
  NEVER_CONTACT: ['rosemary']
};

// App field -> Notion property and type. 'ro' fields can be read but not written by the app.
var CAPI_FIELDS = {
  client:        ['Client', 'title'],
  stage:         ['Stage', 'status'],
  phone:         ['Phone', 'phone_number'],
  email:         ['Email', 'email'],
  address:       ['Job address', 'rich_text'],
  suburb:        ['Suburb', 'rich_text'],
  location:      ['Location', 'select'],
  leadSource:    ['Lead source', 'select'],
  referredBy:    ['Referred by', 'rich_text'],
  jobType:       ['Job type', 'multi_select'],
  areaM2:        ['Area m2', 'number'],
  quoteRef:      ['Quote ref', 'rich_text', 'ro'],
  quoteKey:      ['Quote key', 'rich_text', 'ro'],
  quotePdf:      ['Quote PDF', 'url', 'ro'],
  quoteSent:     ['Quote sent', 'date', 'ro'],
  totalEx:       ['Quote total ex GST', 'number', 'ro'],
  totalInc:      ['Quote total inc GST', 'number', 'ro'],
  services:      ['Services', 'rich_text', 'ro'],
  jobDate:       ['Job date', 'date'],
  nextFollowUp:  ['Next follow up', 'date'],
  lastContact:   ['Last contact', 'date'],
  contractSigned:['Contract signed', 'checkbox'],
  contractPdf:   ['Contract PDF', 'url'],
  depositPaid:   ['Deposit paid', 'checkbox', 'ro'],
  depositInvoice:['Deposit invoice', 'rich_text', 'ro'],
  finalPaid:     ['Final paid', 'checkbox', 'ro'],
  finalInvoice:  ['Final invoice', 'rich_text', 'ro'],
  finalAmount:   ['Final amount inc GST', 'number', 'ro'],
  photosFolder:  ['Photos folder', 'url'],
  review:        ['Review', 'select'],
  carePlan:      ['Care Plan', 'checkbox'],
  careCheckIn:   ['Care Plan check in', 'date'],
  firstContact:  ['First contact', 'date', 'ro'],
  doNotContact:  ['Do not contact', 'checkbox'],
  talkOften:     ['Talk often', 'checkbox'],
  lostReason:    ['Lost reason', 'select'],
  weather:       ['Weather', 'rich_text', 'ro'],
  daysOnSite:    ['Days on site', 'number'],
  feesEx:        ['Travel and disposal fees ex GST', 'number'],
  realCost:      ['Real cost ex GST', 'rollup', 'ro'],
  wonDate:       ['Won date', 'date', 'ro'],
  repeatClient:  ['Repeat client', 'checkbox'],
  notes:         ['Notes', 'rich_text']
};

// Job Cost Lines. No deletes from the app: set Qty to 0 instead.
var CAPI_COST_FIELDS = {
  line:     ['Line', 'title'],
  kind:     ['Kind', 'select'],
  qty:      ['Qty', 'number'],
  unit:     ['Unit cost ex GST', 'number'],
  area:     ['Area m2', 'number'],
  checked:  ['Checked', 'checkbox'],
  job:      ['Job', 'relation', 'ro']
};

var CAPI_PRICE_FIELDS = {
  item:     ['Item', 'title'],
  supplier: ['Supplier', 'select'],
  unit:     ['Unit', 'select'],
  packSize: ['Pack size', 'number'],
  packEx:   ['Pack price ex GST', 'number'],
  perUnit:  ['Price per unit', 'formula'],
  stdUse:   ['Standard use per m2', 'number'],
  category: ['Category', 'select']
};

// Leads and Outreach. The app logs what Dom did; it never messages anyone.
var CAPI_LEAD_FIELDS = {
  name:        ['Name', 'title'],
  status:      ['Status', 'select'],
  type:        ['Type', 'select'],
  campaign:    ['Campaign', 'select'],
  platform:    ['Platform', 'select'],
  phone:       ['Phone', 'phone_number'],
  handle:      ['Handle or email', 'rich_text'],
  website:     ['Website', 'url'],
  temperature: ['Temperature', 'select'],
  contacted:   ['Date contacted', 'date'],
  lastContact: ['Last contact', 'date'],
  nextFollowUp:['Next follow up', 'date'],
  followUps:   ['Follow ups sent', 'number'],
  message:     ['Message sent', 'rich_text'],
  sentBy:      ['Sent by', 'select'],
  notes:       ['Notes', 'rich_text'],
  doNotContact:['Do not contact', 'checkbox'],
  optOut:      ['Opt out date', 'date', 'ro'],
  converted:   ['Converted to client', 'relation', 'ro']
};

var CAPI_OUTBOX_FIELDS = {
  message:  ['Message', 'title'],
  text:     ['Text', 'rich_text'],
  status:   ['Status', 'status'],
  type:     ['Type', 'select'],
  sendTo:   ['Send to', 'phone_number'],
  channel:  ['Channel', 'select'],
  emailTo:  ['Email to', 'email'],
  sendOn:   ['Send on', 'date'],
  why:      ['Why flagged', 'rich_text'],
  photo:    ['Photo', 'url'],
  client:   ['Client', 'relation']
};

/* ------------------------------------------------------------------ web entry */

function doGet() {
  return CAPI_json_({ status: 'ok', app: 'Poxit CRM API' });
}

function doPost(e) {
  var out;
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = CAPI_handle_(body);
  } catch (err) {
    out = { status: 'error', message: String(err && err.message || err) };
  }
  return CAPI_json_(out);
}

function CAPI_handle_(body) {
  // The Mac sender has its own key and its own two actions (PoxitCrmSender.gs). It never uses the PIN.
  if (body && body.sender !== undefined) return CSND_handle_(body);
  var auth = CAPI_checkPin_(body.pin);
  if (auth) return auth;
  switch (body.action) {
    case 'ping': return { status: 'ok' };
    case 'list': return { status: 'ok', jobs: CAPI_listJobs_() };
    case 'get': return { status: 'ok', job: CAPI_toJob_(CAPI_notion_('get', '/pages/' + CAPI_id_(body.id))) };
    case 'update': return CAPI_update_(body);
    case 'create': return CAPI_create_(body);
    case 'outbox': return { status: 'ok', items: CAPI_listOutbox_() };
    case 'outboxSet': return CAPI_outboxSet_(body);
    case 'money': return CAPI_money_(body);
    case 'costs': return CAPI_costs_(body);
    case 'costSave': return CAPI_costSave_(body);
    case 'prices': return { status: 'ok', items: CAPI_queryAll_(CAPI.PRICES, {}).map(function (p) { return CAPI_rowOf_(p, CAPI_PRICE_FIELDS); }) };
    case 'leads': return { status: 'ok', leads: CAPI_queryAll_(CAPI.LEADS, { sorts: [{ timestamp: 'last_edited_time', direction: 'descending' }] }).map(CAPI_toLead_) };
    case 'leadSave': return CAPI_leadSave_(body);
    case 'leadConvert': return CAPI_leadConvert_(body);
    default: return { status: 'error', message: 'Unknown action' };
  }
}

/* ------------------------------------------------------------------ PIN */

function CAPI_checkPin_(pin) {
  var props = PropertiesService.getScriptProperties();
  var real = props.getProperty('CRM_PIN');
  if (!real || String(real).length < 6) return { status: 'error', code: 'setup', message: 'Set CRM_PIN (6 or more characters) in Script Properties.' };
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('capi_fails') || 0);
  if (fails >= CAPI.MAX_FAILS) return { status: 'error', code: 'locked', message: 'Too many wrong PINs. Try again in 15 minutes.' };
  if (String(pin || '') !== String(real)) {
    cache.put('capi_fails', String(fails + 1), 900);
    return { status: 'error', code: 'pin', message: 'Wrong PIN.' };
  }
  return null;
}

/* ------------------------------------------------------------------ jobs */

function CAPI_listJobs_() {
  return CAPI_queryAll_(CAPI.CLIENTS, { sorts: [{ timestamp: 'last_edited_time', direction: 'descending' }] })
    .map(CAPI_toJob_);
}

function CAPI_toJob_(page) {
  var j = { id: page.id, url: page.url, edited: page.last_edited_time };
  Object.keys(CAPI_FIELDS).forEach(function (k) {
    j[k] = CAPI_read_(page.properties[CAPI_FIELDS[k][0]], CAPI_FIELDS[k][1]);
  });
  j.bookingCleared = !!(j.contractSigned && j.depositPaid);
  return j;
}

function CAPI_update_(body) {
  var id = CAPI_id_(body.id);
  var changes = body.changes || {};
  var page = CAPI_notion_('get', '/pages/' + id);
  var cur = CAPI_toJob_(page);
  var props = CAPI_toProps_(changes, CAPI_FIELDS);

  var after = {};
  Object.keys(cur).forEach(function (k) { after[k] = cur[k]; });
  Object.keys(changes).forEach(function (k) { if (CAPI_FIELDS[k] && !CAPI_FIELDS[k][2]) after[k] = changes[k]; });

  if (changes.stage === 'Booked' && cur.stage !== 'Booked' && !(after.contractSigned && after.depositPaid)) {
    var missing = [];
    if (!after.contractSigned) missing.push('signed contract');
    if (!after.depositPaid) missing.push('deposit paid (tick it Paid in the quote tool)');
    return { status: 'error', code: 'booking', message: 'Not booked yet. Missing: ' + missing.join(' and ') + '.' };
  }
  if (CAPI_isNeverContact_(after.client)) props['Do not contact'] = { checkbox: true };
  var won = page.properties['Won date'];
  if (changes.stage === 'Booked' && cur.stage !== 'Booked' && !(won && won.date)) {
    props['Won date'] = { date: { start: CAPI_today_() } };
  }
  if (!Object.keys(props).length) return { status: 'ok', job: cur };
  var res = CAPI_notion_('patch', '/pages/' + id, { properties: props });
  return { status: 'ok', job: CAPI_toJob_(res) };
}

function CAPI_create_(body) {
  var f = body.fields || {};
  if (!f.client || !String(f.client).trim()) return { status: 'error', message: 'Name is needed.' };
  if (f.stage === 'Booked') return { status: 'error', code: 'booking', message: 'New jobs start as a Lead or Quoted. Book them once the contract and deposit are in.' };
  var props = CAPI_toProps_(f, CAPI_FIELDS);
  if (!props['Stage']) props['Stage'] = { status: { name: 'Lead' } };
  if (!props['Lead source']) props['Lead source'] = { select: { name: 'Other' } };
  props['First contact'] = { date: { start: CAPI_today_() } };
  if (CAPI_isNeverContact_(f.client)) props['Do not contact'] = { checkbox: true };
  var res = CAPI_notion_('post', '/pages', { parent: { database_id: CAPI.CLIENTS }, properties: props });
  return { status: 'ok', job: CAPI_toJob_(res) };
}

/* ------------------------------------------------------------------ outbox */

function CAPI_listOutbox_() {
  var rows = CAPI_queryAll_(CAPI.OUTBOX, {
    filter: { or: [
      { property: 'Status', status: { equals: 'Drafted' } },
      { property: 'Status', status: { equals: 'Approved' } }
    ] },
    sorts: [{ property: 'Send on', direction: 'ascending' }]
  });
  return rows.map(function (p) {
    var o = { id: p.id };
    Object.keys(CAPI_OUTBOX_FIELDS).forEach(function (k) {
      o[k] = CAPI_read_(p.properties[CAPI_OUTBOX_FIELDS[k][0]], CAPI_OUTBOX_FIELDS[k][1]);
    });
    return o;
  });
}

/** Approve, skip, or edit the text of an Outbox row. Never sends anything. */
function CAPI_outboxSet_(body) {
  var id = CAPI_id_(body.id);
  var props = {};
  if (body.text !== undefined) props['Text'] = CAPI_rt_(body.text);
  if (body.status) {
    if (['Approved', 'Skipped', 'Drafted'].indexOf(body.status) < 0) return { status: 'error', message: 'Only Approved, Skipped or Drafted.' };
    props['Status'] = { status: { name: body.status } };
  }
  if (body.status === 'Approved') {
    var page = CAPI_notion_('get', '/pages/' + id);
    var rel = (page.properties['Client'] && page.properties['Client'].relation) || [];
    for (var i = 0; i < rel.length; i++) {
      var c = CAPI_toJob_(CAPI_notion_('get', '/pages/' + rel[i].id));
      if (c.doNotContact || CAPI_isNeverContact_(c.client)) {
        return { status: 'error', message: c.client + ' is marked Do not contact. Not approved.' };
      }
    }
  }
  CAPI_notion_('patch', '/pages/' + id, { properties: props });
  return { status: 'ok' };
}


/* ------------------------------------------------------------------ money: quotes and invoices from the quote sheet (read only) */

/**
 * Quotes and invoices from the quote sheet, matched on each job's Quote keys. Read only: never writes to the sheet.
 * With an id: the full list for that job. Without: a short money summary for every job (for Today and the charity card).
 */
function CAPI_money_(body) {
  var data = CAPI_sheetData_();
  if (body.id) {
    var job = CAPI_toJob_(CAPI_notion_('get', '/pages/' + CAPI_id_(body.id)));
    var m = CAPI_moneyFor_(CAPI_keys_(job.quoteKey), data);
    m.status = 'ok';
    return m;
  }
  var map = {};
  CAPI_listJobs_().forEach(function (j) {
    var keys = CAPI_keys_(j.quoteKey);
    if (!keys.length) return;
    var m = CAPI_moneyFor_(keys, data);
    map[j.id] = { invoicedInc: m.invoicedInc, paidInc: m.paidInc, revenueEx: m.revenueEx, lastPaid: m.lastPaid };
  });
  return { status: 'ok', jobs: map };
}

function CAPI_keys_(s) { return String(s || '').split(/[,;\s]+/).filter(function (k) { return /^PXT-\d+$/.test(k); }); }

function CAPI_sheetData_() {
  var ss = CAPI_sheet_();
  var q = ss.getSheetByName('Sheet1'), inv = ss.getSheetByName('Invoices');
  var rows = inv ? inv.getDataRange().getValues() : [];
  var head = (rows.shift() || []).map(function (h) { return String(h).trim(); });
  return { quotes: q ? q.getDataRange().getValues() : [], invoices: rows, col: function (n) { return head.indexOf(n); } };
}

function CAPI_moneyFor_(keys, data) {
  var out = { quotes: [], invoices: [], revenueEx: null, invoicedInc: 0, paidInc: 0, lastPaid: null };
  if (!keys.length) return out;
  var byKey = {};
  data.quotes.forEach(function (r) {
    var k = String(r[0] || '').trim();
    if (keys.indexOf(k) < 0) return;
    var pdf = /^https?:\/\//.test(String(r[12] || '')) ? String(r[12]).trim() : '';
    var ex = CAPI_num_(r[9]) || CAPI_num_(r[3]);
    var inc = CAPI_num_(r[10]) || (ex ? Math.round(ex * 110) / 100 : 0);
    byKey[k] = { key: k, ref: String(r[5] || '').trim(), saved: CAPI_cell_(r[4]), ex: ex, inc: inc, pdf: pdf || (byKey[k] && byKey[k].pdf) || '' };
  });
  out.quotes = keys.map(function (k) { return byKey[k]; }).filter(Boolean);
  var c = data.col, liveInc = 0, paidInc = 0;
  data.invoices.forEach(function (r) {
    if (keys.indexOf(String(r[c('Quote Key')] || '').trim()) < 0) return;
    var type = String(r[c('Type')] || '');
    var paid = r[c('Paid')] === true || /^true$/i.test(String(r[c('Paid')]));
    var amt = CAPI_num_(r[c('Amount Due (inc GST)')]);
    var file = String(r[c('File ID')] || '').trim();
    var v = { no: String(r[c('Invoice No')] || ''), type: type, date: CAPI_cell_(r[c('Invoice Date')]), amountInc: amt,
      paid: paid, paidDate: CAPI_cell_(r[c('Paid Date')]), void: /void/i.test(type),
      link: /^[\w-]{20,}$/.test(file) ? 'https://drive.google.com/file/d/' + file + '/view' : '' };
    if (!v.void) {
      liveInc += amt;
      if (paid) { paidInc += amt; if (v.paidDate && (!out.lastPaid || v.paidDate > out.lastPaid)) out.lastPaid = v.paidDate; }
    }
    out.invoices.push(v);
  });
  out.invoicedInc = CAPI_round2_(liveInc);
  out.paidInc = CAPI_round2_(paidInc);
  // Invoice price ex GST, the base of the charity rule. Null until something is invoiced (the app then uses the quote, marked as an estimate).
  out.revenueEx = liveInc ? CAPI_round2_(liveInc / 1.1) : null;
  return out;
}

function CAPI_sheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('QUOTE_SHEET_ID') || CAPI.QUOTE_SHEET;
  return SpreadsheetApp.openById(id);
}
function CAPI_num_(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/[$,\s]/g, '')); return isNaN(n) ? 0 : n; }
function CAPI_cell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Australia/Brisbane', 'yyyy-MM-dd');
  var m = String(v || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return String(v || '').trim() || null;
}

/* ------------------------------------------------------------------ job costing */

function CAPI_costs_(body) {
  var id = CAPI_id_(body.id);
  var rows = CAPI_queryAll_(CAPI.COSTS, { filter: { property: 'Job', relation: { contains: id } } });
  return { status: 'ok', lines: rows.map(function (p) { var o = CAPI_rowOf_(p, CAPI_COST_FIELDS); o.cost = CAPI_round2_((o.qty || 0) * (o.unit || 0)); return o; }) };
}

/** Add a cost line to a job, or change one. A line Dom saves from the app is Checked unless he unticks it. */
function CAPI_costSave_(body) {
  var f = body.fields || {};
  if (f.qty !== undefined && f.qty !== null && f.qty !== '' && (isNaN(Number(f.qty)) || Number(f.qty) < 0)) return { status: 'error', message: 'Qty must be 0 or more.' };
  if (f.unit !== undefined && f.unit !== null && f.unit !== '' && (isNaN(Number(f.unit)) || Number(f.unit) < 0)) return { status: 'error', message: 'Unit cost must be 0 or more.' };
  if (f.kind && ['Product', 'Consumable', 'Labour', 'Extra'].indexOf(f.kind) < 0) return { status: 'error', message: 'Kind must be Product, Consumable, Labour or Extra.' };
  var props = CAPI_toProps_(f, CAPI_COST_FIELDS);
  var res;
  if (body.lineId) {
    res = CAPI_notion_('patch', '/pages/' + CAPI_id_(body.lineId), { properties: props });
  } else {
    if (!f.line || !String(f.line).trim()) return { status: 'error', message: 'Give the line a name.' };
    props['Job'] = { relation: [{ id: CAPI_id_(body.jobId) }] };
    if (!props['Kind']) props['Kind'] = { select: { name: 'Product' } };
    res = CAPI_notion_('post', '/pages', { parent: { database_id: CAPI.COSTS }, properties: props });
  }
  var o = CAPI_rowOf_(res, CAPI_COST_FIELDS);
  o.cost = CAPI_round2_((o.qty || 0) * (o.unit || 0));
  return { status: 'ok', line: o };
}

/* ------------------------------------------------------------------ leads and outreach */

function CAPI_toLead_(p) {
  var o = CAPI_rowOf_(p, CAPI_LEAD_FIELDS);
  if (CAPI_isNeverContact_(o.name)) o.doNotContact = true;
  return o;
}

function CAPI_leadSave_(body) {
  var f = body.fields || {};
  var props = CAPI_toProps_(f, CAPI_LEAD_FIELDS);
  if (f.status === 'Opted out' || f.doNotContact === true) {
    props['Do not contact'] = { checkbox: true };
    props['Opt out date'] = { date: { start: CAPI_today_() } };
  }
  var res;
  if (body.id) {
    var cur = CAPI_toLead_(CAPI_notion_('get', '/pages/' + CAPI_id_(body.id)));
    // Once someone opts out it sticks: the app can't untick Do not contact.
    if (cur.doNotContact && f.doNotContact === false) delete props['Do not contact'];
    if (CAPI_isNeverContact_(f.name || cur.name)) props['Do not contact'] = { checkbox: true };
    res = CAPI_notion_('patch', '/pages/' + CAPI_id_(body.id), { properties: props });
  } else {
    if (!f.name || !String(f.name).trim()) return { status: 'error', message: 'Name is needed.' };
    if (!props['Status']) props['Status'] = { select: { name: 'Contacted' } };
    if (!props['Sent by']) props['Sent by'] = { select: { name: 'Dom' } };
    if (!props['Date contacted']) props['Date contacted'] = { date: { start: CAPI_today_() } };
    if (CAPI_isNeverContact_(f.name)) props['Do not contact'] = { checkbox: true };
    res = CAPI_notion_('post', '/pages', { parent: { database_id: CAPI.LEADS }, properties: props });
  }
  return { status: 'ok', lead: CAPI_toLead_(res) };
}

/** Turn a lead into a Clients and Jobs row (stage Lead) and mark the lead Converted. */
function CAPI_leadConvert_(body) {
  var id = CAPI_id_(body.id);
  var lead = CAPI_toLead_(CAPI_notion_('get', '/pages/' + id));
  if (lead.converted && lead.converted.length) return { status: 'error', message: 'Already converted.' };
  var handle = String(lead.handle || '');
  var fields = { client: lead.name, phone: lead.phone || '', notes: [lead.type, lead.campaign, lead.notes].filter(Boolean).join('. ') };
  if (/@.+\./.test(handle)) fields.email = handle.trim();
  fields.leadSource = { 'Builder outreach': 'Builder', 'Real estate outreach': 'Real estate', 'DA approvals': 'DA scan' }[lead.campaign] ||
    ({ Instagram: 'Instagram', Facebook: 'Facebook' }[lead.platform]) || 'Cold outreach';
  var made = CAPI_create_({ fields: fields });
  if (made.status !== 'ok') return made;
  CAPI_notion_('patch', '/pages/' + CAPI_id_(made.job.id), { properties: {
    'Converted from lead': { relation: [{ id: id }] },
    'Do not contact': { checkbox: !!(lead.doNotContact || CAPI_isNeverContact_(lead.name)) }
  } });
  if (lead.doNotContact) made.job.doNotContact = true;
  var res = CAPI_notion_('patch', '/pages/' + id, { properties: { 'Status': { select: { name: 'Converted' } } } });
  return { status: 'ok', job: made.job, lead: CAPI_toLead_(res) };
}

function CAPI_rowOf_(page, map) {
  var o = { id: page.id, url: page.url };
  Object.keys(map).forEach(function (k) { o[k] = CAPI_read_(page.properties[map[k][0]], map[k][1]); });
  return o;
}
function CAPI_round2_(n) { return Math.round(n * 100) / 100; }

/* ------------------------------------------------------------------ Notion property conversion */

function CAPI_read_(p, type) {
  if (!p) return null;
  switch (type) {
    case 'title': return (p.title || []).map(function (t) { return t.plain_text; }).join('');
    case 'rich_text': return (p.rich_text || []).map(function (t) { return t.plain_text; }).join('');
    case 'status': return p.status ? p.status.name : null;
    case 'select': return p.select ? p.select.name : null;
    case 'multi_select': return (p.multi_select || []).map(function (s) { return s.name; });
    case 'number': return p.number;
    case 'checkbox': return !!p.checkbox;
    case 'url': return p.url || null;
    case 'email': return p.email || null;
    case 'phone_number': return p.phone_number || null;
    case 'date': return p.date ? { start: p.date.start, end: p.date.end || null } : null;
    case 'relation': return (p.relation || []).map(function (r) { return r.id; });
    case 'formula': return p.formula ? (p.formula.number !== undefined ? p.formula.number : p.formula.string !== undefined ? p.formula.string : null) : null;
    case 'rollup': return p.rollup ? (p.rollup.number !== undefined ? p.rollup.number : null) : null;
  }
  return null;
}

function CAPI_toProps_(changes, map) {
  var props = {};
  Object.keys(changes).forEach(function (k) {
    var m = map[k];
    if (!m || m[2] === 'ro' || m[1] === 'formula' || m[1] === 'rollup') return;
    var v = changes[k], name = m[0];
    switch (m[1]) {
      case 'title': props[name] = { title: [{ text: { content: String(v || '').slice(0, 200) } }] }; break;
      case 'rich_text': props[name] = CAPI_rt_(v); break;
      case 'status': props[name] = { status: { name: String(v) } }; break;
      case 'select': props[name] = { select: v ? { name: String(v) } : null }; break;
      case 'multi_select': props[name] = { multi_select: (v || []).map(function (n) { return { name: String(n) }; }) }; break;
      case 'number': props[name] = { number: v === '' || v === null || v === undefined ? null : Number(v) }; break;
      case 'checkbox': props[name] = { checkbox: !!v }; break;
      case 'url': props[name] = { url: v ? String(v) : null }; break;
      case 'email': props[name] = { email: v ? String(v).trim() : null }; break;
      case 'phone_number': props[name] = { phone_number: v ? String(v).trim() : null }; break;
      case 'date':
        if (!v || !v.start) props[name] = { date: null };
        else props[name] = { date: v.end && v.end !== v.start ? { start: v.start, end: v.end } : { start: v.start } };
        break;
    }
  });
  return props;
}

/* ------------------------------------------------------------------ Notion I/O */

function CAPI_queryAll_(dbId, body) {
  var out = [], cursor = null;
  do {
    var b = JSON.parse(JSON.stringify(body || {}));
    b.page_size = 100;
    if (cursor) b.start_cursor = cursor;
    var res = CAPI_notion_('post', '/databases/' + dbId + '/query', b);
    out = out.concat(res.results || []);
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);
  return out;
}

function CAPI_notion_(method, path, body) {
  var token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('Add NOTION_TOKEN in Script Properties.');
  var opts = {
    method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token, 'Notion-Version': CAPI.NOTION_VERSION }
  };
  if (body) opts.payload = JSON.stringify(body);
  for (var a = 0; a < 4; a++) {
    var res = UrlFetchApp.fetch('https://api.notion.com/v1' + path, opts);
    var code = res.getResponseCode();
    if (code === 429 || code >= 500) { Utilities.sleep(800 * (a + 1)); continue; }
    var json = JSON.parse(res.getContentText() || '{}');
    if (code >= 300) throw new Error('Notion ' + code + ': ' + (json.message || ''));
    return json;
  }
  throw new Error('Notion is busy, try again.');
}

/* ------------------------------------------------------------------ helpers */

function CAPI_json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function CAPI_rt_(s) { return { rich_text: s ? [{ text: { content: String(s).slice(0, 1990) } }] : [] }; }
function CAPI_id_(id) {
  var s = String(id || '').replace(/-/g, '');
  if (!/^[0-9a-f]{32}$/i.test(s)) throw new Error('Bad id');
  return s;
}
function CAPI_today_() { return Utilities.formatDate(new Date(), 'Australia/Brisbane', 'yyyy-MM-dd'); }
function CAPI_isNeverContact_(name) {
  var n = String(name || '').toLowerCase();
  return CAPI.NEVER_CONTACT.some(function (x) { return n.indexOf(x) >= 0; });
}

/** Run once from the editor to check the token and PIN are set. */
function CAPI_check() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('NOTION_TOKEN')) throw new Error('NOTION_TOKEN missing');
  if (String(props.getProperty('CRM_PIN') || '').length < 6) throw new Error('CRM_PIN missing or shorter than 6');
  var jobs = CAPI_listJobs_();
  Logger.log('OK: ' + jobs.length + ' jobs readable. Outbox items waiting: ' + CAPI_listOutbox_().length);
}
