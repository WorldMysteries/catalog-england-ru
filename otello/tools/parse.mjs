// Разбор исходного текста пьесы (перевод П. И. Вейнберга) в структуру: акты → сцены → реплики.
import fs from 'node:fs';

const LAT = { A:'А',B:'В',C:'С',E:'Е',H:'Н',K:'К',M:'М',O:'О',P:'Р',T:'Т',X:'Х',a:'а',c:'с',e:'е',o:'о',p:'р',x:'х',y:'у' };

function fixLatin(s) {
  return s.replace(/[A-Za-zА-Яа-яЁё]+/g, (w) =>
    /[A-Za-z]/.test(w) && /[А-Яа-яЁё]/.test(w) ? w.replace(/[A-Za-z]/g, (c) => LAT[c] || c) : w
  );
}

function typo(s) {
  s = s.replace(/\.\.\./g, '…');
  s = s.replace(/^-\s+/, '— ').replace(/\s+-\s+/g, '\u00A0— ').replace(/\s+-$/, '\u00A0—');
  s = s.replace(/^\(Лодовико;$/, '(К Лодовико.)');
  s = s.replace(/Грацнано/g, 'Грациано');
  return s;
}

const SPEAKERS = [
  'Яго','Отелло','Дездемона','Кассио','Эмилия','Родриго','Лодовико','Брабанцио','Дож','Грациано',
  'Бьянка','Монтано','Шут','1-й сенатор','2-й сенатор','Сенатор','1-й офицер','2-й офицер','3-й офицер',
  '4-й офицер','Офицер','Один офицер','1-й музыкант','2-й музыкант','Музыкант','Гонец','Все','Герольд',
  'Дож и сенаторы','Матрос','Слуга','Сенаторы','Офицеры',
];

const ROMAN = { I:1, II:2, III:3, IV:4, V:5 };

const DIR_START = /^(Входит|Входят|Вбегает|Уходит|Уходят|Выходит|Выходят|Возвращается|Возвращаются|Появляется|Появляются|Приносят|Приводят|Трубы|Звонят|Музыка|Пушечные|За сценой|Крики|Из дома|С обеих|В отдалении|Бросается|Монтано уводят|Дездемона спит|Яго бросается|Яго выскакивает|Один офицер$)/;
const DIR_VERB = /(уходит|уходят|уносят|уводят|отходит|возвращается|появляется|выскакивает|бросается|убегает|обнажаются|обнажают|показываются|приносят|поражает)/;

function isHeader(block) {
  const m = block[0].match(/^(.+?)(?:\s*\((.*)\))?$/);
  if (!m) return null;
  const name = m[1].trim();
  if (!SPEAKERS.includes(name)) return null;
  const rest = block.slice(1);
  if (!rest.every((l) => /^\(.*\)$/.test(l))) return null;
  const notes = [];
  if (m[2]) notes.push(m[2]);
  rest.forEach((l) => notes.push(l.slice(1, -1)));
  return { name, note: notes.join('; ') };
}

function isDir(block) {
  const text = block.join(' ');
  if (block.every((l) => /^\(.*\)$/.test(l))) return true;
  if (DIR_START.test(text)) return true;
  if (text.length < 120 && !/[?!]/.test(text) && DIR_VERB.test(text)) return true;
  return false;
}

function isProse(lines) {
  if (lines.length === 1) return lines[0].length > 56;
  const body = lines.slice(0, -1);
  const avg = body.reduce((a, l) => a + l.length, 0) / body.length;
  return avg > 58;
}

function toSegs(block) {
  const segs = [];
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    if (isProse(buf)) segs.push({ t: 'p', text: buf.join(' ') });
    else segs.push({ t: 'v', lines: buf.slice() });
    buf = [];
  };
  for (const l of block) {
    if (/^\(.*\)$/.test(l)) { flush(); segs.push({ t: 'd', text: l }); }
    else buf.push(l);
  }
  flush();
  return segs;
}

const ENDS = /[.!?…:;,)»—]$/;

// Расстановка «ёлочек» с учётом кавычек, разнесённых по нескольким строкам реплики.
function requote(slots) {
  let open = false;
  for (const [obj, key] of slots) {
    let out = '';
    for (const ch of obj[key]) {
      if (ch === '«') { open = true; out += ch; }
      else if (ch === '»') { open = false; out += ch; }
      else if (ch === '"') { out += open ? '»' : '«'; open = !open; }
      else out += ch;
    }
    obj[key] = out;
  }
}

