import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampTransform,
  computeCroppedDimensions,
  applyPaperCleanPixelFilter,
  rgbToHex,
} from './canvasProcessor';

test('clampTransform enforces safe crop, rotation, and enhancement ranges', () => {
  const clamped = clampTransform({
    cropTop: 60,
    cropBottom: 50,
    cropLeft: -5,
    cropRight: 10,
    rotation: 25,
    brightness: 300,
    contrast: 10,
    paperClean: 150,
  });

  assert.equal(clamped.cropTop, 45);
  assert.equal(clamped.cropBottom, 35); // 45 + 35 = 80 max combined crop
  assert.equal(clamped.cropLeft, 0);
  assert.equal(clamped.cropRight, 10);
  assert.equal(clamped.rotation, 10);
  assert.equal(clamped.brightness, 180);
  assert.equal(clamped.contrast, 50);
  assert.equal(clamped.paperClean, 100);
});

test('computeCroppedDimensions calculates accurate crop window and aspect ratio', () => {
  const rect = computeCroppedDimensions(1920, 2560, {
    cropTop: 10,
    cropBottom: 10,
    cropLeft: 5,
    cropRight: 5,
    rotation: 0,
    brightness: 100,
    contrast: 100,
    paperClean: 0,
  });

  assert.equal(rect.sx, 96);
  assert.equal(rect.sy, 256);
  assert.equal(rect.sw, 1728);
  assert.equal(rect.sh, 2048);
  assert.ok(Math.abs(rect.aspectRatio - 1728 / 2048) < 0.0001);
});

test('applyPaperCleanPixelFilter whitens gray paper shadows while preserving colored bones and black ink', () => {
  // Pixel 0: Gray paper shadow (190, 188, 185) -> should brighten toward ~248
  // Pixel 1: Black leader line (35, 35, 35) -> should stay dark or slightly darker
  // Pixel 2: Colored Netter blue bone (65, 130, 195) -> should remain untouched
  const pixels = new Uint8ClampedArray([
    190, 188, 185, 255,
    35, 35, 35, 255,
    65, 130, 195, 255,
  ]);

  applyPaperCleanPixelFilter(pixels, 80);

  assert.ok(pixels[0] > 215, `expected paper R > 215, got ${pixels[0]}`);
  assert.ok(pixels[1] > 215, `expected paper G > 215, got ${pixels[1]}`);
  assert.ok(pixels[4] <= 35, `expected black ink R <= 35, got ${pixels[4]}`);
  assert.equal(pixels[8], 65);
  assert.equal(pixels[9], 130);
  assert.equal(pixels[10], 195);
});

test('rgbToHex formats valid 6-digit hex strings', () => {
  assert.equal(rgbToHex(248, 250, 252), '#f8fafc');
  assert.equal(rgbToHex(0, 128, 255), '#0080ff');
});
