// Aurora Ice — interface: night HUD, spot & bait cards, charge and tension
// meters, the catch card, and the shop / catch-log / journal panel.

import { SPOTS, BAITS, SPECIES, UPGRADES, RARITY_COLOR, fmtCoins, fmtClock, speciesById } from "./config.js";
import { spotOf, greenZone, unsold, unsoldValue, journalProgress, skyEvent } from "./world.js";
import { rr, drawFishShape, hexA } from "./render.js";

const FONT = "Trebuchet MS, Segoe UI, sans-serif";

function panel(ctx, x, y, w, h, fill = "rgba(5,26,44,.82)") {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(140,220,255,.35)"; ctx.lineWidth = 1.4; rr(ctx, x, y, w, h, 14); ctx.stroke();
}
function text(ctx, str, x, y, size, color = "#e6f6ff", weight = 700, align = "left") {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawUI(ctx, g) {
  drawTopBar(ctx, g);
  drawBottomBar(ctx, g);
  if (!g.panel && g.phase !== "summary") { drawOrderTracker(ctx, g); drawCrownWatch(ctx, g); }
  if (g.phase === "charging") drawChargeMeter(ctx, g);
  if (g.phase === "reeling") drawTensionMeter(ctx, g);
  if (g.phase === "bite") drawBiteBanner(ctx, g);
  if (g.phase === "caught" && g.lastCatch) drawCatchCard(ctx, g);
  if (g.phase === "summary") drawSummary(ctx, g);
  if (g.panel) drawPanel(ctx, g);
  if (g.paused && !g.panel) {
    ctx.fillStyle = "rgba(3,14,28,.55)"; ctx.fillRect(0, 0, 1280, 720);
    text(ctx, "PAUSED", 640, 350, 44, "#e6f6ff", 900, "center");
    text(ctx, "Press P to keep fishing", 640, 386, 18, "#a8d8f0", 600, "center");
  }
  if (g.toastT > 0 && g.toast) {
    const a = Math.min(1, g.toastT);
    ctx.save(); ctx.globalAlpha = a;
    panel(ctx, 440, 96, 400, 42, "rgba(8,44,66,.92)");
    text(ctx, g.toast, 640, 123, 17, "#ffe9a8", 800, "center");
    ctx.restore();
  }
}

function drawTopBar(ctx, g) {
  panel(ctx, 16, 14, 1248, 62);
  text(ctx, "AURORA CROWN", 36, 42, 25, "#b8ffe9", 900);
  text(ctx, "16 glowfish \u00b7 one mythic crown", 36, 64, 13, "#8fc8e4", 600);

  const stats = [
    ["NIGHT", `${g.day}`, "#e6f6ff"],
    ["TIME LEFT", fmtClock(g.dayLeft), g.dayLeft < 30 ? "#ff9a8a" : "#e6f6ff"],
    ["COINS", fmtCoins(g.coins), "#ffd94a"],
    ["IN THE BOX", `${unsold(g).length} fish · ${fmtCoins(unsoldValue(g))}`, "#a8ecff"],
    ["CAUGHT", `${g.catches.length}`, "#b8ffe9"],
    ["COMBO", g.combo > 1 ? `×${g.combo} perfect` : "—", "#ff9ad8"],
  ];
  let x = 308;
  for (const [label, value, color] of stats) {
    text(ctx, label, x, 36, 11, "#7fb6d4", 800);
    text(ctx, value, x, 62, 20, color, 900);
    x += label === "IN THE BOX" ? 178 : label === "COMBO" ? 118 : 112;
  }
  // goal progress
  const total = g.coins + unsoldValue(g);
  text(ctx, `GOAL ${fmtCoins(g.goal)}`, 1078, 36, 11, "#7fb6d4", 800);
  ctx.fillStyle = "rgba(120,190,230,.25)"; rr(ctx, 1078, 44, 164, 13, 6); ctx.fill();
  ctx.fillStyle = g.won ? "#5dffb0" : "#ffd94a";
  rr(ctx, 1078, 44, 164 * Math.min(1, total / g.goal), 13, 6); ctx.fill();
  text(ctx, g.won ? "GOAL REACHED!" : `${fmtCoins(total)} / ${fmtCoins(g.goal)}`, 1078, 72, 12, "#ffe9a8", 700);
}

export const SPOT_CARD = (i) => ({ x: 22 + i * 218, y: 636, w: 206, h: 68 });
export const BAIT_CARD = (i) => ({ x: 700 + i * 132, y: 636, w: 122, h: 68 });
export const SHOP_BTN = { x: 1108, y: 636, w: 150, h: 68 };

function drawBottomBar(ctx, g) {
  for (const [i, spot] of SPOTS.entries()) {
    const r = SPOT_CARD(i), active = i === g.spot;
    panel(ctx, r.x, r.y, r.w, r.h, active ? "rgba(10,64,84,.94)" : "rgba(5,26,44,.78)");
    if (active) { ctx.strokeStyle = spot.tint; ctx.lineWidth = 2.6; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke(); }
    ctx.fillStyle = spot.tint; ctx.beginPath(); ctx.arc(r.x + 20, r.y + 24, 7, 0, 6.29); ctx.fill();
    text(ctx, spot.name, r.x + 36, r.y + 30, 17, active ? "#ffffff" : "#c8e8f8", 900);
    text(ctx, `${spot.depth[0]}–${spot.depth[1]} m · ${spot.blurb}`, r.x + 16, r.y + 54, 12.5, "#8fc8e4", 600);
    text(ctx, i === 0 ? "◀ A" : i === 2 ? "D ▶" : "·", r.x + r.w - 14, r.y + 26, 12, "#6fa8c8", 800, "right");
  }
  for (const [i, bait] of BAITS.entries()) {
    const r = BAIT_CARD(i), active = i === g.bait;
    panel(ctx, r.x, r.y, r.w, r.h, active ? "rgba(52,44,10,.94)" : "rgba(5,26,44,.78)");
    if (active) { ctx.strokeStyle = bait.color; ctx.lineWidth = 2.6; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke(); }
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.ellipse(r.x + 18, r.y + 22, 8, 5, 0.5, 0, 6.29); ctx.fill();
    text(ctx, bait.name, r.x + 32, r.y + 28, 14.5, "#ffffff", 900);
    text(ctx, `key ${bait.key} · ×${g.baits[i]} left`, r.x + 14, r.y + 52, 12.5,
      g.baits[i] > 0 ? "#a8d8f0" : "#ff9a8a", 700);
  }
  const r = SHOP_BTN;
  panel(ctx, r.x, r.y, r.w, r.h, "rgba(40,26,70,.92)");
  ctx.strokeStyle = "#c792ff"; ctx.lineWidth = 2.2; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
  text(ctx, "SHOP & LOG", r.x + r.w / 2, r.y + 30, 17, "#e8dcff", 900, "center");
  text(ctx, "press B · sell & upgrade", r.x + r.w / 2, r.y + 53, 12.5, "#b8a8e8", 600, "center");

  // message line above the cards, aurora state to its left
  panel(ctx, 356, 592, 640, 36, "rgba(4,22,40,.82)");
  text(ctx, g.message, 676, 615, 16, "#e6f6ff", 700, "center");
  const event = skyEvent(g);
  text(ctx, `\u2726 ${event.name} \u00b7 rare \u00d7${event.rare}`,
    24, 615, 14.5, event.color, 900);
  text(ctx, "F sonar · W/S jig · P pause", 1256, 615, 13, "#7fb6d4", 600, "right");
}

function drawOrderTracker(ctx, g) {
  const x = 16, y = 86, w = 284, h = 96;
  panel(ctx, x, y, w, h, "rgba(5,26,44,.78)");
  const event = skyEvent(g);
  text(ctx, "\u2605 NIGHT ORDERS", x + 14, y + 22, 13, "#ffe9a8", 900);
  text(ctx, event.name, x + w - 14, y + 22, 12, event.color, 800, "right");
  g.orders.forEach((order, i) => {
    const oy = y + 44 + i * 19;
    text(ctx, order.done ? "\u2713" : "\u25cb", x + 14, oy, 13,
      order.done ? "#5dffb0" : "#7fb6d4", 900);
    text(ctx, order.label, x + 34, oy, 12.5,
      order.done ? "#5dffb0" : "#e6f6ff", 700);
    text(ctx, order.done ? `+${order.reward}c` : `${Math.min(order.progress, order.target)}/${order.target} \u00b7 ${order.reward}c`,
      x + w - 14, oy, 12, order.done ? "#5dffb0" : "#ffe9a8", 800, "right");
  });
}


// Crown Watch: perfect strikes and rare catches feed the aurora; at 100%
// a 20-second Crown Surge more than doubles rare+ odds, mythic included.
function drawCrownWatch(ctx, g) {
  const x = 16, y = 190, w = 284, h = 40, surge = (g.crownSurgeT || 0) > 0;
  panel(ctx, x, y, w, h, surge ? "rgba(64,44,8,.92)" : "rgba(5,26,44,.78)");
  if (surge) { ctx.strokeStyle = "#ffd94a"; ctx.lineWidth = 2.2; rr(ctx, x, y, w, h, 14); ctx.stroke(); }
  text(ctx, surge ? "\u265b CROWN SURGE!" : "\u265b CROWN WATCH", x + 14, y + 17, 13, "#ffd94a", 900);
  text(ctx, surge ? `rare+ odds \u00d72.2 \u00b7 ${Math.ceil(g.crownSurgeT)}s` : `${Math.round(g.crown || 0)}% \u00b7 perfect = charge`,
    x + w - 14, y + 17, 12, surge ? "#ffe9a8" : "#a8ecff", 800, "right");
  ctx.fillStyle = "rgba(120,190,230,.25)"; rr(ctx, x + 14, y + 25, w - 28, 8, 4); ctx.fill();
  const grad = ctx.createLinearGradient(x + 14, 0, x + w - 14, 0);
  grad.addColorStop(0, "#5dffb0"); grad.addColorStop(0.65, "#ffd94a"); grad.addColorStop(1, "#ff9ad8");
  ctx.fillStyle = grad;
  rr(ctx, x + 14, y + 25, (w - 28) * (surge ? Math.min(1, g.crownSurgeT / 20) : Math.min(1, (g.crown || 0) / 100)), 8, 4); ctx.fill();
}

function drawChargeMeter(ctx, g) {
  const spot = spotOf(g);
  const x = 470, y = 520, w = 340, h = 54;
  panel(ctx, x, y, w, h, "rgba(5,30,52,.94)");
  text(ctx, `CAST DEPTH — ${spot.name}`, x + 18, y + 22, 13, "#8fc8e4", 800);
  const depth = spot.depth[0] + (spot.depth[1] - spot.depth[0]) * g.charge;
  text(ctx, `${depth.toFixed(0)} m`, x + w - 18, y + 24, 20, "#b8ffe9", 900, "right");
  const grad = ctx.createLinearGradient(x + 18, 0, x + w - 18, 0);
  grad.addColorStop(0, "#5ec8e8"); grad.addColorStop(0.6, "#3a7ad8"); grad.addColorStop(1, "#8a5ae8");
  ctx.fillStyle = "rgba(120,190,230,.22)"; rr(ctx, x + 18, y + 32, w - 36, 12, 6); ctx.fill();
  ctx.fillStyle = grad; rr(ctx, x + 18, y + 32, (w - 36) * g.charge, 12, 6); ctx.fill();
  text(ctx, "shallow · common", x + 18, y + h + 18, 12, "#8fc8e4", 600);
  text(ctx, "deep · legendary", x + w - 18, y + h + 18, 12, "#c8a8ff", 600, "right");
}

function drawTensionMeter(ctx, g) {
  const x = 390, y = 492, w = 500, h = 92;
  panel(ctx, x, y, w, h, "rgba(5,30,52,.95)");
  const f = g.fish;
  text(ctx, f ? `REELING — ${f.sp.name}` : "REELING", x + 18, y + 20, 15, "#ffffff", 900);
  text(ctx, g.surgeWarn > 0 ? `SURGE ${g.surgeDir < 0 ? "◀◀" : "▶▶"} incoming — ease off!`
    : g.tension > 92 ? "RED ZONE — line about to snap!"
    : g.tension < 9 ? "SLACK — reel, reel!" : "hold in the green, release on surges",
    x + w - 18, y + 20, 14, g.surgeWarn > 0 || g.tension > 92 ? "#ff9a8a" : "#a8ecff", 800, "right");
  const [lo, hi] = greenZone(g);
  const bx = x + 18, bw = w - 36, by = y + 40;
  ctx.fillStyle = "rgba(120,190,230,.22)"; rr(ctx, bx, by, bw, 16, 8); ctx.fill();
  ctx.fillStyle = "rgba(93,255,176,.75)";
  ctx.fillRect(bx + bw * lo / 112, by, bw * (hi - lo) / 112, 16);
  ctx.fillStyle = "rgba(255,90,74,.8)";
  ctx.fillRect(bx + bw * 92 / 112, by, bw * 20 / 112, 16);
  const px = bx + bw * Math.min(112, g.tension) / 112;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(px, by - 6); ctx.lineTo(px - 8, by - 16); ctx.lineTo(px + 8, by - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(px - 2, by - 4, 4, 24);
  // catch progress
  ctx.fillStyle = "rgba(120,190,230,.22)"; rr(ctx, bx, by + 24, bw, 8, 4); ctx.fill();
  ctx.fillStyle = "#ffd94a"; rr(ctx, bx, by + 24, bw * g.progress, 8, 4); ctx.fill();
  text(ctx, `${Math.round(g.progress * 100)}% to the hole`, bx, by + 48, 12, "#ffe9a8", 700);
}

function drawBiteBanner(ctx, g) {
  const frac = g.fish ? g.biteWindow / g.fish.sp.window : 0;
  panel(ctx, 490, 470, 300, 58, "rgba(70,40,4,.94)");
  ctx.strokeStyle = "#ffd94a"; ctx.lineWidth = 3; rr(ctx, 490, 470, 300, 58, 14); ctx.stroke();
  text(ctx, "BITE!  TAP SPACE!", 640, 498, 24, "#ffd94a", 900, "center");
  ctx.fillStyle = "rgba(255,217,74,.3)"; rr(ctx, 516, 508, 248, 9, 4); ctx.fill();
  ctx.fillStyle = frac > 0.4 ? "#5dffb0" : "#ff9a5a"; rr(ctx, 516, 508, 248 * frac, 9, 4); ctx.fill();
}

function drawCatchCard(ctx, g) {
  const c = g.lastCatch, sp = speciesById(c.id);
  const x = 400, y = 150, w = 480, h = 300;
  ctx.fillStyle = "rgba(3,14,28,.45)"; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, x, y, w, h, "rgba(6,34,58,.97)");
  ctx.strokeStyle = RARITY_COLOR[c.rarity]; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, c.newSpecies ? "\u2605 NEW SPECIES! \u2605" : c.perfect ? "\u2605 PERFECT STRIKE \u2605" : "CAUGHT!", 640, y + 42, 26,
    c.perfect ? "#ffd94a" : "#b8ffe9", 900, "center");
  // little tank window with the fish
  const tank = ctx.createLinearGradient(0, y + 58, 0, y + 196);
  tank.addColorStop(0, "#0e5a74"); tank.addColorStop(1, "#052640");
  ctx.fillStyle = tank; rr(ctx, x + 30, y + 58, w - 60, 138, 12); ctx.fill();
  ctx.save(); rr(ctx, x + 30, y + 58, w - 60, 138, 12); ctx.clip();
  drawFishShape(ctx, sp, 640, y + 128, 1.9, 1, g.t, {});
  ctx.restore();
  text(ctx, c.name, 640, y + 232, 30, "#ffffff", 900, "center");
  text(ctx, `${c.rarity} · ${c.kg.toFixed(2)} kg · ${c.depth} m at ${c.spot}`, 640, y + 258, 16,
    RARITY_COLOR[c.rarity], 800, "center");
  text(ctx, `worth ${fmtCoins(c.value)} coins${c.bonus ? ` (+${c.bonus} perfect)` : ""}${c.orderReward ? ` \u00b7 order +${c.orderReward}c` : ""} \u00b7 box ${fmtCoins(unsoldValue(g))}c`,
    640, y + 282, 15, "#ffe9a8", 700, "center");
  text(ctx, "SPACE keep & cast again · R release for Crown · B sell & upgrade", 640, y + h + 30, 15, "#a8d8f0", 700, "center");
}

