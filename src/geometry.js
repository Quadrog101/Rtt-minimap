function pushVertex(data, position, normal, color, uv = [0, 0]) {
  data.positions.push(position[0], position[1], position[2]);
  data.normals.push(normal[0], normal[1], normal[2]);
  data.colors.push(color[0], color[1], color[2]);
  data.texCoords.push(uv[0], uv[1]);
}

function pushFace(data, corners, normal, color) {
  const start = data.positions.length / 3;
  const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let i = 0; i < corners.length; i += 1) {
    pushVertex(data, corners[i], normal, color, uvs[i]);
  }
  data.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
}

export function cubeData(color) {
  const data = { positions: [], normals: [], colors: [], texCoords: [], indices: [] };
  const c = color;

  pushFace(data, [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]], [0, 0, 1], c);
  pushFace(data, [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]], [0, 0, -1], c);
  pushFace(data, [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]], [-1, 0, 0], c);
  pushFace(data, [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]], [1, 0, 0], c);
  pushFace(data, [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]], [0, 1, 0], [Math.min(c[0] * 1.12, 1), Math.min(c[1] * 1.12, 1), Math.min(c[2] * 1.12, 1)]);
  pushFace(data, [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]], [0, -1, 0], [c[0] * 0.75, c[1] * 0.75, c[2] * 0.75]);

  return data;
}

export function planeData(size, color) {
  const half = size / 2;
  const data = { positions: [], normals: [], colors: [], texCoords: [], indices: [] };
  pushFace(data, [[-half, 0, -half], [half, 0, -half], [half, 0, half], [-half, 0, half]], [0, 1, 0], color);
  return data;
}

export function cylinderData(radius, length, segments, color) {
  const data = { positions: [], normals: [], colors: [], texCoords: [], indices: [] };
  const half = length / 2;

  for (let i = 0; i < segments; i += 1) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const y0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const y1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    const n0 = [0, Math.cos(a0), Math.sin(a0)];
    const n1 = [0, Math.cos(a1), Math.sin(a1)];
    const start = data.positions.length / 3;

    pushVertex(data, [-half, y0, z0], n0, color);
    pushVertex(data, [half, y0, z0], n0, color);
    pushVertex(data, [half, y1, z1], n1, color);
    pushVertex(data, [-half, y1, z1], n1, color);
    data.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }

  const capColor = [color[0] * 0.75, color[1] * 0.75, color[2] * 0.75];
  const leftCenter = data.positions.length / 3;
  pushVertex(data, [-half, 0, 0], [-1, 0, 0], capColor);
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pushVertex(data, [-half, Math.cos(a) * radius, Math.sin(a) * radius], [-1, 0, 0], capColor);
  }
  for (let i = 1; i <= segments; i += 1) {
    data.indices.push(leftCenter, leftCenter + i + 1, leftCenter + i);
  }

  const rightCenter = data.positions.length / 3;
  pushVertex(data, [half, 0, 0], [1, 0, 0], capColor);
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pushVertex(data, [half, Math.cos(a) * radius, Math.sin(a) * radius], [1, 0, 0], capColor);
  }
  for (let i = 1; i <= segments; i += 1) {
    data.indices.push(rightCenter, rightCenter + i, rightCenter + i + 1);
  }

  return data;
}
