const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const html = readFileSync(
  join(__dirname, "../static/games/mario/index.html"),
  "utf8",
);
const woodland = () => {
  const script = html.match(
    /<script id="woodland-engine">([\s\S]+?)<\/script>/,
  );
  assert.ok(script, "the offline Woodland engine is embedded");
  return vm.runInNewContext(script[1] + "\nWoodland");
};

test("the game ships without runtime resource URLs", () => {
  assert.match(html, /Beyond Dimensions/);
  assert.doesNotMatch(
    html,
    /<(?:script|img|audio|video)\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/i,
  );
});

test("Woodland's bridge, river, summit, and boundaries use world-space collision", () => {
  const { createWorld, createWalker, stepWalker } = woodland();
  const world = createWorld();
  const walk = (walker, input, frames) => {
    for (let i = 0; i < frames; i++) stepWalker(world, walker, input, 1 / 60);
  };
  const traveller = createWalker();
  walk(traveller, { forward: 1, sprint: true }, 350);
  assert.ok(traveller.z > 40 && traveller.y >= 0, "bridge spans the river");
  walk(traveller, { forward: 1, sprint: true }, 450);
  assert.ok(
    traveller.z >= world.goal.z - 2 && traveller.y > 4,
    "trail reaches the summit",
  );
  const fall = createWalker(4, 26);
  walk(fall, { forward: 1 }, 160);
  assert.ok(fall.y < -5, "river can be fallen into");
  const landing = createWalker();
  walk(landing, { jump: true }, 13);
  assert.ok(landing.y > 0.65);
  walk(landing, {}, 80);
  assert.equal(landing.y, 0);
  const bank = createWalker(0, 1);
  walk(bank, { side: 1, sprint: true }, 600);
  assert.ok(bank.y < -5, "walking past the map boundary falls");
});

test("offline messages match the repository's two language dictionaries", () => {
  const copy = JSON.parse(
    html.match(
      /<script type="application\/json" id="dimension-copy">([\s\S]+?)<\/script>/,
    )[1],
  );
  for (const [locale, messages] of Object.entries(copy)) {
    const toml = readFileSync(
      join(__dirname, "../i18n", locale + ".toml"),
      "utf8",
    );
    const gameEntries = Object.fromEntries(
      Array.from(
        toml.matchAll(/^\[gameDimensions(\w+)\]\nother = (.+)$/gm),
        ([, key, value]) => [
          key[0].toLowerCase() + key.slice(1),
          JSON.parse(value),
        ],
      ),
    );
    assert.deepEqual(messages, gameEntries);
  }
});

test("the ruins require two jumps and their rune opens the summit barrier", () => {
  const { createWorld, createWalker, stepWalker, standingOnRune } = woodland();
  const world = createWorld();
  const advance = (walker, input, frames) => {
    for (let i = 0; i < frames; i++) stepWalker(world, walker, input, 1 / 60);
  };
  const { x, z, y } = world.rune;
  const walker = createWalker(x, z - 3.5);
  advance(walker, { forward: 1 }, 45);
  assert.equal(walker.y, 0, "walking cannot climb the first platform");
  advance(walker, { forward: 1, jump: true }, 1);
  advance(walker, { forward: 1 }, 33);
  advance(walker, {}, 20);
  assert.ok(walker.y > 0.56 && walker.y < y);
  assert.equal(standingOnRune(world, walker), false);
  advance(walker, { forward: 1, jump: true }, 1);
  advance(walker, { forward: 1 }, 35);
  advance(walker, {}, 20);
  assert.equal(standingOnRune(world, walker), true);
  assert.equal(standingOnRune(world, { ...walker, grounded: false }), false);

  const summit = createWalker(0, 88);
  summit.y = world.goal.y;
  advance(summit, { forward: 1 }, 100);
  assert.ok(summit.z < world.goal.z - 0.72, "the closed gate stops the player");
  advance(summit, { forward: 1, gateOpen: true }, 50);
  assert.ok(summit.z > world.goal.z, "the lit rune releases the barrier");
});

test("observatory uses the same three-dimensional movement and a two-gap projection", () => {
  const { createWorld, createWalker, stepWalker, projectionRoutes } =
    woodland();
  const world = createWorld(true);
  const walker = createWalker();
  assert.equal(projectionRoutes.summit.platforms.length, 3);
  assert.ok(
    world.pieces.length >= 3,
    "bridge and roof shutters can move independently",
  );
  for (let i = 0; i < 240; i++)
    stepWalker(world, walker, { forward: 1 }, 1 / 60);
  assert.ok(walker.y < -5, "the hall has a real gap");
});

test("the ferry lantern swaps the traversable surfaces while the checkpoint stays solid", () => {
  const { ferryPlatforms } = woodland();
  const lit = ferryPlatforms(true).map(([left]) => left);
  const unlit = ferryPlatforms(false).map(([left]) => left);
  assert.equal(lit.join(","), "0,340,670,1210");
  assert.equal(unlit.join(","), "0,670,880,1210");
});

test("observatory bridge positions lead to different projection landings", () => {
  const { projectionRoutes } = woodland();
  const { summit, cache } = projectionRoutes;
  assert.deepEqual(
    Array.from(summit.platforms[0]),
    Array.from(cache.platforms[0]),
  );
  assert.equal(
    summit.platforms.at(-1)[1],
    1120,
    "the summit route reaches the lever",
  );
  assert.ok(
    cache.platforms.at(-1)[1] < 700,
    "the cache route ends before the lever",
  );
  assert.ok(summit.ceiling, "the first summit jump has limited headroom");
  assert.ok(
    cache.platforms.at(-1)[2] < summit.platforms[1][2],
    "the cache is a raised landing",
  );
});
