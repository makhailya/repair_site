# MAKHAILYA — ремонт и настройка техники

Статический сайт услуг в Балтыме и Верхней Пышме. HTML, CSS, шрифты с лицензиями SIL OFL, иллюстрации и контакты собраны в этом репозитории. Сайт не зависит от ресурсов сайта массажа.

```bash
output="$(mktemp -d)/public"
python3 scripts/package_site.py "$output"
python3 scripts/check_site.py "$output"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$output"
```

Локальный просмотр на `http://127.0.0.1:8000/`. Команды используют Python 3.9+. GitHub Actions проверяет локальные ссылки, якоря, sitemap, metadata и JSON-LD на push и pull request. Публикация запускается отдельно на выбранном хостинге. Сборка для реального адреса и откат описаны в [DEPLOYMENT.md](DEPLOYMENT.md). [Подключение поисковых систем](SEARCH_CONSOLE_SETUP.md) · [Семантика](SEO_KEYWORDS.md)

## Tech Precision 3D — эксперимент 007–008 (только разработка)

Действующий публичный сайт не изменён. В feature-ветке локальная production-сборка теперь содержит runtime 009–011; для независимого сравнения лабораторий соберите строго ограниченную dev-папку:

```bash
root="$(mktemp -d)"
python3 scripts/package_scene_lab.py "$root/repair_site"
python3 scripts/check_scene_lab.py "$root/repair_site"
python3 -m http.server 8252 --bind 127.0.0.1 --directory "$root"
```

- Scene Lab: `http://127.0.0.1:8252/repair_site/dev/scene-lab/?progress=0` — 0–100%, Play/Pause/Reverse/Reset, цикл, скорость, этап, Explorer, диагностические направляющие.
- Scroll Lab: `http://127.0.0.1:8252/repair_site/dev/scroll-lab/` — обычный скролл вверх/вниз, длины SHORT/STANDARD/CINEMATIC.
- URL: `?progress=1&assembly=orbital&director=product`, `?progress=1&explorer=1`, `?play=forward&clean=1`, `?play=reverse&clean=1`, `?play=loop&clean=1`. Пресеты `stack/orbital/diagonal`, режиссура `product/engineering`, длины Scroll Lab `short/standard/cinematic`. Старые параметры 006 (без mechanics/progress) сохраняют прежние функции.
- Проверки: `npm test`, `npm run test:browser`, `python3 -m pytest -q tests/test_packaging.py`. Локальный production-пакет содержит только runtime Three.js и необходимые ассеты, без dev/ и OrbitControls. 009–011 реализованы локально; не публиковать эксперимент без отдельного согласования.

## REPAIR-3D-009–011 — приёмка настоящей главной страницы

    root="$(mktemp -d)"
    python3 scripts/package_site.py "$root/repair_site"
    python3 scripts/check_site.py "$root/repair_site"
    python3 -m http.server 8260 --bind 127.0.0.1 --directory "$root"

Перейдите по http://127.0.0.1:8260/repair_site/. Hero → обратимая разборка → Bento услуг; «К услугам» пропускает последовательность. Варианты без правки исходников:

- ?static=1 или ?quality=STATIC — без WebGL; также автоматически reduced motion, Save-Data и при недоступном WebGL.
- ?assembly=stack|orbital|diagonal&director=product|engineering|hybrid
- ?length=short|standard|cinematic (250/400/600svh), либо 250/300/400/600.
- ?mobileHero=a|b, ?labels=0, ?transition=calm, ?quality=ULTRA|HIGH|MEDIUM|LOW|AUTO.

Desktop по умолчанию Orbital/Hybrid 400svh, mobile Stack/Product 300svh. Вариант B (CTA до модели) по умолчанию. Все 22 услуги, контакты, FAQ, URL, локальный SEO и JSON-LD сохранены. GitHub Pages сейчас legacy-source; перед публикацией нужен отдельный согласованный переход только на allowlist-артефакт: [план](docs/PAGES_RELEASE_PLAN.md).

## REPAIR-3D-012–014 — Digital Diagnostics & Connected Home

Три мира на настоящей странице: ноутбук → диагностика → домашняя сеть. Один переносимый canvas/SceneHost/FrameLoop; CSS sticky и нативный скролл, статические изображения остаются, пока мир не готов. Новые объекты создаются только при приближении к соответствующему разделу; домашние устройства и поле — после 60% истории роутера. Все тексты услуг, оговорки, SEO и MAX сохранены.

- `#diagnostics` — пять существующих этапов и визуальная диагностика. `?diagnostics=laser|circuit|thermal|hybrid#diagnostics`, `?diagLayout=static#diagnostics` — сравнение пресетов/компоновок.
- `#router-focus` — четыре направления услуг. `?router=graphite|titanium|midnight&wifi=waves|volume|streams|hybrid#router-focus`. По умолчанию Titanium Network + Hybrid B/C; `?routerView=home|openwrt|ports|leds|front|rear|top|threequarter|mobile#router-focus` — отдельный ракурс.
- `dev/router-lab/?variant=titanium&view=ports` — семь контрольных ракурсов, прогресс, воспроизведение, три модели и режимы.
- `dev/router-lab/?world=diagnostics&preset=thermal&progress=.75` — диагностика.
- `dev/router-lab/?world=coverage&placement=corner` и `placement=center` — эксперимент квартиры, только dev. Не радиочастотный расчёт; никаких dBm, температур, скоростей или гарантированного покрытия.
- `?static=1`, reduced-motion, Save-Data, пауза, no-JS/no-WebGL: исходные HTML-тексты, FAQ и CTA остаются доступны. Никаких внешних runtime-зависимостей.

Сборка как выше, labs-only расширение строго по allowlist. Действующий Pages не менялся. После 014 — визуальная приёмка владельца, 015 только отдельной задачей.

### Локальный этап 015–016
Precision Workbench и обратимая финальная сборка **того же ноутбука** на одном SceneHost. Сравнение: `?workbench=compact#area` / `?workbench=top#area`; экран `?finaleScreen=working|ready|signature#contacts`, длительность `?finaleLength=130|180|220#contacts`. Экспериментальная миниатюра Wi-Fi: `?coverage=1&coverageOpen=1&placement=corner|center|ap#coverage-experiment`; не является инженерным измерением. Все альтернативы дополнительно в Router Lab. Контакты доступны независимо от анимации.
Владелец получает один полный архив каждого этапа с HANDOFF.md, исходниками, сборкой, видеодемонстрациями, тестами и метриками. После 016 — остановка для приёмки, без публикации.
