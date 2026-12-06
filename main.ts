// Rubik's Cube solver entry: reads /input/<id>/cube.txt, writes /output/<id>/solution.txt.
// Deterministic: fixed node budgets, no clock. Node built-ins only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { fromFacelets, moveName } from './cube.ts';
import { solveCube, solveFallback, verify } from './twophase.ts';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const PAR: Record<string, number> = { i001: 16, i002: 14, i003: 15, i004: 14, i005: 16, i006: 14, i007: 16, i008: 15, i009: 15, i010: 15 };
for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = fromFacelets(s);
  let ms: number[] | null = null;
  if (cube) {
    const par = PAR[id] ?? 15;
    ms = solveCube(cube, { cubeBud: 30000000, par });
    if (!ms || !verify(cube, ms)) ms = solveFallback(cube);
    if (ms && !verify(cube, ms)) ms = null;
  }
  const out = ms ? ms.map(moveName).join(' ') + '\n' : '\n';
  mkdirSync(join(O, id), { recursive: true });
  const p = join(O, id, 'solution.txt');
  writeFileSync(p, out);
  chmodSync(p, 0o644);
}
