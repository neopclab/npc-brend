# NeoPC · Видео на главной

Откройте cinema.html в корне распакованного комплекта. Это локальная примерка к блоку «Техника снова в строю». Действующий сайт не менялся. Видео иллюстрирует техпроцесс. Сведения о съёмке лежат в [credits.md](../06-Sources/films/credits.md).

| Вариант | Кадр | Назначение |
| --- | --- | --- |
| bench | 1440 × 972 | Блок .photo-frame с отношением сторон 1,48 |
| bench-mobile | 768 × 518 | Узкий экран, до 710 px в примере |
| bench-wide | 1920 × 1080 | Полноэкранный блок 16∶9 |

В каждом каталоге есть постер JPG. В двух вариантах для блока есть и WebP. Все ролики без аудио, по 15 секунд при 24 кадрах в секунду. Стык цикла проходит внутри одного плана пайки. Сохраните на сайте текстовый заголовок и привычную кнопку заявки.

## Подключение в React

Скопируйте папки bench и bench-mobile вместе с содержимым из 04-Video в public/video. В компоненте Home.jsx внутри .hero-visual .photo-frame замените фотографию компонентом BenchFilm. Соседние элементы .scan и .bench-label оставьте на месте. Для отдельной вёрстки HTML см. также работающий пример cinema.html.

```jsx
import { useEffect, useRef, useState } from 'react'

export function BenchFilm() {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => { if (motion.matches) video.pause() }
    if (!motion.matches && !navigator.connection?.saveData) {
      video.play().catch(() => {})
    }
    motion.addEventListener('change', stop)
    return () => {
      motion.removeEventListener('change', stop)
      video.pause()
    }
  }, [])

  return <>
    <video ref={ref} className="bench-film" playsInline muted loop preload="none"
      poster="/video/bench/bench.webp"
      aria-label="Пайка, диагностика платы и проверка охлаждения"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
      <source media="(max-width: 710px)" src="/video/bench-mobile/bench-mobile.mp4" type="video/mp4" />
      <source src="/video/bench/bench.mp4" type="video/mp4" />
    </video>
    <button className="bench-toggle" type="button"
      aria-label={playing ? 'Пауза' : 'Воспроизвести'}
      onClick={() => playing ? ref.current.pause() : ref.current.play().catch(() => {})}>
      {playing ? 'Ⅱ' : '▶'}
    </button>
  </>
}
```

```css
.photo-frame { position: relative; overflow: hidden; aspect-ratio: 1.48; }
.bench-film { display: block; width: 100%; height: 100%; object-fit: cover; }
.bench-toggle { position: absolute; z-index: 4; right: 16px; bottom: 16px;
  width: 44px; height: 44px; border: 1px solid #ffffff66; color: white;
  background: #080717bd; cursor: pointer; border-radius: 50%; }
.bench-toggle:focus-visible { outline: 3px solid #ba9bff; }
```

После интеграции проверьте, что кнопки не перекрываются подписью и сканирующей линией. Проверьте режим уменьшенного движения. При заблокированном автозапуске посетитель видит постер и кнопку запуска.
