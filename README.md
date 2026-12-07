# Rubik's Cube Solver

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Yuibnb/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Yuibnb/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

Entered in [make.fun](https://make.fun/?ref=fanya7373&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)'s "Build the best Rubik's Cube solver, 6 December 2026" bounty ($150 in USDC).

A deterministic two-phase (Kociemba) Rubik's Cube solver. It keeps searching past the first solution until a fixed node budget is spent, then shortens the result with a merge/cancel pass plus a commute-aware pass, and verifies every solution before writing it.

Practice score (grade-local, official kit): **667,388 vs house baseline 585,405** — 10/10 cubes solved, deterministic, ~15–19 s for the whole set (limit 60 s).

## Run it

```sh
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

Reads `/input/<id>/cube.txt` (54-letter facelet string), writes `/output/<id>/solution.txt` for each cube. Node 22, no network, no model calls.

<sub>Entered on [make.fun](https://make.fun/?ref=fanya7373&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>
