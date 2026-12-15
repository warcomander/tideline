# tideline

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/warcomander/tideline/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/warcomander/tideline/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

TIDELINE: every difference you mark splashes the tide higher over the rest — clear the low hiding places first before drowned differences drift and surface elsewhere, or pay to hold the water back. 12 harbours, 6 tides, 72 scenes, 840 differences, 12 change kinds, 12 keepers, 216 stars, twin loupe.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the game is static files under `game/`, plays offline, no network request. `node main.ts` hands the entry in (copies `game/` and `screenshots/` to `/output`, or `$MAKEFUN_OUTPUT_DIR`, and writes `dossier.json`). Logic tests: `node tests/logic-tests.mjs`.

How it plays: two near-identical painted harbour-town panels side by side. Click either picture to ring a change in gold on both. The tide climbs both panels and every find splashes it higher, so the low hiding places must be marked first; a drowned difference still counts but pays half, and the harbour current carries it to a new hiding place every fifteen seconds. The drown forecast names the next hiding place to go under, the drift forecast names where a drowned difference surfaces next, and each keeper throws one free sandbag at 75% tide. Your call each moment: sandbag for 200 points to hold the tide 20 seconds, spend 150 on a hint area, or press on for a triple find while the tide climbs faster. Hold Shift (or L) for the twin loupe at 1.9x on both panels. Zen mode never rises.

---

<sub>Entered on [make.fun](https://make.fun/?ref=t8eh7z42&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
