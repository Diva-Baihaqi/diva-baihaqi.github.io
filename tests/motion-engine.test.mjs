import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('parseMetricValue and formatMetricValue handle integers, suffixes, and decimals cleanly', () => {
  const { parseMetricValue, formatMetricValue } = require(path.join(ROOT, 'assets/js/motion.js'));

  const p230 = parseMetricValue('230+');
  assert.deepEqual(p230, { prefix: '', value: 230, decimals: 0, suffix: '+' });
  assert.equal(formatMetricValue(p230, 0), '0+');
  assert.equal(formatMetricValue(p230, 0.5), '115+');
  assert.equal(formatMetricValue(p230, 1), '230+');

  const pGpa = parseMetricValue('3.89');
  assert.deepEqual(pGpa, { prefix: '', value: 3.89, decimals: 2, suffix: '' });
  assert.equal(formatMetricValue(pGpa, 1), '3.89');
  assert.equal(formatMetricValue(pGpa, 0.5), '1.95');

  const p7 = parseMetricValue('7');
  assert.deepEqual(p7, { prefix: '', value: 7, decimals: 0, suffix: '' });
  assert.equal(formatMetricValue(p7, 1), '7');

  assert.equal(parseMetricValue('v1.0.0'), null);
});

test('computeTilt clamps 3D perspective angles strictly within [-maxDeg, maxDeg]', () => {
  const { computeTilt } = require(path.join(ROOT, 'assets/js/motion.js'));

  const center = computeTilt(0.5, 0.5, 4.5);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);

  const topLeft = computeTilt(0, 0, 4.5);
  assert.equal(topLeft.rotateX, 4.5);
  assert.equal(topLeft.rotateY, -4.5);

  const extreme = computeTilt(5, -5, 4.5);
  assert.ok(extreme.rotateX <= 4.5 && extreme.rotateX >= -4.5);
  assert.ok(extreme.rotateY <= 4.5 && extreme.rotateY >= -4.5);
});

test('computeMagneticOffset clamps button pull within [-maxPx, maxPx]', () => {
  const { computeMagneticOffset } = require(path.join(ROOT, 'assets/js/motion.js'));

  assert.deepEqual(computeMagneticOffset(0.5, 0.5, 5), { x: 0, y: 0 });
  const rightEdge = computeMagneticOffset(1, 0.5, 5);
  assert.equal(rightEdge.x, 5);
  assert.equal(rightEdge.y, 0);

  const clamped = computeMagneticOffset(3, -3, 5);
  assert.equal(clamped.x, 5);
  assert.equal(clamped.y, -5);
});

test('clampProgress sanitizes NaN and out-of-range values into [0, 1]', () => {
  const { clampProgress } = require(path.join(ROOT, 'assets/js/motion.js'));

  assert.equal(clampProgress(-0.5), 0);
  assert.equal(clampProgress(0.42), 0.42);
  assert.equal(clampProgress(1.8), 1);
  assert.equal(clampProgress(Number.NaN), 0);
});
