// Aurora Ice — rendering: aurora sky, ice shelf, glowing cross-section water,
// the angler, species-shaped glowfish and line tension made visible.

import { VIEW, SPOTS, BAITS } from "./config.js";
import { spotOf, auroraLevel, lurePos, depthToY } from "./world.js";

const W = VIEW.w, H = VIEW.h;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { rr };

function seeded(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawScene(ctx, g) {
  drawSky(ctx, g);
  drawWater(ctx, g);
  drawIceShelf(ctx, g);
  drawCamp(ctx, g);
  drawDeepSilhouette(ctx, g);
  drawSchool(ctx, g);
  drawLineAndLure(ctx, g);
  if (g.fish) drawHookedOrCuriousFish(ctx, g);
  drawAngler(ctx, g);
  drawSnow(ctx, g);
  drawVignette(ctx);
}

function drawSky(ctx, g) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.iceY + 30);
  sky.addColorStop(0, "#050d24"); sky.addColorStop(0.55, "#0a2242"); sky.addColorStop(1, "#16405e");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, VIEW.iceY + 30);

  for (let i = 0; i < 150; i++) {
    const x = seeded(i) * W, y = seeded(i + 500) * 205;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(g.t * 0.8 + i));
    ctx.fillStyle = `rgba(220,240,255,${0.25 + tw * 0.65})`;
    const s = seeded(i + 900) > 0.92 ? 2.2 : 1.2;
    ctx.fillRect(x, y, s, s);
  }
  // moon with halo
  const mx = 1198, my = 118;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 92);
  halo.addColorStop(0, "rgba(220,240,255,.5)"); halo.addColorStop(1, "rgba(220,240,255,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 92, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#eef6ff"; ctx.beginPath(); ctx.arc(mx, my, 27, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(160,190,220,.5)";
  [[-8, -4, 6], [9, 7, 4.5], [3, -12, 3.5]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 6.29); ctx.fill();
  });

  // a slow shooting star crosses every ~14 seconds
  const starPhase = (g.t * 0.07) % 1;
  if (starPhase < 0.16) {
    const sx = 240 + (starPhase / 0.16) * 460, sy = 96 + (starPhase / 0.16) * 54;
    const trail = ctx.createLinearGradient(sx - 110, sy - 42, sx, sy);
    trail.addColorStop(0, "rgba(220,245,255,0)"); trail.addColorStop(1, "rgba(220,245,255,.9)");
    ctx.strokeStyle = trail; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx - 110, sy - 42); ctx.lineTo(sx, sy); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, 6.29); ctx.fill();
  }

  drawAurora(ctx, g);

  // distant ridge + pine silhouettes
  ctx.fillStyle = "#0d2c46";
  ctx.beginPath(); ctx.moveTo(0, 238);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 196 - seeded(x) * 44 - Math.sin(x * 0.004) * 16);
  ctx.lineTo(W, 238); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(230,248,255,.75)";
  for (let x = 40; x < W; x += 160) {
    const y = 196 - seeded(x) * 44 - Math.sin(x * 0.004) * 16;
    ctx.beginPath(); ctx.moveTo(x - 13, y + 12); ctx.lineTo(x, y - 2); ctx.lineTo(x + 13, y + 12); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 46; i++) {
    const x = seeded(i + 40) * W, hgt = 22 + seeded(i + 80) * 34;
    if (Math.abs(x - 640) < 430 && hgt > 40) continue;
    drawPine(ctx, x, 240, hgt, "#071c30");
  }
}

