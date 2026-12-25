// Nesneler: ıspanak yaprağı, ıspanak konservesi, ödül yiyecekler ve güç ikonları — kare biriminde, merkez (0,0).

import { INK, LW, TAU, ell, circ, poly, line, vol, pEll, blob, rr, tone, star, text, shine } from './lib.js';
import { drawAnchor } from './popeye.js';

/** Ispanak yaprağı (labirentteki küçük yem) */
export function drawLeaf(c, col = '#3fbf4a', rot = -0.5) {
  c.save();
  c.rotate(rot);
  blob(c, [[0, -0.15], [0.09, -0.07], [0.07, 0.08], [0, 0.15], [-0.07, 0.08], [-0.09, -0.07]], col, LW * 0.7);
  line(c, 0, -0.12, 0, 0.17, tone(col, -0.45), LW * 0.55);
  line(c, 0, -0.02, 0.05, -0.06, tone(col, -0.45), LW * 0.4);
  line(c, 0, 0.04, -0.05, 0.0, tone(col, -0.45), LW * 0.4);
  c.restore();
}

/** Büyük ıspanak konservesi (güç) */
export function drawCan(c, pulse = 0) {
  const s = 1 + pulse * 0.08;
  c.save();
  c.scale(s, s);
  const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 0.5);
  g.addColorStop(0, 'rgba(160,255,110,0.55)');
  g.addColorStop(1, 'rgba(160,255,110,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.5, 0, TAU); c.fill();
  rr(c, -0.22, -0.26, 0.44, 0.52, 0.06, '#c9ced6', LW);
  rr(c, -0.22, -0.16, 0.44, 0.32, 0.02, '#2f9a3a', LW * 0.8);
  // etiket: yaprak + yazı yerine çapa
  blob(c, [[0, -0.12], [0.07, -0.05], [0.05, 0.06], [0, 0.11], [-0.05, 0.06], [-0.07, -0.05]], '#8fe36a', LW * 0.6);
  ell(c, 0, -0.26, 0.22, 0.05, tone('#c9ced6', 0.2), LW);
  shine(c, -0.12, 0, 0.04, 0.18, 0.45);
  c.restore();
}

// ---------- ödül yiyecekler (dünya başına) ----------
const ITEMS = {
  burger: (c) => {
    blob(c, [[-0.3, -0.02], [-0.24, -0.22], [0, -0.28], [0.24, -0.22], [0.3, -0.02]], '#e8a24a', LW);
    for (const [x, y] of [[-0.12, -0.16], [0.04, -0.2], [0.14, -0.12]]) ell(c, x, y, 0.025, 0.012, '#fff6d6', 0);
    rr(c, -0.32, -0.04, 0.64, 0.08, 0.04, '#5aa83a', LW * 0.8);
    rr(c, -0.3, 0.03, 0.6, 0.1, 0.05, '#7a3f1e', LW * 0.8);
    rr(c, -0.29, 0.12, 0.58, 0.12, 0.06, '#e3a04e', LW);
  },
  apple: (c) => {
    vol(c, pEll(0, 0.04, 0.26, 0.24), '#e0352b', { x: 0, y: 0.04, r: 0.24 });
    line(c, 0, -0.18, 0.04, -0.3, '#6a3f1c', LW * 1.4);
    blob(c, [[0.05, -0.26], [0.2, -0.32], [0.16, -0.2]], '#47b84a', LW * 0.7);
  },
  melon: (c) => {
    c.beginPath(); c.moveTo(-0.32, -0.05); c.arc(0, -0.05, 0.32, 0, Math.PI); c.closePath();
    c.fillStyle = '#3c9a3a'; c.fill(); c.lineWidth = LW; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-0.27, -0.05); c.arc(0, -0.05, 0.27, 0, Math.PI); c.closePath(); c.fillStyle = '#ff5a5a'; c.fill();
    for (const x of [-0.14, 0, 0.14]) ell(c, x, 0.06, 0.02, 0.035, INK, 0);
  },
  shell: (c) => {
    blob(c, [[-0.3, 0.16], [-0.26, -0.12], [0, -0.28], [0.26, -0.12], [0.3, 0.16], [0, 0.22]], '#ffc7b0', LW);
    for (const x of [-0.16, -0.06, 0.06, 0.16]) line(c, x * 0.4, 0.2, x, -0.18, tone('#ffc7b0', -0.35), LW * 0.6);
  },
  lamp: (c) => {
    rr(c, -0.14, -0.3, 0.28, 0.08, 0.03, '#3a3a40', LW);
    rr(c, -0.16, -0.22, 0.32, 0.36, 0.06, '#ffe17a', LW);
    circ(c, 0, -0.04, 0.08, '#ffffff', 0);
    rr(c, -0.18, 0.14, 0.36, 0.08, 0.03, '#3a3a40', LW);
    line(c, -0.08, -0.3, 0.08, -0.3, INK, LW);
  },
  fish: (c) => {
    vol(c, pEll(-0.04, 0, 0.24, 0.13), '#7ec3e8', { x: -0.04, y: 0, r: 0.14 });
    poly(c, [[0.18, 0], [0.34, -0.12], [0.34, 0.12]], '#5aa8d0', LW);
    circ(c, -0.16, -0.03, 0.03, INK, 0);
  },
  pepper: (c) => {
    blob(c, [[-0.2, -0.12], [0, -0.2], [0.18, -0.1], [0.12, 0.12], [-0.06, 0.28], [-0.2, 0.08]], '#e23a22', LW);
    line(c, 0, -0.18, 0.08, -0.3, '#3d8a2a', LW * 1.6);
  },
  chest: (c) => {
    rr(c, -0.3, -0.06, 0.6, 0.3, 0.04, '#9a5a28', LW);
    blob(c, [[-0.3, -0.04], [-0.26, -0.22], [0, -0.26], [0.26, -0.22], [0.3, -0.04]], '#b8702f', LW);
    rr(c, -0.05, -0.1, 0.1, 0.12, 0.02, '#ffd34a', LW * 0.8);
    line(c, -0.3, 0.06, 0.3, 0.06, '#ffd34a', LW * 1.2);
  },
};
export function drawItem(c, id) { (ITEMS[id] || ITEMS.burger)(c); }
export const ITEM_IDS = Object.keys(ITEMS);

