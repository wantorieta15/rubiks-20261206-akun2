// Two-phase search with combined pruning tables. Fixed node budgets only (no clock).
import { TW, FL, SL, CP2, EP2, S24, G1, twistIdx, flipIdx, sliceIdx, cpIdx, ep8Idx, s24Idx, applyMoves, clone, MOVES } from './cube.ts';

function bfs(n: number, mv: (s: number, m: number) => number, nm: number) {
  const t = new Int8Array(n).fill(-1);
  t[0] = 0;
  const q = new Int32Array(n);
  let h = 0, tl = 1;
  q[0] = 0;
  while (h < tl) {
    const s = q[h++];
    const d = t[s] + 1;
    for (let m = 0; m < nm; m++) {
      const ns = mv(s, m);
      if (t[ns] < 0) { t[ns] = d; q[tl++] = ns; }
    }
  }
  return t;
}
// twist*495+slice and flip*495+slice (18 moves)
export const TS = bfs(2187 * 495, (s, m) => TW[(s / 495) | 0][m] * 495 + SL[s % 495][m], 18);
export const FS = bfs(2048 * 495, (s, m) => FL[(s / 495) | 0][m] * 495 + SL[s % 495][m], 18);
// corner*24+slice24 and edge*24+slice24 (10 G1 moves)
export const CS = bfs(40320 * 24, (s, m) => CP2[(s / 24) | 0][m] * 24 + S24[s % 24][m], 10);
export const ES = bfs(40320 * 24, (s, m) => EP2[(s / 24) | 0][m] * 24 + S24[s % 24][m], 10);

export interface Bud { n: number; lim: number; dead: boolean; }
export function mkBud(lim: number): Bud { return { n: 0, lim, dead: false }; }
function tick(b: Bud) { if (++b.n > b.lim) { b.dead = true; return true; } return false; }

