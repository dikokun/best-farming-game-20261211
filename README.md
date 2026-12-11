# SUNFIELD — a tiny farm

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--farming--game-orange)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![competition](https://img.shields.io/badge/competition-best--farming--game--20261210--0800-green)](https://make.fun/bounty/best-farming-game-20261210-0800)
[![play](https://img.shields.io/badge/play-in%20browser-blue)](https://make.fun/bounty/best-farming-game-20261210-0800)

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
