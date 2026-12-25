// Labirent çizimi (bir kez, ayrı tuvale): zemin dokusu, birleşik yuvarlak köşeli duvarlar, tema deseni, ev ve kapı.
// T = bir karenin piksel boyu. Duvar kareleri komşularına göre birleşir; dışa bakan köşeler yuvarlanır.

import { WALL, HOUSE, DOOR } from '../maze.js';
import { tone, rgba, seeded, TAU } from './lib.js';

const isWall = (m, x, y) => (y < 0 || y >= m.H || x < 0 || x >= m.W) ? true : m.get(x, y) === WALL;

/** Duvar karelerinin içe çekilmiş, köşeleri yuvarlanmış yolu */
function wallPath(m, T, inset, rad) {
  const p = new Path2D();
  for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
    if (!isWall(m, x, y)) continue;
    const up = !isWall(m, x, y - 1), dn = !isWall(m, x, y + 1), lf = !isWall(m, x - 1, y), rt = !isWall(m, x + 1, y);
    const x0 = x * T + (lf ? inset : 0), x1 = (x + 1) * T - (rt ? inset : 0);
    const y0 = y * T + (up ? inset : 0), y1 = (y + 1) * T - (dn ? inset : 0);
    const r = [up && lf ? rad : 0, up && rt ? rad : 0, dn && rt ? rad : 0, dn && lf ? rad : 0];
    p.moveTo(x0 + r[0], y0);
    p.lineTo(x1 - r[1], y0); if (r[1]) p.arcTo(x1, y0, x1, y0 + r[1], r[1]);
    p.lineTo(x1, y1 - r[2]); if (r[2]) p.arcTo(x1, y1, x1 - r[2], y1, r[2]);
    p.lineTo(x0 + r[3], y1); if (r[3]) p.arcTo(x0, y1, x0, y1 - r[3], r[3]);
    p.lineTo(x0, y0 + r[0]); if (r[0]) p.arcTo(x0, y0, x0 + r[0], y0, r[0]);
    p.closePath();
  }
  return p;
}

function floorTexture(c, m, T, th, R) {
  c.fillStyle = th.floor;
  c.fillRect(0, 0, m.W * T, m.H * T);
  // hafif dalga / iz deseni
  c.strokeStyle = rgba(th.floor2, 0.9);
  c.lineWidth = Math.max(1, T * 0.06);
  for (let i = 0; i < m.W * m.H * 0.35; i++) {
    const x = R() * m.W * T, y = R() * m.H * T, w = T * (0.3 + R() * 0.5);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + w / 2, y - T * 0.08, x + w, y);
    c.stroke();
  }
}

