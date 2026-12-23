import * as THREE from 'three';
import { LandmarkId } from '../data/translations';

export type TownSectionId = LandmarkId | 'lagoon';
export type CameraPresetId = 'overview' | TownSectionId;

export interface CameraPreset {
  id: CameraPresetId;
  position: [number, number, number];
  target: [number, number, number];
}

export interface LandmarkPlacement {
  id: LandmarkId;
  position: [number, number, number];
  labelOffsetY: number;
  accentHex: string;
}

export interface PatrolWaypointConfig {
  id: string;
  species: 'kayla-chibi' | 'alpaca' | 'bunny-green' | 'bunny-blue' | 'chick' | 'puppy';
  points: [number, number, number][];
  speed: number; // progress units per second (0..1 along curve)
  closed: boolean;
  pingPong: boolean;
  scale: number;
}

export const LANDMARK_PLACEMENTS: LandmarkPlacement[] = [
  {
    id: 'house-of-coffee',
    position: [-14.5, 0, -9.5],
    labelOffsetY: 5.4,
    accentHex: '#3B7A47',
  },
  {
    id: 'school-of-joy',
    position: [0.5, 0, -14.5],
    labelOffsetY: 3.6,
    accentHex: '#D85161',
  },
  {
    id: 'post-office',
    position: [14.5, 0, -9.0],
    labelOffsetY: 5.2,
    accentHex: '#3F79C2',
  },
  {
    id: 'garden-of-feedback',
    position: [10.0, 0, 6.2],
    labelOffsetY: 4.5,
    accentHex: '#4E8D48',
  },
  {
    id: 'receptionist',
    position: [-2.0, 0, 6.8],
    labelOffsetY: 5.2,
    accentHex: '#D4912A',
  },
  {
    id: 'playground',
    position: [-25.5, 0, -0.5],
    labelOffsetY: 4.5,
    accentHex: '#5B8759',
  },
  {
    id: 'shop-house',
    position: [26.2, 0, 3.8],
    labelOffsetY: 4.9,
    accentHex: '#B8543F',
  },
];

export const LAGOON_SIGN_ANCHOR: [number, number, number] = [-16.8, 4.2, 14.5];

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  overview: {
    id: 'overview',
    position: [0, 37, 36.5],
    target: [0.3, 0, 0.4],
  },
  'house-of-coffee': {
    id: 'house-of-coffee',
    position: [-14.5, 11.5, 3.0],
    target: [-14.5, 1.2, -9.5],
  },
  'school-of-joy': {
    id: 'school-of-joy',
    position: [0.5, 13.0, -1.5],
    target: [0.5, 1.6, -14.5],
  },
  'post-office': {
    id: 'post-office',
    position: [14.5, 11.5, 3.2],
    target: [14.5, 1.2, -9.0],
  },
  'garden-of-feedback': {
    id: 'garden-of-feedback',
    position: [12.5, 11.5, 17.5],
    target: [10.0, 0.5, 6.2],
  },
  receptionist: {
    id: 'receptionist',
    position: [-2.0, 11.5, 18.5],
    target: [-2.0, 1.0, 6.0],
  },
  playground: {
    id: 'playground',
    position: [-25.5, 11.2, 12.2],
    target: [-25.5, 0.8, -0.5],
  },
  'shop-house': {
    id: 'shop-house',
    position: [25.2, 11.2, 16.0],
    target: [26.2, 1.2, 3.8],
  },
  lagoon: {
    id: 'lagoon',
    position: [-16.5, 12.0, 26.5],
    target: [-17.2, 0.4, 14.8],
  },
};

export const ANIMAL_PATROLS: PatrolWaypointConfig[] = [
  {
    id: 'kayla-chibi',
    species: 'kayla-chibi',
    points: [
      [-13.2, 0, -5.8],
      [-10.2, 0, -4.4],
      [-7.2, 0, -2.2],
      [-5.0, 0, 1.0],
    ],
    speed: 0.032,
    closed: false,
    pingPong: true,
    scale: 1.2,
  },
  {
    id: 'kayla-alpaca',
    species: 'alpaca',
    points: [
      [-6.5, 0, 1.5],
      [-2.2, 0, 3.2],
      [2.8, 0, 1.8],
      [3.4, 0, -3.5],
      [-1.5, 0, -5.8],
      [-6.8, 0, -2.5],
    ],
    speed: 0.038,
    closed: true,
    pingPong: false,
    scale: 1.2,
  },
  {
    id: 'bunny-sage',
    species: 'bunny-green',
    points: [
      [-12.5, 0, -4.5],
      [-8.5, 0, -1.5],
      [-3.5, 0, 0.5],
      [2.5, 0, 2.0],
      [6.8, 0, 4.2],
    ],
    speed: 0.046,
    closed: false,
    pingPong: true,
    scale: 1.08,
  },
  {
    id: 'bunny-blue',
    species: 'bunny-blue',
    points: [
      [-4.2, 0, -9.8],
      [0.5, 0, -9.2],
      [6.2, 0, -7.8],
      [11.8, 0, -5.2],
    ],
    speed: 0.048,
    closed: false,
    pingPong: true,
    scale: 1.06,
  },
  {
    id: 'chick-yellow',
    species: 'chick',
    points: [
      [13.5, 0, -3.5],
      [11.2, 0, 0.2],
      [6.5, 0, 3.5],
      [4.5, 0, 8.8],
    ],
    speed: 0.052,
    closed: false,
    pingPong: true,
    scale: 1.08,
  },
  {
    id: 'puppy-cream',
    species: 'puppy',
    points: [
      [-12.2, 0, 6.8],
      [-9.0, 0, 6.8],
      [-5.5, 0, 9.8],
      [-8.2, 0, 13.5],
    ],
    speed: 0.044,
    closed: false,
    pingPong: true,
    scale: 1.12,
  },
];

/**
 * Computes normalized curve parameter t in [0, 1] and travel direction (+1 or -1)
 * for either a looping closed curve or a back-and-forth ping-pong patrol.
 */
export function resolvePatrolProgress(
  elapsedSeconds: number,
  speed: number,
  pingPong: boolean,
  phaseOffset = 0
): { t: number; direction: 1 | -1 } {
  const raw = Math.max(0, elapsedSeconds * speed + phaseOffset);
  if (!pingPong) {
    const t = raw % 1;
    return { t, direction: 1 };
  }

  const cycle = raw % 2;
  if (cycle <= 1) {
    return { t: cycle, direction: 1 };
  }
  return { t: 2 - cycle, direction: -1 };
}

/**
 * Samples position and horizontal facing yaw angle on a CatmullRomCurve3
 * without allocating objects when caller passes reusable scratch vectors.
 */
export function samplePatrolPose(
  curve: THREE.CatmullRomCurve3,
  elapsedSeconds: number,
  speed: number,
  pingPong: boolean,
  outPos: THREE.Vector3,
  outTangent: THREE.Vector3,
  phaseOffset = 0
): number {
  const { t, direction } = resolvePatrolProgress(elapsedSeconds, speed, pingPong, phaseOffset);
  const clampedT = Math.min(0.9999, Math.max(0.0001, t));
  curve.getPointAt(clampedT, outPos);
  curve.getTangentAt(clampedT, outTangent);
  outTangent.multiplyScalar(direction);
  return Math.atan2(outTangent.x, outTangent.z);
}
