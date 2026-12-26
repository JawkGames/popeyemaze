// Ses: assets/sounds içindeki OGG efektler + kodla çalınan özgün müzikler (adım sıralayıcı) + kodla yaprak yeme sesi.
// Ses düğmesi: 1. dokunuş müziği kapatır, 2. dokunuş efektleri de kapatır, 3. dokunuş hepsini açar.

const SOUNDS = ['pop', 'gem', 'pickup', 'die', 'clear', 'gameover', 'click', 'life', 'shield', 'treat', 'warp', 'ghost', 'victory', 'squash'];

// Özgün ezgiler. lead: sekizlik notalar (MIDI, 0 = sus), bass: dörtlük notalar. gated: yalnızca yürürken çalar.
const TUNES = {
  menu: { bpm: 118, gated: false,
    lead: [72, 0, 76, 79, 81, 79, 76, 72, 74, 0, 77, 81, 79, 0, 76, 0, 72, 76, 79, 84, 83, 79, 76, 79, 77, 74, 71, 74, 72, 0, 0, 0],
    bass: [48, 55, 48, 55, 53, 57, 55, 50, 48, 55, 52, 55, 53, 50, 43, 48] },
  w0: { bpm: 132, gated: false, vol: 0.6,
    lead: [67, 0, 72, 0, 72, 74, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0, 65, 0, 69, 0, 72, 0, 74, 72, 71, 0, 67, 0, 69, 71, 72, 0],
    bass: [48, 55, 48, 55, 53, 60, 53, 60, 41, 48, 41, 48, 43, 50, 43, 50] },
  w1: { bpm: 138, gated: false, vol: 0.6,
    lead: [69, 72, 76, 72, 74, 0, 72, 69, 67, 71, 74, 71, 72, 0, 69, 0, 69, 72, 76, 79, 77, 76, 74, 72, 71, 72, 74, 71, 69, 0, 0, 0],
    bass: [45, 52, 45, 52, 43, 50, 43, 50, 41, 48, 41, 48, 40, 47, 40, 47] },
  w2: { bpm: 128, gated: false, vol: 0.6,
    lead: [62, 0, 66, 69, 74, 0, 69, 66, 64, 0, 67, 71, 76, 0, 71, 67, 66, 69, 74, 78, 76, 74, 71, 69, 67, 66, 64, 66, 62, 0, 0, 0],
    bass: [38, 45, 38, 45, 40, 47, 40, 47, 43, 50, 43, 50, 45, 52, 45, 52] },
  w3: { bpm: 142, gated: false, vol: 0.6,
    lead: [64, 0, 67, 71, 76, 74, 71, 67, 69, 0, 72, 76, 74, 0, 71, 0, 64, 67, 71, 76, 75, 71, 67, 71, 69, 66, 63, 66, 64, 0, 0, 0],
    bass: [40, 47, 40, 47, 45, 52, 45, 52, 47, 54, 47, 54, 40, 47, 40, 47] },
  power: { bpm: 176, gated: false,
    lead: [72, 79, 76, 79, 72, 79, 76, 79, 74, 81, 77, 81, 74, 81, 77, 81, 76, 83, 79, 83, 76, 83, 79, 83, 77, 84, 81, 84, 79, 86, 83, 86],
    bass: [48, 48, 50, 50, 52, 52, 53, 55, 48, 48, 50, 50, 52, 52, 55, 55] },
};