function pattern(c, m, T, th, R) {
  const W = m.W * T, H = m.H * T;
  c.lineWidth = Math.max(1, T * 0.05);
  switch (th.pattern) {
    case 'planks':
      c.strokeStyle = rgba(th.edge, 0.45);
      for (let y = 0; y < H; y += T * 0.5) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      for (let y = 0; y < H; y += T * 0.5) for (let x = (y / (T * 0.5)) % 2 ? T * 0.6 : 0; x < W; x += T * 1.6) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + T * 0.5); c.stroke();
        c.fillStyle = rgba(th.edge, 0.5); c.beginPath(); c.arc(x + T * 0.12, y + T * 0.25, T * 0.035, 0, TAU); c.fill();
      }
      break;
    case 'rope':
      c.strokeStyle = rgba(th.edge, 0.35);
      for (let d = -H; d < W; d += T * 0.28) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + H, H); c.stroke(); }
      break;
    case 'sand':
      for (let i = 0; i < W * H / (T * T) * 9; i++) { c.fillStyle = rgba(R() < 0.5 ? th.edge : '#ffffff', 0.18 + R() * 0.2); c.fillRect(R() * W, R() * H, T * 0.05, T * 0.05); }
      break;
    case 'coral':
      for (let i = 0; i < W * H / (T * T) * 1.4; i++) {
        c.strokeStyle = rgba('#ffffff', 0.25); c.beginPath(); c.arc(R() * W, R() * H, T * (0.06 + R() * 0.12), 0, TAU); c.stroke();
      }
      c.fillStyle = rgba(th.edge, 0.25);
      for (let i = 0; i < W * H / (T * T) * 2; i++) { c.beginPath(); c.arc(R() * W, R() * H, T * 0.05, 0, TAU); c.fill(); }
      break;
    case 'stone':
    case 'rock':
      c.strokeStyle = rgba(th.edge, 0.5);
      for (let i = 0; i < W * H / (T * T) * 1.2; i++) {
        const x = R() * W, y = R() * H, r = T * (0.22 + R() * 0.25);
        c.beginPath();
        for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + R() * 0.4; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); }
        c.closePath(); c.stroke();
      }
      if (th.pattern === 'rock') {
        c.strokeStyle = rgba(th.glow, 0.55); c.lineWidth = Math.max(1, T * 0.07);
        for (let i = 0; i < W * H / (T * T) * 0.25; i++) {
          let x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y);
          for (let k = 0; k < 3; k++) { x += (R() - 0.5) * T * 0.8; y += R() * T * 0.5; c.lineTo(x, y); }
          c.stroke();
        }
      }
      break;
    case 'ice':
      c.strokeStyle = rgba('#ffffff', 0.7);
      for (let i = 0; i < W * H / (T * T) * 0.6; i++) {
        let x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) { x += (R() - 0.5) * T * 0.9; y += (R() - 0.5) * T * 0.9; c.lineTo(x, y); }
        c.stroke();
      }
      break;
    case 'brick':
      c.strokeStyle = rgba(th.edge, 0.55);
      for (let y = 0, r = 0; y < H; y += T * 0.42, r++) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
        for (let x = r % 2 ? T * 0.45 : 0; x < W; x += T * 0.9) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + T * 0.42); c.stroke(); }
      }
      break;
    default: break;
  }
}

/**
 * Labirentin sabit katmanını çizer.
 * @param {CanvasRenderingContext2D} c  hedef (boyu m.W*T × m.H*T)
 */
export function drawMaze(c, m, T, th, seed = 1) {
  const R = seeded(seed * 31 + 7);
  c.save();
  floorTexture(c, m, T, th, R);
  // ev içi
  c.fillStyle = tone(th.floor, -0.35);
  for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (m.get(x, y) === HOUSE) c.fillRect(x * T, y * T, T, T);
  // gölge
  const shadow = wallPath(m, T, T * 0.1, T * 0.38);
  c.save();
  c.translate(T * 0.07, T * 0.12);
  c.fillStyle = 'rgba(0,0,0,0.38)';
  c.fill(shadow);
  c.restore();
  // dış kenar (koyu)
  c.fillStyle = th.edge;
  c.fill(wallPath(m, T, T * 0.1, T * 0.38));
  // dolgu (üstten aşağı ışık)
  const body = wallPath(m, T, T * 0.17, T * 0.3);
  const gr = c.createLinearGradient(0, 0, 0, T);
  gr.addColorStop(0, tone(th.wall, 0.12));
  gr.addColorStop(1, th.wall2);
  c.save();
  c.clip(body);
  // her satır için aynı ışık
  for (let y = 0; y < m.H; y++) { c.save(); c.translate(0, y * T); c.fillStyle = gr; c.fillRect(0, 0, m.W * T, T); c.restore(); }
  pattern(c, m, T, th, R);
  c.restore();
  // üst parlak kenar (koridora bakan üst yüzler)
  c.fillStyle = rgba('#ffffff', 0.35);
  for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
    if (!isWall(m, x, y) || isWall(m, x, y - 1)) continue;
    const lf = !isWall(m, x - 1, y) ? T * 0.38 : 0, rt = !isWall(m, x + 1, y) ? T * 0.38 : 0;
    c.fillRect(x * T + lf, y * T + T * 0.19, T - lf - rt, Math.max(1, T * 0.06));
  }
  // kapı (halat / tahta perde)
  for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
    if (m.get(x, y) !== DOOR) continue;
    c.fillStyle = th.edge;
    c.fillRect(x * T, y * T + T * 0.38, T, T * 0.26);
    c.fillStyle = th.door;
    c.fillRect(x * T, y * T + T * 0.43, T, T * 0.16);
  }
  c.restore();
}
