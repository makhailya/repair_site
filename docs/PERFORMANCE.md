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

Final lab package 37 files 2,563,474 B (including unchanged 216355 B production pack); 13/13 production identical. Approx. 466,175 B gzip-compressed JS sum (computed locally, not actual network), additional raw JS/lab assets ~2.34 MB. Two posters total 47,734 B WebP. No production 3D requests at current stage. Full performance comparison comes with Hero integration; baseline public remains same. Four H.264 silent videos, final actual images and JSON tests in archive.

## REPAIR-3D-004–006 — измерения 28.12.2026

MacBook Air M4, Chromium ANGLE Metal. 26 steady profile/scene measurements, 36 camera states (9 widths × 2 modes × Chromium/WebKit). CPU submit = последний CPU замер команды render, не GPU; rAF среднее/p95, GPU через EXT_disjoint_timer_query_webgl2 (WebKit не предоставил timer). DPR emulation не physical iPhone.

| View | Режим | Tier | Actual DPR | FPS | rAF p95 ms | CPU submit ms | GPU med/p95 ms | calls / tris |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 1440×900 | closed | ULTRA | 1.800 | 60.0 | 18.2 | 1.80 | 6.85 / 6.95 | 61 / 47078 |
| 1440×900 | closed | HIGH | 1.571 | 60.0 | 18.3 | 1.70 | 5.38 / 5.44 | 61 / 47078 |
| 1440×900 | closed | MEDIUM | 1.302 | 60.0 | 17.9 | 1.60 | 3.88 / 3.94 | 61 / 47078 |
| 1440×900 | closed | LOW | 1.039 | 60.0 | 18.4 | 1.60 | 1.53 / 2.55 | 61 / 47078 |
| 1440×900 | open | ULTRA | 1.800 | 60.0 | 18.5 | 3.20 | 4.82 / 5.00 | 136 / 62341 |
| 1440×900 | open | HIGH | 1.571 | 60.0 | 18.1 | 3.00 | 3.94 / 4.07 | 136 / 62341 |
| 1440×900 | open | MEDIUM | 1.302 | 60.1 | 18.3 | 2.80 | 3.14 / 3.22 | 136 / 60553 |
| 1440×900 | open | LOW | 1.039 | 59.9 | 18.0 | 1.70 | 2.31 / 2.39 | 136 / 57925 |
| 1440×900 | pcb-macro | ULTRA | 1.800 | 60.1 | 18.0 | 1.50 | 6.46 / 6.57 | 37 / 17973 |
| 1440×900 | fan | ULTRA | 1.800 | 60.0 | 18.1 | 1.20 | 4.37 / 4.52 | 18 / 7586 |
| 1440×900 | flow | ULTRA | 1.800 | 60.0 | 18.3 | 1.70 | 4.07 / 4.18 | 49 / 22533 |
| 1440×900 | thermal | ULTRA | 1.800 | 60.1 | 18.0 | 0.90 | 3.35 / 3.50 | 21 / 9570 |
| 1440×900 | xray | ULTRA | 1.800 | 60.0 | 18.0 | 2.30 | 8.85 / 9.04 | 143 / 62179 |
| 390×844 | closed | ULTRA | 2.000 | 60.0 | 18.0 | 1.50 | 1.19 / 2.31 | 61 / 47078 |
| 390×844 | closed | HIGH | 1.750 | 60.1 | 17.1 | 1.60 | 0.91 / 1.77 | 61 / 47078 |
| 390×844 | closed | MEDIUM | 1.500 | 60.0 | 18.0 | 1.60 | 0.78 / 1.42 | 61 / 47078 |
| 390×844 | closed | LOW | 1.250 | 60.0 | 17.3 | 1.50 | 1.04 / 1.06 | 61 / 47078 |
| 390×844 | open | ULTRA | 2.000 | 60.0 | 18.2 | 2.60 | 2.16 / 2.26 | 136 / 62341 |
| 390×844 | open | HIGH | 1.750 | 60.0 | 18.2 | 2.10 | 1.83 / 1.90 | 136 / 62341 |
| 390×844 | open | MEDIUM | 1.500 | 60.0 | 17.4 | 2.90 | 1.04 / 1.61 | 136 / 60553 |
| 390×844 | open | LOW | 1.250 | 60.0 | 18.2 | 2.90 | 0.71 / 1.23 | 136 / 57925 |
| 390×844 | pcb-macro | MEDIUM | 1.500 | 60.0 | 18.0 | 1.50 | 1.21 / 1.23 | 36 / 15993 |
| 390×844 | fan | MEDIUM | 1.500 | 60.0 | 18.4 | 1.00 | 0.88 / 1.01 | 18 / 7586 |
| 390×844 | flow | MEDIUM | 1.500 | 60.0 | 18.4 | 1.40 | 1.02 / 1.09 | 45 / 20553 |
| 390×844 | thermal | MEDIUM | 1.500 | 60.0 | 17.7 | 1.20 | 0.86 / 0.92 | 21 / 9570 |
| 390×844 | xray | MEDIUM | 1.500 | 60.0 | 17.5 | 4.00 | 1.25 / 2.08 | 143 / 60391 |