function drawAurora(ctx, g) {
  const level = auroraLevel(g);
  const ribbons = [
    { y: 44, amp: 30, hue: "64,255,176", a: 0.52 },
    { y: 78, amp: 40, hue: "64,200,255", a: 0.4 },
    { y: 26, amp: 22, hue: "196,120,255", a: 0.32 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [ri, rib] of ribbons.entries()) {
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 32) {
        const y = rib.y + band * 15 + Math.sin(x * 0.0035 + g.t * 0.22 + ri * 2 + band) * rib.amp
          + Math.sin(x * 0.011 - g.t * 0.13) * 9;
        x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let x = W + 40; x >= -40; x -= 32) {
        const y = rib.y + 46 + band * 15 + Math.sin(x * 0.0035 + g.t * 0.22 + ri * 2 + band) * rib.amp;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, rib.y - 20, 0, rib.y + 90);
      grad.addColorStop(0, `rgba(${rib.hue},0)`);
      grad.addColorStop(0.45, `rgba(${rib.hue},${rib.a * level * (1 - band * 0.28)})`);
      grad.addColorStop(1, `rgba(${rib.hue},0)`);
      ctx.fillStyle = grad; ctx.fill();
    }
    // vertical rays
    ctx.strokeStyle = `rgba(${rib.hue},${0.17 * level})`; ctx.lineWidth = 5;
    for (let x = 30; x < W; x += 46) {
      const top = rib.y + Math.sin(x * 0.0035 + g.t * 0.22 + ri * 2) * rib.amp;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 14, top + 62 + seeded(x + ri) * 30); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPine(ctx, x, baseY, hgt, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 1.6, baseY - hgt * 0.22, 3.2, hgt * 0.22);
  for (let i = 0; i < 3; i++) {
    const wdt = hgt * (0.46 - i * 0.11), y = baseY - hgt * (0.16 + i * 0.26);
    ctx.beginPath(); ctx.moveTo(x - wdt / 2, y); ctx.lineTo(x, y - hgt * 0.42); ctx.lineTo(x + wdt / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, H);
  grad.addColorStop(0, "#0e5a74"); grad.addColorStop(0.35, "#083c5c");
  grad.addColorStop(0.75, "#052640"); grad.addColorStop(1, "#03182e");
  ctx.fillStyle = grad; ctx.fillRect(0, VIEW.waterY, W, H - VIEW.waterY);

  // god-rays slanting from the ice
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 175 + Math.sin(g.t * 0.3 + i) * 16;
    const ray = ctx.createLinearGradient(x, VIEW.waterY, x + 130, 640);
    ray.addColorStop(0, "rgba(140,230,255,.13)"); ray.addColorStop(1, "rgba(140,230,255,0)");
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(x, VIEW.waterY); ctx.lineTo(x + 52, VIEW.waterY);
    ctx.lineTo(x + 190, 650); ctx.lineTo(x + 96, 650); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // depth ruler ticks on the left wall
  ctx.fillStyle = "rgba(190,235,255,.55)"; ctx.font = "600 11px Trebuchet MS"; ctx.textAlign = "left";
  for (let d = 10; d <= 50; d += 10) {
    const y = depthToY(d);
    ctx.fillRect(14, y, 16, 1.5);
    ctx.fillText(`${d} m`, 36, y + 4);
    ctx.fillStyle = "rgba(160,220,255,.10)"; ctx.fillRect(70, y, W - 140, 1);
    ctx.fillStyle = "rgba(190,235,255,.55)";
  }

  drawLakeFloor(ctx, g);
  drawKelp(ctx, g);

  // plankton sparkle + bubbles
  for (let i = 0; i < 90; i++) {
    const x = (seeded(i + 31) * W + Math.sin(g.t * 0.4 + i) * 9 + W) % W;
    const y = VIEW.waterY + 16 + seeded(i + 77) * 430;
    ctx.fillStyle = `rgba(170,255,230,${0.10 + 0.22 * Math.abs(Math.sin(g.t + i * 1.7))})`;
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = "rgba(210,245,255,.5)"; ctx.lineWidth = 1.2;
  for (const b of g.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
}

function drawLakeFloor(ctx, g) {
  ctx.fillStyle = "#062238";
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 688 - seeded(x + 7) * 26 - Math.sin(x * 0.006) * 10);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = seeded(i + 210) * W, y = 686 - seeded(i + 260) * 22, r = 8 + seeded(i + 300) * 26;
    ctx.fillStyle = i % 3 ? "#0a3049" : "#0d3d57";
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "rgba(150,230,255,.16)";
    ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.22, r * 0.5, r * 0.2, -0.3, 0, 6.29); ctx.fill();
  }
  // sunken rowboat silhouette, a landmark in the deep
  ctx.save(); ctx.translate(1058, 668); ctx.rotate(0.06);
  ctx.fillStyle = "#041c30";
  ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(86, 0); ctx.lineTo(58, 26); ctx.lineTo(-58, 26); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -52, 6, 52);
  ctx.restore();
}

