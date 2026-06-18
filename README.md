# RTT Mini-map WebGL2

Final computer graphics project: a real-time mini-map rendered with Render-To-Texture on pure WebGL2.

The project uses no graphics engines or helper libraries. Matrices, cameras, shaders, buffers, framebuffer objects, textures, and the render pipeline are implemented manually in JavaScript.

## Features

- 3D racing-track scene with a controllable car.
- Perspective chase camera for the main scene.
- Real-time mini-map rendered from a top-down orthographic camera into an FBO texture.
- Picture-in-Picture camera rendered into a second FBO texture.
- UI quads that display the RTT textures over the main scene.
- Procedural scene geometry: track, barriers, towers, bonuses, finish area, car parts.
- Local road and ground textures loaded as WebGL textures with UV coordinates.
- Simple directional lighting with normals.
- Responsive canvas and FBO resizing.

## Run

Use a local HTTP server because the app uses ES modules.

With Node.js:

```bash
node local-server.cjs 8000
```

Then open:

```text
http://127.0.0.1:8000/
```

If port `8000` is already busy, use another port:

```bash
node local-server.cjs 8001
```

## Controls

- `WASD` or arrow keys: move the car.
- `Q / E`: rotate the chase camera.
- `M`: toggle mini-map.
- `P`: toggle Picture-in-Picture.
- `1`: main chase camera.
- `2`: debug top-down camera.
- `R`: reset car position.

## Frame Pipeline

```text
update input and car
resize canvas and FBOs if needed

renderScene(topDownCamera) -> mini-map FBO color texture
renderScene(pipCamera)     -> PiP FBO color texture
renderScene(mainCamera)    -> default framebuffer

disable depth test
draw mini-map texture on UI quad
draw PiP texture on UI quad
requestAnimationFrame(next frame)
```

## WebGL Objects Used

- `VAO`, `VBO`, `IBO` for geometry.
- Scene shader with position, normal, color, and UV attributes.
- UI shader for drawing FBO textures.
- `uniform` matrices: model, view, projection, normal matrix.
- `sampler2D` textures for the road, ground, mini-map, and PiP views.
- Two framebuffer objects: mini-map FBO and PiP FBO.
- Color textures attached to FBOs.
- Depth renderbuffers attached to FBOs.
- Separate `viewport` setup for each render pass.

## Project Structure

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
