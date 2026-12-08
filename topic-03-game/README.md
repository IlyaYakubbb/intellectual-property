# Три двери

Мобильная 2D-викторина по промышленной собственности. Выбери одну из трёх дверей и ответь правильно на десять вопросов подряд. В каждой попытке вопросы идут в случайном порядке. В первом раунде есть 21 секунда, в последнем — 4. Если время истекает, свет гаснет и после сцены проигрыша игра возвращается к первому вопросу.

## Локальный запуск

Из корня проекта запусти `node serve.mjs` и открой [локальную игру](http://127.0.0.1:8000/). Оставь терминал открытым, пока играешь. Сервер нужен для загрузки вопросов из JSON.

## GitHub Pages

Опубликуй в корне выбранной ветки `index.html`, `style.css`, `game.js`, `questions.json`, `.nojekyll` и папку `assets/retro/`. Пути к ресурсам относительные, поэтому игра работает и по адресу с названием репозитория в пути.

В настройках репозитория открой **Settings → Pages**. В разделе **Build and deployment** выбери **Deploy from a branch**, ветку с файлами игры и папку **/(root)**. После публикации ссылка на игру появится в **Settings → Pages**. [Инструкция GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-github-pages-site)

## Источники ассетов

Лицензия оригиналов — [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

- Тайлы деревянного пола и кирпича — SpinachChicken. [Дерево](https://opengameart.org/content/pixel-art-wood-tiles) · [Кирпич](https://opengameart.org/content/pixel-art-brick-tiles)
- Спрайты героя и кадры бега — Luis Zuno (ansimuz). [Warped City](https://opengameart.org/content/warped-city)
- Спрайты мушкетёра — Disthron. [Musketeer Officer](https://lpc.opengameart.org/content/musketeer-officer-caonnon-animated)
- Иконка учебника — Blue. [Pixel Books](https://opengameart.org/content/pixel-books)
- Кадры эффекта крови — Sinestesia. [Blood Splatter 1](https://opengameart.org/content/animations-blood-splatter-1)
- Запись выстрела — Tabasco, один выстрел вырезан из записи. [Gunshot Sounds](https://opengameart.org/content/gunshot-sounds)
- Звук открывающейся двери — Oiboo, укорочен для сцены. [Door Open SFX](https://opengameart.org/content/door-open-sfx)
- Сигнал правильного ответа — Fupi. [Correct Bell](https://opengameart.org/content/correct-bell)
