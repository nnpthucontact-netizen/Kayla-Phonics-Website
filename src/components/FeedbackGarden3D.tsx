import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Compass } from 'lucide-react';
import { RADISH_CATEGORIES, RadishType } from '../data/radishFeedbackConfig';
import type { LangCode } from '../data/translations';

const GARDEN_3D_LABELS: Record<LangCode, { overview: string; hint: string }> = {
  vi: {
    overview: 'Toàn cảnh vườn',
    hint: 'Nhấp vào luống củ quả 3D để xem cảm nhận theo chương trình',
  },
  en: {
    overview: 'Garden Overview',
    hint: 'Click a 3D harvest bed to read reviews by program',
  },
  ko: {
    overview: '정원 전체 보기',
    hint: '3D 텃밭을 클릭해 프로그램별 후기를 확인하세요',
  },
  zh: {
    overview: '菜园全景',
    hint: '点击 3D 菜畦查看各课程家长反馈',
  },
  ja: {
    overview: '畑の全体表示',
    hint: '3Dの畑をクリックしてコース別の感想を見る',
  },
};

interface FeedbackGarden3DProps {
  selectedCategory: 'all' | RadishType;
  countsByType: Record<RadishType, number>;
  onSelectCategory: (cat: 'all' | RadishType) => void;
  reducedMotion?: boolean;
  lang?: LangCode;
}

const OVERVIEW_POS = new THREE.Vector3(10.6, 9.2, 11.2);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.3, 0.2);

const BED_POSITIONS: Record<RadishType, [number, number]> = {
  pink_radish: [-2.4, -1.2],
  white_daikon: [0.0, -1.2],
  purple_radish: [2.4, -1.2],
  golden_radish: [-2.4, 1.5],
  orange_radish: [0.0, 1.5],
  mint_radish: [2.4, 1.5],
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildVegetableMesh(type: RadishType): { group: THREE.Group; leaves: THREE.Group } {
  const g = new THREE.Group();
  const leaves = new THREE.Group();

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x5B924A, roughness: 0.76 });
  const makeLeafCluster = (topY: number, count = 4, spread = 0.09) => {
    leaves.position.y = topY;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), leafMat);
      l.scale.set(0.65, 1.45, 0.42);
      l.position.set(Math.cos(a) * spread, 0.14, Math.sin(a) * spread);
      l.rotation.z = Math.cos(a) * -0.45;
      l.rotation.x = Math.sin(a) * 0.45;
      leaves.add(l);
    }
  };

  if (type === 'pink_radish') {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xE16E88, roughness: 0.55 })
    );
    bulb.scale.set(1, 0.92, 1);
    bulb.position.y = 0.18;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xFFF3F0, roughness: 0.65 })
    );
    tip.position.y = 0.07;
    g.add(tip, bulb);
    makeLeafCluster(0.36, 4);
  } else if (type === 'white_daikon') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xF5F1E6, roughness: 0.58 })
    );
    body.position.y = 0.2;
    g.add(body);
    makeLeafCluster(0.38, 5, 0.08);
  } else if (type === 'purple_radish') {
    const beet = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x8F5AA8, roughness: 0.5 })
    );
    beet.scale.set(1.04, 0.88, 1.04);
    beet.position.y = 0.19;
    g.add(beet);
    makeLeafCluster(0.36, 4);
  } else if (type === 'golden_radish') {
    // Golden mini pumpkin / squash
    const mat = new THREE.MeshStandardMaterial({ color: 0xE5A635, roughness: 0.48 });
    const squash = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), mat);
    squash.scale.set(1.18, 0.72, 1.18);
    squash.position.y = 0.18;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0x5E7A38, roughness: 0.8 })
    );
    stem.position.y = 0.36;
    stem.rotation.z = 0.18;
    g.add(squash, stem);
    makeLeafCluster(0.28, 3, 0.14);
  } else if (type === 'orange_radish') {
    const carrot = new THREE.Mesh(
      new THREE.ConeGeometry(0.17, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: 0xE87C38, roughness: 0.55 })
    );
    carrot.rotation.x = Math.PI;
    carrot.position.y = 0.18;
    g.add(carrot);
    makeLeafCluster(0.36, 5, 0.07);
  } else {
    // Layered mint cabbage
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x76B38B, roughness: 0.65 })
    );
    core.scale.set(1.12, 0.82, 1.12);
    core.position.y = 0.2;
    g.add(core);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x5C9B72, roughness: 0.72 })
      );
      petal.scale.set(1.2, 0.7, 0.55);
      petal.position.set(Math.cos(a) * 0.16, 0.19, Math.sin(a) * 0.16);
      petal.rotation.y = -a;
      g.add(petal);
    }
    leaves.position.y = 0.22;
  }

  g.add(leaves);
  return { group: g, leaves };
}

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _ndc = new THREE.Vector2();

