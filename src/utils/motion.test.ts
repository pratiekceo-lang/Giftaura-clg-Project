import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScrollProgress,
  calculateParallaxOffset,
  getStaggerDelay,
} from './motion';

test('calculateScrollProgress clamps ratio between 0 and 1 and handles short pages', () => {
  assert.equal(calculateScrollProgress(0, 2000, 1000), 0);
  assert.equal(calculateScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(calculateScrollProgress(1200, 2000, 1000), 1);
  assert.equal(calculateScrollProgress(-50, 2000, 1000), 0);
  assert.equal(calculateScrollProgress(0, 800, 1000), 0);
});

test('calculateParallaxOffset scales smoothly with scroll progress and caps at max shift', () => {
  assert.deepEqual(calculateParallaxOffset(0, 600, 40), { translateY: 0, scale: 1 });
  assert.deepEqual(calculateParallaxOffset(300, 600, 40), { translateY: 20, scale: 1.0275 });
  assert.deepEqual(calculateParallaxOffset(900, 600, 40), { translateY: 40, scale: 1.055 });
});

test('getStaggerDelay multiplies cleanly and clamps at maxDelayMs', () => {
  assert.equal(getStaggerDelay(0, 65, 360), 0);
  assert.equal(getStaggerDelay(3, 65, 360), 195);
  assert.equal(getStaggerDelay(10, 65, 360), 360);
});