Старт 003 Titanium desktop ULTRA 61 calls / 47118 tris, FPS 60, GPU p95 7.30 ms; 006 closed Titanium Midnight 61 / 47078, 60 FPS, p95 6.95 ms, lazy-loaded internals false. 006 OPEN 136 / 62341, p95 5.00 ms (другой ракурс, без floor; не линейная оценка стоимости модели), X-RAY 143 / 62179, p95 9.04 ms. 136 draws +62k triangles ниже 150/300k цели; все основные steady modes <14 ms p95.

Короткая матрица 1.4 s на ширинах 320,375,390,430,768,1024,1280,1440,1920:
- Chromium closed: 60.0–60.1 FPS, rAF p95 worst 18.5 ms; GPU timer доступен 9/9.
- Chromium open: 60.0–60.1 FPS, rAF p95 worst 18.5 ms; GPU timer доступен 9/9.
- WebKit closed: 60.0–60.1 FPS, rAF p95 worst 19.0 ms; GPU timer доступен 0/9.
- WebKit open: 60.0–60.4 FPS, rAF p95 worst 19.0 ms; GPU timer доступен 0/9.

Три коротких Chromium closed GPU p95 выброса: 375px 18.13, 1024px 16.06, 1920px 15.19 ms (18 queries; медианы 1.04/1.10/2.62 ms; rAF около 60 FPS). Не скрываем разброс холодных/коротких замеров. Основная steady таблица — независимые 3.2 s after ready, более длинная выборка. WebKit GPU timing недоступен, вместо выдуманного значения указан null.

Restore: реальные WEBGL_lose_context и rebuild app, image MAE 0.0, SHA-256 before/after одинаковый 8736f6a4de08ec1d96e94cda695ec007b0c2233ddb71a981172206e24d2dcfa0; initial geoms/textures 136/11 → 136/11. 12 циклов всех вариантов/PCB/Xray/thermal/flow и 10 секунд наблюдения ~15.8 s: после warmup 153/17, стабильный последний ряд. Отдельные 6 cycles после context loss: 145/14 →145/14, max rAF pending 1. Артист: independent 3 cleanup cycles 50/5→50/5. Это проверенная выборка, не абсолютное доказательство отсутствия утечек.

44 файла изолированного dev pack 2 612 524 B; production 13/13, 216 355 B unchanged; локально суммарный gzip JS 486 000 B, не фактический сетевой transfer. Internal world raw 23 337 B. Production runtime не загружает 3D до интеграции 009, повторный production Lighthouse не нужен, побайтная идентичность подтверждена.

Повтор трёх коротких closed выбросов после 1.2s warmup и 3.8s timer sample, HIGH: 375×844 GPU p95 1.715 ms (46 queries), 1024×900 1.823 ms (46), 1920×900 2.996 ms (45); все ~60 FPS. Выбросы не повторились в тёплой выборке; не гарантирует отсутствия холодных выбросов на иных устройствах. 26/26 реальные browser URL финального localhost/LAN pack (13 на каждый), 5/5 forbidden paths 404 на каждом; физический iPhone остаётся owner QA.

