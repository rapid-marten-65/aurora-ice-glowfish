// Aurora Ice — game state and mechanics: casting, reading the bite, the
// tension reel, species rolls, the catch log, shop economy and the night timer.

import { SPOTS, BAITS, SPECIES, UPGRADES, ORDER_POOL, SKY_EVENTS, DAY_SECONDS, GOAL_COINS, speciesById } from "./config.js";
import { sfx } from "./audio.js";

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 1) {
  const rng = makeRng(seed);
  return {
    rng, t: 0, phase: "idle", // idle|charging|sinking|waiting|nibble|bite|reeling|caught|summary
    spot: 1, bait: 0, baits: BAITS.map((b) => b.count),
    coins: 35, earned: 0, day: 1, dayLeft: DAY_SECONDS, goal: GOAL_COINS, won: false,
    catches: [], journal: {}, combo: 0, bestCombo: 0, casts: 0, escaped: 0, snapped: 0,
    upgrades: { rod: 0, line: 0, lantern: 0, sled: 0 },
    charge: 0, chargeDir: 1, lureDepth: 0, lureTarget: 0, jig: 0, waitT: 0, biteIn: 0,
    fish: null, nibbleLeft: 0, nibbleT: 0, biteWindow: 0, strikeGrade: "",
    tension: 0, progress: 0, stamina: 1, surgeT: 0, surgeWarn: 0, surgeDir: 1,
    redT: 0, slackT: 0, reelTickT: 0, lastCatch: null, toast: "", toastT: 0,
    orders: makeOrders(1), ordersDone: 0, crown: 0, crownSurgeT: 0,
    sonarT: 0, sonarCd: 0, sonarHint: "", released: 0,
    panel: null, // null | "shop" | "log"
    paused: false, hint: 0, creakT: 6, school: makeSchool(rng), bubbles: [], ripples: [],
    message: "Pick a hole and bait, then HOLD Space to set your depth.",
  };
}

function makeSchool(rng) {
  const school = [];
  for (let i = 0; i < 26; i++) {
    const sp = SPECIES[Math.floor(rng() * 6)];
    school.push({
      sp, x: rng() * 1280, y: 320 + rng() * 340, dir: rng() < 0.5 ? -1 : 1,
      speed: 12 + rng() * 26, phase: rng() * 6.28, scale: 0.45 + rng() * 0.55,
    });
  }
  return school;
}

export function spotOf(g) { return SPOTS[g.spot]; }

// Three of the eight contracts, rotating so consecutive nights differ.
export function makeOrders(day) {
  const start = ((day - 1) * 3) % ORDER_POOL.length;
  return [0, 3, 5].map((off) => ({
    ...ORDER_POOL[(start + off) % ORDER_POOL.length],
    progress: 0, done: false, speciesSeen: [],
  }));
}

export function skyEvent(g) {
  return SKY_EVENTS[Math.floor((g.t + (g.day - 1) * 17) / 50) % SKY_EVENTS.length];
}

// Pay out any night order this catch completes; returns coins paid.
function updateOrders(g, entry) {
  let paid = 0;
  for (const order of g.orders) {
    if (order.done) continue;
    if (order.kind === "rare" && ["Rare", "Legendary", "Mythic"].includes(entry.rarity)) order.progress++;
    else if (order.kind === "heavy" && entry.kg > 3) order.progress++;
    else if (order.kind === "perfect" && entry.perfect) order.progress++;
    else if (order.kind === "deep" && entry.spot === "Aurora Deep") order.progress++;
    else if (order.kind === "kelp" && entry.spot === "Kelp Trench") order.progress++;
    else if (order.kind === "species") {
      if (!order.speciesSeen.includes(entry.id)) order.speciesSeen.push(entry.id);
      order.progress = order.speciesSeen.length;
    } else if (order.kind === "combo") order.progress = Math.max(order.progress, g.combo);
    else if (order.kind === "box") order.progress = Math.min(order.target, unsoldValue(g));
    if (order.progress >= order.target) {
      order.done = true; order.progress = order.target;
      g.coins += order.reward; g.earned += order.reward; g.ordersDone++;
      paid += order.reward;
    }
  }
  if (paid > 0) { toast(g, `Night order complete! +${paid} coins`); sfx.coin(); }
  return paid;
}
export function auroraLevel(g) { return 0.55 + 0.45 * Math.sin(g.t * 0.05 + 1.2); } // slow sky cycle
export function greenZone(g) { const w = 17 + g.upgrades.rod * 4; return [52 - w, 52 + w]; }
export function redLimit(g) { return 1.1 + g.upgrades.line * 0.8; }

