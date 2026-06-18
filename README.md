# Мини-карта в реальном времени на WebGL2

Итоговый проект по компьютерной графике: браузерное приложение на чистом WebGL2, где мини-карта и окно Picture-in-Picture реализованы через Render-To-Texture.

В проекте не используются графические движки и вспомогательные библиотеки вроде Three.js, Babylon.js, Pixi.js, p5.js или glMatrix. Матрицы, камеры, буферы, FBO, текстуры, шейдеры и render pipeline реализованы вручную на JavaScript.

## Что реализовано

- 3D-сцена гоночного трека с управляемой машинкой.
- Основная perspective chase-camera, которая следует за машинкой.
- Мини-карта в реальном времени: сцена рендерится top-down orthographic camera в FBO texture.
- Picture-in-Picture: отдельная камера рендерит сцену во второй FBO texture.
- UI-квадраты, которые выводят RTT-текстуры поверх основной сцены.
- Процедурная геометрия: трасса, бортики, башни, бонусы, финишная зона и машинка.
- Локальные текстуры дороги и земли с UV-координатами.
- Простое directional lighting с нормалями.
- Корректное изменение размера canvas и FBO при изменении окна.

## Как запустить

Нужен локальный HTTP-сервер, потому что приложение использует ES modules.

Вариант с Node.js:

```bash
node local-server.cjs 8000
```

Затем открыть в браузере:

```text
http://127.0.0.1:8000/
```

Если порт `8000` уже занят, можно запустить на другом порту:

```bash
node local-server.cjs 8001
```

И открыть:

```text
http://127.0.0.1:8001/
```

## Управление

- `WASD` или стрелки — движение машинки.
- `Q / E` — поворот chase-camera.
- `M` — включить или выключить мини-карту.
- `P` — включить или выключить Picture-in-Picture.
- `1` — основная камера за машинкой.
- `2` — отладочный вид сверху.
- `R` — сброс позиции машинки.

## Как работает один кадр

```text
обновить ввод и положение машинки
при необходимости обновить размеры canvas и FBO

renderScene(topDownCamera) -> mini-map FBO color texture
renderScene(pipCamera)     -> PiP FBO color texture
renderScene(mainCamera)    -> default framebuffer

отключить depth test
нарисовать mini-map texture на UI quad
нарисовать PiP texture на UI quad
requestAnimationFrame(next frame)
```

## Мини-карта

Мини-карта создается через отдельный framebuffer object.

Каждый кадр:

1. Включается `miniFbo` через `gl.bindFramebuffer`.
2. Сцена рендерится той же функцией `renderScene`, но с камерой сверху.
3. Цвет записывается в color texture, прикрепленную к FBO.
4. Depth test работает через depth renderbuffer, прикрепленный к этому же FBO.
5. После основного рендера texture мини-карты выводится на экранный UI quad.

Так как машинка является обычным объектом сцены, она автоматически видна на мини-карте и обновляется при движении.

## Picture-in-Picture

Picture-in-Picture работает похожим образом, но использует второй FBO и отдельную perspective camera.

Эта камера находится в другой точке сцены и каждый кадр смотрит на машинку. Результат рендера записывается в `pipFbo.colorTexture`, а затем выводится в отдельное UI-окно.

## Текстуры

Для дороги и земли используются локальные PNG-текстуры:

```text
assets/road-texture.png
assets/ground-texture.png
```

В геометрию добавлены UV-координаты. Scene shader получает `aUv` и использует `sampler2D`. Для обычных цветных объектов текстурирование отключается через uniform `uUseTexture`.

## Используемые WebGL-сущности

- `VAO`, `VBO`, `IBO` — хранение и описание геометрии.
- Scene shader — рендер 3D-объектов с цветами, нормалями и текстурами.
- UI shader — вывод RTT-текстур на экранные quad.
- `uniform`-матрицы: `model`, `view`, `projection`, `normalMatrix`.
- `sampler2D` — текстуры дороги, земли, мини-карты и PiP.
- Два framebuffer object: для mini-map и Picture-in-Picture.
- Color texture attachment для результата Render-To-Texture.
- Depth renderbuffer attachment для корректного depth test.
- Отдельный `viewport` для каждого render pass.

## Структура проекта

```text
index.html
styles.css
local-server.cjs
assets/
  ground-texture.png
  road-texture.png
src/
  camera.js
  geometry.js
  main.js
  math.js
  renderer.js
  webgl-utils.js
README.md
```
