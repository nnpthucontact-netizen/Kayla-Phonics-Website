import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Coffee, Compass } from 'lucide-react';
import { CafePartnerRecord } from '../utils/enrollment';
import { getCafeDrinkMeta } from '../data/cafeLoungeConfig';
import type { LangCode } from '../data/translations';

const CAFE_3D_LABELS: Record<
  LangCode,
  { overview: string; hint: string; hostTag: string; tutorTag: string }
> = {
  vi: {
    overview: 'Toàn cảnh quán',
    hint: 'Nhấp vào nhân vật để trò chuyện hoặc kéo xoay nhẹ quán 3D',
    hostTag: 'Chủ quán',
    tutorTag: 'Gia sư liên kết',
  },
  en: {
    overview: 'Café Overview',
    hint: 'Click a character to chat or drag gently to rotate the 3D café',
    hostTag: 'Host',
    tutorTag: 'Partner Tutor',
  },
  ko: {
    overview: '카페 전체 보기',
    hint: '캐릭터를 클릭해 대화하거나 드래그해 3D 공간을 둘러보세요',
    hostTag: '호스트',
    tutorTag: '연계 튜터',
  },
  zh: {
    overview: '咖啡馆全景',
    hint: '点击角色聊天，或轻轻拖动旋转 3D 咖啡馆',
    hostTag: '主理老师',
    tutorTag: '合作导师',
  },
  ja: {
    overview: 'カフェの全体表示',
    hint: 'キャラクターをクリックして会話、またはドラッグして回転',
    hostTag: 'ホスト',
    tutorTag: '連携チューター',
  },
};

export interface CafeDiorama3DProps {
  selectedTableId: string | null;
  partners: CafePartnerRecord[];
  onSelectTable: (tableId: string | null) => void;
  reducedMotion?: boolean;
  lang?: LangCode;
  className?: string;
}

export const KAYLA_TABLE_ID = 'kayla-host';

// Pre-allocated GC-free math scratch vectors
const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _tagWorld = new THREE.Vector3();
const _ndc = new THREE.Vector2();

const OVERVIEW_POS = new THREE.Vector3(10.2, 8.8, 10.6);
const OVERVIEW_TARGET = new THREE.Vector3(-0.1, 1.05, 0.25);

const PARTNER_TABLE_SLOTS: Array<{ pos: [number, number]; rot: number }> = [
  { pos: [-2.45, 2.25], rot: 0.42 },
  { pos: [2.75, 1.65], rot: -0.38 },
  { pos: [2.45, -1.55], rot: -0.82 },
  { pos: [-3.1, 0.15], rot: 0.3 },
  { pos: [0.45, 2.8], rot: -0.08 },
  { pos: [3.2, 3.05], rot: -0.45 },
];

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

function createWoodPlankTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#A47147';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const h = 512 / planks;
  const tones = ['#AE7B50', '#9C683E', '#B58359', '#94623B', '#A8754B', '#A26E44'];
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(0, i * h + 1, 512, h - 2);
    ctx.fillStyle = 'rgba(72,42,18,0.11)';
    for (let g = 0; g < 6; g++) {
      const gy = i * h + 6 + g * 9 + (i % 3);
      ctx.fillRect(0, gy, 512, 1.5);
    }
    const jointX = ((i * 173 + 90) % 400) + 40;
    ctx.fillStyle = 'rgba(54,30,14,0.34)';
    ctx.fillRect(jointX, i * h, 2, h);
    ctx.fillRect(0, i * h, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function createWallpaperTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#EFE6D2';
  ctx.fillRect(0, 0, 256, 256);
  // Soft vertical wainscoting stripes
  ctx.fillStyle = 'rgba(165, 146, 114, 0.08)';
  for (let x = 0; x < 256; x += 24) {
    ctx.fillRect(x, 0, 2, 256);
  }
  // Subtle lower dado warmth
  ctx.fillStyle = 'rgba(176, 152, 115, 0.14)';
  ctx.fillRect(0, 175, 256, 81);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function createSignTexture(
  bg: string,
  fg: string,
  title: string,
  subtitle?: string,
  width = 256,
  height = 128
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 40px "Quicksand", system-ui, sans-serif';
  ctx.fillText(title, width / 2, subtitle ? height * 0.38 : height * 0.52);
  if (subtitle) {
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.7);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBotanicalArtTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(0, 0, 160, 200);
  // Soft sage circle halo
  ctx.fillStyle = '#DFE8CF';
  ctx.beginPath();
  ctx.arc(80, 96, 48, 0, Math.PI * 2);
  ctx.fill();
  // Stem
  ctx.strokeStyle = '#5E854E';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(80, 160);
  ctx.quadraticCurveTo(72, 112, 82, 54);
  ctx.stroke();
  // Leaves
  const leaves: Array<[number, number, number]> = [
    [60, 126, -0.7],
    [98, 114, 0.7],
    [62, 92, -0.65],
    [97, 82, 0.65],
  ];
  ctx.fillStyle = '#6D985B';
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Tiny bloom at top
  ctx.fillStyle = '#E89B96';
  ctx.beginPath();
  ctx.arc(82, 52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F8D775';
  ctx.beginPath();
  ctx.arc(82, 52, 4, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#734C2C';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = '#4A311D';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44, i % 3 === 0 ? 4 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowGardenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#9DD4F3');
  grad.addColorStop(0.55, '#E4F3FA');
  grad.addColorStop(0.56, '#A3CC83');
  grad.addColorStop(1, '#7CA85F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);
  // Sun glow
  ctx.fillStyle = 'rgba(255, 248, 212, 0.9)';
  ctx.beginPath();
  ctx.arc(204, 42, 22, 0, Math.PI * 2);
  ctx.fill();
  // Fluffy clouds
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.arc(62, 48, 17, 0, Math.PI * 2);
  ctx.arc(84, 42, 22, 0, Math.PI * 2);
  ctx.arc(108, 48, 16, 0, Math.PI * 2);
  ctx.fill();
  // Soft rolling hills
  ctx.fillStyle = '#89B86B';
  ctx.beginPath();
  ctx.arc(70, 166, 75, Math.PI, 0);
  ctx.arc(196, 174, 88, Math.PI, 0);
  ctx.fill();
  // Tiny garden blossoms
  ctx.fillStyle = '#FFF9E8';
  for (const [fx, fy] of [
    [38, 150],
    [82, 144],
    [138, 158],
    [192, 148],
    [224, 162],
  ]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildDrinkCup(liquidHex: string, cupHex: string, accentHex: string): {
  group: THREE.Group;
  steam: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const saucerMat = new THREE.MeshStandardMaterial({ color: cupHex, roughness: 0.3, metalness: 0.05 });
  const cupMat = new THREE.MeshStandardMaterial({ color: cupHex, roughness: 0.25, metalness: 0.04 });
  const liquidMat = new THREE.MeshStandardMaterial({ color: liquidHex, roughness: 0.16, metalness: 0.06 });
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xfff8ef, roughness: 0.6 });
  const handleMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.38 });

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.032, 18), saucerMat);
  saucer.position.y = 0.016;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.088, 0.165, 18), cupMat);
  cup.position.y = 0.11;
  cup.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.012, 8, 18), handleMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.192;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.018, 16), liquidMat);
  liquid.position.y = 0.184;
  // Latte art heart/swirl dot
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 12), foamMat);
  foam.position.set(0, 0.193, 0.01);
  foam.scale.set(1.2, 1, 0.9);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.017, 8, 12, Math.PI * 1.4), handleMat);
  handle.position.set(0.116, 0.112, 0);
  handle.rotation.z = -Math.PI * 0.5;

  const steam: THREE.Mesh[] = [];
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.65,
    roughness: 0.9,
    depthWrite: false,
  });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), steamMat.clone());
    puff.position.set((i - 1) * 0.032, 0.25 + i * 0.095, 0);
    puff.userData.phase = i * 0.33;
    g.add(puff);
    steam.push(puff);
  }

  g.add(saucer, cup, rim, liquid, foam, handle);
  return { group: g, steam };
}

