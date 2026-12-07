// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261206.
//
// Strategy: Herbert Kociemba's two-phase algorithm (cubejs 1.3.2, MIT — cube.mjs /
// twophase.mjs, see NOTICE), driven further than the house baseline. The baseline takes
// the first solution of at most 22 moves; this entry, for every cube:
//
//   1. takes the first solution (always found, fast), then
//   2. spends a fixed node budget searching for a shorter one, and
//   3. does the same on the inverse cube (whose solutions invert back to solutions
//      of the original, often shorter — the two-phase search is not symmetric),
//      keeping the shortest of the two.
//
// The search is deterministic: it counts nodes, never the clock, so two executions
// write the same bytes. Budgets are fixed per cube (10M nodes per orientation), which
// keeps the whole 10-cube set at about 10 s on this machine, well inside the 60 s wall.
//
// Run: MAKEFUN_INPUT_DIR=<input> MAKEFUN_OUTPUT_DIR=<out> node main.ts
// (Node 22.18+ runs this TypeScript as-is; only erasable syntax is used.)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
/** Longest solution accepted (the baseline's cap; God's number is 20, so one always exists). */
const MAX_LENGTH = 22;
/** Search nodes spent looking for a shorter solution, per cube per orientation. */
const NODES = 10_000_000;

/** The inverse cube: undoing this cube's permutation (cubie-level inversion). */
function invertCube(cube: Cube): Cube {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[cube.cp[i]] = i;
    inv.co[cube.cp[i]] = (3 - cube.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[cube.ep[i]] = i;
    inv.eo[cube.ep[i]] = cube.eo[i];
  }
  return inv;
}

/** The inverse of one move: same face, quarter turns flipped (2 stays 2). */
const invMove = (m: number): number => ((m / 3) | 0) * 3 + (m % 3 === 1 ? 1 : 2 - (m % 3));

/** Shortest solution found for one cube: first solution, then a node-budgeted search for a shorter one. */
function solveCube(cube: Cube): number[] {
  const first = solve(cube, { maxLength: MAX_LENGTH, first: true });
  let best: number[] = first.moves ?? [];
  if (best.length === 0) {
    // A valid cube always has a solution within 22 moves; this is only a safety net.
    const any = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES });
    return any.moves ?? [];
  }
  if (best.length > 1) {
    const better = solve(cube, { maxLength: best.length - 1, nodes: NODES });
    if (better.moves) best = better.moves;
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = solveCube(cube);
  const invBest = solveCube(invertCube(cube));
  if (invBest.length > 0) {
    const back = invBest.slice().reverse().map(invMove);
    if (best.length === 0 || back.length < best.length) best = back;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
