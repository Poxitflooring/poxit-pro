// ===================================================================
//  POXIT PRO TOOLS (draft): measure by walls, map outline, photo
//  measure, site photos and floor preview.
//  Source of truth for the <script id="pxProTools"> block in index.html:
//  edit here, then run `node tools/build-pro-tools.js`.
// ===================================================================
(function () {
'use strict';
const PX = window.PX = window.PX || {};
PX.DB_NAME = PX.DB_NAME || 'poxit-photos';

// ---------------- geometry ----------------
function polyArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return Math.abs(a) / 2;
}
function dist(p, q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); }
function perimeter(pts) { let s = 0; for (let i = 0; i < pts.length; i++) s += dist(pts[i], pts[(i + 1) % pts.length]); return s; }
function solve(A, b) {               // Gaussian elimination with partial pivoting
  const n = b.length, M = A.map(function (r, i) { return r.slice().concat([b[i]]); });
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    const t = M[c]; M[c] = M[p]; M[p] = t;
    for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(function (r, i) { return r[n] / r[i]; });
}
// 3x3 homography that maps the 4 src points onto the 4 dst points
function homography(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = solve(A, b);
  return h ? [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]] : null;
}
function applyH(H, p) {
  const w = H[2][0] * p[0] + H[2][1] * p[1] + H[2][2];
  return [(H[0][0] * p[0] + H[0][1] * p[1] + H[0][2]) / w, (H[1][0] * p[0] + H[1][1] * p[1] + H[1][2]) / w];
}
// walls: [{len, turn:'R'|'L'|number(deg, right positive)}] -> points, starting east
function wallsToPoints(walls) {
  let x = 0, y = 0, h = 0; const pts = [[0, 0]];
  walls.forEach(function (w, i) {
    const len = parseFloat(w.len) || 0;
    x += len * Math.cos(h * Math.PI / 180); y += len * Math.sin(h * Math.PI / 180);
    pts.push([x, y]);
    if (i < walls.length - 1) h -= (w.turn === 'R' ? 90 : w.turn === 'L' ? -90 : (parseFloat(w.turn) || 0));
  });
  const gap = dist(pts[0], pts[pts.length - 1]);
  if (gap < 0.005) pts.pop();
  return { pts: pts, gap: gap };
}
// lat/lng ring -> local metres (fine for anything the size of a block of land)
function llToMetres(ll) {
  if (!ll.length) return [];
  const R = 6371008.8, lat0 = ll.reduce(function (s, p) { return s + p[0]; }, 0) / ll.length * Math.PI / 180;
  return ll.map(function (p) { return [R * p[1] * Math.PI / 180 * Math.cos(lat0), R * p[0] * Math.PI / 180]; });
}
PX.geom = { polyArea: polyArea, perimeter: perimeter, homography: homography, applyH: applyH, wallsToPoints: wallsToPoints, llToMetres: llToMetres, solve: solve };

const r2 = function (v) { return Math.round(v * 100) / 100; };
const esc = function (v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

// ---------------- shape thumbnails ----------------
function shapeSvg(pts, opts) {
  opts = opts || {};
  const W = opts.w || 120, Hh = opts.h || 90, pad = opts.pad || 8;
  if (!pts || pts.length < 2) return '<svg width="' + W + '" height="' + Hh + '"></svg>';
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
  const s = Math.min((W - 2 * pad) / Math.max(maxx - minx, 1e-6), (Hh - 2 * pad) / Math.max(maxy - miny, 1e-6));
  const ox = (W - (maxx - minx) * s) / 2, oy = (Hh - (maxy - miny) * s) / 2;
  const sc = pts.map(function (p) { return [ox + (p[0] - minx) * s, Hh - (oy + (p[1] - miny) * s)]; });
  let labels = '';
  if (opts.labels) sc.forEach(function (p, i) {
    const q = sc[(i + 1) % sc.length], L = dist(pts[i], pts[(i + 1) % pts.length]);
    if (i === sc.length - 1 && opts.open) return;
    labels += '<text x="' + ((p[0] + q[0]) / 2).toFixed(1) + '" y="' + ((p[1] + q[1]) / 2).toFixed(1) + '" fill="#f0ede8" font-size="11" font-family="DM Mono,monospace" text-anchor="middle" dominant-baseline="middle" paint-order="stroke" stroke="#111" stroke-width="3">' + L.toFixed(2) + '</text>';
  });
  return '<svg width="' + W + '" height="' + Hh + '" viewBox="0 0 ' + W + ' ' + Hh + '" style="display:block;max-width:100%;">' +
    '<polygon points="' + sc.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="rgba(10,186,181,.22)" stroke="#0ABAB5" stroke-width="2" stroke-linejoin="round"' + (opts.gapDash ? ' stroke-dasharray="0"' : '') + '/>' +
    labels + '</svg>';
}
PX.shapeSvg = shapeSvg;

// ---------------- overlay shell ----------------
function screen(title, bodyHtml, footHtml) {
  let el = document.getElementById('pxScreen');
  if (!el) { el = document.createElement('div'); el.id = 'pxScreen'; document.body.appendChild(el); }
  el.innerHTML = '<div class="px-head"><div class="px-title">' + title + '</div><button class="px-x" onclick="PX.close()" aria-label="Close">✕</button></div>' +
    '<div class="px-body" id="pxBody">' + bodyHtml + '</div>' + (footHtml ? '<div class="px-foot" id="pxFoot">' + footHtml + '</div>' : '');
  el.style.display = 'flex';
  document.body.classList.add('px-open');
  return el;
}
PX.close = function () {
  const el = document.getElementById('pxScreen'); if (el) { el.style.display = 'none'; el.innerHTML = ''; }
  document.body.classList.remove('px-open');
  if (PX.geoWatch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(PX.geoWatch); } catch (e) {} PX.geoWatch = null; }
  if (PX.map) { try { PX.map.remove(); } catch (e) {} PX.map = null; }
};
function toast(t) {
  let el = document.getElementById('pxToast');
  if (!el) { el = document.createElement('div'); el.id = 'pxToast'; document.body.appendChild(el); }
  el.textContent = t; el.style.opacity = '1';
  clearTimeout(PX._tt); PX._tt = setTimeout(function () { el.style.opacity = '0'; }, 2600);
}
PX.toast = toast;

// save a measured outline as a Measure shape (or replace the one being edited)
function saveShape(shape) {
  shape.type = 'poly';
  shape.area = r2(shape.area);
  shape.perim = r2(shape.perim || 0);
  if (PX.editIdx != null && measureShapes[PX.editIdx] && measureShapes[PX.editIdx].type === 'poly') {
    shape.label = shape.label || measureShapes[PX.editIdx].label;
    measureShapes[PX.editIdx] = shape;
  } else measureShapes.push(shape);
  PX.editIdx = null;
  PX.close();
  renderMeasure();
  toast('➕ ' + (shape.label || 'Shape') + ': ' + shape.area.toFixed(2) + ' m² added');
}
PX.saveShape = saveShape;
const SRC_NAMES = { walls: '✏️ Walls', map: '🛰 Map', photo: '📷 Photo' };
PX.polyCard = function (s, i) {
  return '<div style="background:var(--dark);border-radius:8px;padding:10px;margin-bottom:8px;">' +
    '<div class="field" style="margin-bottom:6px;"><input type="text" value="' + esc(s.label) + '" placeholder="Name this shape (e.g. Garage)" oninput="measureShapes[' + i + '].label=this.value"></div>' +
    '<div style="display:flex;gap:10px;align-items:center;">' +
      '<div style="flex:0 0 120px;background:#0a0a0a;border-radius:6px;">' + shapeSvg(s.pts, { w: 120, h: 90 }) + '</div>' +
      '<div style="flex:1;min-width:0;">' +
        '<div style="font-size:11px;color:var(--muted);">' + (SRC_NAMES[s.src] || 'Outline') + (s.pts ? ' · ' + s.pts.length + ' corners' : '') + (s.perim ? ' · ' + s.perim.toFixed(1) + ' m round' : '') + '</div>' +
        '<div style="font-family:\'DM Mono\',monospace;font-size:20px;color:var(--gold);margin:4px 0;" id="msArea-' + i + '">' + (s.area || 0).toFixed(2) + ' m²</div>' +
        '<div style="display:flex;gap:6px;"><button class="btn-icon" style="font-size:11px;padding:6px 9px;" onclick="PX.editShape(' + i + ')">Edit</button>' +
        '<button class="btn-remove" onclick="rmMeasureShape(' + i + ')">✕</button></div>' +
      '</div></div></div>';
};
PX.editShape = function (i) {
  const s = measureShapes[i]; if (!s) return;
  PX.editIdx = i;
  if (s.src === 'walls') PX.openWalls(s);
  else if (s.src === 'map') PX.openMap(s);
  else if (s.src === 'photo') { PX.editIdx = null; alert('Photo outlines are measured from the photo. Take the photo again to re-measure, or rename it here.'); }
};

