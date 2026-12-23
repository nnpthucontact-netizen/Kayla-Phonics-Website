import * as THREE from 'three';
import { LandmarkId } from '../data/translations';

export interface AnimalRig {
  id: string;
  group: THREE.Group;
  legs: THREE.Object3D[];
  arms?: THREE.Object3D[];
  head?: THREE.Object3D;
  tail?: THREE.Object3D;
  ears?: THREE.Object3D[];
  hopAmp: number;
  strideSpeed: number;
  baseY: number;
  clickHop: number;
}

export interface ButterflyRig {
  group: THREE.Group;
  leftWing: THREE.Object3D;
  rightWing: THREE.Object3D;
  center: THREE.Vector3;
  radius: number;
  speed: number;
  phase: number;
}

export interface WhaleRig {
  group: THREE.Group;
  spout: THREE.Object3D;
  tail: THREE.Object3D;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
}

export interface FishRig {
  id: string;
  group: THREE.Group;
  tail: THREE.Object3D;
  center: THREE.Vector3;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

export interface ReceptionistCharacterRig {
  root: THREE.Group;
  head: THREE.Object3D;
  waveArm: THREE.Object3D;
  bell?: THREE.Object3D;
}

export interface SceneMotionRig {
  coffeeSteam: THREE.Object3D[];
  schoolFlags: THREE.Object3D[];
  fountainJet?: THREE.Object3D;
  receptionFinial?: THREE.Object3D;
  receptionistRig?: ReceptionistCharacterRig;
  gardenBlooms: THREE.Object3D[];
  palmTops: THREE.Object3D[];
  waterRings: THREE.Object3D[];
  campfireGlow?: THREE.Object3D;
}

function makeMat(
  color: number,
  roughness = 0.78,
  metalness = 0.02,
  extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}
): THREE.MeshPhysicalMaterial {
  const isWoolFeltLike = roughness >= 0.65 && metalness < 0.06 && !extra.transparent;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    sheen: isWoolFeltLike ? 0.75 : 0,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xfff7ec),
    ...extra,
  });
}

function addContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.Texture,
  width: number,
  depth: number,
  opacity = 0.38
): void {
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity,
  });
  const shadow = new THREE.Mesh(geo, mat);
  shadow.position.y = 0.025;
  parent.add(shadow);
}

function tagInteractive(
  root: THREE.Object3D,
  key: 'landmarkId' | 'animalId',
  value: string
): void {
  root.traverse((child) => {
    child.userData[key] = value;
  });
}

function setShadowFlags(root: THREE.Object3D, cast: boolean, receive = true): void {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

// ============================================================================
// 1. HOUSE OF COFFEE (Sage Café Cottage, Striped Awning, Coffee Cup Crest)
// ============================================================================
export function createHouseOfCoffee(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 7.0, 6.2);

  const creamMat = makeMat(0xfff7e6, 0.85, 0.02);
  const sageRoofMat = makeMat(0x4b9358, 0.48, 0.08);
  const darkSageMat = makeMat(0x2d5e37, 0.65, 0.05);
  const coffeeMat = makeMat(0x7c4a2a, 0.3, 0.14);
  const stoneMat = makeMat(0xe6d4b3, 0.9, 0.01);
  const hydrangeaMat = makeMat(0x5293e0, 0.72, 0.02);
  const roseMat = makeMat(0xe5685d, 0.72, 0.02);

  // Patio deck
  const patio = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 4.4), stoneMat);
  patio.position.set(0, 0.11, 0.2);
  g.add(patio);

  // Main cottage walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.2, 2.8), creamMat);
  body.position.set(0, 1.32, -0.4);
  g.add(body);

  // Pitched sage roof (extruded prism with bevel)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.3, 0);
  roofShape.lineTo(0, 1.45);
  roofShape.lineTo(2.3, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 3.1,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -1.55);
  const roof = new THREE.Mesh(roofGeo, sageRoofMat);
  roof.position.set(0, 2.38, -0.4);
  g.add(roof);

  // Striped café awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.1), makeMat(0xfff5dc, 0.7, 0.02));
  awning.position.set(0, 1.78, 1.4);
  awning.rotation.x = 0.28;
  g.add(awning);

  for (let i = -1.3; i <= 1.31; i += 0.65) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 1.12), darkSageMat);
    stripe.position.set(i, 1.79, 1.4);
    stripe.rotation.x = 0.28;
    g.add(stripe);
  }

  // Door & arched windows
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.35, 0.12), coffeeMat);
  door.position.set(0, 0.89, 1.02);
  g.add(door);

  const winGeo = new THREE.BoxGeometry(0.75, 0.72, 0.12);
  const winMat = makeMat(0x74bfe8, 0.16, 0.25);
  const winL = new THREE.Mesh(winGeo, winMat);
  winL.position.set(-1.18, 1.35, 1.02);
  const winR = new THREE.Mesh(winGeo, winMat);
  winR.position.set(1.18, 1.35, 1.02);
  g.add(winL, winR);

  // Chimney + roof coffee cup sign (LatheGeometry) + animated steam puffs
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.1, 10), makeMat(0xc48c64, 0.85));
  chimney.position.set(-1.35, 3.35, -0.9);
  g.add(chimney);

  const cupPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.45, 0.52),
    new THREE.Vector2(0.42, 0.55),
    new THREE.Vector2(0, 0.55),
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 16), coffeeMat);
  cup.position.set(0, 3.85, -0.2);
  g.add(cup);

  const steamMat = makeMat(0xffffff, 0.55, 0.0, { transparent: true, opacity: 0.75 });
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16 - s * 0.02, 8, 8), steamMat);
    puff.position.set((s - 1) * 0.12, 4.65 + s * 0.35, -0.2);
    puff.userData.baseY = 4.65;
    puff.userData.phase = s * 1.9;
    g.add(puff);
    motionRig?.coffeeSteam.push(puff);
  }

  // Two outdoor patio café tables + potted flowers
  [-1.4, 1.4].forEach((tx, idx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.58, 8), darkSageMat);
    leg.position.set(tx, 0.5, 1.75);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 14), creamMat);
    top.position.set(tx, 0.8, 1.75);
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      idx === 0 ? hydrangeaMat : roseMat
    );
    bush.position.set(tx < 0 ? -2.2 : 2.2, 0.55, 0.6);
    g.add(leg, top, bush);
  });

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'house-of-coffee');
  return g;
}

// ============================================================================
// 2. SCHOOL OF JOY (Strawberry-Pink & Cream Storybook Castle Schoolhouse)
// ============================================================================
export function createSchoolOfJoy(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 8.2, 6.8);

  const wallMat = makeMat(0xfff7e8, 0.82, 0.02);
  const pinkRoofMat = makeMat(0xe86878, 0.42, 0.12);
  const coralTrimMat = makeMat(0xd65347, 0.52, 0.08);
  const goldMat = makeMat(0xe8af30, 0.25, 0.65);
  const stoneMat = makeMat(0xebd8b5, 0.9, 0.02);

  // Courtyard terrace
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 4.0, 0.26, 24), stoneMat);
  terrace.position.y = 0.13;
  g.add(terrace);

  // Main keep
  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 2.6), wallMat);
  mainHall.position.set(0, 1.56, -0.2);
  g.add(mainHall);

  // Center tall spire turret
  const centerTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.95, 3.6, 16), wallMat);
  centerTurret.position.set(0, 2.06, -0.3);
  const centerCone = new THREE.Mesh(new THREE.ConeGeometry(1.12, 1.65, 16), pinkRoofMat);
  centerCone.position.set(0, 4.65, -0.3);
  const spireOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
  spireOrb.position.set(0, 5.7, -0.3);
  g.add(centerTurret, centerCone, spireOrb);
  motionRig?.schoolFlags.push(spireOrb);

  // Twin side turrets with waving flags
  [-1.95, 1.95].forEach((tx) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 2.9, 14), wallMat);
    turret.position.set(tx, 1.7, 0.1);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.35, 14), pinkRoofMat);
    cone.position.set(tx, 3.65, 0.1);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6), goldMat);
    flagPole.position.set(tx, 4.55, 0.1);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.06), makeMat(0x56a850, 0.6));
    flag.position.set(tx + 0.22, 4.74, 0.1);
    g.add(turret, cone, flagPole, flag);
    motionRig?.schoolFlags.push(flag);
  });

  // Arched front door & golden crest medallion
  const archDoor = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.6, 6, 10), coralTrimMat);
  archDoor.position.set(0, 0.85, 1.12);
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16), goldMat);
  crest.rotation.x = Math.PI / 2;
  crest.position.set(0, 2.45, 1.14);
  g.add(archDoor, crest);

  // Courtyard Montessori colorful blocks
  const blockColors = [0xebb038, 0x4f93e0, 0x5ab058];
  blockColors.forEach((col, i) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), makeMat(col, 0.52));
    block.position.set(-1.1 + i * 0.58, 0.49, 2.05);
    block.rotation.y = i * 0.35;
    g.add(block);
  });

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'school-of-joy');
  return g;
}

