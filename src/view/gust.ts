import { strokeBuilder } from './element-stroke';

// Local +Y follows the feather. Leave a clear centreline between the two air currents.
export function gustGeometry(fan = false) {
  const shape = strokeBuilder('wind');
  const length = fan ? 3.25 : 4.16;
  for (const sign of [-1, 1]) {
    shape.add(20, fan ? .87 : 1, (t, edge) => {
      const theta = sign * (fan ? 0 : 3.5 * t - .7);
      const arc = Math.sin(Math.PI * t);
      const r = sign * arc * (fan ? .055 : .26 + .29*t) + sign * arc * .11 * edge;
      return [Math.cos(theta)*r, -t*length, Math.sin(theta)*r];
    });
  }
  shape.add(10, .94, (t, edge) => [(.092*edge-.046)*Math.sin(Math.PI*t), -t*length, 0]);
  return shape.finish();
}
