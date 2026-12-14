// Aurora Ice — entry point: canvas loop, keyboard + mouse input, panel clicks.
// Cast with a held Space, read the nibbles, strike the bite, then hold and
// release through the tension reel. B opens the shop & catch log.

import { newGame, update, pressAction, releaseAction, moveSpot, setSpot, setBait,
  jigLure, nudgeDepth, sellAll, buyBait, buyUpgrade, nextDay, pingSonar, releaseCatch } from "./world.js";
import { drawScene } from "./render.js";
import { drawUI, SPOT_CARD, BAIT_CARD, SHOP_BTN, panelButtons } from "./ui.js";
import { applyShot } from "./shots.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
const shot = params.get("shot");

const game = newGame(seed);
if (shot) applyShot(game, shot);

const input = { held: false };
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(game, dt, input);
  drawScene(ctx, game);
  drawUI(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function actionDown() {
  sfx.unlock();
  if (game.phase === "summary") return;
  if (!input.held) { input.held = true; pressAction(game); }
}
function actionUp() {
  input.held = false;
  releaseAction(game);
}

function togglePanel() {
  game.panel = game.panel ? null : "shop";
  if (game.panel) sfx.unlock();
}

window.addEventListener("keydown", (e) => {
  if (e.repeat) { if (e.code === "Space") e.preventDefault(); return; }
  sfx.unlock();
  switch (e.code) {
    case "Space": e.preventDefault(); actionDown(); break;
    case "KeyA": case "ArrowLeft": moveSpot(game, -1); break;
    case "KeyD": case "ArrowRight": moveSpot(game, 1); break;
    case "Digit1": setBait(game, 0); break;
    case "Digit2": setBait(game, 1); break;
    case "Digit3": setBait(game, 2); break;
    case "KeyW": case "ArrowUp": e.preventDefault(); nudgeDepth(game, -2); jigLure(game); break;
    case "KeyS": case "ArrowDown": e.preventDefault(); nudgeDepth(game, 2); jigLure(game); break;
    case "KeyB": case "KeyL": togglePanel(); break;
    case "KeyF": pingSonar(game); break;
    case "KeyR": releaseCatch(game); break;
    case "KeyP": game.paused = !game.paused; break;
    case "KeyM":
      setMuted(!isMuted());
      game.toast = isMuted() ? "Sound off" : "Sound on"; game.toastT = 1.6;
      break;
    case "Enter":
      if (game.phase === "summary") nextDay(game);
      else actionDown();
      break;
    case "Escape": game.panel = null; break;
    default: break;
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space" || e.code === "Enter") actionUp();
});

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener("pointerdown", (e) => {
  sfx.unlock();
  const p = canvasPos(e);
  if (game.panel) {
    const btn = panelButtons(game).find((b) => inside(p, b));
    if (btn) {
      if (btn.id === "close") game.panel = null;
      else if (btn.id === "sell") sellAll(game);
      else if (btn.id.startsWith("bait:")) buyBait(game, Number(btn.id.slice(5)));
      else if (btn.id.startsWith("upgrade:")) buyUpgrade(game, btn.id.slice(8));
    }
    return;
  }
  if (game.phase === "summary") { nextDay(game); return; }
  for (let i = 0; i < 3; i++) if (inside(p, SPOT_CARD(i))) { setSpot(game, i); return; }
  for (let i = 0; i < 3; i++) if (inside(p, BAIT_CARD(i))) { setBait(game, i); return; }
  if (inside(p, SHOP_BTN)) { togglePanel(); return; }
  // clicking a hole walks to it; anywhere else is the cast/strike/reel button
  const holes = [350, 640, 930];
  const near = holes.findIndex((hx) => Math.abs(p.x - hx) < 70 && p.y > 170 && p.y < 300);
  if (near >= 0 && game.phase === "idle" && near !== game.spot) { setSpot(game, near); return; }
  canvas.setPointerCapture(e.pointerId);
  actionDown();
});
canvas.addEventListener("pointerup", () => actionUp());
canvas.addEventListener("pointercancel", () => actionUp());