// ============================================================================
// 3. POST OFFICE (Periwinkle Blue Tiled Roof + Envelope Crest + Coral Postbox)
// ============================================================================
export function createPostOffice(shadowTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 6.6, 5.8);

  const creamMat = makeMat(0xfff7e6, 0.85);
  const blueRoofMat = makeMat(0x4b87d1, 0.4, 0.15);
  const coralMat = makeMat(0xe05548, 0.4, 0.18);
  const stoneMat = makeMat(0xe6d4b3, 0.9);
  const goldMat = makeMat(0xefb435, 0.3, 0.45);

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 4.0), stoneMat);
  base.position.set(0, 0.11, 0.15);
  g.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.1, 2.7), creamMat);
  body.position.set(0, 1.25, -0.2);
  g.add(body);

  // Hip/beveled periwinkle roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.5, 4), blueRoofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 3.02, -0.2);
  g.add(roof);

  // Envelope emblem plaque on roof front
  const envBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.14), creamMat);
  envBack.position.set(0, 2.45, 1.2);
  const envFlap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 3), coralMat);
  envFlap.rotation.z = Math.PI;
  envFlap.scale.z = 0.25;
  envFlap.position.set(0, 2.6, 1.28);
  g.add(envBack, envFlap);

  // Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.32, 0.12), makeMat(0x3a6aa8, 0.55));
  door.position.set(0, 0.88, 1.17);
  g.add(door);

  // Cute coral red postbox out front
  const postPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.5, 10), stoneMat);
  postPedestal.position.set(1.55, 0.47, 1.45);
  const postBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.35, 6, 12), coralMat);
  postBody.position.set(1.55, 0.96, 1.45);
  g.add(postPedestal, postBody);

  // Sunlit golden planter
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.4, 10), makeMat(0xb97648, 0.82));
  pot.position.set(-1.55, 0.42, 1.45);
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), goldMat);
  bloom.position.set(-1.55, 0.72, 1.45);
  g.add(pot, bloom);

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'post-office');
  return g;
}

// ============================================================================
// 4. GARDEN OF FEEDBACK (Fenced Farm Plot with Vivid 3D Carrots, Roses, Tomatoes, Hydrangeas)
// ============================================================================
export function createGardenOfFeedback(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 7.6, 6.4);

  const lawnMat = makeMat(0xa8de8c, 0.88);
  const soilMat = makeMat(0x91613b, 0.92, 0.01);
  const woodFenceMat = makeMat(0xfff9ea, 0.75);

  const patch = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 5.0), lawnMat);
  patch.position.y = 0.08;
  g.add(patch);

  // Picket fence corners & rails
  const postGeo = new THREE.BoxGeometry(0.16, 0.62, 0.16);
  const postCoords: [number, number][] = [
    [-2.95, -2.35],
    [0, -2.35],
    [2.95, -2.35],
    [-2.95, 2.35],
    [2.95, 2.35],
    [-2.95, 0],
    [2.95, 0],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, woodFenceMat);
    post.position.set(px, 0.4, pz);
    g.add(post);
  });

  const backRail = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 0.08), woodFenceMat);
  backRail.position.set(0, 0.52, -2.35);
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 4.7), woodFenceMat);
  leftRail.position.set(-2.95, 0.52, 0);
  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 4.7), woodFenceMat);
  rightRail.position.set(2.95, 0.52, 0);
  g.add(backRail, leftRail, rightRail);

  // 4 Soil beds with distinct vivid crops
  const bedPositions: [number, number][] = [
    [-1.4, -1.0],
    [1.4, -1.0],
    [-1.4, 1.05],
    [1.4, 1.05],
  ];
  const bedGeo = new THREE.BoxGeometry(2.15, 0.24, 1.45);
  bedPositions.forEach(([bx, bz]) => {
    const bed = new THREE.Mesh(bedGeo, soilMat);
    bed.position.set(bx, 0.22, bz);
    g.add(bed);
  });

  const leafMat = makeMat(0x4a9e44, 0.7);
  // Bed 1: Bright orange carrots
  [-1.9, -1.4, -0.9].forEach((cx) => {
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 8), makeMat(0xf06d24, 0.6));
    root.rotation.x = Math.PI;
    root.position.set(cx, 0.36, -1.0);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 6), leafMat);
    top.position.set(cx, 0.6, -1.0);
    g.add(root, top);
    motionRig?.gardenBlooms.push(top);
  });

  // Bed 2: Vivid Blue Hydrangeas & Coral Roses
  const hydColors = [0x4c92e8, 0x6caef2, 0xe86868];
  [0.85, 1.4, 1.95].forEach((fx, i) => {
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 10, 8),
      makeMat(hydColors[i], 0.68)
    );
    bush.position.set(fx, 0.54, -1.0);
    g.add(bush);
    motionRig?.gardenBlooms.push(bush);
  });

  // Bed 3: Crisp Lettuce & Bright Cherry Tomatoes
  [-1.9, -1.4, -0.9].forEach((lx, i) => {
    const crop = new THREE.Mesh(
      new THREE.SphereGeometry(i === 1 ? 0.24 : 0.29, 10, 8),
      makeMat(i === 1 ? 0xe53d30 : 0x5eb854, i === 1 ? 0.35 : 0.72)
    );
    crop.position.set(lx, 0.5, 1.05);
    g.add(crop);
    motionRig?.gardenBlooms.push(crop);
  });

  // Bed 4: Coral Pink & Gold Tulips
  [0.88, 1.4, 1.92].forEach((tx, i) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 6), leafMat);
    stem.position.set(tx, 0.48, 1.05);
    const cup = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.28, 8),
      makeMat(i === 1 ? 0xf2bf38 : 0xea6f7c, 0.55)
    );
    cup.rotation.x = Math.PI;
    cup.position.set(tx, 0.74, 1.05);
    g.add(stem, cup);
    motionRig?.gardenBlooms.push(cup);
  });

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'garden-of-feedback');
  return g;
}

