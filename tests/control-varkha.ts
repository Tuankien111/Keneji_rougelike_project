import { getBoss } from '../src/game/boss';
import type { GroundPoint } from '../src/game/contracts';
import type { createSimulation } from '../src/game/simulation';
import { getPlayer } from '../src/modules/player';

const still = { x: 0, z: 0 };

function unit(x: number, z: number): GroundPoint {
  const length = Math.hypot(x, z);
  return length > 0 ? { x: x / length, z: z / length } : still;
}

export function fightVarkha(sim: ReturnType<typeof createSimulation>, fighting: () => boolean) {
  const player = () => getPlayer(sim.state)!;
  const enemy = () => getBoss(sim.state)!;
  let specialAt: number | null = null;
  let lockedSide = 1;
  let lastLane: string | undefined;
  let dashedWave: string | null = null;
  while (sim.state.tick < 60 * 125 && fighting()) {
    const { pose, telegraphs } = enemy();
    const p = player();
    const tick = sim.state.tick;
    const now = sim.state.timeSeconds;
    const toBoss = unit(enemy().position.x - p.position.x, enemy().position.z - p.position.z);
    const distance = Math.hypot(enemy().position.x - p.position.x, enemy().position.z - p.position.z);
    const towardMiddle = unit(-p.position.x, -p.position.z);
    const tangent = { x: -toBoss.z, z: toBoss.x };
    const axis = !pose.exposedCore && pose.attack === 'charge' && pose.stage === 'locked'
      ? pose.direction : toBoss;
    const right = { x: axis.z, z: -axis.x };
    const towardArena = right.x * towardMiddle.x + right.z * towardMiddle.z;
    const lane = telegraphs.find((zone) => zone.attack === 'charge' && zone.area.shape === 'capsule');
    const echo = telegraphs.find((zone) => zone.id.endsWith('-echo'));
    const ring = telegraphs.find((zone) => zone.area.shape === 'annulus' && zone.state === 'active');
    const nearWall = Math.abs(p.position.x) > 10.1 || Math.abs(p.position.z) > 7.05;
    let direction: GroundPoint = still;
    let fire = false;
    let dash = false;

    if (pose.attack === 'charge' && (pose.stage === 'locked' || (pose.stage === 'striking' && !echo))) {
      if (lane && lastLane !== lane.id) {
        lockedSide = towardArena >= 0 ? 1 : -1;
        lastLane = lane.id;
      }
      direction = { x: pose.direction.z * lockedSide, z: -pose.direction.x * lockedSide };
    } else if (echo && now < echo.resolvesAt + 0.13) {
      direction = distance < 3.15 ? { x: -toBoss.x, z: -toBoss.z } : still;
    } else if (pose.attack === 'fissures' && pose.stage !== 'recovery') {
      const bias = distance > 3 ? 0.69 : distance < 1.45 ? -0.5 : 0.05;
      const side = nearWall && tangent.x * towardMiddle.x + tangent.z * towardMiddle.z < 0 ? -1 : 1;
      direction = unit(tangent.x * side + toBoss.x * bias, tangent.z * side + toBoss.z * bias);
    } else if (pose.attack === 'quake' && !pose.exposedCore) {
      if (ring && ring.area.shape === 'annulus' && dashedWave !== ring.id && distance < 11 &&
          ring.area.radius + p.radius >= distance - 0.35) {
        direction = toBoss;
        dash = true;
        dashedWave = ring.id;
      } else if (distance < 3.9) {
        direction = { x: -toBoss.x, z: -toBoss.z };
      } else if (distance > 4.2) {
        direction = toBoss;
      }
    } else {
      direction = distance > 1.55 ? toBoss : still;
      fire = distance <= 2.22 && (pose.stage === 'recovery' || pose.stage === 'staggered' || pose.stage === 'breaking');
    }

    let aim = enemy().position;
    if (pose.stage === 'breaking') {
      const range = (point: GroundPoint) => Math.hypot(point.x - p.position.x, point.z - p.position.z);
      const egg = [...sim.state.entities.values()].filter(e => e.kind === 'egg')
        .sort((a,b) => range(a.position) - range(b.position))[0];
      if (egg) {
        aim = egg.position;
        direction = range(aim) > 1.2 ? unit(aim.x - p.position.x, aim.z - p.position.z) : still;
        fire = range(aim) < 2.1;
        dash = range(aim) > 5 && now < pose.stageEndsAt - 0.55;
      }
    }
    sim.setAim(aim);
    sim.dispatch({ type: 'move', direction });
    if (dash) sim.dispatch({ type: 'dash' });
    if (specialAt !== null) {
      if (tick - specialAt >= 14) {
        sim.dispatch({ type: 'primary', phase: 'released', gesture: 'hold', aim });
        specialAt = null;
      }
    } else if (fire && p.energy >= 35 && pose.exposedCore &&
        pose.stageEndsAt - now > 0.68 && distance >= 0.15 && p.melee === null) {
      sim.dispatch({ type: 'primary', phase: 'pressed', aim });
      specialAt = tick;
    } else if (fire && tick % 7 === 0) {
      sim.dispatch({ type: 'primary', phase: 'pressed', aim });
      sim.dispatch({ type: 'primary', phase: 'released', gesture: 'tap', aim });
    }
    sim.step();
  }
}
