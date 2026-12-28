# REPAIR-3D-000..003

- 000: точный production SHA/ветка, worktree/status, SHA-256 всех публичных файлов, baseline Lighthouse/контент, roadmap/invariants.
- 001: локальная независимая Three r188, reusable core и pure tests; quality x DPR, fallback, loop/dispose/restore, без production-загрузки.
- 002: lab control panel (camera, quality, exposure, light, materials/body, lid, wireframe, parts, pause, orbit, import/export JSON, reset, clean; progress отключён и помечен до 007), debug metrics; separate packaged root.
- 003: внешний корпус, 78 отдельных клавиш (инстансная отрисовка), дисплей/камера/рамки/hinges, порты отдельной реальной геометрией, тачпад, вентиляция, крепёж, днище и ножки; 0–135° lid, отдельные группы для будущей разборки. Сравнить 3 варианта и 3 художественные итерации с открытием скриншотов, desktop/mobile, фронт/зад/верх/низ/макро/порты/wireframe, четыре немых video. Browser Chromium+WebKit, 9 viewport, quality, leak cycles, context loss/restore, BFCache, static. Манифест production неизменен. Остановиться после 003; не начинать компоненты внутри.

## 004–006 (предрелизное исследование)
- 004: geometric datum, отдельный D-cover, 8 captive screw attachment points, 7 I/O сопряжений, оригинальная внутренняя архитектура в 13 sibling parts, y-boundary и broad-phase AABB major components, независимые SO-DIMM pivots/M.2 screw. Чёрная герметичная 3-cell battery/BMS, RAM, M.2, WiFi, speakers, cables. Case visibility/isolates/X-ray/attachments и новые macro poses.
- 005: два цвета Graphite/Deep Blue PCB, traces/lands/6 mounts/SMD/solder/VRM/silkscreen. Circuit Flow exact eight selected traces as shared data, brightness/speed/density/tint/individual effects. Human visual review.
- 006: centrifugal fan 24 bent blades, separate rotor around Y, copper flattened tubes, thermal plate, 42 fins, actual exhaust alignment, power cable, speed ramps, illustrative thermal/airflow. New Titanium Midnight variant, mode URLs and clean, no heavy import with assembled. QA both engines nine widths, actual GPU/rAF/CPU profiles closed/open/macro/fan/flow/thermal/xray, dispose and context restore. Full/lite artifacts, 8 silent videos, TTL LAN. Stop after 006, no 007, no remote writes.

### REPAIR-3D-007–008 — dev acceptance
- [x] Absolute assembly controller, captive screw sequence, D-cover, battery/connector, RAM/SSD/Wi-Fi, joined cooling/heatpipe, fan, motherboard/ports.
- [x] Three presets × portrait/landscape, two camera styles, native scroll lengths, reversible Scene Lab controls, Component Explorer.
- [x] Test 100 cycles, 1000 random progress states, twenty visual cycles, actual context restore and legacy regression.
- [ ] Owner visual acceptance on physical iPhone (not claimed complete); choose composition and camera. 009 after explicit owner direction only.

### REPAIR-3D-009–011
- [x] 009 HTML-first cinematic Hero, alpha poster, adaptive camera, original display shader/intro; mobile A/B.
- [x] 010 native sticky reversible 007–008, Hybrid Cinematic, captions from actual services, projected callouts, optional raycast Explorer, skip/MAX.
- [x] 011 four original alpha WebP Bento, hover CSS-depth, existing 22 services and 5 diagnostic steps, router/FAQ/contacts/SEO.
- [x] Runtime allowlist, no OrbitControls/debug guides/dev/ in production; independent dev package; safe Pages publication plan.
- [ ] Личная визуальная приёмка на физическом iPhone, решение о дальнейшей разработке и отдельно о публикации.

### REPAIR-3D-012–014 — локальная приёмка
- [x] 012: Hero poster/first-frame match и умеренное увеличение mobile B; hover shine, пять исходных этапов, общие PCB/cooling resources, spatial Laser/Circuit/Thermal/Hybrid, абсолютные состояния, static/sticky сравнение.
- [x] 013: три корпуса Graphite Pro / Titanium Network / Midnight Performance, четыре шарнира, 4 LAN + 1 WAN, Power/WPS/Reset, LED, винты/ножки/стыки/маркировка. Абсолютная вставка RJ45 и закреплённый конец кабеля, сферический camera orbit, семь ракурсов.
- [x] 014: Waves / Volume / Streams / Hybrid, Connected Home, OpenWrt illustrative, dev-only Home Coverage corner/center, опциональный hover/tap без scroll interception, общие quality/pause/restore.
- [x] 18 ширин×движков для новых миров, 36 переключений со стабильными resources, 30 циклов механики маршрутизатора по 101 точке, весь исходный functional regression, Axe и ручные выборки контраста.
- [ ] Личная визуальная приёмка на физическом iPhone, выбор пресета и решение о дальнейшем этапе. Никаких push/merge/PR/deploy; 015 не начат.

### REPAIR-3D-015–016 — Personal Brand & Cinematic Finale
- [x] Precision Workbench: оригинальные инструменты, компактный A и вид сверху B, lazy world, абсолютные движения.
- [x] Home Coverage: архитектурная миниатюра с мебелью, дверями, окнами и условным ослаблением по стенам; угловой, центральный и дополнительный AP. Только opt-in; режимы не являются измерением RF.
- [x] FAQ: исходные тексты, нативные details/summary, обратимое мягкое появление, доступная работа без JS.
- [x] Finale: тот же laptop/AssemblyController/Camera Director, реальные компоненты возвращаются на места; три screen режима и три длины; доступные контакты и MAX независимо от анимации.
- [x] Footer: сохранены реальные ссылки на массажный сайт и контакты, электронная линия и возврат наверх.
- [ ] Личная визуальная приёмка владельца на физическом iPhone, выбор Coverage / Workbench A или B / screen и длины Finale. 017 только по новому заданию; до отдельного согласия никакой публикации.

### REPAIR-3D-017–021
- [x] Coverage native details в router, три позиции, точное пояснение, Escape/close + focus return, lazy same context. Static poster без WebGL.
- [x] Mobile: независимые canvas/caption на narrow, short landscape nonsticky, safe-area, крупный текст/zoom 200% отключает pinned motion без потери текста и контактов, возврат к normal.
- [x] 018: инструментирование User Timing (?profile=1), устранение двойного resize framebuffer через Three r188 setDrawingBufferSize, без изменения DPR/материалов.
- [x] 020: художественный аудит Astra с реальными 016/RC1 кадрами; два P1 устранены, P2 compact landscape documented.
- [x] 019–021: 31 browser group, 42 viewport, 14 fallback, 48 Axe, 97 contrast; 16.18min stress, 15 extended Lighthouse, 41 GPU profiles, двойная воспроизводимая сборка и plan rollback.
- [ ] Личная физическая iPhone-приёмка; 022 только по отдельному заданию.
