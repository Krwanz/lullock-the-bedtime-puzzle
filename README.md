# lullock-the-bedtime-puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Krwanz/lullock-the-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Krwanz/lullock-the-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep. One slow wheel carries eight glowing lights; drag it gently (or use the arrow keys) to match each light to the hollow with its mark. Every light that settles dims the room a little more and quiets the sound a little more, until all eight are at rest and the session closes with three slow breaths. There is no score, no timer and no way to lose — the whole point is to wind down.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with any static server and open `game/index.html`. No install, no network: every script, style and sound is a file in this repository (sounds are synthesised with the Web Audio API).

## How to play

- Drag the wheel, slowly, or press ← / →. The wheel never spins fast.
- When a light drifts onto the hollow carrying the same mark, it settles there with a soft chime and dims to an ember.
- Settle all eight lights and breathe: in for four seconds, out for six, three times. Then goodnight.
- `M` toggles sound, `R` begins a fresh session.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
