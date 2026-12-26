import { playerMaxHp } from '../game/combat';
import { thunderUpgrades } from '../game/run';
import type { RunSnapshot } from '../game/run';
import { describeEnemies, roomLayout, roomName } from '../modules/run-rooms';

const rewards = {
  vitality: { name: 'Sinh lực', effect: '+25 HP hiện tại và tối đa', enemies: '2 Húc Giáp · 1 Gai Nhãn' },
  thunder: { name: 'Bước sấm', effect: '3 lượt Dash · HP giữ nguyên khi vào phòng', enemies: '1 Húc Giáp · 2 Gai Nhãn' },
};

function runRoomTitle({ room, route }: RunSnapshot) {
  return `Phòng ${room}/${route === undefined ? 2 : 6} · ${roomName(room, route)}`;
}

function describeReward({ reward, route, thunderRank = 0, maxHp }: RunSnapshot) {
  if (!reward) return 'Chưa chọn';
  if (route === undefined) return `${rewards[reward].name} · ${rewards[reward].effect}`;
  const effects = [];
  if (maxHp > playerMaxHp) effects.push(`+${maxHp - playerMaxHp} HP`);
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

export function runOverlay(snapshot: RunSnapshot) {
  const { room, phase, reward, hp, maxHp } = snapshot;
  const { route } = snapshot;
  if (phase === 'rest') {
    const healed = snapshot.recoveredHp ? `Hồi ${Math.round(snapshot.recoveredHp * 10) / 10} HP` : 'Máu đã đầy';
    return {
      title: 'Trạm tiếp tế',
      detail: `${healed} · ${Math.ceil(hp)}/${maxHp} HP · 70/70 năng lượng\n${describeReward(snapshot)}`,
      primary: 'Đến Giao lộ Khe Nứt',
    };
  }
  if (phase === 'intro') {
    if (route !== undefined) {
      if (room === 6) return {
        title: runRoomTitle(snapshot),
        detail: 'Varkha · Né ngang vệt húc đỏ, rời vòng nứt và Dash qua sóng chấn động. Đánh vào lõi xanh. Dưới 50% HP, cú húc có thêm vụ nổ trễ.',
        primary: 'Bắt đầu trận Varkha',
      };
      const tip = [
        'Dụ Húc Giáp đâm tường rồi áp sát Gai Nhãn.',
        'Né ngang khi vệt ngắm chuyển đỏ.',
        'Liềm Tốc chém trong vòng cam. Dash Strike ngắt được đòn.',
        'Rời vòng tím của Bào Tử trước khi nó phát nổ.',
        'Ngắt dấu cam, né cú dậm đỏ và phản công khi giáp sáng xanh.',
      ][room - 1];
      return {
        title: runRoomTitle(snapshot),
        detail: `${describeEnemies(roomLayout(room, reward, route))}. ${tip}`,
        primary: `Bắt đầu phòng ${room}`,
      };
    }
    return {
      title: runRoomTitle(snapshot),
      detail: reward ? `${rewards[reward].enemies}. ${describeReward(snapshot)}.` : '1 Húc Giáp · 1 Gai Nhãn. Dùng tường cứng để né đạn và chặn cú húc.',
      primary: `Bắt đầu phòng ${room}`,
    };
  }
  return {
    title: phase === 'victory' ? `Hoàn thành Hành trình ${route === undefined ? '2A' : '2B'}` : 'Keneji đã gục',
    detail: `${runRoomTitle(snapshot)} · ${Math.ceil(hp)}/${maxHp} HP. Thưởng · ${describeReward(snapshot)}.`,
    primary: 'Chơi lại từ đầu',
  };
}

export function mountRunHud(stage: HTMLElement, journey = false) {
  const name = journey ? 'Hành trình 2B' : 'Hành trình 2A';
  document.title = 'Keneji · ' + name;
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = name;
  if (journey) document.querySelector<HTMLElement>('#run-tip h3')!.textContent = 'Hạ Hộ Vệ, tiếp tế và đấu Varkha';
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;
  document.querySelector<HTMLElement>('#run-tip')!.hidden = false;
  document.querySelector<HTMLElement>('#reset-label')!.textContent = 'Lượt mới';
  stage.dataset.mode = 'run';
  stage.setAttribute('aria-label', name + ' 3D');
  stage.querySelector<HTMLElement>('.run-hud')!.hidden = false;
  const room = stage.querySelector<HTMLElement>('#run-room')!;
  const reward = stage.querySelector<HTMLElement>('#run-reward')!;
  const progress = stage.querySelector<HTMLElement>('#run-progress')!;

  return {
    update(snapshot: RunSnapshot, remaining: number) {
      const roomText = snapshot.phase === 'rest' ? 'Trạm tiếp tế' : runRoomTitle(snapshot);
      const rewardText = `Thưởng · ${describeReward(snapshot)}`;
      const cleared = snapshot.phase === 'victory' || snapshot.phase === 'choice' || snapshot.phase === 'rest' ? snapshot.room : snapshot.room - 1;
      const progressText = snapshot.phase === 'fighting'
        ? remaining ? `Còn ${remaining} quái` : 'Chờ đạn tan'
        : `Đã dọn ${cleared}/${journey ? 6 : 2} phòng`;
      if (room.textContent !== roomText) room.textContent = roomText;
      if (reward.textContent !== rewardText) reward.textContent = rewardText;
      if (progress.textContent !== progressText) progress.textContent = progressText;
    },
  };
}