## 007–008 · измерения M4
36 тёплых профилей в Chromium (1440×900 DPR2 ULTRA и эмуляция 390×844 DPR3 MEDIUM) и WebKit (390×844 DPR2 HIGH). rAF 59,95–60,06 FPS; Chromium GPU p95 до 8,98 мс desktop и 2,06 мс mobile viewport. WebKit GPU timer unavailable, не подставлять CPU/RAF вместо него. Максимум CPU submission одиночного кадра 3,60 мс. Разборка и камера 007–008 сохраняют один FrameLoop.
Сравнимый legacy OPEN/INTERNAL: 006 136 draws / 62 341 triangles → 008 141 / 62 839 (+5 draws, +498 tris). Разобранный мастер desktop 148 draws / 81 113 triangles, reveal с краткой визуализацией трасс 151 / 85 143; максимумы всех профилей 152 / 85 145 — ожидаемая цена одновременного показа корпуса, внутренних узлов и flow. p0 61/47 078 как раньше. GPU бюджет 14 ms выдержан наблюдаемыми профилями; 150 calls — ориентир (2 сверх него только в reveal). Физический iPhone не измерялся.
20 полных визуальных циклов, 420 кадров, warm GPU resources 150 geometries / 15 textures → 150/15, 158 mesh objects без потери; context restore и resize сохраняют прогресс. Публичный сайт и все 13 файлов проверены по SHA-256, повторный production Lighthouse не требуется.

Повтор на финальной траектории после разведения двух RAM и улучшения фокуса Explorer: 6 дополнительных Chromium-профилей, 60 FPS; desktop GPU p95 Explorer 6,62 / director 8,82 / активный native scroll 9,71 мс; mobile viewport 1,62 / 2,14 / 1,99 мс. Последующая правка CSS минимального grid-трека устраняет обрезку селектов на 320–430px, не меняет canvas/Three.js. Проверено 9 984 broad-phase сравнения после выхода узлов; пересечения на выбранных дискретных отсчётах отсутствуют. Все 88 пар PNG финального рендера совпали; 15/15 browser, 15/15 Node, 2/2 pytest.

## 009–011 · реальный сайт, контролируемая локальная сборка (28.12.2026)
Расширенный Lighthouse (6.5s pauseAfterLoad/FCP, тот же Mac, штатная simulate throttling) включает запуск WebGL: 10/10 финальных трасс содержат scene/app.js и three.module.js, интерьеры ленивые. 5 Mobile и 5 Desktop до/после = 20 прогонов на byte-identical baseline vs локальный RC. Baseline 100/100, LCP 901/287 ms; Final Mobile все 99, LCP median/worst 1581/1581 ms, TBT 97.5/112 ms; Desktop все 100, LCP 406/413 ms, TBT 0/0. Accessibility, SEO, Best Practices 100 во всех, CLS 0 во всех. Первая расширенная диагностика 93/TBT318 ms Mobile; long tasks были от повторной процедурной карты и синхронного GPU startup. Один выбранный procedural compact 768×480 atlas, раздельный environment warm-up и compileAsync перед reveal снизили диагностический TBT до 95.5 ms, без отключения эффектов для LH. Короткий стандартный LH 100/100 не охватывал старт 3D, основной вывод — расширенная серия.
26 реальных M4 профилей (11 desktop Chromium ULTRA, 11 mobile viewport 390 DPR3 MEDIUM, 4 WebKit HIGH) rAF 59.88–60.13 FPS, Chromium GPU p95 максимум 7.26 ms desktop / 1.97 ms mobile viewport, WebKit GPU timer unavailable. CPU submit одиночного кадра до 3.60 ms, max draw 152 / triangles 85143. Hero 60/47076 (прозрачный floor), финал desktop 148/81113, scroll p95 7.11 ms, explorer 26/27862. 6 quality tiers и 4 pause/resume, synthetic BFCache, offscreen pause — PASS.
Axe 18 фаз 0 violations, 90 фактических выборок контраста UI 90/90, incomplete градиенты/aria-label не выдаём за полный аудит. 20/20 browser (15 прежних + 5 сайта), 15/15 Node, 2/2 pytest, Ruff. Физический iPhone не измерялся.
Production-пакет feature 52 файла (2 684 406 B); dev pack 64 файла (2 822 739 B). 13 уже публичных SHA production совпали. Изменения Pages запрещены до отдельной приёмки.