function buildFeltCharacter(options: {
  sweaterHex: string;
  collarHex?: string;
  hairHex: string;
  skinHex: string;
  bowHex?: string;
  isHost?: boolean;
  cupLiquidHex: string;
  cupBodyHex: string;
  cupAccentHex: string;
}): {
  group: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  steam: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const sweaterMat = new THREE.MeshStandardMaterial({ color: options.sweaterHex, roughness: 0.86 });
  const skinMat = new THREE.MeshStandardMaterial({ color: options.skinHex, roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: options.hairHex, roughness: 0.82 });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xf49d98,
    roughness: 0.9,
    transparent: true,
    opacity: 0.85,
  });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.2, metalness: 0.1 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const collarMat = new THREE.MeshStandardMaterial({
    color: options.collarHex ?? 0xfff8ec,
    roughness: 0.88,
  });

  // Rounded cozy skirt/lap base
  const lap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 12), sweaterMat);
  lap.scale.set(1.06, 0.56, 0.96);
  lap.position.y = 0.08;
  lap.castShadow = true;

  // Torso (plush capsule-tapered sweater)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.3, 0.46, 16), sweaterMat);
  torso.position.y = 0.27;
  torso.castShadow = true;

  // Tiny cardigan buttons
  const buttonMat = new THREE.MeshStandardMaterial({ color: 0xfff6e3, roughness: 0.5 });
  for (let b = 0; b < 2; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), buttonMat);
    btn.position.set(0, 0.37 - b * 0.12, 0.255 + b * 0.02);
    g.add(btn);
  }

  // Fluffy knit collar trim
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.048, 10, 18), collarMat);
  collar.position.y = 0.49;
  collar.rotation.x = Math.PI / 2;

  // Cute sculpted head group
  const head = new THREE.Group();
  head.position.set(0, 0.78, 0);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.325, 20, 18), skinMat);
  skull.scale.set(1.08, 0.97, 0.98);
  skull.castShadow = true;

  // Layered hair crown
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.352, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(1.06, 1.0, 1.01);
  hairCap.position.set(0, 0.055, -0.04);

  // Soft wavy back hair
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 14), hairMat);
  hairBack.scale.set(1.08, 1.02, 0.8);
  hairBack.position.set(0, -0.09, -0.17);

  // Side hair curls framing cheeks
  for (const side of [-1, 1]) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.24, 6, 10), hairMat);
    lock.position.set(side * 0.295, -0.04, 0.07);
    lock.rotation.z = side * 0.14;
    lock.rotation.x = -0.08;
    head.add(lock);

    const curlBottom = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), hairMat);
    curlBottom.position.set(side * 0.29, -0.2, 0.04);
    head.add(curlBottom);
  }

  // Soft sculpted bangs tufts across forehead
  const bangAngles = [-0.21, -0.1, 0.02, 0.14, 0.23];
  bangAngles.forEach((bx, idx) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), hairMat);
    bang.scale.set(1.05, 0.9, 0.58);
    bang.position.set(bx, 0.21 - (idx === 2 ? 0.015 : 0), 0.27 - Math.abs(bx) * 0.22);
    head.add(bang);
  });

  // Charming hair bow for Kayla (or tiny side hairpin for partner tutors)
  const bowColor = options.bowHex ?? (options.isHost ? '#E07972' : '#E8B85C');
  const bowMat = new THREE.MeshStandardMaterial({ color: bowColor, roughness: 0.62 });
  if (options.isHost) {
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0.24, 0.24, 0.16);
    bowGroup.rotation.z = -0.45;
    bowGroup.rotation.y = 0.4;
    const loopL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bowMat);
    loopL.scale.set(1.25, 0.72, 0.55);
    loopL.position.x = -0.06;
    const loopR = loopL.clone();
    loopR.position.x = 0.06;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), bowMat);
    bowGroup.add(loopL, loopR, knot);
    head.add(bowGroup);
  } else {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.038), bowMat);
    pin.position.set(0.22, 0.2, 0.21);
    pin.rotation.z = -0.36;
    head.add(pin);
  }

  // Expressive glossy eyes with white catchlights
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), eyeMat);
    eye.scale.set(1, 1.15, 0.8);
    eye.position.set(side * 0.118, 0.0, 0.305);
    head.add(eye);

    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), catchlightMat);
    sparkle.position.set(side * 0.118 + 0.014, 0.017, 0.335);
    head.add(sparkle);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), cheekMat);
    cheek.scale.set(1.25, 0.62, 0.36);
    cheek.position.set(side * 0.195, -0.085, 0.268);
    head.add(cheek);
  }

  // Tiny cute nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
  nose.scale.set(1.1, 0.85, 0.9);
  nose.position.set(0, -0.035, 0.328);

  // Sweet tiny smile arc
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.0085, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xb65e57, roughness: 0.65 })
  );
  smile.position.set(0, -0.095, 0.305);
  smile.rotation.z = Math.PI;
  smile.rotation.x = 0.2;

  head.add(skull, hairCap, hairBack, nose, smile);

  // Left arm (warm wave/resting gesture)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.41, 0.05);
  const lLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.21, 6, 10), sweaterMat);
  lLimb.position.set(-0.04, -0.08, 0.06);
  lLimb.rotation.z = 0.36;
  lLimb.rotation.x = -0.35;
  const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), collarMat);
  lCuff.position.set(-0.07, -0.14, 0.11);
  lCuff.rotation.x = Math.PI / 2 - 0.35;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), skinMat);
  lHand.position.set(-0.08, -0.16, 0.16);
  leftArm.add(lLimb, lCuff, lHand);

  // Right arm holding signature ceramic drink cup
  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.42, 0.05);
  const rLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.22, 6, 10), sweaterMat);
  rLimb.position.set(0.05, -0.07, 0.1);
  rLimb.rotation.z = -0.42;
  rLimb.rotation.x = -0.82;
  const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), collarMat);
  rCuff.position.set(0.1, -0.09, 0.2);
  rCuff.rotation.x = 0.6;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 10), skinMat);
  rHand.position.set(0.11, -0.09, 0.25);
  rightArm.add(rLimb, rCuff, rHand);

  const cup = buildDrinkCup(options.cupLiquidHex, options.cupBodyHex, options.cupAccentHex);
  cup.group.position.set(0.11, -0.075, 0.38);
  cup.group.scale.setScalar(0.86);
  rightArm.add(cup.group);

  g.add(lap, torso, collar, head, leftArm, rightArm);
  return { group: g, head, rightArm, leftArm, steam: cup.steam };
}

