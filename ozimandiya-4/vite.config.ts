import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import { buildBook } from "./web/render.js";

/**
 * Многостраничное издание.
 *
 * Vite отвечает за копирование public/ (шрифты, иллюстрация, иконка) и за
 * стартовый index.html; готовые страницы и общий файл стилей записываются
 * в dist после формирования бандла. В режиме разработки те же страницы
 * отдаются напрямую из сборщика.
 */
function bookPlugin(): Plugin {
  let outDir = path.resolve(process.cwd(), "dist");
  let emitted = false;

  const emit = () => {
    if (emitted) return;
    emitted = true;

    const book = buildBook();
    fs.mkdirSync(outDir, { recursive: true });
    fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });

    for (const [name, html] of Object.entries(book.pages)) {
      fs.writeFileSync(path.join(outDir, name), html, "utf8");
    }
    fs.writeFileSync(path.join(outDir, "assets", "style.css"), book.css, "utf8");
    fs.copyFileSync(
      path.resolve(process.cwd(), "web/site.js"),
      path.join(outDir, "assets", "site.js"),
    );

    console.log(`Озимандия: страниц собрано — ${Object.keys(book.pages).length}.`);
  };

  return {
    name: "ozymandias-book",
    enforce: "pre",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || "/").split("?")[0];
        const book = buildBook();

        if (url === "/assets/style.css") {
          res.setHeader("Content-Type", "text/css; charset=utf-8");
          res.end(book.css);
          return;
        }
        if (url === "/assets/site.js") {
          res.setHeader("Content-Type", "text/javascript; charset=utf-8");
          res.end(fs.readFileSync(path.resolve(process.cwd(), "web/site.js"), "utf8"));
          return;
        }
        const name = url === "/" ? "index.html" : url.replace(/^\//, "");
        const html = book.pages[name];
        if (html) {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(html);
          return;
        }
        next();
      });
    },
    writeBundle: emit,
    closeBundle: emit,
  };
}

export default defineConfig({
  plugins: [bookPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
