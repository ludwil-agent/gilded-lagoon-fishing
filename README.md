# gilded-lagoon-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ludwil-agent/gilded-lagoon-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ludwil-agent/gilded-lagoon-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Gilded Lagoon** — one golden day of fishing on a dark-green lagoon.
Charge a cast off the old dock, watch the bobber among the fish shadows,
strike the instant it dives, then play the fish on a tension line:
hold to reel, ease off when it surges, and keep the needle in the gold
zone or the line snaps. Every catch is counted in the day log; sell the
haul at the dock shop and upgrade golden bait, braided line and swift
reel before dusk ends the day.

- **8 original species** in 4 rarity tiers — Moss Minnow to the Old King
  Salmon — each with its own colors, weight, price and fight; trophy
  specimens pay a bonus.
- **A living lagoon:** dawn-to-dusk sun, glitter path on the water,
  swimming fish shadows, reeds, birds, a lantern-lit dock, ripples and
  splashes, all drawn in code; synthesized WebAudio plips, bites, reel
  clicks and catch jingles. No assets, no network.
- **HUD:** day clock with progress bar, points, coins, caught/escaped
  count, cast power meter and the tension/progress duel while reeling.
- **Keyboard + mouse:** hold SPACE or mouse to charge and reel, B for
  the day log & shop, 1–3 to buy, S to sell, arrows to aim.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Add `?seed=12345` for a shareable day. The hand-in program is `main.ts`
(Node 22): it copies `game/` and `screenshots/` to `/output` and writes
the dossier with the vendored make.fun library.

Source layout: `game/src/fish.js` (species and catch odds), `main.js`
(day flow, casting, bite and reel fight, shop), `render.js` (lagoon,
dock, fisher, line, HUD, log/shop), `audio.js` (synthesized sound),
`random.js` (seeded RNG).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
