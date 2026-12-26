// Popeye Maze — tüm sabitler ve tablolar tek merkezde.
// Yeni düşman = ENEMY_SPECS kaydı (+ cizim/dusmanlar.js'te renk/şapka), yeni güç = BOOST_SPECS kaydı,
// yeni dünya = WORLDS kaydı (labirent tohumu + tema). Oyun mantığı bu tabloları okur; başka yerde sayı değiştirmeye gerek yok.

import { deviceLanguage } from './lang/index.js';

// Oyun sürümü (her değişiklikte artırılır; Android sürüm adı da buradan okunur)
export const META = { surum: '0.03', ad: 'Popeye Maze' };

// ==================== REKLAM (AdMob) ====================
export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~9508356058',
  interstitialId: 'ca-app-pub-7983529419004158/2733541639',          // geçiş
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/1420459960',  // ödüllü geçiş (kısa)
  rewardedId: 'ca-app-pub-7983529419004158/2947137930',              // düz ödüllü (uzun)
  isTestMode: false,
  freeStages: 2,
  interstitialCooldown: 110, // iki geçiş reklamı arası en az (sn)
  afterRewardQuiet: 60,     // ödüllü reklamdan sonra geçiş reklamı çıkmayan süre (sn)
};

export const FIXED_DT = 1 / 60;

// ==================== LABİRENT ====================
// Labirent kodla üretilir (maze.js): düğümler tek koordinatlarda, aralarındaki kareler koridor ya da duvar olur.
// Sol-sağ ayna simetrik, çıkmaz sokak yok, hepsi birbirine bağlı.
export const MAZE = {
  W: 30, H: 18,
  step: 3,                     // iki düğüm (kavşak) arası kare sayısı: duvarlar en az 2 kare kalın
  house: { x0: 11, x1: 18, y0: 5, y1: 9, door: [14, 15] }, // ev duvarları (iç: x0+1..x1-1, y0+1..y1-1), kapı üst duvarda
  ring: { x0: 10, x1: 19, y0: 4, y1: 10 },                  // evin çevresindeki zorunlu koridor (yaprak konmaz)
  start: { x: 14, y: 13 },     // Popeye'nin doğduğu kare
  bonus: { x: 14, y: 10 },     // ödül yiyeceğin çıktığı kare (evin altı)
  exit: { x: 14, y: 4 },       // evin kapısının önü
  inside: { x: 14, y: 7 },     // yenen düşmanın dirildiği yer
  tunnelY: 7,                  // iki yandan geçilen tünel satırı
  tunnelSlow: 3,               // tünelin kenardan bu kadar karesi düşmanı yavaşlatır
  powerSpots: [[1, 4], [28, 4], [1, 13], [28, 13]],
};

export const DX = [0, 1, 0, -1];   // yön: 0 yukarı, 1 sağ, 2 aşağı, 3 sol
export const DY = [-1, 0, 1, 0];
export const OPP = [2, 3, 0, 1];

// ==================== PUAN ====================
export const SCORE = {
  leaf: 10, can: 50,
  enemy: [200, 400, 800, 1600],   // aynı güç süresinde art arda yenen düşmanlar
  allFour: 2000,                  // bir güç süresinde dördünü de yemek
  extraLifeFirst: 10000, extraLifeEvery: 40000,
};

export const PLAYER = {
  lives: 3, maxLives: 6,
  hit: 0.62,          // düşmana çarpma mesafesi (kare)
  turnWindow: 0.34,   // köşeye bu kadar kala dönüş isteği erken kabul edilir (köşe kesme)
  invuln: 2.0,        // doğunca dokunulmazlık (sn)
};

// ==================== DÜŞMANLAR (korsan çetesi) ====================
// ai: chase = doğrudan Popeye'yi kovalar · ambush = önünü keser (4 kare ilerisi) ·
//     flank = kovalayıcıyla Popeye'yi kıskaca alır · shy = yakına gelince köşesine kaçar
// corner: dağılma (scatter) köşesi; release: evden çıkış (sn ve yenen yaprak — hangisi önce)
export const ENEMY_SPECS = [
  { id: 'brute', ai: 'chase', corner: [27, -3], release: { t: 0, leaves: 0 }, start: 'out' },
  { id: 'sneak', ai: 'ambush', corner: [2, -3], release: { t: 1.5, leaves: 0 }, start: [14, 7] },
  { id: 'hook', ai: 'flank', corner: [29, 20], release: { t: 5, leaves: 25 }, start: [12, 7] },
  { id: 'grump', ai: 'shy', corner: [0, 20], release: { t: 9, leaves: 55 }, start: [17, 7], shyDist: 7 },
];
export const ENEMY = {
  eatenSpeed: 13,     // yenince eve dönüş hızı (kare/sn)
  houseSpeed: 3.2,    // ev içinde / kapıda hız
  frightRandom: true, // korkunca kavşaklarda rastgele döner
  flashTime: 2.0,     // güç bitmeden bu kadar saniye önce yanıp söner
};

