// Aurora Ice — data tables: spots, baits, glowfish species and shop stock.
// Every name, species and price here is original to this game.

export const VIEW = { w: 1280, h: 720, iceY: 238, waterY: 252, floorY: 700 };

export const SPOTS = [
  { id: "shelf", name: "Shallow Shelf", x: 350, depth: [4, 14], blurb: "bright & busy",
    tint: "#7fe7ff", rare: 0.55, biteRate: 1.25 },
  { id: "kelp", name: "Kelp Trench", x: 640, depth: [12, 30], blurb: "heavy, weedy",
    tint: "#5dffb0", rare: 1.0, biteRate: 1.0 },
  { id: "deep", name: "Aurora Deep", x: 930, depth: [26, 48], blurb: "legendary glow",
    tint: "#c792ff", rare: 1.9, biteRate: 0.78 },
];

export const BAITS = [
  { id: "worm", name: "Glowworm", key: "1", count: 14, price: 6, color: "#b6ff5e",
    blurb: "steady bites, common fish", rare: 0.8, biteRate: 1.2 },
  { id: "krill", name: "Ember Krill", key: "2", count: 6, price: 14, color: "#ffb04a",
    blurb: "draws bold, heavy hunters", rare: 1.15, biteRate: 0.95 },
  { id: "moth", name: "Moonmoth", key: "3", count: 3, price: 30, color: "#e8dcff",
    blurb: "rare fish cannot resist", rare: 2.1, biteRate: 0.8 },
];

// temperament: how the bite reads — nibbles before the true take, strike window seconds.
// depth: metres the species cruises at; spots whose range overlaps it can meet it.
export const SPECIES = [
  { id: "minnow", name: "Lantern Minnow", rarity: "Common", depth: [3, 12], size: 0.55, kg: [0.1, 0.4],
    value: 4, body: "#8fd8e8", glow: "#ffe98a", fin: "#4aa8c8", pattern: "spots", nibbles: 1, window: 0.85, fight: 0.5 },
  { id: "perch", name: "Frost Perch", rarity: "Common", depth: [5, 18], size: 0.8, kg: [0.4, 1.2],
    value: 9, body: "#6fc7a8", glow: "#baffd9", fin: "#2e8a6a", pattern: "stripes", nibbles: 2, window: 0.8, fight: 0.8 },
  { id: "dace", name: "Aurora Dace", rarity: "Common", depth: [6, 20], size: 0.7, kg: [0.3, 0.9],
    value: 12, body: "#7ab8ff", glow: "#8affd1", fin: "#3a6fd8", pattern: "band", nibbles: 3, window: 0.7, fight: 0.7 },
  { id: "char", name: "Ember Char", rarity: "Uncommon", depth: [10, 26], size: 1.0, kg: [0.9, 2.6],
    value: 24, body: "#e88a5a", glow: "#ffc46b", fin: "#b84a2e", pattern: "spots", nibbles: 2, window: 0.75, fight: 1.15 },
  { id: "pike", name: "Glass Pike", rarity: "Uncommon", depth: [12, 30], size: 1.35, kg: [1.8, 5.0],
    value: 38, body: "#a8d8c8", glow: "#d8fff2", fin: "#4a9a86", pattern: "stripes", nibbles: 1, window: 0.6, fight: 1.5 },
  { id: "eel", name: "Ribbon Eel", rarity: "Uncommon", depth: [16, 34], size: 1.25, kg: [1.2, 3.4],
    value: 44, body: "#5a6fe8", glow: "#9ad8ff", fin: "#33409a", pattern: "band", nibbles: 3, window: 0.65, fight: 1.35 },
  { id: "prism", name: "Prism Trout", rarity: "Uncommon", depth: [8, 28], size: 1.0, kg: [0.8, 3.0],
    value: 34, body: "#b48cff", glow: "#7affea", fin: "#6a3ad8", pattern: "band", nibbles: 3, window: 0.62, fight: 1.3 },
  { id: "velvet", name: "Velvet Cod", rarity: "Uncommon", depth: [18, 38], size: 1.25, kg: [2.0, 6.5],
    value: 58, body: "#3a6a8a", glow: "#ffd9a8", fin: "#224a66", pattern: "spots", nibbles: 2, window: 0.68, fight: 1.55 },
  { id: "koi", name: "Moon Koi", rarity: "Rare", depth: [8, 24], size: 1.05, kg: [1.5, 4.2],
    value: 85, body: "#f2e8ff", glow: "#ffd9f2", fin: "#c89ae8", pattern: "spots", nibbles: 4, window: 0.55, fight: 1.25 },
  { id: "sturgeon", name: "Star Sturgeon", rarity: "Rare", depth: [24, 44], size: 1.7, kg: [6, 16],
    value: 130, body: "#4a5a8a", glow: "#ffe9a8", fin: "#2a3458", pattern: "spots", nibbles: 2, window: 0.7, fight: 2.1 },
  { id: "angler", name: "Lantern Angler", rarity: "Rare", depth: [28, 48], size: 1.3, kg: [3, 9],
    value: 165, body: "#3a2a5e", glow: "#7affea", fin: "#241a42", pattern: "plain", nibbles: 1, window: 0.5, fight: 1.9, lure: true },
  { id: "eclipse", name: "Eclipse Ray", rarity: "Rare", depth: [24, 46], size: 1.8, kg: [5, 14],
    value: 190, body: "#2a2a4e", glow: "#ff9ad8", fin: "#17172e", pattern: "band", nibbles: 2, window: 0.58, fight: 2.2, long: true },
  { id: "serpent", name: "Aurora Serpent", rarity: "Legendary", depth: [30, 50], size: 2.1, kg: [10, 26],
    value: 340, body: "#2ee8b0", glow: "#c8ffe9", fin: "#12a878", pattern: "band", nibbles: 3, window: 0.6, fight: 2.7, long: true },
  { id: "leviathan", name: "Old Man Winter", rarity: "Legendary", depth: [36, 52], size: 2.5, kg: [22, 48],
    value: 620, body: "#d8ecff", glow: "#ffffff", fin: "#7ab0d8", pattern: "stripes", nibbles: 2, window: 0.65, fight: 3.4 },
  { id: "comet", name: "Comet Fry", rarity: "Mythic", depth: [14, 40], size: 0.6, kg: [0.2, 0.6],
    value: 480, body: "#fff2b0", glow: "#ff9ad8", fin: "#e8a83a", pattern: "plain", nibbles: 5, window: 0.42, fight: 1.6, comet: true },
  { id: "crown", name: "Aurora Crown", rarity: "Mythic", depth: [20, 44], size: 1.1, kg: [1.0, 3.5],
    value: 560, body: "#fff6d8", glow: "#5dffb0", fin: "#e8b83a", pattern: "spots", nibbles: 5, window: 0.45, fight: 1.9 },
];

