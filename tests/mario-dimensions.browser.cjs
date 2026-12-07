const assert = require("node:assert/strict");
const { test } = require("node:test");
const { join } = require("node:path");
const { readFileSync } = require("node:fs");
const { chromium, webkit, devices } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);

const address = "http://127.0.0.1:8765/games/mario/?lang=zh-CN";
const source = readFileSync(
  join(__dirname, "../static/games/mario/index.html"),
  "utf8",
);
const screenshots = process.env.MARIO_SCREENSHOTS;
const capture = (page, name) =>
  screenshots &&
  page.screenshot({
    path: join(screenshots, name + ".png"),
    animations: "disabled",
  });

async function openGame(page) {
  const errors = [],
    external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (event) => {
    if (
      event.type() === "error" ||
      event.text().startsWith("Woodland renderer unavailable")
    )
      errors.push(event.text());
  });
  await page.route("**/*", (route) => {
    if (route.request().url() === address)
      return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: source,
      });
    external.push(route.request().url());
    return route.abort();
  });
  // Advance the browser's animation callback deterministically. Progress still requires player input.
  await page.addInitScript(() => {
    let timestamp = 1,
      callback;
    window.requestAnimationFrame = (next) => {
      callback = next;
      return 1;
    };
    window.advanceGame = (frames = 1) => {
      for (let i = 0; i < frames; i++) callback((timestamp += 1000 / 60));
    };
  });
  await page.goto(address);
  await page.evaluate(() => window.advanceGame());
  return { errors, external };
}

const advance = (page, frames) =>
  page.evaluate((n) => window.advanceGame(n), frames);
const meadow = (page) =>
  page.evaluate(() => ({ x: p.x, y: p.y, score, chapter, mode }));
const forest = (page) =>
  page.evaluate(() => ({
    ...walker,
    chapter,
    mode,
    score: Number($("score").textContent),
  }));

async function approachPortal(page) {
  const moveTo = (x) =>
    page.evaluate((target) => {
      for (let i = 0; i < 500 && p.x < target && mode === "playing"; i++)
        window.advanceGame();
    }, x);
  await page.keyboard.press("Enter");
  await page.keyboard.down("KeyD");
  for (const ledge of [
    475, 793, 1275, 1410, 1715, 2216, 2340, 2580, 2915, 3144,
  ]) {
    await moveTo(ledge);
    assert.equal(
      (await meadow(page)).mode,
      "playing",
      "reached meadow landmark " + ledge,
    );
    await page.keyboard.down("Space");
    await advance(page, 29);
    await page.keyboard.up("Space");
  }
  await moveTo(3367);
  await page.keyboard.up("KeyD");
  const before = await meadow(page);
  assert.ok(before.score > 0 && before.x >= 3367);
  return before.score;
}
async function hold(page, key, frames) {
  await page.keyboard.down(key);
  await advance(page, frames);
  await page.keyboard.up(key);
}

async function driveTo(page, key, axis, target) {
  await page.keyboard.down(key);
  try {
    await page.evaluate(
      ({ axis, target }) => {
        const direction = Math.sign(target - walker[axis]);
        for (
          let i = 0;
          i < 600 &&
          mode === "playing" &&
          direction * (target - walker[axis]) > 0;
          i++
        ) {
          window.advanceGame();
        }
      },
      { axis, target },
    );
  } finally {
    await page.keyboard.up(key);
  }
}

