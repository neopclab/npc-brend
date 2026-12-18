# Сборка NeoPC

Готовая галерея и редактор работают без сборки. Команды ниже запускаются из корня проекта в PowerShell. Сборка заменяет одноимённые результаты. Для экспериментов сохраните отдельную копию.

## Источники

В проекте NPC использованы только материалы для оформления. В reference лежат прежние neopc.png, neopc-logo.png и neopc-bot-avatar.jpg из src/frontend/public/brand. Новый знак построен в logo.cjs. Цвета и параметры надписи взяты из src/frontend/src/styles/neo/tokens.css, neo/neopc-ui.css и main.css. В fonts лежат полные Tektur и Onest из локального комплекта NPC, лицензии OFL и оригинальное начертание tektur_logo.ttf из Android. Логотип состоит из контуров пяти букв. Базовый интервал −0,02 em.

Папка 02-Photos содержит исходники встроенного генератора изображений Codex. В prompts.json имена ключей совпадают с именами PNG. Три предметных кадра генерировались по тексту. Для chip и metal использован референс reference/mark-render.png из новой векторной версии. Генерация по тем же запросам может дать другую композицию. Обычная сборка берёт уже готовые PNG с диска.

## Подготовка

Для сборки использовались Node.js 24, Python 3.12 и FFmpeg 7 с libx264 и AAC. В package.json перечислены версии из среды Codex. Если пакеты уже доступны через NODE_PATH, повторная установка не нужна. Путь к Python можно задать переменной $py. При наличии готовой .work с начертаниями этап type.py нужен только после замены шрифтов.

```powershell
npm.cmd install --prefix 06-Sources
$py = 'python'
& $py -m pip install --target .work/python -r 06-Sources/requirements.txt
$env:PYTHONPATH = "$PWD\.work\python"
$env:FFMPEG = 'ffmpeg'
& $py -B 06-Sources/scripts/type.py
```

На компьютере владельца доступна альтернативная конфигурация. Проверьте пути перед выполнением.

```powershell
$rt = (Get-Content "$HOME\.cache\codex-runtimes\codex-primary-runtime\selected-framework" -Raw).Trim()
$py = "$rt\dependencies\python\python.exe"
$env:PYTHONPATH = "$PWD\.work\python"
$env:NODE_PATH = "$rt\dependencies\node\node_modules"
$env:FFMPEG = 'C:\Program Files\TRCCCAP\ffmpeg.exe'
```

## Порядок работы

```powershell
node 06-Sources/scripts/logo.cjs
node 06-Sources/scripts/social.cjs
node 06-Sources/scripts/motion.cjs --sample
node 06-Sources/scripts/motion.cjs
node 06-Sources/scripts/guide.cjs
node 06-Sources/scripts/catalog.cjs
node 06-Sources/scripts/verify.cjs
node 06-Sources/scripts/test-ui.cjs
node 06-Sources/scripts/pack.cjs
```

- type.py создаёт wordmark.json и локальные экземпляры шрифтов в .work. Скрипты .cjs используют относительные пути от корня.
- В copy.json находятся две строки заголовков услуг, вопросы для YouTube и координаты главного объекта. Общая композиция реализована в art.cjs. Размеры и список площадок определены в social.cjs.
- motion.cjs создаёт кадры на Canvas и передаёт их FFmpeg. Ключ CLIP ограничивает сборку одним роликом. Снимите его перед полной сборкой. Временный стереосигнал 48 кГц из sound.cjs сохраняется в .work. У промороликов по три эпизода и финальная заставка.
- catalog.cjs берёт gallery.html и editor.html из scripts и собирает корневые index.html и editor.html. При изменении состава обновите маршрутизацию и названия в catalog.cjs. Данные находятся в 05-Guide/catalog.json.
- verify.cjs полностью декодирует MP4 и пишет SHA-256 медиаматериалов в 05-Guide/checks.json. test-ui.cjs использует установленный Chrome в фоновом режиме без сети. При другом расположении задайте CHROME_EXE. Скриншоты и тестовые выгрузки остаются в .work.
- pack.cjs сверяет контрольные суммы, создаёт архивы в 07-Delivery и проверяет содержимое каждого. В автономной галерее внутри ZIP ссылки на другие архивы скрыты. Сами материалы открываются и сохраняются. ZIP со всем проектом включает инструкции и исходники, без зависимостей и временных файлов.
- Для проверки навыков вызовите `quick_validate.py` из установленного skill-creator по одному разу для каждой папки в .agents/skills. Для него нужен PyYAML.

## Новая серия · Шортсы, мастерская и сайт

Работайте из корня с теми же зависимостями и шрифтами. Файлы из [списка исходной съёмки](films/credits.md) положите в .work/reel строго под указанными именами. В основной сборке и в ZIP оригинальных стоковых клипов нет. Скачайте выбранное разрешение с исходной страницы и проверьте соответствие монтажу. В этом выпуске использовались FFmpeg 7 и NVENC. Для компьютера без NVENC задайте `$env:CPU='1'` для кодирования через libx264.

```powershell
node 06-Sources/films/grade.cjs
node 06-Sources/films/hero.cjs
node 06-Sources/films/cut.cjs
node 06-Sources/films/score.cjs
node 06-Sources/films/publish.cjs
node 06-Sources/films/review.cjs
node 06-Sources/films/library.cjs
node 06-Sources/scripts/catalog.cjs
node 06-Sources/scripts/verify.cjs
node 06-Sources/scripts/test-ui.cjs
node 06-Sources/scripts/pack.cjs Media Project Shorts Workshop Homepage
```

В timeline.json для каждой сцены указаны заголовок, пояснение, планы и число кадров. Вертикальная черта переносит заголовок. План задаётся ключом из grade.cjs, временем начала в секундах, относительными смещениями кадрирования и увеличением. Ключи wet и dust указывают на статичные PNG. Варианты палитры лежат в grade.cjs, графика в titles.cjs. Тайминг монтажного плана задан в кадрах при 24 кадрах/с. Стартовый момент выбирается по исходному времени, затем кадры идут один к одному.

При наличии промежуточных файлов можно пересобрать эпизод через `node 06-Sources/films/cut.cjs short-water/3` с нумерацией от нуля, затем выполнить `node 06-Sources/films/publish.cjs short-water`. При смене длительности обновите и музыку. Ключ JOBS задаёт число параллельных процессов. Передайте ALL=1 для листов со всеми планами в review.cjs. Листы остаются в .work/reel. Для проверки видео и сборки ZIP из готовых MP4 исходные стоковые файлы не нужны.

library.cjs заполняет шаблон films/cinema.html и собирает обзор 05-Guide/shorts.jpg. В трёх дополнительных ZIP pack.cjs оставляет на странице только доступные разделы и локальные ссылки. Если вы начинаете с NeoPC-Project.zip, сначала добавьте в 04-Video каталоги из трёх видеокомплектов или соберите фильмы с нуля. Не перезаписывайте корневую страницу полной версии страницей частичного архива.
