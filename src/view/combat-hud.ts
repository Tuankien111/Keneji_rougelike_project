import { type Kharvex, moves } from '../game/kharvex';
import { getCombatHealth, playerMaxHp } from '../game/combat';
import { type BossAttack, type BossEntity, type BossTelegraph } from '../game/boss';
import type { GameState } from '../game/contracts';
import type { RiftEnemy } from '../modules/rift-enemy';
import type { Shooter } from '../game/shooter';
import type { ChargerEntity } from '../modules/charger';
import { getPlayer } from '../modules/player';
import { attackOverlaps } from '../game/combat';
import { trapArea, type SpikeTrap } from '../modules/traps';
import type { PlayerEntity } from '../modules/player';
import { playerHurt } from './impact';

export interface CombatWarning {
  text: string;
  phase: 'preparing' | 'locked' | 'active';
}

const warningPriority = { preparing: 1, locked: 2, active: 3 };
const chargerWarnings = {
  windup: { text: 'Húc Giáp đang lấy đà', phase: 'preparing' },
  locked: { text: 'Húc Giáp đã khóa hướng', phase: 'locked' },
  charging: { text: 'Húc Giáp đang húc', phase: 'active' },
} satisfies Record<string, CombatWarning>;
const shooterWarnings = {
  aiming: { text: 'Gai Nhãn đang ngắm', phase: 'preparing' },
  locked: { text: 'Gai Nhãn đã khóa hướng', phase: 'locked' },
  volley: { text: 'Gai Nhãn đang bắn', phase: 'active' },
} satisfies Record<string, CombatWarning>;

const bossWarnings: Record<BossAttack, Record<BossTelegraph['state'], string>> = {
  acid: { interruptible: 'Varkha tụ axit', warning: 'Axit đã khóa hướng · Né ngang', active: 'Axit đang bay' },
  charge: { interruptible: 'Varkha lấy đà húc · Có thể ngắt', warning: 'Varkha đã khóa hướng húc', active: 'Varkha đang húc' },
  fissures: { interruptible: 'Varkha gọi đầu lâu', warning: 'Đầu lâu sắp trồi lên', active: 'Đầu lâu đang phun độc' },
  quake: { interruptible: 'Varkha giơ lưỡi hái', warning: 'Sắp có địa chấn độc', active: 'Vòng độc đang lan' },
};
const telegraphPhases = { interruptible: 'preparing', warning: 'locked', active: 'active' } as const;

/** Boss danger comes from the published telegraphs, so lingering fissures and the delayed blast still warn. */
export function getBossWarning(boss: Readonly<BossEntity>): CombatWarning | undefined {
  let warning: CombatWarning | undefined;
  for (const telegraph of boss.telegraphs) {
    const phase = telegraphPhases[telegraph.state];
    if (warning && warningPriority[phase] <= warningPriority[warning.phase]) continue;
    const echo = telegraph.attack === 'charge' && telegraph.id.endsWith('-echo');
    const text = echo ? (phase === 'active' ? 'Vòng nổ trễ đang nổ' : 'Vòng nổ trễ sắp nổ') : bossWarnings[telegraph.attack][telegraph.state];
    warning = { text, phase };
  }
  // Acid and fissure warnings end with their telegraphs even if the boss is still striking.
  const { stage, attack, interruptible } = boss.pose;
  if (!warning && attack && attack !== 'fissures' && attack !== 'acid' && (stage === 'windup' || stage === 'locked' || stage === 'striking')) {
    const state = stage === 'striking' ? 'active' : interruptible ? 'interruptible' : 'warning';
    warning = { text: bossWarnings[attack][state], phase: telegraphPhases[state] };
  }
  return warning;
}