const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.raw = new Map();
    this.buffers = new Map();
    this.track = null;
    this.tempo = 1;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.moving = false;
    this.hidden = false;
  }

  /** Efekt dosyalarını indirir; her dosyada onProgress(0..1) çağrılır */
  async preload(onProgress) {
    let done = 0;
    await Promise.all(SOUNDS.map(async (name) => {
      try {
        const res = await fetch(`./assets/sounds/${name}.ogg`);
        if (res.ok) this.raw.set(name, await res.arrayBuffer());
      } catch (_) { /* ses inemezse oyun sessiz devam eder */ }
      done++;
      if (onProgress) onProgress(done / SOUNDS.length);
    }));
    if (this.ctx) this._decode();
  }

  _decode() {
    for (const [name, ab] of this.raw) {
      if (this.buffers.has(name)) continue;
      this.buffers.set(name, null);
      try {
        this.ctx.decodeAudioData(ab.slice(0), (buf) => this.buffers.set(name, buf), () => {});
      } catch (_) { /* yok say */ }
    }
  }

  /** İlk dokunuşta ses motorunu açar */
  unlock() {
    if (this.hidden||this.adPaused) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
      this.applyVolumes();
      this._decode();
    }
    if (!this.hidden&&!this.adPaused&&this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.track && !this.timer) this._start();
  }

  applyVolumes() {
    if (!this.ctx) return;
    this.sfxGain.gain.value = this.settings.muted||this.hidden||this.adPaused ? 0 : 0.9;
    this.musicGain.gain.value = this.settings.muted || this.settings.musicOff || this.hidden || this.adPaused ? 0 : 0.55;
  }

  /** 0 = hepsi açık, 1 = müzik kapalı, 2 = hepsi kapalı */
  get soundState() { return this.settings.muted ? 2 : this.settings.musicOff ? 1 : 0; }

  cycleSound() {
    const s = (this.soundState + 1) % 3;
    this.settings.musicOff = s >= 1;
    this.settings.muted = s === 2;
    this.applyVolumes();
    return s;
  }

  setBackground(hidden){this.hidden=hidden;this._syncSuspension();}
  setAdPaused(paused){this.adPaused=Boolean(paused);this._syncSuspension();}
  _syncSuspension(){
    if(!this.ctx)return;
    this.applyVolumes();
    try{const p=this.hidden||this.adPaused?this.ctx.suspend():this.ctx.resume();p?.catch?.(()=>{});}catch{}
  }

  play(name, vol = 1, rate = 1) {
    if (!this.ctx || this.settings.muted || this.hidden || this.adPaused) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxGain);
    src.start();
  }

  /** Yaprak yeme: iki perdeli kısa "hap-hap" (kodla, dosya yok) */
  chomp() {
    if (!this.ctx || this.settings.muted || this.hidden || this.adPaused || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (now - (this._chompAt || 0) < 0.07) return;
    this._chompAt = now;
    this._chompHi = !this._chompHi;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'triangle';
    const f0 = this._chompHi ? 520 : 380;
    o.frequency.setValueAtTime(f0, now);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.55, now + 0.08);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(now);
    o.stop(now + 0.1);
  }

  // ---------- müzik ----------
  music(key, tempo = 1) {
    if (this.track === key && this.timer) { this.tempo = tempo; return; }
    this.stopMusic();
    this.track = key;
    this.tempo = tempo;
    this.step = 0;
    if (this.ctx) this._start();
  }

  stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.track = null;
  }

  setMoving(on) { this.moving = on; }

  _start() {
    this.nextTime = this.ctx.currentTime + 0.05;
    this.timer = setInterval(() => this._tick(), 50);
  }

  _tick() {
    const tune = TUNES[this.track], ctx = this.ctx;
    if (!tune || !ctx || this.hidden || this.adPaused || ctx.state !== 'running') return;
    const stepDur = 60 / (tune.bpm * this.tempo) / 2;
    if (tune.gated && !this.moving) { this.nextTime = ctx.currentTime + 0.03; return; }
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.02;
    while (this.nextTime < ctx.currentTime + 0.14) {
      const i = this.step % tune.lead.length;
      const tv = tune.vol || 1;
      if (tune.lead[i]) this._note(tune.lead[i], this.nextTime, stepDur * 0.9, 'square', 0.085 * tv);
      if (i % 2 === 0 && tune.bass[(i / 2) % tune.bass.length]) this._note(tune.bass[(i / 2) % tune.bass.length], this.nextTime, stepDur * 1.7, 'triangle', 0.2);
      if (i % 4 === 2) this._hat(this.nextTime);
      this.step++;
      this.nextTime += stepDur;
    }
  }

  _note(midi, at, dur, type, vol) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq(midi);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  _hat(at) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(1800, at);
    o.frequency.exponentialRampToValueAtTime(300, at + 0.04);
    g.gain.setValueAtTime(0.03, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(at);
    o.stop(at + 0.06);
  }
}