// ============================================================================
// 5. RECEPTIONIST (Golden-Amber Welcome Gazebo + Animated Stone Fountain)
// ============================================================================
export function createReceptionistPavilion(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 7.0, 6.2);

  const creamMat = makeMat(0xfff7e6, 0.84);
  const butterMat = makeMat(0xe8af42, 0.45, 0.14);
  const heartMat = makeMat(0xd94b3b, 0.32, 0.22);
  const stoneMat = makeMat(0xe6d4b3, 0.88);
  const waterMat = makeMat(0x3cb8e8, 0.15, 0.22);

  // Welcome stone plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.24, 20), stoneMat);
  plinth.position.set(0, 0.12, 0);
  g.add(plinth);

  // Gazebo columns (generous airy framing so the waving receptionist's full hair bun & clip shine clearly)
  [
    [-1.4, -1.1],
    [1.4, -1.1],
    [-1.4, 1.1],
    [1.4, 1.1],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.55, 10), creamMat);
    col.position.set(cx, 1.52, cz);
    g.add(col);
  });

  // Warm scalloped valence trim band around gazebo eaves
  const trimBandMat = makeMat(0xc66b5b, 0.78);
  const eavesTrim = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.075, 8, 8), trimBandMat);
  eavesTrim.rotation.x = Math.PI / 2;
  eavesTrim.rotation.z = Math.PI / 8;
  eavesTrim.position.set(0, 2.74, 0);
  g.add(eavesTrim);

  // Gazebo counter desk + warm wood tabletop
  const deskWoodMat = makeMat(0x9b6a43, 0.52, 0.04);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.78, 0.82), creamMat);
  desk.position.set(0, 0.63, 0.22);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 0.96), deskWoodMat);
  deskTop.position.set(0, 1.05, 0.22);
  g.add(desk, deskTop);

  // Tiny brass welcome bell on counter
  const brassMat = makeMat(0xf0b83d, 0.24, 0.76);
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0.76, 1.1, 0.36);
  const bellBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.05, 14),
    makeMat(0x523925, 0.65)
  );
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    brassMat
  );
  bellDome.position.y = 0.025;
  const bellKnob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), brassMat);
  bellKnob.position.y = 0.175;
  bellGroup.add(bellBase, bellDome, bellKnob);
  g.add(bellGroup);

  // Small open welcome guestbook / registration ledger
  const bookGroup = new THREE.Group();
  bookGroup.position.set(-0.55, 1.11, 0.28);
  bookGroup.rotation.y = 0.14;
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.38), makeMat(0x6e472b, 0.72));
  const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.035, 0.33), makeMat(0xfffdf8, 0.92));
  pageL.position.set(-0.13, 0.02, 0);
  pageL.rotation.z = 0.06;
  const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.035, 0.33), makeMat(0xfffdf8, 0.92));
  pageR.position.set(0.13, 0.02, 0);
  pageR.rotation.z = -0.06;
  bookGroup.add(cover, pageL, pageR);
  g.add(bookGroup);

  // Mini terracotta welcome flower pot on corner of desk
  const potMat = makeMat(0xc66b5b, 0.74);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.16, 10), potMat);
  pot.position.set(-0.96, 1.18, 0.42);
  const plantMat = makeMat(0x5ea352, 0.72);
  const tuft1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), plantMat);
  tuft1.position.set(-0.96, 1.31, 0.42);
  const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), makeMat(0xffe17d, 0.55));
  blossom.position.set(-0.91, 1.39, 0.46);
  g.add(pot, tuft1, blossom);

  // ========================================================================
  // Animated 3D Receptionist Character (standing warmly behind desk, facing +Z)
  // ========================================================================
  const recRoot = new THREE.Group();
  recRoot.position.set(0, 0.24, -0.44);

  const skinMat = makeMat(0xffdfc4, 0.72);
  const hairMat = makeMat(0x4a2f22, 0.86);
  const dressMat = makeMat(0x5b8759, 0.86);
  const apronMat = makeMat(0xfffaf0, 0.92);
  const scarfMat = makeMat(0xd46a5a, 0.78);
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x261a14,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  const blushMat = makeMat(0xf4978e, 0.8);

  // Skirt / lower body (grounded on plinth y=0.24)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.62, 16), dressMat);
  skirt.position.set(0, 0.31, 0);
  // Cream linen apron front panel
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.1), apronMat);
  apron.position.set(0, 0.36, 0.28);

  // Upper torso / cozy cardigan
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.56, 16), dressMat);
  torso.position.set(0, 0.86, 0);
  const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.1), apronMat);
  apronBib.position.set(0, 0.85, 0.25);

  // Terracotta neckerchief bow
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.065, 10, 18), scarfMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 1.13, 0.02);
  const bowLeft = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), scarfMat);
  bowLeft.scale.set(1.2, 0.7, 0.6);
  bowLeft.position.set(-0.08, 1.09, 0.24);
  const bowRight = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), scarfMat);
  bowRight.scale.set(1.2, 0.7, 0.6);
  bowRight.position.set(0.08, 1.09, 0.24);

  // Cute head group (nods gently)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.44, 0.02);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 18), skinMat);
  // Warm bob hair cap + top bun
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.345, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.66),
    hairMat
  );
  hairBack.rotation.x = -0.35;
  hairBack.position.set(0, 0.04, -0.04);
  const hairBang = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), hairMat);
  hairBang.scale.set(1.15, 0.48, 0.7);
  hairBang.position.set(0, 0.22, 0.16);
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), hairMat);
  hairBun.position.set(0, 0.36, -0.14);
  // Cute flower hair clip
  const clipFlower = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    makeMat(0xf7c948, 0.45)
  );
  clipFlower.position.set(0.17, 0.3, -0.02);
  const clipDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), makeMat(0xfff7e6, 0.5));
  clipDot.position.set(0.2, 0.32, 0.02);

  // Expressive eyes, rosy blush cheeks, and warm smile
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeMat);
  eyeL.position.set(-0.11, 0.02, 0.29);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeMat);
  eyeR.position.set(0.11, 0.02, 0.29);
  const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), blushMat);
  blushL.scale.set(1.1, 0.55, 0.35);
  blushL.position.set(-0.18, -0.05, 0.27);
  const blushR = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), blushMat);
  blushR.scale.set(1.1, 0.55, 0.35);
  blushR.position.set(0.18, -0.05, 0.27);
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.015, 8, 12, Math.PI),
    makeMat(0x8c3c2e, 0.6)
  );
  smile.rotation.x = Math.PI;
  smile.position.set(0, -0.06, 0.295);

  headGroup.add(head, hairBack, hairBang, hairBun, clipFlower, clipDot, eyeL, eyeR, blushL, blushR, smile);

  // Left arm resting gently forward toward guestbook
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 1.02, 0.05);
  leftArmPivot.rotation.set(-0.5, 0, -0.22);
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.36, 12), dressMat);
  leftSleeve.position.y = -0.16;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), skinMat);
  leftHand.position.y = -0.35;
  leftArmPivot.add(leftSleeve, leftHand);

  // Right arm raised cheerfully to wave at parents!
  const waveArmPivot = new THREE.Group();
  waveArmPivot.position.set(0.35, 1.05, 0.08);
  waveArmPivot.rotation.set(-0.25, 0, 2.35);
  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.4, 12), dressMat);
  rightSleeve.position.y = -0.18;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), skinMat);
  rightHand.position.y = -0.4;
  waveArmPivot.add(rightSleeve, rightHand);

  recRoot.add(skirt, apron, torso, apronBib, collarRing, bowLeft, bowRight, headGroup, leftArmPivot, waveArmPivot);
  g.add(recRoot);

  if (motionRig) {
    motionRig.receptionistRig = {
      root: recRoot,
      head: headGroup,
      waveArm: waveArmPivot,
      bell: bellGroup,
    };
  }

  // Scalloped golden-amber roof dome + spinning finial
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.32, 8), butterMat);
  roof.position.set(0, 3.38, 0);
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), heartMat);
  finial.position.set(0, 4.22, 0);
  g.add(roof, finial);
  if (motionRig) motionRig.receptionFinial = finial;

  // Adjacent animated plaza fountain
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.32, 18), stoneMat);
  basin.position.set(0, 0.16, -3.2);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 18), waterMat);
  pool.position.set(0, 0.18, -3.2);
  const spoutCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.85, 12), stoneMat);
  spoutCol.position.set(0, 0.62, -3.2);
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.22, 14), stoneMat);
  topBowl.position.set(0, 1.05, -3.2);

  // Animated fountain water jet dome
  const jet = new THREE.Group();
  jet.position.set(0, 1.25, -3.2);
  const plumeMat = makeMat(0x9be6ff, 0.2, 0.1, { transparent: true, opacity: 0.85 });
  const centerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 10), plumeMat);
  centerPlume.position.y = 0.2;
  const sprayRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16), plumeMat);
  sprayRing.rotation.x = Math.PI / 2;
  sprayRing.position.y = -0.05;
  jet.add(centerPlume, sprayRing);
  if (motionRig) motionRig.fountainJet = jet;

  g.add(basin, pool, spoutCol, topBowl, jet);

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'receptionist');
  return g;
}

