import {
  DoubleSide, Group, Mesh, MeshBasicMaterial, OctahedronGeometry, Path, RingGeometry, Shape, ShapeGeometry,
} from 'three';
import { getBoss } from '../game/boss';
import type { Attack, GameEntity, GameModule, GameState, GroundPoint } from '../game/contracts';
import type { SpecialLanding } from '../game/special';
import type { PlayerEntity } from '../modules/player';
import { lightning, thunderGold } from './lightning';
import { createCriticalMarks } from './critical-marks';
import { impactContact, impactKind } from './impact-contact';
import type { ImpactKind } from './impact-contact';

type BurstKind = ImpactKind | 'landing' | 'rupture' | 'quake' | 'rush' | 'shatter' | 'ice';
const styles = {
  ice:           { color: 0x41eaff, seconds: 0.27, reach: 1.24, height: 0.72, sparks: 8, dust: 0, bolts: 0, rings: 0 },
  rupture:       { color: 0xff65d7, seconds: 0.34, reach: 1.14, height: 1.58, sparks: 7, dust: 4, bolts: 3, rings: 1 },
  quake:         { color: 0xffad43, seconds: 0.44, reach: 2.12, height: 1.24, sparks: 8, dust: 5, bolts: 4, rings: 2 },
  rush:          { color: 0xff764e, seconds: 0.22, reach: 0.85, height: 0.64, sparks: 4, dust: 3, bolts: 0, rings: 0 },
  shatter:       { color: 0x94fff5, seconds: 0.54, reach: 2.31, height: 2.36, sparks: 8, dust: 5, bolts: 4, rings: 2 },
  tap:           { color: 0xffbd84, seconds: 0.18, reach: 0.63, height: 0.32, sparks: 4, dust: 0, bolts: 0, rings: 0 },
  cleave:        { color: 0xff9f61, seconds: 0.32, reach: 1.68, height: 1.19, sparks: 8, dust: 5, bolts: 2, rings: 1 },
  'dash-strike':  { color: 0xe0a8ff, seconds: 0.35, reach: 1.57, height: 0.62, sparks: 6, dust: 3, bolts: 2, rings: 2 },
  special:       { color: 0x79f8ff, seconds: 0.29, reach: 1.12, height: 0.72, sparks: 5, dust: 1, bolts: 3, rings: 0 },
  landing:       { color: thunderGold, seconds: 0.42, reach: 2.02, height: 0.61, sparks: 7, dust: 5, bolts: 4, rings: 2 },
  electric:      { color: 0x64f5ff, seconds: 0.22, reach: 0.84, height: 0.32, sparks: 0, dust: 0, bolts: 3, rings: 0 },
  stun:          { color: 0xffe266, seconds: 0.23, reach: 0.54, height: 0.22, sparks: 0, dust: 0, bolts: 0, rings: 1 },
  hurt:          { color: 0xff706b, seconds: 0.25, reach: 0.95, height: 0.47, sparks: 5, dust: 0, bolts: 0, rings: 0 },
} satisfies Record<BurstKind, object>;

const burstCapacity = 16;
const hurtSeconds = 0.4;
export const combatMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
export const electricStatusColor = 0x72dae4;
const directHitByTarget = new WeakMap<Readonly<GameEntity>, boolean>();
const hurtByPlayer = new WeakMap<PlayerEntity, { start: number; damage: number }>();

export function showsDirectHit(target: Readonly<GameEntity>) {
  return directHitByTarget.get(target) === true;
}

export function playerHurt(player: PlayerEntity, time: number) {
  const hit = hurtByPlayer.get(player);
  if (!hit || time - hit.start >= hurtSeconds) return undefined;
  return { damage: hit.damage, fade: 1 - (time - hit.start) / hurtSeconds };
}

