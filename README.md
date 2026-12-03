# MAKHAILYA — ремонт и настройка техники

Статический сайт услуг в Балтыме и Верхней Пышме. HTML, CSS, шрифты с лицензиями SIL OFL, иллюстрации и контакты собраны в этом репозитории. Сайт не зависит от ресурсов сайта массажа.

```bash
output="$(mktemp -d)/public"
python3 scripts/package_site.py "$output"
python3 scripts/check_site.py "$output"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$output"
```

Локальный просмотр на `http://127.0.0.1:8000/`. Команды используют Python 3.9+. GitHub Actions проверяет локальные ссылки, якоря, sitemap, metadata и JSON-LD на push и pull request. Публикация запускается отдельно на выбранном хостинге. Сборка для реального адреса и откат описаны в [DEPLOYMENT.md](DEPLOYMENT.md). [Подключение поисковых систем](SEARCH_CONSOLE_SETUP.md) · [Семантика](SEO_KEYWORDS.md)
