import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Accessibility,
  BellRing,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Compass,
  Fish,
  Flower2,
  GraduationCap,
  Layers,
  Mail,
  Pause,
  Play,
  Shapes,
  Store,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LandmarkId, LangCode, TOWN_TRANSLATIONS } from '../data/translations';
import { STUDENT_POND_UI } from '../data/studentFishConfig';
import { IslandAmbientAudioEngine } from '../utils/ambientSound';
import {
  ANIMAL_PATROLS,
  CAMERA_PRESETS,
  CameraPresetId,
  LAGOON_SIGN_ANCHOR,
  LANDMARK_PLACEMENTS,
  TownSectionId,
  samplePatrolPose,
} from '../three/townPaths';
import {
  createRadialShadowTexture,
  createRoughnessGrainTexture,
  createTownGroundTexture,
} from '../three/townTextures';
import {
  AnimalRig,
  ButterflyRig,
  FishRig,
  SceneMotionRig,
  createAnimatedAnimal,
  createArchedBridge,
  createButterfly,
  createFeltCampsiteDiorama,
  createFeltClouds,
  createGardenOfFeedback,
  createHouseOfCoffee,
  createInstancedTownTrees,
  createLagoonFish,
  createLagoonWhale,
  createMiniVillageCottage,
  createPalmTree,
  createPicketFenceSegment,
  createPlayground,
  createPostOffice,
  createReceptionistPavilion,
  createSchoolOfJoy,
  createShopHouse,
  createWaterRippleRing,
} from '../three/gardenModels';
import { TownMap2DFallback } from './TownMap2DFallback';
import { FeltMascotAvatar, KaylaChibiAvatar } from './TownArtwork';

interface TownMapProps {
  lang: LangCode;
  activeSectionHighlight: TownSectionId | null;
  onOpenLandmark: (id: LandmarkId) => void;
  onOpenPartnerPond: (fishId?: string) => void;
  onOpenInspiration: () => void;
}

interface WalkingActor {
  rig: AnimalRig;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  pingPong: boolean;
  phaseOffset: number;
}

// Pre-allocated math scratch objects (zero GC allocations inside render loop)
const _vec3 = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _hoverNdc = new THREE.Vector2();

const SECTION_GROUND_POSITIONS: Record<TownSectionId, [number, number]> = {
  'house-of-coffee': [-14.5, -9.5],
  'school-of-joy': [0.5, -14.5],
  'post-office': [14.5, -9.0],
  'garden-of-feedback': [10.0, 6.2],
  receptionist: [-2.0, 6.8],
  playground: [-25.5, -0.5],
  'shop-house': [26.2, 3.8],
  lagoon: [-17.8, 15.2],
};

const TOWN_TREE_COORDS: [number, number][] = [
  [-24, -22], [-18, -23], [-12, -21], [-6, -23], [6, -23], [13, -22], [20, -21], [26, -22],
  [-28, -16], [-23, -15], [-9, -18], [9, -18], [22, -16], [28, -15],
  [-27, -9], [-29, -5], [-31, 1], [-29, 7], [-22, -12], [-20, -6.5],
  [25, -9], [30, -2], [23, -1.8], [31, 7], [21, 13], [26, 17],
  [-8, -15], [7, -15], [-19.5, 5.2], [21.5, -3.5], [4, 12], [16, 12],
  [-26, 22], [-19, 25], [-11, 24], [-6, 20], [1, 22], [7, 19], [13, 22], [19, 24], [25, 22],
  [-2, 16], [9, 15], [16, 18], [-29, 18], [29, 12], [-29, -22], [29, -20],
];

const MINI_COTTAGES: { pos: [number, number]; rot: number; wall: number; roof: number }[] = [
  { pos: [-19.5, -2.5], rot: 0.35, wall: 0xfff8e8, roof: 0xe67067 },
  { pos: [-9.2, -5.2], rot: -0.25, wall: 0xfff5dc, roof: 0x5293d6 },
  { pos: [-6.8, -13.5], rot: 0.2, wall: 0xfff8e8, roof: 0xe8b038 },
  { pos: [7.6, -13.2], rot: -0.3, wall: 0xfff5dc, roof: 0x5ba356 },
  { pos: [22.8, -4.0], rot: -0.45, wall: 0xfff8e8, roof: 0xe86b78 },
  { pos: [17.8, 8.8], rot: -0.2, wall: 0xfff5dc, roof: 0x4f88cc },
  { pos: [4.2, 12.2], rot: 0.18, wall: 0xfff8e8, roof: 0xe38252 },
  { pos: [-8.5, 1.8], rot: 0.4, wall: 0xfff8e8, roof: 0x5eb058 },
  { pos: [3.2, -3.6], rot: -0.15, wall: 0xfff5dc, roof: 0xe67067 },
  { pos: [-6.2, 14.8], rot: 0.28, wall: 0xfff8e8, roof: 0x5293d6 },
];

const SIGN_ANCHOR_VECS = LANDMARK_PLACEMENTS.map(
  (l) => new THREE.Vector3(l.position[0], l.labelOffsetY, l.position[2])
);
const LAGOON_SIGN_VEC = new THREE.Vector3(
  LAGOON_SIGN_ANCHOR[0],
  LAGOON_SIGN_ANCHOR[1],
  LAGOON_SIGN_ANCHOR[2]
);