function toast(g, text) { g.toast = text; g.toastT = 2.6; }

export function moveSpot(g, delta) {
  if (g.phase !== "idle" || g.panel) return;
  g.spot = Math.max(0, Math.min(SPOTS.length - 1, g.spot + delta));
  g.message = `${spotOf(g).name} — ${spotOf(g).blurb}. Depth ${spotOf(g).depth[0]}–${spotOf(g).depth[1]} m.`;
}
export function setSpot(g, i) { const d = i - g.spot; if (d) moveSpot(g, d); }
export function setBait(g, i) {
  if (g.phase !== "idle" || g.panel) return;
  g.bait = i;
  g.message = `${BAITS[i].name} (${g.baits[i]} left) — ${BAITS[i].blurb}.`;
}

export function pressAction(g) {
  if (g.panel || g.paused) return;
  if (g.phase === "idle") {
    if (g.baits[g.bait] <= 0) {
      const alt = g.baits.findIndex((n) => n > 0);
      if (alt < 0) { toast(g, "Out of bait — press B for the shop"); sfx.deny(); return; }
      g.bait = alt; toast(g, `Switched to ${BAITS[alt].name}`);
    }
    g.phase = "charging"; g.charge = 0; g.chargeDir = 1;
    g.message = "Release to drop the lure — deeper water, rarer glow…";
  } else if (g.phase === "bite") {
    hookFish(g);
  } else if (g.phase === "nibble" || g.phase === "waiting") {
    // Striking at a nibble spooks the fish: reading the bite is the skill.
    if (g.phase === "nibble" && g.fish) {
      g.message = "Too soon — that was only a nibble. The fish drifts off…";
      g.fish = null; g.phase = "waiting"; g.biteIn = 2.5 + g.rng() * 3; g.combo = 0;
      sfx.escape();
    } else jigLure(g);
  } else if (g.phase === "caught") {
    g.phase = "idle"; g.lastCatch = null;
    g.message = "Hold Space to cast again — or B for shop & log.";
  }
}

export function releaseAction(g) {
  if (g.phase !== "charging") return;
  const spot = spotOf(g);
  g.lureTarget = spot.depth[0] + (spot.depth[1] - spot.depth[0]) * g.charge;
  g.lureDepth = 0; g.phase = "sinking"; g.casts++;
  g.baits[g.bait] = Math.max(0, g.baits[g.bait] - 1);
  g.message = `Lure sinking to ${g.lureTarget.toFixed(0)} m at ${spot.name}…`;
  sfx.cast();
  g.ripples.push({ x: spot.x, r: 6, a: 0.9 });
}

export function jigLure(g) {
  if (g.phase !== "waiting" && g.phase !== "nibble") return;
  g.jig = 1;
  if (g.fish) g.biteIn = Math.max(0.4, g.biteIn - 0.35); // a jig hurries a watching fish
  sfx.nibble();
}

// Echo Sonar (F): a 12 s-cooldown ping through the ice. Before a cast it
// reads which depth band glows Rare+ at this hole; while waiting it names
// the rarity circling your lure, so depth and bait become a read, not a guess.
export function pingSonar(g) {
  if (g.panel || g.paused || g.phase === "summary" || g.phase === "reeling") return;
  if (g.sonarCd > 0) { toast(g, `Sonar recharging — ${Math.ceil(g.sonarCd)}s`); sfx.deny(); return; }
  g.sonarT = 2.6; g.sonarCd = 12; sfx.ping();
  if (g.fish && ["waiting", "nibble", "bite"].includes(g.phase)) {
    const d = Math.round(g.lureTarget);
    g.sonarHint = `${g.fish.sp.rarity} glow · ${Math.max(2, d - 2)}-${d + 2} m`;
  } else {
    const spot = spotOf(g);
    const rare = SPECIES.filter((s) => ["Rare", "Legendary", "Mythic"].includes(s.rarity)
      && s.depth[1] >= spot.depth[0] && s.depth[0] <= spot.depth[1]);
    const best = rare[rare.length - 1];
    const lo = Math.max(spot.depth[0], best.depth[0]), hi = Math.min(spot.depth[1], best.depth[1]);
    g.sonarHint = `Rare+ glow echoes at ${lo}-${hi} m`;
  }
  g.message = `SONAR \u25b8 ${g.sonarHint} at ${spotOf(g).name}.`;
}

