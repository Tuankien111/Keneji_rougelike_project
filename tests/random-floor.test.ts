import assert from 'node:assert/strict';
import test from 'node:test';
import { createSimulation } from '../src/game/simulation';
import { floorRooms, floorZero, roomSpec } from '../src/game/floor-zero';
import { createRun } from '../src/game/run';
import { createRunCombat } from '../src/modules/run-combat';
import { normalKinds } from '../src/modules/reinforcements';

test('Tầng 0 · mỗi lượt xáo bản đồ phòng thường, không lặp, giữ phòng tinh anh và boss', () => {
  const normal = floorRooms.filter(room => floorZero[room].role === 'normal');
  assert.equal(new Set(normal.map(room => floorZero[room].layout)).size, normal.length);
  const orders = new Set<string>();
  const run = createRun('4c');
  for (let i = 0; i < 20; i++) {
    run.reset();
    const at = (room: (typeof floorRooms)[number]) => roomSpec({ ...run.status(), room })!;
    const layouts = normal.map(room => at(room).layout);
    assert.equal(new Set(layouts).size, normal.length);
    for (const room of floorRooms) {
      assert.equal(at(room).role, floorZero[room].role);
      assert.equal(at(room).exit, floorZero[room].exit);
      if (!normal.includes(room)) assert.equal(at(room), floorZero[room]);
    }
    orders.add(layouts.join());
  }
  assert.ok(orders.size > 15);
});

test('Tầng 0 · phòng thường có 10–15 quái thường thuộc 3–5 loại ngẫu nhiên', () => {
  const run = createRun('4c');
  run.transform('storm');
  const rosters = new Set<string>(), totals = new Set<number>(), seen = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const combat = createRunCombat(run.status);
    const sim = createSimulation(combat.modules.flatMap(m => m.simulation ?? []), false);
    sim.reset();
    const { total, opening } = combat.waveInfo()!;
    assert.ok(total >= 10 && total <= 15);
    assert.ok(opening >= 3 && opening <= 5);
    totals.add(total);
    const kinds = [...sim.state.entities.values()].filter(e => e.id.startsWith('foe-'))
      .map(e => 'species' in e ? String(e.species) : e.kind);
    assert.equal(kinds.length, opening);
    for (const kind of kinds) {
      assert.ok((normalKinds as readonly string[]).includes(kind));
      assert.notEqual(kind, 'warden');
      seen.add(kind);
    }
    rosters.add(kinds.sort().join());
  }
  assert.equal(totals.size, 6);
  assert.equal(seen.size, normalKinds.length);
  assert.ok(rosters.size > 20);
});
