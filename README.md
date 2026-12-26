# Starfall Vale — an open world shard hunt

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/leah-greydanus/starfall-vale/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/leah-greydanus/starfall-vale/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

Entered in the [make.fun best open world game competition](https://make.fun/c/best-open-world-game-20261224-0000).

Cross a 3200×2200 vale on foot: Ember Village, a river crossed by the Old
Bridge, Mirror Lake, the Pine Forest, Windmill Hill and the Stone Circle,
joined by dirt roads you can follow from landmark to landmark. Talk to four
villagers for hints, dodge eighteen roaming slimes, and collect the 12 Star
Shards scattered across the world to restore the sky. A minimap and a shard
compass keep the route readable wherever you wander.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```
node serve.ts
```

then open http://localhost:8080. No build step, no network requests: every
file the game loads lives under `game/`.

- WASD / arrow keys: walk
- Mouse click: set a walking target
- E: talk to a villager
- R: restart after winning
- On-screen pad: touch controls

## Layout

- `game/index.html` — the page and HUD
- `game/src/world.js` — the seeded map: landmarks, roads, villagers, slimes, shards
- `game/src/render.js` — terrain, buildings, actors, minimap and compass drawing
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/main.js` — the game loop, quest, health and winning
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game, cover first

## License

MIT, see `LICENSE`.