// Release-for-Crown (R on the catch card): give up the fish's coins to feed
// the aurora — Rare+ releases charge Crown Watch far faster than keeping.
export function releaseCatch(g) {
  if (g.phase !== "caught" || !g.lastCatch) return;
  const c = g.lastCatch;
  const gain = ({ Common: 4, Uncommon: 8, Rare: 16, Legendary: 26, Mythic: 40 }[c.rarity] || 4);
  g.catches = g.catches.filter((e) => e !== c);
  g.released++;
  g.crown = Math.min(100, (g.crown || 0) + gain);
  if (g.crown >= 100 && !(g.crownSurgeT > 0)) {
    g.crown = 0; g.crownSurgeT = 20;
    toast(g, "CROWN SURGE! Rare+ odds x2.2 for 20 seconds");
  } else toast(g, `Released the ${c.name} — Crown Watch +${gain}%`);
  g.lastCatch = null; g.phase = "idle";
  g.message = `The ${c.name} slips back under the ice. Crown Watch ${Math.round(g.crown)}% — cast again!`;
  sfx.plip();
  g.ripples.push({ x: spotOf(g).x, r: 8, a: 1 });
}

export function nudgeDepth(g, delta) {
  if (g.phase !== "waiting" && g.phase !== "nibble") return;
  const spot = spotOf(g);
  g.lureTarget = Math.max(spot.depth[0] - 2, Math.min(spot.depth[1] + 4, g.lureTarget + delta));
  g.message = `Working the lure at ${g.lureTarget.toFixed(0)} m.`;
}

function rollSpecies(g) {
  const spot = spotOf(g), bait = BAITS[g.bait];
  const depth = g.lureTarget;
  const pool = SPECIES.filter((s) => depth >= s.depth[0] - 4 && depth <= s.depth[1] + 4);
  const list = pool.length ? pool : SPECIES.slice(0, 3);
  const rareBoost = spot.rare * bait.rare * (1 + g.upgrades.lantern * 0.35) * (0.7 + auroraLevel(g) * 0.7) * skyEvent(g).rare
    * (1 + (g.crown || 0) / 250) * ((g.crownSurgeT || 0) > 0 ? 2.2 : 1); // Crown Watch / Crown Surge
  const weights = list.map((s) => {
    const base = { Common: 100, Uncommon: 42, Rare: 15, Legendary: 4.5, Mythic: 2.2 }[s.rarity];
    const depthFit = depth >= s.depth[0] && depth <= s.depth[1] ? 1.5 : 0.55;
    const rareScale = s.rarity === "Common" ? 1 : Math.pow(rareBoost, s.rarity === "Uncommon" ? 0.6 : 1.15);
    return base * depthFit * rareScale;
  });
  let roll = g.rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { roll -= weights[i]; if (roll <= 0) return list[i]; }
  return list[0];
}

function summonFish(g) {
  const sp = rollSpecies(g);
  const kg = sp.kg[0] + Math.pow(g.rng(), 1.6) * (sp.kg[1] - sp.kg[0]);
  g.fish = {
    sp, kg, x: spotOf(g).x + (g.rng() < 0.5 ? -1 : 1) * (260 + g.rng() * 160),
    y: depthToY(g.lureTarget) + (g.rng() - 0.5) * 60, dir: 1, phase: g.rng() * 6.28,
    value: Math.round(sp.value * (0.7 + (kg / sp.kg[1]) * 0.9)),
  };
  g.nibbleLeft = sp.nibbles;
  const spot = spotOf(g), bait = BAITS[g.bait];
  g.biteIn = (2.2 + g.rng() * 4.5) / (spot.biteRate * bait.biteRate * skyEvent(g).bite);
}

