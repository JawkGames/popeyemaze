// Labirent: üretim (tohumlu, ayna simetrik, çıkmazsız) + kare sorguları.
// Kareler: WALL duvar, FLOOR koridor, HOUSE düşman evi içi, DOOR ev kapısı.
// Düğümler tek (x,y) koordinatlarında; iki düğüm arasındaki kare (kenar) açıksa koridor, kapalıysa duvardır.

import { MAZE, DX, DY } from './config.js';

export const WALL = 0, FLOOR = 1, HOUSE = 2, DOOR = 3;

/** Tohumlu rastgele sayı (mulberry32) */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const { W, H, step: S, house: HS, ring: RG } = MAZE;
const NX = Math.floor((W - 2) / S) + 1;  // düğüm sütunu (10)
const NY = Math.floor((H - 2) / S) + 1;  // düğüm satırı (6)
const nx = (i) => 1 + i * S;             // düğüm -> kare
const insideHouse = (x, y) => x >= HS.x0 && x <= HS.x1 && y >= HS.y0 && y <= HS.y1;

/**
 * Labirent üretir.
 * Düğümler (i,j) ızgarası; yatay kenar h[j][i] = (i,j)-(i+1,j), dikey kenar v[j][i] = (i,j)-(i,j+1).
 * Hepsi açık başlar; ayna simetrik çiftler hâlinde, çıkmaz sokak olmadan ve bağlantı kopmadan kapatılır.
 * @param {number} seed tohum
 * @param {number} open 0..1 — kaldırılabilir kenarların ne kadarı açık kalsın
 */