function drawKelp(ctx, g) {
  for (let i = 0; i < 34; i++) {
    const x = 30 + seeded(i + 410) * (W - 60);
    const tall = 44 + seeded(i + 460) * 118;
    const sway = Math.sin(g.t * 0.9 + i * 1.3) * 12;
    ctx.strokeStyle = i % 4 ? "rgba(20,116,96,.55)" : "rgba(38,160,122,.6)";
    ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + sway * 0.4, 700 - tall * 0.55, x + sway, 700 - tall);
    ctx.stroke();
    ctx.fillStyle = "rgba(90,255,190,.85)";
    ctx.beginPath(); ctx.arc(x + sway, 700 - tall, 3.2, 0, 6.29); ctx.fill();
  }
}

function drawIceShelf(ctx, g) {
  const grad = ctx.createLinearGradient(0, VIEW.iceY - 8, 0, VIEW.waterY + 26);
  grad.addColorStop(0, "#eaf7ff"); grad.addColorStop(0.45, "#bfe4f7"); grad.addColorStop(1, "#6fb6d9");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.iceY + 6);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, VIEW.iceY + Math.sin(x * 0.01) * 3 - seeded(x) * 3);
  ctx.lineTo(W, VIEW.waterY + 22);
  for (let x = W; x >= 0; x -= 64) ctx.lineTo(x, VIEW.waterY + 16 + seeded(x + 3) * 12);
  ctx.closePath(); ctx.fill();

  // cracks radiating in the ice
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 18; i++) {
    let x = seeded(i + 610) * W, y = VIEW.iceY + 8 + seeded(i + 640) * 26;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (seeded(i * 9 + s) - 0.5) * 90; y += (seeded(i * 7 + s) - 0.3) * 12; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // aurora sheen on the snow
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const sheen = ctx.createLinearGradient(0, VIEW.iceY, W, VIEW.waterY + 20);
  sheen.addColorStop(0, `rgba(64,255,176,${0.10 * auroraLevel(g)})`);
  sheen.addColorStop(0.6, `rgba(120,160,255,${0.08 * auroraLevel(g)})`);
  sheen.addColorStop(1, "rgba(196,120,255,.05)");
  ctx.fillStyle = sheen; ctx.fillRect(0, VIEW.iceY - 4, W, 46);
  ctx.restore();

  // the three drilled holes
  for (const [i, spot] of SPOTS.entries()) {
    const active = i === g.spot;
    const glow = ctx.createRadialGradient(spot.x, VIEW.iceY + 12, 4, spot.x, VIEW.iceY + 12, 74);
    glow.addColorStop(0, active ? "rgba(140,255,230,.55)" : "rgba(120,200,240,.22)");
    glow.addColorStop(1, "rgba(120,200,240,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(spot.x, VIEW.iceY + 12, 74, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#062f4a";
    ctx.beginPath(); ctx.ellipse(spot.x, VIEW.iceY + 13, 34, 10, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = active ? spot.tint : "rgba(220,245,255,.65)"; ctx.lineWidth = active ? 3 : 1.6;
    ctx.beginPath(); ctx.ellipse(spot.x, VIEW.iceY + 13, 34, 10, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = "rgba(190,240,255,.8)";
    ctx.beginPath(); ctx.ellipse(spot.x - 8, VIEW.iceY + 10, 13, 3.4, -0.15, 0, 6.29); ctx.fill();
    // marker flag
    ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(spot.x + 44, VIEW.iceY + 12); ctx.lineTo(spot.x + 44, VIEW.iceY - 26); ctx.stroke();
    ctx.fillStyle = spot.tint;
    ctx.beginPath(); ctx.moveTo(spot.x + 44, VIEW.iceY - 26);
    ctx.lineTo(spot.x + 66 + Math.sin(g.t * 5 + i) * 2, VIEW.iceY - 20);
    ctx.lineTo(spot.x + 44, VIEW.iceY - 13); ctx.closePath(); ctx.fill();
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(190,250,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, VIEW.iceY + 13, r.r, r.r * 0.3, 0, 0, 6.29); ctx.stroke();
  }
}

function drawCamp(ctx, g) {
  // tent with warm window, left
  ctx.save(); ctx.translate(96, VIEW.iceY + 8);
  ctx.fillStyle = "#0c3550";
  ctx.beginPath(); ctx.moveTo(-72, 0); ctx.lineTo(0, -78); ctx.lineTo(72, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#12506e";
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(72, 0); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(0, -42); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(230,250,255,.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-72, 0); ctx.lineTo(0, -78); ctx.lineTo(72, 0); ctx.stroke();
  ctx.restore();
  // sled + crates + lantern, right
  ctx.save(); ctx.translate(1164, VIEW.iceY + 12);
  ctx.strokeStyle = "#7a4a28"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-58, 4); ctx.quadraticCurveTo(58, 10, 74, -8); ctx.stroke();
  ctx.fillStyle = "#9a6535"; ctx.fillRect(-52, -16, 104, 12);
  ctx.fillStyle = "#b57a42"; ctx.fillRect(-46, -44, 40, 28); ctx.fillRect(-2, -38, 34, 22);
  ctx.strokeStyle = "rgba(70,40,18,.7)"; ctx.lineWidth = 2;
  ctx.strokeRect(-46, -44, 40, 28); ctx.strokeRect(-2, -38, 34, 22);
  ctx.restore();
  // string lights sagging from the tent toward the first hole
  ctx.strokeStyle = "rgba(20,40,60,.8)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(150, VIEW.iceY - 58);
  ctx.quadraticCurveTo(238, VIEW.iceY - 18, 322, VIEW.iceY - 44); ctx.stroke();
  const bulbColors = ["#ffd94a", "#5dffb0", "#ff9ad8", "#7fe7ff", "#ffb04a"];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, bx = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 238 + u * u * 322;
    const by = (1 - u) * (1 - u) * (VIEW.iceY - 58) + 2 * (1 - u) * u * (VIEW.iceY - 18)
      + u * u * (VIEW.iceY - 44);
    const glow = ctx.createRadialGradient(bx, by + 5, 1, bx, by + 5, 15);
    glow.addColorStop(0, bulbColors[i % 5]); glow.addColorStop(1, "rgba(255,220,140,0)");
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(bx, by + 5, 15, 0, 6.29); ctx.fill(); ctx.restore();
    ctx.fillStyle = bulbColors[i % 5];
    ctx.beginPath(); ctx.arc(bx, by + 5, 3, 0, 6.29); ctx.fill();
  }
  drawLantern(ctx, 178, VIEW.iceY - 6, g);
  drawLantern(ctx, spotOf(g).x - 74, VIEW.iceY - 2, g);
}

function drawLantern(ctx, x, y, g) {
  const flicker = 0.85 + 0.15 * Math.sin(g.t * 11 + x);
  const glow = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 64 * flicker);
  glow.addColorStop(0, "rgba(255,205,110,.55)"); glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 12, 64 * flicker, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#22384a"; rr(ctx, x - 8, y - 26, 16, 24, 3); ctx.fill();
  ctx.fillStyle = "#ffd98a"; rr(ctx, x - 5, y - 22, 10, 15, 2); ctx.fill();
  ctx.strokeStyle = "#22384a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y - 28, 6, Math.PI, 0); ctx.stroke();
}

export function drawFishShape(ctx, sp, x, y, scale, dir, t, opts = {}) {
  const len = 64 * sp.size * scale, hgt = len * (sp.long ? 0.24 : 0.42);
  const wig = Math.sin(t * (opts.struggle ? 13 : 6) + (opts.phase || 0)) * (opts.struggle ? 0.16 : 0.08);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(wig * 0.5);

  if (opts.glow !== false) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.95);
    glow.addColorStop(0, hexA(sp.glow, 0.5)); glow.addColorStop(1, hexA(sp.glow, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, len * 0.95, 0, 6.29); ctx.fill();
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * (0.85 + wig), -len * 0.78, -hgt * 0.95);
  ctx.quadraticCurveTo(-len * 0.62, 0, -len * 0.78, hgt * 0.95);
  ctx.quadraticCurveTo(-len * 0.72, hgt * (0.85 - wig), -len * 0.42, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.05, -hgt * 1.05, len * 0.24, -hgt * 0.4);
  ctx.quadraticCurveTo(len * 0.05, -hgt * 0.28, -len * 0.12, -hgt * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.08, hgt * 0.3);
  ctx.quadraticCurveTo(len * 0.0, hgt * 0.95, -len * 0.2, hgt * 0.78);
  ctx.quadraticCurveTo(-len * 0.05, hgt * 0.4, len * 0.08, hgt * 0.3);
  ctx.fill();
  // body
  const bodyGrad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  bodyGrad.addColorStop(0, sp.body); bodyGrad.addColorStop(0.55, sp.body);
  bodyGrad.addColorStop(1, hexA(sp.glow, 0.85));
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, hgt * 0.1, len * 0.3, hgt * 0.34);
  ctx.quadraticCurveTo(-len * 0.1, hgt * 0.62, -len * 0.48, 0);
  ctx.fill();
  // pattern, clipped to the body
  ctx.save(); ctx.clip();
  if (sp.pattern === "stripes") {
    ctx.fillStyle = hexA(sp.fin, 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(-len * 0.3 + i * len * 0.19, 0); ctx.rotate(0.35);
      ctx.fillRect(-len * 0.035, -hgt, len * 0.07, hgt * 2); ctx.restore();
    }
  } else if (sp.pattern === "spots") {
    ctx.fillStyle = sp.glow;
    for (let i = 0; i < 9; i++) {
      const px = -len * 0.36 + seeded(i * 3 + sp.name.length) * len * 0.72;
      const py = (seeded(i * 7 + sp.name.length) - 0.5) * hgt * 0.8;
      ctx.beginPath(); ctx.arc(px, py, 2 + seeded(i) * 3.4 * scale, 0, 6.29); ctx.fill();
    }
  } else if (sp.pattern === "band") {
    ctx.strokeStyle = sp.glow; ctx.lineWidth = Math.max(2, hgt * 0.13);
    ctx.beginPath();
    ctx.moveTo(-len * 0.44, 0);
    ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.3, len * 0.44, -hgt * 0.05);
    ctx.stroke();
  }
  ctx.restore();
  // gill + eye + mouth
  ctx.strokeStyle = hexA(sp.fin, 0.8); ctx.lineWidth = Math.max(1.6, hgt * 0.06);
  ctx.beginPath(); ctx.arc(len * 0.22, 0, hgt * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = "#0a1626";
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.13, Math.max(2.2, hgt * 0.09), 0, 6.29); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.17, Math.max(0.9, hgt * 0.035), 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(10,22,38,.75)"; ctx.lineWidth = Math.max(1.4, hgt * 0.05);
  ctx.beginPath(); ctx.arc(len * 0.5, hgt * 0.06, hgt * 0.13, 0.4, 2.2); ctx.stroke();
  if (sp.lure) { // the angler's own lantern stalk
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -hgt * 0.4);
    ctx.quadraticCurveTo(len * 0.55, -hgt * 1.15, len * 0.72, -hgt * 0.8); ctx.stroke();
    const lg = ctx.createRadialGradient(len * 0.72, -hgt * 0.8, 1, len * 0.72, -hgt * 0.8, 26);
    lg.addColorStop(0, "rgba(160,255,240,.95)"); lg.addColorStop(1, "rgba(160,255,240,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(len * 0.72, -hgt * 0.8, 26, 0, 6.29); ctx.fill();
  }
  if (sp.comet) { // sparkling comet trail
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = hexA(sp.glow, 0.75 - i * 0.1);
      ctx.beginPath();
      ctx.arc(-len * (0.55 + i * 0.16), Math.sin(t * 8 - i) * 5, 4.5 - i * 0.5, 0, 6.29);
      ctx.fill();
    }
  }
  ctx.restore();
}