// ===================================================================
//  1. ROOM BY WALLS
// ===================================================================
const PRESETS = {
  rect: { walls: [{ len: 6, turn: 'R' }, { len: 6, turn: 'R' }, { len: 6, turn: 'R' }, { len: 6, turn: 'R' }] },
  L:    { walls: [{ len: 6, turn: 'R' }, { len: 3, turn: 'R' }, { len: 3, turn: 'L' }, { len: 3, turn: 'R' }, { len: 3, turn: 'R' }, { len: 6, turn: 'R' }] }
};
PX.openWalls = function (existing) {
  PX.W = { label: existing && existing.label || '', walls: existing && existing.walls ? JSON.parse(JSON.stringify(existing.walls)) : JSON.parse(JSON.stringify(PRESETS.rect.walls)) };
  if (!existing) PX.W.walls.forEach(function (w) { w.len = ''; });
  screen('✏️ Room by walls',
    '<div class="px-note">Stand in a corner and walk the room. Enter each wall in order and which way you turn at the end of it. Works for L shapes, notches and angled walls.</div>' +
    '<div class="px-row"><input id="pxWLabel" class="px-in" placeholder="Name (e.g. Garage)" value="' + esc(PX.W.label) + '" oninput="PX.W.label=this.value"></div>' +
    '<div class="px-chips"><button class="px-chip" onclick="PX.wallsPreset(\'rect\')">▭ Rectangle</button><button class="px-chip" onclick="PX.wallsPreset(\'L\')">⌐ L shape</button></div>' +
    '<div id="pxWDraw" class="px-draw"></div><div id="pxWStat" class="px-stat"></div><div id="pxWList"></div>' +
    '<button class="btn-add" onclick="PX.wallAdd()">＋ Add wall</button>',
    '<button class="btn-icon" onclick="PX.close()">Cancel</button><button class="btn-icon gold" onclick="PX.wallsSave()">✓ Use this area</button>');
  PX.wallsRender();
};
PX.wallsPreset = function (k) { PX.W.walls = JSON.parse(JSON.stringify(PRESETS[k].walls)); PX.wallsRender(); };
PX.wallAdd = function () { PX.W.walls.push({ len: '', turn: 'R' }); PX.wallsRender(); setTimeout(function () { const ins = document.querySelectorAll('#pxWList input'); if (ins.length) ins[ins.length - 1].focus(); }, 0); };
PX.wallRm = function (i) { PX.W.walls.splice(i, 1); PX.wallsRender(); };
PX.wallsRender = function () {
  const list = document.getElementById('pxWList'); if (!list) return;
  list.innerHTML = PX.W.walls.map(function (w, i) {
    const last = i === PX.W.walls.length - 1;
    const custom = w.turn !== 'R' && w.turn !== 'L';
    return '<div class="px-wall"><span class="px-wn">' + (i + 1) + '</span>' +
      '<input class="px-in" type="number" inputmode="decimal" step="0.01" min="0" placeholder="Length m" value="' + esc(w.len) + '" oninput="PX.W.walls[' + i + '].len=this.value;PX.wallsDraw()">' +
      (last ? '<span class="px-turn-end">back to start</span>' :
        '<select class="px-in px-turn" onchange="PX.W.walls[' + i + '].turn=(this.value===\'C\'?\'45\':this.value);PX.wallsRender()">' +
        '<option value="R"' + (w.turn === 'R' ? ' selected' : '') + '>then turn right ↱</option><option value="L"' + (w.turn === 'L' ? ' selected' : '') + '>then turn left ↰</option><option value="C"' + (custom ? ' selected' : '') + '>then angle…</option></select>' +
        (custom ? '<input class="px-in px-ang" type="number" step="1" value="' + esc(w.turn) + '" title="Degrees to the right (negative = left)" oninput="PX.W.walls[' + i + '].turn=this.value;PX.wallsDraw()">' : '')) +
      '<button class="btn-remove" onclick="PX.wallRm(' + i + ')">✕</button></div>';
  }).join('');
  PX.wallsDraw();
};
PX.wallsCalc = function () {
  const ok = PX.W.walls.filter(function (w) { return parseFloat(w.len) > 0; }).length === PX.W.walls.length && PX.W.walls.length >= 3;
  const r = wallsToPoints(PX.W.walls);
  const area = r.pts.length >= 3 ? polyArea(r.pts) : 0;
  return { ok: ok, pts: r.pts, gap: r.gap, area: area, perim: r.pts.length >= 2 ? perimeter(r.pts) : 0 };
};
PX.wallsDraw = function () {
  const c = PX.wallsCalc(), d = document.getElementById('pxWDraw'), st = document.getElementById('pxWStat');
  if (d) d.innerHTML = c.pts.length >= 2 ? shapeSvg(c.pts, { w: 320, h: 220, pad: 26, labels: true }) : '<div class="px-empty">Enter the wall lengths to see the shape</div>';
  if (st) {
    const tol = Math.max(0.05, c.perim * 0.02);
    st.innerHTML = '<strong>' + c.area.toFixed(2) + ' m²</strong> · ' + c.perim.toFixed(2) + ' m around' +
      (c.ok && c.gap > tol ? '<div class="px-warn">The walls miss the starting corner by ' + c.gap.toFixed(2) + ' m. Check a length or a turn. The area closes it with a straight line.</div>' : '');
  }
};
PX.wallsSave = function () {
  const c = PX.wallsCalc();
  if (!c.ok || c.area <= 0) { alert('Enter a length for every wall (at least 3 walls).'); return; }
  saveShape({ src: 'walls', label: PX.W.label, area: c.area, perim: c.perim, pts: c.pts.map(function (p) { return [r2(p[0]), r2(p[1])]; }), walls: PX.W.walls });
};

