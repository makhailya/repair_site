/** Centralised resource and listener ownership. */

export function safeDispose(fn) {
  if (typeof fn !== 'function') return;
  try {
    fn();
  } catch (error) {
    // Cleanup of one resource must not prevent the rest from being released.
    console.warn('[scene] dispose step failed', error);
  }
}

export class DisposableRegistry {
  constructor() {
    this._items = new Map();
    this._nextId = 1;
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  get size() {
    return this._items.size;
  }

  /** Register a cleanup function. Returns an unsubscribe function. */
  add(fn) {
    if (typeof fn !== 'function') return () => {};
    if (this._disposed) {
      safeDispose(fn);
      return () => {};
    }
    const id = this._nextId++;
    this._items.set(id, fn);
    return () => {
      const item = this._items.get(id);
      if (item) {
        this._items.delete(id);
        safeDispose(item);
      }
    };
  }

  addListener(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return () => {};
    target.addEventListener(type, handler, options);
    const remove = this.add(() => target.removeEventListener(type, handler, options));
    return remove;
  }

  addObserver(observer) {
    if (!observer || typeof observer.disconnect !== 'function') return () => {};
    return this.add(() => observer.disconnect());
  }

  addInterval(id, clearFn = clearInterval) {
    return this.add(() => clearFn(id));
  }

  /** Dispose every registered cleanup in LIFO order. Idempotent. */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    const entries = [...this._items.values()].reverse();
    this._items.clear();
    for (const fn of entries) safeDispose(fn);
  }
}

function disposeMaterial(material) {
  if (!material) return;
  for (const value of Object.values(material)) {
    if (value && value.isTexture) safeDispose(() => value.dispose());
  }
  safeDispose(() => material.dispose());
}

/** Release geometry, materials and textures attached to an Object3D subtree. */
export function disposeObject3D(root) {
  if (!root || typeof root.traverse !== 'function') return;
  const geometries = new Set();
  const materials = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const material = object.material;
    if (Array.isArray(material)) material.forEach((item) => materials.add(item));
    else if (material) materials.add(material);
  });
  for (const material of materials) disposeMaterial(material);
  for (const geometry of geometries) safeDispose(() => geometry.dispose());
  root.traverse((object) => {
    if (object.shadow && object.shadow.map) safeDispose(() => object.shadow.map.dispose());
  });
}
