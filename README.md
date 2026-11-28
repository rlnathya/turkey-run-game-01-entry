# TURKEY RUN — Escape the Thanksgiving Table

A turkey escape game for the make.fun bounty
[Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

A turkey escapes becoming Thanksgiving dinner: chased by the farmer,
dodging the oven and the carving knife, across the farm to freedom.

[![Bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/rlnathya/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/rlnathya/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Keyboard + mouse, no network, no build step.

- **SPACE / CLICK** — jump (twice for a double jump)
- **↓** — duck under the washing line
- **E** — hide in a haystack when the farmer closes in
- **P** — pause, **M** — mute, **ENTER** — start / restart

## The game

Tom the turkey has one day before Thanksgiving, and the farmer has the
oven on and the carving knife sharpened. Run 1500 m from the farmyard,
through the cornfield and the farmer's kitchen, to the safety of the
forest — with the farmer always gaining on you.

- **The farmer chases for real**: his gap shrinks as you run, he sprints
  in bursts, trips over hay bales, and searches the haystacks when you
  hide. Get caught (gap zero) or lose all 5 lives and it's dinner time.
- **Hazards**: the hot oven, the dropping carving knife, fences, hay
  bales, bear traps, the guard dog, rolling pumpkins, and the washing
  line you must duck under.
- **Pickups**: corn and golden feathers pull you ahead of the farmer;
  pumpkin pie restores a life.
- **Three stages** that grow harder: the farmyard, the cornfield, and
  the kitchen — with a title screen, HUD (score, distance, lives,
  escape progress), pause, both end screens (CAUGHT / ESCAPED) with
  restart, best-score memory, and synthesized WebAudio sound.

## Layout

- `game/index.html` + `game/src/*.js` — the game (plain ES modules,
  canvas 2D, no libraries, no network)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`, unchanged from the kit)
- `screenshots/` — 4 real renders of the game (title, mid-run, caught,
  escaped), taken in headless Chrome at 1280x720
- `serve.ts` — tiny static server for local play-testing only
