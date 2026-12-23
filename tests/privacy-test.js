/*
 * Guard: test and install files may only hold made up phone numbers.
 * Real client numbers must never reach this repo (it is public). Fixtures use:
 *   0400 xxx xxx, 0411 00x xxx, 0412 345 678, 0491 570 xxx (reserved for fiction), 07 5550 xxxx (reserved for fiction)
 * and Poxit's own published business number.
 *
 *   node tests/privacy-test.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILES = []
  .concat(fs.readdirSync(path.join(ROOT, 'tests')).filter(f => /\.js$/.test(f)).map(f => 'tests/' + f))
  .concat(fs.readdirSync(path.join(ROOT, 'mac')).map(f => 'mac/' + f))
  .concat(fs.readdirSync(path.join(ROOT, 'apps-script')).filter(f => /\.md$/.test(f)).map(f => 'apps-script/' + f));

const PHONE = /(\+?61 ?4\d{2} ?\d{3} ?\d{3}|\b04\d{2} ?\d{3} ?\d{3}\b|\b0[2378] ?\d{4} ?\d{4}\b)/g;
const norm = s => s.replace(/[ +]/g, '').replace(/^61/, '0');
const MADE_UP = /^(0400\d{6}|041100\d{4}|0412345678|0491570\d{3}|0[2378]5550\d{4}|0478495995)$/;

let bad = 0, seen = 0;
FILES.forEach(f => {
  const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
  (text.match(PHONE) || []).forEach(n => {
    seen++;
    if (!MADE_UP.test(norm(n))) { bad++; console.log('FAIL ' + f + ' holds a phone number that is not one of the made up ranges (ending ' + norm(n).slice(-3) + ')'); }
  });
});
console.log('\n' + (bad ? 0 : 1) + ' passed, ' + bad + ' failed (' + seen + ' numbers in ' + FILES.length + ' files)');
process.exit(bad ? 1 : 0);
