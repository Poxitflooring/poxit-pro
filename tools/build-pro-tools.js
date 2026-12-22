// Puts tools/pro-tools.css and tools/pro-tools.js into index.html between markers.
// Run: node tools/build-pro-tools.js   (then node tools/build-draft.js for the draft page)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'pro-tools.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'pro-tools.js'), 'utf8');
function put(src, start, end, body, anchor) {
  const a = src.indexOf(start), b = src.indexOf(end);
  if (a > -1 && b > a) return src.slice(0, a) + start + '\n' + body + '\n' + src.slice(b);
  const i = anchor === '</body>' ? src.lastIndexOf(anchor) : src.indexOf(anchor);
  if (i < 0) throw new Error('anchor not found: ' + anchor);
  return src.slice(0, i) + start + '\n' + body + '\n' + end + '\n' + src.slice(i);
}
html = put(html, '/* PX-CSS-START */', '/* PX-CSS-END */', css, '</style>');
html = put(html, '<!-- PX-JS-START -->', '<!-- PX-JS-END -->', '<script id="pxProTools">\n' + js + '\n</script>', '</body>');
fs.writeFileSync(file, html);
console.log('pro tools built into index.html (' + html.length + ' bytes)');
