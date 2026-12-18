import { readbar, pager, esc, orn, icon } from "../templates/page.mjs";
import { poemRu } from "./russian.mjs";
import { poemEn } from "./english.mjs";

const TOTAL_LINES = 131;

function normalize(line) {
  return Array.isArray(line) ? { indent: line[0], text: line[1] } : { indent: 0, text: String(line) };
}

export function checkPoem(poem) {
  let lines = 0;
  let stanzas = 0;
  for (const mv of poem.movements) {
    const [from, to] = mv.range.split("–").map(Number);
    let mvStart = lines + 1;
    for (const st of mv.stanzas) {
      stanzas += 1;
      for (const raw of st) {
        normalize(raw);
        lines += 1;
      }
    }
    if (mvStart !== from || lines !== to) {
      throw new Error(`${poem.slug}: движение ${mv.id} не сходится с диапазоном ${mv.range} (получилось ${mvStart}–${lines})`);
    }
  }
  if (lines !== TOTAL_LINES) throw new Error(`${poem.slug}: строк ${lines}, ожидалось ${TOTAL_LINES}`);
  if (stanzas !== 18) throw new Error(`${poem.slug}: строф ${stanzas}, ожидалось 18`);
  if (poem.movements.length !== 5) throw new Error(`${poem.slug}: движений ${poem.movements.length}, ожидалось 5`);
  return { lines, stanzas };
}

export function renderPoem(poem) {
  let n = 0;
  const sections = poem.movements.map((mv) => {
    const stanzas = mv.stanzas
      .map((stanza) => {
        const start = n + 1;
        const lines = stanza
          .map((raw) => {
            n += 1;
            const { indent, text } = normalize(raw);
            return `<span class="ln" id="l${n}"${indent ? ` style="--ind:${indent}"` : ""}><span class="ln__t">${esc(text)}</span></span>`;
          })
          .join("\n");
        return `<div class="stanza" id="s${start}" style="--start:${start - 1}">\n${lines}\n</div>`;
      })
      .join("\n");
    return `<section class="movement" id="${mv.id}" data-stop data-stop-title="${esc(mv.numeral + ". " + mv.title)}" aria-labelledby="${mv.id}-t">
  <header class="movement__head">
    <h2 class="movement__title" id="${mv.id}-t"><span class="movement__num">${esc(mv.numeral)}</span><span class="movement__name">${esc(mv.title)}</span></h2>
    <p class="movement__range">${esc(mv.range)}</p>
  </header>
  <div class="movement__poem">
${stanzas}
  </div>
</section>`;
  });
  return `<div class="poem">\n${sections.join("\n")}\n</div>`;
}

function chipsFor(poem, label) {
  return `<nav class="chips" aria-label="${esc(label)}">
  <p class="chips__k">${esc(label)}</p>
  <ol>
    ${poem.movements
      .map(
        (mv) =>
          `<li><a class="chip" href="#${esc(mv.id)}"><span class="chip__n">${esc(mv.numeral)}</span><span class="chip__t">${esc(mv.title)}</span><span class="chip__r">${esc(mv.range)}</span></a></li>`,
      )
      .join("\n    ")}
  </ol>
</nav>`;
}

function itBlock(lines) {
  return lines.map((l) => `<p>${esc(l)}</p>`).join("\n");
}