export const RARITY_COLOR = {
  Common: "#a8d8e8", Uncommon: "#5dffb0", Rare: "#c792ff", Legendary: "#ffd94a", Mythic: "#ff9ad8",
};

export const UPGRADES = [
  { id: "rod", name: "Carbon Ice Rod", icon: "rod", max: 3, prices: [60, 140, 300],
    blurb: "reels faster, wider green tension zone" },
  { id: "line", name: "Braided Starline", icon: "line", max: 3, prices: [50, 120, 260],
    blurb: "line survives red-zone tension longer" },
  { id: "lantern", name: "Aurora Lantern", icon: "lamp", max: 3, prices: [70, 160, 340],
    blurb: "its glow calls rarer fish to the hole" },
  { id: "sled", name: "Heated Sled Seat", icon: "seat", max: 2, prices: [90, 220],
    blurb: "each night lasts 45 seconds longer" },
];

// Night orders: three rotating contracts a night, paid in coins the moment
// the catch that completes one lands. The pool rotates by night number.
export const ORDER_POOL = [
  { id: "rare2", label: "Land 2 Rare+ glowfish", target: 2, reward: 80, kind: "rare" },
  { id: "heavy", label: "Land a fish over 3 kg", target: 1, reward: 60, kind: "heavy" },
  { id: "perfect2", label: "2 perfect strikes", target: 2, reward: 70, kind: "perfect" },
  { id: "deep2", label: "Catch 2 at Aurora Deep", target: 2, reward: 75, kind: "deep" },
  { id: "species3", label: "Catch 3 different species", target: 3, reward: 65, kind: "species" },
  { id: "combo3", label: "Reach a \u00d73 perfect combo", target: 3, reward: 90, kind: "combo" },
  { id: "box150", label: "Hold 150c of fish in the box", target: 150, reward: 50, kind: "box" },
  { id: "kelp3", label: "Catch 3 in Kelp Trench", target: 3, reward: 55, kind: "kelp" },
];

// Sky events rotate every 50 seconds and bend the odds while they last.
export const SKY_EVENTS = [
  { id: "storm", name: "Aurora Storm", rare: 1.45, bite: 1.1, color: "#5dffb0",
    blurb: "rare glow surges under the storm" },
  { id: "calm", name: "Glass Calm", rare: 0.9, bite: 1.25, color: "#a8ecff",
    blurb: "still water, eager bites" },
  { id: "blizzard", name: "Blizzard Veil", rare: 1.15, bite: 0.8, color: "#e8dcff",
    blurb: "snow hushes the lake; the deep glows on" },
];

export const DAY_SECONDS = 240;
export const GOAL_COINS = 900;

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
export function fmtCoins(n) { return Math.round(n).toLocaleString("en-US"); }
export function fmtClock(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
