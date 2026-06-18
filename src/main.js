import { makePerspectiveCamera, makeTopDownCamera } from './camera.js';
import { cubeData, cylinderData, planeData } from './geometry.js';
import { Mat4 } from './math.js';
import { createFramebuffer, createSceneMesh, deleteFramebuffer, loadTexture } from './webgl-utils.js';
import { createRenderer, renderScene, renderUiTexture } from './renderer.js';

const canvas = document.querySelector('#glCanvas');
const miniFrame = document.querySelector('#miniFrame');
const pipFrame = document.querySelector('#pipFrame');
const gl = canvas.getContext('webgl2', { antialias: true });

if (!gl) {
  throw new Error('WebGL2 context is not available');
}

console.log('WebGL2 context created:', gl.getParameter(gl.VERSION));

const renderer = createRenderer(gl);
const textures = {
  ground: await loadTexture(gl, './assets/ground-texture.png'),
  road: await loadTexture(gl, './assets/road-texture.png'),
};
const meshes = new Map();

function colorKey(color) {
  return color.map((v) => v.toFixed(3)).join(',');
}

function cubeMesh(color) {
  const key = `cube:${colorKey(color)}`;
  if (!meshes.has(key)) {
    meshes.set(key, createSceneMesh(gl, cubeData(color)));
  }
  return meshes.get(key);
}

function makeObject(name, mesh, position, scale, yaw = 0) {
  return { name, mesh, position, scale, yaw };
}

const groundMesh = createSceneMesh(gl, planeData(64, [1, 1, 1]));
const wheelMesh = createSceneMesh(gl, cylinderData(0.22, 0.32, 20, [0.025, 0.028, 0.032]));
const groundObject = makeObject('ground', groundMesh, [0, 0, 0], [1, 1, 1]);
groundObject.texture = textures.ground;
groundObject.textureScale = [18, 18];
const sceneObjects = [
  groundObject,
];
const animatedBonuses = [];

function addBox(name, position, scale, color, yaw = 0) {
  const object = makeObject(name, cubeMesh(color), position, scale, yaw);
  sceneObjects.push(object);
  return object;
}

function addTexturedRoad(name, position, scale, textureScale, yaw = 0) {
  const object = addBox(name, position, scale, [1, 1, 1], yaw);
  object.texture = textures.road;
  object.textureScale = textureScale;
  return object;
}

// Трасса собрана процедурно из простых box-примитивов, без внешних моделей.
addTexturedRoad('road-north', [0, 0.025, -10], [18, 0.05, 4], [6.6, 1.6]);
addTexturedRoad('road-south', [0, 0.025, 10], [18, 0.05, 4], [6.6, 1.6]);
addTexturedRoad('road-west', [-11, 0.025, 0], [4, 0.05, 20], [1.6, 7.4]);
addTexturedRoad('road-east', [11, 0.025, 0], [4, 0.05, 20], [1.6, 7.4]);
addTexturedRoad('road-corner-nw', [-10, 0.02, -10], [2, 0.04, 2], [0.8, 0.8]);
addTexturedRoad('road-corner-ne', [10, 0.02, -10], [2, 0.04, 2], [0.8, 0.8]);
addTexturedRoad('road-corner-sw', [-10, 0.02, 10], [2, 0.04, 2], [0.8, 0.8]);
addTexturedRoad('road-corner-se', [10, 0.02, 10], [2, 0.04, 2], [0.8, 0.8]);
addBox('finish', [0, 0.065, 10], [5.8, 0.07, 0.38], [0.95, 0.95, 0.9]);
addBox('finish-red', [-1.6, 0.09, 10], [0.55, 0.09, 0.44], [0.85, 0.12, 0.12]);
addBox('finish-blue', [1.6, 0.09, 10], [0.55, 0.09, 0.44], [0.12, 0.32, 0.9]);