## 012–014 · Digital Diagnostics & Connected Home (28.12.2026)
Расширенный Lighthouse, те же 6.5s pauseAfterLoad/FCP, тот же Mac, штатная simulate throttling. 5 Mobile + 5 Desktop, все 10/10 загрузили scene/app.js и three.module.js; все 10/10 не запрашивали internals.js, diagnostics-world.js, router-world.js/network-field.js при начальном открытии. 011 используется как контролируемый исходный baseline.

| Метрика | 011 | 014 |
|---|---:|---:|
| Mobile performance (все 5) | 99 | 99 |
| Desktop performance (все 5) | 100 | 100 |
| Mobile LCP p50 / worst, ms | 1580.89 / 1581.48 | 1580.48 / 1581.47 |
| Mobile TBT p50 / worst, ms | 97.5 / 112 | 99 / 114 |
| Desktop LCP p50 / worst, ms | 406.16 / 413.09 | 485.36 / 486.50 |
| Desktop TBT, ms | 0 | 0 |
| Accessibility / Best Practices / SEO | 100/100/100 | 100/100/100 (10/10) |
| CLS | 0 | 0 (10/10) |

Desktop LCP вырос ~79ms после большей точной alpha hero-картинки, не ухудшив score; Mobile LCP практически идентичен. Целевые Lighthouse, LCP <2.5s, TBT <150ms, CLS0 соблюдены.

33 проверенных M4-профиля: 14 Chromium 1440×900 DPR2 ULTRA, 14 Chromium 390×844 DPR3 MEDIUM, 5 WebKit 390×844 DPR2 HIGH. Chromium 59.80–60.04 FPS, WebKit 57.24–60.02 (57.24 при резких переключениях), WebKit GPU таймер не поддерживается (null). Измеряли реальный EXT_disjoint_timer_query_webgl2, а не CPU submit. Максимум 5.964 ms GPU p95 desktop / 2.188 ms mobile viewport, до 152 calls и 85 143 triangles (как 011). Последний измеренный CPU submit до 3.3/2.7ms — не сравнивать с max одиночного кадра 011; rAF p95 ≤18.4/18.5ms Chromium, max27ms WebKit при переключениях.

| Сцена | GPU p95 desktop, ms | mobile viewport, ms |
|---|---:|---:|
| Hero | 2.426 | 0.682 |
| Разборка reveal | 5.132 | 1.596 |
| Диагностика | 2.128 | 1.194 |
| Сканер | 2.238 | 1.243 |
| Анализ | 2.581 | 1.359 |
| Thermal | 2.220 | 1.269 |
| Роутер / антенны | 1.434 | 0.896 |
| Ethernet | 2.089 | 1.055 |
| Wi-Fi | 1.628 | 0.941 |
| Connected Home | 1.677 | 0.948 |
| OpenWrt | 2.343 | 1.192 |
| Home Coverage (dev) | 3.015 | 0.475 |
| Полная прогретая прокрутка | 5.178 | 1.848 |
| Быстрые переходы | 5.964 | 2.188 |

Полная прогретая прокрутка 59.83/60.00/59.33 FPS Chromium desktop/mobile viewport/WebKit; 18 быстрых переключений 59.82/59.80/57.24 FPS. В этих прогретых прогонах Chromium longtask observer не зафиксировал >50ms задач. Сопоставимые Hero 011→014 3.114→2.426 ms desktop/0.691→0.682 mobile GPU p95, reveal 5.601→5.132/1.704→1.596 (одинаковые draw/triangles); профиль полного сайта 014 шире, чем скролл Hero в 011, max профилей не трактуем как строго одинаковый benchmark.

