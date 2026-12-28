import { MathUtils, OrthographicCamera, Plane, Raycaster, Vector2, Vector3 } from 'three';
import { arenaConfig, defaultCamera, phoneCamera } from '../game/config';
import type { CameraSettings } from '../game/config';
import type { GroundPoint } from '../game/contracts';

// Centre the axis when the whole range already fits on screen.
function keepInside(value: number, min: number, max: number) {
  return min > max ? (min + max) / 2 : MathUtils.clamp(value, min, max);
}

export function createArenaCamera(canvas: HTMLCanvasElement) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  const settings: CameraSettings = { ...defaultCamera };
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const raycaster = new Raycaster();
  const cursor = new Vector2();
  const intersection = new Vector3();
  let aspect = 1;
  let bounds = arenaConfig;
  const right = new Vector3();
  const up = new Vector3();
  const view = { zoom: 1, x: 0, y: 0 };

  function fit() {
    const azimuth = MathUtils.degToRad(settings.azimuth);
    const { halfWidth, halfDepth } = bounds;
    const cos = Math.abs(Math.cos(azimuth));
    const sin = Math.abs(Math.sin(azimuth));
    const spanX = halfWidth * cos + halfDepth * sin + 1.55;
    const spanY = (halfWidth * sin + halfDepth * cos) * Math.sin(MathUtils.degToRad(settings.elevation)) + 1.5;
    return { spanX, spanY, halfSpan: Math.max(spanX / aspect, spanY) * (100 / settings.zoom) };
  }

  // Pan by offsetting the frustum so the viewing angle, prop clearance and ray casts stay the same.
  function updateFrustum() {
    const halfSpan = fit().halfSpan / view.zoom;
    const lift = 0.57;
    camera.left = view.x - halfSpan * aspect;
    camera.right = view.x + halfSpan * aspect;
    camera.top = view.y + halfSpan + lift;
    camera.bottom = view.y - halfSpan + lift;
    camera.updateProjectionMatrix();
  }

  function updateCamera() {
    const azimuth = MathUtils.degToRad(settings.azimuth);
    const elevation = MathUtils.degToRad(settings.elevation);
    const distance = 42;
    const horizontal = distance * Math.cos(elevation);
    camera.position.set(horizontal * Math.sin(azimuth), distance * Math.sin(elevation),
      horizontal * Math.cos(azimuth));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    updateFrustum();
  }

  updateCamera();

  return {
    camera,
    setBounds(next = arenaConfig) {
      bounds = next;
      updateCamera();
    },
    resize(width: number, height: number) {
      aspect = width / height;
      updateCamera();
    },
    configure(next: CameraSettings) {
      Object.assign(settings, next);
      updateCamera();
    },
    // Passing no point restores the full arena. `amount` is the share of the remaining distance to cover.
    follow(point: GroundPoint | null, inset = 0, amount = 1) {
      const next = { zoom: 1, x: 0, y: 0 };
      if (point) {
        const { spanX, spanY, halfSpan } = fit();
        const halfHeight = halfSpan / phoneCamera.zoom;
        const halfWidth = halfHeight * aspect;
        const covered = halfHeight * inset;
        right.setFromMatrixColumn(camera.matrixWorld, 0);
        up.setFromMatrixColumn(camera.matrixWorld, 1);
        next.zoom = phoneCamera.zoom;
        next.x = keepInside(right.x * point.x + right.z * point.z, halfWidth - spanX, spanX - halfWidth);
        next.y = keepInside(up.x * point.x + up.z * point.z - covered,
          halfHeight - spanY - 2 * covered, spanY - halfHeight);
      }
      if (next.zoom === view.zoom && next.x === view.x && next.y === view.y) return;
      for (const key of ['zoom', 'x', 'y'] as const) {
        const gap = next[key] - view[key];
        view[key] = amount >= 1 || Math.abs(gap) < 0.001 ? next[key] : view[key] + gap * amount;
      }
      updateFrustum();
    },
    screenToWorldDirection(right: number, down: number): GroundPoint {
      const yaw = MathUtils.degToRad(settings.azimuth);
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      return { x: right * cos + down * sin, z: -right * sin + down * cos };
    },
    projectPointer(clientX: number, clientY: number): GroundPoint | null {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      cursor.set((clientX - rect.left) / rect.width * 2 - 1, 1 - (clientY - rect.top) / rect.height * 2);
      if (Math.abs(cursor.x) > 1 || Math.abs(cursor.y) > 1) return null;
      raycaster.setFromCamera(cursor, camera);
      if (!raycaster.ray.intersectPlane(ground, intersection)) return null;
      const { x, z } = intersection;
      if (Math.abs(x) > bounds.halfWidth || Math.abs(z) > bounds.halfDepth) return null;
      return { x, z };
    },
  };
}