export function generateMaze(seed, open = 0.55) {
  const R = rng(seed * 7919 + 13);
  const live = [];   // düğüm var mı (evin içindekiler yok)
  for (let j = 0; j < NY; j++) { live[j] = []; for (let i = 0; i < NX; i++) live[j][i] = !insideHouse(nx(i), nx(j)); }
  const h = [], v = [];
  for (let j = 0; j < NY; j++) { h[j] = []; v[j] = []; for (let i = 0; i < NX; i++) {
    h[j][i] = i < NX - 1 && live[j][i] && live[j][i + 1];
    v[j][i] = j < NY - 1 && live[j][i] && live[j + 1][i];
  } }
  const tj = (MAZE.tunnelY - 1) / S; // tünel düğüm satırı
  const deg = (i, j) => (h[j][i] ? 1 : 0) + (i > 0 && h[j][i - 1] ? 1 : 0) + (v[j][i] ? 1 : 0) + (j > 0 && v[j - 1][i] ? 1 : 0)
    + (j === tj && (i === 0 || i === NX - 1) ? 1 : 0);
  // zorunlu açıklar: evin halkası ve başlangıç kenarı
  const forced = new Set();
  const onRing = (x0, y0, x1, y1) => {
    if (y0 === y1 && (y0 === RG.y0 || y0 === RG.y1)) return x0 >= RG.x0 && x1 <= RG.x1;
    if (x0 === x1 && (x0 === RG.x0 || x0 === RG.x1)) return y0 >= RG.y0 && y1 <= RG.y1;
    return false;
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (h[j][i] && (onRing(nx(i), nx(j), nx(i + 1), nx(j)) || (nx(j) === MAZE.start.y && nx(i) < MAZE.start.x && nx(i + 1) > MAZE.start.x))) forced.add(`h${i},${j}`);
    if (v[j][i] && onRing(nx(i), nx(j), nx(i), nx(j + 1))) forced.add(`v${i},${j}`);
  }
  const connected = () => {
    const seen = new Set(['0,0']);
    const st = [[0, 0]];
    while (st.length) {
      const [i, j] = st.pop();
      const nb = [];
      if (h[j][i]) nb.push([i + 1, j]);
      if (i > 0 && h[j][i - 1]) nb.push([i - 1, j]);
      if (v[j][i]) nb.push([i, j + 1]);
      if (j > 0 && v[j - 1][i]) nb.push([i, j - 1]);
      for (const [a, b] of nb) { const k = `${a},${b}`; if (!seen.has(k)) { seen.add(k); st.push([a, b]); } }
    }
    let n = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (live[j][i]) n++;
    return seen.size === n;
  };
  // bir hücre (dört düğüm arası blok) dört yandan açıksa tek başına küçük bir adacıktır
  const lone = (i, j) => i >= 0 && j >= 0 && i < NX - 1 && j < NY - 1 && h[j][i] && h[j + 1][i] && v[j][i] && v[j][i + 1];
  const mi = (i) => NX - 1 - i;
  const cand = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (h[j][i] && i <= mi(i + 1) && !forced.has(`h${i},${j}`)) cand.push(['h', i, j]);
    if (v[j][i] && i <= mi(i) && !forced.has(`v${i},${j}`)) cand.push(['v', i, j]);
  }
  const target = Math.round(cand.length * (1 - open));
  let removed = 0;
  const setE = (t, i, j, val) => { if (t === 'h') { h[j][i] = val; h[j][mi(i + 1)] = val; } else { v[j][i] = val; v[j][mi(i)] = val; } };
  for (let pass = 0; pass < 3 && removed < target; pass++) {
    const list = cand.filter(([t, i, j]) => (t === 'h' ? h[j][i] : v[j][i])).map((e) => {
      const [t, i, j] = e;
      const [a, b] = t === 'h' ? [[i, j], [i + 1, j]] : [[i, j], [i, j + 1]];
      let s = (deg(...a) === 4 ? 1.4 : 0) + (deg(...b) === 4 ? 1.4 : 0);
      const cells = t === 'h' ? [[i, j - 1], [i, j]] : [[i - 1, j], [i, j]];
      for (const [ci, cj] of cells) if (lone(ci, cj)) s += 1.1;
      return { e, s: s + R() * 2.2 };
    }).sort((p, q) => q.s - p.s);
    for (const { e: [t, i, j] } of list) {
      if (removed >= target) break;
      if (!(t === 'h' ? h[j][i] : v[j][i])) continue;
      setE(t, i, j, false);
      const ends = t === 'h' ? [[i, j], [i + 1, j], [mi(i), j], [mi(i + 1), j]] : [[i, j], [i, j + 1], [mi(i), j], [mi(i), j + 1]];
      if (ends.every(([a, b]) => deg(a, b) >= 2) && connected()) removed++;
      else setE(t, i, j, true);
    }
  }

  // kareye dök
  const tiles = new Uint8Array(W * H);
  const set = (x, y, val) => { tiles[y * W + x] = val; };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (!live[j][i]) continue;
    set(nx(i), nx(j), FLOOR);
    if (h[j][i]) for (let k = 1; k < S; k++) set(nx(i) + k, nx(j), FLOOR);
    if (v[j][i]) for (let k = 1; k < S; k++) set(nx(i), nx(j) + k, FLOOR);
  }
  for (let y = HS.y0 + 1; y < HS.y1; y++) for (let x = HS.x0 + 1; x < HS.x1; x++) set(x, y, HOUSE);
  for (const dx of HS.door) set(dx, HS.y0, DOOR);
  set(0, MAZE.tunnelY, FLOOR);
  set(W - 1, MAZE.tunnelY, FLOOR);

  let lones = 0, cross = 0, t3 = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    if (lone(i, j)) lones++;
    if (live[j][i]) { const d = deg(i, j); if (d === 4) cross++; if (d === 3) t3++; }
  }
  return { tiles, seed, stats: { lones, cross, t3, removed, target } };
}

/** Labirent nesnesi: kare sorguları (tünel sarmalı dahil) */
export class Maze {
  constructor(seed, open) {
    const g = generateMaze(seed, open);
    this.tiles = g.tiles;
    this.stats = g.stats;
    this.W = W; this.H = H;
  }

  wrapX(x) { return ((x % W) + W) % W; }

  get(x, y) {
    if (y < 0 || y >= H) return WALL;
    return this.tiles[y * W + this.wrapX(x)];
  }

  /** who: 'player' sadece koridor, düşman durumuna göre kapı/ev */
  passable(x, y, who) {
    const v = this.get(x, y);
    if (v === FLOOR) return true;
    if (who === 'door') return v === DOOR || v === HOUSE;
    return false;
  }

  isTunnel(x, y) {
    return y === MAZE.tunnelY && (this.wrapX(x) < MAZE.tunnelSlow || this.wrapX(x) >= W - MAZE.tunnelSlow);
  }

  /** Metin olarak (deneme için) */
  toText() {
    const ch = ['#', '.', 'h', '-'];
    let s = '';
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) s += ch[this.get(x, y)]; s += '\n'; }
    return s;
  }
}