// A jagged hollow fracture leaves the target visible at the centre.
function iceFracture() {
  const rim = new Shape(), core = new Path();
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    const r = i % 3 ? .38 : i % 2 ? .74 : 1;
    const inner = i % 3 ? .29 : .5;
    const x = Math.sin(angle), y = Math.cos(angle);
    if (i === 0) {
      rim.moveTo(0,r);
      core.moveTo(0,inner);
    } else {
      rim.lineTo(x*r,y*r);
      core.lineTo(-x*inner,y*inner);
    }
  }
  rim.closePath();
  core.closePath();
  rim.holes.push(core);
  return new ShapeGeometry(rim);
}

function boltShape() {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.39, 0.14);
  shape.lineTo(0.31, 0.02);
  shape.lineTo(0.76, 0.1);
  shape.lineTo(0.51, -0.07);
  shape.lineTo(1, -0.09);
  shape.lineTo(0.44, -0.15);
  shape.lineTo(0.57, 0);
  shape.lineTo(0.21, -0.066);
  shape.lineTo(0.27, 0.05);
  shape.closePath();
  return new ShapeGeometry(shape);
}

function ink(color = 0xffffff) {
  return new MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: DoubleSide });
}

export function createCombatImpacts(reducedMotion: () => boolean) {
  const root = new Group();
  root.name = 'combat-impacts';
  const diamond = new OctahedronGeometry(1);
  const arc = new RingGeometry(0.89, 1, 16, 1, 0.13, 1.36);
  const bolt = boltShape();
  const fracture = iceFracture();
  const pool = Array.from({ length: burstCapacity }, () => {
    const group = new Group();
    const tint = ink();
    const light = ink();
    const dustInk = ink(0xd7b698);
    const waveInk = ink();
    const shards = Array.from({ length: 8 }, (_, index) => {
      const shard = new Mesh(diamond, index % 3 === 0 ? light : tint);
      shard.name = 'Impact shard';
      return shard;
    });
    const dust = Array.from({ length: 5 }, () => new Mesh(diamond, dustInk));
    const bolts = Array.from({ length: 4 }, () => new Mesh(bolt, tint));
    const rings = Array.from({ length: 8 }, (_, index) => {
      const segment = new Mesh(arc, waveInk);
      segment.rotation.set(-Math.PI / 2, 0, index * Math.PI / 2 + (index >= 4 ? 0.22 : 0), 'YXZ');
      return segment;
    });
    const flash = new Mesh(diamond, light);
    const iceInk = ink(0x83faff);
    // Keep the thin fracture legible over an opaque ridge or pillar.
    iceInk.depthTest = false;
    const crack = new Mesh(fracture, iceInk);
    crack.renderOrder = 2;
    crack.name = 'Ice fracture';
    crack.rotation.x = -Math.PI / 2;
    crack.position.y = .48;
    group.add(...shards, ...dust, ...bolts, ...rings, flash, crack);
    group.visible = false;
    root.add(group);
    return {
      group, tint, light, dustInk, waveInk, shards, dust, bolts, rings, flash, crack,
      start: -Infinity, kind: 'tap' as BurstKind, strength: 1,
      bolt: undefined as ReturnType<typeof lightning> | undefined,
      target: undefined as GameEntity | undefined,
      elemental: false,
    };
  });

  const marks = createCriticalMarks();
  root.add(marks.root);
  let next = 0;
  let lastBlast = '';
  let rushAt = -Infinity;
  let shattered = false;
  let attack: Attack | undefined;
  const seenLandings = new WeakSet<GameEntity>();
  function emit(kind: BurstKind, at: GroundPoint, yaw: number, height: number, time: number, strength = 1, target?: GameEntity, elementColor?: number) {
    const burst = pool[next];
    next = (next + 1) % pool.length;
    burst.kind = kind;
    burst.group.name = kind;
    burst.strength = strength;
    burst.start = time;
    burst.group.position.set(at.x, height, at.z);
    burst.group.rotation.y = yaw;
    burst.target = target;
    if (target) burst.bolt ??= lightning(burst.group, 'lightning-strike');
    else if (burst.bolt) burst.bolt.root.visible = false;
    burst.elemental = !!elementColor || !!target || kind === 'ice';
    const color = target ? thunderGold : elementColor ?? styles[kind].color;
    burst.tint.color.setHex(color);
    burst.waveInk.color.setHex(color);
    burst.light.color.setHex(0xfff3db).lerp(burst.tint.color, 0.26);
  }

  function clear(player?: PlayerEntity) {
    if (player) hurtByPlayer.delete(player);
    attack = undefined;
    marks.clear();
    next = 0;
    lastBlast = '';
    rushAt = -Infinity;
    shattered = false;
    for (const burst of pool) {
      burst.start = -Infinity;
      burst.target = undefined;
      if (burst.bolt) burst.bolt.root.visible = false;
      burst.group.visible = false;
    }
  }

  const observer: GameModule = {
    reset() { clear(); },
    // This observer runs before damage receivers. Hit events arrive synchronously from the receiver.
    command(command) {
      attack = command.type === 'attack' ? command.attack : undefined;
    },
    step() {
      attack = undefined;
    },
    event(event, { state }) {
      if (event.type !== 'hit' || event.attackId.startsWith('venom-')) return;
      const target = state.entities.get(event.targetId);
      if (!target) return;
      if (event.critical && target.kind !== 'player') marks.show(event, target, state.timeSeconds);
      const source = state.entities.get(event.sourceId);
      const melee = source?.kind === 'player' ? (source as PlayerEntity).melee : undefined;
      const kind = impactKind(event, target, melee);
      directHitByTarget.set(target, !!kind && kind !== 'electric' && kind !== 'stun');
      if (!kind) return;
      const sample = attack?.id === event.attackId && attack.sourceId === event.sourceId ? attack : undefined;
      const incoming = state.entities.get(event.attackId)?.position ?? source?.position;
      const contact = impactContact(target, sample, incoming);
      const height = kind === 'stun' ? 0.08 : kind === 'electric' ? 0.65 : target.kind === 'target' ? 0.94 : target.kind === 'boss' ? 1.18 : 0.62;
      if (source?.kind === 'player' && (source as PlayerEntity).hero?.form === 'ice' &&
        event.damage > 0 && /^(left|right|ridge|slam|dragon):/.test(event.attackId)) {
        const power = event.damage < 20 ? .68 : event.damage < 50 ? 1 : 1.36;
        emit('ice', target.position, contact.yaw, height, state.timeSeconds, power);
        return;
      }
      const form = source?.kind === 'player' ? (source as PlayerEntity).hero?.form : undefined;
      // Pyro draws its own flame strokes, and a burning enemy already wears its ring.
      if (form === 'fire' && /^(bolt|arrow|rain|wave|burn):/.test(event.attackId)) return;
      const color = event.damage <= 0 ? undefined :
        source?.kind === 'charger' ? 0xff3447 : source?.kind === 'shooter' ? 0xffbe27 :
        form === 'grass' ? 0xb5e738 : form === 'wind' ? 0x65efbe : undefined;
      const strength = kind === 'electric' || kind === 'stun' ? 1 : 0.63 + 0.37 * Math.min(1, event.damage / 20);
      // Legacy arenas equip Mijonia without an elemental loadout. Status ticks,
      // blocked hits and the debug clear must never call down a sky bolt.
      const storm = source?.kind === 'player' && ((source as PlayerEntity).hero?.form ?? 'storm') === 'storm';
      const strike = storm && event.damage > 0 && kind !== 'electric' && kind !== 'hurt' &&
        !event.attackId.startsWith('test-clear-');
      emit(kind, strike ? target.position : contact, contact.yaw, height, state.timeSeconds, strength,
        strike ? target : undefined, color);
      if (kind === 'hurt') {
        hurtByPlayer.set(target as PlayerEntity, { start: state.timeSeconds, damage: event.damage });
      }
    },
  };

  // Play the impact at the actual strike, even when Keneji dodges. Never alter the telegraph.
  function bossImpacts(state: GameState, still: boolean) {
    const boss = getBoss(state);
    if (!boss) return;
    const now = state.timeSeconds;
    const strength = boss.pose.phase === 2 ? 1.15 : 1;
    const venom = boss.pose.phase === 2 ? 0xcd56ff : 0xb4ff19;
    if (boss.pose.stage === 'breaking' && !shattered) {
      emit('shatter', boss.position, boss.facing, 1.1, now, 1, undefined, venom);
      shattered = true;
    }
    for (const zone of boss.telegraphs) {
      if (zone.state !== 'active') continue;
      if (zone.area.shape === 'capsule') {
        if (zone.attack === 'charge' && !still && now - rushAt >= 0.075) {
          emit('rush', zone.area.from, boss.facing, 0.12, now, strength, undefined, venom);
          rushAt = now;
        }
      } else if (lastBlast !== zone.id && zone.area.shape === 'circle') {
        lastBlast = zone.id;
        emit(zone.attack === 'fissures' ? 'rupture' : 'quake', zone.area.center, 0, 0.05, now, strength, undefined, venom);
      }
    }
  }

  function update(state: GameState) {
    const { entities, timeSeconds } = state;
    const still = reducedMotion();
    marks.update(state, still);
    bossImpacts(state, still);
    // A landing can miss every target and still touch the floor. It gets a ground effect of its own.
    for (const entity of entities.values()) {
      if (entity.kind !== 'special-landing' || seenLandings.has(entity)) continue;
      const landing = entity as SpecialLanding;
      seenLandings.add(landing);
      emit('landing', landing.position, landing.facing, 0, landing.createdAt);
    }
    for (const burst of pool) {
      const { group, kind, start, strength, tint, light, dustInk, waveInk, flash, rings, shards, bolts, dust } = burst;
      const style = styles[kind];
      const age = (timeSeconds - start) / style.seconds;
      group.visible = age >= 0 && age < 1;
      if (!group.visible) {
        burst.target = undefined;
        if (burst.bolt) burst.bolt.root.visible = false;
        continue;
      }
      if (burst.target && burst.bolt) {
        const { x, z } = burst.target.position;
        group.position.set(x, group.position.y, z);
        burst.bolt.strike(timeSeconds, age, still, kind !== 'tap');
      }
      const fade = 1 - age;
      const eruption = kind === 'rupture' || kind === 'shatter' || kind === 'quake';
      const travel = still ? 0.24 : 1 - fade ** 3;
      const reach = style.reach * strength;
      const height = group.position.y;
      tint.opacity = 0.92 * fade;
      light.opacity = 0.95 * fade;
      dustInk.opacity = 0.34 * fade ** 1.5;
      waveInk.opacity = (kind === 'landing' ? 0.56 : 0.79) * fade;

      const ice = kind === 'ice';
      burst.crack.visible = ice;
      burst.crack.material.opacity = fade * (strength < 1 ? .7 : 1);
      if (ice) {
        burst.crack.scale.setScalar(reach * (.62 + .62 * travel));
        light.color.setHex(0xeaffff);
      }
      flash.visible = kind !== 'landing' && kind !== 'stun' && kind !== 'electric';
      flash.scale.set(0.21, kind === 'cleave' ? 0.57 : eruption ? 0.78 : 0.28, 0.18).multiplyScalar(strength * (0.46 + 0.54 * fade));
      flash.rotation.z = kind === 'cleave' ? -0.26 : 0.34;
      if (ice) flash.scale.multiplyScalar(1.55);
      for (const [index, ring] of rings.entries()) {
        ring.visible = index < style.rings * 4;
        const radius = (0.36 + travel * reach) * (index < 4 ? 1 : 0.68);
        ring.position.set(0, 0.07 - height + index * 0.001, 0);
        ring.scale.set(radius * (kind === 'cleave' ? 0.61 : 1), radius, 1);
      }
      if (burst.elemental && !ice) {
        flash.scale.multiplyScalar(1.45);
        light.color.setHex(0xfff5d9);
      }
      const count = burst.elemental && !ice ? 7 : !ice || strength > 1 ? style.sparks : strength < 1 ? 3 : 5;
      for (const [index, shard] of shards.entries()) {
        shard.visible = index < (still ? Math.min(3, count) : count);
        if (!shard.visible) continue;
        const yaw = kind === 'cleave' ? (index - 3.5) * 0.37 : index * 2.4;
        const range = reach * travel * (0.45 + index % 3 * 0.23);
        const lift = style.height * Math.sin(eruption && !still ? age * Math.PI : travel * Math.PI * 0.86) * (0.57 + index % 4 * 0.12);
        shard.position.set(Math.sin(yaw) * range, lift - travel * height * 0.3, Math.cos(yaw) * range);
        shard.rotation.set(0.75, yaw, -0.52 + index % 3 * 0.44, 'YXZ');
        if (burst.elemental && !ice) {
          const a = index * 2 * Math.PI / count;
          const size = (.63 + .2 * (index % 3)) * strength * fade;
          const distance = size * .53 + .32 * travel;
          shard.position.set(Math.sin(a)*distance, .14*Math.cos(a*2), Math.cos(a)*distance);
          shard.rotation.set(-.24*Math.cos(a*2),a,0,'YXZ');
          shard.scale.set(.13*size,.13*size,.58*size);
          continue;
        }
        if (ice) {
          shard.rotation.x = 1.12;
          shard.scale.set(.11,.36,.09).multiplyScalar(strength * (.48 + .52*fade));
          continue;
        }
        shard.scale.set(eruption ? 0.115 : 0.057, (eruption ? 0.42 : kind === 'cleave' ? 0.34 : 0.23) * strength, eruption ? 0.105 : 0.049).multiplyScalar(0.4 + fade * 0.6);
      }
      for (const [index, particle] of dust.entries()) {
        particle.visible = !still && index < style.dust;
        if (!particle.visible) continue;
        const yaw = index * 2.4 + 0.6;
        const range = reach * (0.25 + 0.49 * travel) * (0.67 + index % 3 * 0.17);
        particle.position.set(Math.sin(yaw) * range, 0.11 + Math.sin(travel * Math.PI) * 0.18 - height, Math.cos(yaw) * range);
        particle.rotation.y = yaw + age;
        particle.scale.set(0.32, 0.16, 0.27).multiplyScalar(0.43 + travel * 0.75);
      }
      for (const [index, fork] of bolts.entries()) {
        fork.visible = !burst.target && kind !== 'landing' && index < style.bolts;
        if (!fork.visible) continue;
        const yaw = kind === 'cleave' ? -Math.PI / 2 + (index === 0 ? -0.46 : 0.55)
          : index * (Math.PI * 2 / style.bolts) + 0.56;
        const ground = kind === 'quake' || kind === 'landing' || kind === 'dash-strike' || kind === 'cleave';
        const offset = kind === 'landing' ? 0.44 + travel * 0.21 : 0;
        fork.rotation.set(ground ? -Math.PI / 2 : 0, yaw, ground ? 0 : (index - 1) * 0.97, 'YXZ');
        fork.position.set(Math.cos(yaw) * offset, ground ? 0.1 - height : 0.19, -Math.sin(yaw) * offset);
        const length = reach * (0.57 + 0.43 * travel) * (0.82 + index % 2 * 0.18);
        fork.scale.set(length, length * (kind === 'landing' ? 1.45 : 1), 1);
      }
    }

  }

  return { root, observer, update, clear };
}