Отдельный замер Astra 960×660/DPR1, 64 GPU queries: Wi-Fi waves .738, volume .823, streams .746, hybrid .803 ms p95; coverage .813; diagnostics laser 1.059, circuit 1.056, thermal 1.074 ms. Все 59.97–60.09 FPS, не физический телефон. 
36 переключений после полного прогрева: 219 geometries / 20 textures / 33 programs, тот же UUID environment/PMREM, грубый Chromium heap после GC 15.2 MB → 15.2 MB во всех 12 проверках. Никаких дополнительных render targets в новых мирах. Учтена одноразовая lazy-аллокация после первого перехода, не выдаётся за прогрессирующий leak.
25/25 browser (20 011 + 5 новых), 15/15 Node, 2/2 pytest, Ruff. Axe 34 фазы 0 нарушений; 151/151 фактических выборок цветов поверх отрендеренных фонов, min 6.207:1 при требуемом 4.5 или 3; min запас 1.707. Incomplete color-contrast/label-content-name-mismatch дополнительно рассмотрены; не заявляем физический iPhone или полный WCAG аудит.
Feature production 58 файлов / 2 823 776 B (+139 370 B, +5.19% от 011); Lab 74 / 2 971 431 B. 13/13 публичных production-файлов HTTP200 SHA256 exact; remote production a5ba009, remote feature отсутствует.
Холодный реальный проход с первого Hero до конца страницы за 10.5s, без предварительной загрузки новых миров: Chromium desktop 59.81 FPS / p95 17.8ms / max33.4ms, mobile viewport 59.81 /18 /33.4; 4 lazy imports (internals/diagnostics/router/network field), ровно один canvas, все три мира сменились. По одной long task 56/51ms при первой загрузке мира. WebKit 59.14 FPS / p95 18ms / единичный max95ms; PerformanceObserver longtask недоступен/не сообщил записей, GPU query недоступен. Прогретые проходы без Long Task >50ms Chromium. Это desktop Mac + мобильные viewport, а не физический iPhone.

## 015–016 — измерения реального сайта (28.12.2026)
Расширенный Lighthouse (6.5s, реальный запрос Three.js/app во всех 10, internals/все дополнительные worlds ленивы). 014 Mobile 99 → 016 median 99/worst 98 (4×99, 1×98); Desktop 100 во всех пяти. Все 10: accessibility/best practices/SEO 100, CLS0. Mobile LCP p50 1580→1656 ms (worst 1656); TBT 99→103 ms (worst 121.5); Desktop LCP 485→485 ms, TBT0. Все целевые пороги выдержаны. Небольшое изменение LCP (+75ms) и TBT (+4ms) не скрываем.
41 GPU/rAF профиль (Chromium Metal ULTRA 1440/DPR2 и MEDIUM 390/DPR3, WebKit HIGH 390/DPR2), прогретый FPS 59.70–60.04, без longtask >50ms. GPU p95 максимум desktop 6.193ms (disassembly, 014 max5.964), mobile viewport 3.374ms (rapid switches, 014 max2.188, более длинный маршрут 016). Max 152 draws и 85143 tris (не увеличены относительно 014). Workbench 18 draws/12488 tris; Coverage 83–85/27460–27684. Finale открытие 148/81113, экран 60/47076 desktop (same model). GPU p95 workbench 1.577/.948ms, finale screen 1.794/1.083ms, coverage max3.997/.960ms.
Холодный полный 16s scroll: Desktop 59.75FPS (p95 18.2/max34.9ms, одна longtask54ms), mobile viewport Chromium 59.81 (p95 18.2/max33.4ms, одна 50ms), WebKit 59.37 (p95 18/max107ms; timer/longtask observer ограничения). Все пять world viewport переключены, один canvas; opt-in coverage не загружен. WebKit cold отдельный spike требует внимания при физической приёмке; это замеры Mac, не iPhone.
36 переключений после warmup: 301 geometry/28 texture/38 shader programs/77 listeners/19.3 MB heap стабильны по шести снимкам, один environment/model/renderer/context/FrameLoop; steady pending RAF1, кратковременный общий peak4 включая DOM scheduling.
29/29 browser, 16/16 core, 2/2 packaging, Ruff, 48 Axe 0 нарушений, 95/95 контраст. Точный candidate pack 64 файла / 2923831 B (+100055 B к 014); Lab 80 / 3070746 B. Полный эксперимент и 9 H264 silent, raw metrics и 10 JSON в единственном архиве. 13/13 public SHA неизменны.