// ============================================================================
// 6. PLAYGROUND (Pastel Slide, Swings, Seesaw, Sandbox & Bunting Flags)
// ============================================================================
export function createPlayground(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 7.6, 6.2, 0.3);

  const grassPadMat = makeMat(0x9bd186, 0.92);
  const sandMat = makeMat(0xf4deb0, 0.95);
  const woodMat = makeMat(0xd9b382, 0.8);
  const woodDarkMat = makeMat(0xb68652, 0.84);
  const coralMat = makeMat(0xe67a63, 0.56);
  const mintMat = makeMat(0x6db99c, 0.58);
  const yellowMat = makeMat(0xf3c85b, 0.56);
  const blueMat = makeMat(0x6ba7dc, 0.56);
  const creamMat = makeMat(0xfff7e6, 0.82);

  // Soft rounded turf clearing
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.14, 24), grassPadMat);
  pad.scale.set(1.12, 1, 0.92);
  pad.position.y = 0.07;
  g.add(pad);

  // --- Wooden Slide Tower (left-back) ---
  const slideGroup = new THREE.Group();
  slideGroup.position.set(-1.55, 0.14, -0.55);
  const towerLegs: [number, number][] = [
    [-0.48, -0.45],
    [0.48, -0.45],
    [-0.48, 0.45],
    [0.48, 0.45],
  ];
  towerLegs.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.14), woodDarkMat);
    leg.position.set(lx, 0.775, lz);
    slideGroup.add(leg);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.12), woodMat);
  deck.position.y = 1.48;
  slideGroup.add(deck);
  // Roof canopy
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.55, 4), coralMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.42;
  slideGroup.add(roof);
  towerLegs.forEach(([lx, lz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.1), woodMat);
    post.position.set(lx, 1.88, lz);
    slideGroup.add(post);
  });
  // Slide chute descending forward
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 1.9), yellowMat);
  chute.position.set(0, 0.82, 1.12);
  chute.rotation.x = 0.68;
  slideGroup.add(chute);
  const railGeo = new THREE.BoxGeometry(0.08, 0.2, 1.92);
  const railL = new THREE.Mesh(railGeo, coralMat);
  railL.position.set(-0.37, 0.9, 1.12);
  railL.rotation.x = 0.68;
  const railR = railL.clone();
  railR.position.x = 0.37;
  slideGroup.add(railL, railR);
  // Cute back ladder
  const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.55, 0.08), woodDarkMat);
  ladder.position.set(0, 0.74, -0.78);
  ladder.rotation.x = -0.35;
  slideGroup.add(ladder);
  g.add(slideGroup);

  // --- Pastel Mint Swing Frame (right-back) ---
  const swingGroup = new THREE.Group();
  swingGroup.position.set(1.4, 0.14, -0.75);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.35, 10), woodDarkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 1.9;
  swingGroup.add(bar);
  [-1.02, 1.02].forEach((sx) => {
    [-0.5, 0.5].forEach((sz) => {
      const aLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.08, 8), mintMat);
      aLeg.position.set(sx, 0.96, sz * 0.55);
      aLeg.rotation.x = sz > 0 ? -0.26 : 0.26;
      swingGroup.add(aLeg);
    });
  });
  [-0.45, 0.45].forEach((seatX, idx) => {
    const chainGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.18, 6);
    const cL = new THREE.Mesh(chainGeo, creamMat);
    cL.position.set(seatX - 0.18, 1.3, 0);
    const cR = cL.clone();
    cR.position.x = seatX + 0.18;
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.07, 0.26),
      idx === 0 ? coralMat : blueMat
    );
    seat.position.set(seatX, 0.7, 0);
    swingGroup.add(cL, cR, seat);
  });
  g.add(swingGroup);

  // --- Sandbox (front-left) ---
  const boxGroup = new THREE.Group();
  boxGroup.position.set(-0.2, 0.14, 1.45);
  const sandFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 1.35), woodMat);
  sandFrame.position.y = 0.11;
  const sandFill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 1.1), sandMat);
  sandFill.position.y = 0.14;
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 10), coralMat);
  bucket.position.set(-0.32, 0.32, -0.05);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), blueMat);
  ball.position.set(0.34, 0.34, 0.14);
  boxGroup.add(sandFrame, sandFill, bucket, ball);
  g.add(boxGroup);

  // --- Seesaw (front-right) ---
  const seesawGroup = new THREE.Group();
  seesawGroup.position.set(1.85, 0.14, 1.05);
  seesawGroup.rotation.y = -0.32;
  const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 4), woodDarkMat);
  fulcrum.rotation.y = Math.PI / 4;
  fulcrum.position.y = 0.21;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.24), coralMat);
  plank.position.y = 0.42;
  plank.rotation.z = 0.16;
  const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.18), yellowMat);
  handleL.position.set(-0.62, 0.44, 0);
  const handleR = handleL.clone();
  handleR.position.set(0.62, 0.64, 0);
  seesawGroup.add(fulcrum, plank, handleL, handleR);
  g.add(seesawGroup);

  // --- Festive Pastel Bunting Banner ---
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 2.35, 8);
  const poleL = new THREE.Mesh(poleGeo, woodDarkMat);
  poleL.position.set(-2.55, 1.24, 0.55);
  const poleR = poleL.clone();
  poleR.position.set(2.55, 1.24, 0.45);
  g.add(poleL, poleR);

  const flagColors = [0xe67a63, 0xf3c85b, 0x6db99c, 0x6ba7dc, 0xe89eb0];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const fx = THREE.MathUtils.lerp(-2.2, 2.2, t);
    const fy = 2.25 - Math.sin(t * Math.PI) * 0.28;
    const fz = THREE.MathUtils.lerp(0.55, 0.45, t);
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.28, 3),
      makeMat(flagColors[i % flagColors.length], 0.65)
    );
    flag.rotation.x = Math.PI;
    flag.position.set(fx, fy, fz);
    g.add(flag);
    motionRig?.schoolFlags.push(flag);
  }

  // Tiny wooden shop-sign crate
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.4), woodDarkMat);
  crate.position.set(-2.0, 0.3, 1.35);
  const crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.44), creamMat);
  crateTop.position.set(-2.0, 0.48, 1.35);
  g.add(crate, crateTop);

  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'playground');
  return g;
}

