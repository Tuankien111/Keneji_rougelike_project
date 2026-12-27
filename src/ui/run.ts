import { capacity as wingCapacity } from '../modules/wind';
import { forms, upgrades } from '../game/elements';
import { specialConfig } from '../game/special';
import { simulationConfig } from '../game/config';
import { playerMaxHp } from '../game/combat';
import { thunderUpgrades } from '../game/run';
import type { RunSnapshot } from '../game/run';
import { hasSupply, hasVarkha, rewardCount, roomCount, roomSpec } from '../game/floor-zero';
import { waveSize, type WaveInfo } from '../modules/reinforcements';
import { describeEnemies, encounterLayout, roomName } from '../modules/run-rooms';

const rewards = {
  vitality: { name: 'Sinh lực', effect: '+25 HP hiện tại và tối đa', enemies: '2 Húc Giáp · 1 Gai Nhãn' },
  thunder: { name: 'Bước sấm', effect: '3 lượt Dash · HP giữ nguyên khi vào phòng', enemies: '1 Húc Giáp · 2 Gai Nhãn' },
};

export function runTime(snapshot: RunSnapshot, tick: number) {
  const ticks = (snapshot.combatTicks ?? 0) + (snapshot.phase === 'fighting' ? tick : 0);
  const seconds = Math.floor(ticks * simulationConfig.stepSeconds);
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}

function runRoomTitle(snapshot: RunSnapshot) {
  const { room, route } = snapshot;
  const label = roomSpec(snapshot)?.name ?? roomName(room, route);
  return `Phòng ${room}/${roomCount(snapshot)} · ${label}`;
}

function describeReward(snapshot: RunSnapshot) {
  const { hero, collected, reward, route, thunderRank = 0, maxHp, maxEnergy = specialConfig.maxEnergy } = snapshot;
  if (hero) return forms[hero.form].name + ' · ' + (collected?.length
    ? upgrades[collected[collected.length - 1]][1] + ' (' + collected.length + (snapshot.testStart ? ' đã nhận' : '/' + rewardCount(snapshot)) + ')' : forms[hero.form].weapon);
  if (!reward) return 'Chưa chọn';
  if (route === undefined && (reward === 'vitality' || reward === 'thunder')) return `${rewards[reward].name} · ${rewards[reward].effect}`;
  const effects = [];
  if (maxHp > playerMaxHp) effects.push(`+${maxHp - playerMaxHp} HP`);
  if (maxEnergy > specialConfig.maxEnergy) effects.push(`+${maxEnergy - specialConfig.maxEnergy} Mana`);
  if (thunderRank) {
    const { hammerBonus, interval } = thunderUpgrades[thunderRank - 1];
    effects.push('3 Dash');
    if (hammerBonus) effects.push(`Búa +${hammerBonus}/+${hammerBonus / 2}`);
    if (interval < 0.5) effects.push('Dash cách 0,35 s');
  }
  return effects.join(' · ');
}

export function runStatusText(phase: RunSnapshot['phase'], paused: boolean) {
  switch (phase) {
    case 'intro': return 'Sẵn sàng';
    case 'fighting': return paused ? 'Tạm dừng' : 'Đang đấu';
    case 'rest': return 'Đang nghỉ';
    case 'choice': return 'Chọn cổng';
    case 'victory': return 'Chiến thắng';
    case 'defeat': return 'Thất bại';
  }
}

