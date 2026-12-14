# Aurora Crown — sonar-ping 16 glowfish, chase the mythic crown, tension-reel on a frozen lake

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/rapid-marten-65/aurora-ice-glowfish/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/rapid-marten-65/aurora-ice-glowfish/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

> An original open-source browser game about ice fishing under a living aurora. Vanilla JavaScript + Canvas, zero dependencies, no build step.

An original ice-fishing game under a living aurora, hunted for one mythic fish: the Aurora Crown. Drill into three holes — Shallow Shelf, Kelp Trench, Aurora Deep — pick a glowing bait, set your cast depth, read the nibbles (strike too soon and the fish spooks), then hold and release through a tension reel where surges are telegraphed and the red zone snaps your line. An **Echo Sonar** ping (F, 12-second cooldown) reads through the ice — before a cast it echoes which depth band glows Rare+ at your hole, and while you wait it names the rarity circling your lure, so depth and bait are a read, not a guess. Landing a fish is its own decision: keep it for coins, or **release it for Crown** (R) and feed the aurora — Rare+ releases charge Crown Watch far faster than keeping.

Sixteen original glowfish species fill the journal, from Lantern Minnow to the mythic Aurora Crown. Three rotating **night orders** a night (land Rare+ glowfish, hold 150 coins of fish in the box, chain perfect strikes) pay out the moment the completing catch lands. The sky itself turns every 50 seconds — Aurora Storm surges rare glow, Glass Calm quickens bites, a Blizzard Veil hushes the lake — so when you cast matters as much as where. Perfect strikes and rare catches charge the **Crown Watch** meter; at 100% a 20-second **Crown Surge** more than doubles rare+ odds, mythic included — time your deepest cast to the surge. Sell the night's catch in the ice shop and upgrade rod, line, lantern and sled across nights toward a 900-coin goal. Keyboard and mouse, synthesized sound, no network.

## Screenshots

![Cover](screenshots/1-cover.jpg)
![A bite on the line](screenshots/2-bite.jpg)
![Tension reeling](screenshots/3-reel.jpg)
![Ice shop and journal](screenshots/4-shop.jpg)

## Features

- 16 original glowfish species with a catch journal
- Echo Sonar depth/rarity reading
- Tension-based reeling with telegraphed surges
- Three rotating night orders
- Living sky events (Aurora Storm / Glass Calm / Blizzard Veil)
- Crown Watch meter and Crown Surge
- Ice shop with rod/line/lantern/sled upgrades across nights
- Synthesized WebAudio sound, keyboard + mouse, fully offline after load

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Controls: A/D choose hole · 1/2/3 bait · F Echo Sonar ping · hold/release SPACE (or mouse) to cast, tap to strike, hold/release to reel · W/S jig and work depth · R release a catch for Crown · B shop & log · P pause · M mute.

## Project structure

- `game/` — the playable static game; serve this folder and it runs as-is.
- `game/src/` — the game code, split by responsibility: `world.js` (game world and fish), `render.js` (Canvas rendering), `hud.js` (UI and shop), `engine.js` (core game loop), `input.js` (keyboard and mouse), `audio.js` (synthesized sound), `main.js` (entry point).
- `screenshots/` — in-game screenshots.
- `main.ts` — local preview server entry point.

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for how to run the game locally and what to include in a change.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
