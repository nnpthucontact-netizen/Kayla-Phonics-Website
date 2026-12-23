import * as THREE from 'three';

const MAP_WORLD_SIZE = 72;

function worldToCanvas(wx: number, wz: number, size: number): [number, number] {
  const u = (wx / MAP_WORLD_SIZE + 0.5) * size;
  const v = (wz / MAP_WORLD_SIZE + 0.5) * size;
  return [u, v];
}

export function createTownGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 1. Rich sunlit needle-felted wool meadow base
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#8AD06D');
  bgGrad.addColorStop(0.5, '#7BC45E');
  bgGrad.addColorStop(1, '#6CB750');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle criss-cross needle-felted wool fiber weave across the meadow
  let fiberSeed = 91;
  const randFiber = () => {
    fiberSeed = (fiberSeed * 1664525 + 1013904223) % 4294967296;
    return fiberSeed / 4294967296;
  };
  ctx.save();
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 950; i++) {
    const fx = randFiber() * size;
    const fy = randFiber() * size;
    const ang = randFiber() * Math.PI * 2;
    const len = 5 + randFiber() * 11;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 252, 232, 0.14)' : 'rgba(65, 114, 48, 0.13)';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Crisp meadow hill patches
  const drawSoftPatch = (
    wx: number,
    wz: number,
    rx: number,
    rz: number,
    color: string,
    rot = 0
  ) => {
    const [cx, cy] = worldToCanvas(wx, wz, size);
    const scale = size / MAP_WORLD_SIZE;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * scale, rz * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawSoftPatch(-15, -10, 12, 9, '#9CE085', -0.15); // House of Coffee sunlit lawn
  drawSoftPatch(1, -14, 15, 10, '#F7B7C5', 0.08); // School of Joy sakura hill
  drawSoftPatch(10, 6.5, 10.5, 8.2, '#F7B2C1', -0.12); // Garden of Feedback pink blossom lawn
  drawSoftPatch(-2, 5.5, 9.5, 7.5, '#A2E38C', 0.1); // Receptionist central meadow
  drawSoftPatch(15, -9, 10, 8, '#9CE084', 0.2); // Post Office clearing
  drawSoftPatch(-25.5, -0.5, 6.2, 5.2, '#A7E290', -0.1); // West suburban Playground park
  drawSoftPatch(26.2, 3.8, 6.4, 5.0, '#E9DFC4', 0.08); // East suburban Shop House courtyard

  // 3. Southwest sandy beach & vivid turquoise lagoon zone
  drawSoftPatch(-16, 14, 12.8, 10.8, '#EBC57A', -0.2);
  drawSoftPatch(-17.5, 15.2, 10.2, 8.4, '#4CC2EB', -0.18);
  drawSoftPatch(-17.8, 15.4, 8.0, 6.4, '#2EA9D9', -0.18);

  // 4. Winding stream flowing from northeast through town into the lagoon
  const streamPoints: [number, number][] = [
    [28, -22],
    [22, -13],
    [19, -4],
    [13, 0],
    [4, -1.5],
    [-4.5, 1.5],
    [-9.5, 8.5],
    [-14.5, 13.5],
  ];

  const strokeSmoothPath = (
    pts: [number, number][],
    widthWorld: number,
    color: string
  ) => {
    const scale = size / MAP_WORLD_SIZE;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = widthWorld * scale;
    ctx.strokeStyle = color;
    ctx.beginPath();
    const [sx, sy] = worldToCanvas(pts[0][0], pts[0][1], size);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < pts.length - 1; i++) {
      const [x1, y1] = worldToCanvas(pts[i][0], pts[i][1], size);
      const [x2, y2] = worldToCanvas(pts[i + 1][0], pts[i + 1][1], size);
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
    }
    const [lx, ly] = worldToCanvas(pts[pts.length - 1][0], pts[pts.length - 1][1], size);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.restore();
  };

  // Stream bank border + vivid cerulean water
  strokeSmoothPath(streamPoints, 3.5, '#D2B37D');
  strokeSmoothPath(streamPoints, 2.6, '#3BB4E5');
  strokeSmoothPath(streamPoints, 1.1, '#7CD8F7');

  // 5. Winding golden-cream town roads crisscrossing the garden map
  const drawRoad = (pts: [number, number][], widthWorld = 2.9) => {
    strokeSmoothPath(pts, widthWorld + 0.65, '#C8A870');
    strokeSmoothPath(pts, widthWorld, '#FFF3D4');
  };

  // Main upper loop (House of Coffee <-> School of Joy <-> Post Office)
  drawRoad([
    [-19, -6],
    [-14, -6.5],
    [-8, -10.5],
    [0.5, -10.2],
    [9, -9.2],
    [15, -5.5],
    [22, -4.5],
  ]);

  // Central spine road (School of Joy -> Central Plaza -> Receptionist -> South)
  drawRoad([
    [0.5, -10.2],
    [1.2, -4.8],
    [-1.5, 0.5],
    [-2.0, 4.2],
    [-2.5, 11.5],
    [-3.0, 22],
  ]);

  // Cross-town road (Southwest Beach -> Plaza -> Garden of Feedback -> East)
  drawRoad([
    [-14, 3.2],
    [-8.5, 5.5],
    [-2.0, 4.2],
    [4.5, 3.8],
    [10.2, 3.2],
    [18.5, 4.5],
    [25, 6.0],
  ]);

  // West branch connecting House of Coffee down toward beach road
  drawRoad([
    [-14, -6.5],
    [-14.5, -1.5],
    [-14, 3.2],
    [-9.2, 8.8],
    [-8.0, 14.0],
  ]);

  // East branch connecting Post Office to Garden of Feedback
  drawRoad([
    [15, -5.5],
    [13.5, -0.5],
    [10.2, 3.2],
  ]);

  // West suburban lane extending far out to Playground park
  drawRoad(
    [
      [-14, 3.2],
      [-19.2, 2.0],
      [-25.5, -0.5],
      [-31.2, -2.8],
    ],
    2.4
  );

  // East suburban lane extending far out to Shop House
  drawRoad(
    [
      [18.5, 4.5],
      [22.4, 4.3],
      [26.2, 3.8],
      [31.8, 2.4],
    ],
    2.4
  );

  // Central Plaza circle paving
  drawSoftPatch(-1.8, 3.8, 4.4, 3.6, '#E4D8B9');
  drawSoftPatch(-1.8, 3.8, 3.9, 3.1, '#FFF9EB');

  // 6. Embroidered 5-petal white & pastel-pink felt daisies + meadow speckles
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let d = 0; d < 72; d++) {
    const dx = 40 + rand() * (size - 80);
    const dy = 40 + rand() * (size - 80);
    // Avoid overlapping blue water lagoon area in lower-left
    if (dx < size * 0.36 && dy > size * 0.62) continue;
    const petalColor = d % 5 === 0 ? '#FAD2DE' : '#FFFDF8';
    const r = 3.2 + rand() * 1.8;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.fillStyle = petalColor;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, r * 0.72, r * 0.45, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F7C948';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const flowerColors = ['#F9BDC0', '#FFF7B8', '#B8D8F8', '#FFFFFF'];
  for (let i = 0; i < 190; i++) {
    const px = rand() * size;
    const py = rand() * size;
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.beginPath();
    ctx.arc(px, py, 1.3 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createRoughnessGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#D6D6D6';
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 1600; i++) {
    const v = Math.floor(195 + rand() * 55);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }
  // Fine wool-felt fiber strands for subtle bump/roughness relief
  ctx.lineWidth = 1;
  for (let i = 0; i < 420; i++) {
    const v = Math.floor(185 + rand() * 65);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    const sx = rand() * size;
    const sy = rand() * size;
    const ang = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * 9, sy + Math.sin(ang) * 9);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(54, 72, 48, 0.45)');
  grad.addColorStop(0.55, 'rgba(54, 72, 48, 0.18)');
  grad.addColorStop(1, 'rgba(54, 72, 48, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
