# Бюджет и baseline (000)

MacBook Air M4, Chromium headless ANGLE Metal. Публичный baseline на действующем HTTPS (Lighthouse 13.8.0, один прогон каждого профиля, не медиана): Mobile performance 92, A11y/BP/SEO 100, LCP 1194 ms, TBT 331 ms, CLS 0, transfer 49,571 B; Desktop 100/100/100/100, LCP 389 ms, TBT 0, CLS 0.00079, transfer 49,563 B. Production Python pack 13 files/216355 B; SHA-256 всех опубликованных файлов совпали.

Цели будущей live integration: desktop 60 FPS/95+, mobile ≥30 FPS/90+, A11y/SEO/BP 100, CLS 0, LCP <2.5s, TBT желательно <150 ms. Бюджет initial ≤350 KB, 3D first ≤5 MB transfer, total ≤15 MB. Lab runtime пока не публикуется. Разделять rAF p95, CPU submit, GPU timer query; измерение Mac viewport emulation не равно физическому iPhone.
