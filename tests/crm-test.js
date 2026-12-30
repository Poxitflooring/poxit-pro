// Poxit CRM Apps Script tests: quote sync, backfill, daily Outbox drafts and the phone app API.
// Synthetic clients only (no real client data in this public repo).
// Run:  TZ=Australia/Brisbane node tests/crm-test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
let passes = 0, fails = 0;
function ok(c, m) { console.log((c ? 'PASS ' : 'FAIL ') + m); if (c) passes++; else { fails++; process.exitCode = 1; } }

/* ------------------------------------------------------------------ fake Google + Notion */

function makeWorld(opts) {
  opts = opts || {};
  const props = Object.assign({ NOTION_TOKEN: 'secret_test', CRM_PIN: '246810' }, opts.props || {});
  const cache = {};
  const triggers = [];
  const sheets = {};
  const notion = { pages: {}, seq: 0, calls: [] };
  const events = opts.events || [];

  function Sheet(name, rows) { this.name = name; this.rows = rows || []; }
  Sheet.prototype.getDataRange = function () { const r = this.rows; return { getValues: () => r.map(x => x.slice()) }; };
  Sheet.prototype.appendRow = function (r) { this.rows.push(r); };
  Sheet.prototype.setFrozenRows = function () {};
  Object.keys(opts.sheets || {}).forEach(n => { sheets[n] = new Sheet(n, opts.sheets[n]); });
  const ss = {
    getSheetByName: n => sheets[n] || null,
    insertSheet: n => (sheets[n] = new Sheet(n, []))
  };

  function norm(v) {
    if (v && v.title) return { title: v.title.map(t => ({ plain_text: t.text ? t.text.content : t.plain_text, text: t.text })) };
    if (v && v.rich_text) return { rich_text: v.rich_text.map(t => ({ plain_text: t.text ? t.text.content : t.plain_text, text: t.text })) };
    return v;
  }
  function addPage(db, properties) {
    const id = 'aaaabbbbccccdddd00000000'.slice(0, 24) + ('0000000000000000' + (++notion.seq).toString(16)).slice(-8); // unique in the last 8, like a real Notion id
    const p = { id: id, url: 'https://www.notion.so/' + id, db: db, parent: { type: 'database_id', database_id: String(db).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') }, last_edited_time: new Date().toISOString(), properties: {} };
    Object.keys(properties).forEach(k => { p.properties[k] = norm(properties[k]); });
    notion.pages[id] = p;
    return p;
  }
  notion.addPage = addPage;
  function matches(p, f) {
    if (!f) return true;
    if (f.or) return f.or.some(x => matches(p, x));
    if (f.and) return f.and.every(x => matches(p, x));
    if (f.status) { const s = p.properties[f.property]; return !!(s && s.status && s.status.name === f.status.equals); }
    if (f.relation) { const r = p.properties[f.property]; const want = f.relation.contains.replace(/-/g, ''); return !!(r && r.relation && r.relation.some(x => x.id.replace(/-/g, '') === want)); }
    return true;
  }
  const UrlFetchApp = {
    fetch(url, o) {
      const pathPart = url.replace('https://api.notion.com/v1', '');
      const body = o.payload ? JSON.parse(o.payload) : null;
      notion.calls.push({ method: o.method, path: pathPart, body });
      let code = 200, out = {};
      let m;
      if ((m = pathPart.match(/^\/databases\/([0-9a-f]+)\/query$/))) {
        const all = Object.values(notion.pages).filter(p => p.db === m[1] && matches(p, body && body.filter));
        out = { results: JSON.parse(JSON.stringify(all)), has_more: false };
      } else if ((m = pathPart.match(/^\/databases\/([0-9a-f]+)$/))) {
        out = { id: m[1], properties: { 'Quote key': {} } };
      } else if (pathPart === '/pages' && o.method === 'post') {
        out = addPage(body.parent.database_id, body.properties);
      } else if ((m = pathPart.match(/^\/pages\/([0-9a-f-]+)$/))) {
        const id = m[1].replace(/-/g, '');
        const p = notion.pages[id] || notion.pages[Object.keys(notion.pages).find(k => k.replace(/-/g, '') === id)];
        if (!p) { code = 404; out = { message: 'not found' }; }
        else {
          if (o.method === 'patch') Object.keys(body.properties).forEach(k => { p.properties[k] = norm(body.properties[k]); });
          out = p;
        }
      }
      const text = JSON.stringify(out);
      return { getResponseCode: () => code, getContentText: () => text };
    }
  };
  function pad(n) { return ('0' + n).slice(-2); }
  const g = {
    console,
    Logger: { log() {} },
    SpreadsheetApp: { getActive: () => ss, openById: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: k => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    ContentService: { createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }), MimeType: { JSON: 'json' } },
    Utilities: {
      sleep() {},
      formatDate(d, tz, fmt) {
        const s = new Date(d.getTime()); // tests run with TZ=Australia/Brisbane
        const iso = s.getFullYear() + '-' + pad(s.getMonth() + 1) + '-' + pad(s.getDate());
        if (!/HH|h:mm/.test(String(fmt))) return iso;
        // formats with a time in them are formatted for real (the sender needs the hour)
        const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const map = { yyyy: s.getFullYear(), MMM: M[s.getMonth()], MM: pad(s.getMonth() + 1), dd: pad(s.getDate()), d: s.getDate(), HH: pad(s.getHours()),
          h: s.getHours() % 12 || 12, mm: pad(s.getMinutes()), ss: pad(s.getSeconds()), a: s.getHours() < 12 ? 'AM' : 'PM' };
        return String(fmt).replace(/'([^']*)'|yyyy|MMM|MM|dd|d|HH|h|mm|ss|a/g, (m, lit) => (lit !== undefined ? lit : map[m]));
      }
    },
    UrlFetchApp,
    ScriptApp: {
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: fn => { const t = { fn, getHandlerFunction: () => fn }; const b = { timeBased: () => b, everyMinutes: () => b, everyDays: () => b, atHour: () => b, nearMinute: () => b, inTimezone: () => b, create: () => { triggers.push(t); return t; } }; return b; }
    },
    CalendarApp: {
      getCalendarById: () => ({
        getEvents: () => events.map(e => ({
          getTitle: () => e.title, isAllDayEvent: () => true,
          getAllDayStartDate: () => new Date(e.start + 'T00:00:00'),
          getAllDayEndDate: () => { const d = new Date(e.end + 'T00:00:00'); d.setDate(d.getDate() + 1); return d; }
        })),
        getEventsForDay: day => { const iso = d => d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); return events.filter(e => e.start <= iso(day) && iso(day) <= e.end).map(e => ({ getTitle: () => e.title })); },
        createAllDayEvent: (title, st, en) => { const iso = d => d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); const last = new Date(en.getTime()); last.setDate(last.getDate() - 1); events.push({ title, start: iso(st), end: iso(last) }); return {}; }
      })
    }
  };
  g.__mail = [];
  g.GmailApp = { search: () => [], sendEmail: (to, subject, body, opts) => { if (/bounce/.test(to)) throw new Error('Invalid address: ' + to); g.__mail.push({ to, subject, body, opts }); } };
  const ctx = vm.createContext(g);
  ['PoxitCrmSync.gs', 'PoxitCrmBackfill.gs', 'PoxitCrmDaily.gs', 'PoxitCrmApi.gs', 'PoxitCrmSender.gs'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script', f), 'utf8'), ctx, { filename: f });
  });
  return { ctx, notion, props, sheets, triggers, run: code => vm.runInContext(code, ctx) };
}

const CLIENTS = '428d7092f2e7819b928bf42eb99627d5';
const OUTBOX = '435d7092f2e781bc8fe0fa2b83f9e1e4';
const rt = s => ({ rich_text: s ? [{ text: { content: s } }] : [] });
const title = s => ({ title: [{ text: { content: s } }] });

/** A Sheet1 row in the newest format (A..Q). */
function newRow(key, name, saved, ref, inc, extra) {
  extra = extra || {};
  const ex = Math.round(inc / 1.1 * 100) / 100;
  const snap = { exGst: ex, incGst: inc, lines: [{ category: extra.category || 'Epoxy Floor System', desc: 'Flake · 40m²', amount: ex }],
    client: { name: name, phone: extra.phone || '', email: extra.email || '', address: extra.address || '1 Test St', suburb: extra.suburb || 'Testville' } };
  return [key, name, '1 Test St', ex, saved, ref, '', 'Company', extra.location || 'Internal', ex, inc, JSON.stringify(snap),
    extra.pdf || '', extra.pdfDate || '', '', '', ''];
}
/** An older row: snapshot in column G ("state" format), no H..Q. */
function stateRow(key, name, saved, ref, ex, extra) {
  extra = extra || {};
  const parts = name.split(' ');
  const st = { state: { client: { first: parts[0], last: parts.slice(1).join(' '), phone: extra.phone || '', email: extra.email || '', address: '2 Old Rd', suburb: 'Oldtown', location: 'External' },
    services: { epoxy: true }, epoxyZones: [{ sys: 'Flake External', area: 30 }], cracks: [{ lm: 5, qty: 1 }] } };
  return [key, name, '2 Old Rd', ex, saved, ref, JSON.stringify(st)];
}
const INV_HEAD = ['Invoice No', 'Quote Ref', 'Quote Key', 'Client', 'Type', 'Invoice Date', 'Job Total (inc GST)', 'Amount Due (inc GST)', 'GST In Amount Due', 'Paid', 'Paid Date', 'Source', 'Entity', 'File ID', 'Link', 'Progress No', 'Paid On Time', 'Early Payment Discount', 'Void'];
function inv(no, key, type, date, total, due, paid, voided) {
  return [no, '', key, '', type, date, String(total), String(due), '', paid ? 'TRUE' : 'FALSE', '', '', 'Company', '', '', '', 'FALSE', '', voided ? 'TRUE' : ''];
}
function clientPage(w, p) {
  const props = { 'Client': title(p.name), 'Stage': { status: { name: p.stage || 'Quoted' } }, 'Quote key': rt(p.keys || ''), 'Quote ref': rt(p.refs || ''),
    'Services': rt(p.services || ''), 'Job address': rt(p.address || ''), 'Suburb': rt(p.suburb || ''), 'Notes': rt(p.notes || ''),
    'Phone': { phone_number: p.phone || null }, 'Email': { email: p.email || null }, 'Location': { select: p.location ? { name: p.location } : null },
    'Quote PDF': { url: p.pdf || null }, 'Do not contact': { checkbox: !!p.dnc }, 'Talk often': { checkbox: !!p.talkOften },
    'Contract signed': { checkbox: !!p.contract }, 'Deposit paid': { checkbox: !!p.deposit }, 'Final paid': { checkbox: !!p.finalPaid },
    'Care Plan': { checkbox: !!p.carePlan }, 'Review': { select: p.review ? { name: p.review } : null },
    'Quote total inc GST': { number: p.total || null }, 'Final invoice': rt(p.finalInvoice || ''), 'Deposit invoice': rt(''),
    'Job date': { date: p.job ? { start: p.job[0], end: p.job[1] || null } : null },
    'Next follow up': { date: p.next ? { start: p.next } : null }, 'Quote sent': { date: p.sent ? { start: p.sent } : null },
    'Care Plan check in': { date: p.care ? { start: p.care } : null }, 'Job type': { multi_select: (p.types || []).map(n => ({ name: n })) },
    'Photos folder': { url: p.photos || null }, 'Won date': { date: null }, 'First contact': { date: null },
    'Accounts email': { email: p.accounts || null } };
  return w.notion.addPage(CLIENTS, props);
}
const clientsOf = w => Object.values(w.notion.pages).filter(p => p.db === CLIENTS);
const outboxOf = w => Object.values(w.notion.pages).filter(p => p.db === OUTBOX);
const text = (p, k) => ((p.properties[k] || {}).rich_text || []).map(t => t.plain_text).join('');
const titleOf = p => (p.properties.Client.title || []).map(t => t.plain_text).join('');
const hasDash = s => /[-‒–—―]/.test(s);

/* ================================================================== 1. quote sync (PoxitCrmSync.gs) */
(function syncTests() {
  const w = makeWorld({ props: { CRM_SYNC_FROM: '01/12/2026' }, sheets: {
    Sheet1: [
      newRow('PXT-1796000000001', 'Alex Sample', '2/12/2026 09:00', 'PXT-2026-200', 1100, { phone: '0400000001', pdf: 'https://drive.google.com/a', pdfDate: '02/12/2026' }),
      newRow('PXT-1796000000002', 'Alex Sample', '2/12/2026 09:05', 'PXT-2026-200', 2200, { phone: '0400000001' }), // same ref, different key
      newRow('PXT-1796000000001', 'Alex Sample', '3/12/2026 10:00', 'PXT-2026-200', 1320, { phone: '0400000001', pdf: 'https://drive.google.com/a2', pdfDate: '03/12/2026' }), // re-save
      newRow('PXT-1796000000003', 'Rosemary Test', '3/12/2026 10:00', 'PXT-2026-201', 990),
      newRow('PXT-1796000000004', 'Unnamed Quote', '3/12/2026 10:00', 'PXT-2026-202', 990),
      newRow('PXT-1796000000005', 'Tiny Quote', '3/12/2026 10:00', 'PXT-2026-203', 11.55),
      newRow('PXT-1780000000006', 'Old Timer', '1/6/2026 10:00', 'PXT-2026-001', 5000)
    ],
    Invoices: [INV_HEAD,
      inv('INV-2026-300', 'PXT-1796000000001', 'Deposit', '4/12/2026', 1320, 132, true),
      inv('INV-2026-301', 'PXT-1796000000001', 'Final', '5/12/2026', 1320, 1188, false),
      inv('INV-2026-302', 'VOID', 'Void', '5/12/2026', 1320, 1188, false, true)]
  } });
  const r1 = w.run('PXC_syncAll()');
  const rows = clientsOf(w);
  ok(rows.length === 1, 'sync: one row for the client (two keys share a ref, deduped on KEY, both kept)');
  const p = rows[0];
  ok(text(p, 'Quote key').split(', ').sort().join() === 'PXT-1796000000001,PXT-1796000000002', 'sync: both quote keys on the row');
  ok(p.properties['Quote total inc GST'].number === 2200 || p.properties['Quote total inc GST'].number === 1320, 'sync: totals follow a quote on the row');
  ok(text(p, 'Services').indexOf('$1320.00') >= 0, 'sync: a re-saved key uses its newest save ($1,320 not $1,100)');
  ok(!rows.some(x => /rosemary/i.test(titleOf(x))), 'sync: Rosemary never loaded');
  ok(!rows.some(x => /unnamed|tiny|old timer/i.test(titleOf(x))), 'sync: unnamed, under $50 and pre CRM_SYNC_FROM quotes skipped');
  ok(p.properties['Deposit paid'].checkbox === true, 'sync: deposit Paid tick copied from the Invoices tab');
  ok((p.properties['Final paid'] || {}).checkbox !== true, 'sync: unpaid final not ticked');
  ok(text(p, 'Final invoice') === 'INV-2026-301 $1188.00 (not paid)', 'sync: final invoice text written, Void row ignored');
  const calls = w.notion.calls.length;
  w.run('PXC_syncAll()');
  const writes = w.notion.calls.slice(calls).filter(c => c.method !== 'post' || c.path === '/pages').filter(c => c.method === 'patch' || c.path === '/pages');
  ok(writes.length === 0, 'sync: second run writes nothing (idempotent)');
  p.properties['Stage'] = { status: { name: 'Booked' } };
  ok(w.run('PXC_mergeProps_')(p, Object.assign({}, w.run('PXC_latestQuotes_')(w.sheets.Sheet1.getDataRange().getValues(), null)[0], { inc: 9999, ex: 9090 }))['Quote total inc GST'] === undefined,
    'sync: a Booked row never has its totals changed');
  ok(w.run('PXC_canOverwrite_')('Dom typed this note', 'INV-2026-301 $1188.00 (not paid)') === false, 'sync: never overwrites invoice notes Dom typed');
})();