// ============================================================================
// 7. SHOP HOUSE — Tiệm Học Liệu (Striped Awning, Display Windows & Planters)
// ============================================================================
export function createShopHouse(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 6.2, 5.4, 0.36);

  const wallMat = makeMat(0xfff4e1, 0.86);
  const trimWoodMat = makeMat(0x8e603b, 0.78);
  const roofMat = makeMat(0xb8583e, 0.62);
  const awningStripeA = makeMat(0xc86446, 0.66);
  const awningStripeB = makeMat(0xfff5e4, 0.78);
  const doorTealMat = makeMat(0x4b8786, 0.6);
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffc668,
    emissiveIntensity: 0.48,
    roughness: 0.35,
  });
  const baseMat = makeMat(0xd9ccb8, 0.9);
  const potMat = makeMat(0xc2714f, 0.76);
  const leafMat = makeMat(0x5f9952, 0.78);
  const flowerLavMat = makeMat(0x9d7ec4, 0.65);
  const flowerCreamMat = makeMat(0xfff8dc, 0.72);
  const bookColors = [0xd45d4e, 0x4b82b8, 0x6ba662, 0xe8b44c, 0x9b6fa8];

  // Cobblestone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 4.0), baseMat);
  plinth.position.y = 0.12;
  g.add(plinth);

  // Main plaster & timber body
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.55, 3.2), wallMat);
  body.position.y = 1.5;
  g.add(body);

  // Corner timber beams
  [
    [-2.18, -1.58],
    [2.18, -1.58],
    [-2.18, 1.58],
    [2.18, 1.58],
  ].forEach(([cx, cz]) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), trimWoodMat);
    beam.position.set(cx, 1.5, cz);
    g.add(beam);
  });

  // Gabled pitched terracotta roof
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 2.55), roofMat);
  roofL.position.set(0, 3.25, -0.92);
  roofL.rotation.x = -0.58;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 2.55), roofMat);
  roofR.position.set(0, 3.25, 0.92);
  roofR.rotation.x = 0.58;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 0.28), trimWoodMat);
  ridge.position.set(0, 3.92, 0);
  g.add(roofL, roofR, ridge);

  // Gable end triangles (approximated with rotated square prisms)
  const gableGeo = new THREE.CylinderGeometry(1.6, 1.6, 4.32, 3);
  const gable = new THREE.Mesh(gableGeo, wallMat);
  gable.rotation.z = Math.PI / 2;
  gable.rotation.x = Math.PI / 2;
  gable.scale.set(1.12, 0.72, 1);
  gable.position.set(0, 2.86, 0);
  g.add(gable);

  // Striped cream-and-terracotta storefront awning (front z+)
  const stripeCount = 9;
  const awningW = 4.42;
  const sw = awningW / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(sw, 0.1, 1.25),
      i % 2 === 0 ? awningStripeA : awningStripeB
    );
    stripe.position.set(-awningW / 2 + sw * (i + 0.5), 2.38, 2.02);
    stripe.rotation.x = 0.42;
    g.add(stripe);
  }
  // Tiny scalloped awning trim lip
  const awningLip = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.12, 0.08), awningStripeA);
  awningLip.position.set(0, 2.08, 2.58);
  g.add(awningLip);

  // Teal arched front door
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.62, 0.12), trimWoodMat);
  doorFrame.position.set(0, 1.04, 1.61);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.5, 0.1), doorTealMat);
  door.position.set(0, 1.0, 1.64);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), makeMat(0xe5bd66, 0.35));
  knob.position.set(0.24, 0.96, 1.72);
  g.add(doorFrame, door, knob);

  // Two glowing bookshop display windows with tiny stacked books
  [-1.32, 1.32].forEach((wx, wIdx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.24, 0.12), trimWoodMat);
    frame.position.set(wx, 1.26, 1.61);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.06, 0.09), windowGlowMat);
    pane.position.set(wx, 1.26, 1.64);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.34), trimWoodMat);
    sill.position.set(wx, 0.64, 1.72);
    g.add(frame, pane, sill);

    // Colorful miniature book spines inside display window
    for (let b = 0; b < 4; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.32 + (b % 2) * 0.08, 0.14),
        makeMat(bookColors[(b + wIdx * 2) % bookColors.length], 0.55)
      );
      book.position.set(wx - 0.3 + b * 0.2, 0.88, 1.7);
      book.rotation.z = b === 3 ? -0.18 : 0;
      g.add(book);
    }
  });

  // Side hanging wooden signboard
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), trimWoodMat);
  bracket.position.set(2.42, 2.35, 1.3);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.08), awningStripeA);
  signBoard.position.set(2.45, 2.08, 1.3);
  g.add(bracket, signBoard);

  // Warm doorstep flowerpots (lavender & daisies)
  [
    [-1.95, 1.98, true],
    [-1.45, 2.08, false],
    [1.45, 2.08, true],
    [1.95, 1.98, false],
  ].forEach(([px, pz, isLav]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.28, 10), potMat);
    pot.position.set(px as number, 0.28, pz as number);
    const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), leafMat);
    foliage.position.set(px as number, 0.5, pz as number);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 7, 5),
      isLav ? flowerLavMat : flowerCreamMat
    );
    bloom.position.set(px as number, 0.68, pz as number);
    g.add(pot, foliage, bloom);
    motionRig?.gardenBlooms.push(bloom);
  });

  // Gentle hanging lantern puff
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    windowGlowMat
  );
  lantern.position.set(0.68, 1.92, 1.96);
  g.add(lantern);

  g.rotation.y = -0.45;
  setShadowFlags(g, true);
  tagInteractive(g, 'landmarkId', 'shop-house');
  return g;
}

// ============================================================================
// DECORATIVE MINIATURE VILLAGE COTTAGES, BRIDGES, FENCES, LAGOON & PALMS
// ============================================================================
export function createMiniVillageCottage(
  wallColor: number,
  roofColor: number,
  shadowTex: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 2.3, 2.1, 0.28);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.3), makeMat(wallColor, 0.85));
  wall.position.y = 0.525;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.9, 4), makeMat(roofColor, 0.55));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.48;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.08), makeMat(0x9a6d4b, 0.72));
  door.position.set(0, 0.28, 0.67);
  g.add(wall, roof, door);

  setShadowFlags(g, false, true);
  return g;
}

export function createArchedBridge(shadowTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 3.8, 2.4, 0.3);

  const woodMat = makeMat(0xedd8b8, 0.78);
  const railMat = makeMat(0xfffdf8, 0.72);
  const trimMat = makeMat(0xc98b5b, 0.72);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 1.85), woodMat);
  deck.position.y = 0.32;
  const railL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 0.14), railMat);
  railL.position.set(0, 0.62, -0.85);
  const railR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 0.14), railMat);
  railR.position.set(0, 0.62, 0.85);
  const rampL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 1.85), trimMat);
  rampL.position.set(-1.9, 0.16, 0);
  rampL.rotation.z = 0.28;
  const rampR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 1.85), trimMat);
  rampR.position.set(1.9, 0.16, 0);
  rampR.rotation.z = -0.28;
  g.add(deck, railL, railR, rampL, rampR);

  setShadowFlags(g, true, true);
  return g;
}

export function createPicketFenceSegment(length = 4.2): THREE.Group {
  const g = new THREE.Group();
  const mat = makeMat(0xfffdf8, 0.78);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.09, 0.08), mat);
  rail.position.y = 0.44;
  g.add(rail);
  const count = Math.max(3, Math.floor(length / 0.55));
  for (let i = 0; i < count; i++) {
    const px = -length / 2 + 0.25 + (i * (length - 0.5)) / (count - 1);
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.1), mat);
    picket.position.set(px, 0.31, 0);
    g.add(picket);
  }
  return g;
}

export function createPalmTree(motionRig?: SceneMotionRig): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = makeMat(0xa86f42, 0.88);
  const frondMat = makeMat(0x52a64c, 0.65);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.3, 8), trunkMat);
  trunk.position.y = 1.15;
  trunk.rotation.z = 0.08;
  g.add(trunk);

  const canopy = new THREE.Group();
  canopy.position.set(0.08, 2.25, 0);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 5), frondMat);
    frond.position.set(Math.cos(angle) * 0.55, 0, Math.sin(angle) * 0.55);
    frond.rotation.z = -Math.PI / 2.6;
    frond.rotation.y = -angle;
    canopy.add(frond);
  }
  g.add(canopy);
  motionRig?.palmTops.push(canopy);
  return g;
}

