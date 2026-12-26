// Oyun kuralları: bölüm kurulumu, yaprak / ıspanak, düşman modları, çarpışma, puan, ölüm, devam, güçler.

import {
  MAZE, PLAYER, SCORE, ENEMY_SPECS, STAGES_PER_WORLD, normalizeLevel, BOOST_SPECS, AD_TIER, DROP_TIME,
  levelSpec, dropFor,
} from './config.js';
import { Maze, FLOOR, rng } from './maze.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { wrapDist } from './actor.js';
import { BoostManager } from './boosts.js';

export const LEAF = 1, CAN = 2;
const mazeCache = new Map();

export class Game {
  constructor({ save, audio, input, render, ui }) {
    Object.assign(this, { save, audio, input, render, ui });
    this.inLevel = false;
    this.paused = false;
    this.state = 'menu';
    this.boosts = new BoostManager();
    this.fx = [];          // ekranda uçan puan yazıları vb.
  }

  // ==================== akış ====================
  startLives(){return Math.min(PLAYER.maxLives,PLAYER.lives+this.save.economy.rank('heart'));}
  startRun(levelNo, score = 0, lives = this.startLives()) {
    this.score = score;
    this.lives = lives;
    this.nextLife = score < SCORE.extraLifeFirst ? SCORE.extraLifeFirst
      : SCORE.extraLifeFirst + Math.ceil((score - SCORE.extraLifeFirst + 1) / SCORE.extraLifeEvery) * SCORE.extraLifeEvery;
    this.boosts.clear();
    this.loadLevel(levelNo);
  }