/* ================================================================== 2. backfill (PoxitCrmBackfill.gs) */
(function backfillTests() {
  const sheet = [
    stateRow('PXT-1780000000101', 'Casey Old', '1/6/2026', 'PXT-2026-010', 4000, { phone: '0411000101' }),
    stateRow('PXT-1780000000102', 'Casey Old', '2/6/2026', 'PXT-2026-010', 4200, { phone: '0411000101' }),          // same ref, another key
    stateRow('PXT-1780000000101', 'Casey Old', '3/6/2026', 'PXT-2026-010', 4100, { phone: '0411000101' }),          // re-save of 101
    stateRow('PXT-1790000000201', 'Casey Old', '10/10/2026', 'PXT-2026-090', 900, { phone: '0411000101' }),         // months later: new row
    stateRow('PXT-1781000000301', 'Jamie Done', '10/6/2026', 'PXT-2026-020', 5000, { phone: '0411000301' }),
    stateRow('PXT-1782000000401', 'Taylor Paid', '20/6/2026', 'PXT-2026-030', 3000, { phone: '0411000401' }),
    newRow('PXT-1795000000501', 'Morgan New', '20/11/2026 09:00', 'PXT-2026-140', 3300, { phone: '0411000501', pdf: 'https://drive.google.com/m', pdfDate: '20/11/2026' }),
    newRow('PXT-1795000000601', 'Riley Lead', '21/11/2026 09:00', 'PXT-2026-141', 3300, { phone: '0411000601' }),
    newRow('PXT-1795000000701', 'Existing Person', '22/11/2026 09:00', 'PXT-2026-142', 5500, { phone: '0411000701', email: 'existing@example.com', suburb: 'Fillme' }),
    newRow('PXT-1795000000702', 'Existing Person', '28/11/2026 09:00', 'PXT-2026-143', 6600, { phone: '0411000701' }), // close in time: attaches
    stateRow('PXT-1785000000801', 'Rosemary Person', '1/8/2026', 'PXT-2026-050', 3000, { phone: '0411000801' }),
    stateRow('PXT-1785000000901', 'Unnamed Quote', '1/8/2026', 'PXT-2026-051', 3000),
    stateRow('PXT-1785000000902', 'Small Fry', '1/8/2026', 'PXT-2026-052', 10),
    stateRow('PXT-1783000001001', 'Pat Voided', '1/7/2026', 'PXT-2026-060', 2000, { phone: '0411001001' })
  ];
  const invoices = [INV_HEAD,
    inv('INV-2026-400', 'PXT-1782000000401', 'Deposit', '25/6/2026', 3300, 1650, true),
    inv('INV-2026-401', 'PXT-1782000000401', 'Final', '1/7/2026', 3300, 1650, true),
    inv('INV-2026-402', 'PXT-1783000001001', 'Final', '2/7/2026', 2200, 2200, false, true)];
  const jobs = [['ID', 'Payload', 'Status', 'Customer', 'ScheduledDate', 'CreatedAt'],
    ['j1', JSON.stringify({ customerName: 'Jamie Done', phone: '+61 411 000 301', scheduledDate: '2026-06-20' }), 'Completed', 'Jamie Done', '2026-06-20', '']];
  const w = makeWorld({ sheets: { Sheet1: sheet, Invoices: invoices, Jobs: jobs } });
  const existing = clientPage(w, { name: 'Existing Person', stage: 'Booked', keys: 'PXT-1795000000701', refs: 'PXT-2026-142', email: 'existing@example.com', total: 5500, notes: 'Dom notes' });

  const plan = w.run('PXB_dryRun()');
  ok(clientsOf(w).length === 1, 'backfill: dry run writes nothing to Notion');
  ok(plan.uniqueKeys === 11 && plan.skippedUnnamed === 1 && plan.skippedSmall === 1, 'backfill: 11 usable keys, unnamed and under $50 skipped (' + JSON.stringify(plan) + ')');

  const stats = w.run('PXB_run()');
  const rows = clientsOf(w);
  const byName = n => rows.filter(p => titleOf(p) === n);
  ok(byName('Casey Old').length === 2, 'backfill: June quotes and the October quote become two rows (more than 45 days apart)');
  const casey = byName('Casey Old').find(p => /PXT-1780000000101/.test(text(p, 'Quote key')));
  ok(text(casey, 'Quote key').split(', ').sort().join(', ') === 'PXT-1780000000101, PXT-1780000000102', 'backfill: deduped on KEY (two keys share ref PXT-2026-010, both kept once)');
  ok(text(casey, 'Services').indexOf('$4510.00') >= 0, 'backfill: a re-saved key uses its newest save');
  ok(casey.properties.Stage.status.name === 'Quoted' && /Left at Quoted/.test(text(casey, 'Notes')), 'backfill: old quote with no evidence is Quoted with a note why');
  const jamie = byName('Jamie Done')[0];
  ok(jamie.properties.Stage.status.name === 'Done' && jamie.properties['Job date'].date.start === '2026-06-20', 'backfill: Completed job tracker entry makes it Done with the job date');
  ok(jamie.properties['Care Plan check in'].date.start === '2027-06-20', 'backfill: Done row gets a Care Plan check in 12 months on');
  const taylor = byName('Taylor Paid')[0];
  ok(taylor.properties.Stage.status.name === 'Done' && taylor.properties['Final paid'].checkbox === true && taylor.properties['Deposit paid'].checkbox === true, 'backfill: final ticked Paid makes it Done with both paid ticks');
  ok(byName('Morgan New')[0].properties.Stage.status.name === 'Quoted' && !!byName('Morgan New')[0].properties['Quote sent'], 'backfill: quote PDF on file makes it Quoted with a sent date');
  ok(byName('Riley Lead')[0].properties.Stage.status.name === 'Lead', 'backfill: newer quote with no PDF is a Lead');
  const pat = byName('Pat Voided')[0];
  ok(pat.properties.Stage.status.name === 'Quoted' && !text(pat, 'Final invoice'), 'backfill: Void invoices are ignored');
  const ex = w.notion.pages[existing.id];
  ok(byName('Existing Person').length === 1 && text(ex, 'Quote key') === 'PXT-1795000000701, PXT-1795000000702', 'backfill: a close new quote attaches to the existing row');
  ok(ex.properties.Stage.status.name === 'Booked' && ex.properties['Quote total inc GST'].number === 5500 && text(ex, 'Notes') === 'Dom notes', 'backfill: existing stage, totals and notes untouched');
  ok(ex.properties.Phone.phone_number === '0411000701' && text(ex, 'Suburb') === 'Fillme', 'backfill: blank phone and suburb filled');
  const rose = rows.filter(p => /rosemary/i.test(titleOf(p)));
  ok(rose.length === 1 && rose[0].properties['Do not contact'].checkbox === true && !rose[0].properties.Phone && !text(rose[0], 'Quote key'),
    'backfill: Rosemary recorded only as a name with Do not contact');
  ok(stats.newRows === 7, 'backfill: 7 new job rows (' + stats.newRows + ')');

  const before = JSON.stringify(w.notion.pages);
  const calls = w.notion.calls.length;
  const again = w.run('PXB_run()');
  const writes = w.notion.calls.slice(calls).filter(c => c.method === 'patch' || c.path === '/pages');
  ok(writes.length === 0 && JSON.stringify(w.notion.pages) === before, 'backfill: second run changes nothing (' + JSON.stringify(again) + ')');

  // The 10 minute sync leaves backfilled rows alone (they're older than CRM_SYNC_FROM).
  w.props.CRM_SYNC_FROM = '01/12/2026';
  const c2 = w.notion.calls.length;
  w.sheets.Invoices = w.sheets.Invoices; // unchanged
  w.run('PXC_syncAll()');
  const syncWrites = w.notion.calls.slice(c2).filter(c => c.method === 'patch' || c.path === '/pages');
  const nonStage = syncWrites.filter(c => Object.keys((c.body || {}).properties || {}).some(k => k !== 'Stage' && k !== 'Job date'));
  ok(nonStage.length === 0, 'backfill + sync: after a backfill the live sync changes nothing except moving stages (' + syncWrites.length + ' stage moves)');
  ok(!clientsOf(w).some(x => x.properties.Stage.status.name === 'Done' && (x.properties['Final paid'] || {}).checkbox === true), 'backfill + sync: old Done rows with Final paid ticked become Paid');
  const c3 = w.notion.calls.length;
  w.run('PXC_syncAll()');
  ok(w.notion.calls.slice(c3).filter(c => c.method === 'patch' || c.path === '/pages').length === 0, 'backfill + sync: the next run moves nothing more');
})();

/* ================================================================== 3. daily Outbox drafts (PoxitCrmDaily.gs) */
function dailyWorld(pages, invRows, events, props) {
  const w = makeWorld({ sheets: { Sheet1: [], Invoices: [INV_HEAD].concat(invRows || []) }, events: events || [], props: props || {} });
  pages.forEach(p => clientPage(w, p));
  return w;
}
function planFor(w, today, settings) {
  const invoices = w.run('PXD_invoiceList_')(w.sheets.Invoices.getDataRange().getValues());
  const outbox = outboxOf(w).map(p => ({ why: text(p, 'Why flagged'), status: p.properties.Status.status.name, sendOn: p.properties['Send on'].date.start }));
  return w.run('PXD_plan_')({ pages: JSON.parse(JSON.stringify(clientsOf(w))), invoices, events: w.__events || [], outbox, today, settings: Object.assign({ followUps: false, payDays: 3, gateDays: 5 }, settings || {}) });
}

