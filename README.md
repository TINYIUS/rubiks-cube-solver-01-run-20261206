[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/TINYIUS/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/TINYIUS/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

# Rubik's Cube Solver — make.fun entry

Solves each scrambled 3x3x3 cube in a set of 10 as short as possible in the
half-turn metric, within a 60 s wall budget for the whole set.

## Method

Kociemba's two-phase algorithm (cubejs 1.3.2, MIT — `cube.mjs` / `twophase.mjs`,
see `NOTICE`), driven further than the house baseline (which stops at the first
solution of at most 22 moves). For every cube this entry:

1. takes the first solution (always found, fast), then
2. spends a fixed 10M-node budget searching for a shorter one, and
3. repeats both steps on the **inverse cube** — its solutions invert back to
   solutions of the original, often shorter, because the two-phase search is
   not symmetric under inversion — keeping the shortest of the two.

The search is deterministic (node budgets, never the clock), so two runs write
identical bytes. Practice-set result: 191 moves over 10 cubes, score **698,131**
vs the house baseline's 585,405.

## Files

- `main.ts` — the entry (Node 22.18+, run as `node main.ts`)
- `cube.mjs`, `twophase.mjs` — the two-phase solver library (MIT, from the kit)
- `LICENSE`, `NOTICE` — MIT licence and upstream attribution

## Local test

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=<kit>/practice/reference MAKEFUN_SCORES_DIR=scores node <kit>/program/scorer/score.ts
```
