import { chromium, expect } from "@playwright/test";
import { readdir, mkdir } from "node:fs/promises";

const base = process.env.TEST_URL || "http://localhost:5173";
const browser = await chromium.launch({ headless: true });
const errors = [];
let checks = 0;
const check = (message) => {
  checks += 1;
  console.log(`PASS ${message}`);
};
await mkdir("artifacts", { recursive: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
page.on("pageerror", (error) => errors.push(error.message));

try {
  await page.goto(base, { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveText("Сердцетьмы");
  await expect(page.locator("[data-resume-label]")).toHaveText("Начать чтение");
  await page.screenshot({ path: "artifacts/test-home-desktop.png" });
  check("Home renders with a working reading entry");

  const secondPart = page.locator('[data-accordion="part-1"]');
  await secondPart.click();
  await expect(secondPart).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#part-1")).not.toHaveAttribute("inert", "");
  await expect(page.locator("#part-1 a").first()).toBeVisible();
  await secondPart.click();
  await expect(secondPart).toHaveAttribute("aria-expanded", "false");
  check("Contents accordion opens and closes accessibly");

  await page.goto(`${base}/chapter-01.html`, { waitUntil: "networkidle" });
  await expect(page.locator("[data-reader]")).toHaveAttribute(
    "data-reader-index",
    "0",
  );
  await page
    .getByRole("button", { name: "Настройки чтения", exact: true })
    .click();
  await expect(page.locator("#settings-dialog")).toBeVisible();
  await page.locator('[data-theme-choice="dark"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator('[data-font-step="1"]').click();
  await expect(page.locator("[data-font-value]")).toHaveText("22 px");
  await page.locator('[data-width="wide"]').click();
  await page.locator('[data-font-family="sans"]').click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#settings-dialog")).not.toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".reading-text")).toHaveCSS("font-size", "22px");
  await expect(page.locator("html")).toHaveCSS("--reading-width", "810px");
  check("Theme, font size, typeface and width persist after reload");

  await page.evaluate(() => {
    localStorage.removeItem("quiet-reader-progress");
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('[data-action="bookmark"]').click();
  await expect(page.locator('[data-action="bookmark"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto(`${base}/bookmarks.html`, { waitUntil: "networkidle" });
  await expect(page.locator(".bookmark-entry")).toHaveCount(1);
  await expect(page.locator(".bookmark-entry h3")).toHaveText(
    "Река в сумерках",
  );
  await page.locator(".bookmark-entry>a").click();
  await expect(page).toHaveURL(/chapter-01\.html#p-1/);
  check("Paragraph bookmarks survive navigation and return to the right place");

  await page
    .locator("#p-3")
    .evaluate((element) =>
      element.scrollIntoView({ behavior: "instant", block: "start" }),
    );
  await page.waitForTimeout(350);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("quiet-reader-progress")),
  );
  expect(saved.paragraph).toBe("p-3");
  await page.locator('[data-action="bookmark"]').click();
  await expect(page.locator('[data-action="bookmark"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const paragraphBookmarks = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("quiet-reader-bookmarks")),
  );
  expect(
    paragraphBookmarks.some((bookmark) => bookmark.paragraph === "p-3"),
  ).toBe(true);
  await page.goto(base, { waitUntil: "networkidle" });
  await expect(page.locator("[data-resume-label]")).toHaveText(
    "Продолжить чтение",
  );
  await expect(page.locator("[data-resume-link]")).toHaveAttribute(
    "href",
    /chapter-01\.html#p-3$/,
  );
  await page.locator("[data-resume-link]").click();
  const restoredTop = await page
    .locator("#p-3")
    .evaluate((element) => element.getBoundingClientRect().top);
  expect(restoredTop).toBeGreaterThan(70);
  expect(restoredTop).toBeLessThan(160);
  check("Reading position is saved automatically and resumed from the cover");

  const readingOffset = () => page.evaluate(() =>
    document.getElementById("p-3").getBoundingClientRect().top -
    document.querySelector(".reader-toolbar").getBoundingClientRect().bottom
  );
  const beforeFocus = await readingOffset();
  await page.locator('.reader-toolbar [data-action="focus"]').click();
  await expect(page.locator("body")).toHaveClass(/focus-mode/);
  await expect(page.locator(".site-header")).not.toBeVisible();
  expect(Math.abs(await readingOffset() - beforeFocus)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(page.locator(".site-header")).toBeVisible();
  expect(Math.abs(await readingOffset() - beforeFocus)).toBeLessThan(2);
  check("Distraction-free reading preserves position and supports a keyboard exit");

  await page.goto(`${base}/bookmarks.html`, { waitUntil: "networkidle" });
  await page.locator('[data-action="clear-bookmarks"]').click();
  await expect(page.locator("#clear-dialog")).toBeVisible();
  await page.locator('[data-action="confirm-clear"]').click();
  await expect(page.locator(".bookmark-entry")).toHaveCount(0);
  await expect(page.locator("[data-bookmarks-empty]")).toBeVisible();
  check("Bookmark clearing requires confirmation and restores the empty state");

  await page.goto(`${base}/characters.html`, { waitUntil: "networkidle" });
  await page.locator("#character-search").fill("Марлоу");
  expect(
    await page.locator(".character-entry:visible").count(),
  ).toBeGreaterThan(0);
  expect(await page.locator(".character-entry:visible").count()).toBeLessThan(
    10,
  );
  await page.locator("#character-search").fill("несуществующий герой");
  await expect(page.locator("[data-search-empty]")).toBeVisible();
  await page.locator("#character-search").fill("");
  await expect(page.locator(".character-entry:visible")).toHaveCount(10);
  check("Character search handles matching, empty and reset states");

  const pages = (await readdir("public")).filter((name) =>
    name.endsWith(".html"),
  );
  for (const name of pages) {
    const response = await page.goto(`${base}/${name}`, {
      waitUntil: "domcontentloaded",
    });
    expect(response.status(), name).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(overflow, `Desktop overflow in ${name}`).toBe(false);
  }
  check(`All ${pages.length} static pages load without desktop overflow`);

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const mobile = await mobileContext.newPage();
  mobile.on("pageerror", (error) => errors.push(error.message));
  for (const name of [
    "book.html",
    "chapter-01.html",
    "original-1.html",
    "characters.html",
    "author.html",
    "about.html",
    "bookmarks.html",
    "afterword.html",
  ]) {
    await mobile.goto(`${base}/${name}`, { waitUntil: "networkidle" });
    expect(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      `Mobile overflow in ${name}`,
    ).toBe(false);
  }
  await mobile.goto(base, { waitUntil: "networkidle" });
  await mobile.getByRole("button", { name: "Открыть меню" }).click();
  await expect(mobile.locator("#menu-dialog")).toBeVisible();
  await mobile.locator('#menu-dialog a[href="characters.html"]').click();
  await expect(mobile).toHaveURL(/characters\.html$/);
  await mobile.goto(`${base}/chapter-02.html`, { waitUntil: "networkidle" });
  await mobile.locator('[data-action="toc"]').click();
  await expect(mobile.locator("#toc-dialog")).toBeVisible();
  await mobile.locator('#toc-dialog a[href="chapter-03.html"]').click();
  await expect(mobile.locator("h1")).toHaveText("Берег слоновой кости");
  await mobile.screenshot({ path: "artifacts/test-reader-mobile.png" });
  check("Mobile layouts, menu and chapter navigation work");

  expect(errors).toEqual([]);
  check("No uncaught browser errors");
  console.log(`\n${checks} checks passed.`);
} finally {
  await browser.close();
}
