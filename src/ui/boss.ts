import { getKharvex, moves, shielded } from '../game/kharvex';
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

const sigils = {
  varkha: '<path d="M32 5 41 19 59 15 50 31 60 46 43 44 32 60 21 44 4 46 14 31 5 15 23 19Z" opacity=".38"/><path d="M19 27 28 32 27 38 19 35ZM45 27 36 32 37 38 45 35ZM27 45 32 41 37 45 32 55Z"/>',
  kharvex: '<path d="M8 6C34 12 46 28 47 57 39 38 26 25 8 19ZM56 6C30 12 18 28 17 57 25 38 38 25 56 19Z"/><path d="M32 23 38 32 32 42 26 32Z" opacity=".75"/>',
};

export function mountBossBar(viewport: HTMLElement) {
  const hud = document.createElement('section');
  hud.className = 'boss-hud';
  hud.setAttribute('aria-labelledby', 'boss-hud-name');
  hud.innerHTML = `
    <div class="boss-hud-sigil" aria-hidden="true">
      <svg class="sigil-varkha" viewBox="0 0 64 64">${sigils.varkha}</svg>
      <svg class="sigil-kharvex" viewBox="0 0 64 64">${sigils.kharvex}</svg>
    </div>
    <div class="boss-hud-heading">
      <h2 id="boss-hud-name">Varkha</h2>
      <span class="boss-hud-epithet"></span>
      <output class="boss-hud-phase">Pha 1 · Giáp nguyên</output>
    </div>
    <div class="boss-hud-track">
      <span class="boss-hud-trail" aria-hidden="true"></span>
      <progress aria-label="Máu Varkha" aria-description="Ngủ đông 5 giây ở mốc 50 phần trăm" max="${bossMaxHp}" value="${bossMaxHp}"></progress>
      <span class="boss-hud-ward" aria-hidden="true"></span>
    </div>
    <div class="boss-hud-detail">
      <output class="boss-hud-action">Áp sát</output>
      <output class="boss-hud-health">${bossMaxHp} / ${bossMaxHp}</output>
    </div>`;
  viewport.append(hud);
  const phase = hud.querySelector<HTMLOutputElement>('.boss-hud-phase')!;
  const bossHp = hud.querySelector<HTMLOutputElement>('.boss-hud-health')!;
  const action = hud.querySelector<HTMLOutputElement>('.boss-hud-action')!;
  const bossBar = hud.querySelector<HTMLProgressElement>('.boss-hud-track progress')!;
  const title = hud.querySelector('h2')!;
  const epithet = hud.querySelector<HTMLElement>('.boss-hud-epithet')!;
  const trail = hud.querySelector<HTMLElement>('.boss-hud-trail')!;
  const track = hud.querySelector<HTMLElement>('.boss-hud-track')!;
  // Each gem marks the HP where the boss changes. It cracks once the bar drops past it.
  const gems = [0, 1].map(() => {
    const gem = document.createElement('span');
    gem.className = 'boss-hud-gem';
    track.append(gem);
    return gem;
  });
  let boss: 'varkha' | 'kharvex' | undefined;
  let marks: readonly number[] = [];

  function show(next: 'varkha' | 'kharvex', maxHp: number) {
    if (boss === next) return;
    boss = next;
    const duel = next === 'kharvex';
    marks = duel ? [70, 35] : [bossBreakRatio * 100];
    hud.toggleAttribute('data-duel', duel);
    write(title, duel ? 'Kharvex' : 'Varkha');
    write(epithet, duel ? 'Đao Dực' : 'Mẫu Chúa Khe Nứt');
    bossBar.setAttribute('aria-label', duel ? 'Máu Kharvex' : 'Máu Varkha');
    bossBar.setAttribute('aria-description', duel ? 'Bật khiên ở 70%, mọc cánh ở 35%' : 'Ngủ đông 5 giây ở mốc 50 phần trăm');
    bossBar.max = maxHp;
    for (const [i, gem] of gems.entries()) {
      gem.hidden = marks[i] === undefined;
      if (!gem.hidden) gem.style.left = marks[i] + '%';
    }
  }

  function setHealth(hp: number, maxHp: number) {
    write(bossHp, Math.ceil(hp) + ' / ' + maxHp);
    if (bossBar.value === hp) return;
    bossBar.value = hp;
    const percent = 100 * hp / maxHp;
    // The pale strip follows late, so a whole combo reads as one chunk.
    trail.style.width = percent + '%';
    for (const [i, gem] of gems.entries()) gem.className = 'boss-hud-gem' + (percent <= (marks[i] ?? -1) ? ' spent' : '');
  }

  return {
    element: hud,
    update(state: GameState) {
      const duel = getKharvex(state);
      if (duel) {
        const { hp, maxHp } = getCombatHealth(duel)!;
        show('kharvex', maxHp);
        const [name] = moves[duel.stage];
        const repeated = duel.stage === 'pounce' || duel.stage === 'cleave';
        const opening = duel.stage === 'stuck' || duel.stage === 'recover';
        const warded = shielded(duel);
        hud.toggleAttribute('data-opening', opening);
        hud.toggleAttribute('data-ward', warded);
        if (hud.dataset.phase !== String(duel.phase)) hud.dataset.phase = String(duel.phase);
        write(phase, warded ? 'Khiên độc · Miễn sát thương' : duel.stage === 'molt' ? 'Lột xác' : duel.phase === 3 ? 'Pha 3 · Cất cánh' : 'Pha ' + duel.phase + '/3');
        write(action, opening ? name + ' · Phản công' : repeated ? name + ' ' + duel.index + '/3' : name);
        setHealth(hp, maxHp);
        return;
      }
      const varkha = getBoss(state);
      const health = getCombatHealth(varkha);
      if (!varkha || !health) return;
      show('varkha', health.maxHp);
      const { pose } = varkha;
      const phaseText = String(pose.phase);
      if (hud.dataset.phase !== phaseText) hud.dataset.phase = phaseText;
      hud.toggleAttribute('data-opening', pose.exposedCore || pose.interruptible);
      const sleeping = pose.stage === 'breaking';
      hud.toggleAttribute('data-ward', sleeping);
      const poison = varkha.poison;
      const status = poison ? 'Độc ×' + poison.stacks + ' · ' + (Math.ceil((poison.untilTick - state.tick) / 6) / 10).toFixed(1) + ' s'
        : pose.phase === 1 ? 'Giáp nguyên' : 'Giáp vỡ';
      write(phase, sleeping ? (poison ? 'Ngủ đông · ' + status : 'Ngủ đông · Miễn sát thương') : 'Pha ' + phaseText + '/2 · ' + status);
      const eggs = sleeping ? [...state.entities.values()].filter(e => e.kind === 'egg').length : 0;
      write(action, sleeping ? 'Trứng ' + eggs + '/3 · ' + Math.max(0, pose.stageEndsAt - state.timeSeconds).toFixed(1) + ' s'
        : describe(varkha, state));
      setHealth(health.hp, health.maxHp);
    },
  };
}