// ============================================================================
// INSTANCED TOWN TREE GROVES (48 trees with ±15% scale & crisp vibrant foliage)
// ============================================================================
export function createInstancedTownTrees(
  coords: [number, number][]
): { trunks: THREE.InstancedMesh; canopies: THREE.InstancedMesh } {
  const count = coords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.0, 8);
  trunkGeo.translate(0, 0.5, 0);
  const trunkMat = makeMat(0x966238, 0.88);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);

  const canopyGeo = new THREE.SphereGeometry(0.98, 14, 12);
  canopyGeo.translate(0, 1.72, 0);
  const canopyMat = makeMat(0xffffff, 0.72, 0.02);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, count);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0x6bb856, 0x7ec663, 0x52a34b, 0xf6a6ba, 0xfac3d2];

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const [tx, tz] = coords[i];
    const s = 0.86 + rand() * 0.3;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.scale.set(s, s * (0.95 + rand() * 0.18), s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    canopies.setMatrixAt(i, dummy.matrix);

    const tintIdx = rand() > 0.65 ? 3 + Math.floor(rand() * 2) : Math.floor(rand() * 3);
    color.setHex(palette[tintIdx]);
    canopies.setColorAt(i, color);
  }

  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();

  return { trunks, canopies };
}

// ============================================================================
// NEEDLE-FELTED CAMPSITE TENTS, CAMPFIRE & READING BEARS DIORAMA
// ============================================================================
export function createFeltCampsiteDiorama(
  shadowTex: THREE.Texture,
  motionRig?: SceneMotionRig
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 6.2, 5.2, 0.3);

  // Quilt blanket mat under campfire
  const blanketMat = makeMat(0xfbeed7, 0.9, 0.0);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 2.0), blanketMat);
  blanket.position.set(0, 0.04, 0.25);
  g.add(blanket);

  const buildTent = (bodyHex: number, trimHex: number) => {
    const tent = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.95, 0);
    shape.lineTo(0, 1.35);
    shape.lineTo(0.95, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.75,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.875);
    const body = new THREE.Mesh(geo, makeMat(bodyHex, 0.88, 0.01));
    tent.add(body);

    const doorFlap = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.95, 3),
      makeMat(trimHex, 0.86, 0.01)
    );
    doorFlap.position.set(0, 0.48, 0.91);
    doorFlap.rotation.y = Math.PI;
    tent.add(doorFlap);
    return tent;
  };

  const pinkTent = buildTent(0xf5b3c4, 0xfff5ec);
  pinkTent.position.set(-1.55, 0.02, -0.95);
  pinkTent.rotation.y = 0.45;
  g.add(pinkTent);

  const blueTent = buildTent(0x8bc2ec, 0xfff5ec);
  blueTent.position.set(1.65, 0.02, -0.75);
  blueTent.rotation.y = -0.5;
  g.add(blueTent);

  // Pebble ring & glowing felt campfire
  const stoneMat = makeMat(0x9a8f85, 0.9, 0.02);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), stoneMat);
    stone.scale.set(1.1, 0.7, 1.0);
    stone.position.set(Math.cos(a) * 0.42, 0.09, 0.45 + Math.sin(a) * 0.42);
    g.add(stone);
  }

  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.22, 0.45);
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.62, 10),
    makeMat(0xf47a38, 0.65, 0.0, { emissive: 0xd94f1c, emissiveIntensity: 0.45 })
  );
  outerFlame.position.y = 0.24;
  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.42, 8),
    makeMat(0xf8cf48, 0.55, 0.0, { emissive: 0xf4b222, emissiveIntensity: 0.55 })
  );
  innerFlame.position.y = 0.22;
  flameGroup.add(outerFlame, innerFlame);
  g.add(flameGroup);
  if (motionRig) {
    motionRig.campfireGlow = flameGroup;
  }

  // Two cozy scarf-wearing felt bears sitting by the fire
  const buildBear = (furHex: number, scarfHex: number) => {
    const bear = new THREE.Group();
    const furMat = makeMat(furHex, 0.9, 0.0);
    const scarfMat = makeMat(scarfHex, 0.85, 0.0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), furMat);
    body.position.y = 0.26;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), furMat);
    head.position.set(0, 0.6, 0.03);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), furMat);
    earL.position.set(-0.18, 0.78, 0.02);
    const earR = earL.clone();
    earR.position.x = 0.18;
    const scarf = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.12, 12), scarfMat);
    scarf.position.set(0, 0.42, 0.03);
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.05, 0.18),
      makeMat(0xfffdf5, 0.75, 0.0)
    );
    book.position.set(0, 0.34, 0.28);
    book.rotation.x = 0.35;
    bear.add(body, head, earL, earR, scarf, book);
    return bear;
  };

  const bearL = buildBear(0xbe8555, 0x7cb8e8);
  bearL.position.set(-0.85, 0.04, 0.25);
  bearL.rotation.y = 0.65;
  const bearR = buildBear(0xfff8ef, 0xf28ba6);
  bearR.position.set(0.85, 0.04, 0.3);
  bearR.rotation.y = -0.7;
  g.add(bearL, bearR);

  setShadowFlags(g, true, true);
  return g;
}

// ============================================================================
// FLUFFY NEEDLE-FELTED WOOL CLOUDS IN SKY
// ============================================================================
export function createFeltClouds(): THREE.Group {
  const clouds = new THREE.Group();
  const woolMat = makeMat(0xfffef9, 0.92, 0.0);

  const cloudPositions: [number, number, number, number][] = [
    [-20, 17.5, -22, 1.3],
    [14, 18.2, -24, 1.45],
    [-4, 19.5, -26, 1.15],
    [25, 16.5, -14, 1.05],
  ];

  cloudPositions.forEach(([cx, cy, cz, scale]) => {
    const puff = new THREE.Group();
    const offsets: [number, number, number, number][] = [
      [-1.0, 0, 0, 0.95],
      [0, 0.35, 0.1, 1.25],
      [1.05, 0.05, -0.05, 0.98],
      [-0.4, -0.1, 0.45, 0.8],
      [0.5, -0.08, 0.4, 0.82],
    ];
    offsets.forEach(([ox, oy, oz, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), woolMat);
      m.position.set(ox, oy, oz);
      puff.add(m);
    });
    puff.position.set(cx, cy, cz);
    puff.scale.setScalar(scale);
    clouds.add(puff);
  });

  return clouds;
}

