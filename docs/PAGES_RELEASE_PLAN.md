# План безопасной публикации (не выполнялся)

Фактический Pages source legacy из корня production-ветки codex/task-001-local-seo. Сегодня 13 опубликованных файлов — SHA a5ba0098e4227f92b2992f52bfe560a9b2f42909. Feature 009–014 содержит исходные dev-файлы физически в Git. Простое исключение dev в package_site.py не защищает legacy source. Не сливать feature и не менять Pages до отдельного разрешения владельца.

1. Зафиксировать принятый RC SHA, публичный baseline manifest и резервную копию. Собрать чистый allowlist через package_site.py и check_site.py, проверяя все пути, отсутствие .git, dev, debug, OrbitControls и тестов. Подтвердить canonical/OG/sitemap/JSON-LD и корректность /repair_site/.
2. В отдельном согласованном PR подготовить GitHub Actions workflow: checkout exact SHA, тесты, package/check, загрузка только директории артефакта через upload-pages-artifact, deploy-pages с минимальными разрешениями contents/read, pages/write, id-token/write. Не загружать checkout root. Проверить CI и содержимое артефакта.
3. Только по разрешению владельца переключить Pages source на GitHub Actions. Сначала безопасно опубликовать **известный предыдущий production** allowlist из предыдущего SHA, проверить HTTPS, все 13 SHA, маршруты/контакты/SEO, отсутствие dev и служебных путей (404). Если переключение не прошло — остановиться, вернуть согласованный source и проверить публичный сайт.
4. После личной визуальной приёмки отдельное разрешение на push/PR/merge и деплой выбранного RC. Дождаться CI, публикации, HTTP/SHA всех allowlist-файлов; проверить реальный браузер, WebGL/reduced motion/static fallback, реальные контакты и ссылки, sitemap/Google verification; убедиться, что dev/Scene Lab/Scroll Lab/tests/docs/.git/OrbitControls не доступны извне.
5. Откат — повторно задеплоить неизменный артефакт предыдущего подтверждённого SHA, не force push; при необходимости отдельный согласованный revert коммита с повторным CI. Не переключать на корень ветки с dev-исходниками. Проверить публичные файлы после включения/отката.

Никаких изменений Pages, workflow или удалённых веток в 009–014.

Пакет 014: 58 production-файлов; Router Lab/Home Coverage и старые лаборатории только в отдельном 74-файловом dev package. Перед релизом вновь сверить точный manifest, production deployment и no-dev allowlist.

016: локальная candidate-сборка содержит 64 файла, Lab 80. Coverage доступен исключительно при явном opt-in query и открытии details, модуль/постер не инициализируют WebGL автоматически. До отдельного выбора владельца и разрешения на выпуск не менять production/Pages/workflow. Повторно сверить выбранный RC manifest и список опубликованных файлов перед релизом.

## RC1 (017–021)
Read-only фактически подтверждены: default branch и production `codex/task-001-local-seo`, legacy Pages root branch, remote SHA a5ba0098e4227f92b2992f52bfe560a9b2f42909. Подробный точный порядок миграции и rollback: `docs/ROLLBACK_PLAN.md`. Template `docs/release/pages-rc1.workflow.yml` — НЕ активный workflow; manual-only, source_sha exact production ancestor, artifact only, два воспроизводимых build/check. До отдельного разрешения 022 не переносить в .github/workflows, не менять Pages и remote.