// ===================================================================
//  2. MAP OUTLINE (aerial photo + GPS)
// ===================================================================
PX.loadLeaflet = function () {
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (PX._lf) return PX._lf;
  PX._lf = new Promise(function (res, rej) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/leaflet/leaflet.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js';
    s.onload = function () { res(window.L); }; s.onerror = function () { PX._lf = null; rej(new Error('Map could not load. Check the signal.')); };
    document.head.appendChild(s);
  });
  return PX._lf;
};
const LAYERS = {
  qld: { name: 'QLD aerial', url: 'https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer/tile/{z}/{y}/{x}', attr: '© State of Queensland (CC BY 4.0)', maxNative: 20 },
  esri: { name: 'World aerial', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: 'Imagery © Esri, Maxar, Earthstar Geographics', maxNative: 19 }
};
PX.openMap = function (existing) {
  PX.M = { label: existing && existing.label || '', ll: existing && existing.ll ? existing.ll.slice() : [], layer: (existing && existing.layer) || 'qld' };
  const addr = [S.client.address, S.client.suburb].filter(Boolean).join(', ');
  screen('🛰 Map outline',
    '<div class="px-row"><input id="pxMAddr" class="px-in" placeholder="Address" value="' + esc(addr) + '"><button class="btn-icon" onclick="PX.mapFind()">Find</button><button class="btn-icon" onclick="PX.mapLocate()" title="My location">📍</button></div>' +
    '<div id="pxMap" class="px-map"><div class="px-empty">Loading the map…</div></div>' +
    '<div class="px-row" style="margin-top:6px;"><input class="px-in" placeholder="Name (e.g. Driveway)" value="' + esc(PX.M.label) + '" oninput="PX.M.label=this.value"></div>' +
    '<div id="pxMStat" class="px-stat"></div>' +
    '<div class="px-chips"><button class="px-chip" onclick="PX.mapUndo()">↶ Undo corner</button><button class="px-chip" onclick="PX.mapClear()">Clear</button><button class="px-chip" onclick="PX.mapHere()">📍 Corner at my spot</button><button class="px-chip" id="pxMLayer" onclick="PX.mapLayer()">Layer: ' + LAYERS[PX.M.layer].name + '</button></div>' +
    '<div class="px-note">Tap each corner of the area on the photo, in order. Drag a corner to fine tune it. Aerial photos can be a few years old, so check new slabs on site. 📍 adds a corner where you stand (GPS is good to about 3 to 5 m, so use it for big areas).</div>',
    '<button class="btn-icon" onclick="PX.close()">Cancel</button><button class="btn-icon gold" onclick="PX.mapSave()">✓ Use this area</button>');
  PX.mapStat();
  return PX.loadLeaflet().then(function (L) {
    const box = document.getElementById('pxMap'); if (!box) return;
    box.innerHTML = '';
    const map = PX.map = L.map(box, { zoomControl: true, attributionControl: true, maxZoom: 22, tap: true });
    PX.mapSetLayer(PX.M.layer);
    PX.mLine = L.polygon([], { color: '#0ABAB5', weight: 3, fillOpacity: 0.25 }).addTo(map);
    PX.mMarks = [];
    map.on('click', function (e) { PX.M.ll.push([e.latlng.lat, e.latlng.lng]); PX.mapDraw(); });
    if (PX.M.ll.length) { PX.mapDraw(); map.fitBounds(PX.mLine.getBounds(), { padding: [30, 30], maxZoom: 21 }); }
    else { map.setView([-27.93, 153.35], 12); if (addr) PX.mapFind(); else PX.mapLocate(); }
  }).catch(function (e) { const box = document.getElementById('pxMap'); if (box) box.innerHTML = '<div class="px-empty">' + esc(e.message) + '</div>'; });
};
PX.mapSetLayer = function (k) {
  const L = window.L, map = PX.map; if (!L || !map) return;
  if (PX.mTiles) map.removeLayer(PX.mTiles);
  const d = LAYERS[k];
  PX.mTiles = L.tileLayer(d.url, { maxNativeZoom: d.maxNative, maxZoom: 22, attribution: d.attr }).addTo(map);
  // if the Queensland photos won't load (no signal to that server, or outside QLD), fall back to the world layer
  let bad = 0, good = 0;
  PX.mTiles.on('tileload', function () { good++; });
  PX.mTiles.on('tileerror', function () { bad++; if (k === 'qld' && bad === 6 && good === 0) { toast('Queensland aerial not loading here. Switched to the world aerial.'); PX.mapSetLayer('esri'); } });
  PX.M.layer = k;
  const b = document.getElementById('pxMLayer'); if (b) b.textContent = 'Layer: ' + d.name;
};
PX.mapLayer = function () { PX.mapSetLayer(PX.M.layer === 'qld' ? 'esri' : 'qld'); };
PX.mapFind = function () {
  const q = (document.getElementById('pxMAddr') || {}).value || '';
  if (!q.trim()) return;
  fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=au&q=' + encodeURIComponent(q + (/qld|nsw|queensland/i.test(q) ? '' : ', QLD')))
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (j && j[0] && PX.map) PX.map.setView([parseFloat(j[0].lat), parseFloat(j[0].lon)], 20);
      else toast('Address not found. Use 📍 or zoom in by hand.');
    }).catch(function () { toast('Address search needs signal. Use 📍 or zoom in by hand.'); });
};
PX.mapLocate = function (cb) {
  if (!navigator.geolocation) { toast('This phone has no GPS access'); return; }
  navigator.geolocation.getCurrentPosition(function (p) {
    PX.lastFix = p.coords;
    const L = window.L;
    if (PX.map && L) {
      PX.map.setView([p.coords.latitude, p.coords.longitude], Math.max(PX.map.getZoom(), 19));
      if (PX.mMe) PX.map.removeLayer(PX.mMe);
      PX.mMe = L.circle([p.coords.latitude, p.coords.longitude], { radius: p.coords.accuracy || 5, color: '#3b82f6', weight: 1, fillOpacity: 0.15 }).addTo(PX.map);
    }
    if (cb) cb(p.coords);
  }, function (e) { toast(e && e.code === 1 ? 'Location is blocked. Allow it in the phone settings.' : 'No GPS fix yet. Try again outside.'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
};
PX.mapHere = function () {
  PX.mapLocate(function (c) {
    if (c.accuracy > 15) toast('GPS is only good to ' + Math.round(c.accuracy) + ' m here. Tapping the photo is more accurate.');
    PX.M.ll.push([c.latitude, c.longitude]); PX.mapDraw();
  });
};
PX.mapUndo = function () { PX.M.ll.pop(); PX.mapDraw(); };
PX.mapClear = function () { PX.M.ll = []; PX.mapDraw(); };
PX.mapDraw = function () {
  const L = window.L;
  if (PX.map && L) {
    PX.mLine.setLatLngs(PX.M.ll);
    (PX.mMarks || []).forEach(function (m) { PX.map.removeLayer(m); });
    PX.mMarks = PX.M.ll.map(function (p, i) {
      const m = L.marker(p, { draggable: true, icon: L.divIcon({ className: 'px-vtx', html: '<span>' + (i + 1) + '</span>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(PX.map);
      m.on('drag', function (e) { PX.M.ll[i] = [e.latlng.lat, e.latlng.lng]; PX.mLine.setLatLngs(PX.M.ll); PX.mapStat(); });
      return m;
    });
  }
  PX.mapStat();
};
PX.mapCalc = function () {
  const pts = llToMetres(PX.M.ll);
  return { pts: pts, area: pts.length >= 3 ? polyArea(pts) : 0, perim: pts.length >= 2 ? perimeter(pts) : 0 };
};
PX.mapStat = function () {
  const c = PX.mapCalc(), st = document.getElementById('pxMStat'); if (!st) return;
  st.innerHTML = PX.M.ll.length < 3 ? 'Tap at least 3 corners' : '<strong>' + c.area.toFixed(1) + ' m²</strong> · ' + c.perim.toFixed(1) + ' m around · ' + PX.M.ll.length + ' corners';
};
PX.mapSave = function () {
  const c = PX.mapCalc();
  if (PX.M.ll.length < 3 || c.area <= 0) { alert('Tap at least 3 corners on the map.'); return; }
  const minx = Math.min.apply(null, c.pts.map(function (p) { return p[0]; })), miny = Math.min.apply(null, c.pts.map(function (p) { return p[1]; }));
  saveShape({ src: 'map', label: PX.M.label, area: c.area, perim: c.perim, layer: PX.M.layer,
    ll: PX.M.ll.map(function (p) { return [Math.round(p[0] * 1e7) / 1e7, Math.round(p[1] * 1e7) / 1e7]; }),
    pts: c.pts.map(function (p) { return [r2(p[0] - minx), r2(p[1] - miny)]; }) });
};

// ===================================================================
//  shared: photo canvas with tap, drag and a magnifier
// ===================================================================
function loadImageFile(file, maxDim) {
  return new Promise(function (res, rej) {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      const s = Math.min(1, (maxDim || 1600) / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c);
    };
    img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('That photo could not be opened')); };
    img.src = url;
  });
}
PX.loadImageFile = loadImageFile;
function dataUrlToCanvas(u) {
  return new Promise(function (res, rej) {
    const img = new Image(); img.onload = function () { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); res(c); };
    img.onerror = rej; img.src = u;
  });
}
// A canvas the photo is drawn on. pts are kept in photo pixels.
function PhotoPad(host, photo, onChange, opts) {
  const self = this;
  this.photo = photo; this.pts = []; this.onChange = onChange; this.opts = opts || {};
  this.cv = document.createElement('canvas'); this.cv.className = 'px-photo';
  this.lp = document.createElement('canvas'); this.lp.className = 'px-loupe'; this.lp.width = this.lp.height = 128;
  host.innerHTML = ''; host.style.position = 'relative'; host.appendChild(this.cv); host.appendChild(this.lp);
  this.cv.width = photo.width; this.cv.height = photo.height;
  let drag = -1, down = false, moved = false;
  const toPhoto = function (e) { const r = self.cv.getBoundingClientRect(); return [(e.clientX - r.left) * self.cv.width / r.width, (e.clientY - r.top) * self.cv.height / r.height]; };
  const near = function (p) { const k = self.cv.width / self.cv.getBoundingClientRect().width; let best = -1, bd = 26 * k; self.pts.forEach(function (q, i) { const d = dist(p, q); if (d < bd) { bd = d; best = i; } }); return best; };
  this.cv.addEventListener('pointerdown', function (e) { e.preventDefault(); down = true; moved = false; try { self.cv.setPointerCapture(e.pointerId); } catch (x) {} const p = toPhoto(e); drag = near(p); self.cursor = p; self.draw(); });
  this.cv.addEventListener('pointermove', function (e) { if (!down) return; e.preventDefault(); moved = true; const p = toPhoto(e); self.cursor = p; if (drag >= 0) { self.pts[drag] = p; self.changed(); } self.draw(); });
  const up = function (e) { if (!down) return; down = false; const p = toPhoto(e); if (drag < 0 && (!self.opts.max || self.pts.length < self.opts.max)) { self.pts.push(p); self.changed(); } drag = -1; self.cursor = null; self.draw(); };
  this.cv.addEventListener('pointerup', up); this.cv.addEventListener('pointercancel', function () { down = false; drag = -1; self.cursor = null; self.draw(); });
  this.cv.style.touchAction = 'none';
  this.draw();
}
PhotoPad.prototype.changed = function () { if (this.onChange) this.onChange(this); };
PhotoPad.prototype.draw = function () {
  const c = this.cv.getContext && this.cv.getContext('2d'); if (!c) return;
  const k = Math.max(1, this.cv.width / 400);
  c.drawImage(this.base || this.photo, 0, 0);
  const layers = (this.layers || []).concat([{ pts: this.pts, color: this.opts.color || '#0ABAB5', closed: this.opts.closed !== false, labels: this.labels }]);
  layers.forEach(function (Ly) {
    if (!Ly.pts.length) return;
    c.lineWidth = 2.2 * k; c.strokeStyle = Ly.color; c.fillStyle = Ly.fill || 'rgba(10,186,181,.18)';
    c.beginPath(); Ly.pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    if (Ly.closed && Ly.pts.length > 2) { c.closePath(); c.fill(); }
    c.stroke();
    Ly.pts.forEach(function (p, i) {
      c.beginPath(); c.arc(p[0], p[1], 7 * k, 0, Math.PI * 2); c.fillStyle = Ly.color; c.fill();
      c.fillStyle = '#111'; c.font = 'bold ' + Math.round(9 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), p[0], p[1] + 0.5);
    });
    if (Ly.labels) Ly.labels.forEach(function (lb) {
      c.font = 'bold ' + Math.round(12 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4 * k; c.strokeStyle = '#111'; c.strokeText(lb.t, lb.x, lb.y); c.fillStyle = '#fff'; c.fillText(lb.t, lb.x, lb.y);
    });
  });
  // magnifier
  const lp = this.lp, lc = lp.getContext && lp.getContext('2d');
  if (!lc) return;
  if (!this.cursor) { lp.style.display = 'none'; return; }
  lp.style.display = 'block';
  const z = 3, s = 128 / z, p = this.cursor;
  lc.clearRect(0, 0, 128, 128);
  lc.save(); lc.beginPath(); lc.arc(64, 64, 63, 0, Math.PI * 2); lc.clip();
  lc.fillStyle = '#000'; lc.fillRect(0, 0, 128, 128);
  lc.drawImage(this.cv, p[0] - s / 2 * k, p[1] - s / 2 * k, s * k, s * k, 0, 0, 128, 128);
  lc.restore();
  lc.strokeStyle = '#0ABAB5'; lc.lineWidth = 2; lc.beginPath(); lc.arc(64, 64, 63, 0, Math.PI * 2); lc.stroke();
  lc.strokeStyle = '#fff'; lc.lineWidth = 1; lc.beginPath(); lc.moveTo(64, 50); lc.lineTo(64, 78); lc.moveTo(50, 64); lc.lineTo(78, 64); lc.stroke();
  const r = this.cv.getBoundingClientRect(), left = (p[0] / this.cv.width) * r.width < r.width / 2;
  lp.style.left = left ? '' : '6px'; lp.style.right = left ? '6px' : '';
};
PX.PhotoPad = PhotoPad;
// sort tapped corners into a loop around their middle (so any tap order works for 4 corners)
function orderLoop(pts) {
  const cx = pts.reduce(function (s, p) { return s + p[0]; }, 0) / pts.length, cy = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
  return pts.slice().sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });
}
PX.orderLoop = orderLoop;

// ===================================================================
//  3. PHOTO MEASURE (a known object on the floor sets the scale)
// ===================================================================
const REFS = {
  a4:   { name: 'A4 sheet', w: 0.297, h: 0.210 },
  t600: { name: '600 × 600 tile', w: 0.6, h: 0.6 },
  t450: { name: '450 × 450 tile', w: 0.45, h: 0.45 },
  t300: { name: '300 × 300 tile', w: 0.3, h: 0.3 },
  mat:  { name: '1.2 × 0.9 m board', w: 1.2, h: 0.9 },
  custom: { name: 'Custom size', w: 1, h: 1 }
};
PX.REFS = REFS;
PX.openPhotoMeasure = function () {
  PX.P = { ref: 'a4', cw: 1, ch: 1, step: 'photo', label: '', H: null };
  screen('📷 Photo measure',
    '<div id="pxPStep"></div><div id="pxPPad" class="px-pad"></div><div id="pxPStat" class="px-stat"></div><div id="pxPCtl"></div>',
    '<button class="btn-icon" onclick="PX.close()">Cancel</button><button class="btn-icon gold" id="pxPGo" onclick="PX.photoNext()">Next</button>');
  PX.photoStep();
};
PX.photoStep = function () {
  const st = document.getElementById('pxPStep'), ctl = document.getElementById('pxPCtl'), go = document.getElementById('pxPGo');
  if (!st) return;
  const P = PX.P;
  if (P.step === 'photo') {
    st.innerHTML = '<div class="px-note"><strong>1.</strong> Lay something of a known size flat on the floor, in the middle of the area: an A4 sheet, a tile or a board. Stand back and take one photo that shows the whole floor and the object.</div>' +
      '<div class="px-row"><label class="btn-icon gold px-file">📷 Take photo<input type="file" accept="image/*" capture="environment" onchange="PX.photoPick(this)"></label><label class="btn-icon px-file">🖼 From gallery<input type="file" accept="image/*" onchange="PX.photoPick(this)"></label></div>';
    ctl.innerHTML = ''; go.style.display = 'none';
  } else if (P.step === 'ref') {
    st.innerHTML = '<div class="px-note"><strong>2.</strong> What is on the floor? Then tap its 4 corners, going round it. Start at a corner and go along the <strong>long side</strong> first. Drag a dot to fine tune.</div>' +
      '<div class="px-row"><select class="px-in" onchange="PX.P.ref=this.value;PX.photoStep()">' + Object.keys(REFS).map(function (k) { return '<option value="' + k + '"' + (k === P.ref ? ' selected' : '') + '>' + REFS[k].name + '</option>'; }).join('') + '</select></div>' +
      (P.ref === 'custom' ? '<div class="px-row"><input class="px-in" type="number" step="0.01" value="' + P.cw + '" oninput="PX.P.cw=parseFloat(this.value)||0;PX.photoRefChanged()" placeholder="Long side m"><input class="px-in" type="number" step="0.01" value="' + P.ch + '" oninput="PX.P.ch=parseFloat(this.value)||0;PX.photoRefChanged()" placeholder="Short side m"></div>' : '');
    ctl.innerHTML = '<div class="px-chips"><button class="px-chip" onclick="PX.pad.pts.pop();PX.pad.changed();PX.pad.draw()">↶ Undo</button></div>';
    go.style.display = ''; go.textContent = 'Next';
  } else if (P.step === 'outline') {
    st.innerHTML = '<div class="px-note"><strong>3.</strong> Tap each corner of the floor area, going round it. Lengths show on each side. Keep the outline on the floor itself, not up the walls.</div>' +
      '<div class="px-row"><input class="px-in" placeholder="Name (e.g. Garage)" value="' + esc(P.label) + '" oninput="PX.P.label=this.value"></div>';
    ctl.innerHTML = '<div class="px-chips"><button class="px-chip" onclick="PX.pad.pts.pop();PX.pad.changed();PX.pad.draw()">↶ Undo corner</button><button class="px-chip" onclick="PX.P.step=\'ref\';PX.photoStartRef()">Redo the reference</button></div>' +
      '<label class="px-check"><input type="checkbox" id="pxPKeep" checked> Keep this photo with the job</label>';
    go.style.display = ''; go.textContent = '✓ Use this area';
  }
};
PX.photoPick = function (input) {
  const f = input.files && input.files[0]; if (!f) return;
  PX.P.file = f;
  loadImageFile(f, 1600).then(function (cv) { PX.P.photo = cv; PX.P.step = 'ref'; PX.photoStep(); PX.photoStartRef(); })
    .catch(function (e) { alert(e.message); });
};
PX.photoStartRef = function () {
  PX.P.H = null;
  PX.pad = new PhotoPad(document.getElementById('pxPPad'), PX.P.photo, function () { PX.photoRefChanged(); }, { max: 4, color: '#f2c94c' });
  PX.photoStep();
  PX.photoRefChanged();
};
PX.photoRefSize = function () { const r = REFS[PX.P.ref]; return PX.P.ref === 'custom' ? [PX.P.cw, PX.P.ch] : [r.w, r.h]; };
PX.photoRefChanged = function () {
  const st = document.getElementById('pxPStat'); if (!st || !PX.pad) return;
  const n = PX.pad.pts.length;
  st.innerHTML = n < 4 ? 'Reference: tap corner ' + (n + 1) + ' of 4' : '✓ Reference set. Tap Next.';
};
// image -> floor (metres). The 4 reference corners are tapped going round, long side first.
PX.photoComputeH = function (refPts, wh) {
  const W = wh[0], Hm = wh[1];
  return homography(refPts, [[0, 0], [W, 0], [W, Hm], [0, Hm]]);
};
PX.photoNext = function () {
  const P = PX.P;
  if (P.step === 'ref') {
    if (!PX.pad || PX.pad.pts.length !== 4) { alert('Tap the 4 corners of the reference first.'); return; }
    const wh = PX.photoRefSize(); if (!(wh[0] > 0 && wh[1] > 0)) { alert('Enter the size of the reference.'); return; }
    P.refPts = PX.pad.pts.slice();
    P.H = PX.photoComputeH(P.refPts, wh);
    if (!P.H) { alert('Those 4 points do not make a shape. Tap the corners again.'); return; }
    P.step = 'outline'; PX.photoStep();
    PX.pad = new PhotoPad(document.getElementById('pxPPad'), P.photo, function () { PX.photoOutline(); }, { color: '#0ABAB5' });
    PX.pad.layers = [{ pts: P.refPts, color: '#f2c94c', closed: true, fill: 'rgba(242,201,76,.25)' }];
    PX.pad.draw(); PX.photoOutline();
  } else if (P.step === 'outline') {
    const c = PX.photoCalc();
    if (PX.pad.pts.length < 3 || !(c.area > 0)) { alert('Tap at least 3 corners of the floor.'); return; }
    const keep = (document.getElementById('pxPKeep') || {}).checked;
    if (keep && P.photo) PX.photoAddCanvas(P.photo, (P.label || 'Floor') + ' (measured ' + c.area.toFixed(1) + ' m²)');
    saveShape({ src: 'photo', label: P.label, area: c.area, perim: c.perim, ref: P.ref, pts: c.pts.map(function (p) { return [r2(p[0]), r2(p[1])]; }) });
  }
};
PX.photoCalc = function () {
  const P = PX.P, pts = PX.pad.pts.map(function (p) { return applyH(P.H, p); });
  return { pts: pts, area: pts.length >= 3 ? polyArea(pts) : 0, perim: pts.length >= 2 ? perimeter(pts) : 0 };
};
PX.photoOutline = function () {
  const P = PX.P, st = document.getElementById('pxPStat'); if (!P.H || !PX.pad) return;
  const c = PX.photoCalc(), ip = PX.pad.pts;
  PX.pad.labels = ip.length >= 2 ? ip.map(function (p, i) {
    if (ip.length < 3 && i === ip.length - 1) return null;
    const q = ip[(i + 1) % ip.length];
    return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, t: dist(c.pts[i], c.pts[(i + 1) % c.pts.length]).toFixed(2) + ' m' };
  }).filter(Boolean) : null;
  PX.pad.draw();
  // how far the outline reaches from the reference: the further, the rougher
  let far = 0; const rw = PX.photoRefSize();
  c.pts.forEach(function (p) { far = Math.max(far, Math.hypot(p[0] - rw[0] / 2, p[1] - rw[1] / 2)); });
  const ratio = far / Math.max(rw[0], rw[1]);
  if (st) st.innerHTML = ip.length < 3 ? 'Tap the floor corners' : '<strong>' + c.area.toFixed(2) + ' m²</strong> · ' + c.perim.toFixed(2) + ' m around' +
    (ratio > 12 ? '<div class="px-warn">The outline is a long way from the reference, so this is a rough figure. A bigger reference (a tile or board) near the middle is more accurate. Check one length with the tape.</div>' : '');
};