  loadLevel(n) {
    n = normalizeLevel(n);
    this.levelNo = n;
    this.spec = levelSpec(n);
    const W = this.spec.world;
    const key = `${W.seed}:${W.open}`;
    if (!mazeCache.has(key)) {
      mazeCache.set(key, new Maze(W.seed, W.open));
      if (mazeCache.size>24) mazeCache.delete(mazeCache.keys().next().value);
    }
    this.maze = mazeCache.get(key);
    this.rnd = rng(n * 977 + 5);
    // yapraklar: evin halkası, tünel ağızları ve başlangıç karesi hariç her koridor
    const { W: MW, H: MH } = this.maze;
    this.leaves = new Uint8Array(MW * MH);
    let count = 0;
    const R = MAZE.ring;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      if (this.maze.get(x, y) !== FLOOR) continue;
      if (x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1) continue;
      if (y === MAZE.tunnelY && (x < 2 || x > MW - 3)) continue;
      if (x === MAZE.start.x && y === MAZE.start.y) continue;
      this.leaves[y * MW + x] = LEAF;
      count++;
    }
    for (const [x, y] of MAZE.powerSpots) { if (this.leaves[y * MW + x] === LEAF) count--; this.leaves[y * MW + x] = CAN; }
    this.leavesTotal = count;
    this.leavesLeft = count;
    this.leavesEaten = 0;
    this.levelStartScore = this.score;
    this.stageGold=0;this.stageDoubled=false;
    this.bonusShown = 0;
    this.dropDone = false;
    this.boosts.onStageStart(n);
    if(this.save.economy.rank('shield')&&!this.boosts.has('shield'))this.boosts.grant('shield','stage',n,1);
    this.render.setLevel(this);
    this.save.setCheckpoint({ level: n, score: this.score, lives: this.lives });
    this._resetActors();
    this.inLevel = true;
    this.paused = false;
    this.ui.onLevelStart(this);
    this.audio.music(`w${this.spec.w % 4}`);
  }

  /** Oyuncu ve düşmanlar başlangıç yerine (yapraklar kalır) */
  _resetActors() {
    this.player = new Player(this.maze);
    this.enemies = ENEMY_SPECS.map((s, i) => new Enemy(this.maze, s, i, this.rnd));
    this.mode = 'scatter';
    this.modeIdx = 0;
    this.modeT = this.spec.modes[0];
    this.powerT = 0;
    this.chain = 0;
    this.eatenThisPower = 0;
    this.houseT = 0;
    this.sinceLeaf = 0;
    this.bonus = null;
    this.drop = null;
    this.freezeT = 0;
    this.invulnT = PLAYER.invuln;
    this.state = 'intro';
    this.stateT = 1.7;
    this.fx.length = 0;
    this.deadT = 0;
  }

  toMenu() {
    this.inLevel = false;
    this.state = 'menu';
  }

  // ==================== güncelleme ====================
  update(dt) {
    if (!this.inLevel || this.paused) return;
    for (const f of this.fx) f.t -= dt;
    if (this.fx.length && this.fx[0].t <= 0) this.fx = this.fx.filter((f) => f.t > 0);
    switch (this.state) {
      case 'intro':
        if ((this.stateT -= dt) <= 0) this.state = 'play';
        this.audio.setMoving(false);
        return;
      case 'dying':
        this.deadT += dt;
        if ((this.stateT -= dt) <= 0) this._afterDeath();
        return;
      case 'clear':
        if ((this.stateT -= dt) <= 0) this._finishLevel();
        return;
      case 'over':
      case 'done':
        return;
      default: break;
    }
    if (this.freezeT > 0) { this.freezeT -= dt; return; }
    this._tickPlay(dt);
  }

  _tickPlay(dt) {
    const L = this.spec;
    this.boosts.tick(dt);
    if (this.invulnT > 0) this.invulnT -= dt;
    // dağılma / kovalama sırası (güç sürerken saat durur)
    if (this.powerT > 0) {
      this.powerT -= dt;
      if (this.powerT <= 0) { this.powerT = 0; for (const e of this.enemies) e.fright = false; this.audio.music(`w${L.w % 4}`); }
    } else if (this.modeIdx < L.modes.length) {
      this.modeT -= dt;
      if (this.modeT <= 0) {
        this.modeIdx++;
        this.mode = this.mode === 'scatter' ? 'chase' : 'scatter';
        this.modeT = this.modeIdx < L.modes.length ? L.modes[this.modeIdx] : Infinity;
        for (const e of this.enemies) if (e.state === 'walk' && !e.fright) e.flip = true;
      }
    }
    // Popeye
    const p = this.player;
    const sp = (this.powerT > 0 ? L.playerPower : L.player) * this.boosts.val('speed') * (1+.03*this.save.economy.rank('speed'));
    p.update(dt, sp, this.input.dir);
    this.audio.setMoving(p.moving);
    this._eatAt(p.tx, p.ty);
    const mag = this.boosts.val('magnet');
    if (mag > 0) this._magnet(mag);
    // ev zamanlayıcısı
    this.houseT += dt;
    this.sinceLeaf += dt;
    for (const e of this.enemies) e.update(dt, this);
    this._collide();
    this._bonusTick(dt);
    if (this.leavesLeft <= 0 && this.state === 'play') {
      this.state = 'clear';
      this.stateT = 1.8;
      this.audio.setMoving(false);
      this.audio.stopMusic();
      this.audio.play('clear');
    }
  }

  /** Evdeki düşman çıkabilir mi: sırası gelenler, süre ya da yaprak eşiği dolunca */
  canRelease(e) {
    const r = e.spec.release, mul = this.spec.releaseMul;
    // önündeki evde bekliyorsa onu bekler
    for (const o of this.enemies) if (o.index < e.index && o.state === 'house') return false;
    if (this.houseT >= r.t * mul) return true;
    if (this.leavesEaten >= Math.round(r.leaves * mul)) return true;
    if (this.sinceLeaf > 4.5) { this.sinceLeaf = 0; return true; } // Popeye uzun süre yemezse sıradaki çıkar
    return false;
  }

  onEnemyRevived() { this.audio.play('ghost', 0.4, 1.4); }

  _eatAt(x, y) {
    const i = y * this.maze.W + x, v = this.leaves[i];
    if (!v) return;
    this.leaves[i] = 0;
    this.render.eraseLeaf(x, y);
    this.sinceLeaf = 0;
    if (v === LEAF) {
      this.leavesLeft--;
      this.leavesEaten++;
      this._add(SCORE.leaf);
      this.audio.chomp();
    } else {
      this._add(SCORE.can);
      this._power();
    }
  }

  _magnet(r) {
    const p = this.player, W = this.maze.W, R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = this.maze.wrapX(p.tx + dx), y = p.ty + dy;
      if (y < 0 || y >= this.maze.H) continue;
      if (this.leaves[y * W + x] === LEAF) {
        this.render.flyLeaf(x, y, p);
        this._eatAt(x, y);
      }
    }
  }

  _power() {
    this.powerT = this.spec.frightTime * this.boosts.val('longcan') + .6*this.save.economy.rank('longcan');
    this.chain = 0;
    this.eatenThisPower = 0;
    for (const e of this.enemies) e.scare();
    this.audio.play('pickup', 0.8);
    this.audio.music('power');
  }

  get powerFlash() { return this.powerT > 0 && this.powerT < 2.0; }

  _collide() {
    const p = this.player, W = this.maze.W;
    for (const e of this.enemies) {
      if (wrapDist(p, e, W) > PLAYER.hit) continue;
      if (e.edible) {
        const pts = SCORE.enemy[Math.min(this.chain, SCORE.enemy.length - 1)];
        this.chain++;
        this.eatenThisPower++;
        this._add(pts);
        this.fx.push({ kind: 'pts', x: e.x, y: e.y, v: pts * this.boosts.val('score2'), t: 1.1 });
        e.state = 'eaten';
        e.fright = false;
        this.freezeT = 0.45;
        this.audio.play('squash', 0.9);
        if (this.eatenThisPower === 4) { this._add(SCORE.allFour); this.ui.toast('allFour'); }
        if (!this.dropDone) { this.dropDone = true; this._spawnDrop(e); }
        return;
      }
      if (e.dangerous && this.invulnT <= 0) {
        if (this.boosts.useShield()) {
          this.audio.play('shield');
          e.state = 'eaten';
          this.invulnT = 1.2;
          this.fx.push({ kind: 'shield', x: p.x, y: p.y, t: 0.8 });
          return;
        }
        this._die();
        return;
      }
    }
    // ödül ve düşen güç
    if (this.bonus && wrapDist(p, this.bonus, W) < 0.7) {
      const v = this.spec.world.itemScore;
      this._add(v);
      this.fx.push({ kind: 'pts', x: this.bonus.x, y: this.bonus.y, v: v * this.boosts.val('score2'), t: 1.3 });
      this.bonus = null;
      this.audio.play('treat');
    }
    if (this.drop && wrapDist(p, this.drop, W) < 0.75) {
      this.boosts.grant(this.drop.id, DROP_TIME, this.levelNo, this.drop.tier);
      this.ui.toastBoost(this.drop.id);
      this.drop = null;
      this.audio.play('pickup');
    }
  }

  _spawnDrop(e) {
    const d = dropFor(this.levelNo);
    // düşman nerede yendiyse en yakın koridor karesine bırakılır
    this.drop = { id: d.id, tier: d.tier, x: e.tx, y: e.ty, t: 9 };
  }

  _bonusTick(dt) {
    const L = this.spec;
    if (this.bonus && (this.bonus.t -= dt) <= 0) this.bonus = null;
    if (this.drop && (this.drop.t -= dt) <= 0) this.drop = null;
    if (this.bonusShown < L.bonusAt.length && this.leavesEaten >= this.leavesTotal * L.bonusAt[this.bonusShown]) {
      this.bonusShown++;
      this.bonus = { x: MAZE.bonus.x, y: MAZE.bonus.y, t: L.bonusTime, item: L.world.item };
    }
  }

  _add(pts) {
    this.score += Math.round(pts * this.boosts.val('score2'));
    if (this.score >= this.nextLife) {
      this.nextLife += SCORE.extraLifeEvery;
      if (this.lives < PLAYER.maxLives) { this.lives++; this.ui.toast('extraLife'); this.audio.play('life'); }
    }
    this.save.setHiScore(this.score);
  }

  _die() {
    this.state = 'dying';
    this.stateT = 1.7;
    this.deadT = 0;
    this.audio.stopMusic();
    this.audio.setMoving(false);
    this.audio.play('die');
  }

  _afterDeath() {
    this.lives--;
    if (this.lives <= 0) {
      this.state = 'over';
      this.audio.play('gameover');
      this.save.setCheckpoint({ level: this.levelNo, score: this.levelStartScore, lives: this.startLives() });
      this.ui.showGameOver(this);
      return;
    }
    this._resetActors();
    this.audio.music(`w${this.spec.w % 4}`);
    this.ui.onRespawn(this);
  }

  _finishLevel() {
    if(this.state==='done')return;
    this.state = 'done';
    this.save.levelDone(this.levelNo, this.score - this.levelStartScore);
    this.stageGold=Math.min(180,25+Math.floor(Math.max(0,this.score-this.levelStartScore)/250));
    this.save.economy.earn(this.stageGold);
    this.save.setCheckpoint({ level: this.levelNo + 1, score: this.score, lives: this.lives });
    this.ui.showClear(this);
  }

  // ==================== reklam karşılıkları ====================
  grantAdBoost(id, long) {
    if (BOOST_SPECS[id].instant) {
      if (id === 'life' && this.lives < PLAYER.maxLives) { this.lives++; this.audio.play('life'); }
      return;
    }
    this.boosts.grant(id, long ? 'stage' : 'short', this.levelNo, AD_TIER);
  }

  /** Uzun reklam: öldüğün yerden aynen devam (yapraklar duruyor) */
  reviveHere() {
    this.lives = 1;
    this._resetActors();
    this.audio.music(`w${this.spec.w % 4}`);
    this.ui.onRespawn(this);
    this.save.setCheckpoint({ level: this.levelNo, score: this.levelStartScore, lives: 1 });
  }

  /** Kısa reklam: bölümün başından 1 canla */
  restartStage() {
    this.score = this.levelStartScore;
    this.lives = 1;
    this.loadLevel(this.levelNo);
  }

  /** Reklamsız: dünyanın ilk bölümünden sıfırdan */
  restartWorld() {
    const first = Math.floor((this.levelNo - 1) / STAGES_PER_WORLD) * STAGES_PER_WORLD + 1;
    this.startRun(first);
  }

  retryFree(){this.startRun(this.levelNo,this.levelStartScore,this.startLives());}

  doubleStageScore() {
    if(this.state!=='done'||this.stageDoubled)return false;this.stageDoubled=true;
    this.score += this.score - this.levelStartScore;
    this.save.economy.earn(this.stageGold);
    this.save.setHiScore(this.score);
    this.save.levelDone(this.levelNo, this.score - this.levelStartScore);
    this.save.setCheckpoint({ level: this.levelNo + 1, score: this.score, lives: this.lives });
    return true;
  }

  nextLevel() {
    this.loadLevel(this.levelNo + 1);
  }
}