for (let i = -12; i <= 12; i += 2) {
  addBox('barrier-north-outer', [i, 0.35, -12.55], [1.05, 0.7, 0.35], i % 4 === 0 ? [0.9, 0.88, 0.78] : [0.72, 0.08, 0.08]);
  addBox('barrier-south-outer', [i, 0.35, 12.55], [1.05, 0.7, 0.35], i % 4 === 0 ? [0.9, 0.88, 0.78] : [0.72, 0.08, 0.08]);
}

for (let z = -10; z <= 10; z += 2) {
  addBox('barrier-west-outer', [-13.55, 0.35, z], [0.35, 0.7, 1.05], z % 4 === 0 ? [0.9, 0.88, 0.78] : [0.72, 0.08, 0.08]);
  addBox('barrier-east-outer', [13.55, 0.35, z], [0.35, 0.7, 1.05], z % 4 === 0 ? [0.9, 0.88, 0.78] : [0.72, 0.08, 0.08]);
}

addBox('blue-tower', [-18, 2, -16], [1.8, 4, 1.8], [0.08, 0.32, 0.95]);
addBox('yellow-tower', [18, 2.6, -16], [1.8, 5.2, 1.8], [0.95, 0.72, 0.1]);
addBox('green-tower', [-18, 1.6, 16], [1.8, 3.2, 1.8], [0.05, 0.75, 0.35]);
addBox('magenta-tower', [18, 2.2, 16], [1.8, 4.4, 1.8], [0.8, 0.15, 0.7]);
addBox('obstacle-1', [-3, 0.65, -10], [1.1, 1.3, 1.1], [0.92, 0.38, 0.1]);
addBox('obstacle-2', [6, 0.65, 10], [1.25, 1.3, 1.25], [0.12, 0.7, 0.85]);
addBox('obstacle-3', [11, 0.65, -3.5], [1.15, 1.3, 1.15], [0.78, 0.7, 0.2]);
addBox('pit-line', [-11, 0.08, -6], [0.16, 0.08, 2.4], [0.95, 0.85, 0.12]);
addBox('pit-line', [-11, 0.08, 6], [0.16, 0.08, 2.4], [0.95, 0.85, 0.12]);
addBox('scoreboard-post-left', [15.6, 1.4, 0.9], [0.28, 2.8, 0.28], [0.2, 0.22, 0.24]);
addBox('scoreboard-post-right', [15.6, 1.4, -0.9], [0.28, 2.8, 0.28], [0.2, 0.22, 0.24]);
addBox('scoreboard-screen', [15.6, 2.7, 0], [0.35, 1.35, 2.5], [0.02, 0.06, 0.08]);
addBox('scoreboard-title', [15.38, 2.95, 0], [0.08, 0.22, 1.8], [0.1, 0.8, 0.95]);

function addBonus(name, basePosition, color, phase) {
  addBox(`${name}-pad`, [basePosition[0], 0.13, basePosition[2]], [1.0, 0.14, 1.0], [0.08, 0.08, 0.09], Math.PI / 4);
  addBox(`${name}-glow-x`, [basePosition[0], 0.18, basePosition[2]], [1.35, 0.08, 0.16], [color[0] * 0.55, color[1] * 0.55, color[2] * 0.55], Math.PI / 4);
  addBox(`${name}-glow-z`, [basePosition[0], 0.19, basePosition[2]], [0.16, 0.08, 1.35], [color[0] * 0.55, color[1] * 0.55, color[2] * 0.55], Math.PI / 4);
  const bonus = addBox(`${name}-bonus`, [basePosition[0], 0.78, basePosition[2]], [0.48, 0.48, 0.48], color, Math.PI / 4);
  bonus.rotation = [0, Math.PI / 4, Math.PI / 4];
  animatedBonuses.push({ object: bonus, basePosition, color, phase });
}