export function runOverlay(snapshot: RunSnapshot, wave?: WaveInfo) {
  const { room, phase, reward, hp, maxHp } = snapshot;
  const { route } = snapshot;
  if (phase === 'rest') {
    const energy = snapshot.maxEnergy ?? specialConfig.maxEnergy;
    const healed = snapshot.recoveredHp ? `Hồi ${Math.round(snapshot.recoveredHp * 10) / 10} HP` : hp === maxHp ? 'Máu đã đầy' : 'Đã dùng tiếp tế';
    return {
      title: 'Trạm tiếp tế',
      detail: `${healed} · ${Math.ceil(hp)}/${maxHp} HP · ${snapshot.hero?.form === 'earth' ? `${snapshot.resources?.armor ?? snapshot.hero.armor}/${snapshot.hero.armor} Giáp` : snapshot.hero?.form === 'wind' ? `${wingCapacity}/${wingCapacity} lông vũ` : energy + '/' + energy + ' năng lượng'}\nThưởng · ${describeReward(snapshot)}`,
      primary: 'Đến Giao lộ Khe Nứt',
    };
  }
  if (phase === 'intro') {
    if (route !== undefined) {
      const spec = roomSpec(snapshot);
      if (spec) {
        const label = spec.role === 'mini' ? 'Mini boss · Varkha' : spec.role === 'boss' ? 'Boss cuối · Kharvex, Đao Dực'
          : spec.role === 'elite' ? 'Tinh anh' : typeof spec.layout === 'number' ? 'Bố cục tạm' : spec.layout === 'warehouse' ? 'Phòng mẫu' : 'Phòng chiến đấu';
        const enemies = wave
          ? `${wave.total} quái · Mở đầu ${wave.opening} · Tiếp viện sau mỗi ${waveSize} quái bị hạ.\n`
          : spec.role === 'boss' || hasVarkha(snapshot) ? '' : describeEnemies(encounterLayout(snapshot)) + '. ';
        return {
          title: runRoomTitle(snapshot),
          detail: `${spec.scene} · ${label}\n${enemies}${spec.tip}`,
          primary: hasVarkha(snapshot) ? 'Bắt đầu trận Varkha' : spec.role === 'boss' ? 'Bắt đầu trận Kharvex' : `Bắt đầu phòng ${room}`,
        };
      }
      if (hasVarkha(snapshot)) return {
        title: runRoomTitle(snapshot),
        detail: 'Varkha · Né húc, rời bãi nổ và tránh các đợt sóng. Khi Varkha còn 50% HP, phá ba trứng trong 5 giây trước khi chúng nở.',
        primary: 'Bắt đầu trận Varkha',
      };
      const air = snapshot.hero?.form === 'wind';
      const fighter = snapshot.hero?.form === 'grass' || snapshot.hero?.form === 'earth';
      const tip = [
        snapshot.hero ? 'Né bẫy gai đỏ. Vòng ra sau Khiên Thép hoặc chờ nó húc hụt.' : 'Dụ Húc Giáp đâm tường rồi áp sát Gai Nhãn.',
        snapshot.hero ? 'Rời tâm mìn trước khi nổ hoặc hạ Phóng Mìn để hủy đòn.' : 'Né ngang khi vệt ngắm chuyển đỏ.',
        fighter ? 'Lướt ngang tránh vòng chém rồi phản công bằng Dash-Strike.' : air ? 'Thu lông để hất nhẹ Liềm Tốc khi nó áp sát.' : snapshot.hero?.form === 'fire' ? 'Giữ khoảng cách và duy trì hiệu ứng đốt lên Liềm Tốc.' : 'Liềm Tốc chém trong vòng cam. Dash Strike ngắt được đòn.',
        'Rời vòng tím của Bào Tử trước khi nó phát nổ.',
        fighter || air || snapshot.hero?.form === 'fire' ? 'Né dấu cam và dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu.' : 'Ngắt dấu cam, né dậm đỏ. Khi hiện vành gai, vào tâm hoặc ra ngoài. Coi chừng dấu kép khi Hộ Vệ còn nửa máu.',
      ][room - 1];
      return {
        title: runRoomTitle(snapshot),
        detail: `${describeEnemies(encounterLayout(snapshot))}. ${tip}`,
        primary: `Bắt đầu phòng ${room}`,
      };
    }
    return {
      title: runRoomTitle(snapshot),
      detail: reward === 'vitality' || reward === 'thunder' ? `${rewards[reward].enemies}. ${describeReward(snapshot)}.` : '1 Húc Giáp · 1 Gai Nhãn. Dùng tường cứng để né đạn và chặn cú húc.',
      primary: `Bắt đầu phòng ${room}`,
    };
  }
  if (route !== undefined) {
    const spec = roomSpec(snapshot);
    const result = phase === 'victory' ? (spec ? 'Đã hạ Kharvex trên Đỉnh tháp neo' : 'Đã hạ Varkha')
      : 'Dừng ở ' + (spec?.name ?? roomName(room, route));
    return {
      title: phase === 'victory' ? (snapshot.testStart ? 'Hoàn thành lượt test' : spec ? 'Hoàn thành Demo 4C' : snapshot.hero ? 'Hoàn thành Demo 3A' : 'Hoàn thành Hành trình 2B') : 'Keneji đã gục',
      detail: `${result} · ${Math.ceil(hp)}/${maxHp} HP\nThưởng · ${describeReward(snapshot)}`,
      primary: 'Chơi lại từ đầu',
    };
  }
  return {
    title: phase === 'victory' ? 'Hoàn thành Hành trình 2A' : 'Keneji đã gục',
    detail: `${runRoomTitle(snapshot)} · ${Math.ceil(hp)}/${maxHp} HP. Thưởng · ${describeReward(snapshot)}.`,
    primary: 'Chơi lại từ đầu',
  };
}