function buildBaristaBear(): THREE.Group {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xe3bd98, roughness: 0.9 });
  const apron = new THREE.MeshStandardMaterial({ color: 0x5c844f, roughness: 0.85 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x261b15, roughness: 0.35 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xf9efe3, roughness: 0.9 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.44, 14), apron);
  body.position.y = 0.24;
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.05), collarMat);
  bow.position.set(0, 0.44, 0.23);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 14), fur);
  head.position.y = 0.66;
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), fur);
  earL.position.set(-0.2, 0.88, -0.02);
  const earR = earL.clone();
  earR.position.x = 0.2;
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), snoutMat);
  snout.scale.set(1.12, 0.8, 0.78);
  snout.position.set(0, 0.61, 0.24);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eye);
  nose.position.set(0, 0.645, 0.315);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eye);
  eyeL.position.set(-0.1, 0.695, 0.245);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.1;

  g.add(body, bow, head, earL, earR, snout, nose, eyeL, eyeR);
  return g;
}

function buildPottedPlant(scale = 1, blossomHex?: string): {
  group: THREE.Group;
  foliage: THREE.Group;
} {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.42 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xdca785, roughness: 0.65 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5b3f28, roughness: 0.95 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x4f7c42, roughness: 0.75 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x73a65b, roughness: 0.72 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.175, 0.36, 16), potMat);
  pot.position.y = 0.18;
  pot.castShadow = true;
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 18), rimMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.36;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), soilMat);
  soil.position.y = 0.35;

  const foliage = new THREE.Group();
  foliage.position.y = 0.36;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.185, 8, 8),
      i % 2 === 0 ? leafDark : leafLight
    );
    leaf.scale.set(1.38, 0.32, 0.64);
    leaf.position.set(Math.cos(a) * 0.2, 0.14 + (i % 3) * 0.1, Math.sin(a) * 0.2);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.42 + (i % 2) * 0.18;
    foliage.add(leaf);
  }
  const topLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), leafLight);
  topLeaf.position.y = 0.33;
  foliage.add(topLeaf);

  if (blossomHex) {
    const bloomMat = new THREE.MeshStandardMaterial({ color: blossomHex, roughness: 0.6 });
    for (let f = 0; f < 3; f++) {
      const a = f * 2.1 + 0.5;
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), bloomMat);
      bloom.position.set(Math.cos(a) * 0.16, 0.36 + (f % 2) * 0.06, Math.sin(a) * 0.16);
      foliage.add(bloom);
    }
  }

  g.add(pot, potRim, soil, foliage);
  g.scale.setScalar(scale);
  return { group: g, foliage };
}

function buildTableVase(): THREE.Group {
  const g = new THREE.Group();
  const vaseMat = new THREE.MeshStandardMaterial({ color: 0xfefaf1, roughness: 0.3 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c894c, roughness: 0.8 });
  const petalPink = new THREE.MeshStandardMaterial({ color: 0xe9919b, roughness: 0.6 });
  const petalCream = new THREE.MeshStandardMaterial({ color: 0xf9dc8a, roughness: 0.6 });

  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.15, 12), vaseMat);
  vase.position.y = 0.075;
  g.add(vase);

  const offsets: Array<[number, number, number, THREE.Material]> = [
    [-0.025, 0.22, 0.015, petalPink],
    [0.028, 0.25, -0.01, petalCream],
    [0.0, 0.2, -0.02, petalPink],
  ];
  offsets.forEach(([fx, fy, fz, mat]) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, fy - 0.08, 6), stemMat);
    stem.position.set(fx * 0.6, (fy + 0.08) / 2, fz * 0.6);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), mat);
    bud.scale.set(1, 1.25, 1);
    bud.position.set(fx, fy, fz);
    g.add(stem, bud);
  });
  return g;
}

