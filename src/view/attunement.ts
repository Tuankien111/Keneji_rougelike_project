import {
  Color, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  OrthographicCamera, RingGeometry, Scene, Vector3,
} from 'three';
import type { WebGLRenderer } from 'three';
import type { Playable } from '../game/elements';
import { simulationConfig } from '../game/config';
import { pixelArt } from './art-mode';
import { createKeneji } from './keneji';
import { pixelAttunementScene } from './pixel-attunement';
import { createWings } from './wings';

export function attunementScene() {
  if (pixelArt) return pixelAttunementScene();

  const scene = new Scene();
  scene.background = new Color(0x0a191f);
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.set(0, 3.4, 8);
  camera.lookAt(0, 1, 0);
  const key = new DirectionalLight(0xffe4bd, 3.1);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0x64ffea, 4);
  rim.position.set(2, 4, -3);
  const figure = new Group();
  const body = createKeneji(new Vector3(0.56,0.997,0.465));
  const wings = createWings();
  figure.add(body.root, wings.root);
  scene.add(figure, key, rim, new HemisphereLight(0xdfffff, 0x617899, 1.6));

  const ink = new MeshBasicMaterial({ color: 0x68f9cd, side: DoubleSide });
  const muted = new MeshBasicMaterial({ color: 0x28616b, side: DoubleSide });
  const ring = (radius: number, width: number, material = ink) => {
    const mesh = new Mesh(new RingGeometry(radius - width, radius, 96), material);
    mesh.rotation.x = Math.PI / 2;
    scene.add(mesh);
    return mesh;
  };
  const watch = ring(0.116, 0.034);
  figure.add(watch);
  watch.position.set(0.12, 1.23, 0.62);
  watch.rotation.x = -0.58;
  const disc = ring(0.92, 0.012);
  const rimDisc = ring(1.01, 0.042, muted);
  const pulse = ring(0.91, 0.025);
  const head = new Vector3(0.863, 1.704, 0.572);
  return (renderer: Pick<WebGLRenderer, 'domElement' | 'render'>, form: Playable | undefined, elapsed: number, t: number) => {
    const { clientWidth, clientHeight } = renderer.domElement;
    const half = 1.76 * Math.max(1, 1.64 * clientHeight / clientWidth);
    camera.top = half;
    camera.bottom = -half;
    camera.right = half * clientWidth / clientHeight;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const progress = form ? Math.min(1, elapsed / 0.78) : 0;
    const ease = progress * progress * (3 - 2 * progress);
    ink.color.setHex(form === 'grass' ? 0xbaff62 : form === 'earth' ? 0xffa23d : form === 'storm' ? 0xffd878 : form === 'ice' ? 0x67ccff : form === 'fire' ? 0xff7336 : 0x68f9cd);
    rim.color.copy(ink.color);
    figure.position.x = disc.position.x = rimDisc.position.x = pulse.position.x = -camera.right * 0.48;
    const turn = form === 'wind' ? 0 : form === 'storm' ? 0.14 : 0.4;
    figure.rotation.y = 0.4 + (turn - 0.4) * ease + 0.1 * Math.sin(t * 1.5) + ease * Math.PI * 2;
    figure.position.y = (form === 'wind' ? ease * 0.21 : 0) + Math.sin(t * 3.1) * 0.025;
    wings.root.visible = form === 'wind';
    // Pull back during the turn so the deployed wings stay inside the watch preview.
    figure.scale.setScalar(1 - (form === 'wind' ? 0.34 : form === 'earth' ? 0.18 : 0.08) * ease);
    wings.root.scale.set(ease, ease * 0.76, ease);
    wings.root.position.y = 0.26;
    wings.update(t);
    const lift = Math.min(1, elapsed * 3) * (1 - ease);
    watch.visible = lift > 0.8;
    body.pose(head, -0.16, 0.06, 0, 0, form === 'storm' && progress > 0.44, lift,
      progress > 0.44 ? form : undefined, undefined, t / simulationConfig.stepSeconds);
    pulse.visible = !!form && progress < 1;
    pulse.position.y = progress * 2.6;
    pulse.scale.setScalar(0.8 + 0.48 * Math.sin(Math.PI * progress));
    renderer.render(scene, camera);
  };
}