(function dailyTests() {
  // Payment reminders
  const pay = dailyWorld([
    { name: 'Lee Payer', stage: 'Done', keys: 'PXT-1796000001001', phone: '0400 100 100', job: ['2026-12-08', '2026-12-10'], total: 4400 },
    { name: 'Sam Small', stage: 'Booked', keys: 'PXT-1796000001002', phone: '0400 100 200', job: ['2026-12-09'], total: 990 },
    { name: 'Held Client', stage: 'Done', keys: 'PXT-1796000001003', phone: '0400 100 300', job: ['2026-12-05', '2026-12-06'], next: '2026-12-21', total: 3100 },
    { name: 'No Date', stage: 'Done', keys: 'PXT-1796000001004', phone: '0400 100 400', total: 500 },
    { name: 'Gone Lost', stage: 'Lost', keys: 'PXT-1796000001005', phone: '0400 100 500', job: ['2026-12-01'] },
    { name: 'Quiet Person', stage: 'Done', keys: 'PXT-1796000001006', phone: '0400 100 600', job: ['2026-12-01'], dnc: true },
    { name: 'Rosemary Anyone', stage: 'Done', keys: 'PXT-1796000001007', phone: '0400 100 700', job: ['2026-12-01'] },
    { name: 'Paid Up', stage: 'Done', keys: 'PXT-1796000001008', phone: '0400 100 800', job: ['2026-12-01'] }
  ], [
    inv('INV-2026-500', 'PXT-1796000001001', 'Final', '10/12/2026', 4400, 4000, false),
    inv('INV-2026-501', 'PXT-1796000001002', 'Final', '9/12/2026', 990, 990, false),
    inv('INV-2026-502', 'PXT-1796000001003', 'Final', '7/12/2026', 3100, 1550, false),
    inv('INV-2026-503', 'PXT-1796000001004', 'Final', '1/12/2026', 500, 500, false),
    inv('INV-2026-504', 'PXT-1796000001005', 'Final', '1/12/2026', 500, 500, false),
    inv('INV-2026-505', 'PXT-1796000001006', 'Final', '1/12/2026', 500, 500, false),
    inv('INV-2026-506', 'PXT-1796000001007', 'Final', '1/12/2026', 500, 500, false),
    inv('INV-2026-507', 'PXT-1796000001008', 'Final', '1/12/2026', 500, 500, true),
    inv('INV-2026-508', 'PXT-1796000001001', 'Void', '1/12/2026', 500, 500, false, true)
  ]);
  let plan = planFor(pay, '2026-12-12');
  ok(!plan.drafts.some(d => d.client === 'Lee Payer' && d.type === 'Payment reminder'), 'pay: no reminder before last day + 3 (10 Dec + 3 = 13 Dec)');
  plan = planFor(pay, '2026-12-13');
  const lee = plan.drafts.find(d => d.client === 'Lee Payer');
  ok(!!lee && lee.type === 'Payment reminder', 'pay: reminder on last day + 3');
  ok(lee && /invoice 500 for \$4,000\.00/.test(lee.text), 'pay: text has the invoice and the full amount in AUD');
  ok(lee && /closed at 11:59pm 10 Dec, so the full amount is due/.test(lee.why), 'pay: $3,000+ contract notes the early payment discount has closed');
  ok(lee && !/INV-2026-508/.test(lee.why), 'pay: void invoice ignored');
  const sam = plan.drafts.find(d => d.client === 'Sam Small');
  ok(!!sam && !/early payment/i.test(sam.why), 'pay: under $3,000 has no early payment note');
  ok(!plan.drafts.some(d => d.client === 'Held Client' && d.type === 'Payment reminder') && plan.held.some(h => /Held Client/.test(h)), 'pay: future Next follow up holds the reminder');
  ok(planFor(pay, '2026-12-21').drafts.some(d => d.client === 'Held Client'), 'pay: reminder drafts once the hold date arrives');
  ok(!planFor(pay, '2026-12-10').drafts.some(d => d.client === 'No Date'), 'pay: no job date waits for invoice date + 7 + 3');
  ok(planFor(pay, '2026-12-11').drafts.some(d => d.client === 'No Date'), 'pay: no job date reminder on invoice date + 10');
  ok(!plan.drafts.some(d => /Gone Lost|Quiet Person|Rosemary|Paid Up/.test(d.client)), 'pay: Lost, Do not contact, Rosemary and paid rows never drafted');

  // Email reminders: client with an email gets an email draft, accounts team copied in.
  const em = dailyWorld([
    { name: 'Suszie Mail (Kieser)', stage: 'Done', keys: 'PXT-1796000009001', phone: '0400 900 900', email: 'suszie@example.com.au', accounts: 'accounts@example.com.au', job: ['2026-12-03'], total: 1550.04 },
    { name: 'Only Email', stage: 'Done', keys: 'PXT-1796000009002', email: 'only@example.com', job: ['2026-12-03'], total: 800 }
  ], [
    inv('INV-2026-059', 'PXT-1796000009001', 'Final', '4/12/2026', 1550.04, 1550.04, false),
    inv('INV-2026-060', 'PXT-1796000009002', 'Final', '4/12/2026', 800, 800, false)
  ]);
  const ep = planFor(em, '2026-12-19');
  const ke = ep.drafts.find(d => /Kieser/.test(d.client));
  ok(!!ke && ke.channel === 'Email', 'email: client with an email gets an email reminder, not a text');
  ok(ke && ke.emailTo === 'suszie@example.com.au' && ke.emailCc === 'accounts@example.com.au', 'email: to the client, accounts team copied in');
  ok(ke && /^Hi Suszie and the accounts team,/.test(ke.text), 'email: greets the client and the accounts team');
  ok(ke && /INV-2026-059 for \$1,550\.04 as it's now 8 days overdue/.test(ke.text), 'email: full invoice number, amount and days overdue (4 Dec + 7 day terms)');
  ok(ke && /Could you please let me know when it's going out\?/.test(ke.text) && /Thanks,\nDominic\nPoxit Flooring/.test(ke.text), 'email: asks when it is going out and signs off as Dominic');
  ok(ke && !/bank|BSB|account number/i.test(ke.text), 'email: no bank details in the email');
  ok(ke && ke.subject === 'Invoice INV-2026-059, Poxit Flooring', 'email: subject names the invoice');
  ok(ke && !/[‒–—―]/.test(ke.text), 'email: no dashes');
  const oe = ep.drafts.find(d => d.client === 'Only Email');
  ok(oe && oe.emailCc === '' && /^Hi Only,/.test(oe.text), 'email: no accounts email, no cc');
  em.run('PXD_run');
  ep.drafts.forEach(d => em.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, d, '2026-12-19'));
  const eo = outboxOf(em).find(p => /Kieser/.test(titleOf ? (p.properties.Message.title[0].plain_text || p.properties.Message.title[0].text.content) : ''));
  ok(eo && eo.properties.Channel.select.name === 'Email' && eo.properties['Email to'].email === 'suszie@example.com.au' && text(eo, 'Email cc') === 'accounts@example.com.au', 'email: Outbox row has Channel Email, Email to and Email cc');
  ok(eo && eo.properties.Status.status.name === 'Drafted', 'email: still only a draft, waits for Dom');

  // Appointment confirmation, reminder, aftercare, site visit, review note
  const appt = dailyWorld([
    { name: 'Tess Booked', stage: 'Booked', keys: 'PXT-1796000010001', phone: '0400 300 100', address: '12 Reef Ct', suburb: 'Mermaid Waters', job: ['2026-12-23', '2026-12-24'], types: ['Flake'], contract: true, deposit: true },
    { name: 'Monty Monday', stage: 'Booked', keys: 'PXT-1796000010002', phone: '0400 300 200', job: ['2026-12-28'], talkOften: true, contract: true, deposit: true },
    { name: 'Quinn Quoted', stage: 'Quoted', keys: 'PXT-1796000010003', phone: '0400 300 300', job: ['2026-12-23'] },
    { name: 'Dee Nocontact', stage: 'Booked', keys: 'PXT-1796000010004', phone: '0400 300 400', job: ['2026-12-23'], dnc: true },
    { name: 'Rosemary Booked', stage: 'Booked', keys: 'PXT-1796000010005', phone: '0400 300 500', job: ['2026-12-23'] },
    { name: 'Lou Lost', stage: 'Lost', keys: 'PXT-1796000010006', phone: '0400 300 600', job: ['2026-12-23'] },
    { name: 'Emma Mailonly', stage: 'Booked', keys: 'PXT-1796000010007', email: 'emma@example.com', job: ['2026-12-23'], contract: true, deposit: true },
    { name: 'Paid Pete', stage: 'Done', keys: 'PXT-1796000010008', phone: '0400 300 800', job: ['2026-12-14'], finalPaid: true },
    { name: 'Vera Visit', stage: 'Lead', keys: 'PXT-1796000010009', phone: '0400 300 900', address: '5 Sun St' }
  ], []);
  appt.__events = [{ title: 'Site visit Vera Visit', start: '2026-12-21', end: '2026-12-21' }];
  let a1 = planFor(appt, '2026-12-19');
  const conf = a1.drafts.find(d => d.client === 'Tess Booked' && d.type === 'Appointment confirmation');
  ok(!!conf && /Just confirming your booking with us for Wednesday 23 December to Thursday 24 December at 12 Reef Ct, Mermaid Waters/.test(conf.text), 'confirm: Booked job ahead gets a confirmation with dates and address');
  ok(conf && /clear the area/.test(conf.text) && /power and water/.test(conf.text) && /pets and kids/.test(conf.text) && /reply here/.test(conf.text), 'confirm: prep asks and reply if anything changes');
  ok(conf && /Dom here from Poxit Flooring/.test(conf.text) && !/[\u2012-\u2015-]/.test(conf.text), 'confirm: intro for a new client and no dashes');
  const mon = a1.drafts.find(d => d.client === 'Monty Monday' && d.type === 'Appointment confirmation');
  ok(mon && !/Dom here/.test(mon.text), 'confirm: Talk often skips the intro');
  ok(!a1.drafts.some(d => /Quinn|Dee|Rosemary|Lou/.test(d.client) && /Appointment/.test(d.type)), 'confirm: not for Quoted, Do not contact, Rosemary or Lost rows');
  const em2 = a1.drafts.find(d => d.client === 'Emma Mailonly' && d.type === 'Appointment confirmation');
  ok(em2 && em2.channel === 'Email' && em2.emailTo === 'emma@example.com' && /Your Poxit Flooring booking/.test(em2.subject), 'confirm: no mobile but an email goes by email');
  ok(!a1.drafts.some(d => d.type === 'Appointment reminder'), 'remind: nothing before the day before');
  appt.run('PXD_run');
  a1.drafts.forEach(d => appt.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, d, '2026-12-19'));
  ok(!planFor(appt, '2026-12-20').drafts.some(d => d.type === 'Appointment confirmation'), 'confirm: drafted once, never again for the same start');
  const r22 = planFor(appt, '2026-12-22').drafts.find(d => d.client === 'Tess Booked' && d.type === 'Appointment reminder');
  ok(!!r22 && /Quick reminder we're starting tomorrow at 12 Reef Ct/.test(r22.text) && /in the morning/.test(r22.text), 'remind: day before, tomorrow, morning arrival');
  ok(!planFor(appt, '2026-12-25').drafts.some(d => d.client === 'Monty Monday' && d.type === 'Appointment reminder'), 'remind: Monday start not reminded on Friday');
  ok(!planFor(appt, '2026-12-26').drafts.some(d => d.client === 'Monty Monday' && d.type === 'Appointment reminder'), 'remind: Monday start not reminded on the Saturday any more');
  const r27 = planFor(appt, '2026-12-27').drafts.find(d => d.client === 'Monty Monday' && d.type === 'Appointment reminder');
  ok(!!r27 && /starting tomorrow/.test(r27.text) && r27.sendAt === '2026-12-27T16:00:00+10:00' && /at 4pm/.test(r27.why), 'remind: Monday start reminded on the Sunday, held until 4pm');
  const after = planFor(appt, '2026-12-24').drafts.find(d => d.client === 'Tess Booked' && d.type === 'Aftercare');
  ok(!!after && /thanks for having us out\. Your flake floor is all done/.test(after.text) && /24 hours/.test(after.text) && /72 hours before any heavy furniture, and 4 days before any cars/.test(after.text) && /full strength after 7 days/.test(after.text) && /final invoice is on its way/.test(after.text), 'aftercare: last job day thanks, care basics and invoice note');
  ok(!planFor(appt, '2026-12-23').drafts.some(d => d.client === 'Tess Booked' && d.type === 'Aftercare'), 'aftercare: not before the last day');

  // Refer a friend: mid job, signed homeowners only, never once the final invoice is raised
  const refRows = [
    { name: 'Fay Fourday', stage: 'In progress', keys: 'PXT-1796000020001', phone: '0400 300 101', job: ['2026-12-14', '2026-12-17'], contract: true, deposit: true },
    { name: 'Olly Oneday', stage: 'Booked', keys: 'PXT-1796000020002', phone: '0400 300 102', job: ['2026-12-15'], contract: true, deposit: true },
    { name: 'Uma Unsigned', stage: 'Booked', keys: 'PXT-1796000020003', phone: '0400 300 103', job: ['2026-12-14', '2026-12-17'], deposit: true },
    { name: 'Shiny Detailing', stage: 'In progress', keys: 'PXT-1796000020004', phone: '0400 300 104', job: ['2026-12-14', '2026-12-17'], contract: true, deposit: true },
    { name: 'Dee Nocontact', stage: 'In progress', keys: 'PXT-1796000020005', phone: '0400 300 105', job: ['2026-12-14', '2026-12-17'], contract: true, dnc: true },
    { name: 'Quinn Quoted', stage: 'Quoted', keys: 'PXT-1796000020006', phone: '0400 300 106', job: ['2026-12-14', '2026-12-17'], contract: true }
  ];
  const refW = dailyWorld(refRows, []);
  const refs = (day) => planFor(refW, day).drafts.filter(d => /auto referral/.test(d.why));
  ok(refs('2026-12-14').length === 0, 'referral: nothing on day one of a longer job');
  const r15 = refs('2026-12-15');
  ok(r15.map(d => d.client).sort().join() === 'Fay Fourday,Olly Oneday', 'referral: day two, and the day itself on a one day job. Not unsigned, business, Do not contact or Quoted (' + r15.map(d => d.client).join() + ')');
  const fay = r15.find(d => d.client === 'Fay Fourday');
  ok(fay && /Before I send your final invoice.*\$100 off, up to \$300/.test(fay.text) && /^Hey Fay, /.test(fay.text) && !/[\u2012-\u2015-]/.test(fay.text), 'referral: $100 a friend off the final, up to $300, no dashes');
  ok(fay && fay.type === 'Other' && fay.sendAt === '2026-12-15T10:00:00+10:00', 'referral: type Other so it always waits for Dom, timed 10am');
  ok(refs('2026-12-18').length === 0, 'referral: never after the last day');
  const refF = dailyWorld(refRows.slice(0, 1), [inv('INV-2026-590', 'PXT-1796000020001', 'Final', '15/12/2026', 4400, 4000, false)]);
  ok(!planFor(refF, '2026-12-15').drafts.some(d => /auto referral/.test(d.why)), 'referral: not once the final invoice is raised');
  refW.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, fay, '2026-12-15');
  ok(!refs('2026-12-16').some(d => d.client === 'Fay Fourday'), 'referral: once per job');
  const n17 = planFor(appt, '2026-12-17');
  ok(a1.drafts.some(d => d.client === 'Paid Pete' && d.type === 'Review request' && /Homeowner, so asked by default/.test(d.why)) && !n17.drafts.some(d => d.client === 'Paid Pete' && d.type === 'Review request'), 'review: a homeowner is asked by default, up to 7 days after the job, and only once');
  ok(!planFor(appt, '2026-12-16').notes.some(n => /Paid Pete: job finished/.test(n)), 'review note: not before 3 days');
  const vis = a1.drafts.find(d => d.client === 'Vera Visit' && d.type === 'Site visit confirmation');
  ok(!!vis && /Just confirming I'll come out on Monday 21 December to 5 Sun St to measure up/.test(vis.text), 'visit: calendar site visit within 3 days gets a confirmation');
  ok(!planFor(appt, '2026-12-17').drafts.some(d => d.type === 'Site visit confirmation'), 'visit: not more than 3 days out');
  ok(!planFor(appt, '2026-12-20').drafts.some(d => d.type === 'Site visit confirmation'), 'visit: drafted once only');

  // Write drafts, then make sure nothing repeats.
  pay.run('PXD_run'); // load
  const ctxToday = '2026-12-13';
  plan.drafts.forEach(d => pay.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, d, ctxToday));
  const ob = outboxOf(pay);
  ok(ob.length === plan.drafts.length && ob.every(p => p.properties.Status.status.name === 'Drafted'), 'outbox: drafts written with Status Drafted, never Approved or Sent');
  ok(ob.every(p => p.properties.Client.relation[0].id), 'outbox: every draft links its client row');
  ok(planFor(pay, '2026-12-13').drafts.filter(d => d.type === 'Payment reminder' && /Lee|Sam/.test(d.client)).length === 0, 'outbox: same day rerun drafts nothing again');
  ok(planFor(pay, '2026-12-25').drafts.filter(d => /Lee|Sam/.test(d.client)).length === 0, 'outbox: still Drafted, so no second reminder');
  ob.forEach(p => { p.properties.Status = { status: { name: 'Sent' } }; });
  ok(planFor(pay, '2026-12-17').drafts.filter(d => /Lee Payer/.test(d.client)).length === 0, 'outbox: sent 4 days ago, no repeat yet');
  ok(planFor(pay, '2026-12-20').drafts.filter(d => /Lee Payer/.test(d.client)).length === 1, 'outbox: sent 7 days ago and still unpaid, one new reminder');

  // Contract and deposit check, review, Care Plan, follow ups
  const life = dailyWorld([
    { name: 'Gate Both', stage: 'Quoted', keys: 'PXT-1796000002001', phone: '0400 200 100', job: ['2026-12-21', '2026-12-23'] },
    { name: 'Gate Contract', stage: 'Quoted', keys: 'PXT-1796000002002', phone: '0400 200 200', job: ['2026-12-20'], deposit: true },
    { name: 'Gate Clear', stage: 'Booked', keys: 'PXT-1796000002003', phone: '0400 200 300', job: ['2026-12-19'], deposit: true, contract: true },
    { name: 'Review Yes', stage: 'In progress', keys: 'PXT-1796000002004', phone: '0400 200 400', job: ['2026-12-14', '2026-12-16'], review: 'Approved', types: ['Flake'], photos: 'https://drive.google.com/folder/x', contract: true, deposit: true },
    { name: 'Review Not Asked', stage: 'In progress', keys: 'PXT-1796000002005', phone: '0400 200 500', job: ['2026-12-16'], contract: true, deposit: true },
    { name: 'Care Due', stage: 'Done', keys: 'PXT-1796000002006', phone: '0400 200 600', job: ['2026-02-10', '2026-02-12'], review: 'Received', types: ['Grind and seal'], talkOften: true },
    { name: 'Care Signed', stage: 'Done', keys: 'PXT-1796000002007', phone: '0400 200 700', job: ['2025-12-10'], carePlan: true },
    { name: 'Follow Me', stage: 'Quoted', keys: 'PXT-1796000002008', phone: '0400 200 800', sent: '2026-12-05', types: ['Epoxy'] },
    { name: 'Acme Gym (Jo Smith)', stage: 'Quoted', keys: 'PXT-1796000002009', sent: '2026-12-06' },
    { name: 'Rosemary Again', stage: 'Quoted', keys: 'PXT-1796000002010', phone: '0400 200 900', job: ['2026-12-18'] }
  ], [inv('INV-2026-600', 'PXT-1796000002001', 'Deposit', '10/12/2026', 4400, 440, false)]);
  plan = planFor(life, '2026-12-15');
  ok(!plan.drafts.some(d => d.client === 'Gate Both'), 'gate: not drafted more than 5 days before the start');
  plan = planFor(life, '2026-12-16');
  const both = plan.drafts.find(d => d.client === 'Gate Both');
  ok(!!both && /signed Work Contract back and the deposit \(\$440\.00\)/.test(both.text), 'gate: 5 days out asks for contract and deposit');
  const con = plan.drafts.find(d => d.client === 'Gate Contract');
  ok(!!con && /signed Work Contract back/.test(con.text) && !/deposit \(/.test(con.text), 'gate: deposit paid, asks only for the contract');
  ok(!plan.drafts.some(d => d.client === 'Gate Clear' && d.type === 'Contract and deposit'), 'gate: contract and deposit in, nothing drafted');
  ok(!plan.drafts.some(d => /Rosemary/.test(d.client)), 'gate: never Rosemary');
  const rev = plan.drafts.find(d => d.client === 'Review Yes' && d.type === 'Review request');
  ok(!!rev && rev.type === 'Review request' && /g\.page\/r\/CeyLbkWqNQ_hEBM\/review/.test(rev.text) && /flake floor/.test(rev.text), 'review: drafted on the completion day for an Approved client with the review link');
  ok(rev && rev.photo === 'https://drive.google.com/folder/x', 'review: photo link from the job card attached');
  ok(plan.drafts.some(d => d.client === 'Review Not Asked' && d.type === 'Review request'), 'review: a homeowner with Review blank is asked on the completion day');
  ok(!planFor(life, '2026-12-15').drafts.some(d => d.client === 'Review Yes' && d.type === 'Review request'), 'review: not drafted before the job finishes');
  const care = plan.drafts.find(d => d.client === 'Care Due');
  ok(!!care && care.type === 'Care Plan check in' && /^Hi Care, It's been 10 months/.test(care.text.replace("Hi Care, it", 'Hi Care, It')), 'care: Care Plan offer at 10 months; Talk often skips the intro');
  ok(!plan.drafts.some(d => d.client === 'Care Signed'), 'care: already on a Care Plan, nothing drafted');
  ok(!plan.drafts.some(d => d.type === 'Quote follow up') && plan.held.some(h => /Follow Me/.test(h)), 'follow ups: OFF by default, only listed as held');
  const on = planFor(life, '2026-12-16', { followUps: true });
  const fol = on.drafts.find(d => d.client === 'Follow Me');
  ok(!!fol && fol.text === "Hey Follow, just touching base on your epoxy floor quote. The calendar's starting to fill up, so let me know when suits and I'll lock in your dates. Cheers, Dom", 'follow ups: when switched on, drafts Dom\'s touching base text (22 Dec wording)');
  const ks = on.drafts.find(d => /Acme Gym/.test(d.client));
  ok(!!ks && /^Hey Jo,/.test(ks.text) && /No mobile on file/.test(ks.why), 'copy: business row greets the person in brackets; no mobile is flagged');

  // Copy rules over every draft
  const all = planFor(pay, '2026-12-13').drafts.concat(on.drafts, planFor(pay, '2026-12-21').drafts);
  ok(all.length >= 8, 'copy: checked ' + all.length + ' drafts');
  ok(all.every(d => !hasDash(d.text)), 'copy: no hyphens or dashes in any client text');
  ok(all.every(d => !/sorry|apolog|best price/i.test(d.text)), 'copy: no apologising, no "best price"');
  ok(all.every(d => !/bsb|account number|acc no|tfn|api key/i.test(d.text)), 'copy: no bank details, TFN or keys in any text');
  ok(all.every(d => /Thanks, Dom|Cheers, Dom/.test(d.text)), 'copy: every text signs off as Dom');
  ok(w2names(), 'copy: first names worked out from row titles');
  function w2names() {
    const f = life.run('PXD_firstName_');
    return f('Chris and Dana Sample') === 'Chris and Dana' && f('Acme Gym (Jo Smith)') === 'Jo' &&
      f('Kim Test (Shiny Detailing)') === 'Kim' && f('Pet Rescue League QLD (Max Ford)') === 'Max' &&
      f('Omar') === 'Omar' && f("B's Diner (Ivy Chen)") === 'Ivy';
  }

  // Calendar is the source of truth for dates when an event matches.
  const cal = dailyWorld([{ name: 'Robin Calendar', stage: 'Done', keys: 'PXT-1796000003001', phone: '0400 300 100', job: ['2026-12-01', '2026-12-02'] }],
    [inv('INV-2026-700', 'PXT-1796000003001', 'Final', '2/12/2026', 1000, 1000, false)]);
  const dates = cal.run('PXD_jobDates_')(clientsOf(cal)[0], [{ title: 'Robin Calendar flake garage', start: '2026-12-03', end: '2026-12-05' }], '2026-12-06');
  ok(dates.source === 'calendar' && dates.end === '2026-12-05' && dates.moved === true, 'calendar: matching event overrides the CRM job date');
  const p2 = cal.run('PXD_plan_')({ pages: clientsOf(cal), invoices: cal.run('PXD_invoiceList_')(cal.sheets.Invoices.getDataRange().getValues()),
    events: [{ title: 'Robin Calendar flake garage', start: '2026-12-03', end: '2026-12-05' }], outbox: [], today: '2026-12-07', settings: {} });
  ok(!p2.drafts.some(d => d.type === 'Payment reminder'), 'calendar: reminder waits for the calendar last day + 3 (5 Dec + 3 = 8 Dec)');

  // End to end through Apps Script entry points
  const e2e = dailyWorld([{ name: 'Lee Payer', stage: 'Done', keys: 'PXT-1796000001001', phone: '0400 100 100', total: 4400 }],
    [inv('INV-2026-500', 'PXT-1796000001001', 'Final', '10/12/2026', 4400, 4000, false)],
    [{ title: 'Lee Payer garage', start: '2026-01-05', end: '2026-01-06' }], { CRM_PAYMENTS: 'on' });
  const dry = e2e.run('PXD_dryRun()');
  ok(outboxOf(e2e).length === 0 && e2e.sheets['CRM Sync'].rows.some(r => /would draft/.test(r[1])), 'e2e: PXD_dryRun writes nothing, logs what it would draft (' + JSON.stringify(dry) + ')');
  const offW = dailyWorld([{ name: 'Lee Payer', stage: 'Done', keys: 'PXT-1796000001001', phone: '0400 100 100', total: 4400 }],
    [inv('INV-2026-500', 'PXT-1796000001001', 'Final', '10/12/2026', 4400, 4000, false)],
    [{ title: 'Lee Payer garage', start: '2026-01-05', end: '2026-01-06' }]);
  const offDry = offW.run('PXD_dryRun()');
  ok(offDry['Payment reminder'] === 0, 'e2e: payment reminders off by default now that Xero chases payments');
  const msg = e2e.run('PXD_setup()');
  ok(e2e.triggers.filter(t => t.fn === 'PXD_run').length === 1 && /OFF/.test(msg), 'e2e: setup installs one daily trigger and reports follow ups OFF');
  e2e.run('PXD_setup()');
  ok(e2e.triggers.filter(t => t.fn === 'PXD_run').length === 1, 'e2e: running setup twice still leaves one trigger');
})();

/* ================================================================== 4. phone app API (PoxitCrmApi.gs) */
(function apiTests() {
  const w = makeWorld({ sheets: {} });
  const post = b => JSON.parse(w.ctx.doPost({ postData: { contents: JSON.stringify(b) } }).getContent());
  const job = clientPage(w, { name: 'Api Person', stage: 'Quoted', keys: 'PXT-1796000004001', phone: '0400 400 100' });
  job.properties['First contact'] = { date: { start: '2026-06-01' } };
  job.properties['Care Plan check in'] = { date: { start: '2027-06-01' } };
  ok(post({ pin: 'nope', action: 'list' }).code === 'pin', 'api: wrong PIN refused');
  const list = post({ pin: '246810', action: 'list' });
  ok(list.status === 'ok' && list.jobs.length === 1 && list.jobs[0].firstContact.start === '2026-06-01' && list.jobs[0].careCheckIn.start === '2027-06-01', 'api: list returns First contact and Care Plan check in');
  const booked = post({ pin: '246810', action: 'update', id: job.id, changes: { stage: 'Booked' } });
  ok(booked.code === 'booking', 'api: can\'t book without contract and deposit');
  ok(post({ pin: '246810', action: 'update', id: job.id, changes: { depositPaid: true } }).job.depositPaid === false, 'api: the app can\'t tick Deposit paid');
  ok(post({ pin: '246810', action: 'update', id: job.id, changes: { firstContact: { start: '2020-01-01' } } }).job.firstContact.start === '2026-06-01', 'api: First contact is read only');
  ok(post({ pin: '246810', action: 'update', id: job.id, changes: { careCheckIn: { start: '2027-07-01' } } }).job.careCheckIn.start === '2027-07-01', 'api: Care Plan check in can be changed');
  const rose = post({ pin: '246810', action: 'create', fields: { client: 'Rosemary Somebody' } });
  ok(rose.job.doNotContact === true, 'api: a new Rosemary row is Do not contact');
  const dnc = clientPage(w, { name: 'Quiet One', dnc: true });
  const ob = w.notion.addPage(OUTBOX, { 'Message': title('x'), 'Status': { status: { name: 'Drafted' } }, 'Client': { relation: [{ id: dnc.id }] }, 'Text': rt('hi'), 'Send on': { date: { start: '2026-12-14' } } });
  ok(/Do not contact/.test(post({ pin: '246810', action: 'outboxSet', id: ob.id, status: 'Approved' }).message), 'api: can\'t approve a text to a Do not contact client');
  ok(post({ pin: '246810', action: 'outboxSet', id: ob.id, status: 'Sent' }).status === 'error', 'api: the app can\'t mark anything Sent');
})();

/* ================================================================== 5. API v2: money, job costing, leads */
(function apiV2Tests() {
  const INV_HEAD = ['Invoice No', 'Quote Ref', 'Quote Key', 'Client', 'Type', 'Invoice Date', 'Job Total (inc GST)', 'Amount Due (inc GST)', 'GST In Amount Due', 'Paid', 'Paid Date', 'Source', 'Entity', 'File ID'];
  const sheet1 = [newRow('PXT-1796000005001', 'Money Person', '01/12/2026', 'PXT-2026-901', 4500, { pdf: 'https://drive.google.com/file/d/quotepdf/view' })];
  const invoices = [INV_HEAD,
    ['INV-2026-901', 'PXT-2026-901', 'PXT-1796000005001', 'Money Person', 'Deposit', '01/12/2026', '4500', '500', '45.45', true, '02/12/2026', 'Quote tool', 'Company', 'fileid_deposit_000000000001'],
    ['INV-2026-902', 'PXT-2026-901', 'PXT-1796000005001', 'Money Person', 'Final', '11/12/2026', '4500', '4000', '363.64', 'FALSE', '', 'Quote tool', 'Company', 'fileid_final_00000000000002'],
    ['INV-2026-903', 'VOID PXT-2026-901', 'PXT-1796000005001', 'Money Person', 'Void', '05/12/2026', '4500', '450', '40.91', 'FALSE', '', 'Quote tool', 'Company', ''],
    ['INV-2026-904', 'PXT-2026-999', 'PXT-1796000009999', 'Other Person', 'Final', '05/12/2026', '100', '100', '9.09', true, '', 'Quote tool', 'Company', '']];
  const w = makeWorld({ sheets: { Sheet1: sheet1, Invoices: invoices } });
  const post = b => JSON.parse(w.ctx.doPost({ postData: { contents: JSON.stringify(Object.assign({ pin: '246810' }, b)) } }).getContent());
  const job = clientPage(w, { name: 'Money Person', stage: 'Done', keys: 'PXT-1796000005001', job: ['2026-12-10', '2026-12-11'] });
  job.properties['Real cost ex GST'] = { rollup: { type: 'number', number: 1883.38 } };
  job.properties['Travel and disposal fees ex GST'] = { number: 129.5 };
  const before = JSON.stringify(w.sheets.Invoices.rows);

  const m = post({ action: 'money', id: job.id });
  ok(m.status === 'ok' && m.invoices.length === 3, 'money: only this job\'s invoices (3 of 4 rows)');
  ok(m.invoices.find(v => v.no === 'INV-2026-903').void === true, 'money: Void invoice flagged');
  ok(m.invoicedInc === 4500 && m.paidInc === 500, 'money: invoiced and paid skip the Void invoice (' + m.invoicedInc + ', ' + m.paidInc + ')');
  ok(m.revenueEx === 4090.91, 'money: revenue ex GST from invoices = 4090.91 (' + m.revenueEx + ')');
  ok(m.invoices[0].link === 'https://drive.google.com/file/d/fileid_deposit_000000000001/view' && m.invoices[0].paidDate === '2026-12-02', 'money: invoice PDF link and paid date');
  ok(m.quotes.length === 1 && m.quotes[0].ref === 'PXT-2026-901' && m.quotes[0].pdf, 'money: quote with PDF link');
  ok(JSON.stringify(w.sheets.Invoices.rows) === before, 'money: the quote sheet is never changed');
  const all = post({ action: 'money' });
  ok(all.jobs[job.id] && all.jobs[job.id].revenueEx === 4090.91 && all.jobs[job.id].lastPaid === '2026-12-02', 'money: summary for every job');

  const list = post({ action: 'list' });
  ok(list.jobs[0].realCost === 1883.38 && list.jobs[0].feesEx === 129.5, 'list: real cost rollup and fees come through');
  ok(post({ action: 'update', id: job.id, changes: { realCost: 1 } }).job.realCost === 1883.38, 'update: real cost is read only');
  ok(post({ action: 'update', id: job.id, changes: { feesEx: 80 } }).job.feesEx === 80, 'update: fees can be set');

  const add = post({ action: 'costSave', jobId: job.id, fields: { line: 'Deep Agate flake 4 kg box', kind: 'Product', qty: 3, unit: 144, checked: true } });
  ok(add.status === 'ok' && add.line.cost === 432 && add.line.job[0].replace(/-/g, '') === job.id.replace(/-/g, ''), 'costs: add a line linked to the job');
  ok(post({ action: 'costSave', jobId: job.id, fields: { line: '' } }).status === 'error', 'costs: a line needs a name');
  ok(post({ action: 'costSave', jobId: job.id, fields: { line: 'x', qty: -1 } }).status === 'error', 'costs: negative qty refused');
  ok(post({ action: 'costSave', jobId: job.id, fields: { line: 'x', kind: 'Bogus' } }).status === 'error', 'costs: unknown kind refused');
  const other = clientPage(w, { name: 'Other Person', stage: 'Done' });
  post({ action: 'costSave', jobId: other.id, fields: { line: 'Other job line', qty: 1, unit: 5 } });
  const lines = post({ action: 'costs', id: job.id });
  ok(lines.lines.length === 1 && lines.lines[0].line === 'Deep Agate flake 4 kg box', 'costs: only this job\'s lines');
  const upd = post({ action: 'costSave', lineId: add.line.id, fields: { qty: 2.5, checked: false } });
  ok(upd.line.qty === 2.5 && upd.line.cost === 360 && upd.line.checked === false, 'costs: change qty and untick Checked');
  ok(!w.notion.calls.some(c => c.method === 'delete'), 'costs: nothing is ever deleted');

  const lead = post({ action: 'leadSave', fields: { name: 'Builder Bob', type: 'Builder', campaign: 'Builder outreach', platform: 'Email', handle: 'bob@example.com' } });
  ok(lead.status === 'ok' && lead.lead.status === 'Contacted' && lead.lead.sentBy === 'Dom' && lead.lead.contacted, 'leads: new lead defaults (Contacted, Sent by Dom, dated)');
  const rose = post({ action: 'leadSave', fields: { name: 'Rosemary Lead' } });
  ok(rose.lead.doNotContact === true, 'leads: Rosemary is always Do not contact');
  const out = post({ action: 'leadSave', id: lead.lead.id, fields: { status: 'Opted out' } });
  ok(out.lead.doNotContact === true && out.lead.optOut, 'leads: Opted out ticks Do not contact and dates it');
  ok(post({ action: 'leadSave', id: lead.lead.id, fields: { doNotContact: false } }).lead.doNotContact === true, 'leads: the app can\'t untick Do not contact');
  ok(post({ action: 'leads' }).leads.length === 2, 'leads: list');
  const fresh = post({ action: 'leadSave', fields: { name: 'Pat Manager', type: 'Property manager', campaign: 'Real estate outreach', phone: '0400 111 222' } });
  const conv = post({ action: 'leadConvert', id: fresh.lead.id });
  ok(conv.status === 'ok' && conv.job.stage === 'Lead' && conv.job.leadSource === 'Real estate' && conv.lead.status === 'Converted', 'leads: convert makes a CRM Lead and marks the lead Converted');
  const cp = w.notion.pages[conv.job.id.replace(/-/g, '')] || Object.values(w.notion.pages).find(p => p.id === conv.job.id);
  ok(cp.properties['Converted from lead'].relation[0].id === fresh.lead.id, 'leads: the new job links back to the lead');
  const conv2 = post({ action: 'leadConvert', id: lead.lead.id });
  const cp2 = Object.values(w.notion.pages).find(p => p.id === conv2.job.id);
  ok(cp2.properties['Do not contact'].checkbox === true, 'leads: converting an opted out lead keeps Do not contact');
})();

/* ================================================================== 6. stages move on their own (22 Dec) */
(function stageTests() {
  const w0 = makeWorld({ sheets: { Sheet1: [], Invoices: [INV_HEAD] } });
  const S = f => w0.run('PXC_stageFor_')(f);
  ok(S({ stage: 'Lead' }) === 'Lead', 'stage: a lead with nothing else stays a Lead');
  ok(S({ stage: 'Lead', visit: true }) === 'Site visit', 'stage: a site visit on the calendar > Site visit');
  ok(S({ stage: 'Site visit', hasQuote: true }) === 'Quoted', 'stage: quote sent > Quoted');
  ok(S({ stage: 'Quoted', hasQuote: true, depInvoice: true }) === 'Accepted', 'stage: deposit invoice raised > Accepted');
  ok(S({ stage: 'Accepted', depInvoice: true, depPaid: true }) === 'Accepted', 'stage: deposit paid but no signed contract stays Accepted');
  ok(S({ stage: 'Accepted', depInvoice: true, contract: true }) === 'Accepted', 'stage: contract signed but deposit unpaid stays Accepted');
  ok(S({ stage: 'Accepted', depInvoice: true, depPaid: true, contract: true }) === 'Booked', 'stage: contract signed and deposit paid > Booked');
  ok(S({ stage: 'Booked', depInvoice: true, depPaid: true, contract: true, hasDates: true, jobStarted: false }) === 'Booked', 'stage: booked job that has not started stays Booked');
  ok(S({ stage: 'Booked', depInvoice: true, depPaid: true, contract: true, hasDates: true, jobStarted: true }) === 'In progress', 'stage: job dates have started > In progress');
  ok(S({ stage: 'Accepted', depInvoice: true, depPaid: true, hasDates: true, jobStarted: true }) === 'In progress', 'stage: a job that started without the contract back still shows In progress');
  ok(S({ stage: 'Quoted', hasQuote: true, hasDates: true, jobStarted: true }) === 'Quoted', 'stage: a date alone never moves a quote that was not accepted');
  ok(S({ stage: 'In progress', depInvoice: true, finals: 1, finalsPaid: false, hasDates: true, jobStarted: true }) === 'Invoiced', 'stage: final invoice raised > Invoiced');
  ok(S({ stage: 'Invoiced', depInvoice: true, finals: 1, finalsPaid: true, hasDates: true, jobStarted: true }) === 'Paid', 'stage: final invoice paid > Paid');
  ok(S({ stage: 'Quoted', hasQuote: true, finals: 1, finalsPaid: false }) === 'Invoiced', 'stage: a final invoice with no dates on file > Invoiced');
  ok(S({ stage: 'Quoted', hasQuote: true, finals: 1, finalsPaid: false, hasDates: true, jobStarted: false }) === 'Accepted', 'stage: an invoice for the whole job before the start date works like a deposit invoice (Accepted)');
  ok(S({ stage: 'Quoted', hasQuote: true, finals: 1, finalsPaid: true, contract: true, hasDates: true, jobStarted: false }) === 'Booked', 'stage: paid up front with the contract signed, before the start > Booked');
  ok(S({ stage: 'Paid', hasQuote: true }) === 'Paid' && S({ stage: 'Booked', hasQuote: true }) === 'Booked', 'stage: never moves backwards');
  ok(S({ stage: 'Done', finalTick: true }) === 'Paid' && S({ stage: 'Done', finals: 1, finalsPaid: true }) === 'Paid', 'stage: old Done with the final paid > Paid');
  ok(S({ stage: 'Done', finals: 1, finalsPaid: false }) === 'Invoiced', 'stage: old Done with an unpaid final > Invoiced');
  ok(S({ stage: 'Done' }) === 'Done', 'stage: old Done with nothing to go on is left for Dom');
  ok(S({ stage: 'Lost', hasQuote: true }) === 'Lost' && S({ stage: 'Lost', depInvoice: true }) === 'Accepted', 'stage: Lost stays Lost unless a deposit invoice is raised');
  ok(S({ stage: '', hasQuote: true }) === 'Quoted', 'stage: a row with no stage gets one');

  const C = (t, ev, today) => w0.run('PXC_calendarFacts_')(t, ev, today);
  const evs = [{ title: 'Jonah Bightly - pool area - tinted sealer', start: '2026-12-14', end: '2026-12-16' },
    { title: 'Devon harish - pool area - tinted sealant', start: '2026-12-21', end: '2026-12-24' },
    { title: 'Arlo Testoni: site visit, paving', start: '2026-12-17', end: '2026-12-17' },
    { title: 'Morgan Hale - pool area grind and seal - 143m2', start: '2027-01-04', end: '2027-01-08' },
    { title: 'Call with Sample marketing', start: '2026-12-19', end: '2026-12-19' }];
  ok(C('Jonah Brightly', evs, '2026-12-22').jobStart === '2026-12-14', 'calendar: "Jonah Bightly" on the calendar still matches Jonah Brightly');
  ok(C('Devon Harrish', evs, '2026-12-22').jobStart === '2026-12-21' && C('Devon Harrish', evs, '2026-12-22').jobEnd === '2026-12-24', 'calendar: "Devon harish" matches Devon Harrish, with the job dates');
  ok(C('Arlo Testoni', evs, '2026-12-22').visit === true && !C('Arlo Testoni', evs, '2026-12-22').jobStart, 'calendar: a site visit is a visit, not a job');
  ok(C('Morgan Hale', evs, '2026-12-22').jobStart === '2027-01-04', 'calendar: a future job gives its start date');
  ok(!C('Morgan Bale', evs, '2026-12-22').jobStart && !C('Sample Smith', evs, '2026-12-22').jobStart && !C('Mary Hale', evs, '2026-12-22').jobStart, 'calendar: short surnames must match exactly and the first name must be there');
  ok(C('Shiny Detailing (Jonah Brightly)', evs, '2026-12-22').jobStart === '2026-12-14', 'calendar: business rows match on the person in brackets');

  // end to end through the 10 minute sync
  const w = makeWorld({ props: { CRM_SYNC_FROM: '01/12/2026' }, events: evs.concat([{ title: 'Vera Visit quote', start: '2026-12-23', end: '2026-12-23' }]), sheets: { Sheet1: [], Invoices: [INV_HEAD,
    inv('INV-2026-400', 'PXT-1796100000001', 'Deposit', '1/12/2026', 5000, 500, true),
    inv('INV-2026-401', 'PXT-1796100000002', 'Deposit', '9/12/2026', 8562, 856, true),
    inv('INV-2026-402', 'PXT-1796100000003', 'Deposit', '6/12/2026', 14135, 1413, true),
    inv('INV-2026-403', 'PXT-1796100000004', 'Final', '7/12/2026', 3100, 1550, false),
    inv('INV-2026-404', 'PXT-1796100000005', 'Final', '13/12/2026', 499, 499, true, true),
    inv('INV-2026-405', 'PXT-1796100000006', 'Final', '20/12/2026', 1600, 1600, false)] } });
  w.run('PXC_context_ = (function (orig) { return function () { var c = orig(); c.today = "2026-12-22"; return c; }; })(PXC_context_)');
  const mk = (name, stage, key, extra) => clientPage(w, Object.assign({ name, stage, keys: key, pdf: 'https://drive.google.com/q', sent: '2026-12-01' }, extra || {}));
  const jobA = mk('Jonah Brightly', 'Booked', 'PXT-1796100000001', { contract: true, deposit: true });
  const jobB = mk('Devon Harrish', 'Quoted', 'PXT-1796100000002');
  const hall = mk('Morgan Hale', 'Quoted', 'PXT-1796100000003', { contract: true });
  const oldDone = mk('Sandy Sample', 'Done', 'PXT-1796100000004');
  const vaz = mk('Mick Voided', 'Quoted', 'PXT-1796100000005');
  const nick = mk('Andy Upfront', 'Quoted', 'PXT-1796100000006', { contract: true, job: ['2026-12-29', '2026-12-30'] });
  const vera = clientPage(w, { name: 'Vera Visit', stage: 'Lead' });
  const lost = mk('Larry Lost', 'Lost', 'PXT-1796100000009');
  const r = w.run('PXC_syncAll()');
  const st = p => w.notion.pages[p.id].properties.Stage.status.name;
  ok(st(jobA) === 'In progress', 'sync stages: booked job whose calendar dates started > In progress (calendar name typo and all)');
  ok(st(jobB) === 'In progress' && w.notion.pages[jobB.id].properties['Job date'].date.start === '2026-12-21', 'sync stages: deposit paid and the job started > In progress, job date filled from the calendar');
  ok(st(hall) === 'Booked', 'sync stages: contract signed and deposit paid, starting 4 Jan > Booked');
  ok(st(oldDone) === 'Invoiced', 'sync stages: old Done with an unpaid final > Invoiced');
  ok(st(vaz) === 'Quoted', 'sync stages: a void invoice moves nothing');
  ok(st(nick) === 'Accepted', 'sync stages: invoiced up front for a job that starts next week > Accepted until it is paid');
  ok(st(vera) === 'Site visit', 'sync stages: lead with a visit on the calendar > Site visit');
  ok(st(lost) === 'Lost', 'sync stages: Lost left alone');
  ok(r.stages && r.stages.moved === 6, 'sync stages: run reports 6 moves (' + JSON.stringify(r.stages) + ')');
  const c1 = w.notion.calls.length;
  const r2 = w.run('PXC_syncAll()');
  ok(r2.stages.moved === 0 && w.notion.calls.slice(c1).filter(c => c.method === 'patch').length === 0, 'sync stages: second run moves nothing');
  // the final gets paid, and the up front invoice gets paid
  w.sheets.Invoices.rows[4][9] = 'TRUE'; w.sheets.Invoices.rows[6][9] = 'TRUE';
  w.run('PXC_syncAll()');
  ok(st(oldDone) === 'Paid', 'sync stages: final ticked Paid in the sheet > Paid');
  ok(st(nick) === 'Booked', 'sync stages: up front invoice paid with the contract signed > Booked');
  // calendar not authorised: stages still move from invoices and the CRM job date
  const w2 = makeWorld({ props: { CRM_SYNC_FROM: '01/12/2026' }, sheets: { Sheet1: [], Invoices: [INV_HEAD, inv('INV-2026-500', 'PXT-1796200000001', 'Deposit', '1/12/2026', 5000, 500, true)] } });
  w2.run('CalendarApp.getCalendarById = function () { throw new Error("You do not have permission to call CalendarApp.getCalendarById"); }');
  w2.run('PXC_context_ = (function (orig) { return function () { var c = orig(); c.today = "2026-12-22"; return c; }; })(PXC_context_)');
  const nc = clientPage(w2, { name: 'Nora Nocal', stage: 'Quoted', keys: 'PXT-1796200000001', pdf: 'https://drive.google.com/q', contract: true, job: ['2026-12-20', '2026-12-23'] });
  const r3 = w2.run('PXC_syncAll()');
  ok(w2.notion.pages[nc.id].properties.Stage.status.name === 'In progress' && r3.stages.calendar === 'not available', 'sync stages: with no calendar access it still runs, using invoices and the CRM job date');
})();

/* ================================================================== 6. stage 2 rules: follow up rhythm, Lost, 4pm reminder, Christmas, reviews, check ins, calendar */
(function stage2Tests() {
  const T = '2026-12-16';
  const run = (w, today, settings, outbox, proof, events) => w.run('PXD_plan_')({ pages: JSON.parse(JSON.stringify(clientsOf(w))), invoices: [], events: events || [],
    outbox: outbox || [], today, settings: Object.assign({ followUps: true, payDays: 3, gateDays: 7 }, settings || {}), proof });
  const full = (w, n) => clientsOf(w).find(p => titleOf(p) === n).id;
  const sid = (w, n) => w.run('PXD_shortId_')(full(w, n));
  const fu = (plan, n) => plan.drafts.filter(d => d.client === n && d.type === 'Quote follow up');

  const w = dailyWorld([
    { name: 'Fay Fourteen', stage: 'Quoted', keys: 'PXT-1796000009001', phone: '0400 900 001', sent: '2026-11-26', types: ['Epoxy'] },
    { name: 'Tom Two', stage: 'Quoted', keys: 'PXT-1796000009002', phone: '0400 900 002', sent: '2026-12-14' },
    { name: 'Hal Held', stage: 'Quoted', keys: 'PXT-1796000009003', phone: '0400 900 003', sent: '2026-12-01', next: '2026-12-30' },
    { name: 'Nina Ninety', stage: 'Quoted', keys: 'PXT-1796000009004', phone: '0400 900 004', sent: '2026-09-10' },
    { name: 'Olga Old', stage: 'Quoted', keys: 'PXT-1796000009005', phone: '0400 900 005', sent: '2026-05-01' },
    { name: 'Noel Noproof', stage: 'Quoted', keys: 'PXT-1796000009006', phone: '0400 900 006', email: 'noel@example.com', sent: '2026-12-01' }
  ]);
  const p1 = run(w, T);
  const fay = fu(p1, 'Fay Fourteen')[0];
  ok(fu(p1, 'Fay Fourteen').length === 1 && /\[auto follow \w+ d14\]/.test(fay.why) && /day 14 follow up/.test(fay.why) && /just touching base on your epoxy floor quote/.test(fay.text), 'rhythm: 20 days after the quote, one follow up for day 14 in Dom\'s wording');
  ok(fu(p1, 'Tom Two').length === 0, 'rhythm: nothing before day 3');
  ok(fu(p1, 'Hal Held').length === 0 && p1.held.some(h => /Hal Held: follow up held until 30 Dec/.test(h)), 'rhythm: Next follow up on the row holds it');
  ok(fu(p1, 'Nina Ninety').length === 1 && /d90\]/.test(fu(p1, 'Nina Ninety')[0].why) && !p1.lost.some(l => l.client === 'Nina Ninety'), 'rhythm: past 90 days gets its last message first, not Lost yet');
  ok(p1.lost.some(l => l.client === 'Olga Old' && /Too old for a last message/.test(l.why)) && fu(p1, 'Olga Old').length === 0, 'lost: over 180 days goes straight to Lost with no message');
  const sentRow = { why: 'x [auto follow ' + sid(w, 'Fay Fourteen') + ' d14]', status: 'Sent', sendOn: '2026-12-16' };
  ok(fu(run(w, '2026-12-17', {}, [sentRow]), 'Fay Fourteen').length === 0, 'rhythm: the same day is never drafted twice');
  const d30 = fu(run(w, '2026-12-27', { newCopy: true }, [sentRow]), 'Fay Fourteen');
  ok(d30.length === 1 && /d30\]/.test(d30[0].why) && /has just run past its 30 days/.test(d30[0].text), 'rhythm: with the new wording on, the next one comes at day 30 in its own words');
  const same30 = run(w, '2026-12-27', {}, [sentRow]);
  ok(fu(same30, 'Fay Fourteen').length === 0 && same30.held.some(h => /Fay Fourteen: day 30 follow up not drafted\. They have had the one approved follow up line already/.test(h)), 'rhythm: with only the one approved line, nobody is sent that same line a second time');
  const at97 = run(w, '2027-03-03', {}, [sentRow]), at96 = run(w, '2027-03-02', {}, [sentRow]);
  ok(at97.lost.some(l => l.client === 'Fay Fourteen' && /Followed up, no booking/.test(l.why)) && !at96.lost.some(l => l.client === 'Fay Fourteen') && fu(at97, 'Fay Fourteen').length === 0, 'lost: with only the one line, the quote still goes to Lost 97 days after it was sent');
  ok(!run(w, '2027-03-03', {}, [sentRow, { why: '[auto follow ' + sid(w, 'Fay Fourteen') + ' d60]', status: 'Drafted', sendOn: '2027-01-25' }]).lost.some(l => l.client === 'Fay Fourteen'), 'lost: never while a follow up is still waiting in the Outbox');
  const heldLate = run(w, '2026-12-16', {}, [{ why: '[auto follow ' + sid(w, 'Hal Held') + ' d90]', status: 'Sent', sendOn: '2026-12-01' }]);
  ok(!heldLate.lost.some(l => l.client === 'Hal Held') && heldLate.held.some(h => /Hal Held: follow up held until 30 Dec/.test(h)), 'lost: a Next follow up date on the row holds Lost as well as messages');
  ok(fu(run(w, T, {}, [{ why: '[auto follow ' + sid(w, 'Fay Fourteen') + ' 2026-12-10]', status: 'Drafted', sendOn: '2026-12-10' }]), 'Fay Fourteen').length === 0, 'rhythm: a follow up still waiting in the Outbox blocks the next one');
  const finalSent = [{ why: '[auto follow ' + sid(w, 'Nina Ninety') + ' d90]', status: 'Sent', sendOn: '2026-12-08' }];
  ok(run(w, T, {}, finalSent).lost.some(l => l.client === 'Nina Ninety'), 'lost: a week after the day 90 message with no booking');
  ok(!run(w, '2026-12-12', {}, finalSent).lost.some(l => l.client === 'Nina Ninety'), 'lost: not inside the week');
  const off = run(w, T, { followUps: false }, finalSent);
  ok(off.lost.length === 0 && off.drafts.every(d => d.type !== 'Quote follow up') && off.held.some(h => /Fay Fourteen: quote follow up would be drafted/.test(h)), 'follow ups off: nothing drafted, nothing set to Lost');
  const nc = fu(run(w, T, { newCopy: true }), 'Fay Fourteen')[0];
  ok(/locking in jobs for the next few weeks/.test(nc.text) && !hasDash(nc.text), 'new wording: day 14 has its own line once CRM_NEW_COPY is on');
  ok([3, 7, 14, 30, 60, 90].every(n => { const t = w.run('PXD_followStepText_')({ first: 'Sam' }, clientsOf(w)[0], n); return /^Hey Sam, /.test(t) && /Cheers, Dom$/.test(t) && !hasDash(t); }), 'new wording: every day\'s line greets by name, signs off, no dashes');
  const proof = {}; proof[full(w, 'Noel Noproof')] = '';
  const np = run(w, T, {}, [], proof);
  ok(fu(np, 'Noel Noproof').length === 0 && np.held.some(h => /Noel Noproof: no sent email found for this quote/.test(h)), 'proof: no sent email means no follow up, only a note');
  proof[full(w, 'Noel Noproof')] = '2026-12-09';
  const wp = fu(run(w, T, {}, [], proof), 'Noel Noproof');
  ok(wp.length === 1 && /Quote sent 9 Dec, day 7 follow up/.test(wp[0].why), 'proof: counted from the day the quote was emailed, not the day the PDF was made');

  const w2 = dailyWorld([
    { name: 'Rita Homeowner', stage: 'In progress', keys: 'PXT-1796000009101', phone: '0400 910 001', job: ['2026-12-14', '2026-12-16'], types: ['Flake'], contract: true, deposit: true },
    { name: 'Bizco Pty Ltd (Sam)', stage: 'In progress', keys: 'PXT-1796000009102', phone: '0400 910 002', job: ['2026-12-16'], contract: true, deposit: true },
    { name: 'Rhea Received', stage: 'Paid', keys: 'PXT-1796000009103', phone: '0400 910 003', job: ['2026-12-12'], review: 'Received', finalPaid: true },
    { name: 'Quin Quarter', stage: 'Paid', keys: 'PXT-1796000009104', phone: '0400 910 004', job: ['2026-09-10', '2026-09-12'], finalPaid: true, review: 'Received', types: ['Grind and seal'] },
    { name: 'Cara Tenmonths', stage: 'Paid', keys: 'PXT-1796000009105', phone: '0400 910 005', job: ['2026-02-10', '2026-02-12'], finalPaid: true, review: 'Received' },
    { name: 'Bo Booked', stage: 'Booked', keys: 'PXT-1796000009106', phone: '0400 910 006', job: ['2027-01-04', '2027-01-06'], contract: true, deposit: true, types: ['Epoxy'] }
  ]);
  const q1 = run(w2, T);
  const rv = q1.drafts.find(d => d.client === 'Rita Homeowner' && d.type === 'Review request');
  ok(!!rv && /Homeowner, so asked by default/.test(rv.why) && /g\.page\/r\//.test(rv.text), 'review: every homeowner is asked on the completion day');
  ok(!q1.drafts.some(d => /Bizco/.test(d.client) && d.type === 'Review request') && q1.notes.some(n => /Bizco.*Business client/.test(n)), 'review: a business is only asked when Review is Approved');
  // found by the rehearsal on the real records, 23 Dec: a past calendar entry with the client's name is not a finished job
  const w3 = dailyWorld([
    { name: 'Vera Visited', stage: 'Quoted', keys: 'PXT-1796000009401', phone: '0400 940 001', sent: '2026-12-13', types: ['Grind and seal'] },
    { name: 'Lena Lead', stage: 'Site visit', keys: 'PXT-1796000009402', phone: '0400 940 002' },
    { name: 'Bo Booked', stage: 'Booked', keys: 'PXT-1796000009403', phone: '0400 940 003', contract: true, deposit: true },
    { name: 'Ida Inprogress', stage: 'In progress', keys: 'PXT-1796000009404', phone: '0400 940 004', types: ['Flake'] },
    { name: 'Dana Double', stage: 'Quoted', keys: 'PXT-1796000009405', phone: '0400 940 005', sent: '2026-12-01', types: ['Grind and seal'] },
    { name: 'Dana Double', stage: 'Quoted', keys: 'PXT-1796000009406', phone: '+61 400 940 005', sent: '2026-12-01' },
    { name: 'Emma Emailonly', stage: 'Quoted', keys: 'PXT-1796000009407', email: 'Emma@Example.com', sent: '2026-12-01' },
    { name: 'Emma Emailonly', stage: 'Quoted', keys: 'PXT-1796000009408', email: 'emma@example.com', sent: '2026-12-01' }
  ]);
  const visits = ['Vera Visited', 'Lena Lead', 'Bo Booked', 'Ida Inprogress'].map(n => ({ title: n + ', site look', start: '2026-12-18', end: '2026-12-18' }));
  const r3 = run(w3, '2026-12-23', {}, [], undefined, visits);
  const asked3 = r3.drafts.filter(d => d.type === 'Review request').map(d => d.client);
  ok(asked3.length === 1 && asked3[0] === 'Ida Inprogress', 'review: a Lead, Quoted or Booked client with a past calendar entry (a site visit) is NOT asked for a review, only a job that was done');
  ok(!run(w3, '2026-12-23', { newCopy: true }, [{ why: '[auto review ' + sid(w3, 'Vera Visited') + ']', status: 'Sent', sendOn: '2026-12-18' }], undefined, visits).drafts.some(d => d.client === 'Vera Visited' && d.type === 'Review request'), 'review nudge: never for a client whose job has not been done');
  const dd = fu(r3, 'Dana Double'), ee = fu(r3, 'Emma Emailonly');
  ok(dd.length === 1 && ee.length === 1 && r3.held.filter(h => /has the same phone or email and already has one today\. Merge the two rows\./.test(h)).length === 2, 'follow ups: a person on two rows gets one follow up, not two (matched by phone or by email)');
  const ids3 = clientsOf(w3).filter(p => titleOf(p) === 'Dana Double').map(p => w3.run('PXD_shortId_')(p.id));
  const waiting = run(w3, '2026-12-23', {}, [{ why: '[auto follow ' + ids3[0] + ' d14]', status: 'Drafted', sendOn: '2026-12-22', sendTo: '0400 940 005' }]);
  ok(fu(waiting, 'Dana Double').length === 0 && waiting.held.some(h => /Dana Double: no follow up drafted\. Another row with the same phone or email has a follow up waiting/.test(h)), 'follow ups: the second row gets none while the first row\'s follow up is still waiting in the Outbox');
  ok(w3.run('PXD_contactKey_')('0400 940 005', '') === w3.run('PXD_contactKey_')('+61 400 940 005', 'x@y.z') && w3.run('PXD_contactKey_')('', ' A@B.com ') === 'ea@b.com' && w3.run('PXD_contactKey_')('', '') === '', 'contact key: the same mobile in any format is one person, email when there is no phone');
  const asked = n => [{ why: '[auto review ' + sid(w2, n) + ']', status: 'Sent', sendOn: '2026-12-16' }];
  const n4off = run(w2, '2026-12-20', {}, asked('Rita Homeowner'));
  ok(!n4off.drafts.some(d => /n4\]/.test(d.why)) && n4off.held.some(h => /Rita Homeowner: review nudge \(day 4\)/.test(h)), 'review nudge: waits until the new wording is approved');
  const n4 = run(w2, '2026-12-20', { newCopy: true }, asked('Rita Homeowner')).drafts.find(d => /n4\]/.test(d.why));
  ok(!!n4 && n4.client === 'Rita Homeowner' && /hope you're loving the new flake floor/.test(n4.text) && !hasDash(n4.text.replace(/https:\S+/, '')), 'review nudge: day 4 once the request has been sent');
  const n10 = run(w2, '2026-12-26', { newCopy: true }, asked('Rita Homeowner').concat([{ why: '[auto review ' + sid(w2, 'Rita Homeowner') + ' n4]', status: 'Sent', sendOn: '2026-12-20' }])).drafts.filter(d => d.client === 'Rita Homeowner' && d.type === 'Review request');
  ok(n10.length === 1 && /n10\]/.test(n10[0].why) && /last one from me/.test(n10[0].text), 'review nudge: day 10 is the last');
  ok(!run(w2, '2026-12-16', { newCopy: true }, asked('Rhea Received')).drafts.some(d => d.client === 'Rhea Received'), 'review nudge: Review set to Received stops them');
  ok(q1.held.some(h => /Quin Quarter: 3 month check in is due, but there is no news line yet/.test(h)) && !q1.drafts.some(d => d.client === 'Quin Quarter'), 'check in: due at 3 months but held with no news line');
  const ci = run(w2, T, { newCopy: true, news: 'We now do microcement and spraycrete' }).drafts.find(d => d.client === 'Quin Quarter');
  ok(!!ci && ci.type === 'Care Plan check in' && /\[auto checkin \w+ m3\]/.test(ci.why) && /We now do microcement and spraycrete\. Got another area/.test(ci.text) && !hasDash(ci.text), 'check in: every 3 months, carrying the news line');
  const care10 = q1.drafts.find(d => d.client === 'Cara Tenmonths');
  ok(!!care10 && /It's been 10 months since we did your floor/.test(care10.text) && /10 months since the job/.test(care10.why), 'care: the Care Plan offer goes at 10 months');
  ok(q1.events.length === 1 && q1.events[0].title === 'Bo Booked - epoxy floor (CONFIRMED)' && q1.events[0].start === '2027-01-04' && q1.events[0].end === '2027-01-06', 'calendar: a Booked job with dates only in the CRM gets a calendar event');
  ok(run(w2, T, {}, [], undefined, [{ title: 'Bo Booked epoxy', start: '2027-01-04', end: '2027-01-06' }]).events.length === 0, 'calendar: nothing made when the event is already there');
  ok(!run(w2, '2027-01-02').drafts.some(d => d.client === 'Bo Booked' && d.type === 'Appointment reminder'), 'remind: Monday 4 Jan start, nothing on the Saturday');
  const sun = run(w2, '2027-01-03').drafts.find(d => d.client === 'Bo Booked' && d.type === 'Appointment reminder');
  ok(!!sun && sun.sendAt === '2027-01-03T16:00:00+10:00' && /starting tomorrow/.test(sun.text), 'remind: Monday 4 Jan start is reminded Sunday 3 Jan at 4pm');
  const xmas = run(w2, '2026-12-25', { newCopy: true, news: 'x' });
  ok(xmas.drafts.length === 0 && xmas.lost.length === 0 && xmas.events.length === 0 && /Christmas Day/.test(xmas.notes[0]), 'Christmas Day: nothing is drafted');

  // through the real daily run: Lost is written to the row and the calendar event is made
  const iso = d => d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const live = dailyWorld([
    { name: 'Stale Quote', stage: 'Quoted', keys: 'PXT-1796000009201', phone: '0400 920 001', sent: plus(-400) },
    { name: 'Ivy Incrm', stage: 'Booked', keys: 'PXT-1796000009202', phone: '0400 920 002', job: [plus(12), plus(13)], contract: true, deposit: true, types: ['Flake'] }
  ], [], [], { CRM_FOLLOWUPS: 'on', CRM_FOLLOW_PROOF: 'off' });
  const counts = live.run('PXD_run()');
  const isXmas = /-12-25$/.test(plus(0));
  const stage = n => clientsOf(live).find(p => titleOf(p) === n).properties.Stage.status.name;
  const made = live.run('PXD_calendarEvents_')('x', plus(0)).filter(e => /Ivy Incrm/.test(e.title));
  ok(isXmas ? stage('Stale Quote') === 'Quoted' : (stage('Stale Quote') === 'Lost' && counts.lost === 1), 'daily run: an old dead quote is set to Lost on the row');
  ok(isXmas ? made.length === 0 : (made.length === 1 && made[0].title === 'Ivy Incrm - flake floor (CONFIRMED)' && made[0].start === plus(12) && made[0].end === plus(13)), 'daily run: the job event is made in the calendar, first to last day');
  live.run('PXD_run()');
  ok(live.run('PXD_calendarEvents_')('x', plus(0)).filter(e => /Ivy Incrm/.test(e.title)).length === (isXmas ? 0 : 1), 'daily run: the next morning does not make the job event a second time');
  const ev = { title: 'Far Away - epoxy floor (CONFIRMED)', start: plus(200), end: plus(201) };
  live.run('PXD_createEvent_')('x', ev); live.run('PXD_createEvent_')('x', ev);
  ok(live.run('PXD_calendarEvents_')('x', plus(0)).filter(e => /Far Away/.test(e.title)).length === 1, 'calendar: the same job event is never made twice, even when asked twice');
  const far = dailyWorld([{ name: 'Yara Nextyear', stage: 'Booked', keys: 'PXT-1796000009203', phone: '0400 920 003', job: ['2028-03-01', '2028-03-02'], contract: true, deposit: true }]);
  ok(run(far, T).events.length === 0 && run(far, '2027-03-01').events.length === 1 && live.run('PXD.CALENDAR_AHEAD') >= 365, 'calendar: the daily run reads a full year ahead, and leaves a job further out than that for later');
  const again = live.run('PXD_run()');
  ok(isXmas || (again.calendar === 0 && live.run('PXD_calendarEvents_')('x', plus(0)).filter(e => /Ivy Incrm/.test(e.title)).length === 1), 'daily run: the event is not made twice');
})();

