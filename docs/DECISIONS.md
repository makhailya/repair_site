# ADR / Tech Precision 3D

- **D-001** Production — legacy Pages branch `codex/task-001-local-seo`, не main. Изолированная локальная feature, zero remote writes, публичный pack фиксирован.
- **D-002** Procedural geometry, Three r188, ES Modules, no CDN. Blender не найден, не устанавливать. Комбинированный GLB при реальной необходимости позже; текущая внешняя модель оригинальна, no brand. Применён опыт Warm Serenity, но код автономен.
- **D-003** Single renderer/loop; no probe context beyond renderer, runtime ошибки приводят к статическому poster. GPU timer не синхронизировать с GPU блокирующим вызовом. Pixel budgets + adaptive quality.
- **D-004** Lab dev-only explicit static allowlist. Production `package_site.py` unchanged, source branch legacy deployment risk зафиксирован; нельзя выкладывать dev в Pages root.
- **D-005** Render on demand when paused/hidden; reduced motion и Save-Data — statically rendered poster без динамического импорта. Native inputs, settings strict validation. Camera orientation from absolute poses; `EXPLODED` есть как planned pose, сама механическая разборка пока disabled.
- **D-006** Shader startup/PMREM: не запекать тяжёлые детерминированные ресурсы до измерения; loan from SPA-011A — stage geometry/PMREM/shader init, offline bake при измеренной проблеме. До Hero интеграции runtime не участвует в Lighthouse production.

- **D-007** Context restore: первоначальная реконструкция только studio дала визуальное отличие (MAE 11,58), несмотря на восстановленный WebGL. Переинициализируем весь app строго после dispose старого, сохраняем настройки и положение камеры; после фактического WEBGL_lose_context + restore screenshot MAE 0.0.
- **D-008** Titanium рекомендован по пяти художественным итерациям Astra 6.2: контраст клавиш, портов и граней. Graphite и Midnight сохранены. Fog действует только на фон/студию, не затемняет сам ноутбук при мобильном кадрировании.
