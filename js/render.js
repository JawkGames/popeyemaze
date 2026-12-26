// Çizim: sabit labirent katmanı + yaprak katmanı (yenince silinir) + her karede karakterler ve efektler.
// Labirent ekranın ortasında, yüksekliği doldurur; iki yanda HUD ve dokunmatik tuşlara yer kalır.

import { MAZE, DX } from './config.js';
import { THEMES } from './cizim/tema.js';
import { drawMaze } from './cizim/duvar.js';
import { drawPopeye, drawPopeyeDying } from './cizim/popeye.js';
import { drawEnemy } from './cizim/dusmanlar.js';
import { drawLeaf, drawCan, drawItem, drawBoostIcon } from './cizim/nesneler.js';
import { drawCover } from './cizim/sahne.js';
import { prep, text, TAU } from './cizim/lib.js';
import { heroFrame,foeFrame,propFrame,harborScene,menuScene,setSuit } from './artpack.js';

const SPRITE = 1.55; // karakterler koridordan biraz büyük çizilir

export class Render {
  constructor(canvas) {
    this.cv = canvas;
    this.c = canvas.getContext('2d');
    this.static = document.createElement('canvas');
    this.leafLayer = document.createElement('canvas');
    this.game = null;
    this.flies = [];
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.cv.width = Math.round(this.w * dpr);
    this.cv.height = Math.round(this.h * dpr);
    if (this.game) this.setLevel(this.game);
  }

  /** Labirent yerleşimi: yüksekliği doldurur, genişlikte iki yana pay bırakır */
  _layout(m) {
    const portrait = this.h > this.w;
    const T = Math.floor(Math.min((this.h * (portrait ? 0.7 : 0.97)) / m.H, (this.w * (portrait ? 0.98 : 0.74)) / m.W) * this.dpr);
    this.T = Math.max(6, T);
    this.ox = Math.round((this.cv.width - m.W * this.T) / 2);
    this.oy = Math.round((this.cv.height - m.H * this.T) / 2);
  }

