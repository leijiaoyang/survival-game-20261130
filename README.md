# Emberfall Isle

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/leijiaoyang/survival-game-20261130/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/leijiaoyang/survival-game-20261130/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Entry for the make.fun bounty
[Make the best survival game](https://make.fun/bounty/best-survival-game-20261130-2200)
($100, 50 places paid, ends 2 December 2026 06:00 CST).

**Emberfall Isle** is an original 2D survival game that runs offline in a
desktop browser from static files — no build step, no network requests, all
art drawn in code and all sounds synthesised with WebAudio.

You are shipwrecked on a small island. Gather wood, stone and berries,
build a campfire and a shelter, eat to stay fed, and keep the fire lit —
wolves hunt at night and will not step into firelight. Survive 3 nights
and the rescue boat comes at dawn.

## How to play

- **WASD / arrow keys** — walk. **Click** — walk there, or gather what you touch.
- **Hold Space** near a tree, rock or berry bush — chop wood, mine stone, pick berries.
- **1** Campfire (4 wood + 3 stone) · **2** Shelter (8 wood + 4 stone) · **3** Torch (2 wood)
- **Q** eat berries · **E** eat meat · **Space** swing the hatchet at a wolf
- **P** pause · **M** mute

Health drains when you starve or a wolf bites you; resting by a lit
campfire slowly heals you. A torch burns bright at night and makes wolves
keep their distance. A slain wolf drops meat.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with the kit's `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/main.js` — the game loop and state machine
- `game/src/config.js` — tuning and palette · `random.js` — seeded RNG
- `game/src/input.js` — keyboard and mouse · `world.js` — island generation
- `game/src/player.js` — the survivor · `gather.js` — chopping, mining, picking
- `game/src/craft.js` — campfire, shelter, torch · `enemies.js` — the wolves
- `game/src/daynight.js` — the day/night clock · `audio.js` — WebAudio sounds
- `game/src/hud.js` — health, hunger, inventory, crafting · `render.js` — all drawing
- `game/src/shots.js` — screenshot presets (`?shot=start|gather|build|night`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