for (const engine of [chromium, webkit]) {
  test(
    engine.name() + " four-chapter journey through the mistwater landing",
    { timeout: 120000 },
    async () => {
      const browser = await engine.launch();
      try {
        const page = await browser.newPage({
          viewport: { width: 1440, height: 900 },
          locale: "zh-CN",
          colorScheme: "light",
        });
        const diagnostics = await openGame(page);
        assert.match(await page.title(), /Beyond Dimensions/);
        assert.equal(
          await page.locator("#overlayTitle").textContent(),
          "草甸之外",
        );
        const firstScore = await approachPortal(page);
        if (engine === chromium) await capture(page, "meadow-portal");
        await advance(page, 27);
        assert.equal((await meadow(page)).mode, "crossing");
        await advance(page, 45);
        assert.equal(
          (await meadow(page)).chapter,
          "meadow",
          "Canvas drives the first half",
        );
        if (engine === chromium) await capture(page, "dimension-crossing");
        await advance(page, 31);
        assert.equal((await forest(page)).chapter, "woodland");
        assert.equal(await page.locator("#game").isHidden(), true);
        assert.equal(await page.locator("#overlay").isHidden(), true);
        await advance(page, 65);
        let state = await forest(page);
        assert.equal(state.mode, "playing");
        assert.equal(state.score, firstScore);
        assert.equal(await page.locator("#woodland").isVisible(), true);
        if (engine === chromium) await capture(page, "woodland-light");

        await hold(page, "KeyW", 300);
        state = await forest(page);
        assert.ok(
          state.z > 25 && state.score > firstScore,
          "early trail coins",
        );
        await hold(page, "KeyD", 65);
        await hold(page, "KeyW", 140);
        assert.equal((await forest(page)).mode, "lost", "fall in the river");
        assert.equal((await forest(page)).score, state.score);
        await page.locator("#action").click();
        assert.equal((await forest(page)).z, 1);
        await page.reload();
        await advance(page, 2);
        assert.equal((await forest(page)).mode, "checkpoint");
        assert.equal(
          (await forest(page)).score,
          state.score,
          "checkpoint and coins survive reload",
        );
        await page.locator("#action").click();

        await page.keyboard.press("Escape");
        assert.equal((await forest(page)).mode, "paused");
        await hold(page, "KeyW", 25);
        assert.equal((await forest(page)).z, 1);
        await page.keyboard.press("Escape");
        await hold(page, "Space", 15);
        assert.ok((await forest(page)).y > 0.65);
        await advance(page, 48);
        assert.equal((await forest(page)).y, 0);

        // The mouse may use Pointer Lock or the drag fallback, depending on the browser.
        const canvas = await page.locator("#woodland").boundingBox();
        await page.mouse.move(
          canvas.x + canvas.width / 2,
          canvas.y + canvas.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(
          canvas.x + canvas.width / 2 + 65,
          canvas.y + canvas.height / 2 + 18,
          { steps: 5 },
        );
        await page.mouse.up();
        assert.ok(
          Math.abs((await forest(page)).yaw) > 0.04,
          "mouse controls first-person heading",
        );
        const pointerLocked = await page.evaluate(
          () => document.pointerLockElement === $("woodland"),
        );
        if (pointerLocked) {
          await page.evaluate(() => document.exitPointerLock());
          await page.waitForFunction(
            () => document.body.dataset.mode === "paused",
          );
        }
        if ((await forest(page)).mode === "paused")
          await page.keyboard.press("Escape");
        await page.keyboard.press("Escape");
        const retry = page.locator("#checkpointRetry");
        assert.equal(await retry.textContent(), "从森林入口重试");
        await retry.click();

        const goalLine = page.locator("#forestObjective");
        assert.equal(await goalLine.textContent(), "穿过木桥。");
        assert.equal(await page.locator("#meadowProgress").isHidden(), true);
        for (const button of [
          "#restart",
          "#themeToggle",
          "#fullscreenToggle",
        ]) {
          assert.equal(await page.locator(button).isHidden(), true);
        }

        await page.keyboard.down("ShiftLeft");
        await hold(page, "KeyW", 250);
        await page.keyboard.up("ShiftLeft");
        state = await forest(page);
        assert.ok(
          state.z >= 31 && state.z < 36 && state.y >= 0.15,
          "wooden bridge supports the player",
        );
        await driveTo(page, "KeyW", "z", 42.3);
        assert.match(await goalLine.textContent(), /桥左侧的遗迹.*两级石台/);
        assert.match(await page.locator("#toast").textContent(), /对岸检查点/);
        if (engine === chromium) await capture(page, "rune-route-far-bank");

        if (engine === chromium) {
          await page.keyboard.press("Escape");
          await page.locator("#themeToggle").click();
          assert.equal(
            await page.locator("body").getAttribute("data-theme"),
            "dark",
          );
          await capture(page, "rune-route-pause");
          await page.locator("#themeToggle").click();
          await page.locator("#action").click();
        }

        // A player who skips the ruins meets a solid closed door and gets a specific hint.
        if (engine === webkit) {
          await page.keyboard.down("ShiftLeft");
          await driveTo(page, "KeyW", "z", 87.8);
          assert.match(await goalLine.textContent(), /山顶门仍封闭/);
          await capture(page, "rune-route-locked");
          await hold(page, "KeyW", 64);
          await page.keyboard.up("ShiftLeft");
          assert.equal((await forest(page)).mode, "playing");
          assert.ok(
            (await forest(page)).z > 89 && (await forest(page)).z < 90.3,
          );
          assert.equal(
            await goalLine.textContent(),
            "山顶门仍封闭。先去桥左侧的遗迹点亮符文。",
          );
          await page.keyboard.press("Escape");
          assert.equal(await retry.textContent(), "从检查点重试");
          await retry.click();
          assert.equal((await forest(page)).z, 42.2);
        }

        await driveTo(page, "KeyA", "x", -7.7);
        await advance(page, 22);
        await driveTo(page, "KeyW", "z", 44.02);
        await advance(page, 12);
        state = await forest(page);
        assert.equal(state.y, 0);
        if (engine === chromium) await capture(page, "rune-route-ruins");
        await page.keyboard.down("Space");
        await hold(page, "KeyW", 33);
        await page.keyboard.up("Space");
        await advance(page, 20);
        assert.equal((await forest(page)).y, 0.74);
        assert.match(await goalLine.textContent(), /跳上两级石台/);
        await page.keyboard.down("Space");
        await hold(page, "KeyW", 34);
        await page.keyboard.up("Space");
        await advance(page, 20);
        assert.equal((await forest(page)).y, 1.48);
        assert.equal(
          await goalLine.textContent(),
          "符文已点亮，前往山顶传送门。",
        );
        if (engine === chromium) await capture(page, "rune-route-activated");
        state = await forest(page);

        // A missed jump into the river retries from the far bank with the rune still lit.
        await driveTo(page, "KeyS", "z", 40.8);
        await advance(page, 18);
        assert.ok((await forest(page)).grounded && (await forest(page)).z < 41);
        await page.keyboard.down("Space");
        await hold(page, "KeyS", 58);
        await page.keyboard.up("Space");
        await advance(page, 90);
        assert.equal((await forest(page)).mode, "lost");
        assert.match(
          await page.locator("#overlayText").textContent(),
          /从对岸重新出发/,
        );
        await page.locator("#action").click();
        assert.equal((await forest(page)).z, 42.2);
        assert.equal((await forest(page)).score, state.score);
        await page.reload();
        await advance(page, 2);
        assert.equal((await forest(page)).mode, "checkpoint");
        assert.equal((await forest(page)).score, state.score);
        assert.equal(
          await goalLine.textContent(),
          "符文已点亮，前往山顶传送门。",
        );
        assert.match(
          await page.locator("#overlayText").textContent(),
          /从对岸继续冒险/,
        );
        await page.locator("#action").click();
        assert.equal((await forest(page)).z, 42.2);
        await page.keyboard.down("ShiftLeft");
        await driveTo(page, "KeyW", "z", 87.8);
        if (engine === chromium) await capture(page, "rune-route-open");
        await hold(page, "KeyW", 80);
        await page.keyboard.up("ShiftLeft");
        await advance(page, 60);
        state = await forest(page);
        assert.equal(state.chapter, "observatory");
        assert.equal(state.mode, "playing");
        assert.ok(state.score > firstScore && state.score < 47);
        assert.match(await goalLine.textContent(), /转动桥面/);
        await driveTo(page, "KeyW", "z", 2.55);
        await page.keyboard.press("KeyE");
        assert.match(await goalLine.textContent(), /走进投影门/);
        await advance(page, 52);
        if (engine === chromium) await capture(page, "observatory-hall");
        await driveTo(page, "KeyW", "z", 6.22);
        await advance(page, 60);
        assert.equal(
          await page.locator("body").getAttribute("data-view"),
          "projection",
        );
        assert.equal(await page.locator("#game").isVisible(), true);
        if (engine === chromium) await capture(page, "observatory-projection");

        await hold(page, "KeyD", 53);
        await advance(page, 100);
        assert.equal((await meadow(page)).mode, "lost");
        await page.reload();
        await advance(page, 2);
        assert.equal(
          await page.locator("body").getAttribute("data-view"),
          "projection",
        );
        assert.equal((await meadow(page)).mode, "checkpoint");
        assert.equal(
          Number(await page.locator("#score").textContent()),
          state.score,
        );
        await page.locator("#action").click();
        const moveProjection = async (target) => {
          await page.keyboard.down("KeyD");
          await page.evaluate((target) => {
            for (let i = 0; i < 160 && p.x < target && mode === "playing"; i++)
              window.advanceGame();
          }, target);
          await page.keyboard.up("KeyD");
        };
        await moveProjection(246);
        await page.keyboard.down("Space");
        await hold(page, "KeyD", 7);
        await page.keyboard.up("Space");
        await hold(page, "KeyD", 24);
        await advance(page, 10);
        assert.equal(
          (await meadow(page)).y,
          356,
          "short jump lands beyond the low beam",
        );
        await moveProjection(492);
        await page.keyboard.down("Space");
        await hold(page, "KeyD", 44);
        await page.keyboard.up("Space");
        await advance(page, 24);
        assert.equal(
          (await meadow(page)).y,
          304,
          "long jump reaches the raised platform",
        );
        await moveProjection(980);
        assert.match(
          await page.locator("#stationAction").textContent(),
          /拉下拉杆/,
        );
        await page.keyboard.press("KeyE");
        await advance(page, 120);
        if (engine === chromium) await capture(page, "observatory-stars");
        await advance(page, 50);
        assert.equal((await forest(page)).mode, "stationReady");
        assert.equal(await goalLine.textContent(), "星图已点亮。");
        assert.equal(await page.locator("#woodland").isVisible(), true);
        await page.reload();
        await advance(page, 2);
        assert.equal((await forest(page)).mode, "stationReady");
        await page.locator("#action").click();
        await advance(page, 65);
        assert.equal((await meadow(page)).chapter, "ferry");
        assert.equal(await page.locator("#game").isVisible(), true);
        assert.match(await goalLine.textContent(), /点亮提灯/);

        async function jumpRight(ledge) {
          await moveProjection(ledge);
          await page.keyboard.down("Space");
          await hold(page, "KeyD", 39);
          await page.keyboard.up("Space");
          await advance(page, 25);
        }
        await jumpRight(196);
        await advance(page, 30);
        assert.equal(
          (await meadow(page)).mode,
          "lost",
          "unlit boardwalk cannot be landed on",
        );
        await page.locator("#action").click();
        assert.equal((await meadow(page)).x, 108);
        await page.keyboard.press("KeyE");
        assert.match(await goalLine.textContent(), /亮起的栈道/);
        await advance(page, 2);
        if (engine === chromium) await capture(page, "ferry-boardwalk");
        await jumpRight(196);
        await jumpRight(526);
        assert.match(await goalLine.textContent(), /中途平台按 E/);
        const ferryScore = await page.locator("#score").textContent();
        await page.reload();
        await advance(page, 2);
        assert.equal((await meadow(page)).mode, "checkpoint");
        assert.equal((await meadow(page)).x, 704);
        assert.match(await goalLine.textContent(), /中途平台按 E/);
        assert.equal(await page.locator("#score").textContent(), ferryScore);
        await page.locator("#action").click();
        await page.keyboard.press("KeyE");
        assert.match(await goalLine.textContent(), /跳过浮石/);
        await advance(page, 2);
        if (engine === chromium) await capture(page, "ferry-stepping-stones");
        await hold(page, "KeyD", 54);
        await advance(page, 80);
        assert.equal((await meadow(page)).mode, "lost");
        await page.locator("#action").click();
        assert.equal((await meadow(page)).x, 704);
        assert.match(await goalLine.textContent(), /跳过浮石/);
        assert.equal(await page.locator("#score").textContent(), ferryScore);
        await jumpRight(735);
        await jumpRight(1066);
        await moveProjection(1340);
        await page.keyboard.press("KeyE");
        assert.equal((await meadow(page)).mode, "won");
        assert.equal(await goalLine.textContent(), "航道已点亮。");
        await page.keyboard.press("Enter");
        assert.equal(
          (await meadow(page)).mode,
          "won",
          "Enter outside the replay button cannot reset progress",
        );
        await page.reload();
        await advance(page, 2);
        assert.equal((await meadow(page)).mode, "won");
        assert.equal(await goalLine.textContent(), "航道已点亮。");
        if (engine === chromium) await capture(page, "ferry-lighthouse");
        assert.deepEqual(diagnostics, { errors: [], external: [] });
      } finally {
        await browser.close();
      }
    },
  );
}

test(
  "Chromium iPhone viewport supports simultaneous move, look and jump",
  { timeout: 60000 },
  async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({
        ...devices["iPhone 13 landscape"],
        viewport: { width: 844, height: 390 },
        locale: "zh-CN",
        colorScheme: "dark",
      });
      await page.addInitScript(() => {
        if (!localStorage.getItem("beyond-dimensions-v1")) {
          localStorage.setItem(
            "beyond-dimensions-v1",
            JSON.stringify({ version: 1, meadow: 8, coins: [], won: false }),
          );
        }
      });
      const diagnostics = await openGame(page);
      await page.locator("#action").tap();
      await advance(page, 3);
      const joystick = await page.locator("#joystick").boundingBox();
      const jump = await page.locator(".forest-touch .jump").boundingBox();
      const canvas = await page.locator("#woodland").boundingBox();
      assert.ok(joystick && jump && canvas);
      assert.equal(canvas.width, 844);
      assert.equal(canvas.height, 390);
      assert.equal(await page.locator(".meadow-touch").isHidden(), true);
      const session = await page.context().newCDPSession(page);
      const stick = {
        id: 1,
        x: Math.round(joystick.x + joystick.width / 2),
        y: Math.round(joystick.y + 12),
      };
      const look = {
        id: 2,
        x: Math.round(canvas.width * 0.7),
        y: Math.round(canvas.height * 0.45),
      };
      const leap = {
        id: 3,
        x: Math.round(jump.x + jump.width / 2),
        y: Math.round(jump.y + jump.height / 2),
      };
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [stick, look, leap],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [stick, { ...look, x: look.x + 53 }, leap],
      });
      await advance(page, 15);
      const state = await forest(page);
      assert.ok(state.z > 1.15 && state.y > 0.6 && Math.abs(state.yaw) > 0.1);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await advance(page, 90);
      assert.equal((await forest(page)).y, 0);
      assert.equal(
        await page.evaluate(
          () => stick.id === null && touchHeld.size === 0 && look === null,
        ),
        true,
      );
      await capture(page, "woodland-iphone-dark");
      assert.deepEqual(diagnostics, { errors: [], external: [] });
    } finally {
      await browser.close();
    }
  },
);

