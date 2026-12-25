// Ortak kare üstü hareket: Popeye ve düşmanlar aynı kodla yürür.
// Konum kare biriminde (kare merkezi tam sayı). Dönüşler yalnız kare merkezinde yapılır; geri dönüş her an serbest.

import { DX, DY, OPP } from './config.js';

const EPS = 1e-6;

export class Actor {
  constructor(maze) {
    this.maze = maze;
    this.x = 0; this.y = 0;
    this.dir = 3;     // hareket yönü
    this.face = 3;    // çizimde baktığı yön
    this.moving = false;
  }

  place(x, y, dir = 3) {
    this.x = x; this.y = y; this.dir = dir; this.face = dir; this.moving = false;
  }

  get tx() { return this.maze.wrapX(Math.round(this.x)); }
  get ty() { return Math.round(this.y); }

  /** Kare merkezinde mi */
  atCenter() { return Math.abs(this.x - Math.round(this.x)) < EPS && Math.abs(this.y - Math.round(this.y)) < EPS; }

  /** Yön değiştir (geri dönüş merkez beklemez) */
  reverse() { this.dir = OPP[this.dir]; }

  /**
   * dist kadar ilerler. Her kare merkezinde decide(actor, tx, ty) çağrılır:
   * actor.dir'i ayarlar ve gidilebiliyorsa true, durmak gerekiyorsa false döner.
   */
  advance(dist, decide) {
    let guard = 12;
    this.moving = false;
    while (dist > EPS && guard-- > 0) {
      const cx = Math.round(this.x), cy = Math.round(this.y);
      const along = DX[this.dir] * (this.x - cx) + DY[this.dir] * (this.y - cy);
      let to;
      if (Math.abs(along) < EPS) {
        this.x = cx; this.y = cy;
        if (!decide(this, this.maze.wrapX(cx), cy)) break;
        to = 1;
      } else to = along < 0 ? -along : 1 - along;
      const m = Math.min(dist, to);
      this.x += DX[this.dir] * m;
      this.y += DY[this.dir] * m;
      dist -= m;
      this.moving = true;
      if (Math.abs(m - to) < EPS) { this.x = Math.round(this.x); this.y = Math.round(this.y); }
      this._wrap();
    }
    if (this.moving && DX[this.dir] !== 0) this.face = this.dir;
    else if (this.moving) this.face = this.dir;
  }

  _wrap() {
    const W = this.maze.W;
    if (this.x < -0.5) this.x += W;
    else if (this.x > W - 0.5) this.x -= W;
  }

  /** Bir noktaya önce yatay sonra dikey düz gider (ev içi / kapı); vardıysa true */
  glide(tx, ty, dist) {
    if (Math.abs(this.x - tx) > EPS) {
      const d = Math.sign(tx - this.x), m = Math.min(dist, Math.abs(tx - this.x));
      this.x += d * m; dist -= m;
      this.dir = d > 0 ? 1 : 3; this.face = this.dir;
    }
    if (dist > EPS && Math.abs(this.y - ty) > EPS) {
      const d = Math.sign(ty - this.y), m = Math.min(dist, Math.abs(ty - this.y));
      this.y += d * m;
      this.dir = d > 0 ? 2 : 0; this.face = this.dir;
    }
    return Math.abs(this.x - tx) < EPS && Math.abs(this.y - ty) < EPS;
  }
}

/** Kare uzaklığı (tünel sarmalı dikkate alınır) */
export function wrapDist(a, b, W) {
  let dx = Math.abs(a.x - b.x);
  dx = Math.min(dx, W - dx);
  return Math.hypot(dx, a.y - b.y);
}
