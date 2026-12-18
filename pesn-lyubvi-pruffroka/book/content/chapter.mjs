import { readbar, pager, esc, chapterSubnav } from "../templates/page.mjs";

/** Парная цитата: английский оригинал, русский перевод и ссылка на строки. */
export function quoteFigure({ en = [], ru = [], it = [], ref = "", gloss = [] } = {}) {
  const block = (cls, lang, lines) =>
    lines.length
      ? `<blockquote class="${cls}"${lang ? ` lang="${lang}"` : ""}><p>${lines.map(esc).join("<br>")}</p></blockquote>`
      : "";
  const caption = ref ? `<figcaption>${esc(ref)}</figcaption>` : "";
  return `<figure class="quote">
  ${block("quote__it", "it", it)}
  ${block("quote__en", "en", en)}
  ${block("quote__gloss", "en", gloss)}
  ${block("quote__ru", "ru", ru)}
  ${caption}
</figure>`;
}

/** Раздел большой статьи с якорем и (необязательным) номером. */
export function section({ id, no = "", title, body, stop = true, cls = "" }) {
  const stopAttr = stop ? ` data-stop data-stop-title="${esc(title)}"` : "";
  return `<section class="sec${cls ? " " + cls : ""}" id="${esc(id)}"${stopAttr}>
  <h2>${no ? `<span class="sec__no" aria-hidden="true">${esc(no)}</span>` : ""}${title}</h2>
  ${body}
</section>`;
}

/**
 * Общий каркас страницы-главы: панель чтения, шапка статьи, подменю комментария,
 * чипсы разделов, тело и переходы.
 */
export function chapterPage(
  ctx,
  { kind = "Комментарий", numeral = "", title, sub = "", lede = "", chips = "", body = "", prev = null, next = null, slug = null },
) {
  const eyebrow = `${esc(kind)}${numeral ? ` <span class="eyebrow__sep">·</span> ${esc(numeral)}` : ""}`;
  const subnav = slug ? chapterSubnav(ctx, slug) : "";
  return `${readbar(ctx, {
    crumbs: [{ label: "Оглавление", path: "index.html" }, { label: "Комментарий" }],
    bookmark: true,
  })}
<article class="article prose prose--chapter" lang="ru">
  <header class="article__head">
    <p class="eyebrow">${eyebrow}</p>
    <h1 class="display article__title">${title}</h1>
    ${sub ? `<p class="article__sub">${sub}</p>` : ""}
    ${lede ? `<p class="article__lede">${lede}</p>` : ""}
  </header>
  ${subnav}
  ${chips}
  ${body}
</article>
${pager(ctx, { prev, next })}`;
}

export function prose(blocks) {
  return blocks.map((b) => (typeof b === "string" ? b : "")).join("\n");
}
