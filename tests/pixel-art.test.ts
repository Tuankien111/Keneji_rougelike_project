import assert from 'node:assert/strict';
import test from 'node:test';
import { NearestFilter, OrthographicCamera, Scene } from 'three';
import type { WebGLRenderer, WebGLRenderTarget } from 'three';
import { pixelArt, pixelCamera } from '../src/view/art-mode';
import { createPixelRenderer, pixelSize } from '../src/view/pixel-renderer';
import { cameraControls, defaultCamera } from '../src/game/config';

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