addBonus('bonus-speed', [-5.5, 0, -10], [0.1, 0.95, 0.95], 0.0);
addBonus('bonus-energy', [5.0, 0, -10], [0.95, 0.75, 0.08], 1.6);
addBonus('bonus-shield', [-11, 0, 4.5], [0.48, 0.35, 0.95], 3.1);
addBonus('bonus-repair', [11, 0, -5.5], [0.2, 0.95, 0.35], 4.4);

const car = {
  position: [0, 0, 8],
  yaw: Math.PI,
  speed: 0,
  steering: 0,
  wheelRoll: 0,
};

const carParts = [
  { object: makeObject('car-body', cubeMesh([0.88, 0.08, 0.08]), [0, 0, 0], [1.45, 0.42, 0.92]), localPosition: [0, 0.43, 0], localScale: [1.45, 0.42, 0.92], kind: 'body' },
  { object: makeObject('car-hood', cubeMesh([0.72, 0.04, 0.04]), [0, 0, 0], [1.05, 0.14, 0.42]), localPosition: [0, 0.72, -0.37], localScale: [1.05, 0.14, 0.42], kind: 'body' },
  { object: makeObject('car-cabin', cubeMesh([0.98, 0.82, 0.18]), [0, 0, 0], [0.68, 0.34, 0.55]), localPosition: [0, 0.82, 0.08], localScale: [0.68, 0.34, 0.55], kind: 'body' },
  { object: makeObject('windshield', cubeMesh([0.09, 0.16, 0.22]), [0, 0, 0], [0.7, 0.08, 0.08]), localPosition: [0, 1.03, -0.22], localScale: [0.7, 0.08, 0.08], kind: 'body' },
  { object: makeObject('wheel-fl', wheelMesh, [0, 0, 0], [1, 1, 1]), localPosition: [-0.82, 0.31, -0.48], localScale: [1, 1, 1], kind: 'frontWheel' },
  { object: makeObject('wheel-fr', wheelMesh, [0, 0, 0], [1, 1, 1]), localPosition: [0.82, 0.31, -0.48], localScale: [1, 1, 1], kind: 'frontWheel' },
  { object: makeObject('wheel-bl', wheelMesh, [0, 0, 0], [1, 1, 1]), localPosition: [-0.82, 0.31, 0.48], localScale: [1, 1, 1], kind: 'rearWheel' },
  { object: makeObject('wheel-br', wheelMesh, [0, 0, 0], [1, 1, 1]), localPosition: [0.82, 0.31, 0.48], localScale: [1, 1, 1], kind: 'rearWheel' },
];

for (const part of carParts) {
  part.object.scale = part.localScale;
  sceneObjects.push(part.object);
}

const keys = new Set();
let showMiniMap = true;
let showPip = true;
let cameraMode = 1;
let chaseOffsetYaw = 0;
let miniFbo = null;
let pipFbo = null;
let lastTime = performance.now();

window.addEventListener('keydown', (event) => {
  keys.add(event.code);

  if (event.repeat) {
    return;
  }
  if (event.code === 'KeyM') {
    showMiniMap = !showMiniMap;
  } else if (event.code === 'KeyP') {
    showPip = !showPip;
  } else if (event.code === 'Digit1') {
    cameraMode = 1;
  } else if (event.code === 'Digit2') {
    cameraMode = 2;
  } else if (event.code === 'KeyR') {
    resetCar();
  }
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.code);
});

function resetCar() {
  car.position = [0, 0, 8];
  car.yaw = Math.PI;
  car.speed = 0;
  car.steering = 0;
  car.wheelRoll = 0;
  chaseOffsetYaw = 0;
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return dpr;
}

function ensureFramebuffers(dpr) {
  const miniSize = Math.round(Math.min(280 * dpr, canvas.height * 0.42));
  const pipWidth = Math.round(Math.min(300 * dpr, canvas.width * 0.36));
  const pipHeight = Math.round(pipWidth * 0.56);

  if (!miniFbo || miniFbo.width !== miniSize || miniFbo.height !== miniSize) {
    deleteFramebuffer(gl, miniFbo);
    miniFbo = createFramebuffer(gl, miniSize, miniSize, 'Mini-map');
  }

  if (!pipFbo || pipFbo.width !== pipWidth || pipFbo.height !== pipHeight) {
    deleteFramebuffer(gl, pipFbo);
    pipFbo = createFramebuffer(gl, pipWidth, pipHeight, 'Picture-in-Picture');
  }
}

