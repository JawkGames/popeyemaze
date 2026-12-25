// Güçler: süre / bölüm takibi ve etki değeri. Hangi gücün ne yaptığı config.js -> BOOST_SPECS tablosunda.

import { BOOST_SPECS } from './config.js';

// Etkin güç yokken değerler
const NEUTRAL = { speed: 1, magnet: 0, longcan: 1, slow: 1, score2: 1, shield: 0 };

export class BoostManager {
  constructor() {
    this.active = new Map(); // id -> { tier, stage, stageKey, timer, charges }
  }

  clear() { this.active.clear(); }

  /** Yeni bölüme geçince "bölüm boyunca" güçler biter; aynı bölüm yeniden başlarsa kalır */
  onStageStart(stageKey) {
    for (const [id, b] of this.active) if (b.stage && b.stageKey !== stageKey) this.active.delete(id);
  }

  /** mode: 'stage' (bölüm boyunca) | 'short' (spec.short sn) | sayı (o kadar sn) */
  grant(id, mode, stageKey, tier) {
    const spec = BOOST_SPECS[id];
    if (!spec || spec.instant) return;
    const cur = this.active.get(id);
    const t = Math.max(tier, cur ? cur.tier : 0);
    const charges = spec.charges ? spec.tiers[t - 1] : 0;
    const secs = mode === 'short' ? spec.short : Number(mode) || 0;
    if (mode === 'stage') this.active.set(id, { tier: t, stage: true, stageKey, timer: Infinity, charges });
    else if (cur && cur.stage) this.active.set(id, { ...cur, tier: t, charges: Math.max(cur.charges, charges) });
    else this.active.set(id, { tier: t, stage: false, stageKey, timer: Math.max(cur ? cur.timer : 0, secs), charges });
  }

  tick(dt) {
    for (const [id, b] of this.active) {
      if (b.stage) continue;
      b.timer -= dt;
      if (b.timer <= 0) this.active.delete(id);
    }
  }

  has(id) { return this.active.has(id); }

  /** Bir gücün şu anki etkisi (yoksa nötr değer) */
  val(id) {
    const b = this.active.get(id);
    if (!b) return NEUTRAL[id] ?? 0;
    return BOOST_SPECS[id].tiers[b.tier - 1];
  }

  /** Kalkan varsa bir hakkını harcar */
  useShield() {
    const b = this.active.get('shield');
    if (!b || b.charges <= 0) return false;
    b.charges--;
    if (b.charges <= 0) this.active.delete('shield');
    return true;
  }

  list() {
    return [...this.active.entries()].map(([id, b]) => ({ id, tier: b.tier, stage: b.stage, timer: b.timer, charges: b.charges }));
  }
}
