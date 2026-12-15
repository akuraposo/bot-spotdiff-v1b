# The Alchemist's Twin Study

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuraposo/bot-spotdiff-v1b/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuraposo/bot-spotdiff-v1b/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a candlelit alchemist's workshop. Two
near-identical painted panels hang side by side — potion shelves, a ticking
wall clock, a moonlit arched window, a globe, and a cat asleep on the rug.
Somewhere between the twins, a few details have quietly changed: a moon
phase, a drained flask, a missing book, a vanished brass key…

## How to play

- **Click either painting** on a difference to ring it on both panels.
- A big counter tracks how many are **LEFT** vs **FOUND**; the clock is
  ticking and wrong clicks cost 5 seconds and your combo.
- Chain finds for combo bonus points. Three lantern **hints** per room glow
  over one quarter of the painting (with a cooldown).
- Keyboard: **arrow keys** move the crosshair on both panels, **Enter/Space**
  marks, **H** hint, **P** pause, **R** restart room, **N** next, **M** mute.
- Six-room campaign with rising difficulty: the Study (5 differences), the
  Glass Greenhouse (6), the Observatory (7), the Potion Kitchen (7), the Twin
  Library (8) and the Clock Tower (9) — 42 differences in all, each room
  repainted in its own palette with signature props (telescope, cauldron,
  gears, night blooms).

## Tech

Vanilla canvas 2D, no libraries, no network, no external fonts or assets —
every scene is drawn in code and every sound is synthesised with WebAudio.
Open `game/index.html` from any static server and play offline.

```
game/index.html          page shell
game/src/1-rooms.js      room definitions & campaign order
game/src/2-draw-study.js the twin-painting renderer
game/src/3-differences.js difference catalogue & hit-testing
game/src/4-input.js      pointer + keyboard input
game/src/5-audio.js      synthesised sound effects
game/src/6-main.js       game state, HUD, markers, screens
main.ts                  entry packager (copies game/ + screenshots/, writes dossier)
vendor/makefun-game.ts   make.fun dossier library (kit copy, unchanged)
screenshots/             deterministic ?shot= captures of the real game
```

Built for the make.fun **best spot the difference game** bounty.