function finalize(acts) {
  for (const a of acts) for (const s of a.scenes) {
    for (const it of s.items) {
      const slots = [];
      if (it.type === 'dir') slots.push([it, 'text']);
      else for (const g of it.segs) {
        if (g.t === 'v') g.lines.forEach((_, i) => slots.push([g.lines, i]));
        else slots.push([g, 'text']);
      }
      requote(slots);
    }
    if (s.act === 3 && s.n === 2) {
      const d = s.items.find((x) => x.type === 'dir');
      if (d && /^Отелло, Яго/.test(d.text)) d.text = 'Входят ' + d.text;
    }
  }
  return acts;
}

export function parsePlay(raw, diag = null) {
  const blocks = raw.replace(/\r/g, '').split(/\n[ \t]*\n/)
    .map((b) => b.split('\n').map((l) => typo(fixLatin(l.trim()))).filter(Boolean))
    .filter((b) => b.length);

  const acts = [];
  let act = null, scene = null, speech = null, expectLoc = false, expectSpeech = false, pending = [];

  const flushPending = () => {
    if (scene) pending.forEach((d) => scene.items.push({ type: 'dir', text: d }));
    pending = [];
  };
  const closeSpeech = () => { flushPending(); speech = null; };

  let started = false;
  for (const b of blocks) {
    const first = b[0];
    if (/^АКТ\s/.test(first)) {
      closeSpeech();
      started = true;
      act = { n: acts.length + 1, title: first[0] + first.slice(1).toLowerCase(), scenes: [] };
      acts.push(act);
      continue;
    }
    if (!started) continue;
    const sm = first.match(/^СЦЕНА\s+([IVX]+)$/);
    if (sm) {
      closeSpeech();
      scene = { act: act.n, n: ROMAN[sm[1]], location: '', items: [] };
      act.scenes.push(scene);
      expectLoc = true; expectSpeech = false;
      continue;
    }
    if (/^1604$/.test(first)) continue;
    if (expectLoc) {
      expectLoc = false;
      const text = b.join('\n');
      if (b.length === 1) {
        const m = b[0].match(/^(.*?)\s+((?:Входит|Входят)\s.*)$/);
        if (m) { scene.location = m[1]; scene.items.push({ type: 'dir', text: m[2] }); }
        else scene.location = b[0];
      } else {
        scene.location = b[0];
        scene.items.push({ type: 'dir', text: b.slice(1).join(' ') });
      }
      continue;
    }
    const h = isHeader(b);
    if (h) {
      closeSpeech();
      speech = { type: 'speech', speaker: h.name, note: h.note, segs: [] };
      scene.items.push(speech);
      expectSpeech = true;
      continue;
    }
    if (expectSpeech) {
      speech.segs.push(...toSegs(b));
      expectSpeech = false;
      continue;
    }
    if (!speech || isDir(b)) {
      pending.push(b.join(' '));
      diag?.dirs.push(b.join(' '));
      continue;
    }
    // продолжение реплики после ремарки / разрыва строфы
    pending.forEach((d) => speech.segs.push({ t: 'd', text: d }));
    pending = [];
    const segs = toSegs(b);
    const last = speech.segs[speech.segs.length - 1];
    if (last && (last.t === 'v' || last.t === 'p') && segs[0] && segs[0].t !== 'd') {
      const prevLine = last.t === 'v' ? last.lines[last.lines.length - 1] : last.text;
      if (!ENDS.test(prevLine) && b.length === 1 && segs[0].t === 'v') {
        diag?.joined.push(prevLine + ' | ' + b[0]);
        if (last.t === 'v') last.lines[last.lines.length - 1] += ' ' + b[0]; else last.text += ' ' + b[0];
        segs.shift();
      }
    }
    diag?.conts.push(speech.speaker + ': ' + b.join(' / ').slice(0, 70));
    speech.segs.push(...segs);
  }
  closeSpeech();
  return finalize(acts);
}

export function loadPlay(file = new URL('./othello-weinberg.txt', import.meta.url), diag = null) {
  return parsePlay(fs.readFileSync(file, 'utf8'), diag);
}