export function getWarning(state: GameState, extra?: CombatWarning) {
  let warning = extra;
  for (const enemy of state.entities.values()) {
    let candidate: CombatWarning | undefined;
    if (enemy.kind === 'charger') {
      const phase = (enemy as ChargerEntity).phase.kind;
      if (phase === 'windup' || phase === 'locked' || phase === 'charging') candidate = chargerWarnings[phase];
    } else if (enemy.kind === 'shooter') {
      const { phase } = enemy as Shooter;
      if (phase === 'aiming' || phase === 'locked' || phase === 'volley') candidate = shooterWarnings[phase];
    } else if (enemy.kind === 'trap' && (enemy as SpikeTrap).warning) {
      const p = getPlayer(state);
      const trap = enemy as SpikeTrap;
      if (p && attackOverlaps(trapArea(trap), p)) {
        const text = trap.style === 'rail' ? 'Rời ray điện!' : trap.style === 'mine' ? 'Rời bãi mìn!' : 'Rời bẫy gai!';
        candidate = { text, phase: 'locked' };
      }
    } else if (enemy.kind === 'rift') {
      const { strike } = enemy as RiftEnemy;
      if (strike) candidate = { text: strike.warning, phase: strike.armored ? 'locked' : 'preparing' };
    } else if (enemy.kind === 'boss') {
      const duel = 'pose' in enemy ? undefined : enemy as Kharvex;
      if (!duel) candidate = getBossWarning(enemy as BossEntity);
      else if (duel.stage === 'molt') candidate = { text: 'Mọc cánh · Sắp tăng tốc', phase: 'preparing' };
      else if (duel.stage === 'leap' || duel.stage === 'volley')
        candidate = { text: 'Kiếm khí độc · Di chuyển liên tục · Kharvex đang bật khiên', phase: duel.stage === 'volley' ? 'active' : 'locked' };
      else if (duel.area) {
        const stage = duel.stage;
        const hint = stage === 'rift' ? 'Né ngang đường nứt'
          : stage === 'chop' ? 'Né cú bổ'
          : stage === 'bolt' || stage === 'cross' ? 'Chí mạng! Né ngang'
          : stage === 'rush' ? 'Né ngang'
          : stage === 'dive' ? 'Ra khỏi vòng địa chấn'
          : stage === 'pounce' ? 'Rời điểm đáp' : 'Vòng ra sau lưng';
        candidate = { text: moves[stage][0] + ' · ' + hint, phase: duel.travel > 0 ? 'active' : 'locked' };
      }
    }
    if (candidate && (!warning || warningPriority[candidate.phase] > warningPriority[warning.phase])) warning = candidate;
  }
  if (!warning && (getPlayer(state)?.webbedUntilTick ?? -1) >= state.tick)
    warning = { text: ([...state.entities.values()].some(e => e.kind === 'boss' && 'pose' in e) ? 'Dính axit' : 'Dính tơ') + ' · Chậm 25% · Vẫn Dash được', phase: 'preparing' };
  return warning;
}

/** Kharvex's lingering effects share the damage readout once the hit number clears. */
export function playerStatus(player: PlayerEntity, state: GameState) {
  const status: string[] = [];
  if (state.tick < (player.stunnedUntilTick ?? 0)) status.push('Choáng');
  const { wound } = player;
  if (wound && state.tick < wound.untilTick) status.push('Vết thương ×' + wound.stacks);
  const { toxin } = player;
  if (toxin && state.tick < toxin.untilTick) status.push('Độc ×' + toxin.stacks);
  if (state.timeSeconds < (player.slowUntil ?? 0)) status.push('Chậm');
  return status.join(' · ');
}

const damageFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

export function createCombatHud(hud: HTMLElement) {
  const hpBar = hud.querySelector<HTMLProgressElement>('#hp-bar')!;
  const hpReadout = hud.querySelector<HTMLOutputElement>('#hp-readout')!;
  const hpPanel = hud.querySelector<HTMLElement>('.hud-health')!;
  const hurtReadout = hud.querySelector<HTMLOutputElement>('#hurt-readout')!;
  const warningReadout = hud.querySelector<HTMLOutputElement>('#combat-warning')!;

  return {
    update(player: PlayerEntity, state: GameState, extraWarning?: CombatWarning) {
      const health = getCombatHealth(player);
      const max = health?.maxHp ?? playerMaxHp;
      const hp = health?.hp ?? max;
      if (hpBar.max !== max) hpBar.max = max;
      if (hpBar.value !== hp) hpBar.value = hp;
      const hpText = `${Math.ceil(hp)}/${max} HP`;
      if (hpReadout.value !== hpText) hpReadout.value = hpText;
      const hurt = playerHurt(player, state.timeSeconds);
      const damage = player.refillTick !== undefined ? 'Đòn chí tử · Sắp hồi đầy' : hurt?.damage ? `−${damageFormat.format(hurt.damage)} HP` : playerStatus(player, state);
      if (hurtReadout.value !== damage) hurtReadout.value = damage;
      hpPanel.toggleAttribute('data-hurt', !!hurt);
      const warning = getWarning(state, extraWarning);
      const label = player.training && player.minHp === undefined
        ? (player.wing ? 'Chuột phải để thu lông' : player.armor !== undefined ? 'Đánh trúng để hồi Giáp' : 'Mana đầy sau mỗi chiêu')
        : warning?.text ?? 'Chưa có đòn báo trước';
      const text = player.wing || player.fighter || player.hero?.form === 'fire' ? label.replace('Có thể ngắt', 'Né ngay') : label;
      if (warningReadout.value !== text) warningReadout.value = text;
      const phase = warning?.phase ?? '';
      if (warningReadout.dataset.phase !== phase) warningReadout.dataset.phase = phase;
    },
  };
}
