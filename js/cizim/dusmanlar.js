// Korsan çetesi çizimleri — kare biriminde, merkez (0,0). Hepsi aynı gövde kalıbından, LOOK tablosuyla ayrışır.
// o: { face: 0-3 bakış, anim: yürüme, fright: korkmuş, flash: beyaz yanıp sönme, eaten: sadece başlık + gözler döner }

import { INK, LW, TAU, ell, circ, poly, line, vol, pEll, blob, rr, tone, star } from './lib.js';
import { DX, DY } from '../config.js';

// Yeni düşman görünüşü = yeni satır (config.js ENEMY_SPECS.id ile aynı ad)
export const LOOK = {
  brute: { shirt: '#d8342a', stripe: '#ffffff', skin: '#e9b48a', hat: 'bandana', hatCol: '#c01f1a', beard: 'stubble', big: 1.08 },
  sneak: { shirt: '#c25bd6', stripe: '#ffd6f4', skin: '#efc39d', hat: 'tricorn', hatCol: '#2a1f3a', beard: 'mustache', big: 0.96 },
  hook: { shirt: '#22b8c9', stripe: '#e6fbff', skin: '#dfa77f', hat: 'cap', hatCol: '#173a5e', beard: 'stubble', patch: true, hookHand: true, big: 1 },
  grump: { shirt: '#f08a1e', stripe: '#fff1d6', skin: '#e8b591', hat: 'beanie', hatCol: '#6a3b1c', beard: 'full', beardCol: '#9a4a1c', big: 1.02 },
};

const FRIGHT = { shirt: '#2f4fd8', stripe: '#8fb0ff', skin: '#a9c4ff' };
const FLASH = { shirt: '#f2f2f2', stripe: '#ff6b6b', skin: '#ffffff' };

function hatDraw(c, L, col) {
  switch (L.hat) {
    case 'bandana':
      blob(c, [[-0.3, -0.2], [-0.24, -0.42], [0.04, -0.48], [0.28, -0.38], [0.32, -0.18], [0, -0.24]], col, LW);
      poly(c, [[-0.3, -0.24], [-0.5, -0.3], [-0.46, -0.14]], tone(col, -0.15), LW);
      circ(c, 0.08, -0.36, 0.035, '#ffffff', 0); circ(c, -0.1, -0.33, 0.03, '#ffffff', 0);
      break;
    case 'tricorn':
      poly(c, [[-0.42, -0.22], [0, -0.58], [0.42, -0.22], [0.2, -0.28], [-0.2, -0.28]], col, LW);
      line(c, -0.34, -0.25, 0.34, -0.25, '#d9b44a', LW * 1.1);
      circ(c, 0, -0.38, 0.055, '#ffffff', LW * 0.6);
      break;
    case 'cap':
      blob(c, [[-0.3, -0.2], [-0.24, -0.44], [0.1, -0.5], [0.3, -0.34], [0.3, -0.2]], col, LW);
      poly(c, [[0.18, -0.22], [0.5, -0.2], [0.46, -0.14], [0.16, -0.16]], tone(col, -0.2), LW);
      break;
    case 'beanie':
      blob(c, [[-0.3, -0.18], [-0.28, -0.46], [0, -0.58], [0.28, -0.46], [0.3, -0.18]], col, LW);
      rr(c, -0.33, -0.24, 0.66, 0.1, 0.04, tone(col, -0.18), LW);
      circ(c, 0, -0.6, 0.07, tone(col, 0.25), LW * 0.8);
      break;
    default: break;
  }
}