function drawSummary(ctx, g) {
  ctx.fillStyle = "rgba(3,14,28,.62)"; ctx.fillRect(0, 0, 1280, 720);
  const x = 340, y = 112, w = 600, h = 456;
  panel(ctx, x, y, w, h, "rgba(6,34,58,.97)");
  text(ctx, g.won ? "★ THE AURORA GOAL IS YOURS ★" : `Night ${g.day} is over`, 640, y + 54, 30,
    g.won ? "#ffd94a" : "#e6f6ff", 900, "center");
  const tonight = g.catches.filter((c) => c.day === g.day);
  const best = [...g.catches].sort((a, b) => b.value - a.value)[0];
  const rows = [
    ["Fish caught tonight", `${tonight.length}`],
    ["Total catches", `${g.catches.length}  (escaped ${g.escaped}, snapped ${g.snapped})`],
    ["Coins in purse", fmtCoins(g.coins)],
    ["Unsold in the box", `${unsold(g).length} fish · ${fmtCoins(unsoldValue(g))} coins`],
    ["Best catch ever", best ? `${best.name} — ${best.kg.toFixed(2)} kg · ${fmtCoins(best.value)}` : "—"],
    ["Species journal", `${journalProgress(g).found} / ${journalProgress(g).total} glowfish found`],
    ["Best perfect combo", `×${g.bestCombo}`],
    ["Night orders completed", `${g.ordersDone} total`],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, x + 48, y + 108 + i * 38, 17, "#8fc8e4", 700);
    text(ctx, value, x + w - 48, y + 108 + i * 38, 17, "#ffffff", 800, "right");
  });
  panel(ctx, 500, y + h - 66, 280, 48, "rgba(16,90,70,.95)");
  ctx.strokeStyle = "#5dffb0"; ctx.lineWidth = 2.4; rr(ctx, 500, y + h - 66, 280, 48, 12); ctx.stroke();
  text(ctx, `START NIGHT ${g.day + 1}  (Enter)`, 640, y + h - 35, 18, "#d8ffe9", 900, "center");
}