export function depthToY(depth) { return 268 + Math.min(52, depth) * 8.1; }
export function lurePos(g) {
  const sway = Math.sin(g.t * 1.7) * 7 + g.jig * Math.sin(g.t * 22) * 5;
  return { x: spotOf(g).x + sway, y: depthToY(g.lureDepth) - g.jig * 16 };
}

function hookFish(g) {
  const frac = g.biteWindow / g.fish.sp.window;
  g.strikeGrade = frac > 0.72 ? "PERFECT STRIKE" : frac > 0.38 ? "Clean hook" : "Barely hooked";
  g.phase = "reeling"; g.tension = 46; g.progress = 0.06; g.stamina = 1;
  g.redT = 0; g.slackT = 0; g.surgeT = 1.6 + g.rng() * 1.6; g.surgeWarn = 0;
  g.message = `${g.strikeGrade}! Hold to reel — keep tension in the green.`;
  sfx.hook();
}

function landFish(g) {
  const f = g.fish;
  const perfect = g.strikeGrade === "PERFECT STRIKE";
  g.combo = perfect ? g.combo + 1 : 0;
  g.bestCombo = Math.max(g.bestCombo, g.combo);
  const bonus = perfect ? Math.round(f.value * 0.25) + g.combo * 3 : 0;
  const entry = {
    id: f.sp.id, name: f.sp.name, rarity: f.sp.rarity, kg: +f.kg.toFixed(2),
    value: f.value + bonus, bonus, depth: Math.round(g.lureTarget), spot: spotOf(g).name,
    day: g.day, perfect, sold: false,
  };
  entry.newSpecies = !g.journal[f.sp.id];
  g.catches.push(entry);
  entry.orderReward = updateOrders(g, entry);
  const j = g.journal[f.sp.id] || { count: 0, bestKg: 0 };
  j.count++; j.bestKg = Math.max(j.bestKg, entry.kg); g.journal[f.sp.id] = j;
  // Crown Watch: perfect strikes and rare+ catches charge the aurora;
  // a full meter fires a 20 s Crown Surge (rare+ odds x2.2, mythic included).
  const crownGain = (perfect ? 18 : 5) + ({ Common: 0, Uncommon: 4, Rare: 10, Legendary: 18, Mythic: 30 }[entry.rarity] || 0);
  g.crown = Math.min(100, (g.crown || 0) + crownGain);
  entry.crownGain = crownGain;
  if (g.crown >= 100 && !(g.crownSurgeT > 0)) {
    g.crown = 0; g.crownSurgeT = 20;
    toast(g, "CROWN SURGE! Rare+ odds x2.2 for 20 seconds");
  }
  g.lastCatch = entry; g.fish = null; g.phase = "caught"; g.tension = 0;
  g.message = `${entry.name} — ${entry.kg.toFixed(2)} kg, worth ${entry.value} coins.`;
  sfx.catchJingle(f.sp.rarity !== "Common" && f.sp.rarity !== "Uncommon");
  g.ripples.push({ x: spotOf(g).x, r: 10, a: 1 });
}

function loseFish(g, why) {
  g.fish = null; g.phase = "idle"; g.tension = 0; g.combo = 0;
  if (why === "snap") { g.snapped++; g.message = "The line snapped in the red! Ease off when it surges."; sfx.snap(); }
  else { g.escaped++; g.message = "Slack line — the fish shook the hook and vanished."; sfx.escape(); }
}

