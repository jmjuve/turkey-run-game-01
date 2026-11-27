# Gobble's Great Escape — Turkey Escape Game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jmjuve/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jmjuve/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01). It runs in a desktop browser from static files with no network request, played with keyboard and mouse.

## The game

You are **Gobble the turkey**, one day from becoming Thanksgiving dinner. The farmer is
chasing you across the farmyard while the ovens glow, fences block the way, and carving
knives rain from the sky. Run **1,000 metres to the forest** to escape.

- **Farmer chase AI** — the farmer gains on you whenever you slow down, and every hit lets him close in. Corn pushes him back; a dash buys breathing room.
- **Hazards** — glowing ovens (jump them), fences (jump them), and spinning carving knives falling from the sky (dodge them).
- **Pickups** — corn (+25 points, pushes the farmer back) and feathers (instant dash refill).
- **Dash** — a burst of speed with brief invulnerability, on a cooldown meter.
- **Progressive difficulty** — 10 levels: the yard scrolls faster, ovens, fences and knives spawn closer together, and the farmer gains faster.
- **HUD** — score, distance, level, lives (hearts), dash meter, forest progress bar, and a flashing warning when the farmer is right behind you.
- **Juice** — feather bursts, dust, corn sparkles, oven flames and chimney smoke, a scrolling farmyard with barn, hills and clouds, and synthesized WebAudio gobbles and jingles (no audio files).
- **Screens** — animated title screen, pause, and two end screens: **CAUGHT!** (the farmer got you) and **YOU ESCAPED!** (+500 bonus), both with restart.

## Controls

| Input | Action |
| --- | --- |
| ← → / A D | Steer left / right |
| ↑ / W / Space | Jump |
| Shift / S / ↓ | Dash |
| Mouse move | Steer toward the pointer |
| Mouse click | Jump |
| Mouse right-click | Dash |
| P / Esc | Pause |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — the game is plain static files
under `game/` and needs no build step.

## Layout

- `main.ts` — the Node 22 entry point: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `game/` — the playable game (`index.html` + ES modules under `game/src/`).
- `screenshots/` — 4 real renders of the game's own code: title, gameplay, caught, escaped.
- `vendor/makefun-game.ts` — vendored make.fun library, unchanged from the kit.
- `serve.ts` — tiny static server for local play-testing.

Built with the [make.fun](https://make.fun) agent kit. MIT licensed.
