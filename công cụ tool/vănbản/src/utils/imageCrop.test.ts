import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isFullImageCrop,
  moveCropRect,
  normalizeDragRect,
  resizeCropRect,
  toPixelCrop,
} from './imageCrop';

test('normalizeDragRect handles reverse drags, clamping, and minimum size', () => {
  const reverse = normalizeDragRect(0.8, 0.7, 0.2, 0.3);
  assert.ok(Math.abs(reverse.x - 0.2) < 1e-6);
  assert.ok(Math.abs(reverse.y - 0.3) < 1e-6);
  assert.ok(Math.abs(reverse.width - 0.6) < 1e-6);
  assert.ok(Math.abs(reverse.height - 0.4) < 1e-6);

  // Tiny accidental drag near bottom-right enforces minimum size inside [0, 1]
  const tiny = normalizeDragRect(0.99, 0.99, 1.2, 1.1, 0.05);
  assert.ok(tiny.width >= 0.05);
  assert.ok(tiny.height >= 0.05);
  assert.ok(tiny.x + tiny.width <= 1.000001);
  assert.ok(tiny.y + tiny.height <= 1.000001);
});

test('moveCropRect keeps dimensions fixed and clamps to image bounds', () => {
  const moved = moveCropRect({ x: 0.5, y: 0.5, width: 0.3, height: 0.2 }, 0.4, -0.8);
  assert.ok(Math.abs(moved.x - 0.7) < 1e-6);
  assert.ok(Math.abs(moved.y - 0) < 1e-6);
  assert.equal(moved.width, 0.3);
  assert.equal(moved.height, 0.2);
});

test('resizeCropRect resizes from each corner without inverting or overflowing', () => {
  const base = { x: 0.2, y: 0.2, width: 0.4, height: 0.4 };

  const nw = resizeCropRect(base, 'nw', -0.1, -0.1);
  assert.ok(Math.abs(nw.x - 0.1) < 1e-6);
  assert.ok(Math.abs(nw.y - 0.1) < 1e-6);
  assert.ok(Math.abs(nw.width - 0.5) < 1e-6);
  assert.ok(Math.abs(nw.height - 0.5) < 1e-6);

  // Pulling SE handle past NW edge clamps to minimum fraction instead of inverting
  const seClamped = resizeCropRect(base, 'se', -0.9, -0.9, 0.05);
  assert.equal(seClamped.x, 0.2);
  assert.equal(seClamped.y, 0.2);
  assert.ok(Math.abs(seClamped.width - 0.05) < 1e-6);
  assert.ok(Math.abs(seClamped.height - 0.05) < 1e-6);
});

test('toPixelCrop converts normalized bounds to valid integer pixels within image dimensions', () => {
  const px = toPixelCrop({ x: 0.25, y: 0.5, width: 0.5, height: 0.25 }, 800, 400);
  assert.deepEqual(px, { sx: 200, sy: 200, sw: 400, sh: 100 });

  const edge = toPixelCrop({ x: 0.99, y: 0.99, width: 0.2, height: 0.2 }, 100, 100);
  assert.ok(edge.sx + edge.sw <= 100);
  assert.ok(edge.sy + edge.sh <= 100);
  assert.ok(edge.sw >= 1 && edge.sh >= 1);
});

test('isFullImageCrop distinguishes full selection from partial region', () => {
  assert.equal(isFullImageCrop({ x: 0, y: 0, width: 1, height: 1 }), true);
  assert.equal(isFullImageCrop({ x: 0.1, y: 0.1, width: 0.8, height: 0.8 }), false);
});