export const FeedbackGarden3D: React.FC<FeedbackGarden3DProps> = ({
  selectedCategory,
  countsByType,
  onSelectCategory,
  reducedMotion = false,
  lang = 'vi',
}) => {
  const labels = GARDEN_3D_LABELS[lang] ?? GARDEN_3D_LABELS.vi;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef(selectedCategory);
  selectedRef.current = selectedCategory;
  const onSelectRef = useRef(onSelectCategory);
  onSelectRef.current = onSelectCategory;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [webglReady, setWebglReady] = useState(true);
  const triggerZoomRef = useRef<(cat: 'all' | RadishType) => void>(() => {});
  const countsKey = RADISH_CATEGORIES.map((c) => `${c.id}:${countsByType[c.id] ?? 0}`).join('|');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 280);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.2, 80);
    camera.position.copy(OVERVIEW_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.target.copy(OVERVIEW_TARGET);
    controls.minDistance = 5.5;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.enablePan = false;
    controls.update();

    let transitionActive = false;
    const cancelTransition = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', cancelTransition);

    // Warm sunlit garden lighting
    const hemi = new THREE.HemisphereLight(0xFFFDF0, 0x719654, 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xFFEBC2, 1.8);
    sun.position.set(10, 14, 9);
    sun.castShadow = !isSoftwareGl;
    if (sun.castShadow) {
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = -8;
      sun.shadow.camera.right = 8;
      sun.shadow.camera.top = 8;
      sun.shadow.camera.bottom = -8;
      sun.shadow.bias = -0.0005;
    }
    scene.add(sun);

    // Grass base island terrace
    const baseDirt = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.52, 6.8),
      new THREE.MeshStandardMaterial({ color: 0xA67B53, roughness: 0.92 })
    );
    baseDirt.position.y = -0.26;
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.1, 6.6),
      new THREE.MeshStandardMaterial({ color: 0x99C775, roughness: 0.88 })
    );
    grass.position.y = 0.01;
    grass.receiveShadow = true;
    scene.add(baseDirt, grass);

    // Stepping stone path down center
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xF1E8D5, roughness: 0.85 });
    for (let i = -3; i <= 3; i++) {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 8), stoneMat);
      stone.position.set(i * 1.12, 0.07, 0.16);
      stone.rotation.y = i * 0.4;
      scene.add(stone);
    }

    // Back white picket fence
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xFFFDF5, roughness: 0.72 });
    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.08), fenceMat);
    rail1.position.set(0, 0.42, -2.95);
    const rail2 = rail1.clone();
    rail2.position.y = 0.76;
    scene.add(rail1, rail2);
    for (let i = -8; i <= 8; i++) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.1), fenceMat);
      picket.position.set(i * 0.52, 0.5, -2.95);
      picket.castShadow = true;
      scene.add(picket);
    }

    // Cute watering can prop on front corner
    const can = new THREE.Group();
    const canMat = new THREE.MeshStandardMaterial({ color: 0x6AA3B8, roughness: 0.35, metalness: 0.3 });
    const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.42, 14), canMat);
    canBody.position.y = 0.22;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.38, 10), canMat);
    spout.position.set(0.28, 0.28, 0);
    spout.rotation.z = -0.85;
    can.add(canBody, spout);
    can.position.set(-3.9, 0.06, 2.55);
    can.rotation.y = 0.4;
    scene.add(can);

    // 6 Raised Vegetable Garden Beds
    const bedMap = new Map<
      RadishType,
      {
        ring: THREE.Mesh;
        veggies: Array<{ group: THREE.Group; leaves: THREE.Group; baseY: number }>;
        pos: THREE.Vector3;
        bounce: number;
      }
    >();
    const clickableProxies: THREE.Mesh[] = [];
    const woodBedMat = new THREE.MeshStandardMaterial({ color: 0x9F6B40, roughness: 0.8 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5E3E26, roughness: 0.96 });

    RADISH_CATEGORIES.forEach((cat) => {
      const [bx, bz] = BED_POSITIONS[cat.id];
      const bed = new THREE.Group();
      bed.position.set(bx, 0.06, bz);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.28, 1.8), woodBedMat);
      frame.position.y = 0.14;
      frame.castShadow = true;
      frame.receiveShadow = true;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.22, 1.58), soilMat);
      soil.position.y = 0.2;
      soil.receiveShadow = true;

      const ring = new THREE.Mesh(
        new THREE.BoxGeometry(2.14, 0.06, 1.98),
        new THREE.MeshStandardMaterial({
          color: cat.colorHex,
          transparent: true,
          opacity: 0.25,
          roughness: 0.4,
        })
      );
      ring.position.y = 0.03;

      bed.add(ring, frame, soil);

      // Render real sculpted 3D vegetables inside the bed (3 representative sprouts, or more when approved feedback exists!)
      const realCount = countsByType[cat.id] ?? 0;
      const displayCount = Math.min(6, Math.max(3, realCount));
      const veggies: Array<{ group: THREE.Group; leaves: THREE.Group; baseY: number }> = [];
      for (let i = 0; i < displayCount; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const v = buildVegetableMesh(cat.id);
        const vx = -0.52 + col * 0.52;
        const vz = displayCount <= 3 ? 0 : -0.34 + row * 0.68;
        v.group.position.set(vx, 0.28, vz);
        v.group.scale.setScalar(realCount > 0 ? 1.05 : 0.85);
        bed.add(v.group);
        veggies.push({ group: v.group, leaves: v.leaves, baseY: 0.28 });
      }

      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 1.0, 1.95),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      proxy.position.y = 0.5;
      proxy.userData.category = cat.id;
      bed.add(proxy);
      clickableProxies.push(proxy);

      scene.add(bed);
      bedMap.set(cat.id, { ring, veggies, pos: bed.position.clone(), bounce: 0 });
    });

    // Little fluttering butterfly over the garden
    const bfly = new THREE.Group();
    const wMat = new THREE.MeshStandardMaterial({ color: 0xFDE08D, side: THREE.DoubleSide, roughness: 0.5 });
    const wL = new THREE.Mesh(new THREE.CircleGeometry(0.14, 8), wMat);
    wL.position.x = -0.1;
    const wR = wL.clone();
    wR.position.x = 0.1;
    bfly.add(wL, wR);
    scene.add(bfly);

    const focusOnCategory = (cat: 'all' | RadishType) => {
      if (cat === 'all') {
        _goalPos.copy(OVERVIEW_POS);
        _goalTarget.copy(OVERVIEW_TARGET);
      } else {
        const entry = bedMap.get(cat);
        if (!entry) return;
        entry.bounce = 1;
        _goalTarget.set(entry.pos.x, 0.45, entry.pos.z);
        _goalPos.set(entry.pos.x + 2.8, 3.9, entry.pos.z + 4.3);
      }
      transitionActive = true;
    };
    triggerZoomRef.current = focusOnCategory;

    const raycaster = new THREE.Raycaster();
    let hoveredCat: RadishType | null = null;
    let downX = 0;
    let downY = 0;

    const handleDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const handleMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      hoveredCat = hits.length > 0 ? (hits[0].object.userData.category as RadishType) : null;
      renderer.domElement.style.cursor = hoveredCat ? 'pointer' : 'grab';
    };
    const handleUp = (e: PointerEvent) => {
      if ((e.clientX - downX) ** 2 + (e.clientY - downY) ** 2 > 36) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const cat = hits[0].object.userData.category as RadishType;
        focusOnCategory(cat);
        onSelectRef.current(cat);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handleDown);
    renderer.domElement.addEventListener('pointermove', handleMove);
    renderer.domElement.addEventListener('pointerup', handleUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastMs = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastMs) / 1000, 0.1);
      lastMs = now;
      const calm = reducedMotionRef.current;
      if (!calm) elapsed += dt;

      if (transitionActive) {
        if (calm) {
          camera.position.copy(_goalPos);
          controls.target.copy(_goalTarget);
          transitionActive = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 4.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 4.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 4.2, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, 4.6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, 4.6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, 4.6, dt);
          if (camera.position.distanceTo(_goalPos) < 0.06 && controls.target.distanceTo(_goalTarget) < 0.04) {
            transitionActive = false;
          }
        }
      }
      controls.update();

      // Butterfly orbit
      bfly.position.set(Math.cos(elapsed * 0.65) * 2.3, 1.35 + Math.sin(elapsed * 1.9) * 0.2, Math.sin(elapsed * 0.65) * 1.6);
      bfly.rotation.y = -elapsed * 0.65;
      const flap = calm ? 0.2 : Math.sin(elapsed * 8) * 0.55;
      wL.rotation.z = flap;
      wR.rotation.z = -flap;

      bedMap.forEach((entry, catId) => {
        const active = selectedRef.current === catId;
        const hover = hoveredCat === catId;
        const rMat = entry.ring.material as THREE.MeshStandardMaterial;
        const targetOp = active ? 0.9 : hover ? 0.55 : 0.2;
        rMat.opacity = calm ? targetOp : THREE.MathUtils.damp(rMat.opacity, targetOp, 6, dt);

        let hop = 0;
        if (entry.bounce > 0 && !calm) {
          entry.bounce = Math.max(0, entry.bounce - dt * 1.8);
          hop = Math.sin(entry.bounce * Math.PI) * 0.2;
        }
        entry.veggies.forEach((v, i) => {
          v.group.position.y = v.baseY + hop;
          v.leaves.rotation.z = calm ? 0 : Math.sin(elapsed * 1.6 + i * 0.9) * 0.07;
        });
      });

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    renderer.render(scene, camera);
    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handleDown);
      renderer.domElement.removeEventListener('pointermove', handleMove);
      renderer.domElement.removeEventListener('pointerup', handleUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material?.dispose();
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [countsKey]);

  useEffect(() => {
    triggerZoomRef.current(selectedCategory);
  }, [selectedCategory]);

  if (!webglReady) return null;

  return (
    <div
      data-testid="feedback-garden-3d"
      className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-[#A5C68E] sm:h-[340px]"
      style={{
        background: 'linear-gradient(180deg, #CFE9F5 0%, #DFEFD3 55%, #C9E2B6 100%)',
      }}
    >
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className="absolute left-3 top-3 inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#5D8047]/40 px-3 py-1 text-[11px] font-bold text-[#2F462C] shadow-xs cursor-pointer"
        style={{ backgroundColor: 'rgba(255, 253, 245, 0.92)' }}
      >
        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{labels.overview}</span>
      </button>
      <div
        className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap rounded-full border border-[#5D8047]/30 px-3.5 py-1 text-[11px] font-semibold text-[#3A4D2F]"
        style={{ backgroundColor: 'rgba(255, 253, 245, 0.9)' }}
      >
        {labels.hint}
      </div>
    </div>
  );
};