function updateCar(dt) {
  const forwardPressed = keys.has('KeyW') || keys.has('ArrowUp');
  const backPressed = keys.has('KeyS') || keys.has('ArrowDown');
  const leftPressed = keys.has('KeyA') || keys.has('ArrowLeft');
  const rightPressed = keys.has('KeyD') || keys.has('ArrowRight');

  const acceleration = 9.5;
  const friction = 5.5;
  const maxSteering = 0.58;
  const steeringReturn = 10.0;
  const steeringLerp = 12.0;

  if (forwardPressed) {
    car.speed += acceleration * dt;
  }
  if (backPressed) {
    car.speed -= acceleration * dt;
  }
  if (!forwardPressed && !backPressed) {
    const drop = friction * dt * Math.sign(car.speed);
    if (Math.abs(drop) > Math.abs(car.speed)) {
      car.speed = 0;
    } else {
      car.speed -= drop;
    }
  }

  car.speed = Math.max(-5.5, Math.min(7.5, car.speed));

  let targetSteering = 0;
  if (leftPressed) {
    targetSteering += maxSteering;
  }
  if (rightPressed) {
    targetSteering -= maxSteering;
  }

  const steerBlend = 1 - Math.exp(-(targetSteering === 0 ? steeringReturn : steeringLerp) * dt);
  car.steering += (targetSteering - car.steering) * steerBlend;

  // На скорости машина поворачивает как автомобиль, а на месте может аккуратно развернуться
  // вокруг собственной оси. Детали ниже наследуют этот общий transform.
  if (Math.abs(car.speed) > 0.08) {
    car.yaw += car.steering * car.speed * dt * 0.56;
  } else {
    car.yaw += car.steering * dt * 1.25;
  }

  const forward = [Math.sin(car.yaw), 0, Math.cos(car.yaw)];
  car.position[0] += forward[0] * car.speed * dt;
  car.position[2] += forward[2] * car.speed * dt;
  car.wheelRoll -= (car.speed * dt) / 0.22;
  car.position[0] = Math.max(-22, Math.min(22, car.position[0]));
  car.position[2] = Math.max(-22, Math.min(22, car.position[2]));

  if (keys.has('KeyQ')) {
    chaseOffsetYaw += 1.5 * dt;
  }
  if (keys.has('KeyE')) {
    chaseOffsetYaw -= 1.5 * dt;
  }
}

function updateCarObjects() {
  const carWorldMatrix = Mat4.multiply(
    Mat4.translation(car.position),
    Mat4.rotationY(car.yaw),
  );

  for (const part of carParts) {
    part.object.scale = part.localScale;

    let localRotation = Mat4.identity();
    if (part.kind === 'frontWheel') {
      localRotation = Mat4.multiply(
        Mat4.rotationY(car.steering * 0.85),
        Mat4.rotationX(car.wheelRoll),
      );
    } else if (part.kind === 'rearWheel') {
      localRotation = Mat4.rotationX(car.wheelRoll);
    }

    // Иерархия машины: сначала общий transform автомобиля, затем локальная
    // позиция/поворот/масштаб детали. Поэтому вся сборка вращается как единый объект.
    const localMatrix = Mat4.multiply(
      Mat4.translation(part.localPosition),
      Mat4.multiply(localRotation, Mat4.scaling(part.localScale)),
    );
    part.object.modelMatrix = Mat4.multiply(carWorldMatrix, localMatrix);
  }
}

