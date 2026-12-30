import { getKharvex, moves } from '../game/kharvex';
import { getPlayer } from '../modules/player';
import { bossBreakRatio, bossMaxHp, bossName, getBoss } from '../game/boss';
import type { BossAttack, BossEntity, BossResult } from '../game/boss';
import { getCombatHealth } from '../game/combat';
import type { GameState } from '../game/contracts';
import { getBossWarning } from '../view/combat-hud';

const attackNames: Record<BossAttack, string> = {
  acid: 'Phun axit · Né ngang',
  charge: 'Húc lưỡi hái độc',
  fissures: 'Đầu lâu độc',
  quake: 'Địa chấn độc',
};

function write(node: HTMLElement, value: string) {
  if (node.textContent !== value) node.textContent = value;
}

function describe(boss: BossEntity, state: GameState) {
  const { pose } = boss;
  const player = getPlayer(state);
  const acidFinished = pose.attack === 'acid' && !boss.telegraphs.some(zone => zone.attack === 'acid');
  if (!pose.attack || acidFinished) {
    const warning = getBossWarning(boss);
    if (warning) return warning.text;
    const tangled = ((player?.webbedUntilTick ?? -1) - state.tick) / 60;
    if (tangled > 0) return 'Dính axit · −25% tốc chạy · ' + tangled.toFixed(1) + ' s';
  }
  if (pose.exposedCore) return 'Lộ lõi · Áp sát phản công';
  if (pose.interruptible) {
    return player?.fighter || player?.wing || player?.hero?.form === 'fire' ? 'Lấy đà · Né ngang' : 'Lấy đà · Có thể ngắt';
  }
  if (pose.stage === 'breaking') return 'Ngủ đông';
  if (pose.stage === 'staggered') return 'Đã ngắt đòn';
  if (pose.stage === 'defeated') return 'Đã hạ gục';
  if (acidFinished) return 'Hồi chiêu';
  if (pose.attack) return attackNames[pose.attack] + (pose.guarded ? ' · Giáp chống choáng' : '');
  return 'Áp sát';
}

export function bossOverlay(result: BossResult, tick: number, hp: number, energy: number) {
  if (result === 'victory') return {
    title: 'Đã hạ Varkha', detail: `Keneji còn ${hp} HP và ${energy} năng lượng.`,
    primary: 'Tái đấu', status: 'Chiến thắng',
  };
  if (result === 'defeat') return {
    title: 'Keneji đã gục', detail: 'Né ngang vệt húc, chạy khỏi từng vòng nứt rồi chờ lõi mở sau sóng chấn động.',
    primary: 'Tái đấu', status: 'Thất bại',
  };
  if (tick === 0) return {
    title: bossName,
    detail: 'Né ngang khi vệt húc khóa hướng, rời dấu đầu lâu và Dash xuyên mép vòng độc. ' +
      'Phản công khi lõi mở. Khi Varkha còn 50% máu, phá 3 trứng trong 5 giây ngủ đông.',
    primary: 'Bắt đầu', status: 'Sẵn sàng',
  };
  return {
    title: 'Tạm dừng · Varkha', detail: 'Tiếp tục từ thời điểm đã dừng hoặc nhấn R để dựng lại trận.',
    primary: 'Tiếp tục', status: 'Tạm dừng',
  };
}

export function mountBossHud(viewport: HTMLElement) {
  document.body.dataset.encounter = 'boss';
  document.title = 'Keneji · Varkha';
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = 'Varkha · Trận trùm';
  const stage = viewport.closest<HTMLElement>('.stage')!;
  stage.setAttribute('aria-label', 'Trận Varkha 3D');
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;

  const guide = document.createElement('section');
  guide.className = 'tip boss-guide';
  guide.innerHTML = `<h3>Cách né đòn</h3>
    <ul>
      <li><strong>Húc.</strong> Ngắt bằng Dash-Strike khi viền còn đứt nét. Khi khóa hướng, né ngang. Pha 2 nổ trễ ở điểm dừng.</li>
      <li><strong>Nứt.</strong> Rời từng vòng độc trước khi vòng trong co hết.</li>
      <li><strong>Bổ.</strong> Ra ngoài vành độc hoặc Dash xuyên mép sóng. Phản công khi lõi mở sau 2–3 đợt sóng.</li>
    </ul>`;
  document.querySelector<HTMLElement>('.modes')!.after(document.querySelector<HTMLElement>('.actions')!, guide);

  return mountBossBar(viewport);
}

