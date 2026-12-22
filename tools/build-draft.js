// Builds draft.html from index.html: the same tool with a DRAFT banner, its own photo store,
// and nothing that writes to the sheet, Drive, Gmail or the quote and invoice numbers.
// Run after tools/build-pro-tools.js:  node tools/build-draft.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const head = '<script>window.PX = { DB_NAME: "poxit-photos-draft", DRAFT: true };</script>';
const guard = `<script id="pxDraftGuard">
(function () {
  const say = function (t) { if (window.PX && PX.toast) PX.toast(t); else try { alert(t); } catch (e) {} };
  const off = function (what) { return function () { say('Draft preview: ' + what + ' is off here. Use the normal Poxit Pro for real quotes.'); return Promise.resolve(null); }; };
  saveQuote = off('saving'); makeInvoice = off('invoicing'); bookIt = off('booking'); makeSignLink = off('signing links');
  if (typeof sendToGmail === 'function') sendToGmail = off('Gmail');
  if (typeof deleteQuote === 'function') deleteQuote = off('deleting');
  const readOnly = { getPrices: 1, ledger: 1 };
  const post = postToSheet;
  postToSheet = function (obj, t) { return obj && readOnly[obj.action] ? post(obj, t) : Promise.reject(new Error('Draft preview: nothing is saved to the sheet')); };
  const f = window.fetch;
  window.fetch = function (url, opts) {
    const u = String(url && url.url || url);
    if (u.indexOf('script.google.com') > -1) {
      const isGet = !opts || !opts.method || opts.method === 'GET';
      const ok = isGet && /[?&]action=(load|getJobs)(&|$)/.test(u);
      if (!ok && !(opts && opts.method === 'POST' && /"action":"(getPrices|ledger)"/.test(String(opts.body || '')))) return Promise.reject(new Error('Draft preview: nothing is saved to the sheet'));
    }
    return f.apply(this, arguments);
  };
  document.addEventListener('DOMContentLoaded', function () {
    const bar = document.createElement('div');
    bar.style.cssText = 'background:#f2c94c;color:#111;font:700 11px/1.3 "DM Sans",sans-serif;text-align:center;padding:6px 10px;letter-spacing:.5px;';
    bar.textContent = 'DRAFT PREVIEW · new measure tools, site photos and floor preview · saving is off';
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
</script>`;
html = html.replace('<title>', head + '\n<title>');
html = html.replace(/<title>([^<]*)<\/title>/, '<title>$1 (draft)</title>');
const i = html.indexOf('<!-- PX-JS-START -->');
if (i < 0) throw new Error('build pro tools first');
html = html.slice(0, i) + guard + '\n' + html.slice(i);
fs.writeFileSync(path.join(root, 'draft.html'), html);
console.log('draft.html written (' + html.length + ' bytes)');