export function update(g, dt, input) {
  g.t += dt;
  if (g.toastT > 0) g.toastT -= dt;
  if (g.crownSurgeT > 0) g.crownSurgeT = Math.max(0, g.crownSurgeT - dt);
  if (g.sonarT > 0) g.sonarT = Math.max(0, g.sonarT - dt);
  if (g.sonarCd > 0) g.sonarCd = Math.max(0, g.sonarCd - dt);
  g.jig = Math.max(0, g.jig - dt * 2.4);
  g.creakT -= dt; if (g.creakT <= 0) { g.creakT = 5 + g.rng() * 7; sfx.creak(); }

  for (const f of g.school) {
    f.x += f.dir * f.speed * dt;
    if (f.x < -90) { f.x = 1370; } if (f.x > 1370) { f.x = -90; }
  }
  if (g.rng() < dt * 2.2) g.bubbles.push({ x: 60 + g.rng() * 1160, y: 700, r: 1.5 + g.rng() * 3.5, v: 14 + g.rng() * 22 });
  g.bubbles = g.bubbles.filter((b) => (b.y -= b.v * dt) > 258);
  g.ripples = g.ripples.filter((r) => { r.r += dt * 46; r.a -= dt * 0.8; return r.a > 0; });

  if (g.panel || g.paused || g.phase === "summary") return;

  g.dayLeft -= dt;
  if (g.dayLeft <= 0) { endDay(g); return; }

  const lure = lurePos(g);
  switch (g.phase) {
    case "charging":
      g.charge += g.chargeDir * dt * 0.85;
      if (g.charge >= 1) { g.charge = 1; g.chargeDir = -1; }
      if (g.charge <= 0) { g.charge = 0; g.chargeDir = 1; }
      break;
    case "sinking":
      g.lureDepth = Math.min(g.lureTarget, g.lureDepth + dt * 13);
      if (g.lureDepth >= g.lureTarget) {
        g.phase = "waiting"; summonFish(g); sfx.plip();
        g.message = `Waiting at ${g.lureTarget.toFixed(0)} m — jig with W/S or tap. Watch for nibbles…`;
      }
      break;
    case "waiting": case "nibble": case "bite": {
      g.lureDepth += (g.lureTarget - g.lureDepth) * Math.min(1, dt * 2.2);
      if (g.fish) {
        const f = g.fish;
        const tx = lure.x + Math.sin(g.t * 0.9 + f.phase) * 54;
        const ty = lure.y + 14 + Math.cos(g.t * 1.3 + f.phase) * 20;
        f.dir = tx >= f.x ? 1 : -1;
        f.x += (tx - f.x) * Math.min(1, dt * 1.5);
        f.y += (ty - f.y) * Math.min(1, dt * 1.5);
      }
      if (g.phase === "waiting") {
        g.biteIn -= dt;
        if (g.biteIn <= 0) {
          if (g.nibbleLeft > 0) { g.phase = "nibble"; g.nibbleT = 0.55; g.nibbleLeft--; sfx.nibble(); }
          else startBite(g);
        }
      } else if (g.phase === "nibble") {
        g.nibbleT -= dt;
        if (g.nibbleT <= 0) {
          g.phase = "waiting";
          g.biteIn = g.nibbleLeft > 0 ? 0.7 + g.rng() * 1.1 : 0.55 + g.rng() * 0.8;
          g.message = g.nibbleLeft > 0 ? "A nibble… not yet. Let it commit." : "It circles back — the next touch is the take!";
        }
      } else { // bite
        g.biteWindow -= dt;
        if (g.biteWindow <= 0) {
          g.message = "It spat the bait and melted into the dark.";
          g.fish = null; g.phase = "waiting"; g.biteIn = 3 + g.rng() * 3; g.combo = 0; sfx.escape();
          summonFishSoon(g);
        }
      }
      break;
    }
    case "reeling": {
      const f = g.fish, fight = f.sp.fight * (0.75 + f.kg / f.sp.kg[1] * 0.6);
      g.surgeT -= dt;
      if (g.surgeT <= 0.55 && g.surgeWarn === 0) { g.surgeWarn = 0.55; g.surgeDir = g.rng() < 0.5 ? -1 : 1; }
      if (g.surgeWarn > 0) g.surgeWarn -= dt;
      const surging = g.surgeT <= 0 && g.surgeT > -0.85;
      if (g.surgeT <= -0.85) { g.surgeT = (1.7 + g.rng() * 1.9) / Math.max(0.6, fight * 0.7); g.surgeWarn = 0; }
      if (surging && !f.surgeSounded) { f.surgeSounded = true; sfx.surge(); }
      if (!surging) f.surgeSounded = false;

      const [lo, hi] = greenZone(g);
      if (input.held) {
        g.tension += dt * (30 + fight * 9 + (surging ? 34 * fight : 0));
        const inGreen = g.tension >= lo && g.tension <= hi;
        g.progress += dt * (0.135 + g.upgrades.rod * 0.03) * (inGreen ? 1.5 : 0.75) / Math.max(0.7, fight * 0.62);
        g.reelTickT -= dt; if (g.reelTickT <= 0) { g.reelTickT = 0.09; sfx.reelTick(); }
      } else {
        g.tension -= dt * 46;
        g.progress -= dt * 0.006 * fight;
      }
      if (surging && !input.held) g.tension += dt * 12 * fight; // a surge still loads the line
      g.tension = Math.max(0, Math.min(112, g.tension));
      g.progress = Math.max(0, Math.min(1, g.progress));
      g.stamina = Math.max(0, 1 - g.progress);

      if (g.tension > 92) { g.redT += dt; } else g.redT = Math.max(0, g.redT - dt * 1.6);
      if (g.tension < 9) { g.slackT += dt; } else g.slackT = Math.max(0, g.slackT - dt * 2);
      if (g.redT > redLimit(g)) { loseFish(g, "snap"); break; }
      if (g.slackT > 1.5) { loseFish(g, "slack"); break; }

      const holeX = spotOf(g).x;
      const fx = holeX + (1 - g.progress) * (f.x - holeX) + Math.sin(g.t * 7) * 9 * fight;
      f.x += (fx - f.x) * Math.min(1, dt * 3.2);
      f.y += ((lure.y + 26 - g.progress * (lure.y - 286)) - f.y) * Math.min(1, dt * 2.6);
      f.dir = holeX >= f.x ? 1 : -1;
      if (g.progress >= 1) landFish(g);
      break;
    }
    default: break;
  }
}