test(
  "WebKit iPhone viewports keep visible controls and constrain the graphics buffer",
  { timeout: 60000 },
  async () => {
    const browser = await webkit.launch();
    try {
      for (const orientation of ["", " landscape"]) {
        const page = await browser.newPage({
          ...devices["iPhone 13" + orientation],
          viewport: orientation
            ? { width: 844, height: 390 }
            : { width: 390, height: 844 },
          locale: "zh-CN",
          colorScheme: "light",
        });
        await page.addInitScript(() =>
          localStorage.setItem(
            "beyond-dimensions-v1",
            JSON.stringify({ version: 1, meadow: 8, coins: [], won: false }),
          ),
        );
        const diagnostics = await openGame(page);
        await page.locator("#action").tap();
        await advance(page, 2);
        await page.locator("#pauseToggle").tap();
        await page.locator("#themeToggle").tap();
        await page.locator("#action").tap();
        await advance(page, 2);
        const measurements = await page.evaluate(() => ({
          screen: innerWidth,
          content: document.documentElement.scrollWidth,
          dark: document.body.dataset.theme,
          pixels: $("woodland").width * $("woodland").height,
          coarse: matchMedia("(pointer: coarse)").matches,
        }));
        assert.equal(measurements.content, measurements.screen);
        assert.equal(measurements.dark, "dark");
        assert.equal(measurements.coarse, true);
        assert.ok(measurements.pixels <= 412000);
        assert.equal(await page.locator("#joystick").isVisible(), true);
        assert.equal(
          await page.locator(".forest-touch .jump").isVisible(),
          true,
        );
        assert.deepEqual(diagnostics, { errors: [], external: [] });
        await capture(
          page,
          orientation ? "webkit-landscape-dark" : "webkit-390-dark",
        );
        await page.locator("#pauseToggle").tap();
        await page.locator("#themeToggle").tap();
        await page.locator("#action").tap();
        await advance(page, 2);
        await capture(
          page,
          orientation ? "webkit-landscape-light" : "webkit-390-light",
        );
        await page.close();
      }
    } finally {
      await browser.close();
    }
  },
);

