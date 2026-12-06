[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/face2u2026/makefun-deep-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/face2u2026/makefun-deep-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# DEEP DRIFT — a star-chart survey game

Chart the Vesper Reach. Fly the survey ship Drift between nine strange worlds, scan what sleeps there, and fill the ship's log — before the fuel gauge reads empty.

## How to play

- The star chart shows nine sites: worlds, a station, an asteroid drift and one dark star. Click a site to fly there — the label shows the fuel the jump will burn.
- At each new site, survey it (4 fuel) to log a discovery and earn data and credits. Six discoveries complete the survey.
- Fuel is life. Port Anvil, where you start, sells fuel: 10 credits for 25. Some worlds give fuel back.
- The top bar always shows your fuel, data, credits and discoveries; the ship's log records everything you find.

## Run it

The game is plain static files under `game/` — serve that folder with any static HTTP server and open `index.html` in a desktop browser. No build step, no network.

The make.fun hand-in program is `main.ts` (Node 22, standard library only): it copies `game/` and `screenshots/` to the output directory and writes the `dossier.json` the judges read.

    MAKEFUN_OUTPUT_DIR=out node main.ts

An entry for the make.fun bounty [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200).