/* ================================================================== 7. sending: emails from the script, texts handed to the Mac */
(function senderTests() {
  const KEY = 'sender-key-0123456789-abcdef';
  const NOW = '2026-12-28T09:00:00+10:00';
  const row = o => Object.assign({ id: 'r' + Math.random().toString(16).slice(2), status: 'Approved', channel: 'Text', sendTo: '0400 111 222', emailTo: '', emailCc: '', subject: '', text: 'Hi there', why: 'Booked, contract signed and deposit paid. [auto confirm abcd1234]', type: 'Appointment confirmation', message: 'Appointment confirmation: Ann', sendOn: '2026-12-28', clientIds: ['c1'] }, o);
  const w = makeWorld({ sheets: {}, props: { CRM_SENDER_KEY: KEY } });
  const plan = (rows, settings, blocked, now) => w.run('CSND_plan_')({ rows, now: now || NOW, settings: Object.assign({ send: true, autoFrom: '' }, settings || {}), blocked: blocked || {} });

  // ---- the plan: what may go, what is flagged, what waits
  ok(w.run('CSND_mobile_')('0400 111 222') === '+61400111222' && w.run('CSND_mobile_')('+61 491 570 156') === '+61491570156' && w.run('CSND_mobile_')('61412345678') === '+61412345678', 'mobile: 04, +61 4 and 61 4 forms all become +614');
  ok(w.run('CSND_mobile_')('07 5550 0123') === '' && w.run('CSND_mobile_')('') === '' && w.run('CSND_mobile_')('0400 111 22') === '', 'mobile: a landline, a blank and a short number are not mobiles');
  const p1 = plan([row({ id: 'a' }), row({ id: 'b', sendOn: '2026-12-28T16:00:00+10:00' }), row({ id: 'c', channel: 'Email', emailTo: 'x@example.com', subject: 'Hello' }), row({ id: 'd', status: 'Drafted' })]);
  ok(p1.texts.length === 1 && p1.texts[0].id === 'a' && p1.texts[0].to === '+61400111222', 'send: an approved text that is due goes to the Mac with the number in +61 form');
  ok(!p1.texts.some(t => t.id === 'b') && plan([row({ id: 'b', sendOn: '2026-12-28T16:00:00+10:00' })], {}, {}, '2026-12-28T16:00:05+10:00').texts.length === 1, 'send: a 4pm reminder waits until 4pm');
  ok(p1.emails.length === 1 && p1.emails[0].id === 'c' && p1.approve.length === 0, 'send: an approved email goes from the script; a draft is never sent or approved by itself');
  ok(plan([row({ id: 'a' })], { send: false }).texts.length === 0, 'send: nothing goes while CRM_SEND is off');
  const land = plan([row({ id: 'l', sendTo: '07 5550 0123' }), row({ id: 'n', sendTo: '' }), row({ id: 'e', channel: 'Email', emailTo: '' }), row({ id: 'm', text: '  ' })]);
  ok(land.texts.length === 0 && land.emails.length === 0 && land.flag.length === 4 && /^LANDLINE: 07 5550 0123 cannot take a text/.test(land.flag[0].why) && /^NO NUMBER/.test(land.flag[1].why) && /^NO EMAIL/.test(land.flag[2].why) && /^EMPTY/.test(land.flag[3].why), 'send: landline, no number, no email and no text are flagged, never sent');
  ok(plan([row({ id: 'x' })], {}, { c1: true }).flag[0].why.indexOf('DO NOT CONTACT') === 0, 'send: a Do not contact client is flagged, never sent');
  const never = plan([row({ id: 'nv', never: true, clientIds: [] })]);
  ok(never.texts.length === 0 && /^DO NOT CONTACT/.test(never.flag[0].why), 'send: a name on the never contact list is stopped even on a hand made row with no client linked');
  const gone = plan([row({ id: 'gone' }), row({ id: 'fine', clientIds: ['c2'] })], {}, { c1: 'missing' });
  ok(gone.texts.length === 1 && gone.texts[0].id === 'fine' && /^NO CLIENT/.test(gone.flag[0].why), 'send: a message whose client row cannot be read is held back, and everyone else\'s still go');
  ok(plan([row({ id: 'f', status: 'Drafted', sendTo: '07 5550 0123', why: 'LANDLINE: 07 5550 0123 cannot take a text. Switch it to email or call. || Quote sent 13 Dec' })]).flag.length === 0, 'send: a row already flagged is not flagged again');
  const late = plan([row({ id: 'late', sendOn: '2027-01-03T16:00:00+10:00' })], {}, {}, '2027-01-04T07:30:00+10:00');
  ok(late.texts.length === 0 && late.flag.length === 1 && /^TOO LATE: this was due at 16:00 on 2027-01-03/.test(late.flag[0].why), 'late: a 4pm reminder is not sent the next morning, it is flagged TOO LATE');
  ok(plan([row({ id: 'ok', sendOn: '2027-01-03T16:00:00+10:00' })], {}, {}, '2027-01-03T19:20:00+10:00').texts.length === 1, 'late: the same reminder still goes up to 4 hours late');
  ok(plan([row({ id: 'days', sendOn: '2026-12-22' })]).texts.length === 1, 'late: a message with a day and no set time still goes days later (the six waiting now)');
  const AUTO = { autoFrom: '2026-12-29' }, AT = '2026-12-29T07:40:00+10:00', d = o => row(Object.assign({ status: 'Drafted', sendOn: '2026-12-29' }, o));
  const auto = plan([d({ id: 'new' }), d({ id: 'old', sendOn: '2026-12-24' }), d({ id: 'bad', sendTo: '07 5550 0123' }), d({ id: 'failed', why: 'SEND FAILED: not delivered || x [auto confirm abcd1234]' }),
    d({ id: 'hand', why: 'Written by hand for Dom' }), d({ id: 'other', type: 'Other' }), d({ id: 'undeliv', why: 'NOT DELIVERED: sent 9:02 am, not delivered after 3 hours. Call them, or approve it again to resend. || x [auto confirm abcd1234]' })], AUTO, {}, AT);
  ok(auto.approve.length === 1 && auto.approve[0] === 'new', 'automatic: only clean drafts made by the daily rules and dated from the set day are approved');
  ok(plan([d({ id: 'new' })], { autoFrom: '' }, {}, AT).approve.length === 0 && plan([d({ id: 'new' })], AUTO, {}, '2026-12-28T09:00:00+10:00').approve.length === 0, 'automatic: off unless a date is set, and not before that date');
  const xm = plan([row({ id: 'a', sendOn: '2026-12-24' })], { autoFrom: '2026-12-20' }, {}, '2026-12-25T10:00:00+10:00');
  ok(xm.texts.length === 0 && xm.approve.length === 0 && xm.flag.length === 0 && /Christmas Day/.test(xm.note), 'Christmas Day: nothing is sent, approved or changed');
  ok(plan(Array.from({ length: 9 }, (_, i) => row({ id: 't' + i }))).texts.length === 5, 'send: at most 5 texts are handed over at a time');
  const early = plan([row({ id: 'a' }), row({ id: 'c', channel: 'Email', emailTo: 'x@example.com' })], {}, {}, '2026-12-28T06:50:00+10:00');
  ok(early.texts.length === 0 && early.emails.length === 0 && /Outside sending hours/.test(early.note) && plan([row({ id: 'a' })], {}, {}, '2026-12-28T07:30:00+10:00').texts.length === 1 && plan([row({ id: 'a' })], {}, {}, '2026-12-28T19:31:00+10:00').texts.length === 0, 'send: nothing goes to a client before 7:30am or after 7:30pm');
  ok(plan([row({ id: 'a' })], { hours: '06:00-21:00' }, {}, '2026-12-28T06:50:00+10:00').texts.length === 1, 'send: the hours can be changed');
  ok(w.run('CSND_unflag_')('SEND FAILED: Invalid address: a.b@c.com.au || Booked. [auto confirm x]') === 'Booked. [auto confirm x]' && w.run('CSND_unflag_')('Booked. Paid in full || not a flag') === 'Booked. Paid in full || not a flag', 'flag: the reason comes off cleanly, and text that is not a flag is left alone');
  ok(!/PX[CDIA]_/.test(fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'PoxitCrmSender.gs'), 'utf8')), 'sender file only uses the app script helpers (it lives in the Poxit CRM API project)');

  // ---- through the web entry and the 10 minute run, on the real clock
  const iso = dt => dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2);
  const plus = n => { const dt = new Date(); dt.setDate(dt.getDate() + n); return iso(dt); };
  const isXmas = /-12-25$/.test(plus(0));
  const post = b => JSON.parse(w.ctx.doPost({ postData: { contents: JSON.stringify(b) } }).getContent());
  const ann = clientPage(w, { name: 'Ann Texted', stage: 'Booked', keys: 'PXT-1796000009301', phone: '0400 930 001' });
  const dnc = clientPage(w, { name: 'Dee Donot', stage: 'Booked', keys: 'PXT-1796000009302', phone: '0400 930 002', dnc: true });
  const eve = clientPage(w, { name: 'Eve Emailed', stage: 'Booked', keys: 'PXT-1796000009303', email: 'eve@example.com' });
  const bob = clientPage(w, { name: 'Bob Bounce', stage: 'Booked', keys: 'PXT-1796000009304', email: 'bounce@example.com' });
  const draft = (c, o) => w.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, Object.assign({ type: 'Appointment confirmation', pageId: c.id, client: titleOf(c), sendTo: (c.properties.Phone || {}).phone_number || '', text: 'Hi, confirming your booking. Thanks, Dom', why: 'Booked. [auto confirm x]' }, o || {}), plus(-1));
  const set = (pg, st) => { w.notion.pages[pg.id].properties.Status = { status: { name: st } }; return pg; };
  const st = pg => w.notion.pages[pg.id].properties.Status.status.name;
  const why = pg => text(w.notion.pages[pg.id], 'Why flagged');
  const patches = () => w.notion.calls.filter(c => c.method === 'patch').length;
  const tAnn = set(draft(ann), 'Approved'), tDnc = set(draft(dnc), 'Approved'), tDraft = draft(ann, { why: 'second [auto remind x]' });
  const mEve = set(draft(eve, { channel: 'Email', emailTo: 'eve@example.com', subject: 'Your Poxit Flooring booking', sendTo: '' }), 'Approved');
  const mBob = set(draft(bob, { channel: 'Email', emailTo: 'bounce@example.com', subject: 'Your Poxit Flooring booking', sendTo: '' }), 'Approved');

  ok(post({ sender: 'wrong', action: 'senderDue' }).code === 'key' && post({ pin: '246810', sender: '', action: 'senderDue' }).code === 'key', 'mac: a wrong or blank sender key is refused, and the app PIN does not work here');
  ok(post({ pin: '246810', action: 'senderDue' }).status === 'error' && post({ pin: '246810', action: 'senderMark', id: tAnn.id, result: 'sent' }).status === 'error' && st(tAnn) === 'Approved', 'mac: the sender actions cannot be reached with the app PIN');
  const offDue = post({ sender: KEY, action: 'senderDue' });
  ok(offDue.status === 'ok' && offDue.due.length === 0 && /switched off/.test(offDue.note) && post({ sender: KEY, action: 'senderPing' }).sending === 'off', 'mac: nothing is handed over while CRM_SEND is off');
  w.run("PropertiesService.getScriptProperties().setProperty('CRM_SEND_HOURS', '00:00-23:59')");
  const before = patches();
  const offRun = w.run('CSND_run()'), dry = w.run('CSND_dryRun()');
  ok(offRun.sending === 'off' && patches() === before && w.run('__mail').length === 0 && st(mEve) === 'Approved' && st(tDnc) === 'Approved', 'run: with sending off nothing is sent and nothing is changed');
  ok(isXmas || (dry.wouldEmail === 2 && dry.wouldText === 1 && dry.wouldFlag.join() === 'DO NOT CONTACT' && patches() === before && w.run('__mail').length === 0), 'dry run: says what it would send and flag, and changes nothing');
  w.run("PropertiesService.getScriptProperties().setProperty('CRM_SEND', 'on')");
  const due = post({ sender: KEY, action: 'senderDue' });
  ok(isXmas ? due.due.length === 0 : (due.due.length === 1 && due.due[0].id === tAnn.id && due.due[0].to === '+61400930001' && /confirming your booking/.test(due.due[0].text)), 'mac: gets the approved, due text and nothing else');
  ok(isXmas || (st(tDnc) === 'Drafted' && /^DO NOT CONTACT: .* \|\| Booked\. \[auto confirm x\]$/.test(why(tDnc))), 'mac: a Do not contact client\'s text is pulled back and flagged, with the old note kept');
  ok(post({ sender: KEY, action: 'senderMark', id: tDraft.id, result: 'sent' }).status === 'error' && post({ sender: KEY, action: 'senderMark', id: ann.id, result: 'sent' }).status === 'error' && st(tDraft) === 'Drafted', 'mac: cannot mark a draft, or anything that is not an Outbox message');
  const marked = post({ sender: KEY, action: 'senderMark', id: tAnn.id, result: 'sent', note: 'Sent by iMessage 9:02 am, not delivered yet' });
  ok(marked.status === 'ok' && st(tAnn) === 'Sent' && /\| Sent by iMessage 9:02 am, not delivered yet$/.test(why(tAnn)) && !!w.notion.pages[tAnn.id].properties['Sent at'].date.start && w.notion.pages[ann.id].properties['Last contact'].date.start === plus(0), 'mac: a sent text is marked Sent with the time, how it went, and the client\'s Last contact');
  ok(post({ sender: KEY, action: 'senderMark', id: tAnn.id, result: 'sent', note: 'again' }).status === 'ok' && !/again/.test(why(tAnn)), 'mac: telling the CRM twice that a text was sent changes nothing');
  ok(post({ sender: KEY, action: 'senderMark', id: tAnn.id, result: 'delivered', note: 'Delivered 9:40 am' }).status === 'ok' && st(tAnn) === 'Sent' && /not delivered yet \| Delivered 9:40 am$/.test(why(tAnn)), 'mac: a later delivery report is added to the sent row');
  const t3 = set(draft(ann, { why: 'fourth [auto x]' }), 'Approved');
  post({ sender: KEY, action: 'senderMark', id: t3.id, result: 'sent', note: 'Sent by iMessage 9:02 am, not delivered yet' });
  ok(post({ sender: KEY, action: 'senderMark', id: t3.id, result: 'undelivered', note: 'Sent by iMessage 9:02 am, still not delivered after 3 hours.' }).status === 'ok' && st(t3) === 'Drafted' && /^NOT DELIVERED: Sent by iMessage 9:02 am, still not delivered after 3 hours\. Call them, or approve it again to resend\. \|\| fourth \[auto x\] \| Sent by iMessage/.test(why(t3)), 'mac: a text still not delivered after 3 hours comes back to Dom flagged NOT DELIVERED');
  w.notion.pages[tAnn.id].properties['Sent at'] = { date: { start: plus(-2) + 'T09:00:00+10:00' } };
  ok(post({ sender: KEY, action: 'senderMark', id: tAnn.id, result: 'failed', note: 'x' }).code === 'state' && st(tAnn) === 'Sent', 'mac: a message sent more than a day ago cannot be changed');
  ok(post({ sender: KEY, action: 'senderMark', id: mEve.id, result: 'sent' }).code === 'state' && st(mEve) === 'Approved', 'mac: cannot mark an email, those are sent by the script');
  const t2 = set(draft(ann, { why: 'third [auto x]' }), 'Approved');
  post({ sender: KEY, action: 'senderMark', id: t2.id, result: 'failed', note: 'iMessage error 22 | SMS error 1' });
  ok(st(t2) === 'Drafted' && why(t2) === 'SEND FAILED: iMessage error 22 / SMS error 1 || third [auto x]', 'mac: a failed text goes back to Drafted with SEND FAILED at the front');
  set(t2, 'Approved');
  post({ sender: KEY, action: 'senderMark', id: t2.id, result: 'sent', note: 'Delivered 2:15 pm' });
  ok(st(t2) === 'Sent' && why(t2) === 'third [auto x] | Delivered 2:15 pm', 'mac: when Dom approves it again and it sends, the old failure note comes off');
  const run = w.run('CSND_run()');
  const mail = w.run('__mail');
  ok(isXmas || (run.emailed === 1 && mail.length === 1 && mail[0].to === 'eve@example.com' && mail[0].subject === 'Your Poxit Flooring booking' && /confirming your booking/.test(mail[0].body) && !('name' in mail[0].opts) && st(mEve) === 'Sent' && /\| Emailed /.test(why(mEve))), 'run: an approved email is sent from Dom\'s Gmail under his own name and marked Sent');
  ok(isXmas || (run.failed === 1 && st(mBob) === 'Drafted' && /^SEND FAILED: Invalid address: bounce@example\.com \|\| Booked\. \[auto confirm x\]$/.test(why(mBob))), 'run: an email that fails goes back to Drafted with the reason');
  ok(isXmas || (w.run('CSND_run()').emailed === 0 && w.run('__mail').length === 1), 'run: nothing is sent twice');
  // Notion goes down right after an email has gone: it must not go a second time
  const mNed = set(draft(eve, { channel: 'Email', emailTo: 'ned@example.com', subject: 'Looking after your new floor', sendTo: '', why: 'Job finished. [auto aftercare qq]' }), 'Approved');
  w.run("__markSent = CSND_markSent_; CSND_markSent_ = function () { throw new Error('Notion 502'); }");
  const down1 = w.run('CSND_run()'), down2 = w.run('CSND_run()');
  const toNed = () => w.run('__mail').filter(m => m.to === 'ned@example.com').length;
  ok(isXmas || (toNed() === 1 && down1.emailed === 1 && down1.unmarked === 1 && down2.emailed === 0 && down2.unmarked === 1 && st(mNed) === 'Approved'), 'run: Notion down after an email goes, the email is NOT sent again on the next run');
  w.run('CSND_markSent_ = __markSent');
  const up = w.run('CSND_run()');
  ok(isXmas || (toNed() === 1 && up.emailed === 0 && st(mNed) === 'Sent' && /\| Emailed /.test(why(mNed)) && w.run("PropertiesService.getScriptProperties().getProperty('CSND_SENT_" + mNed.id.replace(/-/g, '') + "')") === null), 'run: Notion back, the row is marked Sent, the note is cleared, and still only one email went');
  w.run("PropertiesService.getScriptProperties().setProperty('CRM_AUTO_FROM', '" + plus(0) + "')");
  const aNew = draft(ann, { why: 'Booked. [auto remind zz]' }), aHand = draft(ann, { why: 'Dom asked for this one' });
  w.notion.pages[aNew.id].properties['Send on'] = { date: { start: plus(0) } };
  w.notion.pages[aHand.id].properties['Send on'] = { date: { start: plus(0) } };
  const autoRun = w.run('CSND_run()');
  ok(isXmas || (autoRun.approved === 1 && st(aNew) === 'Approved' && st(aHand) === 'Drafted' && st(tDraft) === 'Drafted' && st(mBob) === 'Drafted'), 'automatic: the run approves today\'s rule made draft and leaves hand made, older and failed ones for Dom');
  const stray = 'ffffeeeeddddcccc0000000012345678';
  w.notion.pages[stray] = { id: stray, db: 'f'.repeat(32), parent: { type: 'database_id', database_id: 'f'.repeat(32) }, properties: { 'Status': { status: { name: 'Approved' } }, 'Why flagged': { rich_text: [] } } };
  ok(post({ sender: KEY, action: 'senderMark', id: stray, result: 'sent' }).code === 'state' && w.notion.pages[stray].properties.Status.status.name === 'Approved', 'mac: a page outside the Outbox cannot be marked, whatever its status says');
  const weak = makeWorld({ sheets: {}, props: { CRM_SENDER_KEY: 'short-key' } });
  const wpost = b => JSON.parse(weak.ctx.doPost({ postData: { contents: JSON.stringify(b) } }).getContent());
  const none = makeWorld({ sheets: {}, props: {} });
  ok(wpost({ sender: 'short-key', action: 'senderPing' }).code === 'setup' && JSON.parse(none.ctx.doPost({ postData: { contents: JSON.stringify({ sender: '', action: 'senderDue' }) } }).getContent()).code === 'setup', 'mac: with no sender key set, or one under 24 characters, the sender calls are closed to everyone');
  // a deleted client row, and a name on the never contact list, through the real calls
  const ghost = 'ffffeeeeddddcccc00000000deadbeef';
  const tGhost = set(w.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, { type: 'Quote follow up', pageId: ghost, client: 'Gone Client', sendTo: '0400 930 009', text: 'Hey, just touching base', why: 'x [auto follow deadbeef d3]' }, plus(-1)), 'Approved');
  const tRosy = set(w.run('PXD_writeDraft_')({ ss: null, token: 't', props: null }, { type: 'Quote follow up', pageId: ann.id, client: 'Rosemary Example', sendTo: '0400 930 008', text: 'Hey Rosemary', why: 'hand made' }, plus(-1)), 'Approved');
  const tOk = set(draft(ann, { why: 'fifth [auto x]' }), 'Approved');
  w.run("PropertiesService.getScriptProperties().deleteProperty('CRM_AUTO_FROM')");
  const due2 = post({ sender: KEY, action: 'senderDue' });
  ok(isXmas || (due2.status === 'ok' && due2.due.some(x => x.id === tOk.id) && !due2.due.some(x => x.id === tGhost.id || x.id === tRosy.id) && /^NO CLIENT/.test(why(tGhost)) && st(tGhost) === 'Drafted' && /^DO NOT CONTACT/.test(why(tRosy)) && st(tRosy) === 'Drafted'), 'mac: a deleted client row or a never contact name is pulled back, and the other texts are still handed over');
  let threw = false;
  try { w.run('CSND_markSent_')(tOk.id, [ghost], new Date(), 'Delivered 9:02 am'); } catch (e) { threw = true; }
  ok(!threw && st(tOk) === 'Sent', 'mac: a client row that will not take the date does not stop the message being marked Sent');
  for (let i = 0; i < 9; i++) post({ sender: 'nope', action: 'senderDue' });
  ok(post({ sender: KEY, action: 'senderDue' }).code === 'locked', 'mac: eight wrong keys lock the sender out for 15 minutes');
  ok(post({ pin: '246810', action: 'ping' }).status === 'ok', 'app: the phone app still gets in with its PIN while the sender is locked out');
})();

console.log('\n' + passes + ' passed, ' + fails + ' failed');
