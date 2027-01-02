import { fighterEffects } from './fighter-effects';
import { createSpellView } from './spells';
import { createUltiView } from './ulti';
import { createWings } from './wings';
import {
  BoxGeometry, BufferGeometry, Group, LineBasicMaterial, LineLoop, Mesh, MeshBasicMaterial, RingGeometry,
  Shape, ShapeGeometry, Vector3,
} from 'three';
import type { SpecialLanding } from '../game/special';
import { getHammer } from '../game/hammer';
import type { HitArea } from '../game/contracts';
import type { ActiveMelee } from '../modules/attacks';
import type { PlayerEntity } from '../modules/player';
import type { EntityView } from './entities';
import { combatMotion, playerHurt } from './impact';
import { lightning, thunderGold } from './lightning';
import { createKeneji } from './keneji';
import { createSpecialPlayerEffects } from './special';
import { pixelArt } from './art-mode';
import { createCrystalForm } from './crystal-form';
import { createPixelHero } from './pixel-hero';
import type { PixelHeroAction } from './pixel-hero';

type Pose = [x: number, y: number, z: number, yaw: number, lean: number, drop: number];

const ready: Pose = [0.88, 1.14, 0.37, 0, 0, 0];
const touchdown: Pose = [0.29, 0.28, 0.89, 0.04, 0.49, 0.26];
const dash: Pose = [0.74, 0.88, -0.69, 0.16, 0.44, 0.16];
const windup: Record<ActiveMelee['kind'], Pose> = {
  1: [-1.06, 1.29, 0.04, -0.63, -0.08, 0.03],
  2: [1.35, 1.2, -0.31, 0.85, -0.13, 0.07],
  3: [0.12, 2.46, -0.5, 0.09, -0.28, 0.04],
  'dash-strike': [0.09, 2.24, 0.24, 0, -0.13, 0.03],
};

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

function mix(from: Pose, to: Pose, t: number): Pose {
  const ratio = ease(t);
  return [
    from[0] + (to[0] - from[0]) * ratio,
    from[1] + (to[1] - from[1]) * ratio,
    from[2] + (to[2] - from[2]) * ratio,
    from[3] + (to[3] - from[3]) * ratio,
    from[4] + (to[4] - from[4]) * ratio,
    from[5] + (to[5] - from[5]) * ratio,
  ];
}

function attackPose(melee: ActiveMelee, elapsed: number): Pose {
  const { area, impactTick, lastSampleTick, durationTicks } = melee.profile;
  let contact: Pose;
  let finish: Pose;
  if (area.shape === 'circle') {
    contact = [area.center.x, 0.32, area.center.z, 0.05, 0.42, 0.25];
    finish = [area.center.x, 0.32, area.center.z, 0, 0.36, 0.22];
  } else if (melee.kind === 3) {
    contact = [area.from.x, 0.62, area.from.z, 0.03, 0.18, 0.08];
    finish = [area.to.x, 0.4, area.to.z, 0.08, 0.56, 0.19];
  } else {
    const side = melee.kind === 1 ? 1 : -1;
    contact = [area.from.x, 0.92, area.from.z, -side * 0.52, 0.13, 0.04];
    finish = [area.to.x, 0.79, area.to.z, side * 0.64, 0.27, 0.1];
  }

  const raised = Math.floor(impactTick * 0.57);
  if (elapsed <= raised) return mix(ready, windup[melee.kind], elapsed / raised);
  if (elapsed < impactTick) return mix(windup[melee.kind], contact, (elapsed - raised) / (impactTick - raised));
  if (elapsed <= lastSampleTick) return mix(contact, finish, (elapsed - impactTick) / (lastSampleTick - impactTick));
  return mix(finish, ready, (elapsed - lastSampleTick) / (durationTicks - 1 - lastSampleTick));
}

