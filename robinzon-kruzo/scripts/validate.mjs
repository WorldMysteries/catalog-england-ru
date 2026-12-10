import fs from 'node:fs';
import path from 'node:path';
const dir = 'public/glavy';
let problems = 0;
for (const f of fs.readdirSync(dir).sort()) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const body = s.split('<div class="chapter-text"')[1].split('<div class="chapter-endmark"')[0];
  for (const tag of ['blockquote', 'figure', 'p', 'div', 'section']) {
    const open = (body.match(new RegExp('<' + tag + '(?=[ >])', 'g')) || []).length;
    const close = (body.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    if (open !== close) { console.log('MISMATCH', f, tag, 'open', open, 'close', close); problems++; }
  }
}
// global page checks
for (const page of ['public/soderzhanie.html']) {
  const s = fs.readFileSync(page, 'utf8');
  for (const tag of ['div', 'section', 'ol', 'li', 'main', 'aside']) {
    const open = (s.match(new RegExp('<' + tag + '(?=[ >])', 'g')) || []).length;
    const close = (s.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    if (open !== close) { console.log('PAGE MISMATCH', page, tag, open, close); problems++; }
  }
}
console.log(problems ? problems + ' problems' : 'All generated markup balanced');
