// Сборка читательского издания:
//   node book/build.mjs
// Готовит public/ (страницы, стили, сценарий, шрифты, иллюстрацию) и корневой index.html.
// Затем обычная сборка проекта кладёт всё это в dist/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { page, makeCtx, SITE } from "./templates/page.mjs";
import { renderHome } from "./content/home.mjs";
import { renderRu, renderEn, checkPoem } from "./content/song.mjs";
import { renderCommentary } from "./content/commentary.mjs";
import { renderImages } from "./content/images.mjs";
import { renderAllusions } from "./content/allusions.mjs";
import { renderHistory } from "./content/history.mjs";
import { renderAbout, renderColophon } from "./content/backmatter.mjs";
import { poemRu } from "./content/russian.mjs";
import { poemEn } from "./content/english.mjs";

const BOOK = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BOOK, "..");
const PUBLIC = path.join(ROOT, "public");

checkPoem(poemRu);
checkPoem(poemEn);

fs.rmSync(PUBLIC, { recursive: true, force: true });
fs.mkdirSync(path.join(PUBLIC, "static", "fonts"), { recursive: true });
fs.mkdirSync(path.join(PUBLIC, "static", "img"), { recursive: true });

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}
copy(path.join(BOOK, "style.css"), path.join(PUBLIC, "static", "style.css"));
copy(path.join(BOOK, "book.js"), path.join(PUBLIC, "static", "book.js"));
copy(path.join(BOOK, "assets", "favicon.svg"), path.join(PUBLIC, "static", "favicon.svg"));
copy(path.join(BOOK, "assets", "cover.jpg"), path.join(PUBLIC, "static", "img", "cover.jpg"));
for (const file of fs.readdirSync(path.join(BOOK, "assets", "fonts"))) {
  copy(path.join(BOOK, "assets", "fonts", file), path.join(PUBLIC, "static", "fonts", file));
}

const BOOK_TITLE = "Любовная песнь Дж. Альфреда Пруфрока";

const PAGES = [
  {
    out: "index.html",
    dir: "",
    toRoot: true,
    title: `${BOOK_TITLE} — Т. С. Элиот`,
    desc: "Поэма Т. С. Элиота «Любовная песнь Дж. Альфреда Пруфрока»: русский перевод, английский оригинал, комментарий, история текста и справка об авторе.",
    navKey: "",
    pageName: "home",
    render: renderHome,
  },
  {
    out: "ru/song.html",
    dir: "ru",
    title: `${BOOK_TITLE} — читать · Т. С. Элиот`,
    desc: "Полный русский перевод поэмы Т. С. Элиота «Любовная песнь Дж. Альфреда Пруфрока» (131 строка) с английским оригиналом, эпиграфом из Данте и комментарием.",
    navKey: "song",
    reader: { slug: "song", title: BOOK_TITLE, sub: "Поэма · перевод", href: "ru/song.html" },
    dock: true,
    render: renderRu,
  },
  {
    out: "en/poem.html",
    dir: "en",
    title: "The Love Song of J. Alfred Prufrock — T. S. Eliot · original text",
    desc: "T. S. Eliot's The Love Song of J. Alfred Prufrock: the original text (1917) with line numbering, stanza breaks and a literal gloss of the Italian epigraph.",
    navKey: "song",
    htmlLang: "en",
    reader: { slug: "poem", title: "The Love Song of J. Alfred Prufrock", sub: "The original text", href: "en/poem.html" },
    dock: true,
    render: renderEn,
  },
  {
    out: "ru/commentary.html",
    dir: "ru",
    title: "Как устроена поэма — комментарий к «Пруфроку»",
    desc: "Комментарий к поэме Т. С. Элиота «Любовная песнь Дж. Альфреда Пруфрока»: голос, пять движений, строфика, ритм, повторы и вопросы.",
    navKey: "commentary",
    reader: { slug: "commentary", title: "Комментарий · I. Как устроена поэма", sub: "Голос, композиция, строфика и ритм", href: "ru/commentary.html" },
    dock: true,
    render: renderCommentary,
  },
  {
    out: "ru/images.html",
    dir: "ru",
    title: "Образы — комментарий к «Пруфроку»",
    desc: "Образы поэмы Т. С. Элиота «Любовная песнь Дж. Альфреда Пруфрока»: вечер-пациент, жёлтый туман-кот, кофейные ложки, глаза и булавка, персик, русалки.",
    navKey: "commentary",
    reader: { slug: "images", title: "Комментарий · II. Образы", sub: "Вечер-пациент, жёлтый кот, кофейные ложки, русалки", href: "ru/images.html" },
    dock: true,
    render: renderImages,
  },
  {
    out: "ru/allusions.html",
    dir: "ru",
    title: "Отсылки и контекст — комментарий к «Пруфроку»",
    desc: "Отсылки в поэме Т. С. Элиота «Любовная песнь Дж. Альфреда Пруфрока»: Данте, Шекспир, Марвелл, Евангелие, Гесиод и французский след.",
    navKey: "commentary",
    reader: { slug: "allusions", title: "Комментарий · III. Отсылки и контекст", sub: "Данте, Шекспир, Марвелл, Евангелие, Париж", href: "ru/allusions.html" },
    dock: true,
    render: renderAllusions,
  },
  {
    out: "ru/history.html",
    dir: "ru",
    title: "Послесловие. История текста — «Пруфрок»",
    desc: "История текста «Любовной песни Дж. Альфреда Пруфрока»: замысел 1910 года, тетрадь «Изобретения Мартовского зайца», Паунд, публикация в Poetry (1915) и книга 1917 года.",
    navKey: "history",
    reader: { slug: "history", title: "Послесловие. История текста", sub: "От тетради 1910 года до первой книги 1917-го", href: "ru/history.html" },
    dock: true,
    render: renderHistory,
  },
  {
    out: "about.html",
    dir: "",
    title: "Т. С. Элиот (1888–1965) — об авторе",
    desc: "Т. С. Элиот: краткая биография, книги и даты; справка к изданию «Любовной песни Дж. Альфреда Пруфрока».",
    navKey: "about",
    pageName: "plain",
    render: renderAbout,
  },
  {
    out: "colophon.html",
    dir: "",
    title: "Об издании — источники и принципы",
    desc: "Об издании: источники текста поэмы Т. С. Элиота, принципы русского перевода, иллюстрация, шрифты и конфиденциальность.",
    navKey: "",
    pageName: "plain",
    render: renderColophon,
  },
];

for (const spec of PAGES) {
  const ctx = makeCtx(spec.dir, spec.out);
  const html = page({
    ctx,
    title: spec.title,
    desc: spec.desc,
    content: spec.render(ctx),
    htmlLang: spec.htmlLang || "ru",
    navKey: spec.navKey || "",
    reader: spec.reader || null,
    pageName: spec.pageName || "page",
    dock: Boolean(spec.dock),
  });
  const target = path.join(spec.toRoot ? ROOT : PUBLIC, spec.out);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
  console.log(`  ${path.relative(ROOT, target).padEnd(26)} ${(html.length / 1024).toFixed(1)} KB`);
}

const count = PAGES.length;
console.log(`\n${SITE.name}: собрано страниц — ${count}.`);
