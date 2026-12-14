// Aurora Ice — staged screenshot states (?shot=cover|bite|reel|shop).
// Each one drives the real game state into a moment worth judging:
// the aurora lake mid-wait, the bite, the tension reel, and the shop & log.

import { speciesById } from "./config.js";
import { depthToY, makeOrders } from "./world.js";

function seedHistory(g) {
  g.crown = 68; g.crownSurgeT = 0;
  g.coins = 214; g.earned = 386; g.day = 2; g.orders = makeOrders(2); g.dayLeft = 151; g.combo = 2; g.bestCombo = 3;
  g.upgrades = { rod: 1, line: 1, lantern: 1, sled: 0 };
  g.baits = [11, 5, 2];
  const caught = [
    ["minnow", 0.32, 5, 8, "Shallow Shelf", true],
    ["perch", 0.94, 11, 12, "Shallow Shelf", true],
    ["dace", 0.71, 15, 16, "Kelp Trench", true],
    ["char", 2.1, 31, 20, "Kelp Trench", false],
    ["pike", 3.8, 52, 24, "Kelp Trench", false],
    ["koi", 2.6, 118, 18, "Kelp Trench", false],
    ["eel", 2.2, 49, 28, "Aurora Deep", false],
    ["prism", 1.9, 41, 16, "Kelp Trench", true],
  ];
  g.catches = caught.map(([id, kg, value, depth, spot, sold]) => {
    const sp = speciesById(id);
    const entry = { id, name: sp.name, rarity: sp.rarity, kg, value, bonus: 0,
      depth, spot, day: 2, perfect: id === "koi", sold };
    g.journal[id] = { count: id === "minnow" ? 4 : id === "perch" ? 3 : 1, bestKg: kg };
    return entry;
  });
  // night 2 orders mid-progress: one banked, two within reach
  g.ordersDone = 3;
  g.orders[0].progress = 1;                       // Catch 2 at Aurora Deep
  g.orders[1].progress = 150; g.orders[1].done = true; // box order, paid
  g.orders[2].progress = 1;                       // Land 2 Rare+ glowfish
}

function stageFish(g, id, kg, x, y) {
  const sp = speciesById(id);
  g.fish = { sp, kg, x, y, dir: x < 640 ? 1 : -1, phase: 1.3,
    value: Math.round(sp.value * (0.7 + (kg / sp.kg[1]) * 0.9)) };
  return g.fish;
}

export function applyShot(g, name) {
  seedHistory(g);
  g.t = 14.6;
  if (name === "cover") {
    // Mid-wait at the Kelp Trench: lure glowing at 22 m, a Moon Koi circling it.
    g.spot = 1; g.bait = 2; g.phase = "waiting";
    g.lureTarget = 22; g.lureDepth = 22; g.biteIn = 3.4; g.nibbleLeft = 2;
    stageFish(g, "koi", 3.1, 716, depthToY(22) + 26);
    g.sonarT = 1.9; g.sonarCd = 9; g.sonarHint = "Rare glow \u00b7 20-24 m";
    g.message = "SONAR \u25b8 Rare glow at 20-24 m — Moon Koi circles the lure. Crown Watch 68%!";
  } else if (name === "bite") {
    // The take at Aurora Deep: Glass Pike on the bait, strike window open.
    g.spot = 2; g.bait = 1; g.phase = "bite";
    g.lureTarget = 30; g.lureDepth = 30; g.nibbleLeft = 0;
    const f = stageFish(g, "pike", 4.4, 972, depthToY(30) + 8);
    f.dir = -1;
    g.biteWindow = f.sp.window * 0.78;
    g.message = "BITE! Strike now — tap Space!";
  } else if (name === "reel") {
    // Tension fight: an Aurora Serpent surging against the green zone.
    g.spot = 2; g.bait = 2; g.phase = "reeling";
    g.lureTarget = 38; g.lureDepth = 38;
    const f = stageFish(g, "serpent", 17.5, 1022, depthToY(27));
    f.dir = -1;
    g.tension = 64; g.progress = 0.46; g.stamina = 0.54;
    g.surgeT = 0.4; g.surgeWarn = 0.4; g.surgeDir = 1;
    g.strikeGrade = "PERFECT STRIKE"; g.crown = 0; g.crownSurgeT = 14;
    g.message = "CROWN SURGE! Perfect strike fired it — land the Serpent, mythic odds x2.2!";
  } else if (name === "shop") {
    g.spot = 1; g.bait = 0; g.phase = "idle"; g.panel = "shop";
    g.message = "Sell the box, restock bait, upgrade the gear.";
  }
  return g;
}

export const SHOT_NAMES = ["cover", "bite", "reel", "shop"];