export function mountBossBar(viewport: HTMLElement) {
  const hud = document.createElement('section');
  hud.className = 'boss-hud';
  hud.setAttribute('aria-labelledby', 'boss-hud-name');
  hud.innerHTML = `
    <div class="boss-hud-heading">
      <h2 id="boss-hud-name">${bossName}</h2>
      <output class="boss-hud-phase">Pha 1 · Giáp nguyên</output>
    </div>
    <div class="boss-hud-track" style="--boss-threshold:${(1 - bossBreakRatio) * 100}%">
      <progress aria-label="Máu Varkha" aria-description="Ngủ đông 5 giây ở mốc 50 phần trăm" max="${bossMaxHp}" value="${bossMaxHp}"></progress>
      <span aria-hidden="true" class="boss-hud-threshold"></span>
    </div>
    <div class="boss-hud-detail">
      <output class="boss-hud-health">Varkha ${bossMaxHp}/${bossMaxHp} HP</output>
      <output class="boss-hud-action">Áp sát</output>
    </div>`;
  viewport.before(hud);
  const phase = hud.querySelector<HTMLOutputElement>('.boss-hud-phase')!;
  const bossHp = hud.querySelector<HTMLOutputElement>('.boss-hud-health')!;
  const action = hud.querySelector<HTMLOutputElement>('.boss-hud-action')!;
  const bossBar = hud.querySelector<HTMLProgressElement>('.boss-hud-track progress')!;

  const title = hud.querySelector('h2')!;
  const track = hud.querySelector<HTMLElement>('.boss-hud-track')!;
  const marker = document.createElement('span');
  marker.className = 'boss-hud-threshold';
  marker.style.left = '35%';
  marker.hidden = true;
  track.append(marker);

  return {
    element: hud,
    update(state: GameState) {
      const duel = getKharvex(state);
      if (hud.hasAttribute('data-duel') !== Boolean(duel)) {
        hud.toggleAttribute('data-duel', !!duel);
        marker.hidden = !duel;
        write(title, duel ? 'Kharvex · Đao Dực' : bossName);
        track.style.setProperty('--boss-threshold', duel ? '70%' : (1 - bossBreakRatio) * 100 + '%');
        bossBar.setAttribute('aria-label', duel ? 'Máu Kharvex' : 'Máu Varkha');
        bossBar.setAttribute('aria-description', duel ? 'Đổi chuỗi ở 70% và 35%' : 'Ngủ đông 5 giây ở mốc 50 phần trăm');
        bossBar.max = duel ? getCombatHealth(duel)!.maxHp : bossMaxHp;
      }
      if (duel) {
        const { hp, maxHp } = getCombatHealth(duel)!;
        const [name] = moves[duel.stage];
        const repeated = duel.stage === 'pounce' || duel.stage === 'cleave';
        const opening = duel.stage === 'stuck' || duel.stage === 'recover';
        hud.toggleAttribute('data-opening', opening);
        if (hud.dataset.phase !== String(duel.phase)) hud.dataset.phase = String(duel.phase);
        write(phase, duel.stage === 'molt' ? 'Lột xác' : duel.phase === 3 ? 'Pha 3 · Đao Dực' : 'Pha ' + duel.phase + '/3');
        write(action, opening ? name + ' · Phản công' : repeated ? name + ' ' + duel.index + '/3' : name);
        write(bossHp, 'Kharvex ' + Math.ceil(hp) + '/' + maxHp + ' HP');
        if (bossBar.value !== hp) bossBar.value = hp;
        return;
      }
      const boss = getBoss(state);
      const health = getCombatHealth(boss);
      if (!boss || !health) return;
      const { pose } = boss;
      const phaseText = String(pose.phase);
      if (hud.dataset.phase !== phaseText) hud.dataset.phase = phaseText;
      hud.toggleAttribute('data-opening', pose.exposedCore || pose.interruptible);
      const sleeping = pose.stage === 'breaking';
      const poison = boss.poison;
      const status = poison ? 'Độc ×' + poison.stacks + ' · ' + (Math.ceil((poison.untilTick - state.tick) / 6) / 10).toFixed(1) + ' s'
        : pose.phase === 1 ? 'Giáp nguyên' : 'Giáp vỡ';
      write(phase, sleeping ? (poison ? 'Ngủ đông · ' + status : 'Ngủ đông · Miễn sát thương') : 'Pha ' + phaseText + ' · ' + status);
      const eggs = sleeping ? [...state.entities.values()].filter(e => e.kind === 'egg').length : 0;
      write(action, sleeping ? 'Trứng ' + eggs + '/3 · ' + Math.max(0, pose.stageEndsAt - state.timeSeconds).toFixed(1) + ' s'
        : describe(boss, state));
      write(bossHp, `Varkha ${Math.ceil(health.hp)}/${health.maxHp} HP`);
      if (bossBar.value !== health.hp) bossBar.value = health.hp;
    },
  };
}
