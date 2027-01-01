import type { GameState } from '../game/contracts';
import type { Form } from '../game/elements';
import { simulationConfig } from '../game/config';
import { specialConfig } from '../game/special';
import { dragonSkill, fireMana, holdThreshold } from '../modules/casting';
import { elementIcon } from './element-icons';
import { ultiNames, usesMana } from '../modules/ulti';
import { natureSkill } from '../modules/fighter';
import { isSpecialFlying } from '../modules/player';
import type { PlayerEntity } from '../modules/player';
import { gustReady, readyFeathers, windDashReady } from '../modules/wind';

export type SkillState = { locked: boolean; until: number; poor: boolean };
type Skill = 'primary' | 'secondary' | 'dash' | 'omega' | 'zone';

/** Mirror the rules that reject each command. Brief stagger and Dash lockouts stay hidden so buttons do not flicker. */
export function skillStates(player: PlayerEntity, state: GameState): Record<Skill, SkillState> {
  const tick = state.tick + 1;
  const ready = (): SkillState => ({ locked: false, until: 0, poor: false });
  const skills = { primary: ready(), secondary: ready(), dash: ready(), omega: ready(), zone: ready() };
  const { primary, secondary, dash, omega, zone } = skills;
  const { wing, caster, fighter, energy } = player;
  if (!player.dash.readyTicks.some(readyTick => readyTick <= tick)) dash.until = Math.min(...player.dash.readyTicks);

  if (wing) {
    const empty = !readyFeathers(wing);
    // The Dash tornado does not spend a feather.
    primary.locked = empty && !windDashReady(player, tick) && !gustReady(wing);
    omega.locked = empty;
    secondary.locked = !wing.feathers.some(feather => feather.phase !== 'back');
  } else if (caster) {
    const fire = player.hero?.form === 'fire';
    secondary.locked = caster.pressed !== null && tick - caster.pressed >= holdThreshold;
    secondary.until = caster.secondary;
    secondary.poor = fire && energy < fireMana.rain;
    omega.until = caster.ultimate;
    omega.poor = !caster.ring && energy < (fire ? fireMana.ring : dragonSkill.mana);
    omega.locked = !fire && !!state.frost;
    zone.until = caster.zoneReady;
    zone.poor = energy <= 0;
    zone.locked = fire || (!!state.frost && !player.training);
    if (caster.zone !== null) primary.locked = secondary.locked = omega.locked = true;
  } else if (fighter) {
    const busy = !!(fighter.rush || fighter.quake || fighter.storm);
    primary.locked = secondary.locked = omega.locked = busy;
    dash.locked = !!(fighter.rush || fighter.quake);
    secondary.until = fighter.secondary;
    omega.until = fighter.ultimate;
    secondary.poor = fighter.nature && energy < natureSkill.vineMana;
    omega.poor = fighter.nature && energy < natureSkill.mana;
  } else {
    const hammer = player.hammerState;
    const flying = isSpecialFlying(player, tick);
    omega.locked = flying || hammer !== 'held';
    // Thunder can lunge to a hammer on the ground, or queue the lunge while it flies out.
    primary.locked = flying || hammer === 'returning' || (hammer !== 'held' && !player.hero);
    // A grounded hammer can always be recalled.
    secondary.locked = flying || hammer === 'outbound' || hammer === 'returning';
    if (hammer === 'held') secondary.until = player.nextThrowTick;
    omega.poor = energy < specialConfig.cost;
  }
  const { ulti } = player;
  if (ulti) {
    zone.until = ulti.ready;
    zone.poor = usesMana(player) && energy <= 0;
    zone.locked = (!!ulti.cast && !player.training) || isSpecialFlying(player, tick) || player.hammerState !== 'held' ||
      !!(fighter?.rush || fighter?.quake || fighter?.storm);
    if (ulti.channel !== null) primary.locked = secondary.locked = omega.locked = zone.locked = true;
  }
  for (const skill of Object.values(skills)) if (skill.until <= tick) skill.until = 0;
  return skills;
}

export function createSkillPad(pad: HTMLElement) {
  const views = (['primary', 'secondary', 'dash', 'omega', 'zone'] as const).map(name => {
    const node = pad.querySelector<HTMLElement>(`[data-pad="${name}"], [data-skill="${name}"]`)!;
    const timer = node.querySelector<HTMLElement>('.pad-timer');
    return { name, node, timer, until: 0, span: 1, look: '', text: '' };
  });
  let form: Form | undefined;
  return {
    update(player: PlayerEntity, state: GameState) {
      pad.toggleAttribute('data-zone', !!player.hero);
      if (player.hero && player.hero.form !== form) {
        form = player.hero.form;
        const button = pad.querySelector<HTMLElement>('[data-pad="zone"]')!;
        button.setAttribute('aria-label', 'F · ' + ultiNames[form]);
        button.querySelector('svg')!.outerHTML = elementIcon(form);
      }
      const skills = skillStates(player, state);
      for (const view of views) {
        const { locked, until, poor } = skills[view.name];
        const left = until - state.tick;
        if (until !== view.until) {
          view.until = until;
          view.span = Math.max(1, left);
        }
        const cooling = !locked && until > 0;
        const look = (locked ? 'locked' : cooling ? 'cooling' : '') + (poor ? ' poor' : '');
        if (look !== view.look) {
          view.look = look;
          view.node.dataset.look = look;
        }
        if (!cooling) continue;
        view.node.style.setProperty('--done', (1 - left / view.span).toFixed(3));
        const seconds = left * simulationConfig.stepSeconds;
        const text = seconds > 1 ? String(Math.ceil(seconds)) : seconds.toFixed(1).replace('.', ',');
        if (view.timer && text !== view.text) view.timer.textContent = view.text = text;
      }
    },
  };
}
