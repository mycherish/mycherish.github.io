const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { test } = require("node:test");

test("Hugo publishes a localized game directory between home and the standalone game", (t) => {
  const scratch = mkdtempSync(join(tmpdir(), "caelum-games-"));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const output = join(scratch, "public");
  execFileSync(
    "hugo",
    [
      "--source",
      resolve(__dirname, ".."),
      "--destination",
      output,
      "--noBuildLock",
    ],
    {
      env: { ...process.env, HUGO_RESOURCEDIR: join(scratch, "resources") },
      stdio: "pipe",
    },
  );
  const read = (route) =>
    readFileSync(join(output, route, "index.html"), "utf8");
  for (const locale of ["", "en"]) {
    const prefix = locale ? "/en" : "";
    const home = read(locale);
    const directory = read(join(locale, "games"));
    assert.match(
      home,
      new RegExp(`class="menu-item[^"]*" href="${prefix}/games/"`),
    );
    assert.match(directory, /id="header-desktop"/);
    assert.match(directory, /class="menu-item active" href="[^"]*\/games\//);
    assert.match(directory, /Mario · Beyond Dimensions/);
    assert.match(directory, locale ? /Play game/ : /开始游戏/);
    assert.match(directory, /href="\/games\/mario\/(?:\?lang=[^"]+)?"/);
    assert.match(directory, /src="\/images\/games\/mario-gameplay.png"/);
    assert.match(directory, /烬潮 · EMBERWAKE/);
    assert.match(
      directory,
      new RegExp(`href="/emberwake/\\?lang=${locale ? "en" : "zh-CN"}"`),
    );
    assert.match(
      directory,
      /src="\/images\/games\/emberwake-preview.webp"/,
    );
  }
  const standalone = read("games/mario");
  assert.match(standalone, /id="backToGames"/);
  assert.match(standalone, /id="woodland-engine"/);
});
