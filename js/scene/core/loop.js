/** Single requestAnimationFrame scheduler for the 3D subsystem. */

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export class FrameLoop {
  constructor(options = {}) {
    this._maxDelta = Number.isFinite(options.maxDelta) ? options.maxDelta : 0.05;
    this._doc = options.document || (typeof document !== 'undefined' ? document : null);
    this._win = options.window || (typeof window !== 'undefined' ? window : null);
    this._raf = options.requestAnimationFrame || ((cb) => this._win.requestAnimationFrame(cb));
    this._caf = options.cancelAnimationFrame || ((id) => this._win.cancelAnimationFrame(id));
    this._now = options.now || nowMs;

    this._subscribers = new Set();
    this._active = false;
    this._pending = null;
    this._disposed = false;
    this._lastTimestamp = null;
    this._elapsed = 0;
    this._frame = 0;
    this._tick = this._tick.bind(this);
    this._onVisibility = this._onVisibility.bind(this);
    this._onVisibilityRemove = null;
    if (this._doc && typeof this._doc.addEventListener === 'function') {
      this._doc.addEventListener('visibilitychange', this._onVisibility);
      this._onVisibilityRemove = () => this._doc.removeEventListener('visibilitychange', this._onVisibility);
    }
  }

  get active() {
    return this._active;
  }

  get running() {
    return this._pending !== null;
  }

  get elapsed() {
    return this._elapsed;
  }

  get frame() {
    return this._frame;
  }

  get disposed() {
    return this._disposed;
  }

  onFrame(fn) {
    if (typeof fn !== 'function' || this._disposed) return () => {};
    this._subscribers.add(fn);
    return () => this._subscribers.delete(fn);
  }

  /** Begin delivering frames. Idempotent; hidden tabs wait until visible. */
  start() {
    if (this._disposed) return false;
    if (this._active) return true;
    this._active = true;
    this._lastTimestamp = null;
    this._schedule();
    return true;
  }

  /** Stop delivering frames and cancel any scheduled rAF. */
  stop() {
    this._active = false;
    this._cancel();
    this._lastTimestamp = null;
  }

  /** Render one static frame (delta 0) without moving ambient time or scheduling rAF. */
  renderOnce() {
    if (this._disposed) return false;
    this._emit({ elapsed: this._elapsed, delta: 0, rawDelta: 0, frame: this._frame++, timestamp: this._now(), static: true });
    return true;
  }

  getState() {
    return {
      active: this._active,
      running: this._pending !== null,
      disposed: this._disposed,
      elapsed: this._elapsed,
      frame: this._frame,
      maxDelta: this._maxDelta,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.stop();
    this._subscribers.clear();
    if (this._onVisibilityRemove) {
      this._onVisibilityRemove();
      this._onVisibilityRemove = null;
    }
  }

  _isHidden() {
    return Boolean(this._doc && (this._doc.hidden || this._doc.visibilityState === 'hidden'));
  }

  _schedule() {
    if (this._disposed || !this._active || this._pending !== null || this._isHidden()) return;
    if (!this._win && !this._raf) return;
    this._pending = this._raf(this._tick);
  }

  _cancel() {
    if (this._pending !== null) {
      const id = this._pending;
      this._pending = null;
      try {
        this._caf(id);
      } catch (error) {
        console.warn('[scene] cancelAnimationFrame failed', error);
      }
    }
  }

  _onVisibility() {
    if (this._disposed || !this._active) return;
    if (this._isHidden()) {
      this._cancel();
      this._lastTimestamp = null;
    } else if (this._pending === null) {
      this._lastTimestamp = null;
      this._schedule();
    }
  }

  _tick(timestamp) {
    this._pending = null;
    if (this._disposed || !this._active) return;
    if (this._isHidden()) {
      this._lastTimestamp = null;
      return;
    }
    const ts = Number.isFinite(timestamp) ? timestamp : this._now();
    let rawDelta = 0;
    if (this._lastTimestamp !== null) rawDelta = Math.max(0, (ts - this._lastTimestamp) / 1000);
    this._lastTimestamp = ts;
    const delta = Math.min(rawDelta, this._maxDelta);
    this._elapsed += delta;
    this._frame += 1;
    this._emit({ elapsed: this._elapsed, delta, rawDelta, frame: this._frame, timestamp: ts });
    this._schedule();
  }

  _emit(frame) {
    for (const fn of [...this._subscribers]) {
      try {
        fn(frame);
      } catch (error) {
        console.warn('[scene] frame subscriber failed', error);
      }
    }
  }
}