function updateBonuses(timeSeconds) {
  for (const bonus of animatedBonuses) {
    const bob = Math.sin(timeSeconds * 2.4 + bonus.phase) * 0.12;
    bonus.object.position = [bonus.basePosition[0], 0.78 + bob, bonus.basePosition[2]];
    bonus.object.rotation = [
      Math.PI / 4 + Math.sin(timeSeconds * 1.7 + bonus.phase) * 0.18,
      timeSeconds * 1.8 + bonus.phase,
      Math.PI / 4,
    ];
  }
}

function makeMainCamera() {
  const aspect = canvas.width / canvas.height;
  if (cameraMode === 2) {
    return makeTopDownCamera([0, 0, 0], 38, aspect);
  }

  const target = [car.position[0], 0.75, car.position[2]];
  const orbitYaw = car.yaw + chaseOffsetYaw;
  const back = [Math.sin(orbitYaw) * -7.2, 4.6, Math.cos(orbitYaw) * -7.2];
  const eye = [target[0] + back[0], target[1] + back[1], target[2] + back[2]];
  const look = [target[0] + Math.sin(car.yaw) * 2.0, target[1] + 0.3, target[2] + Math.cos(car.yaw) * 2.0];
  return makePerspectiveCamera(eye, look, aspect, 56);
}

function makePipCamera() {
  const aspect = pipFbo.width / pipFbo.height;
  return makePerspectiveCamera([-16, 8, 16], [car.position[0], 0.7, car.position[2]], aspect, 46);
}

function updateFrameElements(dpr) {
  const miniCss = Math.round(miniFbo.width / dpr);
  const pipCssW = Math.round(pipFbo.width / dpr);
  const pipCssH = Math.round(pipFbo.height / dpr);

  miniFrame.style.width = `${miniCss}px`;
  miniFrame.style.height = `${miniCss}px`;
  pipFrame.style.width = `${pipCssW}px`;
  pipFrame.style.height = `${pipCssH}px`;
  miniFrame.classList.toggle('hidden', !showMiniMap);
  pipFrame.classList.toggle('hidden', !showPip);
}

function frameRectPixels(element, dpr) {
  const rect = element.getBoundingClientRect();
  return {
    x: Math.round(rect.left * dpr),
    y: Math.round(rect.top * dpr),
    width: Math.round(rect.width * dpr),
    height: Math.round(rect.height * dpr),
  };
}

function render(time) {
  const dpr = resizeCanvas();
  ensureFramebuffers(dpr);
  updateFrameElements(dpr);

  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  updateCar(dt);
  updateCarObjects();
  updateBonuses(time / 1000);

  // 1. Мини-карта: один и тот же renderScene, но view/projection от камеры сверху.
  if (showMiniMap) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, miniFbo.framebuffer);
    gl.viewport(0, 0, miniFbo.width, miniFbo.height);
    const miniCamera = makeTopDownCamera([0, 0, 0], 36, 1);
    renderScene(gl, renderer, sceneObjects, miniCamera, [0.10, 0.16, 0.16, 1]);
  }

  // 2. Picture-in-Picture: отдельная камера и отдельная RTT texture.
  if (showPip) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, pipFbo.framebuffer);
    gl.viewport(0, 0, pipFbo.width, pipFbo.height);
    renderScene(gl, renderer, sceneObjects, makePipCamera(), [0.12, 0.14, 0.18, 1]);
  }

  // 3. Основной framebuffer: обычная перспектива или отладочный вид сверху.
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  renderScene(gl, renderer, sceneObjects, makeMainCamera(), [0.58, 0.70, 0.82, 1]);

  // 4. UI: RTT-текстуры выводятся поверх 3D-сцены как экранные quads.
  if (showMiniMap) {
    renderUiTexture(gl, renderer, miniFbo.colorTexture, frameRectPixels(miniFrame, dpr));
  }
  if (showPip) {
    renderUiTexture(gl, renderer, pipFbo.colorTexture, frameRectPixels(pipFrame, dpr));
  }

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
