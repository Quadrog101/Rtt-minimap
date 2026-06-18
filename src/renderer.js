import { Mat4 } from './math.js';
import { createProgram, createUiQuad } from './webgl-utils.js';

const sceneVertexShader = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec2 aUv;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat4 uNormalMatrix;

out vec3 vColor;
out vec3 vNormal;
out vec2 vUv;

void main() {
  vec4 worldPosition = uModel * vec4(aPosition, 1.0);
  vNormal = normalize((uNormalMatrix * vec4(aNormal, 0.0)).xyz);
  vColor = aColor;
  vUv = aUv;
  gl_Position = uProjection * uView * worldPosition;
}
`;

const sceneFragmentShader = `#version 300 es
precision highp float;

in vec3 vColor;
in vec3 vNormal;
in vec2 vUv;

uniform vec3 uLightDirection;
uniform vec3 uAmbient;
uniform bool uUseTexture;
uniform vec2 uTextureScale;
uniform sampler2D uObjectTexture;

out vec4 outColor;

void main() {
  float diffuse = max(dot(normalize(vNormal), normalize(uLightDirection)), 0.0);
  vec3 baseColor = vColor;
  if (uUseTexture) {
    baseColor *= texture(uObjectTexture, vUv * uTextureScale).rgb;
  }
  vec3 color = baseColor * (uAmbient + diffuse * vec3(0.78, 0.80, 0.86));
  outColor = vec4(color, 1.0);
}
`;

const uiVertexShader = `#version 300 es
layout(location = 0) in vec2 aPosition;
layout(location = 1) in vec2 aUv;

uniform vec4 uRect;
uniform vec2 uCanvasSize;

out vec2 vUv;

void main() {
  vec2 pixel = uRect.xy + aPosition * uRect.zw;
  vec2 clip = vec2(pixel.x / uCanvasSize.x * 2.0 - 1.0, 1.0 - pixel.y / uCanvasSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  vUv = aUv;
}
`;

const uiFragmentShader = `#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uTexture;

out vec4 outColor;

void main() {
  outColor = texture(uTexture, vUv);
}
`;

export function createRenderer(gl) {
  const sceneProgram = createProgram(gl, sceneVertexShader, sceneFragmentShader);
  const uiProgram = createProgram(gl, uiVertexShader, uiFragmentShader);
  const uiQuad = createUiQuad(gl);

  return {
    sceneProgram,
    uiProgram,
    uiQuad,
    uniforms: {
      model: gl.getUniformLocation(sceneProgram, 'uModel'),
      view: gl.getUniformLocation(sceneProgram, 'uView'),
      projection: gl.getUniformLocation(sceneProgram, 'uProjection'),
      normalMatrix: gl.getUniformLocation(sceneProgram, 'uNormalMatrix'),
      lightDirection: gl.getUniformLocation(sceneProgram, 'uLightDirection'),
      ambient: gl.getUniformLocation(sceneProgram, 'uAmbient'),
      useTexture: gl.getUniformLocation(sceneProgram, 'uUseTexture'),
      textureScale: gl.getUniformLocation(sceneProgram, 'uTextureScale'),
      objectTexture: gl.getUniformLocation(sceneProgram, 'uObjectTexture'),
      uiRect: gl.getUniformLocation(uiProgram, 'uRect'),
      uiCanvasSize: gl.getUniformLocation(uiProgram, 'uCanvasSize'),
      uiTexture: gl.getUniformLocation(uiProgram, 'uTexture'),
    },
  };
}

export function renderScene(gl, renderer, objects, camera, clearColor) {
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(clearColor[0], clearColor[1], clearColor[2], clearColor[3]);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  gl.useProgram(renderer.sceneProgram);
  gl.uniformMatrix4fv(renderer.uniforms.view, false, camera.view);
  gl.uniformMatrix4fv(renderer.uniforms.projection, false, camera.projection);
  gl.uniform3f(renderer.uniforms.lightDirection, 0.35, 0.9, 0.25);
  gl.uniform3f(renderer.uniforms.ambient, 0.28, 0.30, 0.34);

  for (const object of objects) {
    if (object.hidden) {
      continue;
    }

    const model = object.modelMatrix || (object.rotation
      ? Mat4.composeEuler(object.position, object.rotation, object.scale)
      : Mat4.compose(object.position, object.yaw || 0, object.scale));
    const normalMatrix = Mat4.normalFromModel(model);
    gl.uniformMatrix4fv(renderer.uniforms.model, false, model);
    gl.uniformMatrix4fv(renderer.uniforms.normalMatrix, false, normalMatrix);
    gl.uniform1i(renderer.uniforms.useTexture, object.texture ? 1 : 0);
    gl.uniform2f(renderer.uniforms.textureScale, object.textureScale?.[0] || 1, object.textureScale?.[1] || 1);
    if (object.texture) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, object.texture);
      gl.uniform1i(renderer.uniforms.objectTexture, 1);
    }

    gl.bindVertexArray(object.mesh.vao);
    gl.drawElements(gl.TRIANGLES, object.mesh.count, gl.UNSIGNED_SHORT, 0);
  }

  gl.bindVertexArray(null);
}

export function renderUiTexture(gl, renderer, texture, rectPixels) {
  // UI-проход выводит RTT texture на экранный quad. Depth test отключен,
  // чтобы интерфейс рисовался поверх основной 3D-сцены.
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(renderer.uiProgram);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(renderer.uniforms.uiTexture, 0);
  gl.uniform4f(renderer.uniforms.uiRect, rectPixels.x, rectPixels.y, rectPixels.width, rectPixels.height);
  gl.uniform2f(renderer.uniforms.uiCanvasSize, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.bindVertexArray(renderer.uiQuad);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindVertexArray(null);
}
