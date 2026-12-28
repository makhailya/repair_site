# ADR / Tech Precision 3D

- **D-001** Production — legacy Pages branch `codex/task-001-local-seo`, не main. Изолированная локальная feature, zero remote writes, публичный pack фиксирован.
- **D-002** Procedural geometry, Three r188, ES Modules, no CDN. Blender не найден, не устанавливать. Комбинированный GLB при реальной необходимости позже; текущая внешняя модель оригинальна, no brand. Применён опыт Warm Serenity, но код автономен.
- **D-003** Single renderer/loop; no probe context beyond renderer, runtime ошибки приводят к статическому poster. GPU timer не синхронизировать с GPU блокирующим вызовом. Pixel budgets + adaptive quality.
- **D-004** Lab dev-only explicit static allowlist. Production `package_site.py` unchanged, source branch legacy deployment risk зафиксирован; нельзя выкладывать dev в Pages root.
- **D-005** Render on demand when paused/hidden; reduced motion и Save-Data — statically rendered poster без динамического импорта. Native inputs, settings strict validation. Camera orientation from absolute poses; `EXPLODED` есть как planned pose, сама механическая разборка пока disabled.
- **D-006** Shader startup/PMREM: не запекать тяжёлые детерминированные ресурсы до измерения; loan from SPA-011A — stage geometry/PMREM/shader init, offline bake при измеренной проблеме. До Hero интеграции runtime не участвует в Lighthouse production.

- **D-007** Context restore: первоначальная реконструкция только studio дала визуальное отличие (MAE 11,58), несмотря на восстановленный WebGL. Переинициализируем весь app строго после dispose старого, сохраняем настройки и положение камеры; после фактического WEBGL_lose_context + restore screenshot MAE 0.0.
- **D-008** Titanium рекомендован по пяти художественным итерациям Astra 6.2: контраст клавиш, портов и граней. Graphite и Midnight сохранены. Fog действует только на фон/студию, не затемняет сам ноутбук при мобильном кадрировании.
- **D-009** Internals lazily loaded via app, compose/open visibility switches not a disassembly timeline; all model/overlays disposed with app. Preserve external topology and 003 default variant, add D as opt-in.
- **D-010** Mechanical envelope + stable screw IDs/attachment axes and port coordinates export. Broad-phase AABB major parts and real port vertices checked, expected contacting components allowed; no CAD claim. SO-DIMM A/B independent pivots and M.2 independent screw before stage 007, no animated extraction.
- **D-011** PCB local procedural artwork + instanced geometry; selected traces are same polylines as artwork, no opaque screen-wide neon. LOD only microscopic arrays; no arbitrary mesh decimation on user-facing macro.
- **D-012** Thermal/Fan graphical effects, not thermodynamic computation. Rotor velocity exponential smoothing, angular rate visually slowed (8.6 rad/s upper visual cap), no independent rAF. Cool blue→red overlay opt-in with disclosure; airborne particles stylized.
- **D-013** Restore full app and camera on actual GL context loss. After restoring, initially unrendered geometry is expected to upload on first use; distinguish warmup allocation from leak (warm all variants/components before comparison).

## ADR · 007–008
- Механика — абсолютные координаты и собственные оси; никакого накопления delta-трансформаций. Презентационная модель, не точная CAD/сервисная инструкция.
- Корень делает плавный поворот X +π, локальный -Y означает извлечение из днища. Внутренние порты находятся внутри стенки; предварительный продольный выход PCB +Z .035, затем подъём. Сохраняется положение всех семи портов по сборке. Не разрываем припаянные компоненты.
- Восемь D-винтов captive, ход .021, два оборота, stagger .006; крышка не исчезает, хранится сбоку. Финальный путь крыши проходит через очищенную плоскость над аккумулятором. Для крепежа и шлейфов — service nodes, объединение только внутри одной движущейся детали.
- Camera Director без собственного таймера. Базовая камера 006 при p=0; два стиля и отдельные мобильные раскладки. Зона выбора компонента в Explorer — только разобранное состояние; доступный select и Escape, не блокировать touch-scroll.
- Три длины Scroll Lab — исследовательские, не production. Не выбирать финальный вариант за владельца. Отчёт о broad-phase не равен mesh collision/physics.

## ADR · 009–011
- Hero использует существующую модель, а не новый движок. HTML poster видим сразу, opacity/background/позиции согласованы с живой сценой. На mobile B (CTA перед ноутбуком), desktop Orbital/Hybrid 400svh, mobile Precision Stack/Product 300svh.
- Hybrid сохраняет Product и добавляет несколько выразительных Engineering акцентов, а не все крупные планы. Кадры и варианты можно сравнить через URL, лаборатории не включаются в production.
- В момент первичного входа shader uniforms и небольшой поворот/крышка уступают абсолютной последовательности при нативном scroll. Не стартуем полное вступление при повторном Hero/context restore.
- Вместо 4 новых WebGL-сцен используем заранее отрендеренные оригинальные alpha WebP и CSS tilt/depth (дешевле, без отдельных контекстов), native hover только для fine pointer; обязательные услуги всегда видны. Переход к услугам деликатный: те же RAM / SSD в карточке и продолжение технических линий, без рискованной телепортации отдельной сцены.
- Сохранён canonical, OG, JSON-LD, все исходные links и услуги. Батарея объясняется как компонент, не придумываются подтверждённые ремонтные услуги/цены/гарантии.
- Production pack локально расширен allowlist runtime/6 WebP, debug guides + OrbitControls/dev остаются отдельно. Legacy GitHub Pages не означает безопасное source exclusion; переход на Actions artifact — только по новому разрешению.