// ---- shop & log panel -----------------------------------------------------
export const PANEL = { x: 90, y: 92, w: 1100, h: 528 };
export function panelButtons(g) {
  const p = PANEL, btns = [];
  btns.push({ id: "sell", x: p.x + 28, y: p.y + 74, w: 300, h: 46 });
  BAITS.forEach((b, i) => btns.push({ id: `bait:${i}`, x: p.x + 28, y: p.y + 234 + i * 60, w: 300, h: 52 }));
  UPGRADES.forEach((u, i) => btns.push({
    id: `upgrade:${u.id}`, x: p.x + 356, y: p.y + 74 + i * 92, w: 356, h: 82,
  }));
  btns.push({ id: "close", x: p.x + p.w - 150, y: p.y + 18, w: 122, h: 40 });
  return btns;
}

function drawPanel(ctx, g) {
  ctx.fillStyle = "rgba(3,14,28,.66)"; ctx.fillRect(0, 0, 1280, 720);
  const p = PANEL;
  panel(ctx, p.x, p.y, p.w, p.h, "rgba(6,32,56,.98)");
  text(ctx, "THE ICE SHOP & CATCH LOG", p.x + 28, p.y + 46, 26, "#e8dcff", 900);
  text(ctx, `purse ${fmtCoins(g.coins)} coins · goal ${fmtCoins(g.goal)} · night ${g.day} · ${fmtClock(g.dayLeft)} left`,
    p.x + 28, p.y + 68, 14, "#8fc8e4", 700);
  const btns = Object.fromEntries(panelButtons(g).map((b) => [b.id, b]));

  // sell button
  const s = btns.sell;
  panel(ctx, s.x, s.y, s.w, s.h, unsoldValue(g) > 0 ? "rgba(84,62,8,.95)" : "rgba(20,40,60,.9)");
  ctx.strokeStyle = "#ffd94a"; ctx.lineWidth = 2.2; rr(ctx, s.x, s.y, s.w, s.h, 12); ctx.stroke();
  text(ctx, `SELL ALL — ${unsold(g).length} fish for ${fmtCoins(unsoldValue(g))} coins`,
    s.x + s.w / 2, s.y + 29, 16, "#ffe9a8", 900, "center");

  // recent catch log
  text(ctx, "TONIGHT'S LOG", p.x + 28, p.y + 152, 14, "#7fb6d4", 900);
  const recent = [...g.catches].slice(-3).reverse();
  if (!recent.length) text(ctx, "No fish yet — the glow awaits.", p.x + 28, p.y + 176, 14, "#a8d8f0", 600);
  recent.forEach((c, i) => {
    const y = p.y + 168 + i * 19;
    ctx.fillStyle = RARITY_COLOR[c.rarity];
    ctx.beginPath(); ctx.arc(p.x + 38, y - 5, 5, 0, 6.29); ctx.fill();
    text(ctx, `${c.name} · ${c.kg.toFixed(2)} kg · ${c.spot}`, p.x + 52, y, 14, "#e6f6ff", 700);
    text(ctx, c.sold ? "sold" : `${fmtCoins(c.value)}c`, p.x + 328, y, 14,
      c.sold ? "#7fb6d4" : "#ffe9a8", 800, "right");
  });

  // bait restock
  text(ctx, "BAIT (packs of 5)", p.x + 28, p.y + 224, 14, "#7fb6d4", 900);
  BAITS.forEach((bait, i) => {
    const r = btns[`bait:${i}`];
    panel(ctx, r.x, r.y, r.w, r.h, "rgba(10,44,68,.92)");
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.ellipse(r.x + 22, r.y + 20, 9, 5.6, 0.5, 0, 6.29); ctx.fill();
    text(ctx, `${bait.name} ×${g.baits[i]}`, r.x + 40, r.y + 24, 15.5, "#ffffff", 900);
    text(ctx, bait.blurb, r.x + 40, r.y + 43, 12, "#8fc8e4", 600);
    text(ctx, `${bait.price}c`, r.x + r.w - 14, r.y + 32, 17,
      g.coins >= bait.price ? "#ffd94a" : "#ff9a8a", 900, "right");
  });

  // upgrades
  text(ctx, "GEAR UPGRADES", p.x + 356, p.y + 62, 14, "#7fb6d4", 900);
  UPGRADES.forEach((up) => {
    const r = btns[`upgrade:${up.id}`], level = g.upgrades[up.id];
    panel(ctx, r.x, r.y, r.w, r.h, "rgba(10,44,68,.92)");
    drawUpgradeIcon(ctx, up.icon, r.x + 34, r.y + 40);
    text(ctx, up.name, r.x + 68, r.y + 28, 16.5, "#ffffff", 900);
    text(ctx, up.blurb, r.x + 68, r.y + 50, 12.5, "#8fc8e4", 600);
    for (let i = 0; i < up.max; i++) {
      ctx.fillStyle = i < level ? "#5dffb0" : "rgba(140,200,240,.3)";
      rr(ctx, r.x + 68 + i * 30, r.y + 60, 24, 9, 4); ctx.fill();
    }
    if (level >= up.max) text(ctx, "MAX", r.x + r.w - 16, r.y + 46, 17, "#5dffb0", 900, "right");
    else text(ctx, `${up.prices[level]}c`, r.x + r.w - 16, r.y + 46, 19,
      g.coins >= up.prices[level] ? "#ffd94a" : "#ff9a8a", 900, "right");
  });

  // species journal
  const jx = p.x + 736;
  text(ctx, `GLOWFISH JOURNAL ${journalProgress(g).found}/${journalProgress(g).total}`, jx, p.y + 62, 14, "#7fb6d4", 900);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = jx + col * 82, y = p.y + 74 + row * 104;
    const found = g.journal[sp.id];
    panel(ctx, x, y, 76, 96, found ? "rgba(8,52,80,.94)" : "rgba(8,26,44,.9)");
    if (found) {
      ctx.save(); rr(ctx, x, y, 76, 96, 14); ctx.clip();
      drawFishShape(ctx, sp, x + 38, y + 34, 0.46, 1, g.t, {});
      ctx.restore();
      text(ctx, sp.name, x + 38, y + 70, 9, "#ffffff", 800, "center");
      text(ctx, `\u00d7${found.count} \u00b7 ${found.bestKg.toFixed(1)} kg`, x + 38, y + 86, 9, "#a8ecff", 700, "center");
    } else {
      ctx.save(); ctx.globalAlpha = 0.32; ctx.filter = "brightness(0.25)";
      drawFishShape(ctx, sp, x + 38, y + 34, 0.46, 1, g.t, { glow: false });
      ctx.restore();
      text(ctx, "???", x + 38, y + 72, 13, "#6fa8c8", 900, "center");
      text(ctx, sp.rarity, x + 38, y + 88, 9, RARITY_COLOR[sp.rarity], 800, "center");
    }
  });

  const c = btns.close;
  panel(ctx, c.x, c.y, c.w, c.h, "rgba(60,26,40,.92)");
  text(ctx, "CLOSE (B)", c.x + c.w / 2, c.y + 26, 15, "#ffd9e2", 900, "center");
  // night orders, under the upgrades
  panel(ctx, p.x + 356, p.y + 438, 356, 62, "rgba(10,44,68,.92)");
  text(ctx, `NIGHT ORDERS \u00b7 ${skyEvent(g).name}`, p.x + 372, p.y + 456, 12, "#ffe9a8", 900);
  g.orders.forEach((order, i) => {
    text(ctx, `${order.done ? "\u2713" : "\u25cb"} ${order.label} ${Math.min(order.progress, order.target)}/${order.target} (+${order.reward}c)`,
      p.x + 372, p.y + 472 + i * 12, 11, order.done ? "#5dffb0" : "#c8e8f8", 700);
  });
  text(ctx, "Tip: Moonmoth + Aurora Storm + deep water = legendary glow. Perfect strikes pay +25%.",
    p.x + 28, p.y + p.h - 12, 13.5, "#8fc8e4", 600);
}

function drawUpgradeIcon(ctx, icon, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "#a8ecff"; ctx.fillStyle = "#a8ecff"; ctx.lineWidth = 3; ctx.lineCap = "round";
  if (icon === "rod") {
    ctx.beginPath(); ctx.moveTo(-14, 16); ctx.quadraticCurveTo(2, -6, 16, -18); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6, 8, 5, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = "rgba(200,240,255,.8)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(16, 8); ctx.stroke();
  } else if (icon === "line") {
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, 6.29); ctx.fill();
  } else if (icon === "lamp") {
    ctx.fillStyle = "#ffd98a"; rr(ctx, -8, -12, 16, 22, 4); ctx.fill();
    ctx.strokeStyle = "#22384a"; ctx.lineWidth = 2.6; rr(ctx, -8, -12, 16, 22, 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -14, 6, Math.PI, 0); ctx.stroke();
  } else {
    ctx.fillRect(-16, -2, 32, 7); ctx.fillRect(-13, 5, 5, 13); ctx.fillRect(8, 5, 5, 13);
    ctx.fillStyle = "#ff9ad8"; ctx.fillRect(-16, -12, 32, 9);
  }
  ctx.restore();
}

export { hexA };
