# Rubik's Cube Solver — Make Fun, 6 December 2026

Two-phase solver (Kociemba-style), written from scratch in TypeScript (Node 22,
erasable syntax, built-ins only). No clock: every search uses fixed node budgets,
so two runs write byte-identical outputs.

- `cube.ts` — cubie model, facelet parsing, coordinates (twist/flip/slice,
  corner/edge permutation), move tables, whole-cube rotations from 3D geometry.
- `twophase.ts` — combined pruning tables (twist+slice, flip+slice,
  corner+slice, edge+slice), phase-1 DFS with diverse per-first-move
  enumeration, phase-2 IDA* with bound jumping, 6 orientations x {cube, inverse}.
- `main.ts` — reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt`.

Practice score: 655,272 (10/10 solved, ~6.8 s local wall).