function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
export { hexA };

// Something very large cruises the deep background, mostly silhouette:
// two glowing eyes and a slow tail, a promise of the legendary tier.
function drawDeepSilhouette(ctx, g) {
  const x = 1010 + Math.sin(g.t * 0.11) * 46, y = 566 + Math.sin(g.t * 0.23) * 12;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#03182c";
  ctx.beginPath();
  ctx.moveTo(-190, 0);
  ctx.quadraticCurveTo(-60, -44, 90, -26);
  ctx.quadraticCurveTo(190, -12, 205, 2);
  ctx.quadraticCurveTo(190, 16, 90, 30);
  ctx.quadraticCurveTo(-60, 46, -190, 0);
  ctx.fill();
  const wag = Math.sin(g.t * 1.4) * 14;
  ctx.beginPath();
  ctx.moveTo(-178, 0); ctx.quadraticCurveTo(-248, -44 + wag, -262, -58 + wag);
  ctx.quadraticCurveTo(-232, 0, -262, 58 + wag);
  ctx.quadraticCurveTo(-248, 44 + wag, -178, 0); ctx.fill();
  ctx.fillStyle = "rgba(140,255,220,.9)";
  ctx.beginPath(); ctx.arc(168, -8, 3.4, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawSchool(ctx, g) {
  for (const f of g.school) {
    ctx.save(); ctx.globalAlpha = 0.68;
    drawFishShape(ctx, f.sp, f.x, f.y + Math.sin(g.t * 1.4 + f.phase) * 8,
      f.scale, f.dir, g.t, { phase: f.phase });
    ctx.restore();
  }
}

function drawHookedOrCuriousFish(ctx, g) {
  const f = g.fish;
  const struggling = g.phase === "reeling";
  drawFishShape(ctx, f.sp, f.x, f.y, 1.15, f.dir, g.t, { phase: f.phase, struggle: struggling });
  if (g.phase === "bite") {
    // the take: ring burst + exclamation over the hole
    const holeX = spotOf(g).x;
    ctx.strokeStyle = "rgba(255,217,74,.9)"; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const r = 18 + ((g.t * 90 + i * 22) % 52);
      ctx.globalAlpha = 1 - r / 74;
      ctx.beginPath(); ctx.ellipse(holeX, VIEW.iceY + 13, r, r * 0.32, 0, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.font = "900 54px Trebuchet MS"; ctx.textAlign = "center";
    ctx.lineWidth = 8; ctx.strokeStyle = "#7a2e00";
    const bob = Math.sin(g.t * 18) * 4;
    ctx.strokeText("!", holeX + 58, VIEW.iceY - 52 + bob);
    ctx.fillStyle = "#ffd94a"; ctx.fillText("!", holeX + 58, VIEW.iceY - 52 + bob);
  }
  if (g.phase === "nibble") {
    ctx.font = "700 22px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(210,245,255,.95)";
    ctx.fillText("· nibble ·", spotOf(g).x + 74, VIEW.iceY - 44 + Math.sin(g.t * 10) * 3);
  }
}

function rodTip(g) {
  const spot = spotOf(g);
  const bend = g.phase === "reeling" ? g.tension / 112 : g.phase === "bite" ? 0.45 : 0.08;
  return { x: spot.x - 6 + bend * 26, y: VIEW.iceY - 96 + bend * 34, bend };
}

function drawLineAndLure(ctx, g) {
  const spot = spotOf(g), tip = rodTip(g);
  const active = ["sinking", "waiting", "nibble", "bite", "reeling"].includes(g.phase);
  if (!active) return;
  const lure = lurePos(g);
  const target = g.phase === "reeling" && g.fish
    ? { x: g.fish.x + g.fish.dir * 34 * g.fish.sp.size, y: g.fish.y - 4 }
    : lure;
  const tensionColor = g.phase === "reeling"
    ? (g.tension > 92 ? "#ff5a4a" : g.tension > 70 ? "#ffb04a" : "#dff6ff") : "rgba(225,248,255,.92)";
  ctx.strokeStyle = tensionColor;
  ctx.lineWidth = g.phase === "reeling" ? 2.4 : 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = g.phase === "reeling" ? 2 : 26;
  ctx.quadraticCurveTo(spot.x + sag * 0.4, (tip.y + target.y) / 2, target.x, target.y);
  ctx.stroke();
  if (g.phase !== "reeling") {
    // glowing bait lure
    const bait = BAITS[g.bait];
    const glow = ctx.createRadialGradient(lure.x, lure.y, 1, lure.x, lure.y, 34);
    glow.addColorStop(0, hexA(bait.color, 0.85)); glow.addColorStop(1, hexA(bait.color, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lure.x, lure.y, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.ellipse(lure.x, lure.y, 7, 4.6, 0.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#e8f6ff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lure.x + 6, lure.y + 6, 5, -0.4, 2.6); ctx.stroke();
    // depth tag beside the lure
    ctx.font = "700 13px Trebuchet MS"; ctx.textAlign = "left";
    ctx.fillStyle = "rgba(4,24,42,.72)"; rr(ctx, lure.x + 16, lure.y - 12, 58, 22, 6); ctx.fill();
    ctx.fillStyle = "#c8f2ff"; ctx.fillText(`${g.lureDepth.toFixed(0)} m`, lure.x + 24, lure.y + 4);
    if (g.sonarT > 0) {
      // Echo Sonar: expanding rings off the lure + the rarity/depth read
      for (let i = 0; i < 3; i++) {
        const r = 26 + ((2.6 - g.sonarT) * 130 + i * 52) % 156;
        ctx.strokeStyle = "rgba(94,234,212,.85)"; ctx.lineWidth = 2.4;
        ctx.globalAlpha = Math.max(0, 0.9 - r / 180) * Math.min(1, g.sonarT);
        ctx.beginPath(); ctx.ellipse(lure.x, lure.y, r, r * 0.62, 0, 0, 6.29); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (g.sonarHint) {
        ctx.font = "800 14px Trebuchet MS"; ctx.textAlign = "left";
        const label = `SONAR \u25b8 ${g.sonarHint}`;
        const w = ctx.measureText(label).width + 22;
        ctx.fillStyle = "rgba(4,36,44,.88)"; rr(ctx, lure.x - w - 18, lure.y + 22, w, 26, 7); ctx.fill();
        ctx.strokeStyle = "rgba(94,234,212,.8)"; ctx.lineWidth = 1.4; rr(ctx, lure.x - w - 18, lure.y + 22, w, 26, 7); ctx.stroke();
        ctx.fillStyle = "#a7f3ea"; ctx.fillText(label, lure.x - w - 7, lure.y + 40);
      }
    }
  }
}

function drawAngler(ctx, g) {
  const spot = spotOf(g);
  const x = spot.x - 64, baseY = VIEW.iceY + 14;
  const tip = rodTip(g);
  const lean = g.phase === "reeling" ? -0.14 - g.tension / 900 : g.phase === "charging" ? -0.06 : 0;
  ctx.save(); ctx.translate(x, baseY); ctx.rotate(lean);
  // shadow + stool
  ctx.fillStyle = "rgba(10,50,80,.35)";
  ctx.beginPath(); ctx.ellipse(6, 4, 46, 9, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#8a5a34"; ctx.fillRect(-16, -26, 34, 7);
  ctx.fillRect(-13, -19, 5, 19); ctx.fillRect(10, -19, 5, 19);
  // boots + legs
  ctx.strokeStyle = "#274b63"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-2, -46); ctx.lineTo(14, -30); ctx.lineTo(16, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(-18, -28); ctx.lineTo(-16, -6); ctx.stroke();
  ctx.fillStyle = "#16283a";
  rr(ctx, 8, -11, 22, 9, 4); ctx.fill(); rr(ctx, -24, -11, 22, 9, 4); ctx.fill();
  // parka body (mustard, fur trim)
  const parka = ctx.createLinearGradient(0, -112, 0, -40);
  parka.addColorStop(0, "#f2a93b"); parka.addColorStop(1, "#d97f22");
  ctx.fillStyle = parka;
  ctx.beginPath();
  ctx.moveTo(-24, -42); ctx.quadraticCurveTo(-30, -92, -12, -108);
  ctx.quadraticCurveTo(8, -118, 22, -104); ctx.quadraticCurveTo(32, -76, 26, -42);
  ctx.quadraticCurveTo(0, -34, -24, -42); ctx.fill();
  ctx.fillStyle = "#fff3e0"; ctx.fillRect(-24, -48, 50, 8); // fur hem
  ctx.strokeStyle = "rgba(120,60,10,.55)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(4, -106); ctx.lineTo(6, -48); ctx.stroke();
  // scarf
  ctx.fillStyle = "#d84a5e";
  rr(ctx, -12, -116, 34, 12, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -106); ctx.lineTo(-22, -78 + Math.sin(g.t * 3) * 3);
  ctx.lineTo(-8, -74); ctx.lineTo(0, -104); ctx.closePath(); ctx.fill();
  // head + fur hood + beanie
  ctx.fillStyle = "#f4c49a"; ctx.beginPath(); ctx.arc(6, -126, 15, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#fff3e0"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(4, -128, 18, Math.PI * 0.75, Math.PI * 2.05); ctx.stroke();
  ctx.fillStyle = "#2e7a8a";
  ctx.beginPath(); ctx.arc(6, -134, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(-9, -138, 30, 7);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(6, -152, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#22384a"; ctx.beginPath(); ctx.arc(14, -126, 2.2, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(160,80,50,.8)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(15, -119, 4.5, 0.2, 1.7); ctx.stroke();
  // arms to the rod grip
  const gripX = 58, gripY = -72;
  ctx.strokeStyle = "#e89a30"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(14, -98); ctx.quadraticCurveTo(38, -88, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -88); ctx.quadraticCurveTo(34, -72, gripX - 12, gripY + 8); ctx.stroke();
  ctx.fillStyle = "#d84a5e";
  ctx.beginPath(); ctx.arc(gripX, gripY, 7.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 12, gripY + 8, 7, 0, 6.29); ctx.fill();
  ctx.restore();

  // rod: grip at hands, bending to the tip over the hole
  const gx = x + 58, gy = baseY - 72;
  ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(gx - 16, gy + 10); ctx.lineTo(gx + 4, gy - 3); ctx.stroke();
  ctx.strokeStyle = "#c8d8e4"; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo(gx + (tip.x - gx) * 0.55, gy - 46 - tip.bend * 18, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = "#ffd94a"; ctx.beginPath(); ctx.arc(tip.x, tip.y, 3.4, 0, 6.29); ctx.fill();
  // reel
  ctx.fillStyle = "#22384a"; ctx.beginPath(); ctx.arc(gx + 2, gy + 9, 8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#9ad8ff"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(gx + 2, gy + 9, 5, g.t * (g.phase === "reeling" ? 9 : 0), g.t * (g.phase === "reeling" ? 9 : 0) + 4); ctx.stroke();
}

function drawSnow(ctx, g) {
  ctx.fillStyle = "rgba(240,250,255,.85)";
  for (let i = 0; i < 110; i++) {
    const speed = 16 + seeded(i + 20) * 30;
    const x = (seeded(i) * W + g.t * (10 + seeded(i + 5) * 18) + Math.sin(g.t + i) * 14 + W) % W;
    const y = (seeded(i + 60) * 300 + g.t * speed) % 300;
    ctx.globalAlpha = 0.25 + seeded(i + 9) * 0.6;
    ctx.beginPath(); ctx.arc(x, y, 1 + seeded(i + 3) * 2, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(2,10,22,.42)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