export function mountRunHud(stage: HTMLElement, journey = false, expanded = false) {
  const name = expanded ? 'Demo 4C · Tầng 0' : journey ? 'Demo 3A' : 'Hành trình 2A';
  document.title = 'Keneji · ' + name;
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = name;
  const tipTitle = document.querySelector<HTMLElement>('#run-tip h3')!;
  const tip = document.querySelector<HTMLElement>('#run-tip p')!;
  const gateHelp = journey ? 'Chọn cổng bằng chuột hoặc phím <kbd>1</kbd> / <kbd>2</kbd>. Nhấn <kbd>R</kbd> để chọn lại hệ.' : tip.innerHTML;
  let lastRoom = 0;
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;
  document.querySelector<HTMLElement>('#run-tip')!.hidden = false;
  document.querySelector<HTMLElement>('#reset-label')!.textContent = 'Lượt mới';
  stage.dataset.mode = 'run';
  stage.setAttribute('aria-label', name + ' 3D');
  stage.querySelector<HTMLElement>('.run-hud')!.hidden = false;
  const timer = stage.querySelector<HTMLElement>('#run-time')!;
  const summary = stage.querySelector<HTMLElement>('#run-summary')!;
  const rooms = summary.querySelector<HTMLElement>('#summary-rooms')!;
  const kills = summary.querySelector<HTMLElement>('#summary-kills')!;
  const time = summary.querySelector<HTMLElement>('#summary-time')!;
  timer.hidden = !journey;
  stage.toggleAttribute('data-journey', journey);
  const room = stage.querySelector<HTMLElement>('#run-room')!;
  const reward = stage.querySelector<HTMLElement>('#run-reward')!;
  const progress = stage.querySelector<HTMLElement>('#run-progress')!;

  return {
    update(snapshot: RunSnapshot, remaining: number, tick: number, wave?: WaveInfo) {
      const roomText = (snapshot.testStart ? 'Test · ' : '') + (snapshot.phase === 'rest' ? 'Trạm tiếp tế' : runRoomTitle(snapshot));
      const rewardText = `Thưởng · ${describeReward(snapshot)}`;
      const passed = snapshot.phase === 'victory' || snapshot.phase === 'choice' || snapshot.phase === 'rest' ? snapshot.room : snapshot.room - 1;
      const cleared = passed - ((snapshot.testStart ?? 1) - 1);
      const total = roomCount(snapshot) - ((snapshot.testStart ?? 1) - 1);
      if (journey) {
        if (snapshot.room !== lastRoom) {
          lastRoom = snapshot.room;
          const spec = roomSpec(snapshot);
          tipTitle.textContent = spec?.scene ?? (hasVarkha(snapshot) ? 'Hạ Varkha' : hasSupply(snapshot) ? 'Mở trạm tiếp tế' : 'Nâng cấp sau mỗi phòng');
          if (spec) tip.textContent = spec.tip;
          else if (hasVarkha(snapshot)) tip.textContent = 'Né liên tiếp 2–3 sóng vàng. Khi Varkha ngủ đông, phá 3 trứng trong 5 giây.';
          else if (hasSupply(snapshot)) tip.textContent = 'Hạ cả Hộ Vệ và quái đi cùng. Trạm hồi tối đa 30% máu trước trận Varkha.';
          else tip.innerHTML = gateHelp;
        }
        const clock = runTime(snapshot, tick);
        if (timer.textContent !== clock) timer.textContent = clock;
        const show = snapshot.phase === 'rest' || snapshot.phase === 'victory' || snapshot.phase === 'defeat';
        if (show) {
          rooms.textContent = cleared + '/' + total;
          kills.textContent = String(snapshot.kills);
          time.textContent = clock;
        }
        if (summary.hidden === show) summary.hidden = !show;
      }
      const progressText = snapshot.phase === 'fighting'
        ? wave && remaining
          ? `Đã hạ ${wave.total - remaining}/${wave.total}${wave.summoning ? ' · Đang gọi ' + wave.summoning : ''}`
          : remaining ? `Còn ${remaining} quái` : 'Chờ đạn tan'
        : `Đã dọn ${cleared}/${total} phòng`;
      if (room.textContent !== roomText) room.textContent = roomText;
      if (reward.textContent !== rewardText) reward.textContent = rewardText;
      if (progress.textContent !== progressText) progress.textContent = progressText;
    },
  };
}
