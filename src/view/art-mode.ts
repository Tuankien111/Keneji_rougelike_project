// Select art when creating the scene. Headless simulations keep the original path.
export const pixelArt = typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('art') !== 'classic';

export const pixelCamera = { azimuth: 0, elevation: 49, zoom: 92 };
