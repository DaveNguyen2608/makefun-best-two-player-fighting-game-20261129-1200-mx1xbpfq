<!-- make.fun badges -->
[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/DaveNguyen2608/makefun-best-two-player-fighting-game-20261129-1200-mx1xbpfq/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/DaveNguyen2608/makefun-best-two-player-fighting-game-20261129-1200-mx1xbpfq/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
<!-- /make.fun badges -->

# Bellwether

Offline two-player duel in a hand-drawn brass observatory. Open `game/index.html` in desktop Chrome; no server, downloads, or dependencies required. Combat resolves on fixed frame windows, with facing locked at attack start so attacks cannot hit behind the fighter. The on-screen strike traces use the same range and timing data as hit detection.

- Player 1: A/D move, W jump, S guard, F quick strike, G long arc.
- Player 2: Left/Right move, Up jump, Down guard, K quick strike, L long arc.
- Click **ENTER THE RING** to begin; first to two rounds wins. Click rematch or press Enter after the match.
- Mouse controls start and rematch. Sound starts after first interaction.
- `?shot=start`, `?shot=play`, `?shot=end` set deterministic screenshot scenes.

Run entry packaging with `MAKEFUN_OUTPUT_DIR=out node main.ts` on Node.js 22.18+.
Run the source contract check with `node check.mjs`.

## Approach and measurements

- `game/fight.js` owns match state, input, round flow, and rendering; `game/combat.js` owns move timing, ranges, damage, and front-facing hit checks.
- Jab: 104 px reach, 10 damage, 5-frame windup, 6 active frames, 30-frame lifetime, 34-frame cooldown.
- Long arc: 176 px reach, 17 damage, 11-frame windup, 9 active frames, 44-frame lifetime, 58-frame cooldown.
- `node check.mjs` passes source parsing and asserts front/rear hits, max reach, and jab/arc windup boundaries. `node main.ts` packages successfully: game 20 KiB, screenshots 760 KiB, dossier 1,016 KiB.
- `verify.js` remains unconfirmed: its Make.fun check fails when its `git` subprocess returns `spawnSync git EPERM` in this sandbox. No commit made.