export function h2(cp: number, ep: number, s24: number) {
  const a = CS[cp * 24 + s24], b = ES[ep * 24 + s24];
  return a > b ? a : b;
}
function p2dfs(cp: number, ep: number, s24: number, d: number, bound: number, lastF: number, path: number[], b: Bud, st: { m: number }): number[] | null {
  if (b.dead) return null;
  const h = h2(cp, ep, s24);
  if (h === 0) return path.slice();
  const f = d + h;
  if (f > bound) { if (f < st.m) st.m = f; return null; }
  for (let k = 0; k < 10; k++) {
    const m = G1[k];
    const f2 = (m / 3) | 0;
    if (f2 === lastF) continue;
    if (tick(b)) return null;
    path.push(m);
    const r = p2dfs(CP2[cp][k], EP2[ep][k], S24[s24][k], d + 1, bound, f2, path, b, st);
    if (r) return r;
    path.pop();
    if (b.dead) return null;
  }
  return null;
}
export function phase2(c0: number, e0: number, s0: number, maxD: number, b: Bud, lastF = -1): number[] | null {
  let bound = h2(c0, e0, s0);
  while (bound <= maxD) {
    const st = { m: Infinity };
    const r = p2dfs(c0, e0, s0, 0, bound, lastF, [], b, st);
    if (r) return r;
    if (b.dead || st.m === Infinity) return null;
    bound = st.m;
  }
  return null;
}
// ---- Phase 1: DFS to G1, then phase 2 ----
function h1(tw: number, fl: number, sl: number) {
  const a = TS[tw * 495 + sl], c = FS[fl * 495 + sl];
  return a > c ? a : c;
}
export function solveLimited(cube: any, maxT: number, b: Bud, par = 99): number[] | null {
  const tw0 = twistIdx(cube.co), fl0 = flipIdx(cube.eo), sl0 = sliceIdx(cube.ep);
  const h0 = h1(tw0, fl0, sl0);
  let best: number[] | null = null;
  const K1 = 12, ATT = 100000;
  for (let d1 = h0; d1 <= Math.min(12, maxT); d1++) {
    if (best && d1 >= best.length) break;
    if (b.dead) break;
    const sols: number[][] = [];
    const path: number[] = [];
    function p1(tw: number, fl: number, sl: number, d: number, lastF: number, cap: number): void {
      if (b.dead || sols.length >= cap) return;
      if (d === d1) { if (tw === 0 && fl === 0 && sl === 0) sols.push(path.slice()); return; }
      if (d + h1(tw, fl, sl) > d1) return;
      for (let m = 0; m < 18; m++) {
        const f = (m / 3) | 0;
        if (f === lastF) continue;
        if (tick(b)) return;
        path.push(m);
        p1(TW[tw][m], FL[fl][m], SL[sl][m], d + 1, f, cap);
        path.pop();
        if (b.dead || sols.length >= cap) return;
      }
    }
    // Diverse enumeration: cap solutions per first move so the batch spans the tree.
    if (d1 === 0) { if (tw0 === 0 && fl0 === 0 && sl0 === 0) sols.push([]); }
    for (let fm = 0; fm < 18 && d1 > 0; fm++) {
      if (b.dead) break;
      const cap = sols.length + K1;
      path.push(fm);
      p1(TW[tw0][fm], FL[fl0][fm], SL[sl0][fm], 1, (fm / 3) | 0, cap);
      path.pop();
    }
    // Score each phase-1 state by its phase-2 lower bound; try promising first,
    // and only when it can still beat the incumbent.
    const scored = sols.map((s) => {
      const g = clone(cube); applyMoves(g, s);
      return { s, h: h2(cpIdx(g.cp), ep8Idx(g.ep), s24Idx(g.ep)) };
    }).sort((a, b) => a.h - b.h);
    for (const { s, h } of scored) {
      if (b.dead) break;
      if (best && d1 + h >= best.length) continue;
      const g = clone(cube);
      applyMoves(g, s);
      const b2 = mkBud(ATT);
      const r = phase2(cpIdx(g.cp), ep8Idx(g.ep), s24Idx(g.ep), best ? best.length - 1 - d1 : maxT - d1, b2, s.length ? ((s[s.length - 1] / 3) | 0) : -1);
      b.n += b2.n;
      if (b.n > b.lim) { b.dead = true; break; }
      if (r) {
        const tot = s.concat(r);
        if (!best || tot.length < best.length) best = tot;
        if (best.length <= par) return best;
      }
    }
  }
  return best;
}

// ---- Full solve: 6 views x {cube, inverse}, probe ladder, fixed node budget ----
import { VIEWS, viewCube, inv, invMoves, isSolved } from './cube.ts';

export interface SolveOpts { cubeBud: number; par: number; }
export function solveCube(cube: any, o: SolveOpts): number[] | null {
  let best: number[] | null = null;
  const views: { c: any; map: (ms: number[]) => number[] }[] = [];
  for (const v of VIEWS) {
    const vc = viewCube(cube, v);
    views.push({ c: vc, map: (ms) => ms.map((m) => v.bwd[m]) });
    const iv = viewCube(inv(cube), v);
    views.push({ c: iv, map: (ms) => invMoves(ms.map((m) => v.bwd[m])) });
  }
  const b = mkBud(o.cubeBud);
  for (const vw of views) {
    if (best && best.length <= o.par + 1) break;
    if (b.dead) break;
    const r = solveLimited(vw.c, 24, b, o.par);
    if (r) {
      const m = vw.map(r);
      if (!best || m.length < best.length) best = m;
      if (best.length <= o.par) break;
    }
  }
  return best;
}
// Fallback: plain two-phase with a big depth on the identity view (always finds one).
export function solveFallback(cube: any): number[] | null {
  const b = mkBud(4000000);
  return solveLimited(cube, 26, b, 99);
}
export function verify(cube: any, ms: number[]) {
  const c = clone(cube);
  applyMoves(c, ms);
  return isSolved(c);
}
