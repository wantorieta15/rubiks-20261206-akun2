// Cubie model + coordinates (from scratch, Kociemba-style). Faces U=0 R=1 F=2 D=3 L=4 B=5.
// Move m = face*3+pow (0=qtr,1=half,2=anti). No Date/clock anywhere: fixed node budgets only.
export const FACES = 'URFDLB';
export const BASIC = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];
export const ID = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
export function clone(c: any) { return { cp: c.cp.slice(), co: c.co.slice(), ep: c.ep.slice(), eo: c.eo.slice() }; }
export function mul(a: any, b: any) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { const f = b.cp[i]; cp[i] = a.cp[f]; co[i] = (a.co[f] + b.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { const f = b.ep[i]; ep[i] = a.ep[f]; eo[i] = (a.eo[f] + b.eo[i]) % 2; }
  return { cp, co, ep, eo };
}
export function inv(a: any) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[a.cp[i]] = i; co[a.cp[i]] = (3 - a.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[a.ep[i]] = i; eo[a.ep[i]] = a.eo[i]; }
  return { cp, co, ep, eo };
}
export function applyMove(c: any, m: number) {
  const b = BASIC[(m / 3) | 0];
  for (let k = 0; k <= m % 3; k++) { const r = mul(c, b); c.cp = r.cp; c.co = r.co; c.ep = r.ep; c.eo = r.eo; }
  return c;
}
export function applyMoves(c: any, ms: number[]) { for (const m of ms) applyMove(c, m); return c; }
export const MOVES: any[] = (() => {
  const out = [];
  for (let f = 0; f < 6; f++) for (let p = 0; p < 3; p++) { const c = clone(ID); for (let k = 0; k <= p; k++) { const r = mul(c, BASIC[f]); c.cp = r.cp; c.co = r.co; c.ep = r.ep; c.eo = r.eo; } out.push(c); }
  return out;
})();
export const moveName = (m: number) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
export function isSolved(c: any) {
  for (let i = 0; i < 8; i++) if (c.cp[i] !== i || c.co[i] !== 0) return false;
  for (let i = 0; i < 12; i++) if (c.ep[i] !== i || c.eo[i] !== 0) return false;
  return true;
}
const f = (face: string, n: number) => 9 * FACES.indexOf(face) + n - 1;
const CF = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EF = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
export function fromFacelets(s: string) {
  if (!/^[URFDLB]{54}$/.test(s)) return null;
  for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
  const c = clone(ID);
  const seenC = new Set<number>(), seenE = new Set<number>();
  for (let i = 0; i < 8; i++) {
    let o = 0;
    while (o < 3 && s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
    if (o === 3) return null;
    const j = CC.findIndex((cc) => cc[0] === s[CF[i][o]] && cc[1] === s[CF[i][(o + 1) % 3]] && cc[2] === s[CF[i][(o + 2) % 3]]);
    if (j < 0 || seenC.has(j)) return null;
    seenC.add(j); c.cp[i] = j; c.co[i] = o;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]], b = s[EF[i][1]];
    let j = EC.findIndex((ec) => ec[0] === a && ec[1] === b), o = 0;
    if (j < 0) { j = EC.findIndex((ec) => ec[0] === b && ec[1] === a); o = 1; }
    if (j < 0 || seenE.has(j)) return null;
    seenE.add(j); c.ep[i] = j; c.eo[i] = o;
  }
  return c;
}

