/** Quality tiers, pixel budget and frame-time adaptation. */
import { AUTO_TIERS, DEFAULT_TIER, PROFILES, QUALITY, isRenderTier, isValidTier } from '../config.js';

/** Pick a conservative initial tier from device evidence (never User-Agent). */
export function selectInitialTier(env = {}) {
  if (env.reducedMotion || env.saveData || env.webgl2 === false) return 'STATIC';
  const cores = Number.isFinite(env.hardwareConcurrency) ? env.hardwareConcurrency : 4;
  // deviceMemory is Chromium-only; when unknown (Safari/Firefox) rely on cores and viewport.
  const memory = Number.isFinite(env.deviceMemory) ? env.deviceMemory : null;
  const width = Math.max(1, env.viewport?.width || 1280);
  const height = Math.max(1, env.viewport?.height || 720);
  const dpr = Number.isFinite(env.dpr) ? Math.min(env.dpr, 3) : 1;
  const bufferPixels = width * height * dpr * dpr;

  if (cores <= 2 || (memory !== null && memory <= 2)) return 'LOW';
  if (cores <= 4 || (memory !== null && memory <= 4)) return bufferPixels > 3_000_000 ? 'LOW' : 'MEDIUM';
  if (bufferPixels > 4_500_000 || cores <= 6) return 'HIGH';
  return 'ULTRA';
}

/** Effective renderer pixel ratio: DPR cap plus drawing-buffer area budget. */
export function computeRenderPixelRatio(profile, width, height, dpr) {
  if (!profile || !profile.dprCap || !profile.maxPixels) return 0;
  const base = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const area = Math.max(1, width * height);
  const budgetRatio = Math.sqrt(profile.maxPixels / area);
  const ratio = Math.min(base, profile.dprCap, budgetRatio);
  // Floor (never round up) so the drawing-buffer pixel budget is strictly respected.
  return Math.max(0.05, Math.floor(ratio * 1000) / 1000);
}

export function getProfile(tier) {
  return PROFILES[isValidTier(tier) ? tier : DEFAULT_TIER];
}

export function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[index];
}

export function lowerTier(tier) {
  const index = AUTO_TIERS.indexOf(tier);
  if (index < 0) return null;
  return AUTO_TIERS[index + 1] || null;
}

export class QualityManager {
  constructor(options = {}) {
    const initial = isValidTier(options.tier) ? options.tier : selectInitialTier(options.env);
    this._env = { ...options.env };
    this._tier = initial;
    this._manual = isValidTier(options.manualTier) ? options.manualTier : null;
    if (this._manual) this._tier = this._manual;
    this._config = { ...QUALITY, ...(options.tuning || {}) };
    this._now = options.now || (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
    this._samples = [];
    this._recent = [];
    this._frames = 0;
    this._badWindows = 0;
    this._lastChangeAt = -Infinity;
    this._stats = { avgMs: 0, p95Ms: 0, samples: 0 };
    this._listeners = new Set();
  }

  get tier() {
    return this._tier;
  }

  get profile() {
    return PROFILES[this._tier];
  }

  get manual() {
    return this._manual !== null;
  }

  get manualTier() {
    return this._manual;
  }

  get stats() {
    return { ...this._stats, tier: this._tier, manual: this.manual, badWindows: this._badWindows };
  }

  pixelRatio(width, height, dpr) {
    return computeRenderPixelRatio(this.profile, width, height, dpr);
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit(event) {
    for (const fn of [...this._listeners]) {
      try {
        fn(event);
      } catch (error) {
        console.warn('[scene] quality listener failed', error);
      }
    }
  }

  /** Manual selection in Scene Lab disables auto-adaptation; null means "Auto". */
  setManualTier(tier) {
    if (tier === null || tier === undefined || tier === 'AUTO') {
      if (this._manual === null) return false;
      this._manual = null;
      this._resetWindow();
      const auto = selectInitialTier(this._env);
      this._setTier(auto, 'auto-resumed');
      return true;
    }
    if (!isValidTier(tier) || !isRenderTier(tier)) return false;
    this._manual = tier;
    this._resetWindow();
    this._setTier(tier, 'manual');
    return true;
  }

  _setTier(tier, reason) {
    if (tier === this._tier) return false;
    const from = this._tier;
    this._tier = tier;
    this._lastChangeAt = this._now();
    this._emit({ from, to: tier, reason });
    return true;
  }

  _resetWindow() {
    this._samples = [];
    this._recent = [];
    this._frames = 0;
    this._badWindows = 0;
  }

  /**
   * Record the real interval between consecutive displayed frames (ms).
   * Returns { from, to, reason } when the tier changed, otherwise null.
   */
  recordFrame(rawDeltaMs) {
    if (!Number.isFinite(rawDeltaMs) || rawDeltaMs <= 0) return null;
    if (this._tier === 'STATIC') return null;
    const cfg = this._config;
    const sample = Math.min(rawDeltaMs, 250);

    // Rolling statistics for the HUD are available immediately.
    this._recent.push(sample);
    if (this._recent.length > cfg.windowFrames) this._recent.shift();
    const recentAvg = this._recent.reduce((sum, value) => sum + value, 0) / this._recent.length;
    const recentP95 = percentile(this._recent, 95);
    this._stats = {
      avgMs: Math.round(recentAvg * 100) / 100,
      p95Ms: Math.round(recentP95 * 100) / 100,
      samples: this._recent.length,
    };

    // Tier adaptation waits for warm-up and evaluates full windows.
    this._frames += 1;
    if (this._frames <= cfg.warmupFrames) return null;

    this._samples.push(sample);
    if (this._samples.length < cfg.windowFrames) return null;

    const p95 = percentile(this._samples, 95);
    this._samples = [];

    if (this._manual) return null;

    const now = this._now();
    if (p95 > cfg.slowFrameMs) {
      if (now - this._lastChangeAt < cfg.cooldownMs) return null;
      this._badWindows += 1;
      if (this._badWindows >= cfg.badWindowsToDowngrade) {
        const next = lowerTier(this._tier);
        this._badWindows = 0;
        if (next) {
          const from = this._tier;
          this._tier = next;
          this._lastChangeAt = now;
          this._frames = 0;
          const event = { from, to: next, reason: 'frame-time' };
          this._emit(event);
          return event;
        }
      }
    } else {
      this._badWindows = 0;
    }
    return null;
  }
}