// ---------- güç ikonları ----------
const BOOST = {
  speed: (c) => {
    rr(c, -0.2, -0.16, 0.26, 0.3, 0.08, '#2b2b36', LW);
    rr(c, -0.24, 0.1, 0.4, 0.12, 0.05, '#2b2b36', LW);
    for (const y of [-0.08, 0.02, 0.12]) line(c, 0.16, y, 0.34, y, '#ffd34a', LW * 1.4);
  },
  magnet: (c) => {
    c.beginPath(); c.arc(0, 0, 0.24, Math.PI, 0); c.lineWidth = 0.16; c.strokeStyle = INK; c.stroke();
    c.lineWidth = 0.1; c.strokeStyle = '#e0352b'; c.stroke();
    rr(c, -0.32, -0.02, 0.16, 0.2, 0.02, '#e0e0e8', LW);
    rr(c, 0.16, -0.02, 0.16, 0.2, 0.02, '#e0e0e8', LW);
  },
  longcan: (c) => {
    drawCan(c, 0);
    c.save(); c.translate(0.2, 0.2); c.scale(0.5, 0.5);
    circ(c, 0, 0, 0.3, '#ffffff', LW * 1.6);
    line(c, 0, 0, 0, -0.2, INK, LW * 1.6); line(c, 0, 0, 0.14, 0.06, INK, LW * 1.6);
    c.restore();
  },
  slow: (c) => {
    vol(c, pEll(0, 0.04, 0.3, 0.2), '#8ac24a', { x: 0, y: 0.04, r: 0.2 });
    for (const [x, y] of [[-0.12, 0], [0.1, -0.02], [0, 0.12]]) circ(c, x, y, 0.05, tone('#8ac24a', -0.3), 0);
    circ(c, 0.32, -0.02, 0.09, '#b8e07a', LW);
  },
  score2: (c) => {
    star(c, 0, 0, 0.32, 0.15, 5, -Math.PI / 2, '#ffd34a', LW);
    text(c, 'x2', 0, 0.02, 0.17, INK);
  },
  shield: (c) => {
    blob(c, [[-0.24, -0.24], [0.24, -0.24], [0.26, 0.04], [0, 0.3], [-0.26, 0.04]], '#4a90e0', LW);
    drawAnchor(c, 0, 0, 0.17);
  },
  life: (c) => {
    blob(c, [[0, -0.12], [0.16, -0.26], [0.3, -0.1], [0, 0.26], [-0.3, -0.1], [-0.16, -0.26]], '#ff4a5a', LW);
    shine(c, -0.12, -0.12, 0.06, 0.04, 0.6);
  },
};
export function drawBoostIcon(c, id) { (BOOST[id] || BOOST.speed)(c); }