## 017–021 RC1 — стресс и cold profiling
Профилирование WebKit baseline 016 и кандидата воспроизвело отдельные интервалы ~75–112ms при переходе p≈.9 (смена размера canvas/Explorer) и первом раскрытии платы/диагностике. В исходнике Three r188 setPixelRatio сам вызывает setSize(old logical dimensions), затем SceneHost повторял setSize(new). RC1 использует atomic setDrawingBufferSize(width,height,dpr), без reallocation при shadow-only изменении. Контроль до/после: 107ms у первого кандидата и 88ms после atomic (baseline paired 112ms); это единичные наблюдения, не причинная сертификация GPU. Синхронный draw/profile marks и асинхронные WebKit compositor stalls различать; остаточный пик не скрывать.
Финальный стресс 970.5s (16.18 мин), 50 полных native scroll вниз/50 вверх, 30 Explorer/30 Coverage/30 anchors, 20 pause/20 resize, 10 actual context lost/restored, 3 synthetic BFCache, 60s controlled lifecycle freeze request. 0 pageerror/HTTP failure. На циклах 30 и 50 одинаково 309 geometry/29 textures/44 programs, 39 физических GL framebuffers, 26 MB грубый heap/GC, 375 DOM/81 tracked listeners, steady pending RAF1, active context1. 31 cumulative contexts — intentional rebuild; параллельных нет. Active cycles 59.85–60.01 FPS, медиана sample p50/p95/p99 16.7/18.2/18.6ms. Первые ~4.5 мин параллельно шла functional QA; остальные cycles isolated. Headless second tab оставил visibility=visible, CDP freeze не доказал остановку кадров (frame продолжал расти); отдельное управляемое simulated document.hidden проверяется дополнительно. Физический iPhone остаётся предметом приёмки.

Повторная cold-series без конкурирующей QA: WebKit 016 (73/106ms peak), RC1 (78/102/111ms peak), p95 18ms, 59.32–59.56 FPS. RC1 111/102/78ms в ~45–95ms после resize (синхронно 0–1ms), что согласуется с asynchronous compositor/driver stall, но не устанавливает строгую причинность. Устранение избыточной backing-buffer операции подтверждено кодом; **стабильного снижения WebKit peak по серии нет**. Cold desktop Chromium baseline max50.2ms → RC1 34.5ms, mobile viewport Chromium 34.5ms, 32s спокойные проходы ~59.9 FPS. Все пять основных миров реально переключены; Coverage загружена отдельно по запросу. WebKit cold hitch остаётся честным ограничением перед физической приёмкой.
Длина закрытой страницы: WebKit 390×844 13390→13480px (+90px), services y2606 unchanged, contacts y11598→11664; Chromium 1440×900 12273→12376px (+103px), services y3676 unchanged, contacts y10365→10444. Добавлена только компактная native-disclosure строка; нет обязательного просмотра сцен, MAX и anchors skip. Controlled route 16s fast, 32s calm — не предполагаемое время чтения.

Final extended Lighthouse: Mobile **10/10 = 99**, Desktop **5/5 = 100**, all 15 A11y/BP/SEO100, CLS0. Real app/Three requested in all 15; internals/extra worlds/Coverage poster & module lazy. Mobile LCP p50 1655/worst1729ms (016 1656 median), TBT p50 95.75/worst104ms (016 103), SI p50 2506ms, 38 requests, transfer 2590504B; Desktop LCP p50 484/worst486ms, TBT0, SI713ms, 38 requests, transfer 2627048B. All thresholds met.
41 final steady GPU profiles: Chromium desktop 59.73–60.04 FPS, GPU max p95 6.624ms (016 6.193); mobile viewport 59.93–60.03 FPS, GPU max p95 3.453ms (016 3.374); WebKit 59.48–60.45 FPS, query unavailable. Max152 draws and 85143 tris unchanged. Individual profile variation not an across-the-board speedup; no visual simplification. Workbench18 draws/12488 tris; Coverage83–85/27460–27684. Separate cold profile max WebKit111ms and p95 18ms, no claim of eliminated hitch.
