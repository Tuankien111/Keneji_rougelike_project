export const simulationConfig = {
  stepSeconds: 1 / 60,
  maxFrameSeconds: 0.1,
};

export const silkSlow = { speedMultiplier: .75, ticks: Math.round(1.5 / simulationConfig.stepSeconds) };

export const wardenRing = { inner: 2.4, outer: 5.6 };

// Metres on XZ. Ground and the entity origin are at Y = 0.
export const arenaConfig = {
  halfWidth: 13,
  halfDepth: 10,
  spawn: { x: 0, z: 0 },
};

export const districtConfig = { ...arenaConfig, halfWidth: 17, halfDepth: 13 };

export const cameraControls = {
  azimuth: { label: 'Xoay', min: -180, max: 180, initial: 22, unit: '°' },
  elevation: { label: 'Độ nghiêng', min: 30, max: 78, initial: 55, unit: '°' },
  zoom: { label: 'Thu phóng', min: 75, max: 150, initial: 100, unit: '%' },
} as const;

export type CameraSettings = Record<keyof typeof cameraControls, number>;

// Phones show the whole arena. A zoom above 1 magnifies it and follows the player.
// Portrait controls cover the lower part of the field.
export const phoneCamera = { zoom: 1, portraitInset: 0.3, easeSeconds: 0.14 };

export const defaultCamera: CameraSettings = {
  azimuth: cameraControls.azimuth.initial,
  elevation: cameraControls.elevation.initial,
  zoom: cameraControls.zoom.initial,
};