test("a pre-observatory completion resumes at the new entrance", async () => {
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      if (!localStorage.getItem("beyond-dimensions-v1"))
        localStorage.setItem(
          "beyond-dimensions-v1",
          JSON.stringify({ version: 1, meadow: 8, coins: [0, 4], won: true }),
        );
    });
    const diagnostics = await openGame(page);
    const state = await forest(page);
    assert.equal(state.chapter, "observatory");
    assert.equal(state.mode, "checkpoint");
    assert.equal(state.score, 10);
    await page.locator("#action").click();
    assert.match(
      await page.locator("#forestObjective").textContent(),
      /转动桥面/,
    );
    assert.deepEqual(diagnostics, { errors: [], external: [] });
  } finally {
    await browser.close();
  }
});

test("a previous release's observatory completion unlocks the ferry", async () => {
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      if (!localStorage.getItem("beyond-dimensions-v1")) {
        localStorage.setItem(
          "beyond-dimensions-v1",
          JSON.stringify({
            version: 1,
            meadow: 12,
            coins: [0, 1],
            stationStage: "complete",
            stationCoins: [1],
            won: true,
          }),
        );
      }
    });
    const diagnostics = await openGame(page);
    assert.equal((await forest(page)).mode, "stationReady");
    assert.equal((await forest(page)).score, 15);
    await page.locator("#action").click();
    await advance(page, 66);
    assert.equal((await meadow(page)).chapter, "ferry");
    assert.equal(await page.locator("#score").textContent(), "15");
    assert.deepEqual(diagnostics, { errors: [], external: [] });
  } finally {
    await browser.close();
  }
});

