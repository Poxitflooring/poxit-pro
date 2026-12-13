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
  notes:         ['Notes', 'rich_text']
};

var CAPI_OUTBOX_FIELDS = {
  message:  ['Message', 'title'],
  text:     ['Text', 'rich_text'],
  status:   ['Status', 'status'],
  type:     ['Type', 'select'],
  sendTo:   ['Send to', 'phone_number'],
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
  }
  return null;
}

function CAPI_toProps_(changes, map) {
  var props = {};
  Object.keys(changes).forEach(function (k) {
    var m = map[k];
    if (!m || m[2] === 'ro') return;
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