function buildPendantLamp(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc89a4d, metalness: 0.72, roughness: 0.25 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d8,
    emissive: 0xffd58a,
    emissiveIntensity: 0.42,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff4cf });

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.65, 8), brassMat);
  cord.position.y = 0.85;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.1, 14), brassMat);
  cap.position.y = 0.06;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 20, 1, true), shadeMat);
  shade.position.y = -0.09;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bulbMat);
  bulb.position.y = -0.17;
  g.add(cord, cap, shade, bulb);
  return g;
}

function buildCafeTableSet(options: {
  tableId: string;
  isHero?: boolean;
  labelColor: string;
  sweaterHex: string;
  collarHex?: string;
  bowHex?: string;
  hairHex: string;
  skinHex: string;
  drinkLiquidHex: string;
  drinkCupHex: string;
  drinkAccentHex: string;
}): {
  group: THREE.Group;
  ring: THREE.Mesh;
  character: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  steam: THREE.Mesh[];
  proxy: THREE.Mesh;
  baseY: number;
  bounce: number;
} {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x99643a, roughness: 0.68 });
  const woodEdgeMat = new THREE.MeshStandardMaterial({ color: 0x7a4c28, roughness: 0.72 });
  const cushionMat = new THREE.MeshStandardMaterial({
    color: options.isHero ? 0xeec96c : 0xe0d6bc,
    roughness: 0.88,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: options.isHero ? 0xf29f95 : 0x95b887,
    roughness: 0.9,
  });

  // Soft selection halo ring on floor
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.06, 1.3, 36),
    new THREE.MeshStandardMaterial({
      color: options.labelColor,
      transparent: true,
      opacity: 0.22,
      roughness: 0.5,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.032;
  g.add(ring);

  // Round beveled wooden café table
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 24), woodMat);
  tableTop.position.set(0, 0.72, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.025, 8, 28), woodEdgeMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(0, 0.72, 0);
  const tableStem = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.7, 14), woodEdgeMat);
  tableStem.position.set(0, 0.35, 0);
  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.06, 18), woodEdgeMat);
  tableBase.position.set(0, 0.03, 0);
  g.add(tableTop, tableRim, tableStem, tableBase);

  // Ceramic vase with tulip flowers on table
  const vase = buildTableVase();
  vase.position.set(0.28, 0.76, -0.14);
  g.add(vase);

  // Cute plate with strawberry shortcake slice
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.12, 0.025, 16),
    new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.32 })
  );
  plate.position.set(-0.24, 0.773, 0.12);
  const cakeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.105, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4dfb8, roughness: 0.8 })
  );
  cakeBase.position.set(-0.24, 0.815, 0.12);
  const cakeCream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.098, 0.098, 0.035, 12),
    new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.7 })
  );
  cakeCream.position.set(-0.24, 0.86, 0.12);
  const berry = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xdd586b, roughness: 0.42 })
  );
  berry.scale.set(1, 1.15, 1);
  berry.position.set(-0.24, 0.9, 0.12);
  g.add(plate, cakeBase, cakeCream, berry);

  // Plush rounded armchair behind table with wooden legs & accent pillow
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, -0.78);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.74), cushionMat);
  seat.position.y = 0.36;
  seat.castShadow = true;
  const seatRound = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.88, 12), cushionMat);
  seatRound.rotation.z = Math.PI / 2;
  seatRound.position.set(0, 0.36, 0.35);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.64, 0.2), cushionMat);
  back.position.set(0, 0.72, -0.26);
  back.castShadow = true;
  const backTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.88, 12), cushionMat);
  backTop.rotation.z = Math.PI / 2;
  backTop.position.set(0, 1.04, -0.26);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.48, 6, 10), cushionMat);
  armL.rotation.x = Math.PI / 2;
  armL.position.set(-0.4, 0.56, -0.02);
  const armR = armL.clone();
  armR.position.x = 0.4;
  // 4 splayed wood legs
  for (const [lx, lz] of [
    [-0.34, -0.26],
    [0.34, -0.26],
    [-0.34, 0.24],
    [0.34, 0.24],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.028, 0.3, 8), woodEdgeMat);
    leg.position.set(lx, 0.15, lz);
    leg.rotation.z = lx > 0 ? -0.1 : 0.1;
    chairGroup.add(leg);
  }
  // Tiny cozy throw pillow
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), pillowMat);
  pillow.scale.set(0.65, 0.95, 0.95);
  pillow.position.set(-0.27, 0.58, -0.06);
  pillow.rotation.z = 0.28;
  chairGroup.add(seat, seatRound, back, backTop, armL, armR, pillow);
  g.add(chairGroup);

  // Small inviting visitor stool across the table
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.42, 16), woodMat);
  stool.position.set(0, 0.21, 0.84);
  stool.castShadow = true;
  const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.075, 16), cushionMat);
  stoolTop.position.set(0, 0.45, 0.84);
  g.add(stool, stoolTop);

  // Felt character seated on armchair facing visitor
  const rig = buildFeltCharacter({
    sweaterHex: options.sweaterHex,
    collarHex: options.collarHex,
    bowHex: options.bowHex,
    hairHex: options.hairHex,
    skinHex: options.skinHex,
    isHost: options.isHero,
    cupLiquidHex: options.drinkLiquidHex,
    cupBodyHex: options.drinkCupHex,
    cupAccentHex: options.drinkAccentHex,
  });
  rig.group.position.set(0, 0.44, -0.74);
  g.add(rig.group);

  // Invisible raycast proxy cylinder for crisp single-hit clicking
  const proxy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 1.95, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  proxy.position.y = 0.95;
  proxy.userData.tableId = options.tableId;
  g.add(proxy);

  return {
    group: g,
    ring,
    character: rig.group,
    head: rig.head,
    rightArm: rig.rightArm,
    leftArm: rig.leftArm,
    steam: rig.steam,
    proxy,
    baseY: 0.44,
    bounce: 0,
  };
}

