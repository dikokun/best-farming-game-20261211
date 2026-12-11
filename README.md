# SUNFIELD — a tiny farm

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/dikokun/best-farming-game-20261211/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/dikokun/best-farming-game-20261211/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

A low-poly 3D farming game built with Babylon.js for the
[make.fun best farming game bounty](https://make.fun/bounty/best-farming-game-20261210-0800).

Till the soil, sow five crops that trade time against money (wheat, carrot,
tomato, sunflower, pumpkin), water the rows, and harvest at the right day.
Chickens lay eggs, the cow gives milk, and a goat can be bought for cheese.
Market orders pay a bonus for planning; coins buy seeds, a sprinkler, the
south field, a golden hoe, swift boots and livestock. Days roll into seasons,
rain waters the field, and energy ends the day before it drags.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- **WASD / arrows** walk, mouse drag orbits, wheel zooms, click a plot to work it
- **E / Space** till, sow, water, harvest, collect produce
- **1–5** choose seed, **B** supply shop, **M** sell the basket, **N** sleep

## Layout

- `game/` — static files, no build step, no network (Babylon.js vendored)
  - `game/src/main.js` — boot, camera, input, work loop, day clock, weather
  - `game/src/world.js` — island, tilled plots, barn, market stall, pond, fences
  - `game/src/crops.js` — crop catalogue and growth-stage meshes
  - `game/src/farmer.js` — the farmer and swinging tools
  - `game/src/animals.js` — chickens, cow, goat
  - `game/src/economy.js` — coins, inventory, orders, shop, seasons
  - `game/src/hud.js` — day counter, hotbar, orders, shop panel
  - `game/src/audio.js` — generated WebAudio sounds and melody
  - `game/src/shots.js` — staged screenshot scenes
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes dossier)
- `screenshots/` — four renders of the game itself

## Competition

Entered in **best-farming-game-20261210-0800** on make.fun:
https://make.fun/bounty/best-farming-game-20261210-0800

License: MIT (see LICENSE).