function summonFishSoon(g) { if (!g.fish) { const keep = g.biteIn; summonFish(g); g.biteIn = keep; } }
function startBite(g) {
  g.phase = "bite"; g.biteWindow = g.fish.sp.window;
  g.message = "BITE! Strike now — tap Space!";
  sfx.bite();
}

function endDay(g) {
  g.phase = "summary"; g.fish = null;
  if (!g.won && g.coins + unsoldValue(g) >= g.goal) { g.won = true; sfx.fanfare(); }
}

export function nextDay(g) {
  g.day++; g.dayLeft = DAY_SECONDS + g.upgrades.sled * 45;
  g.orders = makeOrders(g.day);
  g.phase = "idle"; g.panel = null; g.combo = 0;
  g.baits = g.baits.map((n, i) => n + Math.ceil(BAITS[i].count / 2));
  g.message = `Night ${g.day} under the aurora. Fresh bait in the box — hold Space to cast.`;
}

export function unsold(g) { return g.catches.filter((c) => !c.sold); }
export function unsoldValue(g) { return unsold(g).reduce((a, c) => a + c.value, 0); }
export function sellAll(g) {
  const value = unsoldValue(g);
  if (value <= 0) { toast(g, "Nothing to sell yet"); sfx.deny(); return 0; }
  for (const c of g.catches) c.sold = true;
  g.coins += value; g.earned += value;
  toast(g, `Sold the night's catch for ${value} coins`);
  sfx.coin();
  if (!g.won && g.coins >= g.goal) { g.won = true; sfx.fanfare(); }
  return value;
}

export function buyBait(g, i) {
  const bait = BAITS[i];
  if (g.coins < bait.price) { toast(g, `Need ${bait.price} coins for ${bait.name}`); sfx.deny(); return false; }
  g.coins -= bait.price; g.baits[i] += 5;
  toast(g, `+5 ${bait.name} (${g.baits[i]} in the box)`); sfx.buy();
  return true;
}

export function buyUpgrade(g, id) {
  const up = UPGRADES.find((u) => u.id === id);
  const level = g.upgrades[id];
  if (level >= up.max) { toast(g, `${up.name} is fully upgraded`); sfx.deny(); return false; }
  const price = up.prices[level];
  if (g.coins < price) { toast(g, `Need ${price} coins for ${up.name}`); sfx.deny(); return false; }
  g.coins -= price; g.upgrades[id]++;
  toast(g, `${up.name} → level ${g.upgrades[id]}`); sfx.buy();
  return true;
}

export function journalProgress(g) {
  return { found: Object.keys(g.journal).length, total: SPECIES.length };
}
export { speciesById };