// ==================== GÜÇLER (reklam menüsü + düşmandan düşen) ====================
// tiers: 1 = düşen (zayıf), 2 = reklam, 3 = düşen (en güçlü). short: kısa reklamda süre (sn)
export const BOOST_SPECS = {
  speed: { tiers: [1.08, 1.16, 1.24], short: 30 },  // Popeye hızı çarpanı
  magnet: { tiers: [1.2, 1.9, 2.6], short: 30 },    // bu yarıçaptaki yaprakları çeker (kare)
  longcan: { tiers: [1.3, 1.6, 2.0], short: 40 },   // ıspanak süresi çarpanı
  slow: { tiers: [0.9, 0.82, 0.74], short: 30 },    // düşman hızı çarpanı
  score2: { tiers: [1.5, 2, 3], short: 30 },        // puan çarpanı
  shield: { tiers: [1, 2, 3], short: 45, charges: true }, // vuruş hakkı
  life: { instant: true },
};
export const BOOST_IDS = Object.keys(BOOST_SPECS);
export const AD_TIER = 2;
export const DROP_TIME = 25; // düşmandan düşen gücün süresi (sn)
// Her bölümde ilk yenen düşman güç düşürür; bölüm ilerledikçe sıra ve kademe güçlenir
export const DROP_ORDER = ['magnet', 'speed', 'score2', 'slow', 'longcan', 'shield'];
export function dropFor(n) {
  const id = DROP_ORDER[(n - 1) % DROP_ORDER.length];
  const tier = n <= 12 ? 1 : n <= 30 ? 2 : 3;
  return { id, tier };
}

// ==================== DÜNYALAR ====================
// seed: labirent tohumu, open: koridor yoğunluğu (0..1, büyük = daha açık), theme: çizim teması (cizim/tema.js)
// item: ödül yiyecek, dark: gece (Popeye'nin feneri kadar görülür)
export const STAGES_PER_WORLD = 6;
export const WORLDS = [
  { theme: 'harbor', seed: 21, open: 0.74, item: 'burger', itemScore: 100 },
  { theme: 'deck', seed: 1041, open: 0.7, item: 'apple', itemScore: 300 },
  { theme: 'beach', seed: 2373, open: 0.76, item: 'melon', itemScore: 500 },
  { theme: 'reef', seed: 3357, open: 0.68, item: 'shell', itemScore: 700 },
  { theme: 'night', seed: 4359, open: 0.72, item: 'lamp', itemScore: 1000, dark: true },
  { theme: 'ice', seed: 5331, open: 0.7, item: 'fish', itemScore: 2000 },
  { theme: 'volcano', seed: 6106, open: 0.66, item: 'pepper', itemScore: 3000 },
  { theme: 'fort', seed: 7053, open: 0.66, item: 'chest', itemScore: 5000 },
];
export const AUTHORED_COUNT = WORLDS.length * STAGES_PER_WORLD;
export const normalizeLevel = n => Number.isSafeInteger(Number(n)) ? Math.max(1,Math.min(Number.MAX_SAFE_INTEGER-1,Number(n))) : 1;
export const chapter = n => Math.floor((normalizeLevel(n)-1)/STAGES_PER_WORLD);
export const tier = n => 1-Math.exp(-Math.max(0,n-AUTHORED_COUNT)/75);
export const stageLabel = (n) => `${Math.ceil(n / STAGES_PER_WORLD)}-${((n - 1) % STAGES_PER_WORLD) + 1}`;

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

/** Bölüm n (1..sonsuz) için tüm zorluk değerleri */
export function levelSpec(n) {
  n = normalizeLevel(n);
  const w = chapter(n)%WORLDS.length;
  const t = Math.min(1,(n - 1)/(AUTHORED_COUNT-1));
  const d = tier(n), original = WORLDS[w];
  // Preserve first 48 levels and worlds exactly. Later chapters each get a
  // new deterministic maze; saturation avoids progressively impossible enemies.
  const world = n <= AUTHORED_COUNT ? original : {
    ...original, seed:(Math.imul((n ^ Math.floor(n/4294967296)) >>> 0,0x9e3779b1)+original.seed)>>>0,
    open:Math.max(.54, original.open-.04-d*.10),
  };
  const base = 6.3;                     // kare/sn
  return {
    n, w, world,
    player: base * (lerp(1.0, 1.12, t) + .04*d),
    playerPower: base * (lerp(1.08, 1.16, t) + .04*d),
    enemy: base * (lerp(0.86, 1.06, t) + .035*d),
    fright: base * lerp(0.55, 0.62, t),
    tunnel: base * 0.5,
    frightTime: Math.max(1.2, lerp(7.5, 1.5, t * 1.05)),
    // dağılma / kovalama sırası (sn); son değer sonsuz kovalama
    modes: n <= 6 ? [7, 20, 7, 20, 5, 20, 5] : n <= 24 ? [6, 24, 6, 24, 4, 30, 2] : [4, 30, 4, 40, 2, 60, 1],
    releaseMul: lerp(1, 0.35, t),        // evden çıkış süreleri kısalır
    elroy: [Math.round(lerp(16, 34, t)), Math.round(lerp(8, 18, t))], // kovalayıcının iki kez hızlandığı kalan yaprak
    elroyMul: [lerp(1.04, 1.07, t), lerp(1.08, 1.13, t)],
    bonusAt: [0.3, 0.7],                  // yaprakların bu oranı yenince ödül çıkar
    bonusTime: 9.5,
  };
}

export const DEFAULT_SETTINGS = { lang: deviceLanguage(), musicOff: false, muted: false, leftHand: false };

// Permanent skill ranks, distinct from the time-limited boosts.
export const SKILLS = [
  {id:'heart',key:'life',cost:[450,1100],step:'+1 ♥'},
  {id:'speed',key:'speed',cost:[280,630,1100],step:'+3%'},
  {id:'longcan',key:'longcan',cost:[300,650,1100],step:'+0.6 s'},
  {id:'shield',key:'shield',cost:[1000],step:'+1'},
];
