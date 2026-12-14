# Contributing to Aurora Crown

Thanks for your interest in Aurora Crown! Bug reports, gameplay suggestions and pull requests are all welcome.

## Run the game locally

The game is a static site with zero dependencies and no build step:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

## Reporting bugs and suggesting ideas

Open an issue and describe what happened, what you expected, and the steps to reproduce it. Gameplay and balance suggestions are welcome too — explain the change you have in mind and why it would make the game better.

## Pull requests

- Describe what your change does and how you tested it (for example, which screens or mechanics you played through).
- Keep the project zero-dependency: no packages, no build tools, no network calls at runtime.
- Follow the existing code style and module layout under `game/src/` — put rendering in `render.js`, world and fish logic in `world.js`, UI in `hud.js`, and synthesized sound in `audio.js`.
- Keep changes focused; small, single-purpose pull requests are easier to review.
