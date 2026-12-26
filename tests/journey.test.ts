import assert from 'node:assert/strict';
import test from 'node:test';
import { createRun } from '../src/game/run';

test('2B · bốn cổng độc lập, HP xuyên phòng, thắng ở phòng năm và xóa thưởng khi chơi lại', () => {
  const run = createRun('2b', () => 0);
  let previous = -1;
  for (let room = 1; room <= 5; room++) {
    assert.equal(run.status().room, room);
    assert.equal(run.begin(), true);
    assert.equal(run.finish('cleared', 40), true);
    if (room === 5) break;
    const { choiceId, phase } = run.status();
    assert.equal(phase, 'choice');
    assert.equal(run.choose('vitality', previous), false);
    const reward = room === 1 ? 'thunder' : 'vitality';
    assert.equal(run.choose(reward, choiceId), true);
    assert.equal(run.choose(reward, choiceId), false);
    assert.equal(run.status().dashCapacity, 3);
    assert.equal(run.status().hp, room === 1 ? 40 : 65);
    previous = choiceId;
  }
  assert.equal(run.status().phase, 'victory');
  run.reset();
  assert.equal(run.status().room, 1);
  assert.equal(run.status().maxHp, 100);
  assert.equal(run.status().dashCapacity, 2);
  assert.equal(run.begin(), true);
  assert.equal(run.finish('cleared', 0), true);
  assert.equal(run.status().phase, 'defeat');
});