test("the observatory console switches to the coin route and the return portals preserve the reward", async () => {
  const browser = await webkit.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.addInitScript(() => {
      if (!localStorage.getItem("beyond-dimensions-v1"))
        localStorage.setItem(
          "beyond-dimensions-v1",
          JSON.stringify({
            version: 1,
            meadow: 8,
            coins: [0, 4],
            stationStage: "align",
            bridgeReached: true,
            runeLit: true,
          }),
        );
    });
    const diagnostics = await openGame(page);
    await page.locator("#action").click();
    await driveTo(page, "KeyW", "z", 2.55);
    assert.match(
      await page.locator("#stationMapTitle").textContent(),
      /拉杆路线/,
    );
    await page.keyboard.press("KeyE");
    assert.equal(
      await page.locator("#stationMapTitle").textContent(),
      "拉杆路线",
    );
    await advance(page, 55);
    await page.keyboard.press("KeyE");
    assert.equal(
      await page.locator("#stationMapTitle").textContent(),
      "金币路线",
    );
    await advance(page, 55);
    await capture(page, "observatory-cache-preview");
    await driveTo(page, "KeyW", "z", 6.22);
    await advance(page, 62);
    assert.match(
      await page.locator("#forestObjective").textContent(),
      /跳到高处拿金币/,
    );
    await page.reload();
    await advance(page, 2);
    await page.locator("#action").click();
    assert.match(
      await page.locator("#forestObjective").textContent(),
      /跳到高处拿金币/,
    );
    await page.keyboard.down("KeyD");
    await page.evaluate(() => {
      for (let i = 0; i < 80 && p.x < 249; i++) window.advanceGame();
    });
    await page.keyboard.down("Space");
    await advance(page, 45);
    await page.keyboard.up("Space");
    await page.keyboard.up("KeyD");
    await advance(page, 26);
    assert.equal((await meadow(page)).y, 282);
    assert.equal(await page.locator("#score").textContent(), "11");
    assert.match(
      await page.locator("#stationAction").textContent(),
      /返回控制台/,
    );
    await capture(page, "observatory-cache-platform");
    await page.keyboard.press("KeyE");
    await advance(page, 62);
    assert.equal(
      await page.locator("body").getAttribute("data-view"),
      "station3d",
    );
    assert.equal(await page.locator("#score").textContent(), "11");
    await driveTo(page, "KeyW", "z", 2.55);
    await page.keyboard.press("KeyE");
    assert.equal(
      await page.locator("#stationMapTitle").textContent(),
      "拉杆路线",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    const fitting = await page
      .locator("#stationPreview")
      .evaluate((preview) => {
        const box = preview.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.left >= 0 &&
          box.right <= innerWidth &&
          document.documentElement.scrollWidth <= innerWidth
        );
      });
    assert.equal(fitting, true, "the console preview fits a 390px viewport");
    assert.deepEqual(diagnostics, { errors: [], external: [] });
  } finally {
    await browser.close();
  }
});