// ============================================================================
// KAYLA 3D CHIBI AVATAR (Long Hair, Ocean-Blue Vest, White Shirt, Pearl Earrings)
// ============================================================================
export function createKaylaChibi3D(
  id: string,
  shadowTex: THREE.Texture
): AnimalRig {
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 1.5, 1.35, 0.38);

  const skinMat = makeMat(0xffe1c9, 0.72, 0.02);
  const hairMat = makeMat(0x3a2218, 0.54, 0.06);
  const purpleBlazerMat = makeMat(0x7d4c8c, 0.44, 0.08);
  const purpleBlazerTrimMat = makeMat(0x5b3369, 0.48, 0.06);
  const oceanBlueShirtMat = makeMat(0x6fb1e8, 0.5, 0.04);
  const eyeGlintMat = makeMat(0xffffff, 0.35, 0.02, { emissive: 0x262626 });
  const skirtMat = makeMat(0x332245, 0.65, 0.04);
  const shoeMat = makeMat(0x4b3328, 0.45, 0.1);
  const pearlMat = makeMat(0xfffef8, 0.1, 0.25, { emissive: 0x2a2822 });
  const eyeMat = makeMat(0x2a1812, 0.22, 0.15);
  const blushMat = makeMat(0xf59d96, 0.78, 0.0);
  const smileMat = makeMat(0xc9625d, 0.55, 0.02);

  const legs: THREE.Object3D[] = [];
  const arms: THREE.Object3D[] = [];

  // 1. Grounded legs & cute shoes (pivot at hip y = 0.42)
  const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.34, 10);
  legGeo.translate(0, -0.17, 0);
  const shoeGeo = new THREE.SphereGeometry(0.105, 10, 8);
  shoeGeo.scale(0.9, 0.65, 1.35);

  [-0.11, 0.11].forEach((lx) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.4, 0);
    const legMesh = new THREE.Mesh(legGeo, skinMat);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.34, 0.04);
    legPivot.add(legMesh, shoe);
    legs.push(legPivot);
    g.add(legPivot);
  });

  // 2. Tailored skirt + ocean-blue collared shirt + purple vest/blazer
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 0.28, 14), skirtMat);
  skirt.position.set(0, 0.5, 0);
  g.add(skirt);

  // Crisp ocean-blue collared shirt core
  const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.48, 14), oceanBlueShirtMat);
  shirtTorso.position.set(0, 0.84, 0.03);
  g.add(shirtTorso);

  // Ocean-blue pointed shirt collars at neck
  [-1, 1].forEach((side) => {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.07), oceanBlueShirtMat);
    collar.position.set(side * 0.095, 1.05, 0.21);
    collar.rotation.z = -side * 0.36;
    collar.rotation.y = side * 0.2;
    g.add(collar);
  });

  // Tiny shirt front buttons
  [0.92, 0.8, 0.68].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pearlMat);
    btn.position.set(0, by, 0.255);
    g.add(btn);
  });

  // Purple tailored vest/blazer outer panels (open in front to frame ocean-blue shirt)
  const vestBack = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.25, 0.5, 14, 1, false, Math.PI * 0.38, Math.PI * 1.24), purpleBlazerMat);
  vestBack.position.set(0, 0.84, -0.01);
  g.add(vestBack);

  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.49, 0.14), purpleBlazerMat);
    panel.position.set(side * 0.18, 0.83, 0.14);
    panel.rotation.y = -side * 0.2;

    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.06), purpleBlazerTrimMat);
    lapel.position.set(side * 0.14, 0.94, 0.21);
    lapel.rotation.z = side * 0.22;
    lapel.rotation.y = -side * 0.2;

    g.add(panel, lapel);
  });

  // 3. Purple blazer sleeves with ocean-blue shirt cuffs + chibi hands
  const sleeveGeo = new THREE.CapsuleGeometry(0.072, 0.26, 6, 10);
  sleeveGeo.translate(0, -0.15, 0);
  [-1, 1].forEach((side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.29, 1.01, 0);
    armPivot.rotation.z = side * 0.14;

    const sleeve = new THREE.Mesh(sleeveGeo, purpleBlazerMat);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 10), oceanBlueShirtMat);
    cuff.position.y = -0.31;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), skinMat);
    hand.position.y = -0.37;

    armPivot.add(sleeve, cuff, hand);
    arms.push(armPivot);
    g.add(armPivot);
  });

  // 4. Expressive Chibi Head + Pearl Earrings + Long Dark-Brown Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0.02);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 16), skinMat);
  head.scale.set(1.04, 0.96, 0.98);
  headGroup.add(head);

  // Cute ears + luminous pearl stud earrings
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skinMat);
    ear.position.set(side * 0.41, -0.02, 0.0);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), pearlMat);
    pearl.position.set(side * 0.44, -0.08, 0.06);
    headGroup.add(ear, pearl);
  });

  // Sparkling anime-chibi eyes with specular white catchlights
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), eyeMat);
    eye.scale.set(0.9, 1.15, 0.7);
    eye.position.set(side * 0.15, -0.01, 0.37);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeGlintMat);
    glint.position.set(side * 0.165, 0.015, 0.408);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), blushMat);
    cheek.scale.set(1.25, 0.75, 0.5);
    cheek.position.set(side * 0.24, -0.1, 0.33);

    headGroup.add(eye, glint, cheek);
  });

  // Warm gentle smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.018, 6, 12, Math.PI * 0.85),
    smileMat
  );
  smile.position.set(0, -0.125, 0.375);
  smile.rotation.z = Math.PI * 1.075;
  headGroup.add(smile);

  // Long Flowing Dark-Brown Hair (Cap + Parted Bangs + Side Locks + Full Long Back Curtain)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCrown.position.set(0, 0.04, -0.02);
  hairCrown.rotation.x = -0.25;
  headGroup.add(hairCrown);

  // Soft side-part bangs
  const bangLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), hairMat);
  bangLeft.position.set(-0.22, 0.24, 0.3);
  bangLeft.rotation.set(0.35, 0.15, 0.65);

  const bangRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 6, 10), hairMat);
  bangRight.position.set(0.24, 0.23, 0.28);
  bangRight.rotation.set(0.32, -0.18, -0.72);
  headGroup.add(bangLeft, bangRight);

  // Long front-shoulder hair locks (framing the ocean-blue vest & pearl earrings)
  [-1, 1].forEach((side) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.62, 6, 10), hairMat);
    lock.position.set(side * 0.34, -0.28, 0.11);
    lock.rotation.z = side * 0.08;
    headGroup.add(lock);
  });

  // Full cascading long hair curtain behind shoulders/back
  const backHairCenter = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 8, 14), hairMat);
  backHairCenter.scale.set(1.22, 1.0, 0.55);
  backHairCenter.position.set(0, -0.34, -0.26);
  backHairCenter.rotation.x = 0.12;
  headGroup.add(backHairCenter);

  [-0.22, 0.22].forEach((hx) => {
    const backStrand = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.68, 6, 10), hairMat);
    backStrand.position.set(hx, -0.38, -0.22);
    backStrand.rotation.x = 0.14;
    headGroup.add(backStrand);
  });

  g.add(headGroup);

  setShadowFlags(g, true);
  tagInteractive(g, 'animalId', id);
  return {
    id,
    group: g,
    legs,
    arms,
    head: headGroup,
    hopAmp: 0.025,
    strideSpeed: 3.6,
    baseY: 0,
    clickHop: 0,
  };
}