export function renderRu(ctx) {
  const p = poemRu;
  return `${readbar(ctx, {
    crumbs: [{ label: "Оглавление", path: "index.html" }, { label: "Поэма" }],
    lang: { current: "ru", ru: "ru/song.html", en: "en/poem.html" },
    bookmark: true,
  })}
<article class="reader reader--ru" lang="ru">
  <header class="reader__head">
    <p class="eyebrow">Т. С. Элиот <span class="eyebrow__sep">·</span> 1915</p>
    <h1 class="display reader__title"><span class="reader__title-main">${esc(p.titleMain)}</span><span class="reader__title-sub">${esc(p.titleSub)}</span></h1>
    <p class="reader__sub">Перевод с английского · 131 строка · 18 строф</p>

    <figure class="epigraph">
      <blockquote class="epigraph__tr">${itBlock(p.epigraph.ru)}</blockquote>
      <figcaption><span>${esc(p.epigraph.source)}</span><span class="epigraph__note">${esc(p.epigraph.note)}</span></figcaption>
      <details class="epigraph__more">
        <summary>Оригинал по-итальянски</summary>
        <blockquote class="epigraph__it" lang="it">${itBlock(p.epigraph.it)}</blockquote>
      </details>
    </figure>

    <p class="reader__note">Нумерация строк и границы строф те же, что в английском тексте. Деление на пять движений — редакционное: у Элиота поэма членится только тремя звёздочками. Итальянский эпиграф дан в подстрочном переводе.</p>

    ${chipsFor(p, "Пять движений")}
  </header>

  ${renderPoem(p)}

  <p class="poem__end">${orn()}<span>Конец поэмы</span>${orn()}</p>

  <p class="poem__links"><a href="${ctx.href("en/poem.html")}">${icon("arrowRight")} Английский оригинал</a><a href="${ctx.href("ru/commentary.html")}">Как устроена поэма</a></p>
</article>
${pager(ctx, {
  prev: { label: "Оглавление", desc: "Об издании, содержание, как читать", path: "index.html" },
  next: { label: "Комментарий · I. Как устроена поэма", desc: "Голос, композиция, строфика и ритм", path: "ru/commentary.html" },
})}`;
}

export function renderEn(ctx) {
  const p = poemEn;
  return `${readbar(ctx, {
    crumbs: [{ label: "Оглавление", path: "index.html" }, { label: "Поэма", path: "ru/song.html" }, { label: "Оригинал" }],
    lang: { current: "en", ru: "ru/song.html", en: "en/poem.html" },
    bookmark: true,
  })}
<article class="reader reader--en" lang="en">
  <header class="reader__head">
    <p class="eyebrow">T. S. Eliot <span class="eyebrow__sep">·</span> 1915</p>
    <h1 class="display reader__title"><span class="reader__title-main">${esc(p.titleMain)}</span><span class="reader__title-sub">${esc(p.titleSub)}</span></h1>
    <p class="reader__sub">${esc(p.sub)} · first published in <cite>Poetry</cite>, June 1915</p>

    <figure class="epigraph">
      <blockquote class="epigraph__it" lang="it">${itBlock(p.epigraph.it)}</blockquote>
      <figcaption><span>${esc(p.epigraph.source)}</span><span class="epigraph__note">${esc(p.epigraph.note)}</span></figcaption>
      <details class="epigraph__more">
        <summary>A literal English gloss</summary>
        <blockquote class="epigraph__gloss" lang="en">${itBlock(p.epigraph.gloss)}</blockquote>
      </details>
    </figure>

    <p class="reader__note">The text follows the first book edition, <cite>Prufrock and Other Observations</cite> (London: The Egoist, 1917), with punctuation set to modern typographic style. Line numbering and stanza breaks are the same as in the Russian translation.</p>

    ${chipsFor(p, p.movementsTitle)}
  </header>

  ${renderPoem(p)}

  <p class="poem__end">${orn()}<span>The end</span>${orn()}</p>

  <p class="poem__links"><a href="${ctx.href("ru/song.html")}" hreflang="ru" lang="ru">${icon("arrowLeft")} Русский перевод</a><a href="${ctx.href("ru/commentary.html")}" lang="ru">Комментарий</a></p>
</article>
${pager(ctx, {
  prev: { label: "Поэма · русский перевод", desc: "«Любовная песнь Дж. Альфреда Пруфрока»", path: "ru/song.html" },
  next: { label: "Комментарий · I. Как устроена поэма", desc: "Голос, композиция, строфика и ритм", path: "ru/commentary.html" },
})}`;
}
