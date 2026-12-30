import assert from 'node:assert/strict';
import test from 'node:test';
import { NearestFilter, OrthographicCamera, Scene } from 'three';
import type { WebGLRenderer, WebGLRenderTarget } from 'three';
import { pixelArt, pixelCamera } from '../src/view/art-mode';
import { createPixelRenderer, pixelSize } from '../src/view/pixel-renderer';
import { cameraControls, defaultCamera } from '../src/game/config';
import { auraSize, paintAura } from '../src/view/pixel-aura';
import { paintPortrait, portraitSize } from '../src/view/pixel-portrait';

test('pixel view is separate from the classic simulation and uses supported sliders', () => {
  assert.equal(pixelArt, false);
  assert.notEqual(pixelCamera, defaultCamera);
  for (const key of Object.keys(cameraControls) as (keyof typeof cameraControls)[]) {
    const { min, max } = cameraControls[key];
    assert.ok(pixelCamera[key] >= min && pixelCamera[key] <= max);
  }
});

test('logical screen preserves aspect across rotations, respects small screens and caps ultrawide views', () => {
  for (const edge of [192, 288, 384]) {
    for (const [w, h] of [[1102, 653], [390, 844], [844, 260], [3440, 880], [150, 120]]) {
      const size = pixelSize(w, h, edge);
      const rotated = pixelSize(h, w, edge);
      assert.deepEqual([size.width, size.height], [rotated.height, rotated.width]);
      assert.ok(size.width <= w && size.height <= h && Math.max(size.width, size.height) <= 960);
      assert.ok(Math.min(size.width, size.height) <= edge);
      assert.ok(Math.abs(size.width * h - size.height * w) <= Math.max(w, h) / 2);
    }
  }
  assert.deepEqual(pixelSize(1024, 576, 288), { width: 512, height: 288 });
});

test('render pass uses nearest sampling and restores the screen even when a scene throws', () => {
  const world = new Scene();
  const view = new OrthographicCamera();
  let current: WebGLRenderTarget | null = null;
  const draws: boolean[] = [];
  let fail = false;
  const display = createPixelRenderer({
    setRenderTarget(target: WebGLRenderTarget | null) { current = target; },
    render(scene: Scene) {
      draws.push(scene === world);
      if (scene === world) {
        assert.ok(current?.depthTexture);
        assert.equal(current.width, 512);
        assert.equal(current.texture.magFilter, NearestFilter);
        if (fail) throw new Error('scene unavailable');
      } else assert.equal(current, null);
    },
  } as unknown as WebGLRenderer);
  display.resize(1024, 576, 288);
  display.render(world, view);
  assert.deepEqual(draws, [true, false]);
  fail = true;
  assert.throws(() => display.render(world, view), /scene unavailable/);
  assert.equal(current, null);
  display.dispose();
});

test('portrait gives every form its own artwork, moves the arms and keeps a clear margin', () => {
  const { width, height, top, foot } = portraitSize;
  const seen = new Set<string>();
  function paint(form: Parameters<typeof paintPortrait>[1]['form'], left: readonly [number, number], blink = false) {
    const bytes = new Uint8Array(width * height * 4);
    paintPortrait(bytes, { form, hands: [left, [20, 50]], breath: 1, sway: 0, blink });
    let floor = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!bytes[4 * (y * width + x) + 3]) continue;
        assert.ok(x > 0 && x < width - 1 && y > 0, 'Artwork touches the texture edge');
        floor = y;
      }
    }
    assert.ok(Math.abs(floor - foot - top) <= 1, 'Soles should meet the ground line');
    return Buffer.from(bytes).toString('base64');
  }
  for (const form of [undefined, 'fire', 'wind', 'grass', 'ice', 'earth', 'storm'] as const) seen.add(paint(form, [-18, 54]));
  assert.equal(seen.size, 7);
  assert.ok(!seen.has(paint(undefined, [-10, 44])));
  assert.ok(!seen.has(paint(undefined, [-18, 54], true)));
});

test('element particles animate for every form, repeat exactly and leave the face clear', () => {
  const { width, height, center, ground } = auraSize;
  function paint(form: Parameters<typeof paintAura>[1], frame: number) {
    const bytes = new Uint8Array(width * height * 4);
    paintAura(bytes, form, frame);
    return bytes;
  }
  assert.ok(paint(undefined, 5).every(value => value === 0));
  for (const form of ['fire', 'wind', 'grass', 'ice', 'earth', 'storm'] as const) {
    const frames = new Set<string>();
    for (let frame = 0; frame < 120; frame++) {
      const bytes = paint(form, frame);
      frames.add(Buffer.from(bytes).toString('base64'));
      for (let rise = 48; rise < 66; rise++) {
        for (let x = -8; x <= 12; x++) assert.equal(bytes[4 * ((ground - rise) * width + center + x) + 3], 0, form + ' covers the face');
      }
    }
    assert.ok(frames.size > 30, form + ' should keep moving');
    assert.deepEqual(paint(form, 7), paint(form, 7));
  }
});
