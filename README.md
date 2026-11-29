# Bellwether

Offline two-player duel in a hand-drawn brass observatory. Open `game/index.html` in desktop Chrome; no server, downloads, or dependencies required.

- Player 1: A/D move, W jump, S guard, F quick strike, G long arc.
- Player 2: Left/Right move, Up jump, Down guard, K quick strike, L long arc.
- Click **ENTER THE RING** to begin; first to two rounds wins. Click rematch or press Enter after the match.
- Mouse controls start and rematch. Sound starts after first interaction.
- `?shot=start`, `?shot=play`, `?shot=end` set deterministic screenshot scenes.

Run entry packaging with `MAKEFUN_OUTPUT_DIR=out node main.ts` on Node.js 22.18+.
Run the source contract check with `node check.mjs`.
