const assert = require("node:assert/strict");
const { join } = require("node:path");
const { test } = require("node:test");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const base = process.env.SITE_BASE_URL || "http://localhost:1313";
const screenshots = process.env.GAMES_SCREENSHOTS;

function contrast(first, second) {
  const luminance = (color) =>
    color
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map(Number)
      .map((value) => value / 255)
      .map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      )
      .reduce(
        (total, value, index) =>
          total + value * [0.2126, 0.7152, 0.0722][index],
        0,
      );
  const a = luminance(first),
    b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test("game directory supports localized entries, focus and reduced motion", async (t) => {
  const browser = await chromium.launch();
  try {
    for (const width of [1440, 390]) {
      for (const theme of ["light", "dark"]) {
        await t.test(`${width}px / ${theme}`, async () => {
          const mobile = width === 390;
          const english = theme === "light";
          const page = await browser.newPage({
            viewport: { width, height: mobile ? 844 : 900 },
            reducedMotion: mobile ? "reduce" : "no-preference",
          });
          try {
            const errors = [];
            page.on("pageerror", (error) => errors.push(error.message));
            await page.addInitScript(
              (theme) => localStorage.setItem("theme", theme),
              theme,
            );
            const prefix = english ? "/en" : "";
            await page.goto(`${base}${prefix}/`);
            if (mobile) await page.locator("#menu-toggle-mobile").click();
            const nav = page.locator(
              mobile ? "#menu-mobile" : "#header-desktop",
            );
            await nav
              .getByRole("link", {
                name: english ? "Games" : "游戏",
                exact: true,
              })
              .click();
            await page.waitForURL(`**${prefix}/games/`);
            if (mobile) {
              const toggle = page.locator("#menu-toggle-mobile");
              await toggle.click();
              await nav.waitFor({ state: "visible" });
              await toggle.click();
              await nav.waitFor({ state: "hidden" });
            }
            const entry = page.getByRole("link", {
              name: english ? /Play game Mario/ : /开始游戏 Mario/,
            });
            assert.equal(await entry.count(), 1);
            const format = await entry
              .locator(".game-entry-format")
              .innerText();
            const summary = await entry
              .locator(".game-entry-summary")
              .innerText();
            assert.match(format, english ? /adventure/i : /冒险/);
            assert.match(summary, english ? /dimension/i : /立体|纵深|维度/);
            assert.doesNotMatch(
              `${format} ${summary}`,
              /关卡|章节|\b(?:chapters?|levels?)\b/i,
            );
            const view = await entry.evaluate((link) => {
              const img = link.querySelector("img");
              const background = getComputedStyle(
                link,
                "::before",
              ).backgroundColor;
              const summary = getComputedStyle(
                link.querySelector(".game-entry-summary"),
              );
              const cta = getComputedStyle(
                link.querySelector(".game-entry-play"),
              );
              const active = getComputedStyle(
                document.querySelector("#header-desktop .menu-item.active"),
              );
              return {
                imageReady: img.complete && img.naturalWidth > 0,
                overflow: document.documentElement.scrollWidth > innerWidth,
                headingTop: document
                  .querySelector("#game-directory-title")
                  .getBoundingClientRect().top,
                navBottom: document
                  .querySelector(
                    innerWidth === 390 ? "#header-mobile" : "#header-desktop",
                  )
                  .getBoundingClientRect().bottom,
                summary: [summary.color, background],
                cta: [cta.color, cta.backgroundColor],
                nav: [active.color, active.backgroundColor],
              };
            });
            assert.equal(view.imageReady, true);
            assert.equal(view.overflow, false);
            assert.ok(
              view.headingTop >= view.navBottom,
              "heading clears the fixed header",
            );
            assert.ok(contrast(...view.summary) >= 4.5);
            assert.ok(contrast(...view.cta) >= 4.5);
            if (!mobile)
              assert.ok(
                contrast(...view.nav) >= 4.5,
                `nav colors: ${view.nav}`,
              );
            if (screenshots)
              await page.screenshot({
                path: join(screenshots, `games-${width}-${theme}.png`),
                animations: "disabled",
              });
            await page.keyboard.press("Tab");
            await entry.focus();
            const focus = await entry.evaluate((link) => ({
              ring: getComputedStyle(link).outlineStyle,
              animation: getComputedStyle(
                link.querySelector(".game-entry-media"),
                "::after",
              ).animationName,
            }));
            assert.equal(focus.ring, "solid");
            assert.equal(
              focus.animation,
              mobile ? "none" : "game-directory-sweep",
            );
            assert.equal(
              await entry.getAttribute("href"),
              `/caelum-beyond-dimensions/?lang=${english ? "en" : "zh-CN"}`,
            );
            assert.deepEqual(errors, []);
          } finally {
            await page.close();
          }
        });
      }
    }
  } finally {
    await browser.close();
  }
});
