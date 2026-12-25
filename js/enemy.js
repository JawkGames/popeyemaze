// Korsan çetesi: dört düşman, her biri ENEMY_SPECS'teki ai türüyle hedef seçer.
// Durumlar: house (evde bekler) → leave (kapıdan çıkar) → walk (dağılma/kovalama) ↔ eaten (eve döner) → enter.
// Korkma (fright) ayrı bayraktır: ıspanak yenince evin dışındaki herkes korkar.

import { DX, DY, OPP, MAZE, ENEMY } from './config.js';
import { Actor } from './actor.js';
import { FLOOR } from './maze.js';

// Kavşakta yön seçerken eşitlik sırası: yukarı, sol, aşağı, sağ
const PREF = [0, 3, 2, 1];

// Hedef seçiciler: (düşman, oyun) -> {x,y}
const TARGETS = {
  chase: (e, g) => ({ x: g.player.tx, y: g.player.ty }),
  ambush: (e, g) => {
    const p = g.player, d = p.dir;
    return { x: p.tx + DX[d] * 4, y: p.ty + DY[d] * 4 };
  },
  flank: (e, g) => {
    const p = g.player, d = p.dir, c = g.enemies[0];
    const px = p.tx + DX[d] * 2, py = p.ty + DY[d] * 2;
    return { x: px + (px - c.tx), y: py + (py - c.ty) };
  },
  shy: (e, g) => {
    const p = g.player;
    const far = Math.hypot(p.tx - e.tx, p.ty - e.ty) > (e.spec.shyDist || 8);
    return far ? { x: p.tx, y: p.ty } : { x: e.spec.corner[0], y: e.spec.corner[1] };
  },
};

export class Enemy extends Actor {
  constructor(maze, spec, index, rnd) {
    super(maze);
    this.spec = spec;
    this.index = index;
    this.rnd = rnd;
    this.reset();
  }

  reset() {
    const s = this.spec;
    if (s.start === 'out') { this.place(MAZE.exit.x, MAZE.exit.y, 3); this.state = 'walk'; }
    else { this.place(s.start[0], s.start[1], this.index % 2 ? 0 : 2); this.state = 'house'; }
    this.homeX = s.start === 'out' ? MAZE.inside.x : s.start[0];
    this.fright = false;
    this.bob = this.index * 0.7;
    this.flip = false;      // mod değişince bir kez geri döner
    this.anim = 0;
  }

  /** Hız (kare/sn) — oyun durumu, tünel ve güçlerle */
  speed(g) {
    const L = g.spec, slow = g.boosts.val('slow');
    if (this.state === 'eaten') return ENEMY.eatenSpeed;
    if (this.state === 'house' || this.state === 'leave' || this.state === 'enter') return ENEMY.houseSpeed;
    if (this.maze.isTunnel(this.tx, this.ty)) return L.tunnel * slow;
    if (this.fright) return L.fright * slow;
    let v = L.enemy;
    if (this.spec.ai === 'chase') {
      const left = g.leavesLeft;
      if (left <= L.elroy[1]) v *= L.elroyMul[1];
      else if (left <= L.elroy[0]) v *= L.elroyMul[0];
    }
    return v * slow;
  }

  target(g) {
    if (this.state === 'eaten') return MAZE.exit;
    if (g.mode === 'scatter' && !(this.spec.ai === 'chase' && g.leavesLeft <= g.spec.elroy[0])) return { x: this.spec.corner[0], y: this.spec.corner[1] };
    return TARGETS[this.spec.ai](this, g);
  }

  update(dt, g) {
    this.anim += dt * (this.fright ? 6 : 9);
    const v = this.speed(g) * dt;
    switch (this.state) {
      case 'house':
        this.bob += dt * 4;
        this.y = MAZE.inside.y + Math.sin(this.bob) * 0.32;
        this.face = Math.cos(this.bob) > 0 ? 2 : 0;
        if (g.canRelease(this)) this.state = 'leave';
        break;
      case 'leave':
        if (this.glide(MAZE.exit.x, this.y, v) && this.glide(MAZE.exit.x, MAZE.exit.y, v)) {
          this.state = 'walk';
          this.place(MAZE.exit.x, MAZE.exit.y, 3);
        }
        break;
      case 'enter':
        if (this.glide(MAZE.inside.x, MAZE.inside.y, v)) {
          this.fright = false;
          this.state = 'leave';
          g.onEnemyRevived(this);
        }
        break;
      default: // walk / eaten
        this.advance(v, (a, tx, ty) => this._decide(g, tx, ty));
        break;
    }
  }

  _decide(g, tx, ty) {
    if (this.state === 'eaten' && tx === MAZE.exit.x && ty === MAZE.exit.y) { this.state = 'enter'; return false; }
    if (this.flip) { this.flip = false; this.dir = OPP[this.dir]; if (this._open(tx + DX[this.dir], ty + DY[this.dir])) return true; }
    const opts = PREF.filter((d) => d !== OPP[this.dir] && this._open(tx + DX[d], ty + DY[d]));
    if (!opts.length) { this.dir = OPP[this.dir]; return this._open(tx + DX[this.dir], ty + DY[this.dir]); }
    if (this.fright && this.state === 'walk' && ENEMY.frightRandom) {
      this.dir = opts[Math.floor(this.rnd() * opts.length)];
      return true;
    }
    const t = this.target(g);
    let best = opts[0], bd = Infinity;
    for (const d of opts) {
      const nx = tx + DX[d], ny = ty + DY[d];
      const dd = (nx - t.x) ** 2 + (ny - t.y) ** 2;
      if (dd < bd - 1e-9) { bd = dd; best = d; }
    }
    this.dir = best;
    return true;
  }

  _open(x, y) { return this.maze.get(x, y) === FLOOR; }

  /** Ispanak yenince */
  scare() {
    if (this.state === 'eaten' || this.state === 'enter') return;
    this.fright = true;
    if (this.state === 'walk') this.flip = true;
  }

  /** Dışarıda yürüyor ve Popeye'ye değebilir mi */
  get dangerous() { return this.state === 'walk' && !this.fright; }
  get edible() { return this.state === 'walk' && this.fright; }
}