  setLevel(g) {
    this.game = g;
    const m = g.maze;
    this._layout(m);
    this.theme = THEMES[g.spec.world.theme];
    const T = this.T;
    for (const cv of [this.static, this.leafLayer]) { cv.width = m.W * T; cv.height = m.H * T; }
    const sc = this.static.getContext('2d');
    drawMaze(sc, m, T, this.theme, g.spec.world.seed);
    // yaprak katmanı
    const lc = this.leafLayer.getContext('2d');
    lc.clearRect(0, 0, m.W * T, m.H * T);
    prep(lc);
    for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
      if (g.leaves[y * m.W + x] !== 1) continue;
      lc.save();
      lc.translate((x + 0.5) * T, (y + 0.5) * T);
      lc.scale(T, T);
      if(!propFrame(lc,'leaf',0,0,.55))drawLeaf(lc, this.theme.leaf, ((x * 7 + y * 3) % 5) * 0.35 - 0.7);
      lc.restore();
    }
    this.flies.length = 0;
  }

  eraseLeaf(x, y) {
    const T = this.T;
    this.leafLayer.getContext('2d').clearRect(x * T, y * T, T, T);
  }

  flyLeaf(x, y, p) { this.flies.push({ x, y, p, t: 0 }); }

  /** Karakteri kare merkezine yerleştirip kare biriminde çizer */
  _at(x, y, scale, fn) {
    const c = this.c, T = this.T;
    c.save();
    c.translate(this.ox + (x + 0.5) * T, this.oy + (y + 0.5) * T);
    c.scale(T * scale, T * scale);
    fn(c);
    c.restore();
  }

  draw(g) {
    const c = this.c, T = this.T, m = g.maze, th = this.theme, now = performance.now() / 1000;
    prep(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = th.edge;
    c.fillRect(0, 0, this.cv.width, this.cv.height);
    harborScene(c,this.cv.width,this.cv.height);
    c.fillStyle='rgba(10,39,67,.63)';c.fillRect(0,0,this.cv.width,this.cv.height);
    // labirent çevresinde tema gölgesi
    const gr = c.createLinearGradient(0, 0, 0, this.cv.height);
    gr.addColorStop(0, th.sky[0]);
    gr.addColorStop(1, th.sky[1]);
    c.globalAlpha = 0.25;
    c.fillStyle = gr;
    c.fillRect(0, 0, this.cv.width, this.cv.height);
    c.globalAlpha = 1;
    // bölüm bitti: duvarlar yanıp söner
    if (g.state === 'clear' && Math.floor(g.stateT * 6) % 2 === 0) c.globalAlpha = 0.55;
    c.drawImage(this.static, this.ox, this.oy);
    c.globalAlpha = 1;
    c.drawImage(this.leafLayer, this.ox, this.oy);
    // tünel ağızları yanlardan kararır
    for (const side of [0, 1]) {
      const x = side ? this.ox + m.W * T - T * 1.5 : this.ox;
      const lg = c.createLinearGradient(x, 0, x + T * 1.5, 0);
      lg.addColorStop(side ? 0 : 1, 'rgba(0,0,0,0)');
      lg.addColorStop(side ? 1 : 0, th.edge);
      c.fillStyle = lg;
      c.fillRect(x, this.oy + (MAZE.tunnelY - 0.5) * T, T * 1.5, T * 2);
    }
    // ıspanak konserveleri
    const pulse = (Math.sin(now * 6) + 1) / 2;
    for (const [x, y] of MAZE.powerSpots) if (g.leaves[y * m.W + x] === 2) this._at(x, y, 1.15, (cc) => {if(!propFrame(cc,'can',0,0,.88+pulse*.12))drawCan(cc,pulse);});
    // ödül ve düşen güç
    if (g.bonus && (g.bonus.t > 2 || Math.floor(now * 8) % 2)) this._at(g.bonus.x, g.bonus.y, 1.3, (cc) => {if(!propFrame(cc,g.bonus.item,0,0,.82))drawItem(cc,g.bonus.item);});
    if (g.drop && (g.drop.t > 2 || Math.floor(now * 8) % 2)) {
      this._at(g.drop.x, g.drop.y, 1.25, (cc) => {
        cc.fillStyle = 'rgba(255,240,150,0.55)';
        cc.beginPath(); cc.arc(0, 0, 0.42 + pulse * 0.05, 0, TAU); cc.fill();
        if(g.drop.id!=='shield'||!propFrame(cc,'shield',0,0,.85))drawBoostIcon(cc,g.drop.id);
      });
    }
    // mıknatısla uçan yapraklar
    for (const f of this.flies) {
      f.t += 1 / 60 * 5;
      const k = Math.min(1, f.t);
      this._at(f.x + (f.p.x - f.x) * k, f.y + (f.p.y - f.y) * k, 1 - k * 0.6, (cc) => {if(!propFrame(cc,'leaf',0,0,.55))drawLeaf(cc,th.leaf,f.t*6);});
    }
    if (this.flies.length && this.flies[0].t >= 1) this.flies = this.flies.filter((f) => f.t < 1);
    // düşmanlar
    const flash = g.powerFlash && Math.floor(now * 7) % 2 === 0;
    const hide = g.state === 'dying' && g.deadT > 0.4;
    if (!hide) for (const e of g.enemies) {
      this._at(e.x, e.y, SPRITE, (cc) => {
        if (DX[e.face] < 0) cc.scale(-1, 1);
        const eaten=e.state==='eaten'||e.state==='enter';
        const v=['brute','sneak','hook','grump'].indexOf(e.spec.id), scared=e.fright&&!eaten;
        cc.save();if(scared){cc.globalAlpha=flash?.55:1;const ring=cc.createRadialGradient(0,0,.08,0,0,.6);ring.addColorStop(0,'#89e7ff99');ring.addColorStop(1,'#1bafff00');cc.fillStyle=ring;cc.fillRect(-.6,-.6,1.2,1.2);}
        if(eaten||!foeFrame(cc,v<0?0:v,scared?'scared':'run',Math.floor(e.anim*5),0,0,1,1))drawEnemy(cc,e.spec.id,{face:DX[e.face]<0?1:e.face,anim:e.anim,fright:scared,flash:scared&&flash,eaten});
        cc.restore();
      });
    }
    // Popeye
    const p = g.player;
    setSuit(g.save.economy.suit);
    if (g.state === 'dying') {
      this._at(p.x, p.y, SPRITE, (cc) => {const k=Math.min(1,g.deadT/1.5);cc.globalAlpha=1-k*.7;cc.rotate(k*.45);if(!heroFrame(cc,'die',0,0,0,1,1))drawPopeyeDying(cc,k,now);});
    } else if (!(g.invulnT > 0 && g.state === 'play' && Math.floor(now * 12) % 2 === 0)) {
      this._at(p.x, p.y, SPRITE, (cc) => {
        if (DX[p.dir] !== 0) p.hface = DX[p.dir];
        if ((p.hface ?? -1) < 0) cc.scale(-1, 1);
        const tilt = p.dir === 0 ? -0.35 : p.dir === 2 ? 0.35 : 0;
        if(!heroFrame(cc,p.moving?'run':g.powerT>0?'win':'stand',Math.floor(now*9),0,0,1,1))drawPopeye(cc,{chew:p.chew,power:g.powerT>0,t:now,tilt});
      });
    }
    if(g.powerT>0)this._at(p.x,p.y,1,(cc)=>{cc.strokeStyle='#a0ff65';cc.lineWidth=.065;cc.globalAlpha=.7+Math.sin(now*8)*.15;cc.beginPath();cc.arc(0,0,.77,0,TAU);cc.stroke();});
    if (g.boosts.has('shield')) this._at(p.x, p.y, 1, (cc) => {
      cc.strokeStyle = 'rgba(120,190,255,0.8)'; cc.lineWidth = 0.07;
      cc.beginPath(); cc.arc(0, 0, 0.78, 0, TAU); cc.stroke();
    });
    // puan yazıları
    for (const f of g.fx) {
      if (f.kind !== 'pts') continue;
      this._at(f.x, f.y - (1.1 - f.t) * 0.6, 1, (cc) => text(cc, String(f.v), 0, 0, 0.5, '#7fe9ff', { stroke: '#10202a', lw: 0.1 }));
    }
    // gece: Popeye'nin feneri kadar görülür
    if (g.spec.world.dark) this._dark(g, p);
  }

  _dark(g, p) {
    const c = this.c, T = this.T;
    const cx = this.ox + (p.x + 0.5) * T, cy = this.oy + (p.y + 0.5) * T;
    const r = T * (g.powerT > 0 ? 7 : 4.6);
    const rg = c.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
    rg.addColorStop(0, 'rgba(4,6,18,0)');
    rg.addColorStop(1, 'rgba(4,6,18,0.93)');
    c.fillStyle = rg;
    c.fillRect(0, 0, this.cv.width, this.cv.height);
  }

  drawMenu(t) {
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    prep(c);
    if(!menuScene(c,this.cv.width,this.cv.height,t))drawCover(c,this.cv.width,this.cv.height,t,false);
  }
}

