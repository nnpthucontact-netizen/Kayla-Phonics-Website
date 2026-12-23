import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  ANIMAL_PATROLS,
  CAMERA_PRESETS,
  LANDMARK_PLACEMENTS,
  resolvePatrolProgress,
  samplePatrolPose,
} from './townPaths';

test('resolvePatrolProgress loops seamlessly for closed routes and reverses for ping-pong routes', () => {
  const loopStart = resolvePatrolProgress(0, 0.5, false);
  const loopWrap = resolvePatrolProgress(2.5, 0.5, false);
  assert.equal(loopStart.t, 0);
  assert.equal(loopStart.direction, 1);
  assert.ok(Math.abs(loopWrap.t - 0.25) < 1e-6);

  const forward = resolvePatrolProgress(0.5, 1, true);
  assert.equal(forward.direction, 1);
  assert.ok(Math.abs(forward.t - 0.5) < 1e-6);

  const backward = resolvePatrolProgress(1.3, 1, true);
  assert.equal(backward.direction, -1);
  assert.ok(Math.abs(backward.t - 0.7) < 1e-6);
});

test('samplePatrolPose reverses facing yaw when returning along a ping-pong path', () => {
  const curve = new THREE.CatmullRomCurve3(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(10, 0, 0)],
    false
  );
  const pos = new THREE.Vector3();
  const tan = new THREE.Vector3();

  const yawOut = samplePatrolPose(curve, 0.5, 1, true, pos, tan);
  assert.ok(Math.abs(pos.x - 5) < 0.05);
  assert.ok(Math.abs(yawOut - Math.PI / 2) < 1e-3);

  const yawBack = samplePatrolPose(curve, 1.5, 1, true, pos, tan);
  assert.ok(Math.abs(pos.x - 5) < 0.05);
  assert.ok(Math.abs(yawBack + Math.PI / 2) < 1e-3);
});

test('all 7 landmarks and camera presets are uniquely defined', () => {
  assert.equal(LANDMARK_PLACEMENTS.length, 7);
  assert.equal(new Set(LANDMARK_PLACEMENTS.map((l) => l.id)).size, 7);
  for (const landmark of LANDMARK_PLACEMENTS) {
    assert.ok(CAMERA_PRESETS[landmark.id], `Missing camera preset for ${landmark.id}`);
  }
  assert.ok(
    CAMERA_PRESETS.overview &&
      CAMERA_PRESETS.lagoon &&
      CAMERA_PRESETS.playground &&
      CAMERA_PRESETS['shop-house']
  );
  assert.ok(ANIMAL_PATROLS.length >= 5);
  for (const patrol of ANIMAL_PATROLS) {
    assert.ok(
      patrol.speed > 0 && patrol.speed <= 0.06,
      `Patrol ${patrol.id} speed ${patrol.speed} should remain gentle (<= 0.06)`
    );
  }
});