export function drawEnemy(c, id, o = {}) {
  const L = LOOK[id] || LOOK.brute;
  const face = o.face ?? 3, anim = o.anim || 0;
  const lx = DX[face], ly = DY[face];
  c.save();
  c.scale(L.big, L.big);
  if (o.eaten) { drawEaten(c, L, lx, ly, anim); c.restore(); return; }
  const P = o.flash ? FLASH : o.fright ? FRIGHT : L;
  const bob = Math.abs(Math.sin(anim)) * 0.04;
  c.translate(0, -bob);
  // bacaklar (adım)
  const s = Math.sin(anim) * 0.1;
  rr(c, -0.24 + s, 0.42, 0.16, 0.2, 0.05, '#2b2b36', LW);
  rr(c, 0.08 - s, 0.42, 0.16, 0.2, 0.05, '#2b2b36', LW);
  // gövde: çizgili kazak
  const body = pEll(0, 0.24, 0.38, 0.3);
  vol(c, body, P.shirt, { x: 0, y: 0.24, r: 0.3 });
  c.save();
  body(c); c.clip();
  c.fillStyle = P.stripe;
  for (let y = 0.05; y < 0.6; y += 0.14) c.fillRect(-0.5, y, 1, 0.055);
  c.restore();
  body(c); c.lineWidth = LW; c.strokeStyle = INK; c.stroke();
  // kollar
  const sw = Math.cos(anim) * 0.06;
  vol(c, pEll(-0.36, 0.26 + sw, 0.1, 0.13), P.shirt, { x: -0.36, y: 0.26, r: 0.1 });
  vol(c, pEll(0.36, 0.26 - sw, 0.1, 0.13), P.shirt, { x: 0.36, y: 0.26, r: 0.1 });
  if (L.hookHand && !o.fright && !o.flash) {
    c.beginPath(); c.arc(0.44, 0.44 - sw, 0.08, -1.2, 2.2); c.lineWidth = LW * 1.6; c.strokeStyle = '#cfd6de'; c.stroke();
  } else {
    circ(c, 0.38, 0.4 - sw, 0.07, P.skin, LW * 0.8);
  }
  circ(c, -0.38, 0.4 + sw, 0.07, P.skin, LW * 0.8);
  // kafa
  vol(c, pEll(0, -0.12, 0.31, 0.3), P.skin, { x: 0, y: -0.12, r: 0.28 });
  // sakal
  if (!o.fright && !o.flash) {
    if (L.beard === 'full') blob(c, [[-0.28, -0.04], [-0.22, 0.16], [0, 0.24], [0.22, 0.16], [0.28, -0.04], [0.14, 0.04], [-0.14, 0.04]], L.beardCol, LW);
    else if (L.beard === 'stubble') { c.save(); c.globalAlpha = 0.28; ell(c, 0, 0.04, 0.22, 0.12, '#4a3020', 0); c.restore(); }
  }
  // gözler: bakış yönüne kayar
  const ex = lx * 0.06, ey = ly * 0.05;
  if (o.fright || o.flash) {
    circ(c, -0.11, -0.12, 0.06, o.flash ? '#ff4040' : '#ffffff', 0);
    circ(c, 0.11, -0.12, 0.06, o.flash ? '#ff4040' : '#ffffff', 0);
    // titrek ağız
    c.beginPath();
    for (let i = 0; i <= 6; i++) { const x = -0.18 + i * 0.06, y = 0.06 + (i % 2 ? -0.03 : 0.03); c[i ? 'lineTo' : 'moveTo'](x, y); }
    c.lineWidth = LW * 0.9; c.strokeStyle = o.flash ? '#ff4040' : '#ffffff'; c.stroke();
    // ter damlası
    blob(c, [[0.28, -0.3], [0.32, -0.2], [0.28, -0.14], [0.24, -0.2]], '#bfe8ff', LW * 0.5);
  } else {
    circ(c, -0.11 + ex, -0.13 + ey, 0.075, '#ffffff', LW * 0.7);
    circ(c, 0.11 + ex, -0.13 + ey, 0.075, '#ffffff', LW * 0.7);
    circ(c, -0.11 + ex * 1.7, -0.13 + ey * 1.7, 0.038, INK, 0);
    circ(c, 0.11 + ex * 1.7, -0.13 + ey * 1.7, 0.038, INK, 0);
    // çatık kaşlar
    line(c, -0.2 + ex, -0.25, -0.04 + ex, -0.2, INK, LW * 1.4);
    line(c, 0.2 + ex, -0.25, 0.04 + ex, -0.2, INK, LW * 1.4);
    if (L.patch) { circ(c, 0.11 + ex, -0.13 + ey, 0.085, INK, 0); line(c, -0.3, -0.26, 0.3, -0.05, INK, LW * 0.8); }
    if (L.beard === 'mustache') blob(c, [[-0.16, 0.02], [0, -0.02], [0.16, 0.02], [0.08, 0.06], [0, 0.03], [-0.08, 0.06]], '#3a2418', LW * 0.6);
    // burun + ağız
    ell(c, ex * 0.8, -0.04 + ey * 0.5, 0.06, 0.05, tone(P.skin, -0.1), LW * 0.7);
    line(c, -0.08 + ex, 0.08, 0.08 + ex, 0.08, INK, LW);
  }
  hatDraw(c, L, o.fright || o.flash ? tone(P.shirt, -0.3) : L.hatCol);
  c.restore();
}

/** Yenen düşman: gözler + başlık eve uçar */
function drawEaten(c, L, lx, ly, anim) {
  c.save();
  c.translate(0, Math.sin(anim * 2) * 0.03);
  hatDraw(c, L, L.hatCol);
  const ex = lx * 0.06, ey = ly * 0.05;
  circ(c, -0.11, -0.12, 0.085, '#ffffff', LW * 0.8);
  circ(c, 0.11, -0.12, 0.085, '#ffffff', LW * 0.8);
  circ(c, -0.11 + ex * 1.6, -0.12 + ey * 1.6, 0.045, '#2a62d8', 0);
  circ(c, 0.11 + ex * 1.6, -0.12 + ey * 1.6, 0.045, '#2a62d8', 0);
  for (let i = 0; i < 2; i++) {
    const a = anim * 1.5 + i * Math.PI;
    star(c, Math.cos(a) * 0.32, 0.12 + Math.sin(a) * 0.08, 0.07, 0.03, 5, a, '#ffe14a', LW * 0.5);
  }
  c.restore();
}
