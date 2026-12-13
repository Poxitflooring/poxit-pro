/**
 * PoxitCrmBackfill.gs  (Poxit CRM: load EVERY past quote in Sheet1 into Clients and Jobs)
 *
 * Lives in the quote sheet's Apps Script next to PoxitCrmSync.gs and uses its helpers (PXC_*).
 * The 10 minute sync only handles quotes saved from CRM_SYNC_FROM (1 Dec 2026). This fills in
 * everything older, once, and is safe to run again: a second run changes nothing.
 *
 *  - Deduped on the quote KEY (column A), never the ref. The newest saved row for a key wins.
 *  - A key already on a CRM row only fills that row's EMPTY contact and address fields.
 *    Stage, totals and notes Dom or another Claude wrote are never touched.
 *  - A new key for a client who already has a row joins that row when it was saved within
 *    PXB.ATTACH_DAYS of a quote already on it (a revision or option of the same job).
 *  - Everything else is grouped per client; quotes more than PXB.GAP_DAYS apart become separate rows.
 *  - Stage comes from the evidence: invoices in the Invoices tab (Void rows skipped), Completed
 *    jobs in the Jobs tab, the quote PDF. When it is unclear the row is Quoted with a note why.
 *  - Rosemary is only ever recorded as a name with Do not contact ticked, nothing else.
 *  - Skips unnamed quotes and anything under $50 inc GST, like the sync.
 *
 * Run PXB_dryRun first (writes the plan to the CRM Sync tab), then PXB_run.
 */

var PXB = {
  ATTACH_DAYS: 21,
  GAP_DAYS: 45,
  JOBS_SHEET: 'Jobs',
  SERVICE_NAMES: {
    micro: 'Microcement', epoxy: 'Epoxy', tinted: 'Tinted sealer', seal: 'Sealer', gs: 'Grind and seal',
    aqua: 'Aqua seal', grind: 'Grinding', polished: 'Polished concrete', care: 'Care clean', shine: 'Shine and buff',
    sandtop: 'Sand and topcoat', pw: 'Pressure washing', comm: 'Line marking'
  },
  ZONE_LISTS: {
    micro: 'microZones', epoxy: 'epoxyZones', tinted: 'tintedZones', seal: 'sealZones', gs: 'gsZones', aqua: 'aquaZones',
    grind: 'grindZones', polished: 'polishedZones', care: 'careZones', shine: 'shineZones', sandtop: 'sandtopZones', pw: 'pwZones'
  }
};

/* ------------------------------------------------------------------ entry points */

function PXB_dryRun() { return PXB_go_(true); }
function PXB_run() { return PXB_go_(false); }

