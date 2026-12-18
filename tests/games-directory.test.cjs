const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { existsSync, mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { test } = require("node:test");

test("Hugo publishes a localized game directory linking to the standalone games", (t) => {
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
    for (const [route, html] of [
      [`${prefix}/`, home],
      [`${prefix}/games/`, directory],
    ]) {
      assert.match(
        html,
        /window\.config\s*=\s*\{/,
        `${route} must provide a configuration object for LoveIt`,
      );
    }
    assert.match(
      home,
      new RegExp(`class="menu-item[^"]*" href="${prefix}/games/"`),
    );
    assert.match(directory, /id="header-desktop"/);
    assert.match(directory, /class="menu-item active" href="[^"]*\/games\//);
    assert.match(directory, /Caelum · Beyond Dimensions/);
    assert.match(directory, locale ? /Play game/ : /开始游戏/);
    assert.match(
      directory,
      new RegExp(
        `href="/caelum-beyond-dimensions/\\?lang=${locale ? "en" : "zh-CN"}"`,
      ),
    );
    assert.match(
      directory,
      /src="\/images\/games\/caelum-beyond-dimensions\.jpg"/,
    );
    assert.match(directory, /烬潮 · EMBERWAKE/);
    assert.match(
      directory,
      new RegExp(`href="/emberwake/\\?lang=${locale ? "en" : "zh-CN"}"`),
    );
    assert.match(directory, /src="\/images\/games\/emberwake-preview.webp"/);
  }
  assert.ok(
    existsSync(join(output, "images/games/caelum-beyond-dimensions.jpg")),
  );
  // The game lives in its own repository now; the blog keeps only the
  // directory card, and the old game URL redirects back to the directory.
  const legacyPath = join(output, "games/mario/index.html");
  assert.equal(existsSync(legacyPath), true);
  const legacy = readFileSync(legacyPath, "utf8");
  assert.match(legacy, /http-equiv="refresh"/i);
  assert.match(legacy, /\/games\//);
  assert.doesNotMatch(legacy, /woodland-engine/);
});
