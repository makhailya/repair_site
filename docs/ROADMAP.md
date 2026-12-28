# Дорожная карта Tech Precision 3D

| Этап | Результат и критерий |
|---|---|
| 000 | Аудит production, manifest, baseline, отдельный worktree/ветка |
| 001 | Независимое ядро Three, SceneHost, FrameLoop, quality, lifecycle |
| 002 | Изолированная Scene Lab, камеры, контролы, чистый кадр, presets |
| 003 | Реалистичная внешняя модель, три варианта, visual acceptance и QA; СТОП |
| 004 ✓ | Внутренние узлы, аккумулятор, SSD/RAM/Wi-Fi, разъёмы, шлейфы; envelope/pivots |
| 005 ✓ | PCB Graphite/Deep Blue, CPU/SMD/contacts/trace data, Circuit Flow |
| 006 ✓ | Охлаждение, радиатор/трубки/вентилятор, thermal/airflow, variant D, Lab acceptance; СТОП |
| 007 | Абсолютный exploded progress 0..1, винты/крышка/модули, точный reverse |
| 008 | Кинематографические camera poses/переходы без дрейфа |
| 009 | Hero: HTML-first CTA, laptop 3/4, lazy start, poster |
| 010 | Native reversible scroll, anchors/resize/BFCache, no hijack |
| 011 | Услуги Bento Grid, 22 существующих пункта и 3D-объекты |
| 012 | 5 этапов диагностики, общий PCB/Cooling, 3 пресета + Hybrid — локально реализовано |
| 013 | Реалистичный роутер, три корпуса, антенны/порты/RJ45 — локально реализовано |
| 014 | Wi-Fi/Connected Home/OpenWrt, dev-only Home Coverage — локально реализовано |
| 015 | Precision Workbench, FAQ и эксперимент Home Coverage A/B/C — локально реализовано |
| 016 | Обратная сборка того же ноутбука, три экрана/длины, CTA MAX — локально реализовано |
| 017 | Отдельная мобильная режиссура, reduced motion, touch |
| 018 | CPU/GPU startup, LOD/bake, asset/texture budget по измерениям |
| 019 | Регрессия браузеров, доступность, SEO, клавиатура и real-device |
| 020 | Финальный визуальный аудит и сравнение |
| 021 | Release candidate, backup, rollback, exact pack QA |
| 022 | Только после отдельного разрешения: PR, CI, Pages, публичная сверка |

### 007–008 · этап приёмки
Реализовать только Scene Lab и Scroll Lab: разборка/сборка, три композиции, два стиля Camera Director, mobile framing, Explorer, тесты. После приёмки — отдельное решение о 009. Production, remote, Pages не менять.

### 009–011 · настоящая главная, локальная визуальная приёмка
Hero, motion, Hybrid/ Product, native sticky, captions/callouts/Explorer, Bento и статические fallback, безопасная упаковка, SEO и тестирование. После 011 остановиться. 012 — только отдельное задание. Не меняем Pages и production branch до отдельного согласия.

После 014 остановиться на визуальной приёмке. 015 не начинать без новой задачи. Действующий production/Pages не трогать.

### 015–016 · локальная приёмка
Пользователь разрешил продолжение после 014. Precision Workbench (A/B), улучшенная квартира (A/B/C, только opt-in), сохранённый доступный FAQ, Cinematic Finale (A/B/C), контакты и подвал. Остановка после 016 для личной визуальной приёмки. Не начинать 017 и не публиковать. Отныне один полный ZIP с HANDOFF.md.

### 017–021 · Release Candidate 1
Фиксация Titanium Midnight / Deep Blue PCB / Hybrid Desktop, Stack Mobile B, Titanium Network Hybrid, Workbench A, Finale Signature 180/130. 017 — короткие viewport, landscape и крупный текст, общая Coverage по запросу; 018 — профилирование cold navigation и atomic buffer resize; 019 — расширенная регрессия, доступность, замеры; 020 — независимый реальный художественный аудит; 021 — exact reproducible release artifact, private restore и план Pages. Стоп на RC1; 022 только после физической приёмки и отдельного разрешения.