const SIGN_SECTION_IDS: TownSectionId[] = LANDMARK_PLACEMENTS.map((l) => l.id);

const LANDMARK_ICONS: Record<LandmarkId, React.ComponentType<{ className?: string }>> = {
  'house-of-coffee': Coffee,
  'school-of-joy': GraduationCap,
  'post-office': Mail,
  'garden-of-feedback': Flower2,
  receptionist: BellRing,
  playground: Shapes,
  'shop-house': Store,
};

function detectWebglAvailability(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export const TownMap: React.FC<TownMapProps> = ({
  lang,
  activeSectionHighlight,
  onOpenLandmark,
  onOpenPartnerPond,
  onOpenInspiration,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lagoonPinRef = useRef<HTMLButtonElement | null>(null);
  const pendingOpenTimerRef = useRef<number | null>(null);

  const onOpenLandmarkRef = useRef(onOpenLandmark);
  onOpenLandmarkRef.current = onOpenLandmark;

  const onOpenPartnerPondRef = useRef(onOpenPartnerPond);
  onOpenPartnerPondRef.current = onOpenPartnerPond;

  const [webglSupported] = useState<boolean>(() => detectWebglAvailability());
  const [force2dMode, setForce2dMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('map') === '2d';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const isPausedRef = useRef(false);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const hoveredSectionRef = useRef<TownSectionId | null>(null);
  const selectedSectionRef = useRef<TownSectionId | null>(activeSectionHighlight);
  selectedSectionRef.current = activeSectionHighlight;

  const transitionActiveRef = useRef(false);
  const audioEngineRef = useRef<IslandAmbientAudioEngine | null>(null);

  const [isPaused, setIsPaused] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [activeAnimalId, setActiveAnimalId] = useState<string>('kayla-chibi');
  const [animalBubbleOpen, setAnimalBubbleOpen] = useState(false);

  const use2dView = !webglSupported || force2dMode;
  const t = TOWN_TRANSLATIONS[lang].map;
  const headerLandmarks = TOWN_TRANSLATIONS[lang].header.landmarks;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const clearPendingModalTimer = useCallback(() => {
    if (pendingOpenTimerRef.current !== null) {
      window.clearTimeout(pendingOpenTimerRef.current);
      pendingOpenTimerRef.current = null;
    }
  }, []);

  const selectCameraPreset = useCallback((presetId: CameraPresetId) => {
    const preset = CAMERA_PRESETS[presetId];
    const isPortrait = mountRef.current
      ? mountRef.current.clientWidth / Math.max(mountRef.current.clientHeight, 1) < 0.85
      : false;
    const scale = isPortrait && presetId === 'overview' ? 1.2 : 1;
    _camGoalPos.set(
      preset.position[0] * scale,
      preset.position[1] * scale,
      preset.position[2] * scale
    );
    _camGoalTarget.set(...preset.target);
    transitionActiveRef.current = true;
    setActivePreset(presetId);
  }, []);

  // Return camera smoothly to overview when modal closes
  useEffect(() => {
    if (activeSectionHighlight === null && activePreset !== 'overview') {
      selectCameraPreset('overview');
    }
  }, [activeSectionHighlight, activePreset, selectCameraPreset]);

  const navigateAndOpenSection = useCallback(
    (sectionId: TownSectionId) => {
      clearPendingModalTimer();
      if (use2dView) {
        if (sectionId === 'lagoon') {
          onOpenPartnerPondRef.current('whale-lagoon');
        } else {
          onOpenLandmarkRef.current(sectionId);
        }
        return;
      }

      selectCameraPreset(sectionId);
      const delayMs = reducedMotionRef.current ? 40 : 420;
      pendingOpenTimerRef.current = window.setTimeout(() => {
        pendingOpenTimerRef.current = null;
        if (sectionId === 'lagoon') {
          onOpenPartnerPondRef.current('whale-lagoon');
        } else {
          onOpenLandmarkRef.current(sectionId);
        }
      }, delayMs);
    },
    [clearPendingModalTimer, selectCameraPreset, use2dView]
  );

  const resetToOverview = useCallback(() => {
    clearPendingModalTimer();
    selectCameraPreset('overview');
  }, [clearPendingModalTimer, selectCameraPreset]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      isPausedRef.current = next;
      return next;
    });
  }, []);

  const toggleAmbientSound = useCallback(async () => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new IslandAmbientAudioEngine();
    }
    const nextTarget = !audioEngineRef.current.isPlaying();
    const actualPlaying = await audioEngineRef.current.setEnabled(nextTarget);
    setIsSoundOn(actualPlaying);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setControlsCollapsed((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        void toggleAmbientSound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearPendingModalTimer();
      audioEngineRef.current?.dispose();
      audioEngineRef.current = null;
    };
  }, [clearPendingModalTimer, toggleAmbientSound]);

  useEffect(() => {
    if (use2dView) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Kayla Phonics 3D Garden Town Map');
    renderer.domElement.setAttribute('data-testid', 'town-3d-canvas');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0xc2e6f7);
    scene.background = skyColor;
    scene.fog = new THREE.Fog(0xc2e6f7, 74, 140);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.35;
    pmremGenerator.dispose();

    const initialAspect = width / height;
    const isInitialPortrait = initialAspect < 0.85;
    const camera = new THREE.PerspectiveCamera(
      isInitialPortrait ? 56 : 42,
      initialAspect,
      0.5,
      190
    );
    const overviewScale = isInitialPortrait ? 1.2 : 1;
    camera.position.set(
      CAMERA_PRESETS.overview.position[0] * overviewScale,
      CAMERA_PRESETS.overview.position[1] * overviewScale,
      CAMERA_PRESETS.overview.position[2] * overviewScale
    );
    _camGoalPos.copy(camera.position);
    _camGoalTarget.set(...CAMERA_PRESETS.overview.target);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2.35;
    controls.minDistance = 10;
    controls.maxDistance = 68;
    controls.panSpeed = 0.85;

    const cancelCameraTransition = () => {
      transitionActiveRef.current = false;
      clearPendingModalTimer();
    };
    controls.addEventListener('start', cancelCameraTransition);

    // Warm key + cool sky hemisphere lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdef3ff, 0x62a84e, 0.55);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d0, 1.65);
    sunLight.position.set(20, 32, 18);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 92;
    sunLight.shadow.camera.left = -35;
    sunLight.shadow.camera.right = 35;
    sunLight.shadow.camera.top = 35;
    sunLight.shadow.camera.bottom = -35;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const fillRimLight = new THREE.DirectionalLight(0xcfe9ff, 0.32);
    fillRimLight.position.set(-22, 16, -20);
    scene.add(fillRimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const groundMap = createTownGroundTexture(maxAniso);
    const groundRoughnessMap = createRoughnessGrainTexture();
    const shadowTex = createRadialShadowTexture();

    const outerSkirtMat = new THREE.MeshStandardMaterial({
      color: 0x79c461,
      roughness: 0.94,
      metalness: 0.01,
    });
    const outerSkirt = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), outerSkirtMat);
    outerSkirt.rotation.x = -Math.PI / 2;
    outerSkirt.position.y = -0.04;
    outerSkirt.receiveShadow = true;
    scene.add(outerSkirt);

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: groundMap,
      roughnessMap: groundRoughnessMap,
      bumpMap: groundRoughnessMap,
      bumpScale: 0.035,
      roughness: 0.92,
      metalness: 0.01,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(72, 72), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Subtle 3D highlight halo ring for hovered / active buildings
    const highlightHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const highlightHalo = new THREE.Mesh(new THREE.RingGeometry(3.5, 4.15, 48), highlightHaloMat);
    highlightHalo.rotation.x = -Math.PI / 2;
    highlightHalo.position.y = 0.06;
    scene.add(highlightHalo);

    const interactables: THREE.Object3D[] = [];
    const motionRig: SceneMotionRig = {
      coffeeSteam: [],
      schoolFlags: [],
      gardenBlooms: [],
      palmTops: [],
      waterRings: [],
    };

    const landmarkBuilders: Record<LandmarkId, () => THREE.Group> = {
      'house-of-coffee': () => createHouseOfCoffee(shadowTex, motionRig),
      'school-of-joy': () => createSchoolOfJoy(shadowTex, motionRig),
      'post-office': () => createPostOffice(shadowTex),
      'garden-of-feedback': () => createGardenOfFeedback(shadowTex, motionRig),
      receptionist: () => createReceptionistPavilion(shadowTex, motionRig),
      playground: () => createPlayground(shadowTex, motionRig),
      'shop-house': () => createShopHouse(shadowTex, motionRig),
    };

    LANDMARK_PLACEMENTS.forEach((placement) => {
      const group = landmarkBuilders[placement.id]();
      group.position.set(...placement.position);
      scene.add(group);
      interactables.push(group);
    });

    MINI_COTTAGES.forEach((c) => {
      const cottage = createMiniVillageCottage(c.wall, c.roof, shadowTex);
      cottage.position.set(c.pos[0], 0, c.pos[1]);
      cottage.rotation.y = c.rot;
      scene.add(cottage);
    });

    const bridgeEast = createArchedBridge(shadowTex);
    bridgeEast.position.set(12.2, 0.02, -0.3);
    bridgeEast.rotation.y = 0.65;
    scene.add(bridgeEast);

    const bridgeWest = createArchedBridge(shadowTex);
    bridgeWest.position.set(-7.6, 0.02, 5.4);
    bridgeWest.rotation.y = 0.45;
    scene.add(bridgeWest);

    [
      { x: -16, z: -15.5, rot: 0.12 },
      { x: -11, z: -16.2, rot: -0.05 },
      { x: 11, z: -15.2, rot: 0.08 },
      { x: 18, z: 14.5, rot: -0.15 },
      { x: -1, z: 15.8, rot: 0.05 },
    ].forEach((f) => {
      const fence = createPicketFenceSegment(4.6);
      fence.position.set(f.x, 0, f.z);
      fence.rotation.y = f.rot;
      scene.add(fence);
    });

    [
      [-23.5, 8.2, 0.4],
      [-19.8, 6.8, -0.3],
      [-16.2, 6.5, 0.6],
      [-24.8, 12.2, -0.5],
    ].forEach(([px, pz, prot]) => {
      const palm = createPalmTree(motionRig);
      palm.position.set(px, 0, pz);
      palm.rotation.y = prot;
      scene.add(palm);
    });

    const { trunks, canopies } = createInstancedTownTrees(TOWN_TREE_COORDS);
    trunks.castShadow = !isSoftwareGl;
    canopies.castShadow = !isSoftwareGl;
    canopies.receiveShadow = true;
    scene.add(trunks, canopies);

    // Needle-felted pastel tent campsite diorama + fluffy wool sky clouds
    const campsite = createFeltCampsiteDiorama(shadowTex, motionRig);
    campsite.position.set(-5.6, 0, 11.4);
    campsite.rotation.y = 0.18;
    scene.add(campsite);

    const skyClouds = createFeltClouds();
    scene.add(skyClouds);

    const actors: WalkingActor[] = ANIMAL_PATROLS.map((cfg, idx) => {
      const rig = createAnimatedAnimal(cfg.id, cfg.species, shadowTex);
      rig.group.scale.setScalar(cfg.scale);
      const curve = new THREE.CatmullRomCurve3(
        cfg.points.map((p) => new THREE.Vector3(...p)),
        cfg.closed
      );
      scene.add(rig.group);
      interactables.push(rig.group);
      return {
        rig,
        curve,
        speed: cfg.speed,
        pingPong: cfg.pingPong,
        phaseOffset: idx * 0.27,
      };
    });

    const lagoonCenter = new THREE.Vector3(-17.8, 0.08, 15.2);
    const whale = createLagoonWhale(lagoonCenter);
    whale.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.userData.studentPond = true;
    });
    scene.add(whale.group);
    interactables.push(whale.group);

    const lagoonFish: FishRig[] = [
      createLagoonFish('fish-slot-1', 0xf0753a, 0xfff4e0, lagoonCenter, 4.2, 2.8, 0.22, 0.4),
      createLagoonFish('fish-slot-2', 0xf2be38, 0xffffff, lagoonCenter, 2.3, 3.4, -0.25, 2.2),
      createLagoonFish('fish-slot-3', 0x3ba88c, 0xf7b2c1, lagoonCenter, 4.8, 2.0, 0.18, 4.1),
    ];
    lagoonFish.forEach((fish) => {
      fish.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) obj.userData.studentPond = true;
      });
      scene.add(fish.group);
      interactables.push(fish.group);
    });

    const ripple1 = createWaterRippleRing(-17.8, 15.2, 1.6);
    ripple1.userData.phase = 0;
    const ripple2 = createWaterRippleRing(-16.1, 14.1, 1.3);
    ripple2.userData.phase = 0.5;
    scene.add(ripple1, ripple2);
    motionRig.waterRings.push(ripple1, ripple2);

    const butterflies: ButterflyRig[] = [
      createButterfly(0xf27d96, new THREE.Vector3(9.4, 1.35, 5.5), 1.8, 0.65, 0),
      createButterfly(0x529ee8, new THREE.Vector3(11.2, 1.45, 7.0), 1.5, 0.75, 2.1),
      createButterfly(0xf5c842, new THREE.Vector3(8.8, 1.3, 7.4), 1.3, 0.6, 4.2),
    ];
    butterflies.forEach((b) => scene.add(b.group));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverCheckMs = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheckMs < 85) return;
      lastHoverCheckMs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _hoverNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _hoverNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_hoverNdc, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      if (hits.length === 0) {
        hoveredSectionRef.current = null;
        renderer.domElement.style.cursor = 'grab';
        return;
      }

      const hitData = hits[0].object.userData;
      renderer.domElement.style.cursor = 'pointer';
      if (hitData.landmarkId) {
        hoveredSectionRef.current = hitData.landmarkId as LandmarkId;
      } else if (hitData.studentPond) {
        hoveredSectionRef.current = 'lagoon';
      } else {
        hoveredSectionRef.current = null;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (dx * dx + dy * dy > 36) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, true);
      if (hits.length === 0) return;

      const hitData = hits[0].object.userData;
      if (hitData.animalId) {
        const animalId = String(hitData.animalId);
        const hitActor = actors.find((a) => a.rig.id === animalId);
        if (hitActor && !reducedMotionRef.current) hitActor.rig.clickHop = 1;
        setActiveAnimalId(animalId);
        setAnimalBubbleOpen(true);
        return;
      }
      if (hitData.studentPond) {
        selectCameraPreset('lagoon');
        onOpenPartnerPondRef.current('student-pond');
        return;
      }
      if (hitData.landmarkId) {
        const lmId = hitData.landmarkId as LandmarkId;
        selectCameraPreset(lmId);
        onOpenLandmarkRef.current(lmId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    let currentWidth = width;
    let currentHeight = height;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 280);
      if (w === currentWidth && h === currentHeight) return;
      currentWidth = w;
      currentHeight = h;
      const nextAspect = w / h;
      camera.aspect = nextAspect;
      camera.fov = nextAspect < 0.85 ? 56 : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      projectPinsToDom();
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    let lastTimeMs = performance.now();
    let animElapsed = 0;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const projectPinsToDom = () => {
      const activeSection = selectedSectionRef.current || hoveredSectionRef.current;
      for (let i = 0; i < SIGN_ANCHOR_VECS.length; i++) {
        const pinEl = pinRefs.current[i];
        if (!pinEl) continue;
        _proj.copy(SIGN_ANCHOR_VECS[i]).project(camera);
        if (_proj.z > 1 || _proj.z < -1) {
          pinEl.style.opacity = '0';
          pinEl.style.pointerEvents = 'none';
          continue;
        }
        const rawX = (_proj.x * 0.5 + 0.5) * currentWidth;
        const rawY = (-_proj.y * 0.5 + 0.5) * currentHeight;
        // Keep away from edges and bottom helper dock
        if (
          rawX < 24 ||
          rawX > currentWidth - 24 ||
          rawY < 32 ||
          rawY > currentHeight - 72
        ) {
          pinEl.style.opacity = '0';
          pinEl.style.pointerEvents = 'none';
          continue;
        }
        const isHighlighted = activeSection === SIGN_SECTION_IDS[i] ? 'true' : 'false';
        if (pinEl.dataset.highlighted !== isHighlighted) {
          pinEl.dataset.highlighted = isHighlighted;
        }
        const nearFlag = camera.position.distanceTo(SIGN_ANCHOR_VECS[i]) < 19 ? 'true' : 'false';
        if (pinEl.dataset.near !== nearFlag) {
          pinEl.dataset.near = nearFlag;
        }
        pinEl.style.opacity = '1';
        pinEl.style.pointerEvents = 'auto';
        pinEl.style.transform = `translate3d(${rawX.toFixed(1)}px, ${rawY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      // Project Student Fish Pond wooden signpost
      const lagoonEl = lagoonPinRef.current;
      if (lagoonEl) {
        _proj.copy(LAGOON_SIGN_VEC).project(camera);
        const lx = (_proj.x * 0.5 + 0.5) * currentWidth;
        const ly = (-_proj.y * 0.5 + 0.5) * currentHeight;
        if (
          _proj.z > 1 ||
          _proj.z < -1 ||
          lx < 24 ||
          lx > currentWidth - 24 ||
          ly < 32 ||
          ly > currentHeight - 72
        ) {
          lagoonEl.style.opacity = '0';
          lagoonEl.style.pointerEvents = 'none';
        } else {
          lagoonEl.dataset.highlighted = activeSection === 'lagoon' ? 'true' : 'false';
          lagoonEl.style.opacity = '1';
          lagoonEl.style.pointerEvents = 'auto';
          lagoonEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
      lastTimeMs = nowMs;
      const isCalm = isPausedRef.current || reducedMotionRef.current;

      if (transitionActiveRef.current) {
        if (reducedMotionRef.current) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          transitionActiveRef.current = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 3.4, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 3.4, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 3.4, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 3.8, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 3.8, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 3.8, dt);
          if (
            camera.position.distanceTo(_camGoalPos) < 0.08 &&
            controls.target.distanceTo(_camGoalTarget) < 0.06
          ) {
            transitionActiveRef.current = false;
          }
        }
      }

      controls.update();

      if (!isCalm) {
        animElapsed += dt;
      }

      // Highlight halo beneath hovered or selected landmark
      const activeHighlightId = selectedSectionRef.current || hoveredSectionRef.current;
      if (activeHighlightId && SECTION_GROUND_POSITIONS[activeHighlightId]) {
        const [hx, hz] = SECTION_GROUND_POSITIONS[activeHighlightId];
        highlightHalo.position.set(hx, 0.06, hz);
        const pulseScale = reducedMotionRef.current ? 1 : 1 + Math.sin(nowMs * 0.004) * 0.05;
        highlightHalo.scale.setScalar(pulseScale);
        highlightHaloMat.opacity = THREE.MathUtils.damp(highlightHaloMat.opacity, 0.72, 8, dt);
      } else {
        highlightHaloMat.opacity = THREE.MathUtils.damp(highlightHaloMat.opacity, 0, 8, dt);
      }

      // 1. Walking town animals
      for (let i = 0; i < actors.length; i++) {
        const actor = actors[i];
        const rig = actor.rig;
        const yaw = samplePatrolPose(
          actor.curve,
          animElapsed,
          actor.speed,
          actor.pingPong,
          _vec3,
          _tan,
          actor.phaseOffset
        );

        let extraHop = 0;
        if (rig.clickHop > 0) {
          rig.clickHop = Math.max(0, rig.clickHop - dt * 1.35);
          extraHop = Math.sin(rig.clickHop * Math.PI) * 0.45;
        }

        const stepPhase = animElapsed * rig.strideSpeed + i * 1.4;
        const bounce = isCalm ? 0 : Math.abs(Math.sin(stepPhase)) * rig.hopAmp;

        rig.group.position.set(_vec3.x, rig.baseY + bounce + extraHop, _vec3.z);
        rig.group.rotation.y = yaw;

        const legSwing = isCalm ? 0 : Math.sin(stepPhase) * 0.26;
        for (let l = 0; l < rig.legs.length; l++) {
          const sign = l % 2 === 0 ? 1 : -1;
          rig.legs[l].rotation.x = legSwing * sign;
        }
        if (rig.arms) {
          for (let a = 0; a < rig.arms.length; a++) {
            const sign = a % 2 === 0 ? -1 : 1;
            rig.arms[a].rotation.x = legSwing * 0.85 * sign;
          }
        }
        if (rig.head) {
          rig.head.rotation.z = isCalm ? 0 : Math.sin(stepPhase * 0.5) * 0.04;
        }
        if (rig.ears) {
          rig.ears[0].rotation.z = 0.15 + (isCalm ? 0 : Math.sin(stepPhase) * 0.04);
          rig.ears[1].rotation.z = -0.15 - (isCalm ? 0 : Math.sin(stepPhase) * 0.04);
        }
      }

      // 2. Lagoon whale + 3 companion fish + ripples
      const whaleTheta = animElapsed * 0.15;
      const wx = whale.center.x + Math.cos(whaleTheta) * whale.radiusX;
      const wz = whale.center.z + Math.sin(whaleTheta) * whale.radiusZ;
      const whaleNext = whaleTheta + 0.06;
      const wnx = whale.center.x + Math.cos(whaleNext) * whale.radiusX;
      const wnz = whale.center.z + Math.sin(whaleNext) * whale.radiusZ;
      whale.group.position.set(wx, whale.center.y + Math.sin(animElapsed * 1.1) * 0.09, wz);
      whale.group.rotation.y = Math.atan2(wnx - wx, wnz - wz);
      whale.tail.rotation.x = Math.sin(animElapsed * 2.4) * 0.16;
      const spoutScale = 0.86 + Math.abs(Math.sin(animElapsed * 1.6)) * 0.28;
      whale.spout.scale.set(spoutScale, spoutScale, spoutScale);

      for (let i = 0; i < lagoonFish.length; i++) {
        const fish = lagoonFish[i];
        const ft = animElapsed * fish.speed + fish.phase;
        const fx = fish.center.x + Math.cos(ft) * fish.radiusX;
        const fz = fish.center.z + Math.sin(ft) * fish.radiusZ;
        const nextDt = fish.speed >= 0 ? 0.06 : -0.06;
        const fnx = fish.center.x + Math.cos(ft + nextDt) * fish.radiusX;
        const fnz = fish.center.z + Math.sin(ft + nextDt) * fish.radiusZ;
        fish.group.position.set(fx, 0.08 + Math.sin(animElapsed * 1.4 + i) * 0.05, fz);
        fish.group.rotation.y = Math.atan2(fnx - fx, fnz - fz);
        fish.tail.rotation.y = Math.sin(animElapsed * 4.2 + i * 2.1) * 0.22;
      }

      for (let i = 0; i < motionRig.waterRings.length; i++) {
        const ring = motionRig.waterRings[i] as THREE.Mesh;
        const p = (animElapsed * 0.2 + (ring.userData.phase || 0)) % 1;
        ring.scale.setScalar(0.75 + p * 1.35);
        (ring.material as THREE.MeshStandardMaterial).opacity = (1 - p) * 0.45;
      }

      // 3. Butterflies over Garden of Feedback
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        const bt = animElapsed * b.speed + b.phase;
        b.group.position.set(
          b.center.x + Math.cos(bt) * b.radius,
          b.center.y + Math.sin(bt * 1.2) * 0.18,
          b.center.z + Math.sin(bt) * b.radius
        );
        b.group.rotation.y = -bt;
        const flap = isCalm ? 0.12 : Math.sin(animElapsed * 6.2 + i) * 0.42;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }

      // 4. Secondary Architectural 3D Motion
      for (let i = 0; i < motionRig.coffeeSteam.length; i++) {
        const puff = motionRig.coffeeSteam[i];
        const p = (animElapsed * 0.22 + (puff.userData.phase || 0) * 0.25) % 1;
        puff.position.y = (puff.userData.baseY || 4.65) + p * 1.05;
        const s = Math.sin(p * Math.PI) * 1.08;
        puff.scale.setScalar(Math.max(0.05, s));
      }

      for (let i = 0; i < motionRig.schoolFlags.length; i++) {
        const obj = motionRig.schoolFlags[i];
        if (i === 0) {
          obj.rotation.y = animElapsed * 0.6;
          obj.position.y = 5.7 + Math.sin(animElapsed * 1.2) * 0.05;
        } else {
          obj.rotation.y = Math.sin(animElapsed * 2.2 + i) * 0.18;
        }
      }

      if (motionRig.fountainJet) {
        motionRig.fountainJet.position.y = 1.25 + Math.abs(Math.sin(animElapsed * 1.8)) * 0.1;
        motionRig.fountainJet.scale.setScalar(0.92 + Math.sin(animElapsed * 2.0) * 0.08);
      }
      if (motionRig.receptionFinial) {
        motionRig.receptionFinial.rotation.y = animElapsed * 0.5;
      }
      if (motionRig.receptionistRig) {
        const rec = motionRig.receptionistRig;
        const waveAmp = isCalm ? 0.08 : 0.34;
        const breatheAmp = isCalm ? 0.008 : 0.028;
        rec.root.position.y = 0.24 + Math.sin(animElapsed * 2.1) * breatheAmp;
        rec.head.rotation.z = Math.sin(animElapsed * 1.45) * (isCalm ? 0.03 : 0.08);
        rec.head.rotation.y = Math.sin(animElapsed * 0.9) * (isCalm ? 0.05 : 0.16);
        rec.waveArm.rotation.z = 2.35 + Math.sin(animElapsed * 4.4) * waveAmp;
        if (rec.bell) {
          const bellPulse = isCalm ? 1 : 1 + Math.max(0, Math.sin(animElapsed * 1.3) - 0.85) * 0.45;
          rec.bell.scale.setScalar(bellPulse);
        }
      }

      for (let i = 0; i < motionRig.gardenBlooms.length; i++) {
        motionRig.gardenBlooms[i].rotation.z = Math.sin(animElapsed * 1.0 + i * 0.7) * 0.05;
      }

      for (let i = 0; i < motionRig.palmTops.length; i++) {
        motionRig.palmTops[i].rotation.z = Math.sin(animElapsed * 0.75 + i * 1.1) * 0.05;
      }

      if (motionRig.campfireGlow) {
        const flicker = isCalm ? 1 : 0.94 + Math.sin(animElapsed * 6.5) * 0.09;
        motionRig.campfireGlow.scale.set(1, flicker, 1);
      }

      projectPinsToDom();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    projectPinsToDom();
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      clearPendingModalTimer();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelCameraTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      groundMap.dispose();
      groundRoughnessMap.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [clearPendingModalTimer, selectCameraPreset, use2dView]);

  const animalQuote = t.animalQuotes[activeAnimalId] ?? t.animalQuotes['kayla-chibi'] ?? t.animalQuotes['kayla-alpaca'];

  return (
    <main
      className="relative flex-1 w-full overflow-hidden bg-[#C2E6F7] select-none"
      data-testid="town-map-viewport"
    >
      {use2dView ? (
        <TownMap2DFallback
          lang={lang}
          webglUnavailable={!webglSupported}
          reducedMotion={reducedMotion}
          onOpenLandmark={onOpenLandmark}
          onOpenPartnerPond={onOpenPartnerPond}
          onOpenInspiration={onOpenInspiration}
        />
      ) : (
        <>
          {/* Dedicated Empty WebGL Canvas Container */}
          <div
            ref={mountRef}
            className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
          />

          {/* Compact Game Wooden Badges */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-label="Town wooden signposts"
          >
            {LANDMARK_PLACEMENTS.map((landmark, index) => {
              const title = headerLandmarks[landmark.id];
              const subtitle = t.landmarkSubtitles[landmark.id];
              const shortLabel = t.dockNav[landmark.id];
              const IconComponent = LANDMARK_ICONS[landmark.id];
              return (
                <button
                  key={landmark.id}
                  ref={(el) => {
                    pinRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => navigateAndOpenSection(landmark.id)}
                  aria-label={`${title} — ${subtitle}`}
                  title={`${title} — ${subtitle}`}
                  data-near="false"
                  data-highlighted="false"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    transform: 'translate3d(-999px, -999px, 0)',
                  }}
                  className="pointer-events-auto group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] rounded-lg cursor-pointer"
                >
                  <span
                    className={`flex items-center gap-1 rounded-lg border border-[#5D3516] px-2 py-1 shadow-[0_2px_0_#4A280E] ${
                      reducedMotion ? '' : 'transition-transform group-hover:-translate-y-0.5'
                    } group-data-[highlighted=true]:ring-2 group-data-[highlighted=true]:ring-[#FFF3C0]`}
                    style={{
                      background: 'linear-gradient(180deg, #CF9152 0%, #AA6931 100%)',
                    }}
                  >
                    <span
                      className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded text-white"
                      style={{ backgroundColor: landmark.accentHex }}
                      aria-hidden="true"
                    >
                      <IconComponent className="h-3 w-3" />
                    </span>
                    <span className="font-display text-[11px] font-bold text-[#FFFDF5] drop-shadow-[0_1px_0_rgba(74,40,14,0.7)] whitespace-nowrap">
                      {shortLabel}
                    </span>
                  </span>
                  <span className="h-1.5 w-1 border-x border-[#4A280E] bg-[#7A471E]" aria-hidden="true" />
                </button>
              );
            })}

            {/* Student Fish Pond Signpost (Lagoon) */}
            <button
              ref={lagoonPinRef}
              type="button"
              onClick={() => navigateAndOpenSection('lagoon')}
              data-testid="lagoon-student-pond-sign"
              aria-label={`${(STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi).signLabel} — ${(STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi).cardSubtitle}`}
              title={`${(STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi).signLabel} — ${(STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi).cardSubtitle}`}
              data-highlighted="false"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: 'translate3d(-999px, -999px, 0)',
              }}
              className="pointer-events-auto group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82A6] rounded-lg cursor-pointer"
            >
              <span
                className={`flex items-center gap-1 rounded-lg border border-[#245A76] px-2 py-1 shadow-[0_2px_0_#1A4258] ${
                  reducedMotion ? '' : 'transition-transform group-hover:-translate-y-0.5'
                } group-data-[highlighted=true]:ring-2 group-data-[highlighted=true]:ring-[#FFF3C0]`}
                style={{
                  background: 'linear-gradient(180deg, #4BA0C4 0%, #2F7DA1 100%)',
                }}
              >
                <span
                  className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded bg-white/25 text-white"
                  aria-hidden="true"
                >
                  <Fish className="h-3 w-3" />
                </span>
                <span className="font-display text-[11px] font-bold text-[#FFFDF5] drop-shadow-[0_1px_0_rgba(26,66,88,0.7)] whitespace-nowrap">
                  {(STUDENT_POND_UI[lang] ?? STUDENT_POND_UI.vi).signLabel}
                </span>
              </span>
              <span className="h-1.5 w-1 border-x border-[#1A4258] bg-[#2F7DA1]" aria-hidden="true" />
            </button>

          </div>
        </>
      )}

      {/* Animal Greeting Bubble (bottom center, clear of right vertical bar) */}
      {animalBubbleOpen && animalQuote && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100%-96px)] -translate-x-1/2 flex-col items-center">
          <div
            role="status"
            className="pointer-events-auto flex max-w-lg items-center gap-2.5 rounded-2xl border border-[#7CA678]/45 px-3.5 py-2 shadow-md"
            style={{ backgroundColor: 'rgba(255, 253, 248, 0.96)' }}
          >
            {activeAnimalId === 'kayla-chibi' ? (
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#2170B5]/45 bg-white">
                <KaylaChibiAvatar className="h-full w-full" alt={animalQuote.name} />
              </span>
            ) : (
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D48195]/55 bg-white">
                <FeltMascotAvatar className="h-full w-full" alt={animalQuote.name} />
              </span>
            )}
            <div className="text-xs leading-snug text-[#465742]">
              <span className="font-display font-bold text-[#3E4C3B]">{animalQuote.name}: </span>
              <span>{animalQuote.line}</span>
            </div>
            <button
              type="button"
              onClick={() => setAnimalBubbleOpen(false)}
              aria-label="Close animal greeting"
              className="ml-1 rounded-md p-0.5 text-[#6B7E66] hover:bg-[#EFF5EC] hover:text-[#3E4C3B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Right-Side Compact Vertical Map Controls Dock (collapsed by default, icon-only when open) */}
      <aside
        aria-label="Map controls"
        data-testid="map-controls-vertical-dock"
        className="pointer-events-none absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col items-end"
      >
        {controlsCollapsed ? (
          <button
            type="button"
            onClick={() => setControlsCollapsed(false)}
            aria-expanded="false"
            aria-label={t.controls.showControls}
            title={t.controls.showControls}
            data-testid="map-controls-expand-btn"
            className="kp-pressable pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#7CA678]/45 text-[#3E4C3B] shadow-md hover:bg-[#F3F8EF] cursor-pointer"
            style={{ backgroundColor: 'rgba(255, 253, 248, 0.94)' }}
          >
            <ChevronLeft className="h-4 w-4 text-[#4E7B4C]" aria-hidden="true" />
          </button>
        ) : (
          <div
            className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-full border border-[#7CA678]/45 p-1.5 shadow-md"
            style={{ backgroundColor: 'rgba(255, 253, 248, 0.94)' }}
          >
            {!use2dView && (
              <>
                <button
                  type="button"
                  onClick={resetToOverview}
                  aria-pressed={activePreset === 'overview'}
                  aria-label={t.controls.resetView}
                  title={t.controls.resetView}
                  className={`kp-pressable inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${
                    activePreset === 'overview'
                      ? 'bg-[#467A44] text-white'
                      : 'bg-[#EEF5EA] text-[#3E4C3B] hover:bg-[#DFECD8]'
                  }`}
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={togglePause}
                  aria-pressed={isPaused}
                  aria-label={isPaused ? t.controls.playAnimals : t.controls.pauseAnimals}
                  title={isPaused ? t.controls.playAnimals : t.controls.pauseAnimals}
                  className="kp-pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#F3F8EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer"
                >
                  {isPaused ? (
                    <Play className="h-4 w-4 text-[#5B8759]" aria-hidden="true" />
                  ) : (
                    <Pause className="h-4 w-4 text-[#C66B5B]" aria-hidden="true" />
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setReducedMotion((prev) => !prev)}
              aria-pressed={reducedMotion}
              aria-label={
                reducedMotion
                  ? t.controls.reducedMotionDisableAria
                  : t.controls.reducedMotionEnableAria
              }
              title={t.controls.reducedMotionLabel}
              data-reduced-motion={reducedMotion ? 'on' : 'off'}
              className={`kp-pressable inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${
                reducedMotion
                  ? 'bg-[#467A44] text-white'
                  : 'border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#F3F8EF]'
              }`}
            >
              <Accessibility className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                void toggleAmbientSound();
              }}
              aria-pressed={isSoundOn}
              aria-label={isSoundOn ? t.controls.soundDisableAria : t.controls.soundEnableAria}
              title={isSoundOn ? t.controls.soundDisableAria : t.controls.soundEnableAria}
              data-ambient-sound={isSoundOn ? 'on' : 'off'}
              className={`kp-pressable inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer ${
                isSoundOn
                  ? 'bg-[#467A44] text-white hover:bg-[#3A6838]'
                  : 'border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#F3F8EF]'
              }`}
            >
              {isSoundOn ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#6B7E66]" aria-hidden="true" />
              )}
            </button>

            {webglSupported && (
              <button
                type="button"
                onClick={() => setForce2dMode((prev) => !prev)}
                aria-pressed={force2dMode}
                aria-label={force2dMode ? t.controls.view3dLabel : t.controls.view2dLabel}
                title={force2dMode ? t.controls.view3dLabel : t.controls.view2dLabel}
                data-testid="toggle-map-view-mode"
                className="kp-pressable inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#7CA678]/35 bg-white text-[#3E4C3B] hover:bg-[#F3F8EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E7B4C] cursor-pointer"
              >
                <Layers className="h-4 w-4 text-[#5B8759]" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setControlsCollapsed(true)}
              aria-expanded="true"
              aria-label={t.controls.hideControls}
              title={t.controls.hideControls}
              className="kp-pressable inline-flex h-7 w-9 items-center justify-center rounded-full text-[#5A6D54] hover:bg-[#EEF5EA] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </main>
  );
};
