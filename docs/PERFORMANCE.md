# Бюджет и baseline (000)

MacBook Air M4, Chromium headless ANGLE Metal. Публичный baseline на действующем HTTPS (Lighthouse 13.8.0, один прогон каждого профиля, не медиана): Mobile performance 92, A11y/BP/SEO 100, LCP 1194 ms, TBT 331 ms, CLS 0, transfer 49,571 B; Desktop 100/100/100/100, LCP 389 ms, TBT 0, CLS 0.00079, transfer 49,563 B. Production Python pack 13 files/216355 B; SHA-256 всех опубликованных файлов совпали.

Цели будущей live integration: desktop 60 FPS/95+, mobile ≥30 FPS/90+, A11y/SEO/BP 100, CLS 0, LCP <2.5s, TBT желательно <150 ms. Бюджет initial ≤350 KB, 3D first ≤5 MB transfer, total ≤15 MB. Lab runtime пока не публикуется. Разделять rAF p95, CPU submit, GPU timer query; измерение Mac viewport emulation не равно физическому iPhone.

## REPAIR-3D-003 — измеренная Scene Lab (28 декабря)
MacBook Air M4, Chromium ANGLE Metal, одна 3D-сцена, warm steady после 3.8 s каждый профиль, 46 non-blocking GPU samples на профиль, CPU submit — отдельный последний замер CPU работы renderer.render, rAF — rolling average/p95. Не physical phone.

| View/device DPR | Tier | Actual DPR | FPS | rAF p95 ms | CPU submit ms | GPU med/p95 ms |
|---|---|---:|---:|---:|---:|---:|
| 1440×900/2 | ULTRA | 1.800 | 60.0 | 17.6 | 1.70 | 6.82 / 7.30 |
| 1440×900/2 | HIGH | 1.571 | 60.0 | 17.5 | 1.60 | 5.32 / 5.50 |
| 1440×900/2 | MEDIUM | 1.302 | 60.0 | 17.5 | 1.50 | 3.89 / 3.94 |
| 1440×900/2 | LOW | 1.039 | 60.0 | 17.6 | 1.60 | 2.55 / 2.61 |
| 390×844/3 | ULTRA | 2.000 | 60.0 | 17.6 | 1.60 | 2.31 / 2.34 |
| 390×844/3 | HIGH | 1.750 | 60.0 | 17.6 | 1.30 | 1.78 / 1.88 |
| 390×844/3 | MEDIUM | 1.500 | 60.0 | 17.6 | 1.50 | 1.41 / 1.60 |
| 390×844/3 | LOW | 1.250 | 60.0 | 17.5 | 1.40 | 1.05 / 1.27 |

61 calls / 47 118 triangles (studio + notebook), 61 geometries, 7 textures initial (9 after loading all 3 variant textures, stable over last 6 cycles + 10s), 13 programs. 12 cycles variant/lid/camera plus 10sec steady (13.85s total); screenshot context restore MAE 0.0 and initial memory 61/7 restored 61/7. Astra separate 3 model/studio dispose cycles on single renderer: 0 geometries, 1 renderer texture stable, 0 programs; no progressive growth observed (not proof of no leaks). 18 live browser viewport states all passed (Chromium/WebKit), 5 browser groups, 8 pure Node tests, 2 pytest packaging, Ruff clean. STATIC, no WebGL, Save-Data and reduced-motion poster, no heavy import except actual no-WebGL failure. BFCache synthetic lifecycle verified, not real BFCache navigation on iPhone.

Final lab package 37 files 2,563,475 B (including unchanged 216355 B production pack); 13/13 production identical. Approx. 466,175 B gzip-compressed JS sum (computed locally, not actual network), additional raw JS/lab assets ~2.34 MB. Two posters total 47,734 B WebP. No production 3D requests at current stage. Full performance comparison comes with Hero integration; baseline public remains same. Four H.264 silent videos, final actual images and JSON tests in archive.