function meleeShape(area: HitArea) {
  const shape = new Shape();
  if (area.shape === 'circle') {
    shape.absarc(area.center.x, -area.center.z, area.radius, 0, 2 * Math.PI, false);
  } else {
    const angle = Math.atan2(area.from.z - area.to.z, area.to.x - area.from.x);
    shape.absarc(area.from.x, -area.from.z, area.radius, angle + Math.PI / 2, angle + 3 * Math.PI / 2, false);
    shape.absarc(area.to.x, -area.to.z, area.radius, angle - Math.PI / 2, angle + Math.PI / 2, false);
  }
  return {
    fill: new ShapeGeometry(shape, 24),
    border: new BufferGeometry().setFromPoints(shape.getPoints(24)),
  };
}

export function createPlayerView(player: PlayerEntity): EntityView {
  const root = new Group();
  const stance = new Group();
  const keneji = createKeneji(undefined, pixelArt);
  const pixelHero = keneji.hands && createPixelHero(keneji.root, keneji.hands);
  const wings = player.wing ? createWings() : undefined;
  if (wings) root.add(wings.root);
  const effects = player.fighter ? fighterEffects(player.fighter.nature, keneji.vineGrip) : undefined;
  if (effects) root.add(effects.root);
  const spells = player.caster ? createSpellView(player.hero?.form === 'ice') : undefined;
  if (spells) root.add(spells.root);
  const ulti = player.ulti ? createUltiView(player.ulti.form) : undefined;
  if (ulti) root.add(ulti.root);
  const trail = new Group();
  const special = createSpecialPlayerEffects();
  root.add(stance, trail, special.root);
  stance.add(keneji.root);
  if (pixelHero) {
    root.add(pixelHero.root);
    stance.add(pixelHero.body);
  }
  const crystalForm = pixelHero && player.hero?.form === 'ice'
    ? createCrystalForm() : undefined;
  if (crystalForm) stance.add(crystalForm.root);

  const gold = new MeshBasicMaterial({ color: 0xffe6ae });
  const dashInk = new MeshBasicMaterial({ color: 0x61ffda, transparent: true, opacity: 0.72, depthWrite: false });
  const primaryInk = new MeshBasicMaterial({ color: 0xffd384, transparent: true, depthWrite: false });
  const areaInk = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const edgeInk = new LineBasicMaterial({ transparent: true, depthWrite: false });
  const geometries: BufferGeometry[] = [];

  function ring(parent: Group, radius: number, thickness: number, material: MeshBasicMaterial) {
    const geometry = new RingGeometry(radius - thickness, radius, 48);
    geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.023;
    parent.add(mesh);
    return mesh;
  }

  if (!pixelHero) ring(stance, 0.57, 0.035, gold);
  const arrowShape = new Shape();
  arrowShape.moveTo(-0.14, -0.53);
  arrowShape.lineTo(0.14, -0.53);
  arrowShape.lineTo(0, -0.78);
  const arrowGeometry = new ShapeGeometry(arrowShape);
  geometries.push(arrowGeometry);
  const arrow = new Mesh(arrowGeometry, gold);
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.y = 0.025;
  stance.add(arrow);
  const primaryRing = ring(stance, 0.78, 0.058, primaryInk);
  const dashRing = ring(root, 0.83, 0.082, dashInk);

  for (const x of [-0.33, 0, 0.33]) {
    const length = x === 0 ? 1.85 : 1.16;
    const shape = new BoxGeometry(x === 0 ? 0.11 : 0.075, 0.02, length);
    geometries.push(shape);
    const streak = new Mesh(shape, dashInk);
    streak.position.set(x, 0.036, -0.42 - length / 2);
    trail.add(streak);
  }

  const meleeMarker = new Group();
  stance.add(meleeMarker);
  const shapes = new Map<HitArea, ReturnType<typeof meleeShape>>();
  const emptyFill = new BufferGeometry();
  const emptyBorder = new BufferGeometry();
  const fill = new Mesh(emptyFill, areaInk);
  const border = new LineLoop(emptyBorder, edgeInk);
  for (const mesh of [fill, border]) {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.033;
    meleeMarker.add(mesh);
  }
  border.position.y += 0.003;
  const smash = player.hero?.form === 'storm' ? lightning(meleeMarker, 'lightning-landing') : undefined;
  const head = new Vector3();

  return {
    root,
    update(_entity, state) {
      const dashing = player.damageTakenMultiplier === 0;
      const flying = !!player.specialFlight && state.tick < player.specialFlight.landingTick;
      stance.visible = !flying || !!pixelHero;
      const staggered = state.tick < player.staggerUntilTick;
      const still = combatMotion?.matches ?? false;
      const hurt = playerHurt(player, state.timeSeconds)?.fade ?? 0;
      keneji.setHurt(hurt);
      spells?.update(player, state);
      ulti?.update(player, state, still);
      special.update(player, state);
      dashRing.visible = dashing;
      trail.visible = dashing && !still;
      const dashYaw = Math.atan2(player.dash.direction.x, player.dash.direction.z) - player.facing;
      trail.rotation.y = dashYaw;
      const hasHammer = !player.fighter && !player.caster && !wings && player.hammerState === 'held';
      if (wings) {
        const t = still ? 0 : state.timeSeconds;
        stance.position.y = 0.29 + 0.08 * Math.sin(t * 3.8);
        wings.update(t, player.wing, player, state.tick);
      }
      primaryRing.visible = wings ? player.wing?.pressed != null : hasHammer && player.primaryPressedTick !== null;
      primaryInk.opacity = player.primaryHeld ? 0.94 : 0.46;

      const melee = hasHammer ? player.melee : null;
      stance.rotation.y = melee ? melee.facing - player.facing : dashing ? dashYaw : 0;
      meleeMarker.visible = melee !== null;
      if (smash) smash.root.visible = false;
      let pose: Pose = dashing || flying ? dash : ready;
      const moving = player.movement.x !== 0 || player.movement.z !== 0;
      const stride = dashing || flying ? 0.85 : moving && !melee && !staggered
        ? Math.sin(state.timeSeconds * (player.primaryHeld ? 8 : 14)) : 0;
      if (hasHammer && !flying && !dashing && !melee && (!still || pixelHero)) {
        for (const effect of state.entities.values()) {
          if (effect.kind !== 'special-landing') continue;
          const age = state.timeSeconds - (effect as SpecialLanding).createdAt;
          if (age < 0.24) pose = mix(touchdown, ready, Math.max(0, (age - 0.08) / 0.16));
        }
      }
      if (player.primaryHeld) {
        const spin = state.timeSeconds * 17;
        pose = [0.26 + Math.cos(spin) * 0.91, 1.82, Math.sin(spin) * 0.91, 0.06, 0.04, 0.08];
      } else if (staggered) {
        pose = [0.72, 0.86, -0.25, -0.16, -0.22, 0.19];
      }
      if (melee) {
        const { area, impactTick, lastSampleTick, durationTicks } = melee.profile;
        let shape = shapes.get(area);
        if (!shape) {
          shape = meleeShape(area);
          shapes.set(area, shape);
        }
        const elapsed = state.tick - melee.startTick;
        pose = attackPose(melee, elapsed);
        if (smash && melee.kind === 'dash-strike' && area.shape === 'circle' && elapsed >= impactTick) {
          smash.root.position.set(area.center.x, .065, area.center.z);
          smash.erupt(state.timeSeconds, area.radius, (elapsed-impactTick)/(durationTicks-impactTick), still);
        }
        const active = elapsed >= impactTick && elapsed <= lastSampleTick;
        const decay = (durationTicks - elapsed) / (durationTicks - lastSampleTick);
        fill.geometry = shape.fill;
        border.geometry = shape.border;
        const color = thunderGold;
        areaInk.color.setHex(color);
        edgeInk.color.setHex(color);
        areaInk.opacity = active ? 0.22 : elapsed < impactTick ? 0.08 : 0.15 * decay;
        edgeInk.opacity = active ? 0.86 : elapsed < impactTick ? 0.48 : 0.68 * decay + 0.1;
      }
      head.set(pose[0], pose[1] + (still || melee || dashing || flying ? 0 : stride * 0.036), pose[2]);
      const hook = player.caster?.hook;
      const fighter = player.fighter;
      if (fighter?.storm) {
        const { start, facing } = fighter.storm;
        stance.rotation.y = facing - player.facing + (state.tick - start) * Math.PI / 15;
      } else if (fighter?.pose && !dashing) stance.rotation.y = fighter.pose.facing - player.facing;
      if (hook && !dashing) stance.rotation.y = hook.facing - player.facing;
      const charging = player.caster?.pressed != null || player.caster?.zone != null || player.ulti?.channel != null ||
        (fighter?.nature && fighter.pressed != null && state.tick - fighter.pressed >= 10);
      keneji.pose(head, pose[3], pose[4], pose[5], still || wings ? 0 : stride, hasHammer && !flying, 0,
        player.hero?.form, player.caster?.pose, state.tick, charging, !!state.frost, hook, fighter, player.armor === 0);

      if (pixelHero) {
        const form = player.hero?.form;
        const cast = player.caster?.pose;
        const flourish = fighter?.pose;
        const thrown = getHammer(state);
        let action: PixelHeroAction = 'ready';
        if (flying) action = 'flight';
        else if (dashing || flourish?.move === 'rush') action = 'dash';
        else if (staggered) action = 'hurt';
        else if (melee) {
          const elapsed = state.tick - melee.startTick;
          action = elapsed < melee.profile.impactTick ? 'windup'
            : melee.kind === 3 || melee.kind === 'dash-strike' ? 'slam' : 'strike';
        } else if (flourish) {
          const windup = state.tick - flourish.start < flourish.duration * 0.26;
          if (flourish.move === 'quake') action = keneji.root.position.y > 0.12 ? 'flight' : 'land';
          else if (flourish.move === 'guard') action = 'guard';
          else if (windup) action = 'windup';
          else action = flourish.move === 'slam' || flourish.move === 'shatter' ? 'slam' : 'strike';
        } else if (hook) action = 'strike';
        else if (cast && state.tick - cast.start < 21) {
          action = state.tick - cast.start < 5 ? 'windup' : cast.type === 'slam' ? 'slam' : 'strike';
        } else if (player.primaryHeld) action = 'windup';
        else if (charging || fighter?.pressed != null || player.wing?.pressed != null) action = 'guard';
        else if (thrown?.phase === 'outbound' && state.timeSeconds - thrown.phaseStartedAt < 0.18) action = 'strike';
        else if (player.wing && (state.tick - player.wing.flap < 12 || state.tick < player.wing.nextShot)) action = 'strike';
        else if (pose[5] > 0.06) action = 'land';

        const walks = action === 'ready' || action === 'guard' || (action === 'windup' && player.primaryHeld);
        pixelHero.update({
          form,
          frost: !!state.frost,
          broken: form === 'earth' && player.armor === 0,
          action,
          gait: still || !moving || !walks ? 0 :
            Math.floor(state.timeSeconds * (player.primaryHeld ? 10 : 18)) % 8,
          movementYaw: Math.atan2(player.movement.x, player.movement.z),
          hurt: Math.ceil(hurt * 3),
          gripMask: form === 'earth' || form === 'ice' ? 3 :
            (hasHammer && !flying) || form === 'grass' || form === 'fire' ? 2 : 0,
          lift: keneji.root.position.y + (flying ? 0.45 : 0),
        });
        if (crystalForm) {
          const shown = crystalForm.update(player, state, still);
          crystalForm.hurt(hurt);
          pixelHero.body.visible = pixelHero.root.visible = keneji.root.visible = shown < .25;
        }
      }
      effects?.update(player, state);
    },
    dispose() {
      effects?.dispose();
      spells?.dispose();
      ulti?.dispose();
      wings?.dispose();
      keneji.dispose();
      pixelHero?.dispose();
      crystalForm?.dispose();
      special.dispose();
      smash?.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const { fill, border } of shapes.values()) {
        fill.dispose();
        border.dispose();
      }
      emptyFill.dispose();
      emptyBorder.dispose();
      for (const material of [gold, dashInk, primaryInk, areaInk, edgeInk]) material.dispose();
    },
  };
}
