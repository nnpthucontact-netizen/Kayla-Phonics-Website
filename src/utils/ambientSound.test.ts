import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AMBIENT_VOLUME,
  IslandAmbientAudioEngine,
  clampMasterVolume,
  computeBreezeFilterCutoff,
  createNoiseBufferSamples,
  getIslandChimeNote,
} from './ambientSound';

test('getIslandChimeNote cycles cleanly across phrase steps including negative indices', () => {
  const first = getIslandChimeNote(0);
  const wrapped = getIslandChimeNote(12);
  assert.ok(first !== null);
  assert.deepEqual(first, wrapped);
  assert.equal(getIslandChimeNote(2), null);
  assert.ok(getIslandChimeNote(-1) !== null);
});

test('computeBreezeFilterCutoff stays within gentle lowpass bounds', () => {
  for (let t = 0; t <= 20; t += 0.5) {
    const hz = computeBreezeFilterCutoff(t);
    assert.ok(hz >= 230 && hz <= 490, `cutoff ${hz} out of expected [230, 490] range`);
  }
  assert.equal(computeBreezeFilterCutoff(Number.NaN), computeBreezeFilterCutoff(0));
});

test('createNoiseBufferSamples produces normalized finite samples within [-1, 1]', () => {
  const samples = createNoiseBufferSamples(512);
  assert.equal(samples.length, 512);
  let nonZeroCount = 0;
  for (let i = 0; i < samples.length; i++) {
    const val = samples[i];
    assert.ok(Number.isFinite(val), 'sample must be finite');
    assert.ok(val >= -1 && val <= 1, `sample ${val} out of [-1, 1]`);
    if (Math.abs(val) > 0.0001) nonZeroCount++;
  }
  assert.ok(nonZeroCount > 400, 'noise buffer should contain varied audio samples');
});

test('clampMasterVolume clamps values safely to [0, 1]', () => {
  assert.equal(clampMasterVolume(-0.5), 0);
  assert.equal(clampMasterVolume(1.8), 1);
  assert.equal(clampMasterVolume(0.45), 0.45);
  assert.equal(clampMasterVolume(Number.POSITIVE_INFINITY), DEFAULT_AMBIENT_VOLUME);
});

test('IslandAmbientAudioEngine safely handles headless environment without Web Audio', async () => {
  const engine = new IslandAmbientAudioEngine();
  assert.equal(engine.isPlaying(), false);
  const started = await engine.start();
  assert.equal(started, false);
  assert.equal(engine.isPlaying(), false);
  engine.stop();
  engine.dispose();
  assert.equal(engine.isPlaying(), false);
});
