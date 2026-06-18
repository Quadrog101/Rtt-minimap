import { Mat4 } from './math.js';

export function makePerspectiveCamera(position, target, aspect, fovDegrees = 55) {
  return {
    view: Mat4.lookAt(position, target, [0, 1, 0]),
    projection: Mat4.perspective((fovDegrees * Math.PI) / 180, aspect, 0.1, 160),
    position,
    target,
  };
}

export function makeTopDownCamera(center, span, aspect) {
  const halfX = (span * aspect) / 2;
  const halfZ = span / 2;
  return {
    // Камера мини-карты стоит высоко над сценой и смотрит строго вниз.
    view: Mat4.lookAt([center[0], 48, center[2]], [center[0], 0, center[2]], [0, 0, -1]),
    projection: Mat4.orthographic(-halfX, halfX, -halfZ, halfZ, 0.1, 120),
    position: [center[0], 48, center[2]],
    target: center,
  };
}
