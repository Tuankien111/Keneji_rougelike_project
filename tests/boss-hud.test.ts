import assert from 'node:assert/strict';
import test from 'node:test';
import type { TestContext } from 'node:test';
import { createBossSimulation, getBoss } from '../src/game/boss';
import { createSimulation } from '../src/game/simulation';
import { attacksModule } from '../src/modules/attacks';
import { hammerModule } from '../src/modules/hammer';
import { getPlayer, playerModule } from '../src/modules/player';
import { createSpecialModule } from '../src/modules/special';
import { mountBossBar } from '../src/ui/boss';

function mountTestBossBar(t: TestContext) {
  const action = { textContent: '' };
  const track = { append() {} };
  const node = () => ({ textContent: '', className: '', style: {}, setAttribute() {} });
  const elements = new Map<string, object>([
    ['.boss-hud-phase', { textContent: '' }],
    ['.boss-hud-health', { textContent: '' }],
    ['.boss-hud-action', action],
    ['.boss-hud-track progress', { ...node(), value: 0 }],
    ['.boss-hud-epithet', node()],
    ['.boss-hud-trail', node()],
    ['h2', { textContent: '' }],
    ['.boss-hud-track', track],
  ]);
  const attributes = new Set<string>();
  const section = {
    dataset: {},
    setAttribute(name: string) { attributes.add(name); },
    hasAttribute(name: string) { return attributes.has(name); },
    toggleAttribute(name: string, enabled: boolean) {
      if (enabled) attributes.add(name);
      else attributes.delete(name);
    },
    querySelector(selector: string) {
      assert.ok(elements.has(selector), selector);
      return elements.get(selector);
    },
  };
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: (tag: string) => tag === 'section' ? section : node() },
  });
  t.after(() => {
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
    else Reflect.deleteProperty(globalThis, 'document');
  });
  const viewport = { append(node: unknown) { assert.equal(node, section); } };
  return { hud: mountBossBar(viewport as unknown as HTMLElement), action };
}

function acidFixture() {
  const { simulation } = createBossSimulation(getPlayer);
  const sim = createSimulation([playerModule.simulation!, attacksModule.simulation!,
    hammerModule.simulation!, createSpecialModule().simulation!, simulation], false);
  sim.reset();
  const boss = getBoss(sim.state)!;
  const player = getPlayer(sim.state)!;
  boss.acidEnabled = true;
  player.position = { x: 12, z: 9 };
  for (let i = 0; i < 90; i++) sim.step();
  assert.equal(boss.pose.attack, 'acid');
  assert.equal(boss.pose.stage, 'locked');
  return { sim, boss, player };
}

for (const hits of [true, false]) {
  test(`Thanh Varkha xóa lời nhắc né khi axit ${hits ? 'trúng' : 'trượt'}`, t => {
    const { sim, boss, player } = acidFixture();
    const { hud, action } = mountTestBossBar(t);
    const { x, z } = boss.pose.direction;
    const direction = hits ? { x: -x, z: -z } : { x: -z, z: x };
    sim.dispatch({ type: 'move', direction });

    hud.update(sim.state);
    assert.match(action.textContent, /^Phun axit · Né ngang/);
    while (sim.state.tick < 180 && boss.pose.stage === 'locked') sim.step();
    assert.ok(boss.telegraphs.some(zone => zone.attack === 'acid' && zone.state === 'active'));
    hud.update(sim.state);
    assert.match(action.textContent, /^Phun axit · Né ngang/);

    while (sim.state.tick < 180 && boss.telegraphs.some(zone => zone.attack === 'acid')) sim.step();
    assert.ok(boss.acidSplash);
    assert.ok(!boss.telegraphs.some(zone => zone.attack === 'acid'));
    assert.equal((player.webbedUntilTick ?? 0) > sim.state.tick, hits);
    assert.equal(boss.pose.attack, 'acid');
    do {
      hud.update(sim.state);
      if (hits) assert.match(action.textContent, /^Dính axit · −25% tốc chạy · \d+\.\d s$/);
      else assert.equal(action.textContent, 'Hồi chiêu');
      sim.step();
    } while (sim.state.tick < 220 && boss.pose.attack === 'acid');
    assert.notEqual(boss.pose.attack, 'acid');

    if (hits) {
      while (sim.state.tick < 270 && !boss.pose.interruptible) sim.step();
      assert.equal(boss.pose.attack, 'charge');
      assert.equal(boss.pose.interruptible, true);
      assert.ok((player.webbedUntilTick ?? 0) > sim.state.tick);
      hud.update(sim.state);
      assert.equal(action.textContent, 'Lấy đà · Có thể ngắt');
    }
  });
}
