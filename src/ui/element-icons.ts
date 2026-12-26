import type { Playable } from '../game/elements';

export const upcoming = { grass: 'Cỏ', earth: 'Đất' } as const;
export type DialElement = Playable | keyof typeof upcoming;

function repeat(count: number, shape: string) {
  return Array.from({ length: count }, (_, i) =>
    `<g transform="rotate(${360 * i / count} 32 32)">${shape}</g>`).join('');
}

function mirror(shape: string) {
  return shape + `<g transform="translate(64 0) scale(-1 1)">${shape}</g>`;
}

// All six crests share a 64-unit grid. Open spaces keep the inner details
// legible at the size of a button, even with a bright rim.
const crests: Record<DialElement, string> = {
  fire: `<path fill-rule="evenodd" d="M30 2C35 13 50 15 46 33Q52 29 51 23C66 44 48 58 34 60
    C47 53 50 42 40 32Q40 38 36 40C40 29 30 27 31 18C27 26 17 28 19 39Q15 37 14 33
    C10 45 16 55 26 59C0 52 4 28 19 19Q16 26 20 28C20 17 32 14 30 2Z"/>
    <path d="M30 58C9 49 28 38 29 31Q36 38 32 46Q38 44 40 39C44 49 38 55 33 58
    Q36 52 31 49Q28 52 30 58Z"/>`,
  wind: mirror(`<path d="M5 8Q4 32 26 36L30 42C16 40 0 30 5 8Z"/>
    <path d="M11 10Q16 24 29 27L27 33Q9 28 11 10ZM19 14L30 21L29 24Q21 22 19 14Z"/>
    <path d="M7 37Q14 42 25 44L28 49Q15 48 7 37Z"/>`) +
    `<path d="M32 4L36 14L32 21L28 14ZM32 27L36 35L32 41L28 35ZM32 43L37 51L32 61L27 51Z"/>`,
  storm: `<path d="M33 3H48L35 25L55 21L18 62L28 34L10 38Z"/>
    <path d="M3 31L22 11L9 29ZM61 31L40 53L54 33Z" opacity=".8"/>`,
  ice: repeat(6, `<path d="M32 2L36 10L32 14L28 10Z"/>
    <path d="M22 12L32 18L42 12L40 18L34 22L32 28L30 22L24 18Z"/>`) +
    `<path fill-rule="evenodd" d="M32 22L41 27L41 37L32 42L23 37L23 27ZM32 27L28 30V34L32 37L36 34V30Z"/>`,
  grass: mirror(`<path d="M3 21Q29 23 29 45L12 29L27 48Q6 48 3 21Z"/>
    <path d="M10 47Q24 51 29 51L31 56Q19 56 10 47Z"/>`) +
    `<path d="M32 2Q51 21 35 32L32 13L29 32Q13 21 32 2ZM32 36L35 53L32 62L29 53Z"/>`,
  earth: `<path fill-rule="evenodd" d="M32 3L60 34L32 61L4 34ZM32 11L11 34L32 54L53 34Z"/>
    <path d="M15 34L32 16L49 34L40 29L34 34L29 25L24 33ZM18 38L29 31L33 38L40 33L46 37L32 50Z"/>`,
};

export function elementIcon(key: DialElement) {
  return `<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${crests[key]}</svg>`;
}