// ===================================================================
//  4. SITE PHOTOS (kept on this phone, keyed to the quote)
// ===================================================================
function db() {
  if (PX._db) return PX._db;
  PX._db = new Promise(function (res, rej) {
    if (!window.indexedDB) { rej(new Error('This browser cannot store photos')); return; }
    const r = indexedDB.open(PX.DB_NAME, 1);
    r.onupgradeneeded = function () { const s = r.result.createObjectStore('photos', { keyPath: 'id' }); s.createIndex('qkey', 'qkey'); };
    r.onsuccess = function () { res(r.result); }; r.onerror = function () { PX._db = null; rej(r.error || new Error('Photo storage is not available')); };
  });
  return PX._db;
}
function tx(mode, fn) {
  return db().then(function (d) { return new Promise(function (res, rej) { const t = d.transaction('photos', mode); const out = fn(t.objectStore('photos')); t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); }; t.onerror = function () { rej(t.error); }; }); });
}
PX.photoKey = function () { return S.saveKey || 'unsaved'; };
PX.photos = [];
PX.photosLoad = function () {
  const k = PX.photoKey();
  return db().then(function (d) {
    return new Promise(function (res) {
      const out = []; const req = d.transaction('photos', 'readonly').objectStore('photos').index('qkey').openCursor(IDBKeyRange.only(k));
      req.onsuccess = function () { const c = req.result; if (c) { out.push(c.value); c.continue(); } else res(out); };
      req.onerror = function () { res([]); };
    });
  }).then(function (list) { list.sort(function (a, b) { return a.at - b.at; }); if (PX.photoKey() === k) PX.photos = list; PX.photosRender(); return list; })
    .catch(function () { PX.photos = []; PX.photosRender(); return []; });
};
function toJpeg(cv, max, q) {
  const s = Math.min(1, max / Math.max(cv.width, cv.height));
  const c = document.createElement('canvas'); c.width = Math.round(cv.width * s); c.height = Math.round(cv.height * s);
  c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/jpeg', q), w: c.width, h: c.height };
}
PX.photoAddCanvas = function (cv, caption, kind) {
  const big = toJpeg(cv, 1600, 0.8), th = toJpeg(cv, 320, 0.7);
  const rec = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), qkey: PX.photoKey(), caption: caption || '', onQuote: false,
    kind: kind || 'site', url: big.url, thumb: th.url, w: big.w, h: big.h, at: Date.now() };
  PX.photos.push(rec); PX.photosRender();
  return tx('readwrite', function (s) { s.put(rec); }).then(function () { return rec; }).catch(function (e) { toast('Photo not stored: ' + e.message); return rec; });
};
PX.photosPick = function (input) {
  const files = Array.prototype.slice.call(input.files || []); input.value = '';
  files.reduce(function (p, f) { return p.then(function () { return loadImageFile(f, 2000).then(function (cv) { return PX.photoAddCanvas(cv, ''); }); }); }, Promise.resolve())
    .then(function () { if (files.length) toast('📷 ' + files.length + ' photo' + (files.length > 1 ? 's' : '') + ' added'); })
    .catch(function (e) { alert(e.message); });
};
PX.photoSet = function (id, field, val) {
  const r = PX.photos.find(function (x) { return x.id === id; }); if (!r) return;
  r[field] = val; tx('readwrite', function (s) { s.put(r); }).catch(function () {});
  if (field === 'onQuote') PX.photosRender();
};
PX.photoDel = function (id) {
  if (!confirm('Delete this photo from the phone?')) return;
  PX.photos = PX.photos.filter(function (x) { return x.id !== id; }); PX.photosRender();
  tx('readwrite', function (s) { s.delete(id); }).catch(function () {});
};
PX.photoView = function (id) {
  const r = PX.photos.find(function (x) { return x.id === id; }); if (!r) return;
  screen('📷 ' + esc(r.caption || 'Photo'), '<img src="' + r.url + '" style="width:100%;border-radius:8px;display:block;">',
    '<button class="btn-icon" onclick="PX.close()">Close</button><button class="btn-icon" onclick="PX.photoShare(\'' + id + '\')">Share</button><button class="btn-icon gold" onclick="PX.openPreview(\'' + id + '\')">🎨 Floor preview</button>');
};
PX.photoShare = function (id) {
  const r = PX.photos.find(function (x) { return x.id === id; }); if (!r) return;
  fetch(r.url).then(function (x) { return x.blob(); }).then(function (b) {
    const f = new File([b], (r.caption || 'Poxit photo').replace(/[^\w\- ]+/g, '') + '.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: r.caption || 'Poxit Flooring' });
    const a = document.createElement('a'); a.href = r.url; a.download = f.name; a.click();
  }).catch(function () {});
};
PX.photosRekey = function (from, to) {
  if (!to || from === to) return Promise.resolve();
  return db().then(function (d) {
    return new Promise(function (res) {
      const t = d.transaction('photos', 'readwrite'), st = t.objectStore('photos'), req = st.index('qkey').openCursor(IDBKeyRange.only(from));
      req.onsuccess = function () { const c = req.result; if (c) { const v = c.value; v.qkey = to; c.update(v); c.continue(); } };
      t.oncomplete = function () { res(); }; t.onerror = function () { res(); };
    });
  }).then(function () { return PX.photosLoad(); }).catch(function () {});
};
PX.photosRender = function () {
  const el = document.getElementById('pxPhotosGrid'), cnt = document.getElementById('pxPhotosCount'); if (!el) return;
  if (cnt) cnt.textContent = PX.photos.length ? PX.photos.length + ' · ' + PX.photos.filter(function (x) { return x.onQuote; }).length + ' on quote' : '';
  el.innerHTML = PX.photos.length ? PX.photos.map(function (r) {
    return '<div class="px-ph">' +
      '<img src="' + r.thumb + '" alt="" onclick="PX.photoView(\'' + r.id + '\')">' +
      (r.kind === 'preview' ? '<span class="px-ph-tag">Preview</span>' : '') +
      '<input class="px-in" placeholder="Caption" value="' + esc(r.caption) + '" onchange="PX.photoSet(\'' + r.id + '\',\'caption\',this.value)">' +
      '<div class="px-ph-row"><label><input type="checkbox"' + (r.onQuote ? ' checked' : '') + ' onchange="PX.photoSet(\'' + r.id + '\',\'onQuote\',this.checked)"> On quote</label>' +
      '<button class="btn-remove" onclick="PX.photoDel(\'' + r.id + '\')">✕</button></div></div>';
  }).join('') : '<div class="px-empty">No photos yet. Photos stay on this phone with the quote. Tick "On quote" to print them on the quote.</div>';
};
// "Site photos" page on the quote PDF for the photos ticked "On quote"
PX.photosDocHtml = function () {
  const list = PX.photos.filter(function (x) { return x.onQuote; }).slice(0, 8);
  if (!list.length) return '';
  return '<div style="page-break-before:always;"></div><div class="section-heading"><span class="section-title">Site Photos</span></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px;">' + list.map(function (r) {
      return '<div style="width:calc(50% - 5px);break-inside:avoid;page-break-inside:avoid;"><img src="' + r.url + '" style="width:100%;height:210px;object-fit:cover;border-radius:4px;display:block;">' +
        (r.caption || r.kind === 'preview' ? '<div style="font-size:10.5px;color:#333;margin-top:3px;">' + esc(r.kind === 'preview' ? 'Artist preview' + (r.caption ? ': ' + r.caption.replace(/^Preview:\s*/, '') : '') : r.caption) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
};

// ===================================================================
//  5. FLOOR PREVIEW: lay a finish onto the client's own photo
// ===================================================================
const FINISHES = [
  { id: 'fk-grey', group: 'Flake', name: 'Grey granite', base: '#8a8d90', mix: [['#1c1c1c', 30], ['#5c6066', 25], ['#b9bcbf', 25], ['#f4f4f2', 20]] },
  { id: 'fk-salt', group: 'Flake', name: 'Salt and pepper', base: '#d9d9d6', mix: [['#111111', 35], ['#f7f7f5', 45], ['#8a8a88', 20]] },
  { id: 'fk-char', group: 'Flake', name: 'Charcoal', base: '#3a3b3d', mix: [['#0f0f10', 35], ['#55585c', 35], ['#9a9da1', 20], ['#e8e8e6', 10]] },
  { id: 'fk-coast', group: 'Flake', name: 'Coastal', base: '#9aa3a8', mix: [['#2d3f55', 25], ['#7e93a6', 25], ['#d8dcd8', 30], ['#1b1b1b', 20]] },
  { id: 'fk-earth', group: 'Flake', name: 'Earth', base: '#9b8b77', mix: [['#3a2c22', 25], ['#a07a55', 30], ['#d9c9ae', 30], ['#151413', 15]] },
  { id: 'mt-silver', group: 'Metallic', name: 'Silver storm', metallic: ['#2c2f33', '#7d8389', '#d5d9dc'] },
  { id: 'mt-ocean', group: 'Metallic', name: 'Ocean', metallic: ['#0d2a3a', '#1f6f8b', '#9fd3dc'] },
  { id: 'mt-copper', group: 'Metallic', name: 'Copper', metallic: ['#2b1a12', '#8a4b2a', '#e0a46e'] },
  { id: 'mt-black', group: 'Metallic', name: 'Black pearl', metallic: ['#050506', '#2a2b30', '#8c8f99'] },
  { id: 'sc-grey', group: 'Solid', name: 'Mid grey', solid: '#7b7f83' },
  { id: 'sc-dark', group: 'Solid', name: 'Dark grey', solid: '#3d4044' },
  { id: 'sc-light', group: 'Solid', name: 'Light grey', solid: '#b9bcbe' },
  { id: 'sc-sand', group: 'Solid', name: 'Sandstone', solid: '#c8b89b' },
  { id: 'ts-char', group: 'Tinted seal', name: 'Charcoal tint', tint: '#3b3d40' },
  { id: 'ts-slate', group: 'Tinted seal', name: 'Slate grey tint', tint: '#6d7378' },
  { id: 'ts-terra', group: 'Tinted seal', name: 'Terracotta tint', tint: '#9a5a3c' },
  { id: 'ts-sand', group: 'Tinted seal', name: 'Sandstone tint', tint: '#b9a27f' }
];
PX.FINISHES = FINISHES;
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rng(seed) { let s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; }; }
// A tile that repeats every `metres`; returns { levels:[ImageData...], size, metres }
function makeTexture(f) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'); const rnd = rng(9137);
  let metres = 1;
  if (f.mix) {
    g.fillStyle = f.base; g.fillRect(0, 0, N, N);
    const tot = f.mix.reduce(function (s, m) { return s + m[1]; }, 0);
    const count = 9000;
    for (let i = 0; i < count; i++) {
      let r = rnd() * tot, col = f.mix[0][0];
      for (let k = 0; k < f.mix.length; k++) { r -= f.mix[k][1]; if (r <= 0) { col = f.mix[k][0]; break; } }
      const x = rnd() * N, y = rnd() * N, sz = 3 + rnd() * 6, a = rnd() * Math.PI;
      g.fillStyle = col;
      for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) {
        if (x + ox < -12 || x + ox > N + 12 || y + oy < -12 || y + oy > N + 12) continue;
        g.beginPath();
        const sides = 4 + Math.floor(rnd() * 3);
        for (let s = 0; s < sides; s++) { const ang = a + s / sides * Math.PI * 2, rr = sz * (0.6 + rnd() * 0.5); g.lineTo(x + ox + Math.cos(ang) * rr, y + oy + Math.sin(ang) * rr * 0.8); }
        g.closePath(); g.fill();
      }
    }
    metres = 1;
  } else if (f.metallic) {
    // domain warped noise: slow flowing swirls with brighter veins, like a poured metallic
    metres = 6;
    const M = 512; c.width = c.height = M;
    const cols = f.metallic.map(hexRgb), img = g.createImageData(M, M), d = img.data;
    const G = 64, grid = new Float32Array(G * G); for (let i = 0; i < G * G; i++) grid[i] = rnd();
    const vn = function (x, y, gs) {      // tileable value noise on a gs x gs lattice (gs divides G)
      const fx = x * gs, fy = y * gs, ix = Math.floor(fx), iy = Math.floor(fy), tx_ = fx - ix, ty = fy - iy, st = G / gs;
      const at = function (a, b) { a = ((a % gs) + gs) % gs; b = ((b % gs) + gs) % gs; return grid[(b * st) * G + a * st]; };
      const sx = tx_ * tx_ * (3 - 2 * tx_), sy = ty * ty * (3 - 2 * ty);
      return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy; };
    const fbm = function (x, y) { return vn(x, y, 2) * 0.5 + vn(x, y, 4) * 0.27 + vn(x, y, 8) * 0.14 + vn(x, y, 16) * 0.09; };
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      const u = x / M, v = y / M;
      const qx = fbm(u, v), qy = fbm(u + 0.37, v + 0.71);
      const rx = fbm(u + 0.9 * qx, v + 0.9 * qy), ry = fbm(u + 0.9 * qy + 0.13, v + 0.9 * qx + 0.29);
      let t = fbm(u + 0.8 * rx, v + 0.8 * ry);
      t = Math.min(1, Math.max(0, (t - 0.25) * 1.9));
      const vein = Math.pow(1 - Math.abs(Math.sin((rx + ry) * 9.0)), 10) * 0.55;
      const a = t < 0.5 ? cols[0] : cols[1], b = t < 0.5 ? cols[1] : cols[2], k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const i4 = (y * M + x) * 4;
      d[i4] = Math.min(255, a[0] + (b[0] - a[0]) * k + vein * (cols[2][0] - a[0]));
      d[i4 + 1] = Math.min(255, a[1] + (b[1] - a[1]) * k + vein * (cols[2][1] - a[1]));
      d[i4 + 2] = Math.min(255, a[2] + (b[2] - a[2]) * k + vein * (cols[2][2] - a[2])); d[i4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  } else if (f.solid) {
    metres = 1;
    g.fillStyle = f.solid; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 6000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(rnd() * N, rnd() * N, 2, 2); }
  }
  const levels = []; let cur = c; const N0 = c.width;
  for (let s = N0; s >= 16; s >>= 1) {
    if (s !== N0) { const nc = document.createElement('canvas'); nc.width = nc.height = s; const nx = nc.getContext('2d'); nx.imageSmoothingQuality = 'high'; nx.drawImage(cur, 0, 0, s, s); cur = nc; }
    levels.push({ size: s, data: cur.getContext('2d').getImageData(0, 0, s, s).data });
  }
  return { levels: levels, metres: metres };
}
PX._tex = {};
function texFor(f) { if (!PX._tex[f.id]) PX._tex[f.id] = makeTexture(f); return PX._tex[f.id]; }
// Paint finish f into the floor quad of `photo`. quad: 4 photo points going round. dims: [w m, d m]
PX.renderPreview = function (photo, quad, f, dims, sheen) {
  const W = photo.width, Hh = photo.height;
  const out = document.createElement('canvas'); out.width = W; out.height = Hh;
  const o = out.getContext('2d'); o.drawImage(photo, 0, 0);
  const H = homography(quad, [[0, 0], [dims[0], 0], [dims[0], dims[1]], [0, dims[1]]]);
  if (!H) return out;
  // mask with soft edges
  const mk = document.createElement('canvas'); mk.width = W; mk.height = Hh;
  const m = mk.getContext('2d'); m.fillStyle = '#fff'; m.beginPath(); quad.forEach(function (p, i) { if (i) m.lineTo(p[0], p[1]); else m.moveTo(p[0], p[1]); }); m.closePath(); m.fill();
  const mask = m.getImageData(0, 0, W, Hh).data;
  const src = o.getImageData(0, 0, W, Hh), sd = src.data;
  let minx = W, miny = Hh, maxx = 0, maxy = 0; quad.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
  minx = Math.max(0, Math.floor(minx)); miny = Math.max(0, Math.floor(miny)); maxx = Math.min(W - 1, Math.ceil(maxx)); maxy = Math.min(Hh - 1, Math.ceil(maxy));
  // average brightness of the floor in the photo, for keeping its light and shadow
  let sum = 0, n = 0; const lum = new Float32Array(W * Hh);
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) { const i = y * W + x; const l = (sd[i * 4] * 0.299 + sd[i * 4 + 1] * 0.587 + sd[i * 4 + 2] * 0.114) / 255; lum[i] = l; if (mask[i * 4] > 127) { sum += l; n++; } }
  const avg = n ? sum / n : 0.5;
  // smoothed light: blur the brightness so the old floor's pattern doesn't show through, only its lighting
  const tint = f.tint ? hexRgb(f.tint) : null;
  const T = f.tint ? null : texFor(f);
  const gloss = sheen === 'Gloss' ? 1 : sheen === 'Satin' ? 0.5 : 0.15;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
    const i = y * W + x, a = mask[i * 4] / 255; if (a <= 0) continue;
    const l = lum[i], light = Math.max(0.35, Math.min(1.45, 0.25 + 0.75 * (l / (avg || 0.5))));
    let r, g, b;
    if (tint) {
      const k = 0.62; r = sd[i * 4] * (1 - k) + tint[0] * k * light; g = sd[i * 4 + 1] * (1 - k) + tint[1] * k * light; b = sd[i * 4 + 2] * (1 - k) + tint[2] * k * light;
    } else {
      const p = applyH(H, [x + 0.5, y + 0.5]), q = applyH(H, [x + 1.5, y + 0.5]);
      const mpp = Math.max(1e-6, Math.hypot(q[0] - p[0], q[1] - p[1]));   // metres per photo pixel here
      const texPerPx = mpp / T.metres * T.levels[0].size;
      let lv = 0; while (lv < T.levels.length - 1 && T.levels[lv].size / 2 >= T.levels[0].size / Math.max(1, texPerPx)) lv++;
      lv = Math.min(T.levels.length - 1, lv + 1);   // a touch softer than the photo's own detail
      const Lv = T.levels[lv], s = Lv.size;
      let u = (p[0] / T.metres) % 1; if (u < 0) u += 1; let v = (p[1] / T.metres) % 1; if (v < 0) v += 1;
      const ti = ((Math.floor(v * s) % s) * s + (Math.floor(u * s) % s)) * 4;
      r = Lv.data[ti] * light; g = Lv.data[ti + 1] * light; b = Lv.data[ti + 2] * light;
    }
    const spec = Math.max(0, l - 0.78) * 2.2 * gloss * 255;
    r = Math.min(255, r + spec); g = Math.min(255, g + spec); b = Math.min(255, b + spec);
    sd[i * 4] = sd[i * 4] * (1 - a) + r * a; sd[i * 4 + 1] = sd[i * 4 + 1] * (1 - a) + g * a; sd[i * 4 + 2] = sd[i * 4 + 2] * (1 - a) + b * a;
  }
  o.putImageData(src, 0, 0);
  return out;
};
PX.openPreview = function (photoId) {
  PX.V = { finish: 'fk-grey', dims: [6, 6], sheen: 'Gloss', photoId: photoId || null };
  screen('🎨 Floor preview',
    '<div id="pxVStep"></div><div id="pxVPad" class="px-pad"></div><div id="pxVCtl"></div>',
    '<button class="btn-icon" onclick="PX.close()">Close</button><button class="btn-icon gold" id="pxVGo" onclick="PX.previewNext()">Next</button>');
  const r = photoId && PX.photos.find(function (x) { return x.id === photoId; });
  if (r) dataUrlToCanvas(r.url).then(function (cv) { PX.previewStart(cv); });
  else PX.previewPickStep();
};
PX.previewPickStep = function () {
  document.getElementById('pxVStep').innerHTML = '<div class="px-note">Take a photo of the client\'s floor from the doorway, or pick one of the job photos. Then tap the 4 corners of the floor and pick a finish.</div>' +
    '<div class="px-row"><label class="btn-icon gold px-file">📷 Take photo<input type="file" accept="image/*" capture="environment" onchange="PX.previewPick(this)"></label><label class="btn-icon px-file">🖼 From gallery<input type="file" accept="image/*" onchange="PX.previewPick(this)"></label></div>' +
    (PX.photos.length ? '<div class="px-mini">' + PX.photos.filter(function (x) { return x.kind !== 'preview'; }).map(function (r) { return '<img src="' + r.thumb + '" onclick="PX.close();PX.openPreview(\'' + r.id + '\')">'; }).join('') + '</div>' : '');
  document.getElementById('pxVGo').style.display = 'none';
};
PX.previewPick = function (input) {
  const f = input.files && input.files[0]; if (!f) return;
  loadImageFile(f, 1400).then(function (cv) { PX.photoAddCanvas(cv, 'Floor before'); PX.previewStart(cv); }).catch(function (e) { alert(e.message); });
};
PX.previewStart = function (cv) {
  if (cv.width > 1400 || cv.height > 1400) { const s = 1400 / Math.max(cv.width, cv.height), c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * s); c2.height = Math.round(cv.height * s); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); cv = c2; }
  PX.V.photo = cv; PX.V.step = 'quad';
  document.getElementById('pxVStep').innerHTML = '<div class="px-note">Tap the 4 corners of the floor (any order). Drag a dot to fine tune. Anything inside the outline gets the new finish.</div>';
  document.getElementById('pxVCtl').innerHTML = '<div class="px-chips"><button class="px-chip" onclick="PX.pad.pts.pop();PX.pad.draw()">↶ Undo</button></div>';
  PX.pad = new PhotoPad(document.getElementById('pxVPad'), cv, null, { max: 4 });
  const go = document.getElementById('pxVGo'); go.style.display = ''; go.textContent = 'Next';
};
PX.previewNext = function () {
  if (PX.V.step === 'quad') {
    if (!PX.pad || PX.pad.pts.length !== 4) { alert('Tap the 4 corners of the floor.'); return; }
    PX.V.quad = orderLoop(PX.pad.pts);
    PX.V.step = 'finish';
    PX.previewControls(); PX.previewRender();
    document.getElementById('pxVGo').textContent = '💾 Save to job photos';
  } else if (PX.V.step === 'finish' && PX.V.out) {
    const f = FINISHES.find(function (x) { return x.id === PX.V.finish; });
    PX.photoAddCanvas(PX.V.out, 'Preview: ' + f.group + ', ' + f.name, 'preview').then(function () { toast('💾 Preview saved to job photos'); });
  }
};
PX.previewControls = function () {
  const groups = {}; FINISHES.forEach(function (f) { (groups[f.group] = groups[f.group] || []).push(f); });
  document.getElementById('pxVStep').innerHTML = '';
  document.getElementById('pxVCtl').innerHTML = Object.keys(groups).map(function (g) {
    return '<div class="px-glabel">' + g + '</div><div class="px-chips">' + groups[g].map(function (f) {
      const sw = f.mix ? f.mix.map(function (m) { return m[0]; }) : f.metallic ? f.metallic : [f.solid || f.tint];
      return '<button class="px-chip px-fin' + (f.id === PX.V.finish ? ' on' : '') + '" onclick="PX.V.finish=\'' + f.id + '\';PX.previewControls();PX.previewRender()"><span class="px-sw" style="background:linear-gradient(90deg,' + sw.join(',') + ')"></span>' + f.name + '</button>';
    }).join('') + '</div>';
  }).join('') +
    '<div class="px-glabel">Sheen</div><div class="px-chips">' + ['Matte', 'Satin', 'Gloss'].map(function (s) { return '<button class="px-chip' + (s === PX.V.sheen ? ' on' : '') + '" onclick="PX.V.sheen=\'' + s + '\';PX.previewControls();PX.previewRender()">' + s + '</button>'; }).join('') + '</div>' +
    '<div class="px-glabel">Floor size in the photo (sets the flake scale)</div><div class="px-row"><input class="px-in" type="number" step="0.1" value="' + PX.V.dims[0] + '" oninput="PX.V.dims[0]=parseFloat(this.value)||6;PX.previewRenderSoon()"><span style="align-self:center;color:var(--muted);">×</span><input class="px-in" type="number" step="0.1" value="' + PX.V.dims[1] + '" oninput="PX.V.dims[1]=parseFloat(this.value)||6;PX.previewRenderSoon()"><span style="align-self:center;color:var(--muted);">m</span></div>' +
    '<div class="px-chips" style="margin-top:8px;"><button class="px-chip" onclick="PX.previewCompare()">👆 Hold to see before</button><button class="px-chip" onclick="PX.previewShare()">📤 Send to client</button><button class="px-chip" onclick="PX.V.step=\'quad\';PX.previewStart(PX.V.photo)">Redo corners</button></div>' +
    '<div class="px-note" style="margin-top:8px;">An artist impression to help the client choose. Colours vary between screens, so confirm with a real sample.</div>';
  const b = document.querySelector('#pxVCtl .px-chip[onclick^="PX.previewCompare"]');
  if (b) { b.onpointerdown = function () { PX.previewShow(PX.V.photo); }; b.onpointerup = b.onpointerleave = function () { PX.previewShow(PX.V.out); }; b.onclick = null; }
};
PX.previewShow = function (cv) { const c = PX.pad && PX.pad.cv; if (!c || !cv) return; c.getContext('2d').drawImage(cv, 0, 0); };
PX.previewRenderSoon = function () { clearTimeout(PX._vr); PX._vr = setTimeout(PX.previewRender, 250); };
PX.previewRender = function () {
  const f = FINISHES.find(function (x) { return x.id === PX.V.finish; });
  const pad = PX.pad; if (!pad) return;
  const go = document.getElementById('pxVGo'); if (go) go.disabled = true;
  setTimeout(function () {
    PX.V.out = PX.renderPreview(PX.V.photo, PX.V.quad, f, PX.V.dims, PX.V.sheen);
    pad.base = PX.V.out; pad.pts = []; pad.opts.max = 0; pad.layers = []; pad.draw();
    if (go) go.disabled = false;
  }, 20);
};
PX.previewShare = function () {
  if (!PX.V.out) return;
  PX.V.out.toBlob(function (b) {
    const f = new File([b], 'Poxit floor preview.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Your new floor', text: 'Here is a preview of your floor with the new finish.' }).catch(function () {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); }
  }, 'image/jpeg', 0.88);
};

