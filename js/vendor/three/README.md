# Three.js (vendored)

- **Version:** `0.188.0` (npm `three@0.188.0`, REVISION `188`).
- **License:** MIT, see `LICENSE` (© 2010-2026 three.js authors). The license file is copied unmodified from the npm package.
- **Source:** official npm tarball `https://registry.npmjs.org/three/-/three-0.188.0.tgz` (verified via `npm view three@0.188.0`).
- **Files copied unmodified:**
  - `build/three.module.js` → `three.module.js`
  - `build/three.core.js` → `three.core.js`
  - `examples/jsm/controls/OrbitControls.js` → `addons/controls/OrbitControls.js`

## SHA-256

```text
39285d39d35cc2200d6f702a4ecdd72289ee905fdc47efee823b3b254221e25d  three.module.js
d1b39908842386771ba74ea324af1e0e9778f9c3667a95fb2e4bef07038519a7  three.core.js
8801a6fbfe0775849c8f2abb0708c102517168520a777ee91c7770d8fa03de01  addons/controls/OrbitControls.js
8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc  LICENSE
```

## Usage rules

- Runtime modules in `js/scene/**` import Three.js by relative path (`../../vendor/three/three.module.js`), so the site works under the GitHub Pages project subpath without an import map.
- `OrbitControls.js` is a **dev-only** tool for `dev/scene-lab` and imports the bare specifier `three`; the lab page provides an import map pointing to the same `three.module.js`. It must not be added to the production package unless a future task explicitly needs it and resolves the bare import.
- Do not edit vendored files. To upgrade: download the official tarball, replace the files, update this README, `js/scene/config.js` (`THREE_VERSION`), `docs/DECISIONS.md`, and re-run the tests.
- Official unminified build size: `three.module.js` 675 006 B (134 669 B gzip) + `three.core.js` 1 500 994 B (298 457 B gzip). OrbitControls.js 41 008 B (8 565 B gzip), dev only.
