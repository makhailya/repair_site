/** SceneHost: owns the single WebGLRenderer and its canvas. */
import * as THREE from '../../vendor/three/three.module.js';
import { DisposableRegistry, safeDispose } from './lifecycle.js';

const SHADOW_TYPES = {
  PCF: THREE.PCFShadowMap,
  BASIC: THREE.BasicShadowMap,
  VSM: THREE.VSMShadowMap,
};

export class SceneHost {
  constructor(options) {
    if (!options || !options.container) throw new Error('SceneHost requires a container');
    this.container = options.container;
    this.quality = options.quality;
    this._profile = Boolean(options.transparent) && new URLSearchParams(location.search).get("profile") === "1";
    this.onResize = options.onResize || null;
    this.onContextLost = options.onContextLost || null;
    this.onContextRestored = options.onContextRestored || null;

    this._registry = new DisposableRegistry();
    this._disposed = false;
    this._revealed = false;
    this._contextLost = false;
    this._size = { width: 0, height: 0, pixelRatio: 0 };

    const canvas = document.createElement('canvas');
    canvas.className = 'scene-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'pan-y pinch-zoom';
    this.canvas = canvas;

    this._onLost = (event) => {
      event.preventDefault();
      this._contextLost = true;
      if (this.onContextLost) {
        try {
          this.onContextLost(event);
        } catch (error) {
          console.warn('[scene] context-lost handler failed', error);
        }
      }
    };
    this._onRestored = (event) => {
      this._contextLost = false;
      // Three.js registers its own listener after ours; defer so GL state is restored first.
      queueMicrotask(() => {
        if (this._disposed || this._contextLost) return;
        if (this.onContextRestored) {
          try {
            this.onContextRestored(event);
          } catch (error) {
            console.warn('[scene] context-restored handler failed', error);
          }
        }
      });
    };
    canvas.addEventListener('webglcontextlost', this._onLost, false);
    canvas.addEventListener('webglcontextrestored', this._onRestored, false);
    this._registry.add(() => canvas.removeEventListener('webglcontextlost', this._onLost, false));
    this._registry.add(() => canvas.removeEventListener('webglcontextrestored', this._onRestored, false));

    this.container.appendChild(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: Boolean(options.transparent),
        depth: true,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch (error) {
      safeDispose(() => canvas.remove());
      this._registry.dispose();
      this._disposed = true;
      throw error;
    }
    this.renderer = renderer;
    renderer.debug.onShaderError = () => {
      this._shaderError = new Error('WebGL shader compilation failed');
    };
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x080d16, options.transparent ? 0 : 1);

    this._registry.add(() => {
      safeDispose(() => renderer.renderLists?.dispose?.());
      safeDispose(() => renderer.dispose());
      safeDispose(() => renderer.forceContextLoss?.());
    });

    this._resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this.resize())
        : null;
    if (this._resizeObserver) {
      this._resizeObserver.observe(this.container);
      this._registry.addObserver(this._resizeObserver);
    }
    this._registry.addListener(window, 'resize', () => this.resize());
    this._registry.addListener(window, 'orientationchange', () => this.resize());

    this.resize();
  }

  get disposed() {
    return this._disposed;
  }

  get contextLost() {
    return this._contextLost;
  }

  get revealed() {
    return this._revealed;
  }

  getSize() {
    return { ...this._size };
  }

  resize() {
    if (this._disposed) return false;
    const rect = this.container.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || this.container.clientWidth || 1));
    const height = Math.max(1, Math.round(rect.height || this.container.clientHeight || 1));
    const dpr = typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const pixelRatio = this.quality.pixelRatio(width, height, dpr);
    if (pixelRatio <= 0) return false;
    const changed = width !== this._size.width || height !== this._size.height || pixelRatio !== this._size.pixelRatio;
    if (!changed) return false;
    this._size = { width, height, pixelRatio };
    // Three r188 setPixelRatio() itself calls setSize(oldWidth,oldHeight).
    // One atomic resize avoids a second backing-buffer allocation every
    // scene transition and when the Explorer changes the canvas height.
    const start = this._profile ? performance.now() : 0;
    this.renderer.setDrawingBufferSize(width, height, pixelRatio);
    if (this._profile) performance.measure("repair:buffer.resize", {start,end:performance.now()});
    if (this.onResize) {
      try {
        this.onResize(this.getSize());
      } catch (error) {
        console.warn('[scene] resize handler failed', error);
      }
    }
    return true;
  }

  /** Transfer the existing canvas, never its GL context or GPU resources. */
  moveTo(container) {
    if (this._disposed || !container || container === this.container) return false;
    this._resizeObserver?.unobserve(this.container);
    this.container = container;
    container.appendChild(this.canvas);
    this._resizeObserver?.observe(container);
    this.resize();
    return true;
  }

  /** Recompute pixel ratio after a quality change and apply shadow settings. */
  applyQuality(profile) {
    if (this._disposed || !profile) return false;
    // BasicShadowMap is 0, so use ?? rather than || to keep the BASIC profile.
    const type = SHADOW_TYPES[profile.shadows.type] ?? THREE.PCFShadowMap;
    this.renderer.shadowMap.enabled = Boolean(profile.shadows.enabled);
    this.renderer.shadowMap.type = type;
    // A shadow-only change does not require reallocating the drawing buffer.
    const changed = this.resize();
    return changed;
  }

  render(scene, camera) {
    if (this._disposed || this._contextLost) return false;
    if (this._shaderError) throw this._shaderError;
    this.renderer.render(scene, camera);
    if (this._shaderError) throw this._shaderError;
    return true;
  }

  /** Make the canvas visible after the first successful frame. */
  reveal() {
    if (this._disposed || this._revealed) return false;
    this._revealed = true;
    this.canvas.hidden = false;
    return true;
  }

  getRenderStats() {
    const drawing = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const dpr = typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio) ? window.devicePixelRatio : 1;
    return {
      cssWidth: this._size.width,
      cssHeight: this._size.height,
      pixelRatio: this.renderer.getPixelRatio(),
      devicePixelRatio: dpr,
      drawingBufferWidth: drawing.x,
      drawingBufferHeight: drawing.y,
      bufferPixels: drawing.x * drawing.y,
      webgl2: Boolean(this.renderer.capabilities.isWebGL2),
      shadowMapEnabled: this.renderer.shadowMap.enabled,
      shadowMapType: this.renderer.shadowMap.type,
      contextLost: this._contextLost,
      revealed: this._revealed,
    };
  }

  getInfo() {
    const info = this.renderer.info;
    return {
      render: { calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, lines: info.render.lines, frame: info.render.frame },
      memory: { geometries: info.memory.geometries, textures: info.memory.textures },
      programs: info.programs ? info.programs.length : 0,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._contextLost = true;
    this._registry.dispose();
    safeDispose(() => this.canvas.remove());
    this.quality = null;
    this.onResize = null;
    this.onContextLost = null;
    this.onContextRestored = null;
  }
}