export const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600];
export function Cnk(n: number, k: number) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return r;
}
export function twistIdx(co: number[]) { let v = 0; for (let i = 0; i < 7; i++) v = v * 3 + co[i]; return v; }
export function coFromIdx(v: number) {
  const co = new Array(8).fill(0);
  let s = 0;
  for (let i = 6; i >= 0; i--) { co[i] = v % 3; s += co[i]; v = (v / 3) | 0; }
  co[7] = (3 - (s % 3)) % 3;
  return co;
}
export function flipIdx(eo: number[]) { let v = 0; for (let i = 0; i < 11; i++) v = v * 2 + eo[i]; return v; }
export function eoFromIdx(v: number) {
  const eo = new Array(12).fill(0);
  let s = 0;
  for (let i = 10; i >= 0; i--) { eo[i] = v % 2; s += eo[i]; v = (v / 2) | 0; }
  eo[11] = s % 2;
  return eo;
}
// Slice: rank of the 4 positions holding edges 8..11; identity (8,9,10,11) = 0.
export function sliceIdx(ep: number[]) {
  let v = 0, k = 0;
  for (let i = 0; i < 12; i++) if (ep[i] >= 8) { v += Cnk(11 - i, 4 - k); k++; }
  return v;
}
export function slicePosFromIdx(v: number) {
  const p: number[] = [];
  let prev = 12;
  for (let k = 4; k >= 1; k--) {
    let x = prev - 1;
    while (Cnk(x, k) > v) x--;
    p.push(11 - x);
    v -= Cnk(x, k);
    prev = x;
  }
  return p;
}
export function permIdx(p: number[]) {
  let v = 0;
  const n = p.length;
  for (let i = 0; i < n; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (p[j] < p[i]) c++; v += c * FACT[n - 1 - i]; }
  return v;
}
export function permFromIdx(v: number, n: number) {
  const p: number[] = [], used = new Array(n).fill(false);
  for (let i = 0; i < n; i++) { const d = FACT[n - 1 - i]; let q = (v / d) | 0; v -= q * d; let t = -1; for (let j = 0; j < n; j++) if (!used[j]) { if (q === 0) { t = j; break; } q--; } used[t] = true; p.push(t); }
  return p;
}
export const cpIdx = (cp: number[]) => permIdx(cp);
// Non-slice edges (0..7) among positions 0..7.
export function ep8Idx(ep: number[]) { return permIdx(ep.slice(0, 8)); }
// Slice-edge permutation among positions 8..11 (phase 2).
export function s24Idx(ep: number[]) { return permIdx(ep.slice(8).map((e) => e - 8)); }

