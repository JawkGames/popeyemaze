// Popeye (1929 çizgi roman denizcisi) — kare biriminde, merkez (0,0), sağa bakar; sola bakış için çağıran aynalar.
// o: { chew: ağız animasyonu, power: ıspanaklı (pazı + yeşil hale), up/down: dikey hareket eğimi, t: zaman }

import { INK, LW, TAU, ell, circ, poly, line, vol, pEll, blob, star, tone, rgba } from './lib.js';

const SKIN = '#f7c89a';
const SHIRT = '#1f2a4a';
const CAP = '#fbfbf4';
const PIPE = '#c88a43';

export function drawPopeye(c, o = {}) {
  const chew = o.chew || 0, t = o.t || 0;
  const open = Math.max(0, Math.sin(chew)) ; // 0..1 ağız açıklığı
  c.save();
  if (o.tilt) c.rotate(o.tilt);
  // ıspanak gücü: yeşil hale
  if (o.power) {
    const a = 0.35 + 0.2 * Math.sin(t * 10);
    const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 0.95);
    g.addColorStop(0, rgba('#9dff6a', a));
    g.addColorStop(1, rgba('#9dff6a', 0));
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, 0.95, 0, TAU); c.fill();
  }
  // gövde / omuzlar
  vol(c, pEll(-0.06, 0.5, 0.44, 0.24), SHIRT, { x: -0.06, y: 0.5, r: 0.26 });
  // beyaz yaka
  poly(c, [[-0.32, 0.34], [-0.02, 0.34], [-0.16, 0.56]], '#ffffff', LW * 0.8);
  // kol (güçlüyken kocaman pazı + çapa dövmesi), değilse küçük
  if (o.power) {
    vol(c, pEll(0.42, 0.42, 0.26, 0.2, -0.3), SKIN, { x: 0.42, y: 0.42, r: 0.22 });
    drawAnchor(c, 0.42, 0.42, 0.13);
    circ(c, 0.66, 0.28, 0.12, SKIN, LW);
  } else {
    vol(c, pEll(0.3, 0.5, 0.15, 0.11, -0.2), SKIN, { x: 0.3, y: 0.5, r: 0.12 });
  }
  // kafa: kubbe + öne çıkık kocaman çene
  const jawDrop = open * 0.06;
  blob(c, [[-0.36, -0.1], [-0.3, -0.42], [0.02, -0.5], [0.26, -0.36], [0.36, -0.16], [0.52, -0.02], [0.56, 0.2 + jawDrop], [0.3, 0.36 + jawDrop], [-0.04, 0.3], [-0.3, 0.18]], SKIN, LW);
  // çene altı gölge
  c.save();
  c.globalAlpha = 0.18;
  ell(c, 0.24, 0.26 + jawDrop, 0.26, 0.08, tone(SKIN, -0.5), 0);
  c.restore();
  // kulak
  ell(c, -0.2, -0.02, 0.07, 0.1, SKIN, LW * 0.8);
  line(c, -0.21, -0.05, -0.18, 0.02, tone(SKIN, -0.4), LW * 0.6);
  // kasket (beyaz denizci şapkası, yana kaykılmış)
  c.save();
  c.translate(-0.02, -0.4);
  c.rotate(-0.12);
  blob(c, [[-0.32, 0.04], [-0.26, -0.18], [0.04, -0.24], [0.3, -0.16], [0.34, 0.04], [0.02, 0.1]], CAP, LW);
  poly(c, [[-0.36, 0.0], [0.38, 0.0], [0.34, 0.1], [-0.32, 0.1]], tone(CAP, -0.08), LW);
  c.restore();
  // kaş + kısık göz (Popeye'nin meşhur şaşı bakışı)
  line(c, 0.06, -0.24, 0.24, -0.2, INK, LW * 1.2);
  line(c, 0.12, -0.14, 0.24, -0.13, INK, LW * 1.3);
  circ(c, 0.29, -0.15, 0.035, INK, 0);
  // burun
  ell(c, 0.38, -0.08, 0.07, 0.06, tone(SKIN, -0.05), LW * 0.9);
  // ağız
  if (open > 0.25) {
    blob(c, [[0.14, 0.1], [0.4, 0.06], [0.44, 0.12 + open * 0.08], [0.2, 0.17 + open * 0.06]], '#7a1f16', LW * 0.9);
  } else {
    line(c, 0.14, 0.12, 0.42, 0.08, INK, LW * 1.1);
  }
  // pipo (mısır koçanı) — ağzın köşesinden öne
  const pb = Math.sin(chew) * 0.03;
  line(c, 0.42, 0.09, 0.64, 0.0 + pb, INK, LW * 2.6);
  line(c, 0.42, 0.09, 0.64, 0.0 + pb, PIPE, LW * 1.4);
  poly(c, [[0.6, -0.16 + pb], [0.72, -0.16 + pb], [0.71, 0.02 + pb], [0.61, 0.02 + pb]], tone(PIPE, 0.15), LW);
  // duman
  if (o.smoke !== false) {
    const k = (t * 0.7) % 1;
    c.save();
    c.globalAlpha = 0.5 * (1 - k);
    circ(c, 0.68 + k * 0.1, -0.24 - k * 0.35, 0.05 + k * 0.06, '#ffffff', 0);
    c.restore();
  }
  c.restore();
}

/** Çapa dövmesi */
export function drawAnchor(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#1f3b8a';
  c.lineWidth = 0.18;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -0.7); c.lineTo(0, 0.6);
  c.moveTo(-0.35, -0.35); c.lineTo(0.35, -0.35);
  c.moveTo(-0.55, 0.15); c.quadraticCurveTo(-0.45, 0.7, 0, 0.6); c.quadraticCurveTo(0.45, 0.7, 0.55, 0.15);
  c.stroke();
  c.beginPath(); c.arc(0, -0.85, 0.15, 0, TAU); c.stroke();
  c.restore();
}

/** Can göstergesi / ikon için baş */
export function drawPopeyeHead(c) {
  c.save();
  c.scale(0.74, 0.74);
  c.translate(-0.14, -0.02);
  drawPopeye(c, { smoke: false });
  c.restore();
}

/** Ölüm: Popeye döner, küçülür, başının üstünde yıldızlar */
export function drawPopeyeDying(c, k, t) {
  c.save();
  c.rotate(k * TAU * 1.5);
  const s = 1 - Math.max(0, k - 0.55) * 1.8;
  c.scale(Math.max(0.05, s), Math.max(0.05, s));
  drawPopeye(c, { smoke: false });
  c.restore();
  for (let i = 0; i < 3; i++) {
    const a = t * 5 + (i * TAU) / 3;
    star(c, Math.cos(a) * 0.45, -0.6 + Math.sin(a) * 0.15, 0.1, 0.045, 5, a, '#ffe14a', LW * 0.7);
  }
}