export const CafeDiorama3D: React.FC<CafeDiorama3DProps> = ({
  selectedTableId,
  partners,
  onSelectTable,
  reducedMotion = false,
  lang = 'vi',
  className = 'h-[440px] sm:h-[520px] lg:h-[560px]',
}) => {
  const labels = CAFE_3D_LABELS[lang] ?? CAFE_3D_LABELS.vi;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const tagRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const selectedRef = useRef<string | null>(selectedTableId);
  selectedRef.current = selectedTableId;
  const onSelectRef = useRef(onSelectTable);
  onSelectRef.current = onSelectTable;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [webglReady, setWebglReady] = useState(true);
  const triggerZoomRef = useRef<(tableId: string | null) => void>(() => {});

  const tagDescriptors = useMemo(
    () => [
      {
        id: KAYLA_TABLE_ID,
        name: 'Kayla Phonics',
        role: labels.hostTag,
        accentHex: '#5B8759',
        isHost: true,
      },
      ...partners.map((p) => {
        const drink = getCafeDrinkMeta(p.drinkType);
        return {
          id: p.id,
          name: p.tutorName,
          role: p.specialty || labels.tutorTag,
          accentHex: drink.accentHex,
          isHost: false,
        };
      }),
    ],
    [partners, labels.hostTag, labels.tutorTag]
  );

  const partnersKey = partners.map((p) => `${p.id}:${p.drinkType ?? 'latte'}`).join('|');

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
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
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
    controls.minDistance = 3.8;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minAzimuthAngle = -Math.PI * 0.15;
    controls.maxAzimuthAngle = Math.PI * 0.65;
    controls.enablePan = false;
    controls.update();

    let transitionActive = false;
    const cancelTransition = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', cancelTransition);

    // Warm cozy 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xfff7e8, 0x829b6c, 1.2);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight(0xffe9c6, 1.85);
    sunKey.position.set(9, 14, 10);
    sunKey.castShadow = !isSoftwareGl;
    if (sunKey.castShadow) {
      sunKey.shadow.mapSize.set(1024, 1024);
      sunKey.shadow.camera.left = -8;
      sunKey.shadow.camera.right = 8;
      sunKey.shadow.camera.top = 8;
      sunKey.shadow.camera.bottom = -8;
      sunKey.shadow.bias = -0.0005;
      sunKey.shadow.normalBias = 0.02;
    }
    scene.add(sunKey);

    const rimLight = new THREE.DirectionalLight(0xcbe6fa, 0.68);
    rimLight.position.set(-10, 6, -6);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      const warmLampLight = new THREE.PointLight(0xffd796, 2.2, 7.5, 1.8);
      warmLampLight.position.set(-0.2, 3.1, 0.0);
      scene.add(warmLampLight);
    }

    // Textures
    const disposables: THREE.Texture[] = [];
    const woodTex = createWoodPlankTexture(renderer);
    const wallTex = createWallpaperTexture(renderer);
    const coffeeSignTex = createSignTexture('#4E6E41', '#FFF6E2', 'COFFEE', 'KAYLA CAFÉ');
    const menuTex1 = createSignTexture('#573824', '#F8EED8', 'LATTE', 'MATCHA · TEA');
    const menuTex2 = createSignTexture('#573824', '#F8EED8', 'COCOA', 'CAKE · CHAT');
    const todayTex = createSignTexture('#4A3222', '#FFF4DC', 'Welcome', 'Pick a seat', 192, 224);
    const artTex = createBotanicalArtTexture();
    const clockTex = createClockTexture();
    const gardenTex = createWindowGardenTexture();
    disposables.push(
      woodTex,
      wallTex,
      coffeeSignTex,
      menuTex1,
      menuTex2,
      todayTex,
      artTex,
      clockTex,
      gardenTex
    );

    // ---- Isometric Cutaway Café Room ----
    const room = new THREE.Group();
    scene.add(room);

    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.48, 8.6),
      new THREE.MeshStandardMaterial({ color: 0xc9b496, roughness: 0.85 })
    );
    floorSlab.position.set(0, -0.24, 0.3);
    floorSlab.receiveShadow = true;
    room.add(floorSlab);

    const floorWood = new THREE.Mesh(
      new THREE.BoxGeometry(8.9, 0.06, 8.3),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.68 })
    );
    floorWood.position.set(0, 0.01, 0.3);
    floorWood.receiveShadow = true;
    room.add(floorWood);

    // Front entry porch
    const porch = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.08, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xf1e7d5, roughness: 0.82 })
    );
    porch.position.set(1.2, 0.02, 4.15);
    porch.receiveShadow = true;
    room.add(porch);

    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x7c502e, roughness: 0.72 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.2, 0.28), wallMat);
    backWall.position.set(0, 2.1, -3.9);
    backWall.receiveShadow = true;
    room.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.2, 8.6), wallMat);
    leftWall.position.set(-4.5, 2.1, 0.3);
    leftWall.receiveShadow = true;
    room.add(leftWall);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(9.32, 0.16, 0.36), trimMat);
    backTrim.position.set(0, 4.22, -3.9);
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 8.72), trimMat);
    leftTrim.position.set(-4.5, 4.22, 0.3);
    room.add(backTrim, leftTrim);

    // Warm sunlit garden window on back-right wall
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.85, 0.14), trimMat);
    winFrame.position.set(2.3, 2.48, -3.72);
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.55, 1.56),
      new THREE.MeshBasicMaterial({ map: gardenTex })
    );
    winGlass.position.set(2.3, 2.48, -3.64);
    const winMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.62, 0.08), trimMat);
    winMullionV.position.set(2.3, 2.48, -3.63);
    const winMullionH = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.07, 0.08), trimMat);
    winMullionH.position.set(2.3, 2.48, -3.63);
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.09, 0.36), trimMat);
    winSill.position.set(2.3, 1.54, -3.62);
    room.add(winFrame, winGlass, winMullionV, winMullionH, winSill);

    // Tiny potted bloom on windowsill
    const sillPlant = buildPottedPlant(0.55, '#F2A3A0');
    sillPlant.group.position.set(1.5, 1.59, -3.56);
    room.add(sillPlant.group);

    // Warm fairy light string along back wall
    const fairyMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const fx = -3.7 + t * 7.6;
      const sag = Math.sin(t * Math.PI) * 0.36;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), fairyMat);
      bulb.position.set(fx, 3.88 - sag, -3.66);
      room.add(bulb);
    }

    // Menu Boards above espresso counter
    const menu1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.95, 0.08),
      new THREE.MeshStandardMaterial({ map: menuTex1, roughness: 0.78 })
    );
    menu1.position.set(-2.5, 3.05, -3.72);
    const menu2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.95, 0.08),
      new THREE.MeshStandardMaterial({ map: menuTex2, roughness: 0.78 })
    );
    menu2.position.set(-0.55, 3.05, -3.72);
    room.add(menu1, menu2);

    // Framed botanical wall art on left wall
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.98), trimMat);
    artFrame.position.set(-4.32, 2.55, 0.15);
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.82, 1.08),
      new THREE.MeshBasicMaterial({ map: artTex })
    );
    artCanvas.rotation.y = Math.PI / 2;
    artCanvas.position.set(-4.27, 2.55, 0.15);
    room.add(artFrame, artCanvas);

    // Analog wall clock with ticking hand
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.08, 24),
      new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.4 })
    );
    clockFace.rotation.z = -Math.PI / 2;
    clockFace.position.set(-4.31, 3.05, -1.6);
    const clockHandPivot = new THREE.Group();
    clockHandPivot.position.set(-4.25, 3.05, -1.6);
    const handLong = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.28, 0.035),
      new THREE.MeshStandardMaterial({ color: 0x3d2818 })
    );
    handLong.position.y = 0.12;
    clockHandPivot.add(handLong);
    room.add(clockFace, clockHandPivot);

    // Tall bookshelf against left wall
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-3.92, 0, 1.55);
    const shelfBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.75, 1.65), trimMat);
    shelfBody.position.y = 1.38;
    shelfGroup.add(shelfBody);
    const bookColors = [0xe07089, 0x5b8759, 0xd9a43b, 0x5b8ec9, 0x9c75b8, 0xe6956a];
    for (let r = 0; r < 4; r++) {
      const sy = 0.45 + r * 0.62;
      const recess = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.48, 1.42),
        new THREE.MeshStandardMaterial({ color: 0x4e321d, roughness: 0.9 })
      );
      recess.position.set(0.18, sy, 0);
      shelfGroup.add(recess);
      for (let b = 0; b < 5; b++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.34 + (b % 2) * 0.07, 0.18),
          new THREE.MeshStandardMaterial({
            color: bookColors[(r * 3 + b) % bookColors.length],
            roughness: 0.78,
          })
        );
        bk.position.set(0.26, sy - 0.05, -0.52 + b * 0.25);
        shelfGroup.add(bk);
      }
    }
    room.add(shelfGroup);

    // Espresso Bar Counter
    const counter = new THREE.Group();
    counter.position.set(-1.6, 0, -2.15);
    const cBody = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.08, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x6a4326, roughness: 0.74 })
    );
    cBody.position.y = 0.54;
    cBody.castShadow = true;
    const cTop = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.12, 1.32),
      new THREE.MeshStandardMaterial({ color: 0xf7eee2, roughness: 0.32 })
    );
    cTop.position.y = 1.12;
    cTop.receiveShadow = true;
    const cSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.58, 0.06),
      new THREE.MeshStandardMaterial({ map: coffeeSignTex, roughness: 0.65 })
    );
    cSign.position.set(0, 0.56, 0.6);

    const machine = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.58, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xd9cbb7, roughness: 0.24, metalness: 0.62 })
    );
    machine.position.set(-0.95, 1.47, -0.05);
    const machineAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.12, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xc99c4d, roughness: 0.22, metalness: 0.78 })
    );
    machineAccent.position.set(-0.95, 1.66, -0.05);

    const pastryGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.44, 0.58),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.32,
        roughness: 0.12,
        depthWrite: false,
      })
    );
    pastryGlass.position.set(1.05, 1.4, 0.08);
    const croissant = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.05, 8, 12, Math.PI * 1.2),
      new THREE.MeshStandardMaterial({ color: 0xd8954a, roughness: 0.72 })
    );
    croissant.position.set(0.9, 1.25, 0.1);
    croissant.rotation.x = Math.PI / 2;
    const tart = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.13, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xe57a89, roughness: 0.55 })
    );
    tart.position.set(1.22, 1.24, 0.06);

    counter.add(cBody, cTop, cSign, machine, machineAccent, croissant, tart, pastryGlass);
    room.add(counter);

    // Cute Barista Bear behind espresso counter
    const barista = buildBaristaBear();
    barista.position.set(-1.55, 0.72, -2.95);
    room.add(barista);

    // Warm woven rug beneath Kayla's center table
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 0.024, 40),
      new THREE.MeshStandardMaterial({
        color: 0xc9d7b6,
        roughness: 0.95,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    rugOuter.position.set(-0.2, 0.038, 0.35);
    rugOuter.receiveShadow = true;
    const rugInner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.62, 0.03, 40),
      new THREE.MeshStandardMaterial({
        color: 0xf4ecd7,
        roughness: 0.96,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    rugInner.position.set(-0.2, 0.042, 0.35);
    rugInner.receiveShadow = true;
    room.add(rugOuter, rugInner);

    // Warm pendant lamp hanging above Kayla's table
    const lamp = buildPendantLamp();
    lamp.position.set(-0.2, 3.15, 0.08);
    room.add(lamp);

    // Potted indoor plants & flowers
    const plantFoliages: THREE.Group[] = [];
    const plantDefs: Array<[number, number, number, string?]> = [
      [-3.7, 3.6, 1.12, '#F7DCE0'],
      [3.8, -3.1, 1.22, '#FFF1BE'],
      [3.9, 3.2, 1.0, '#F5B8C0'],
      [-0.95, 3.7, 0.92, '#FFF7DE'],
    ];
    plantDefs.forEach(([px, pz, ps, bloom]) => {
      const p = buildPottedPlant(ps, bloom);
      p.group.position.set(px, 0.02, pz);
      room.add(p.group);
      plantFoliages.push(p.foliage);
    });

    // Welcome A-frame chalkboard near entrance
    const aFrame = new THREE.Group();
    aFrame.position.set(1.55, 0.04, 3.65);
    aFrame.rotation.y = -0.35;
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.86, 0.06),
      new THREE.MeshStandardMaterial({ map: todayTex, roughness: 0.78 })
    );
    board.position.y = 0.45;
    board.rotation.x = -0.18;
    const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.05), trimMat);
    legBack.position.set(0, 0.42, -0.18);
    legBack.rotation.x = 0.22;
    aFrame.add(board, legBack);
    room.add(aFrame);

    // ---- Interactive 3D Tables (Kayla + Dynamic Partner Tutors) ----
    const tableMap = new Map<
      string,
      ReturnType<typeof buildCafeTableSet> & { worldPos: THREE.Vector3; rotY: number }
    >();
    const clickableProxies: THREE.Mesh[] = [];

    const kaylaTable = buildCafeTableSet({
      tableId: KAYLA_TABLE_ID,
      isHero: true,
      labelColor: '#5B8759',
      sweaterHex: '#8FB9D6',
      collarHex: '#FFF9EF',
      bowHex: '#E07972',
      hairHex: '#3B261C',
      skinHex: '#FCE7D4',
      drinkLiquidHex: '#A67247',
      drinkCupHex: '#FFF9EF',
      drinkAccentHex: '#7A5030',
    });
    kaylaTable.group.position.set(-0.2, 0.04, 0.35);
    room.add(kaylaTable.group);
    clickableProxies.push(kaylaTable.proxy);
    tableMap.set(KAYLA_TABLE_ID, {
      ...kaylaTable,
      worldPos: kaylaTable.group.position.clone(),
      rotY: 0,
    });

    const partnerHairPalette = ['#4A3224', '#2C2220', '#634330', '#382B28'];
    partners.forEach((partner, idx) => {
      const slot = PARTNER_TABLE_SLOTS[idx % PARTNER_TABLE_SLOTS.length];
      const drink = getCafeDrinkMeta(partner.drinkType);
      const tSet = buildCafeTableSet({
        tableId: partner.id,
        labelColor: drink.accentHex,
        sweaterHex: drink.accentHex,
        collarHex: '#FFF9EF',
        bowHex: '#F3C767',
        hairHex: partnerHairPalette[idx % partnerHairPalette.length],
        skinHex: '#FBE5D0',
        drinkLiquidHex: drink.liquidHex,
        drinkCupHex: drink.cupHex,
        drinkAccentHex: drink.accentHex,
      });
      tSet.group.position.set(slot.pos[0], 0.04, slot.pos[1]);
      tSet.group.rotation.y = slot.rot;
      room.add(tSet.group);
      clickableProxies.push(tSet.proxy);
      tableMap.set(partner.id, {
        ...tSet,
        worldPos: tSet.group.position.clone(),
        rotY: slot.rot,
      });
    });

    // Helper: game-style character-pick camera glide
    const focusOnTable = (tableId: string | null) => {
      if (!tableId) {
        _goalPos.copy(OVERVIEW_POS);
        _goalTarget.copy(OVERVIEW_TARGET);
      } else {
        const entry = tableMap.get(tableId);
        if (!entry) return;
        entry.bounce = 1;
        const isDesktop = container.clientWidth >= 900;
        const sinR = Math.sin(entry.rotY);
        const cosR = Math.cos(entry.rotY);
        // Forward faces visitor (+Z local); right vector faces viewer's right
        const fx = sinR;
        const fz = cosR;
        const rx = cosR;
        const rz = -sinR;
        const shiftRight = isDesktop ? 1.15 : 0;
        _goalTarget.set(
          entry.worldPos.x - fx * 0.45 + rx * shiftRight,
          1.12,
          entry.worldPos.z - fz * 0.45 + rz * shiftRight
        );
        _goalPos.set(
          entry.worldPos.x + fx * 3.85 + rx * (isDesktop ? 2.15 : 0.9),
          2.65,
          entry.worldPos.z + fz * 3.85 + rz * (isDesktop ? 2.15 : 0.9)
        );
      }
      transitionActive = true;
    };
    triggerZoomRef.current = focusOnTable;

    // Initial zoom if modal opened directly on a tutor
    if (selectedRef.current) {
      focusOnTable(selectedRef.current);
    }

    // Raycasting for table hover & click
    const raycaster = new THREE.Raycaster();
    let hoveredId: string | null = null;
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      hoveredId = hits.length > 0 ? String(hits[0].object.userData.tableId) : null;
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
    };
    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (dx * dx + dy * dy > 36) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const tid = String(hits[0].object.userData.tableId);
        focusOnTable(tid);
        onSelectRef.current(tid);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const projectTags = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      tableMap.forEach((entry, tid) => {
        const el = tagRefs.current.get(tid);
        if (!el) return;
        const sinR = Math.sin(entry.rotY);
        const cosR = Math.cos(entry.rotY);
        _tagWorld.set(
          entry.worldPos.x - sinR * 0.74,
          entry.worldPos.y + 1.98,
          entry.worldPos.z - cosR * 0.74
        );
        _tagWorld.project(camera);
        const visible = _tagWorld.z >= -1 && _tagWorld.z <= 1 && selectedRef.current !== tid;
        const sx = (_tagWorld.x * 0.5 + 0.5) * w;
        const sy = (-_tagWorld.y * 0.5 + 0.5) * h;
        const clampedX = Math.max(76, Math.min(w - 76, sx));
        const clampedY = Math.max(46, Math.min(h - 32, sy));
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
        el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`;
      });
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      projectTags();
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
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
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
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 4.4, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 4.4, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 4.4, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, 4.8, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, 4.8, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, 4.8, dt);
          if (
            camera.position.distanceTo(_goalPos) < 0.05 &&
            controls.target.distanceTo(_goalTarget) < 0.04
          ) {
            transitionActive = false;
          }
        }
      }
      controls.update();

      clockHandPivot.rotation.x = -elapsed * 0.15;
      barista.position.y = 0.72 + (calm ? 0 : Math.sin(elapsed * 2.1) * 0.025);
      barista.rotation.y = calm ? 0 : Math.sin(elapsed * 0.8) * 0.12;
      lamp.rotation.z = calm ? 0 : Math.sin(elapsed * 1.1) * 0.015;

      for (let i = 0; i < plantFoliages.length; i++) {
        plantFoliages[i].rotation.z = calm ? 0 : Math.sin(elapsed * 1.4 + i) * 0.045;
      }

      tableMap.forEach((entry, tid) => {
        const isSelected = selectedRef.current === tid;
        const isHover = hoveredId === tid;
        const ringMat = entry.ring.material as THREE.MeshStandardMaterial;
        const targetOpacity = isSelected ? 0.88 : isHover ? 0.6 : 0.24;
        ringMat.opacity = calm
          ? targetOpacity
          : THREE.MathUtils.damp(ringMat.opacity, targetOpacity, 6, dt);
        const targetScale = isSelected ? 1.1 : isHover ? 1.06 : 1.0;
        entry.ring.scale.setScalar(
          calm ? targetScale : THREE.MathUtils.damp(entry.ring.scale.x, targetScale, 7, dt)
        );

        let hop = 0;
        if (entry.bounce > 0 && !calm) {
          entry.bounce = Math.max(0, entry.bounce - dt * 1.65);
          hop = Math.sin(entry.bounce * Math.PI) * 0.24;
        }
        const breath = calm
          ? 0
          : Math.sin(elapsed * 2.4 + (tid === KAYLA_TABLE_ID ? 0 : 1.4)) * 0.022;
        entry.character.position.y = entry.baseY + breath + hop;
        entry.head.rotation.z = calm
          ? 0
          : Math.sin(elapsed * (isSelected ? 2.2 : 1.3)) * (isSelected ? 0.065 : 0.04);
        entry.rightArm.rotation.x = calm
          ? 0
          : Math.sin(elapsed * 1.9) * (isSelected ? 0.14 : 0.05);
        entry.leftArm.rotation.z = calm
          ? 0
          : isSelected
            ? 0.45 + Math.sin(elapsed * 5.2) * 0.18
            : Math.sin(elapsed * 1.2) * 0.03;

        for (let s = 0; s < entry.steam.length; s++) {
          const puff = entry.steam[s];
          const p = (elapsed * 0.45 + (puff.userData.phase || 0)) % 1;
          puff.position.y = 0.24 + p * 0.34;
          const sc = Math.sin(p * Math.PI) * 1.1;
          puff.scale.setScalar(Math.max(0.05, sc));
          (puff.material as THREE.MeshStandardMaterial).opacity = Math.sin(p * Math.PI) * 0.55;
        }
      });

      renderer.render(scene, camera);
      projectTags();

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    renderer.render(scene, camera);
    projectTags();
    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelTransition);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material?.dispose();
        }
      });
      disposables.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [partnersKey]);

  useEffect(() => {
    triggerZoomRef.current(selectedTableId);
  }, [selectedTableId]);

  if (!webglReady) return null;

  return (
    <div
      data-testid="cafe-diorama-3d"
      className={`relative w-full overflow-hidden rounded-2xl border border-[#B5C68E] ${className}`}
      style={{
        backgroundColor: '#CFE0A6',
        backgroundImage:
          'radial-gradient(circle at 22% 18%, rgba(255,253,240,0.52) 0%, transparent 55%), repeating-linear-gradient(45deg, rgba(114,138,76,0.055) 0px, rgba(114,138,76,0.055) 14px, transparent 14px, transparent 28px)',
      }}
    >
      {/* WebGL mount */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Real-time 3D-projected floating character name tags */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {tagDescriptors.map((tag) => {
          const active = selectedTableId === tag.id;
          return (
            <button
              key={tag.id}
              ref={(el) => {
                tagRefs.current.set(tag.id, el);
              }}
              type="button"
              data-testid={tag.isHost ? 'cafe-tag-kayla' : `cafe-tag-partner-${tag.id}`}
              onClick={() => {
                triggerZoomRef.current(tag.id);
                onSelectTable(tag.id);
              }}
              className={`absolute left-0 top-0 flex items-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-left shadow-lg transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'z-20 border-[#5B8759] bg-[#FFFDF6] ring-2 ring-[#5B8759]/30'
                  : 'z-10 border-[#D5BEA0] bg-[#FFFDF6]/95 hover:border-[#5B8759]'
              }`}
              style={{
                willChange: 'transform',
                opacity: 0,
              }}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white shadow-xs"
                style={{ backgroundColor: tag.accentHex }}
              >
                <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-xs font-bold text-[#33271D]">
                  {tag.name}
                </span>
                <span className="block text-[10px] font-semibold text-[#6F5C47]">{tag.role}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Top-left Reset View button */}
      <button
        type="button"
        data-testid="cafe-overview-btn"
        onClick={() => {
          triggerZoomRef.current(null);
          onSelectTable(null);
        }}
        className="kp-pressable absolute left-3 top-3 z-20 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#6E8B54]/45 px-3 py-1 text-[11px] font-bold text-[#354B2A] shadow-xs cursor-pointer"
        style={{ backgroundColor: 'rgba(255, 253, 245, 0.94)' }}
      >
        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{labels.overview}</span>
      </button>

      {/* Bottom hint pill (hidden while a character chat frame is open) */}
      {!selectedTableId && (
        <div
          className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap rounded-full border border-[#6E8B54]/35 px-3.5 py-1 text-[11px] font-semibold text-[#3A4D2F]"
          style={{ backgroundColor: 'rgba(255, 253, 245, 0.92)' }}
        >
          {labels.hint}
        </div>
      )}
    </div>
  );
};
