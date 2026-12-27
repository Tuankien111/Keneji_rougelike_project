import { Sprite, SpriteMaterial } from 'three';
import type { Group } from 'three';

// Offsetting the sprites in the camera plane keeps the bar above horns and armor at steep angles.
export function enemyHealth(root: Group, name: string, y: number, offset: number, width = 1.56, tint = 0xff6658) {
  function layer(label: string, color: number, size: number, height: number, order: number) {
    const sprite = new Sprite(new SpriteMaterial({ color, depthTest: false, depthWrite: false }));
    sprite.name = name + ' health ' + label;
    sprite.renderOrder = order;
    sprite.position.y = y;
    sprite.center.y = .5 - offset / height;
    sprite.scale.set(size, height, 1);
    root.add(sprite);
    return sprite;
  }
  const track = layer('track', 0x1a1822, width + .12, .24, 10);
  const fill = layer('fill', tint, width, .14, 11);
  return {
    update(fraction: number) {
      track.visible = fill.visible = fraction > 0;
      if (!fill.visible) return;
      fill.scale.x = width * fraction;
      fill.center.x = .5 / fraction;
    },
    dispose() {
      track.material.dispose();
      fill.material.dispose();
    },
  };
}