function PXB_go_(dry) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('The sync is running, try again in a minute.');
  try {
    var ctx = PXC_context_();
    ctx.dryRun = dry;
    var values = ctx.ss.getSheetByName(CRM.SHEET).getDataRange().getValues();
    var inv = ctx.ss.getSheetByName(CRM.INVOICES).getDataRange().getValues();
    var jobsSh = ctx.ss.getSheetByName(PXB.JOBS_SHEET);
    var jobs = jobsSh ? jobsSh.getDataRange().getValues() : [];
    var plan = PXB_plan_(values, inv, jobs, PXC_allPages_(ctx), { today: new Date() });
    plan.updates.forEach(function (u) { PXC_write_(ctx, 'update', { id: u.pageId }, u.props, { name: u.label, key: '' }); });
    plan.creates.forEach(function (c) { PXC_write_(ctx, 'create', null, c.props, { name: c.label, key: c.keys.join(', ') }); });
    var msg = 'backfill: ' + JSON.stringify(plan.stats);
    PXC_log_(ctx, dry ? 'backfill plan' : 'backfill', '', msg);
    return plan.stats;
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------------ the plan (pure, no Google calls) */

/**
 * values: Sheet1 rows (A..Q). invRows: Invoices tab incl. header. jobRows: Jobs tab incl. header.
 * pages: Notion Clients and Jobs pages (API shape). Returns { creates, updates, stats, skipped }.
 */
function PXB_plan_(values, invRows, jobRows, pages, opts) {
  opts = opts || {};
  var today = opts.today || new Date();
  var quotes = PXB_quotes_(values);
  var invByKey = PXB_invoices_(invRows);
  var completed = PXB_jobsTab_(jobRows);
  var stats = { quotesInSheet: quotes.all, uniqueKeys: quotes.list.length, skippedUnnamed: quotes.unnamed, skippedSmall: quotes.small,
    alreadyInCrm: 0, filledBlanks: 0, attached: 0, newRows: 0, neverContact: 0 };
  var skipped = quotes.skipped.slice();

  var live = pages.filter(function (p) { return !p.archived && !p.in_trash; });
  var byKey = {};
  live.forEach(function (p) { PXC_split_(PXC_text_(p, 'Quote key')).forEach(function (k) { byKey[k] = p; }); });

  var updates = {};   // pageId -> { pageId, label, props }
  function upd(p) {
    if (!updates[p.id]) updates[p.id] = { pageId: p.id, label: PXC_title_(p), props: {}, page: p };
    return updates[p.id];
  }

  // 1. Never contact: name and the tick only.
  var rest = [];
  quotes.list.forEach(function (q) {
    if (!PXC_isNeverContact_(q.name)) { rest.push(q); return; }
    stats.neverContact++;
    var have = live.filter(function (p) { return PXC_isNeverContact_(PXC_title_(p)); });
    if (have.length) {
      have.forEach(function (p) { if (!PXC_checkbox_(p, 'Do not contact')) upd(p).props['Do not contact'] = { checkbox: true }; });
    } else if (!stats._ncMade) {
      stats._ncMade = true;
      rest.push({ neverContactRow: true, name: q.name.split(' ')[0] });
    }
  });

  // 2. Keys already in the CRM: fill blanks only.
  var fresh = [];
  rest.forEach(function (q) {
    if (q.neverContactRow) { fresh.push(q); return; }
    var p = byKey[q.key];
    if (!p) { fresh.push(q); return; }
    stats.alreadyInCrm++;
    var u = PXB_fillBlanks_(p, q, updates[p.id] ? updates[p.id].props : {});
    if (Object.keys(u).length) { var x = upd(p); Object.keys(u).forEach(function (k) { x.props[k] = u[k]; }); }
  });

  // 3. New keys: join an existing row of the same client when close in time.
  var leftovers = [];
  fresh.forEach(function (q) {
    if (q.neverContactRow) { leftovers.push(q); return; }
    var mine = live.filter(function (p) { return !PXC_isNeverContact_(PXC_title_(p)) && PXB_samePageClient_(p, q); });
    var best = null, bestGap = 1e9;
    mine.forEach(function (p) {
      var gap = PXB_gapToPage_(p, q, byKey, quotes.byKey);
      if (gap < bestGap) { bestGap = gap; best = p; }
    });
    if (best && bestGap <= PXB.ATTACH_DAYS) {
      stats.attached++;
      var x = upd(best);
      var merged = PXB_attachProps_(best, q, x.props);
      Object.keys(merged).forEach(function (k) { x.props[k] = merged[k]; });
      byKey[q.key] = best;
      PXB_mirror_(best, x.props);
      return;
    }
    q.matchTitle = mine.length ? PXC_title_(mine[0]) : '';
    leftovers.push(q);
  });

  // 4. Group the rest per client, then split long gaps into separate rows.
  var creates = [];
  PXB_groupClients_(leftovers).forEach(function (group) {
    if (group[0].neverContactRow) {
      creates.push({ label: group[0].name, keys: [], props: {
        'Client': { title: [{ text: { content: group[0].name } }] },
        'Stage': { status: { name: 'Lead' } },
        'Do not contact': { checkbox: true }
      } });
      return;
    }
    PXB_splitByGap_(group).forEach(function (cluster) {
      creates.push(PXB_newRow_(cluster, invByKey, completed, today));
      stats.newRows++;
    });
  });

  var upList = Object.keys(updates).map(function (k) { return updates[k]; }).filter(function (u) { return Object.keys(u.props).length; });
  stats.filledBlanks = upList.length;
  delete stats._ncMade;
  upList.forEach(function (u) { delete u.page; });
  return { creates: creates, updates: upList, stats: stats, skipped: skipped };
}

/* ------------------------------------------------------------------ reading Sheet1 (all three snapshot formats) */

function PXB_quotes_(values) {
  var byKey = {}, all = 0, unnamed = 0, small = 0, skipped = [];
  values.forEach(function (r, i) {
    var key = String(r[0] || '').trim();
    if (!/^PXT-\d{10,}$/.test(key)) return;
    all++;
    var q = PXB_parseRow_(r, i + 1);
    if (!q.name || /^unnamed quote$/i.test(q.name)) { unnamed++; skipped.push({ key: key, why: 'unnamed' }); return; }
    if (q.inc < 50) { small++; skipped.push({ key: key, name: q.name, why: 'under $50' }); return; }
    var prev = byKey[key];
    if (!prev || q.saved >= prev.saved) byKey[key] = q;
  });
  // Only report a skip for keys that never made it in.
  skipped = skipped.filter(function (s) { return !byKey[s.key]; });
  var list = Object.keys(byKey).map(function (k) { return byKey[k]; }).sort(function (a, b) { return a.saved - b.saved || (a.key < b.key ? -1 : 1); });
  return { list: list, byKey: byKey, all: all, unnamed: unnamed, small: small, skipped: skipped };
}

function PXB_parseRow_(r, rowNo) {
  var key = String(r[0]).trim();
  var snapL = PXB_json_(r[11]);
  var snapG = PXB_json_(r[6]);
  var st = snapG.state || null;
  var oldC = (!st && snapG.client) ? snapG.client : null;
  var c = snapL.client || (st && st.client) || {};
  var saved = PXC_parseDate_(r[4]) || PXB_keyDate_(key);

  var name = PXC_clean_(snapL.client && snapL.client.name || (st ? [c.first, c.last].join(' ') : '') ||
    (oldC ? [oldC.clientFirst, oldC.clientLast].join(' ') : '') || r[1]);
  if (!name) name = PXC_clean_(r[1]);

  var ex = PXC_num_(r[9]) || PXC_num_(snapL.exGst) || PXC_num_(r[3]);
  var inc = PXC_num_(r[10]) || PXC_num_(snapL.incGst) || (ex ? Math.round(ex * 110) / 100 : 0);
  var format = snapL.lines ? 'new' : st ? 'state' : 'old';

  var q = {
    row: rowNo, key: key, ref: String(r[5] || '').trim(), name: name, format: format,
    phone: PXC_clean_(c.phone || (oldC && oldC.clientPhone) || ''),
    email: PXC_clean_(c.email || (oldC && oldC.clientEmail) || '').toLowerCase(),
    address: PXC_clean_(c.address || (oldC && oldC.clientAddress) || r[2]),
    suburb: PXC_clean_(c.suburb || ''),
    location: PXC_location_(r[8] || c.location),
    entity: PXC_clean_(r[7] || c.entity || ''),
    ex: PXC_round2_(ex), inc: PXC_round2_(inc),
    pdf: /^https?:\/\//.test(String(r[12] || '')) ? String(r[12]).trim() : '',
    sent: PXC_parseDate_(r[13]),
    saved: saved,
    created: PXB_keyDate_(key)
  };
  if (format === 'new') {
    q.services = PXC_services_(snapL); q.jobType = PXC_jobTypes_(snapL); q.area = PXC_area_(snapL);
  } else if (st) {
    q.services = PXB_stateServices_(st); q.jobType = PXB_stateJobTypes_(st); q.area = PXB_stateArea_(st);
  } else {
    q.services = PXB_oldServices_(snapG); q.jobType = PXB_oldJobTypes_(snapG); q.area = PXB_oldArea_(snapG);
  }
  return q;
}

function PXB_json_(v) { try { var o = JSON.parse(v || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
/** Quote keys are PXT-<ms since 1970> from when the quote was first made. */
function PXB_keyDate_(key) {
  var ms = Number(String(key).replace(/\D/g, ''));
  if (!ms) return null;
  var d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function PXB_stateServices_(st) {
  var out = [];
  Object.keys(PXB.ZONE_LISTS).forEach(function (k) {
    var zones = st[PXB.ZONE_LISTS[k]] || [];
    if ((st.services && st.services[k]) || zones.length) {
      var n = PXB.SERVICE_NAMES[k];
      if (k === 'epoxy') {
        var sys = zones.map(function (z) { return String(z.sys || ''); }).join(' ');
        if (/metallic/i.test(sys)) n = 'Metallic epoxy'; else if (/flake/i.test(sys)) n = 'Flake epoxy';
      }
      if (out.indexOf(n) < 0) out.push(n);
    }
  });
  if (PXB_lm_(st.cracks) || PXB_lm_(st.joints) || PXB_lm_(st.polyJoints) || (st.cancerPatches || []).length) out.push('Repairs');
  return out.join(', ');
}
function PXB_stateJobTypes_(st) {
  var t = [], add = function (n) { if (t.indexOf(n) < 0) t.push(n); };
  var s = PXB_stateServices_(st);
  if (/Metallic/.test(s)) add('Metallic epoxy'); else if (/Flake/.test(s)) add('Flake'); else if (/Epoxy/.test(s)) add('Epoxy');
  if (/Tinted/.test(s)) add('Tinted sealer');
  if (/Grind and seal/.test(s)) add('Grind and seal');
  if (/Pressure/.test(s)) add('Pressure washing');
  if (/Repairs/.test(s)) add('Repairs');
  return t;
}
function PXB_stateArea_(st) {
  var total = 0;
  Object.keys(PXB.ZONE_LISTS).forEach(function (k) {
    (st[PXB.ZONE_LISTS[k]] || []).forEach(function (z) { total += Number(z.area) || 0; });
  });
  return Math.round(total * 100) / 100;
}
function PXB_oldServices_(g) {
  var out = [];
  if ((g.floors || []).length) out.push('Epoxy');
  if ((g.sealants || []).some(function (s) { return Number(s.area) > 0; })) out.push('Sealer');
  if ((g.grinds || []).length) out.push('Grinding');
  if (PXB_lm_(g.cracks) || PXB_lm_(g.joints)) out.push('Repairs');
  return out.join(', ');
}
function PXB_oldJobTypes_(g) {
  var t = [];
  if ((g.floors || []).length) t.push('Epoxy');
  if (PXB_lm_(g.cracks) || PXB_lm_(g.joints)) t.push('Repairs');
  return t;
}
function PXB_oldArea_(g) {
  var total = 0;
  ['floors', 'sealants', 'grinds'].forEach(function (k) { (g[k] || []).forEach(function (z) { total += Number(z.area) || 0; }); });
  return Math.round(total * 100) / 100;
}
function PXB_lm_(list) { return (list || []).reduce(function (s, x) { return s + (Number(x.lm) || 0); }, 0); }

/* ------------------------------------------------------------------ Invoices and Jobs tabs */

function PXB_invoices_(rows) {
  var out = {};
  if (!rows || !rows.length) return out;
  var head = rows[0].map(function (h) { return String(h).trim(); });
  var c = function (n) { return head.indexOf(n); };
  rows.slice(1).forEach(function (r) {
    var key = String(r[c('Quote Key')] || '').trim();
    var type = String(r[c('Type')] || '').trim();
    var v = c('Void') >= 0 ? r[c('Void')] : '';
    if (!/^PXT-\d+$/.test(key) || /void/i.test(type) || v === true || String(v).toUpperCase() === 'TRUE') return;
    (out[key] = out[key] || []).push({
      no: String(r[c('Invoice No')] || '').trim(), type: type,
      due: PXC_num_(r[c('Amount Due (inc GST)')]),
      date: PXC_parseDate_(r[c('Invoice Date')]),
      paid: r[c('Paid')] === true || String(r[c('Paid')]).toUpperCase() === 'TRUE',
      paidDate: PXC_parseDate_(r[c('Paid Date')])
    });
  });
  return out;
}

/** Jobs tab rows from the job tracker. Only Completed jobs count as evidence. */
function PXB_jobsTab_(rows) {
  var out = [];
  (rows || []).slice(1).forEach(function (r) {
    var j = PXB_json_(r[1]);
    var status = String(r[2] || j.status || '').trim();
    var date = String(j.scheduledDate || r[4] || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    out.push({ status: status, date: date, name: PXC_clean_(j.customerName || r[3]), phone: PXC_digits_(j.phone), address: PXC_clean_(j.address) });
  });
  return out;
}

/* ------------------------------------------------------------------ matching clients */

function PXB_ident_(o) {
  return { phone: PXC_digits_(o.phone), email: String(o.email || '').toLowerCase().trim(), name: PXB_nameKey_(o.name) };
}
/** Lower case, no accents, no business name in brackets, repeated surname removed ("Sam Lee Lee"). */
function PXB_nameKey_(s) {
  var n = PXC_normName_(String(s || '').replace(/\(.*?\)/g, ' ')).replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  var w = n.split(' ');
  if (w.length > 2 && w[w.length - 1] === w[w.length - 2]) w.pop();
  return w.join(' ');
}
function PXB_namesMatch_(a, b) {
  if (!a || !b) return false;
  if (a === b) return a.length > 2;
  var wa = a.split(' '), wb = b.split(' ');
  if (wa.length >= 2 && wb.length >= 2 && wa[0] === wb[0] && PXB_editDist_(wa.slice(1).join(' '), wb.slice(1).join(' ')) <= 1) return true;
  return false;
}
function PXB_sameClient_(a, b) {
  var x = PXB_ident_(a), y = PXB_ident_(b);
  if (x.phone.length >= 8 && x.phone === y.phone) return true;
  if (x.email && x.email === y.email) return true;
  if (PXB_namesMatch_(x.name, y.name)) return true;
  // First name only on one quote, full name on another saved the same day ("Sam" and "Sam Lee").
  var wa = x.name.split(' '), wb = y.name.split(' ');
  if ((wa.length === 1) !== (wb.length === 1) && wa[0] === wb[0] && wa[0].length > 2 && a.saved && b.saved &&
      Math.abs(PXB_days_(a.saved, b.saved)) <= 1) return true;
  return false;
}
function PXB_samePageClient_(p, q) {
  // A page title can hold a business and a person, e.g. "Acme Gym (Jo Smith)".
  var title = PXC_title_(p), inner = (title.match(/\((.*?)\)/) || [])[1] || '';
  var base = { phone: PXC_phone_(p), email: PXC_email_(p), name: title, saved: null };
  if (PXB_sameClient_(base, q)) return true;
  return !!inner && PXB_namesMatch_(PXB_nameKey_(inner), PXB_nameKey_(q.name));
}

/** Days between a quote and the nearest quote already on the page (by save date and key date). */
function PXB_gapToPage_(p, q, byKey, quoteByKey) {
  var best = 1e9;
  var mine = [q.saved, q.created].filter(Boolean);
  PXC_split_(PXC_text_(p, 'Quote key')).forEach(function (k) {
    var theirs = [PXB_keyDate_(k)];
    if (quoteByKey[k]) theirs.push(quoteByKey[k].saved);
    theirs.filter(Boolean).forEach(function (t) {
      mine.forEach(function (m) { best = Math.min(best, Math.abs(PXB_days_(m, t))); });
    });
  });
  return best;
}

function PXB_groupClients_(qs) {
  var groups = [];
  qs.forEach(function (q) {
    if (q.neverContactRow) { groups.push([q]); return; }
    var hit = groups.filter(function (g) { return !g[0].neverContactRow && g.some(function (x) { return PXB_sameClient_(x, q); }); });
    if (!hit.length) { groups.push([q]); return; }
    var into = hit[0];
    into.push(q);
    hit.slice(1).forEach(function (g) {
      g.forEach(function (x) { into.push(x); });
      groups.splice(groups.indexOf(g), 1);
    });
  });
  groups.forEach(function (g) { g.sort(function (a, b) { return a.saved - b.saved || (a.key < b.key ? -1 : 1); }); });
  return groups;
}

function PXB_splitByGap_(group) {
  var out = [], cur = [];
  group.forEach(function (q) {
    var last = cur[cur.length - 1];
    if (last && PXB_days_(last.saved, q.saved) > PXB.GAP_DAYS) { out.push(cur); cur = []; }
    cur.push(q);
  });
  if (cur.length) out.push(cur);
  return out;
}

/* ------------------------------------------------------------------ building properties */

function PXB_fillBlanks_(p, q, pending) {
  var out = {};
  var has = function (k) { return pending && pending[k]; };
  if (!PXC_phone_(p) && q.phone && !has('Phone')) out['Phone'] = { phone_number: q.phone };
  if (!PXC_email_(p) && q.email && !has('Email')) out['Email'] = { email: q.email };
  if (!PXC_text_(p, 'Job address') && q.address && !has('Job address')) out['Job address'] = PXC_rt_(q.address);
  if (!PXC_text_(p, 'Suburb') && q.suburb && !has('Suburb')) out['Suburb'] = PXC_rt_(q.suburb);
  if (!PXC_select_(p, 'Location') && q.location && !has('Location')) out['Location'] = { select: { name: q.location } };
  if (!PXC_url_(p, 'Quote PDF') && q.pdf && !has('Quote PDF')) out['Quote PDF'] = { url: q.pdf };
  if (!PXC_text_(p, 'Services')) {
    var prev = pending && pending['Services'] ? PXC_plain_(pending['Services'].rich_text) : '';
    var lines = prev ? prev.split('\n') : [];
    if (!lines.some(function (l) { return l.indexOf('[' + q.key + ']') >= 0; })) lines.push(PXC_serviceLine_(q));
    out['Services'] = PXC_rt_(lines.join('\n'));
  }
  return out;
}

/** A new quote joining an existing row: add key, ref and a services line; fill blanks. Never touches stage or totals. */
function PXB_attachProps_(p, q, pending) {
  var out = PXB_fillBlanks_(p, q, pending);
  delete out['Services'];
  var keys = PXC_split_(PXC_text_(p, 'Quote key'));
  if (pending['Quote key']) keys = PXC_split_(PXC_plain_(pending['Quote key'].rich_text));
  if (keys.indexOf(q.key) < 0) keys.push(q.key);
  var refs = PXC_text_(p, 'Quote ref').split(/,\s*/).filter(Boolean);
  if (pending['Quote ref']) refs = PXC_plain_(pending['Quote ref'].rich_text).split(/,\s*/).filter(Boolean);
  if (q.ref && refs.indexOf(q.ref) < 0) refs.push(q.ref);
  out['Quote key'] = PXC_rt_(keys.join(', '));
  out['Quote ref'] = PXC_rt_(refs.join(', '));
  var svc = pending['Services'] ? PXC_plain_(pending['Services'].rich_text) : PXC_text_(p, 'Services');
  var lines = svc.split('\n').filter(function (l) { return l.trim() && l.indexOf('[' + q.key + ']') < 0; });
  lines.push(PXC_serviceLine_(q));
  out['Services'] = PXC_rt_(lines.join('\n'));
  return out;
}

/** Mirror planned changes onto the in-memory page so later quotes in the same run see them. */
function PXB_mirror_(p, props) {
  Object.keys(props).forEach(function (k) {
    var v = props[k];
    if (v.rich_text) v = { rich_text: v.rich_text.map(function (t) { return { plain_text: t.text.content, text: t.text }; }) };
    p.properties[k] = v;
  });
}

function PXB_newRow_(cluster, invByKey, completed, today) {
  var newest = cluster[cluster.length - 1];
  var first = cluster[0];
  var lastSaved = cluster[cluster.length - 1];
  var pick = function (f) {
    if (newest[f]) return newest[f];
    for (var i = cluster.length - 1; i >= 0; i--) if (cluster[i][f]) return cluster[i][f];
    return '';
  };
  var withPdf = cluster.filter(function (q) { return q.pdf; });
  var lastPdf = withPdf[withPdf.length - 1];
  var keys = cluster.map(function (q) { return q.key; });
  var refs = [];
  cluster.forEach(function (q) { if (q.ref && refs.indexOf(q.ref) < 0) refs.push(q.ref); });
  var title = cluster[0].matchTitle || PXB_titleCase_(newest.name);

  var ev = PXB_stageEvidence_(cluster, invByKey, completed);
  if (ev.jobDate) {
    // A finished job's totals come from the last quote saved by the job date, not a later small extra.
    var by = cluster.filter(function (q) { return PXC_iso_(q.saved) <= ev.jobDate; });
    if (by.length) newest = by[by.length - 1];
  }
  var notes =['Backfilled from the quote sheet ' + PXC_fmt_(today) + ' (' + cluster.length + ' quote' + (cluster.length > 1 ? 's' : '') +
    ', first saved ' + PXC_fmt_(first.saved) + ', last ' + PXC_fmt_(lastSaved.saved) + ').', ev.why];
  if (newest.format !== 'new' && !newest.entity) notes.push('Totals inc GST worked out as ex GST plus 10%.');

  var p = {
    'Client': { title: [{ text: { content: title } }] },
    'Stage': { status: { name: ev.stage } },
    'Quote key': PXC_rt_(keys.join(', ')),
    'Quote ref': PXC_rt_(refs.join(', ')),
    'Quote total ex GST': { number: newest.ex },
    'Quote total inc GST': { number: newest.inc },
    'Services': PXC_rt_(cluster.map(PXC_serviceLine_).join('\n')),
    'First contact': { date: { start: PXC_iso_(first.saved) } },
    'Notes': PXC_rt_(notes.filter(Boolean).join(' '))
  };
  var v;
  if ((v = pick('address'))) p['Job address'] = PXC_rt_(v);
  if ((v = pick('suburb'))) p['Suburb'] = PXC_rt_(v);
  if ((v = pick('location'))) p['Location'] = { select: { name: v } };
  if ((v = pick('phone'))) p['Phone'] = { phone_number: v };
  if ((v = pick('email'))) p['Email'] = { email: v };
  if (newest.area) p['Area m2'] = { number: newest.area };
  var types = [];
  cluster.forEach(function (q) { (q.jobType || []).forEach(function (t) { if (types.indexOf(t) < 0) types.push(t); }); });
  if (types.length) p['Job type'] = { multi_select: types.map(function (n) { return { name: n }; }) };
  if (lastPdf) {
    p['Quote PDF'] = { url: lastPdf.pdf };
    if (lastPdf.sent) p['Quote sent'] = { date: { start: PXC_iso_(lastPdf.sent) } };
  }
  if (ev.jobDate) p['Job date'] = { date: { start: ev.jobDate } };
  if (ev.stage === 'Done' && ev.jobDate) p['Care Plan check in'] = { date: { start: PXB_addMonthsIso_(ev.jobDate, 12) } };
  if (ev.deposit) { p['Deposit invoice'] = PXC_rt_(ev.deposit.map(PXC_invText_).join('; ')); if (ev.deposit.some(function (x) { return x.paid; })) p['Deposit paid'] = { checkbox: true }; }
  if (ev.finals) {
    p['Final invoice'] = PXC_rt_(ev.finals.map(PXC_invText_).join('; '));
    if (ev.finals.every(function (x) { return x.paid; })) p['Final paid'] = { checkbox: true };
    p['Final amount inc GST'] = { number: ev.finals[ev.finals.length - 1].due };
  }
  return { label: title, keys: keys, stage: ev.stage, props: p };
}

/** Lead, Quoted, Booked, Done or Lost from what the sheets show. Never guesses Lost. */
function PXB_stageEvidence_(cluster, invByKey, completed) {
  var invs = [];
  cluster.forEach(function (q) { invs = invs.concat(invByKey[q.key] || []); });
  var deposit = invs.filter(function (v) { return /deposit/i.test(v.type); });
  var finals = invs.filter(function (v) { return /final|full payment/i.test(v.type); });
  var out = { deposit: deposit.length ? deposit : null, finals: finals.length ? finals : null };

  var from = PXB_addDaysDate_(cluster[0].saved, -7), to = PXB_addDaysDate_(cluster[cluster.length - 1].saved, 90);
  var jobs = completed.filter(function (j) {
    var d = PXB_isoToDate_(j.date);
    if (d < from || d > to) return false;
    var phoneHit = j.phone.length >= 8 && cluster.some(function (q) { return PXC_digits_(q.phone) === j.phone; });
    var nameHit = cluster.some(function (q) { return PXB_namesMatch_(PXB_nameKey_(q.name), PXB_nameKey_(j.name)); });
    return phoneHit || nameHit;
  });
  var done = jobs.filter(function (j) { return /completed/i.test(j.status); });
  var started = jobs.filter(function (j) { return !/completed/i.test(j.status); });

  if (finals.length && finals.every(function (v) { return v.paid; })) {
    out.stage = 'Done'; out.why = 'Final invoice ticked Paid in the Invoices tab.';
  } else if (done.length) {
    out.stage = 'Done'; out.jobDate = done[done.length - 1].date;
    out.why = 'Job tracker shows it Completed on ' + PXC_fmt_(PXB_isoToDate_(out.jobDate)) + '.' +
      (started.length ? ' Tracker also has a job started ' + PXC_fmt_(PXB_isoToDate_(started[0].date)) + ' that was never marked Completed, check with Dom.' : '');
  } else if (finals.length) {
    out.stage = 'Done'; out.why = 'Final invoice raised but not ticked Paid.';
  } else if (deposit.length && deposit.some(function (v) { return v.paid; })) {
    out.stage = 'Quoted'; out.why = 'Deposit paid but no signed contract on record, so not Booked yet.';
  } else if (started.length) {
    out.stage = 'Quoted'; out.why = 'Job tracker shows a job started ' + PXC_fmt_(PXB_isoToDate_(started[0].date)) + ' but never marked Completed. Left at Quoted for Dom to confirm.';
  } else {
    var last = cluster[cluster.length - 1];
    if (cluster.some(function (q) { return q.pdf; })) { out.stage = 'Quoted'; out.why = 'Quote PDF on file.'; }
    else if (last.format === 'new') { out.stage = 'Lead'; out.why = 'Saved in the quote tool, no quote PDF on file, so Lead.'; }
    else { out.stage = 'Quoted'; out.why = 'Saved before the quote tool tracked sent dates, and no invoice or completed job found. Left at Quoted for Dom to mark Done or Lost.'; }
  }
  return out;
}

/* ------------------------------------------------------------------ small helpers */

function PXB_days_(a, b) { return Math.round((b - a) / 86400000); }
function PXB_addDaysDate_(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
function PXB_isoToDate_(s) { var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
function PXB_addMonthsIso_(iso, n) {
  var d = PXB_isoToDate_(iso), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return PXC_iso_(d);
}
function PXB_titleCase_(s) {
  return PXC_clean_(s).split(' ').map(function (w) {
    if (/[A-Z]/.test(w.slice(1)) || w.length < 2) return w.charAt(0).toUpperCase() + w.slice(1);
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }).join(' ');
}
function PXB_editDist_(a, b) {
  var m = a.length, n = b.length, d = [], i, j;
  for (i = 0; i <= m; i++) { d[i] = [i]; }
  for (j = 0; j <= n; j++) d[0][j] = j;
  for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[m][n];
}
