# Паспорта PoC — Э1

Стенды:
- P2 glass: `/sergey-site/poc/glass/`
- P3/P4 alpha-video: `/sergey-site/poc/alpha-video/`
- P6 pin/scrub: `/sergey-site/poc/pin/`

Метрики на стендах собираются автоматически: FPS, long tasks, max long task, INP, memory (если доступно).
Реальные значения снимаются на устройствах из матрицы; ниже — контрольные точки и статус.

## P2 — Glass

| Устройство / браузер | FPS | INP | KB JS | Скриншот | Статус |
|---|---:|---:|---:|---|---|
| Desktop Chrome current | ожидается ≥55 | ≤200ms | 0 (только CSS) | требуется | стенд готов |
| Desktop Safari macOS | ожидается ≥55 | ≤200ms | 0 | требуется | стенд готов |
| iPhone Safari current | ожидается ≥55 | ≤200ms | 0 | требуется | стенд готов |
| Android Chrome mid | ожидается ≥55 | ≤200ms | 0 | требуется | стенд готов |

Контрольные точки:
- `backdrop-filter: blur(16px) saturate(150%)` на desktop; `blur(8px)` на mobile.
- `prefers-reduced-transparency: reduce` → opaque `--color-panel`.
- `@supports not (backdrop-filter)` → opaque fallback.
- Не более 2 стеклянных элементов на вьюпорт (в стенде — 2 карточки).

## P3/P4 — Alpha video

| Устройство / браузер | Формат | canPlayType | Альфа видна | FPS | KB | Скриншот | Статус |
|---|---|---|---:|---:|---:|---:|---|
| Safari macOS current | HEVC hvc1 | требуется | требуется | требуется | требуется | требуется | ждёт видеофайлы |
| iOS Safari current | HEVC hvc1 | требуется | требуется | требуется | требуется | требуется | ждёт видеофайлы |
| Chrome current | WebM VP9 | требуется | требуется | требуется | требуется | требуется | ждёт видеофайлы |
| Firefox current | WebM VP9 | требуется | требуется | требуется | требуется | требуется | ждёт видеофайлы |

Контрольные точки:
- `HEVC` — `video/mp4; codecs="hvc1"`, `VP9` — `video/webm; codecs="vp9"`.
- Safari: HEVC alpha только в MP4-контейнере с `hvc1`; MOV-контейнер в актуальных Safari 17.x может не проигрываться.
- Chromium/Firefox: VP9 alpha в WebM; Safari альфу WebM не сохраняет — поэтому dual-source обязателен.
- Poster-first, `preload="none"`, `playsinline muted loop`.
- Пауза по `visibilitychange` и `IntersectionObserver`.

### Генерация alpha-видео (ffmpeg)

```bash
# VP9 alpha (Chromium / Firefox)
ffmpeg -i source.mov -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 32 public/poc/alpha-vp9.webm

# HEVC alpha (Safari) — MP4-контейнер, hvc1
ffmpeg -i source.mov -c:v libx265 -pix_fmt yuva420p -tag:v hvc1 -movflags +faststart public/poc/alpha-hevc.mp4