// ---- Move tables (built once at load from the cubie model) ----
function repCube(mk: (c: any) => void) { const c = clone(ID); mk(c); return c; }
export const TW: Int32Array[] = []; // [2187][18]
export const FL: Int32Array[] = []; // [2048][18]
export const SL: Int32Array[] = []; // [495][18]
for (let i = 0; i < 2187; i++) { TW.push(new Int32Array(18)); }
for (let i = 0; i < 2048; i++) { FL.push(new Int32Array(18)); }
for (let i = 0; i < 495; i++) { SL.push(new Int32Array(18)); }
for (let t = 0; t < 2187; t++) {
  const co = coFromIdx(t);
  for (let m = 0; m < 18; m++) { const c = repCube((x) => { x.co = co.slice(); }); applyMove(c, m); TW[t][m] = twistIdx(c.co); }
}
for (let f2 = 0; f2 < 2048; f2++) {
  const eo = eoFromIdx(f2);
  for (let m = 0; m < 18; m++) { const c = repCube((x) => { x.eo = eo.slice(); }); applyMove(c, m); FL[f2][m] = flipIdx(c.eo); }
}
for (let s = 0; s < 495; s++) {
  const pos = slicePosFromIdx(s);
  const ep = new Array(12);
  { let o = 0; for (let i = 0; i < 12; i++) { if (pos.includes(i)) { ep[i] = 8 + pos.indexOf(i); } else { ep[i] = o++; } } }
  for (let m = 0; m < 18; m++) { const c = repCube((x) => { x.ep = ep.slice(); }); applyMove(c, m); SL[s][m] = sliceIdx(c.ep); }
}
// Phase-2 tables (G1 moves only): U,U2,U',D,D2,D',R2,L2,F2,B2
export const G1 = [0, 2, 9, 11, 1, 10, 4, 13, 7, 16];
export const CP2: Int32Array[] = []; // [40320][10]
export const EP2: Int32Array[] = []; // [40320][10]
export const S24: Int32Array[] = []; // [24][10]
for (let i = 0; i < 40320; i++) { CP2.push(new Int32Array(10)); EP2.push(new Int32Array(10)); }
for (let i = 0; i < 24; i++) { S24.push(new Int32Array(10)); }
for (let p = 0; p < 40320; p++) {
  const cp = permFromIdx(p, 8);
  for (let k = 0; k < 10; k++) { const c = repCube((x) => { x.cp = cp.slice(); }); applyMove(c, G1[k]); CP2[p][k] = cpIdx(c.cp); }
}
for (let p = 0; p < 40320; p++) {
  const e8 = permFromIdx(p, 8);
  const ep = e8.concat([8, 9, 10, 11]);
  for (let k = 0; k < 10; k++) { const c = repCube((x) => { x.ep = ep.slice(); }); applyMove(c, G1[k]); EP2[p][k] = ep8Idx(c.ep); }
}
for (let p = 0; p < 24; p++) {
  const s4 = permFromIdx(p, 4).map((e) => e + 8);
  const ep = [0, 1, 2, 3, 4, 5, 6, 7].concat(s4);
  for (let k = 0; k < 10; k++) { const c = repCube((x) => { x.ep = ep.slice(); }); applyMove(c, G1[k]); S24[p][k] = s24Idx(c.ep); }
}
// ---- Whole-cube rotations built from 3D geometry (face turns alone can never
// rotate the cube: centres never move). View cube = R*C*R^-1, view move = R*M*R^-1. ----
const CPOS = [[1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]];
const CDIR = [
  [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [-1, 0, 0]],
  [[0, 1, 0], [-1, 0, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, -1], [1, 0, 0]],
  [[0, -1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [-1, 0, 0], [0, 0, 1]],
  [[0, -1, 0], [0, 0, -1], [-1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
];
const EPOS = [[1, 1, 0], [0, 1, 1], [-1, 1, 0], [0, 1, -1], [1, -1, 0], [0, -1, 1], [-1, -1, 0], [0, -1, -1], [1, 0, 1], [-1, 0, 1], [-1, 0, -1], [1, 0, -1]];
const EDIR = [
  [[0, 1, 0], [1, 0, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 1, 0], [-1, 0, 0]], [[0, 1, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0]], [[0, -1, 0], [0, 0, 1]], [[0, -1, 0], [-1, 0, 0]], [[0, -1, 0], [0, 0, -1]],
  [[0, 0, 1], [1, 0, 0]], [[0, 0, 1], [-1, 0, 0]], [[0, 0, -1], [-1, 0, 0]], [[0, 0, -1], [1, 0, 0]],
];
function rotCubie(f: (v: number[]) => number[]) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  const key = (v: number[]) => v.join(',');
  const ci = new Map(CPOS.map((p, i) => [key(p), i]));
  const ei = new Map(EPOS.map((p, i) => [key(p), i]));
  const eq = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  for (let p = 0; p < 8; p++) {
    const j = ci.get(key(f(CPOS[p])))!;
    cp[j] = p;
    const nd = f(CDIR[p][0]);
    co[j] = CDIR[j].findIndex((d) => eq(d, nd));
  }
  for (let p = 0; p < 12; p++) {
    const j = ei.get(key(f(EPOS[p])))!;
    ep[j] = p;
    eo[j] = eq(EDIR[j][0], f(EDIR[p][0])) ? 0 : 1;
  }
  return { cp, co, ep, eo };
}
const RX = (v: number[]) => [v[0], v[2], -v[1]];
const RZ = (v: number[]) => [-v[1], v[0], v[2]];
const comp = (f: any, g: any) => (v: number[]) => f(g(v));
const ROT_FNS: any[] = [(v: number[]) => v, RX, comp(RX, RX), comp(RX, comp(RX, RX)), RZ, comp(RZ, comp(RZ, RZ))];
export interface View { R: any; Ri: any; fwd: number[]; bwd: number[]; }
function sameCubie(a: any, b: any) {
  for (let i = 0; i < 8; i++) if (a.cp[i] !== b.cp[i] || a.co[i] !== b.co[i]) return false;
  for (let i = 0; i < 12; i++) if (a.ep[i] !== b.ep[i] || a.eo[i] !== b.eo[i]) return false;
  return true;
}
export const VIEWS: View[] = ROT_FNS.map((fn) => {
  const R = rotCubie(fn), Ri = inv(R);
  const fwd = new Array(18).fill(-1), bwd = new Array(18).fill(-1);
  for (let m = 0; m < 18; m++) {
    const conj = mul(mul(R, MOVES[m]), Ri);
    for (let n = 0; n < 18; n++) if (sameCubie(conj, MOVES[n])) { fwd[m] = n; break; }
    const conj2 = mul(mul(Ri, MOVES[m]), R);
    for (let n = 0; n < 18; n++) if (sameCubie(conj2, MOVES[n])) { bwd[m] = n; break; }
  }
  return { R, Ri, fwd, bwd };
});
export function viewCube(c: any, v: View) { return mul(mul(v.R, c), v.Ri); }
export function invMoves(ms: number[]) {
  const out: number[] = [];
  for (let i = ms.length - 1; i >= 0; i--) { const m = ms[i]; out.push((m % 3 === 1) ? m : (m % 3 === 0 ? m + 2 : m - 2)); }
  return out;
}
