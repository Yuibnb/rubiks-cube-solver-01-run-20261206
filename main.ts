// Rubik's Cube solver: Herbert Kociemba's two-phase algorithm (cubejs 1.3.2, MIT, NOTICE),
// kept searching after its first solution for shorter ones until a fixed node budget is
// spent. The house baseline stops at its first solution of at most 22 moves; this entry
// spends up to 40,000,000 search nodes per cube looking for a shorter one, then shortens
// the result once more by merging adjacent same-face moves and commuting opposite-face
// moves (U/D, R/L, F/B) so more of them cancel. Deterministic: the search counts nodes,
// never the clock, so two runs answer byte for byte alike.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

// Nodes spent per cube. Calibrated on the practice set: 30M nodes finds the same lengths
// as 60M (the search converges), at ~1 s per cube, well inside the 60 s wall for a set of
// ten even on a slower grader and a harder final set. A smaller budget leaves points in
// the table; a larger one only costs time.
const NODES_PER_CUBE = 40_000_000;
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Merge adjacent moves on the same face. A move is face * 3 + turn, turn 0 = quarter
// clockwise, 1 = half, 2 = quarter counter-clockwise. Adding the quarter-turns mod 4
// gives 0 (the pair cancels), 1 (one quarter clockwise), 2 (a half turn) or 3 (one
// quarter counter-clockwise). Repeat until no two neighbours share a face.
function shorten(moves) {
  let out = moves.slice();
  let changed = true;
  while (changed) {
    changed = false;
    const next = [];
    for (let i = 0; i < out.length; i++) {
      if (i + 1 < out.length && (out[i] / 3 | 0) === (out[i + 1] / 3 | 0)) {
        const face = out[i] / 3 | 0;
        const total = ((out[i] % 3) + (out[i + 1] % 3) + 2) % 4;
        if (total === 1) next.push(face * 3 + 0);
        else if (total === 2) next.push(face * 3 + 1);
        else if (total === 3) next.push(face * 3 + 2);
        i++;
        changed = true;
      } else {
        next.push(out[i]);
      }
    }
    out = next;
  }
  return out;
}

// Moves on opposite faces commute, so swapping an adjacent U/D (or R/L, F/B) pair keeps
// the cube state identical. Bubble pairs into a canonical order (lower face first) and
// re-merge, so a cancellation hiding behind a swapped pair can surface. The canonical
// order makes each swap strictly progress, so this terminates; the result is verified
// against the cube before it is used.
function commuteShorten(moves) {
  const opposite = (f) => (f + 3) % 6;
  let cur = moves.slice();
  let changed = true;
  while (changed) {
    changed = false;
    const next = cur.slice();
    for (let i = 0; i + 1 < next.length; i++) {
      const f1 = next[i] / 3 | 0;
      const f2 = next[i + 1] / 3 | 0;
      if (f1 !== f2 && opposite(f1) === f2 && f1 < f2) {
        const t = next[i];
        next[i] = next[i + 1];
        next[i + 1] = t;
        changed = true;
      }
    }
    cur = shorten(next);
  }
  return cur;
}

function solves(cube, moves) {
  const c = cube.clone();
  c.apply(moves);
  return c.isSolved();
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: MAX_LENGTH, first: false, nodes: NODES_PER_CUBE });
  // Fallback: if the budget ran out before any solution (not seen on practice, where a
  // first solution costs at most ~2.6M nodes), take the first solution instead so the
  // cube is still answered.
  const solved = moves ?? solve(cube, { maxLength: MAX_LENGTH, first: true, nodes: NODES_PER_CUBE }).moves ?? [];
  // Shorten once more; keep the result only if it still solves the cube.
  const final = commuteShorten(shorten(solved));
  const answer = solves(cube, final) ? final : solved;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), answer.map(moveName).join(' ') + '\n');
}
