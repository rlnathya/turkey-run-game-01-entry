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
- **SHIFT** — Gobble Dash: a burst of speed + a short shield (6 s cooldown)
- **↓** — duck under the washing line
- **E** — hide in a haystack when the farmer closes in
- **1–4 / ← → / click** — pick Tom's costume on the story screen
- **P** — pause, **M** — mute, **ENTER** — start / restart

## The game

Tom the turkey has one day before Thanksgiving, and the farmer has the
oven on and the carving knife sharpened. Run 2000 m from the farmyard,
through the cornfield, the farmer's kitchen, the Thanksgiving table
itself at dusk, the apple orchard, and the dawn road to the safety of
the forest — with the farmer always gaining on you.

- **A story to start**: "The Night Before" — the oven is warming, the
  knife is sharpened twice — then pick Tom's look: Headband Hero,
  Pilgrim Tom, Chef Tom, or the Cape Crusader (1–4, arrow keys, or click).
- **The farmer chases for real**: his gap shrinks as you run, he sprints
  in bursts, trips over hay bales, and searches the haystacks when you
  hide. Get caught (gap zero) or lose all 5 lives and it's dinner time.
- **Hazards**: the hot oven (it glows and hisses 0.6 s before its fire
  bites — and never arrives with company), the dropping carving knife,
  fences, hay bales, bear traps, the guard dog, rolling pumpkins and
  rolling pins, falling apples, and the washing line you must duck under.
- **Pickups**: corn and golden feathers pull you ahead of the farmer;
  pumpkin pie restores a life. New: a feather shield that eats one hit,
  and a corn magnet that pulls treats to you for 8 seconds. Corn eaten
  in quick succession chains into a combo that multiplies your score,
  up to double.
- **Gobble Dash (SHIFT)**: a burst of speed with brief invulnerability —
  your escape button when the farmer is right behind you.
- **Two bosses**: the farmer's net (~1000 m) and the chef's cleaver
  (~1850 m). Each is three waves of attacks that always flash their red
  telegraph first — jump the low sweeps, duck the high ones, beat all
  three waves and the boss goes down for +500.
- **Six stages** that grow harder: the farmyard, the cornfield, the
  kitchen, the Thanksgiving table at dusk, lit with candles and
  string lights, the orchard at first light, and the dawn road — with a
  title screen, story screen, HUD (score, distance, lives, escape
  progress, dash meter, combo, shield/magnet, boss bar), pause, both end
  screens (CAUGHT / ESCAPED) with restart, best-score memory, feather
  bursts, running dust, screen shake, and synthesized WebAudio sound.
- **The final 200 m**: the farmer stops pacing himself and hunts with
  the guard dog at his heels — survive the climax to reach the forest.

## Layout

- `game/index.html` + `game/src/*.js` — the game (plain ES modules,
  canvas 2D, no libraries, no network)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`, unchanged from the kit)
- `screenshots/` — 4 real renders of the game (story + costumes, the
  dusk table stage, the final-200 m dash climax, escaped), taken in
  headless Chrome at 1280x720
- `serve.ts` — tiny static server for local play-testing only
