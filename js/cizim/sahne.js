// Kapak / ana menü sahnesi: arkada labirent deseni, solda güçlenmiş Popeye, sağda kaçan korsanlar, üstte logo.
// Yükleme ekranı aynı kapağı siyah-beyazdan renkliye boyar (main.js).

import { TAU, text, seeded } from './lib.js';
import { drawPopeye } from './popeye.js';
import { drawEnemy, LOOK } from './dusmanlar.js';
import { drawLeaf, drawCan } from './nesneler.js';
import { THEMES } from './tema.js';

const TH = THEMES.harbor;

function backdrop(c, w, h, t) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0f2f52');
  g.addColorStop(1, '#1d5a86');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  // eğik labirent deseni
  const T = h / 9;
  const R = seeded(5);
  c.save();
  c.globalAlpha = 0.22;
  c.fillStyle = TH.wall;
  for (let y = -1; y < 11; y++) for (let x = -1; x < w / T + 2; x++) {
    if (R() < 0.45) continue;
    const ox = (x * T + (t * T * 0.15)) % (w + T * 2) - T;
    c.beginPath();
    c.roundRect ? c.roundRect(ox + T * 0.12, y * T + T * 0.12, T * 0.76, T * 0.76, T * 0.22) : c.rect(ox + T * 0.12, y * T + T * 0.12, T * 0.76, T * 0.76);
    c.fill();
  }
  c.restore();
  // alttan koyu
  const v = c.createRadialGradient(w / 2, h * 0.45, h * 0.2, w / 2, h * 0.45, w * 0.7);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
}

function logo(c, w, h, cx, cy, s) {
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.rotate(-0.04);
  text(c, 'POPEYE', 0, -0.05, 1.0, '#ffd64a', { stroke: '#1c1512', lw: 0.2 });
  text(c, 'POPEYE', 0, -0.08, 1.0, '#ffe98a', {});
  // MAZE şeridi
  c.fillStyle = '#1c1512';
  c.beginPath(); c.roundRect ? c.roundRect(-1.35, 0.42, 2.7, 0.78, 0.2) : c.rect(-1.35, 0.42, 2.7, 0.78); c.fill();
  c.fillStyle = '#d8342a';
  c.beginPath(); c.roundRect ? c.roundRect(-1.28, 0.48, 2.56, 0.66, 0.16) : c.rect(-1.28, 0.48, 2.56, 0.66); c.fill();
  text(c, 'MAZE', 0, 0.82, 0.62, '#ffffff', { stroke: '#1c1512', lw: 0.1 });
  c.restore();
}

/**
 * Kapak çizer. still: hareketsiz (yükleme ekranı), t: zaman (sn).
 * Logo üst kısımda, menü düğmeleri ortada kalacak şekilde yerleşir.
 */
export function drawCover(c, w, h, t = 0, still = false) {
  c.save();
  backdrop(c, w, h, still ? 0 : t);
  const u = h / 10;
  // uçuşan yapraklar
  const R = seeded(11);
  for (let i = 0; i < 18; i++) {
    const x = R() * w, y0 = R() * h, sp = 0.3 + R() * 0.5;
    const y = still ? y0 : (y0 + t * u * sp) % (h + u) - u * 0.5;
    c.save(); c.translate(x, y); c.scale(u * 0.9, u * 0.9); c.rotate(R() * TAU + (still ? 0 : t * sp));
    drawLeaf(c, TH.leaf, 0);
    c.restore();
  }
  // Popeye (solda, güçlü)
  const py = h * 0.66 + (still ? 0 : Math.sin(t * 3) * u * 0.08);
  c.save(); c.translate(w * 0.2, py); c.scale(u * 3.6, u * 3.6);
  drawPopeye(c, { power: true, chew: still ? 1 : t * 8, t });
  c.restore();
  c.save(); c.translate(w * 0.2 + u * 2.3, h * 0.86); c.scale(u * 1.4, u * 1.4); drawCan(c, still ? 0 : (Math.sin(t * 5) + 1) / 2); c.restore();
  // korsanlar (sağda, korkmuş kaçıyor)
  const ids = Object.keys(LOOK);
  ids.forEach((id, i) => {
    const x = w * (0.66 + i * 0.075), y = h * (0.62 + (i % 2) * 0.14);
    c.save(); c.translate(x, y + (still ? 0 : Math.sin(t * 6 + i) * u * 0.06)); c.scale(u * 1.9, u * 1.9);
    drawEnemy(c, id, { face: 1, anim: still ? 0.5 : t * 9 + i, fright: i % 2 === 1 });
    c.restore();
  });
  logo(c, w, h, w / 2, h * 0.17, u * 1.25);
  c.restore();
}

/** Uygulama simgesi (kare): şeffaf zeminde ıspanaklı Popeye */
export function drawIcon(c, s) {
  c.save();
  c.translate(s * 0.47, s * 0.52);
  c.scale(s * 0.78, s * 0.78);
  drawPopeye(c, { power: true, chew: 1, smoke: false });
  c.restore();
}

