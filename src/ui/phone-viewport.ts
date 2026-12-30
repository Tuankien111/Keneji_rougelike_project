// Measured on Chrome 159 for iPhone in landscape.
const addressBar = 62;
const widestToolbar = 80;

type Screen = { width: number; height: number };

// Chrome moved its landscape toolbar to the right edge but still reserves that space at the bottom.
// Every viewport unit is short by the toolbar size, while the same strip on the right is covered.
export function misplacedToolbar(area: Screen, screen: Screen, userAgent: string) {
  const version = /iPhone.*CriOS\/(\d+)/.exec(userAgent)?.[1];
  if (!version || Number(version) < 159 || area.width <= area.height) return 0;
  const missing = Math.min(screen.width, screen.height) - addressBar - area.height;
  return missing > 0 && missing <= widestToolbar ? missing : 0;
}

export function coveredWidth(area: Screen, screen: Screen, toolbar: number) {
  const sideInset = Math.max(0, (Math.max(screen.width, screen.height) - area.width) / 2);
  return Math.max(0, toolbar - sideInset);
}