// ============================================================================
// ANIMATED LITTLE ANIMALS WALKING ACROSS THE TOWN
// ============================================================================
export function createAnimatedAnimal(
  id: string,
  species: 'kayla-chibi' | 'alpaca' | 'bunny-green' | 'bunny-blue' | 'chick' | 'puppy',
  shadowTex: THREE.Texture
): AnimalRig {
  if (species === 'kayla-chibi') {
    return createKaylaChibi3D(id, shadowTex);
  }
  const g = new THREE.Group();
  addContactShadow(g, shadowTex, 1.4, 1.2, 0.34);

  const whiteWoolMat = makeMat(0xfffdf8, 0.86);
  const eyeMat = makeMat(0x3e4c3b, 0.3, 0.1);
  const blushMat = makeMat(0xf5a89f, 0.78);
  const hatMat = makeMat(0xf3d48c, 0.72);
  const legs: THREE.Object3D[] = [];

  if (species === 'alpaca') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.5, 6, 12), whiteWoolMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.78, 0);
    g.add(body);

    const scarf = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.25, 10), makeMat(0x8ec585, 0.75));
    scarf.position.set(0, 1.05, 0.28);
    g.add(scarf);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.38, 0.34);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 10), whiteWoolMat);
    neck.position.y = -0.18;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), whiteWoolMat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), hatMat);
    brim.position.y = 0.26;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.2, 12), hatMat);
    crown.position.y = 0.36;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    eyeL.position.set(-0.12, 0.04, 0.28);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.12;
    headGroup.add(neck, head, brim, crown, eyeL, eyeR);
    g.add(headGroup);

    const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.48, 8);
    legGeo.translate(0, -0.24, 0);
    [
      [-0.2, 0.48, 0.25],
      [0.2, 0.48, 0.25],
      [-0.2, 0.48, -0.25],
      [0.2, 0.48, -0.25],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, whiteWoolMat);
      leg.position.set(lx, ly, lz);
      legs.push(leg);
      g.add(leg);
    });

    setShadowFlags(g, true);
    tagInteractive(g, 'animalId', id);
    return {
      id,
      group: g,
      legs,
      head: headGroup,
      hopAmp: 0.035,
      strideSpeed: 4.2,
      baseY: 0,
      clickHop: 0,
    };
  }

  if (species === 'bunny-green' || species === 'bunny-blue') {
    const apronColor = species === 'bunny-green' ? 0x8cc287 : 0x8fb8e8;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), whiteWoolMat);
    body.scale.set(1, 1.15, 0.95);
    body.position.set(0, 0.56, 0);
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.38, 12),
      makeMat(apronColor, 0.72)
    );
    apron.position.set(0, 0.5, 0.04);
    g.add(body, apron);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.02, 0.06);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), whiteWoolMat);
    const earGeo = new THREE.CapsuleGeometry(0.08, 0.34, 4, 8);
    const earL = new THREE.Mesh(earGeo, whiteWoolMat);
    earL.position.set(-0.13, 0.38, 0);
    earL.rotation.z = 0.15;
    const earR = new THREE.Mesh(earGeo, whiteWoolMat);
    earR.position.set(0.13, 0.38, 0);
    earR.rotation.z = -0.15;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
    eyeL.position.set(-0.11, 0.04, 0.27);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), blushMat);
    cheekL.position.set(-0.18, -0.04, 0.23);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.18;
    headGroup.add(head, earL, earR, eyeL, eyeR, cheekL, cheekR);
    g.add(headGroup);

    const footGeo = new THREE.SphereGeometry(0.11, 8, 6);
    footGeo.scale(0.85, 0.65, 1.35);
    [-0.14, 0.14].forEach((fx) => {
      const foot = new THREE.Mesh(footGeo, whiteWoolMat);
      foot.position.set(fx, 0.12, 0.06);
      legs.push(foot);
      g.add(foot);
    });

    setShadowFlags(g, true);
    tagInteractive(g, 'animalId', id);
    return {
      id,
      group: g,
      legs,
      head: headGroup,
      ears: [earL, earR],
      hopAmp: 0.08,
      strideSpeed: 4.8,
      baseY: 0,
      clickHop: 0,
    };
  }

  if (species === 'chick') {
    const yellowMat = makeMat(0xf9df7b, 0.72);
    const orangeMat = makeMat(0xf08c4b, 0.6);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), yellowMat);
    body.position.set(0, 0.45, 0);
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.8, 0.12);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), yellowMat);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), orangeMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.02, 0.24);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeMat);
    eyeL.position.set(-0.1, 0.05, 0.2);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    headGroup.add(head, beak, eyeL, eyeR);
    g.add(body, headGroup);

    const footGeo = new THREE.BoxGeometry(0.11, 0.18, 0.16);
    [-0.12, 0.12].forEach((fx) => {
      const foot = new THREE.Mesh(footGeo, orangeMat);
      foot.position.set(fx, 0.1, 0.04);
      legs.push(foot);
      g.add(foot);
    });

    setShadowFlags(g, true);
    tagInteractive(g, 'animalId', id);
    return {
      id,
      group: g,
      legs,
      head: headGroup,
      hopAmp: 0.05,
      strideSpeed: 5.4,
      baseY: 0,
      clickHop: 0,
    };
  }

  // Golden Puppy (inspired by Pompompurin in the reference town!)
  const pupMat = makeMat(0xf7dc8f, 0.78);
  const beretMat = makeMat(0x8c5b3c, 0.68);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), pupMat);
  body.scale.set(1.05, 1.0, 1.12);
  body.position.set(0, 0.5, 0);
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.92, 0.14);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), pupMat);
  const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.08, 12), beretMat);
  beret.position.y = 0.29;
  const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.18, 4, 6), pupMat);
  earL.position.set(-0.28, -0.02, 0);
  earL.rotation.z = 0.35;
  const earR = earL.clone();
  earR.position.x = 0.28;
  earR.rotation.z = -0.35;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), eyeMat);
  eyeL.position.set(-0.11, 0.04, 0.27);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.11;
  headGroup.add(head, beret, earL, earR, eyeL, eyeR);
  g.add(body, headGroup);

  const pawGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.28, 8);
  [
    [-0.16, 0.16, 0.18],
    [0.16, 0.16, 0.18],
    [-0.16, 0.16, -0.18],
    [0.16, 0.16, -0.18],
  ].forEach(([px, py, pz]) => {
    const paw = new THREE.Mesh(pawGeo, pupMat);
    paw.position.set(px, py, pz);
    legs.push(paw);
    g.add(paw);
  });

  setShadowFlags(g, true);
  tagInteractive(g, 'animalId', id);
  return {
    id,
    group: g,
    legs,
    head: headGroup,
    hopAmp: 0.04,
    strideSpeed: 4.5,
    baseY: 0,
    clickHop: 0,
  };
}

export function createLagoonWhale(center: THREE.Vector3): WhaleRig {
  const g = new THREE.Group();
  const blueMat = makeMat(0x2884d4, 0.3, 0.12);
  const bellyMat = makeMat(0xf4f9fd, 0.52);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), blueMat);
  body.scale.set(0.95, 0.72, 1.35);
  body.position.y = 0.24;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.5), blueMat);
  tail.position.set(0, 0.28, -1.25);
  const finL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.32), bellyMat);
  finL.position.set(-0.82, 0.2, 0.15);
  const finR = finL.clone();
  finR.position.x = 0.82;

  const spoutGroup = new THREE.Group();
  spoutGroup.position.set(0, 0.9, 0.25);
  const dropMat = makeMat(0xcff2ff, 0.18, 0.08);
  [-0.18, 0, 0.18].forEach((dx, idx) => {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), dropMat);
    drop.position.set(dx, idx === 1 ? 0.36 : 0.24, 0);
    spoutGroup.add(drop);
  });

  g.add(body, tail, finL, finR, spoutGroup);
  tagInteractive(g, 'animalId', 'whale-lagoon');

  return {
    group: g,
    spout: spoutGroup,
    tail,
    center,
    radiusX: 3.1,
    radiusZ: 2.2,
  };
}

export function createLagoonFish(
  id: string,
  bodyColor: number,
  stripeColor: number,
  center: THREE.Vector3,
  radiusX: number,
  radiusZ: number,
  speed: number,
  phase: number
): FishRig {
  const g = new THREE.Group();
  const bodyMat = makeMat(bodyColor, 0.32, 0.12);
  const stripeMat = makeMat(stripeColor, 0.45, 0.06);
  const eyeMat = makeMat(0x2a3328, 0.2, 0.1);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), bodyMat);
  body.scale.set(0.7, 0.85, 1.45);
  body.position.y = 0.22;

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 10), stripeMat);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.set(0, 0.22, 0.05);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 4), stripeMat);
  dorsal.position.set(0, 0.62, -0.05);
  dorsal.rotation.x = -0.35;

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 4), stripeMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.set(0, 0.22, -0.72);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), eyeMat);
  eyeL.position.set(-0.22, 0.32, 0.42);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.22;

  g.add(body, stripe, dorsal, tail, eyeL, eyeR);
  tagInteractive(g, 'animalId', id);

  return {
    id,
    group: g,
    tail,
    center,
    radiusX,
    radiusZ,
    speed,
    phase,
  };
}

export function createWaterRippleRing(x: number, z: number, radius: number): THREE.Mesh {
  const mat = makeMat(0xffffff, 0.2, 0.0, {
    transparent: true,
    opacity: 0.55,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.86, radius, 24), mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.04, z);
  return ring;
}

export function createButterfly(
  colorHex: number,
  center: THREE.Vector3,
  radius: number,
  speed: number,
  phase: number
): ButterflyRig {
  const g = new THREE.Group();
  const wingMat = makeMat(colorHex, 0.45, 0.06, { side: THREE.DoubleSide });
  const wingGeo = new THREE.CircleGeometry(0.24, 8);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.position.x = -0.15;
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.rotation.x = -Math.PI / 2;
  rightWing.position.x = 0.15;
  g.add(leftWing, rightWing);
  return { group: g, leftWing, rightWing, center, radius, speed, phase };
}