// ===================================================================
//  wiring into the Measure tab, the quote PDF and Save
// ===================================================================
PX.injectUi = function () {
  const tab = document.getElementById('tab-measure'); if (!tab || document.getElementById('pxTools')) return;
  const tools = document.createElement('div');
  tools.innerHTML = '<div class="card" id="pxTools"><div class="card-header"><div class="card-title">Measure Faster</div></div><div class="card-body">' +
    '<div class="px-tools">' +
      '<button class="px-tool" onclick="PX.editIdx=null;PX.openWalls()"><b>✏️</b><span>Room by walls</span><i>L shapes and odd rooms</i></button>' +
      '<button class="px-tool" onclick="PX.editIdx=null;PX.openMap()"><b>🛰</b><span>Map outline</span><i>Driveways from the aerial</i></button>' +
      '<button class="px-tool" onclick="PX.editIdx=null;PX.openPhotoMeasure()"><b>📷</b><span>Photo measure</span><i>A4 sheet or tile for scale</i></button>' +
    '</div></div></div>';
  const photos = document.createElement('div');
  photos.innerHTML = '<div class="card" id="pxPhotos"><div class="card-header"><div class="card-title">📷 Site Photos <span id="pxPhotosCount" style="font-size:11px;color:var(--muted);font-family:\'DM Sans\',sans-serif;letter-spacing:0;"></span></div>' +
    '<button class="btn-icon" style="font-size:11px;padding:6px 10px;" onclick="PX.openPreview()">🎨 Floor preview</button></div><div class="card-body">' +
    '<div id="pxPhotosGrid" class="px-grid"></div>' +
    '<div class="px-row"><label class="btn-icon gold px-file">📷 Take photo<input type="file" accept="image/*" capture="environment" onchange="PX.photosPick(this)"></label><label class="btn-icon px-file">🖼 Add from gallery<input type="file" accept="image/*" multiple onchange="PX.photosPick(this)"></label></div>' +
    '</div></div>';
  const info = tab.querySelector('.info-box');
  if (info && info.nextSibling) tab.insertBefore(tools.firstChild, info.nextSibling); else tab.insertBefore(tools.firstChild, tab.firstChild);
  const nav = tab.querySelector('.nav-row'); tab.insertBefore(photos.firstChild, nav);
  // the Review tab's AI Floor Visualiser card gets the photo preview
  const vo = document.getElementById('vizOutput');
  if (vo && !document.getElementById('pxVizBtn')) {
    const b = document.createElement('button'); b.id = 'pxVizBtn'; b.className = 'btn-icon'; b.style.cssText = 'width:100%;margin-top:8px;';
    b.textContent = '🎨 Preview it on the client\'s own photo'; b.onclick = function () { PX.openPreview(); };
    vo.parentNode.insertBefore(b, vo);
  }
  PX.photosLoad();
};
PX.install = function () {
  // poly shapes in the Measure list
  if (typeof shapeArea === 'function' && !shapeArea.__px) {
    const sa = shapeArea;
    shapeArea = function (s) { return s && s.type === 'poly' ? (parseFloat(s.area) || 0) : sa(s); };
    shapeArea.__px = true;
  }
  if (typeof renderMeasure === 'function' && !renderMeasure.__px) {
    const rm = renderMeasure;
    renderMeasure = function () {
      rm();
      const c = document.getElementById('measureShapesC'); if (!c) return;
      const cards = c.children;
      measureShapes.forEach(function (s, i) { if (s.type === 'poly' && cards[i]) cards[i].outerHTML = PX.polyCard(s, i); });
      updateMeasureAreas();
    };
    renderMeasure.__px = true;
  }
  // photos on the quote PDF
  if (typeof quoteDocHtml === 'function' && !quoteDocHtml.__px) {
    const qd = quoteDocHtml;
    quoteDocHtml = function () {
      const html = qd.apply(this, arguments), ph = PX.photosDocHtml();
      if (!ph) return html;
      // inside the page (before the div that closes it), just above the footer
      const ft = html.lastIndexOf('<div class="doc-footer">'), cl = ft > -1 ? html.lastIndexOf('</div>', ft) : -1;
      return cl > -1 ? html.slice(0, cl) + ph + html.slice(cl) : html.replace('</body>', ph + '</body>');
    };
    quoteDocHtml.__px = true;
  }
  // photos follow the quote when it is first saved, and reload when another quote is opened
  if (typeof saveQuote === 'function' && !saveQuote.__px) {
    const sq = saveQuote;
    saveQuote = async function () {
      const before = S.saveKey;
      const r = await sq.apply(this, arguments);
      if (!before && S.saveKey) await PX.photosRekey('unsaved', S.saveKey);
      return r;
    };
    saveQuote.__px = true;
  }
  if (typeof renderEverything === 'function' && !renderEverything.__px) {
    const re = renderEverything;
    renderEverything = function () { const r = re.apply(this, arguments); PX.photosLoad(); return r; };
    renderEverything.__px = true;
  }
  PX.injectUi();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', PX.install); else PX.install();
})();