- **D-025** (012) Постер Hero заново снят с *первого* WebGL-кадра, а не с произвольного позднего ракурса; небольшое увеличение мобильной модели на основе дистанции камеры, B/CTA не меняются. Никаких CSS transform canvas. Hover shine умеренно усилен.
- **D-026** (012) Единый SceneHost с перемещаемым canvas, общая studio/PMREM/camera/FrameLoop/GpuTimer/QualityManager. Не добавлять renderer. Отдельное владение cloned diagnostic materials/instance buffers; PCB geometry/maps заимствованы и не освобождаются диагностическим миром.
- **D-027** (012) Sticky desktop: исходная секция/пять этапов слева, большая плата справа; мобильный sticky visual занимает доступный экран, имеет подпись текущего этапа, полный список остаётся в HTML ниже. Static layout доступен для сравнения. Не блокировать свайпы, не перемещать текст в canvas.
- **D-028** (013) Astra рекомендует Titanium Network: светлая крышка читается лучше на мобильном, общий Midnight Network стиль и Graphite/Midnight сохранены. Абсолютный кабель/шарниры, spherical orbit, no brand. OpenWrt — условная полупрозрачная схема, не реальная панель.
- **D-029** (014) Hybrid A+B diagnostics и B+C Wi-Fi, без перегруженных прозрачных сфер, домашние устройства ленивые. Квартира только dev через отдельную factory, относительное ослабление художественное. Не утверждаем скорости, температуры, dBm или гарантии. Никаких новых неподтверждённых услуг.
- **D-030** (014) Rendered poster на каждом viewport при смене миров/отказе; прямые якоря 012/013 загружают соответствующий вид, #services/#contacts не запускают скрытый Hero. Контекст restore, manual pause, BFCache и reduced/Save-Data общие. Физический iPhone — gate владельца. Не начинать 015 и не публиковать.

## 015–016 · решения локальной версии
- D-015.1: Precision Workbench, созданная процедурная сцена, компактная A по умолчанию; B сверху остаётся в Router Lab и query-вариантах. Без вымышленных фотографий владельца.
- D-015.2: Home Coverage — архитектурная миниатюра, три положения `corner|center|ap`; общие ресурсы и один SceneHost. Основной сайт не показывает эксперимент без `?coverage=1`; открытие details инициирует загрузку, выбор владельца отдельно. Волны и затухание условны, не RF-симуляция, не обещание скорости.
- D-015.3: FAQ штатные details/summary, CSS feature detection для плавности, семантика и работа без JS сохраняются.
- D-016.1: Finale использует тот же AssemblyController/Camera Director/корень модели, обратимый piecewise smooth progress, единый renderer/context/FrameLoop. Никакой второй модели. Статический экран A и собственные процедурные B/C, Signature рекомендован. 180svh desktop / 130svh mobile, сравнение 130/180/220. Контакты доступны без прохождения, mobile CTA за пределами canvas и aria-hidden.
- D-016.2: Полный ZIP на каждом этапе, включая проверенную сборку, source, HANDOFF.md, все кадры, видео, метрики, diff, SHA и открытые вопросы. Без приватных файлов/кеша/зависимостей; не заменять облегчённым.

## 017–021 · RC1
- D-017.1: Coverage теперь native disclosure непосредственно после истории router, закрыт при обычном входе. Прямая ссылка раскрывает, выбор позиции на том же renderer; отдельная кнопка закрытия/Escape возвращают фокус к summary. Caption скрыт только здесь как дублирующий пояснение.
- D-017.2: На narrow canvas диагностики/роутера/Workbench и подпись физически разделены; в short landscape сцены nonsticky, Hero компактный (no fake progress), Finale не 72 px. Полная scroll история в portrait; не обещаем полные фазы compact landscape.
- D-017.3: Root font ≥24px или CSS zoom >1.5 → обычный HTML-first layout и отсутствие sticky/GPU. Изменение из ResizeObserver только через rAF; scale normal восстанавливает пользовательское motion preference. Safe-area и wrapping без скрытия реального контента.
- D-018.1: Three r188 setPixelRatio внутри вызывает setSize(old logical dimensions); прежний resize повторно выделял буфер. Используем атомарный setDrawingBufferSize(width,height,dpr), shadow-only quality не вызывает лишний resize. Реальные измерения профиля не смешиваем с GPU time; ?profile=1 сохраняет User Timing фаз только для QA.
- D-021.1: default/production branch подтверждена read-only: codex/task-001-local-seo, legacy root. Локальный manual-only workflow template вне .github/workflows; миграция Stage A workflow-only, восстановление прежнего 13-файлового artifact до RC merge. Private bundles исключены из ZIP.
