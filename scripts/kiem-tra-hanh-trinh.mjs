import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_41 || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const viewports = [{ width: 1366, height: 768 }, { width: 1280, height: 820 }];

// Trang thật dùng mô phỏng thật. Chỉ bản đóng gói kiểm thử có đầu dò và lệnh dàn dựng.
// Trình duyệt gửi thao tác qua các bộ nghe DOM của game như khi chơi bình thường.
const trace = `
  let combatTrace;
  const traceCombat = {
    reset() {
      combatTrace = { melee: new Set(), charged: false, flew: false, primary: [], secondary: 0, mouse: [] };
    },
    step(_dt, { state }) {
      const player = getPlayer(state);
      if (player.melee) combatTrace.melee.add(player.melee.id);
      combatTrace.charged ||= player.primaryHeld;
      combatTrace.flew ||= player.specialFlight !== null;
    },
  };
  if (run) window.addEventListener('mousedown', (event) => {
    if (event.button === 0) combatTrace.mouse.push([event.target.closest('#resume, #arena')?.id, event.detail]);
  }, { capture: true });
`;

const probe = `
  window.aimTest = {
    bossPoint() {
      const boss = [...state.entities.values()].find(entity => entity.kind === 'boss');
      const { x, z } = boss.position;
      const p = new QA_Vector3(x, 1, z).project(arenaCamera.camera);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + (1 + p.x) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2 };
    },
    sample() {
      render();
      return { visible: aimMarker.visible, cursor: getComputedStyle(canvas).cursor };
    },
  };
  let cover;
  if (run) {
    const dispatch = simulation.dispatch;
    simulation.dispatch = (command) => {
      if (command.type === 'primary') {
        combatTrace.primary.push(command.phase);
        combatTrace.gesture = command.gesture;
      }
      if (command.type === 'secondary') {
        combatTrace.secondary++;
        combatTrace.specialAim = command.aim;
      }
      dispatch(command);
    };
  }
  if (run) window.runTest = {
    resources() {
      return { ...renderer.info.memory, programs: renderer.info.programs.length };
    },
    snapshot() {
      const player = getPlayer(state);
      return {
        tick: state.tick, paused: state.paused, aim: state.aim, movement: player.movement,
        position: player.position, strength: player.walkStrength, dashing: player.dash.endTick !== null,
        primary: player.primaryPressedTick, dash: player.dash.readyTicks, melee: player.melee,
        hammer: player.hammerState,
        ids: [...state.entities.keys()], kinds: [...state.entities.values()].map(({ kind }) => kind),
        hp: getCombatHealth(player).hp, maxHp: getCombatHealth(player).maxHp, energy: player.energy,
      };
    },
    combat() {
      return { ...combatTrace, melee: [...combatTrace.melee], energy: getPlayer(state).energy };
    },
    advance(ticks, draw = false) {
      for (let i = 0; i < ticks; i++) simulation.step();
      if (draw) render();
    },
    defeatThree() {
      const enemies = [...state.entities.values()].filter(e => ['rift', 'charger', 'shooter'].includes(e.kind));
      for (const e of enemies.slice(0, 3)) simulation.dispatch({ type: 'attack', attack: {
        id: 'rain:qa-' + e.id, sourceId: getPlayer(state).id, targetId: e.id,
        area: { shape: 'circle', center: e.position, radius: 1 }, damage: 9999, impact: 'light',
      } });
      simulation.step();
      render();
      return { opening: enemies.length, markers: [...state.entities.values()].filter(e => e.kind === 'summon').length,
        progress: document.getElementById('run-progress').textContent };
    },
    clearRoom({ hp, energy, damage = 200 }) {
      if (state.paused) throw new Error('Phòng đang dừng');
      const player = getPlayer(state);
      getCombatHealth(player).hp = hp;
      player.energy = energy;
      simulation.dispatch({ type: 'attack', attack: {
        id: 'kiem-tra-don-cuoi-' + state.tick, sourceId: player.id,
        area: { shape: 'circle', center: { x: 0, z: 0 }, radius: 30 }, damage, impact: 'light',
      } });
    },
    glow() {
      return runGates.root.getObjectByName('Sinh lực').children[0].children
        .find((node) => node.material?.isShaderMaterial).material.uniforms.glow.value;
    },
    aperture(covered) {
      const camera = arenaCamera.camera;
      const field = runGates.root.getObjectByName('Sinh lực').children[0].children
        .find((node) => node.material?.isShaderMaterial);
      const point = field.localToWorld(new QA_Vector3(0.43, 0.19, 0));
      if (covered) {
        if (!cover) {
          cover = new QA_Mesh(new QA_BoxGeometry(1.3, 1.3, 1.3), new QA_MeshBasicMaterial({ color: 0x444952 }));
          scene.add(cover);
        }
        cover.position.copy(point).addScaledVector(camera.getWorldDirection(new QA_Vector3()), -2);
        cover.updateMatrixWorld();
      } else if (cover) {
        cover.removeFromParent();
        cover.geometry.dispose();
        cover.material.dispose();
        cover = undefined;
      }
      point.project(camera);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2 };
    },
  };
`;

async function bundle() {
  const { output } = await build({
    root, logLevel: 'error', build: { write: false },
    plugins: [{
      name: 'thu-tich-hop-hanh-trinh',
      enforce: 'pre',
      transform(source, id) {
        if (!id.replaceAll('\\', '/').endsWith('/src/main.ts')) return;
        const entry = '  const simulation = createSimulation(';
        const modules = '...modules.flatMap(({ simulation }) => simulation ?? [])';
        const anchor = '  const { state } = simulation;';
        const loop = 'const loop = startFrameLoop(simulation, render);';
        for (const line of [entry, modules, anchor, loop]) assert.ok(source.includes(line), `Không tìm thấy điểm gắn đầu dò: ${line}`);
        return `import { BoxGeometry as QA_BoxGeometry, Mesh as QA_Mesh, MeshBasicMaterial as QA_MeshBasicMaterial, Vector3 as QA_Vector3 } from 'three';\n` +
          source.replace(entry, `${trace}\n${entry}`)
          .replace(modules, `${modules}, ...(run ? [traceCombat] : [])`)
          .replace(anchor, `${anchor}\n${probe}`)
          .replace(loop, 'const loop = run && query.has("thu-nhap") ? { resetClock() {} } : startFrameLoop(simulation, render);');
      },
    }],
  });
  const assets = new Map(output.map((file) => [`/${file.fileName}`, file.type === 'asset' ? file.source : file.code]));
  assert.ok(assets.has('/index.html'));
  assets.set('/', assets.get('/index.html'));
  return assets;
}

async function textIs(page, selector, expected) {
  await page.waitForFunction(({ selector, expected }) => document.querySelector(selector)?.textContent === expected,
    { selector, expected });
}

async function focused(locator) {
  assert.equal(await locator.evaluate((element) => document.activeElement === element), true);
}

async function scenario(t, browser, viewport, title, play, options = {}) {
  await t.test(`${viewport.width}×${viewport.height} · ${title}`, async () => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...options });
    const page = await context.newPage();
    page.setDefaultTimeout(12_000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await play(page);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
}

async function waitReady(page, room, hp, slots, energy = 70) {
  await textIs(page, '#status', 'Sẵn sàng');
  await textIs(page, '#resume', room === 6 ? 'Bắt đầu trận Varkha' : `Bắt đầu phòng ${room}`);
  await textIs(page, '#hp-readout', `${hp[0]}/${hp[1]} HP`);
  await textIs(page, '#energy-readout', `${energy}/${energy}`);
  assert.deepEqual(await page.locator('#energy-bar').evaluate(bar => [bar.value, bar.max]), [energy, energy]);
  await textIs(page, '#dash-readout', `${slots}/${slots}`);
  const meters = await page.locator('#hp-bar').evaluate(({ value, max }) => [value, max]);
  assert.deepEqual(meters, hp);
  assert.equal(await page.locator('#dash-slots [data-ready]').count(), slots);
  const state = await page.evaluate(() => window.runTest.snapshot());
  assert.equal(state.tick, 0);
  assert.equal(state.paused, true);
  assert.equal(state.aim, null);
  assert.deepEqual(state.movement, { x: 0, z: 0 });
  assert.equal(state.primary, null);
  assert.equal(state.melee, null);
  assert.equal(state.hammer, 'held');
  assert.deepEqual(state.dash, Array(slots).fill(0));
  assert.ok(state.kinds.every((kind) => ['player', 'obstacle', 'charger', 'shooter', 'rift', 'boss'].includes(kind)));
  assert.equal(await page.locator('.run-gates').isVisible(), false);
  return state;
}

async function checkBossAim(page) {
  const point = await page.evaluate(() => window.aimTest.bossPoint());
  await page.mouse.move(point.x, point.y);
  const result = await page.evaluate(({ x, y }) => {
    const marker = window.aimTest.sample();
    const canvas = document.querySelector('#arena');
    const rect = canvas.getBoundingClientRect();
    // Sample the composed frame, since visible meshes can still be hidden behind the boss.
    const gl = canvas.getContext('webgl2');
    const pixels = new Uint8Array(32 * 32 * 4);
    gl.readPixels(Math.round((x - rect.left) * canvas.width / rect.width) - 16,
      Math.round((rect.bottom - y) * canvas.height / rect.height) - 16, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const quadrants = [0, 0, 0, 0];
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      if (r > 115 && r < 200 && g > 210 && b > 200 && g - r > 45) {
        quadrants[Number(i % 128 >= 64) + 2 * Number(i >= pixels.length / 2)]++;
      }
    }
    return { ...marker, quadrants };
  }, point);
  assert.ok(result.visible && result.quadrants.every(n => n > 0), 'Vòng ngắm trên Varkha · ' + JSON.stringify(result));
  assert.equal(result.cursor, 'none');
  await page.mouse.move(1, 1);
  assert.equal(await page.evaluate(() => window.aimTest.sample().visible), false);
}

async function checkFirstPaint(page, url) {
  for (const reload of [false, true]) {
    // Giữ gói game lại để kiểm tra trang ngay cả khi máy chạy thử tải rất nhanh.
    let resume;
    const gate = new Promise(resolve => { resume = resolve; });
    await page.route('**/*.js', async route => {
      await gate;
      await route.continue();
    });
    try {
      if (reload) await page.reload({ waitUntil: 'commit' });
      else await page.goto(url + '?encounter=training', { waitUntil: 'commit' });
      await page.locator('#status').waitFor({ state: 'attached' });
      assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(17, 23, 25)');
      assert.equal(await page.locator('.shell').isVisible(), false);
      assert.equal(await page.locator('#startup').isVisible(), true);
      await textIs(page, '#startup-message', 'Đang tải Keneji…');
    } finally {
      resume();
    }
    await textIs(page, '#status', 'Chọn hệ');
    assert.equal(await page.locator('#startup').count(), 0);
    assert.equal(await page.locator('.shell').isVisible(), true);
    assert.equal(await page.locator('.sector').count(), 6);
    await page.unroute('**/*.js');
  }
}

async function playTouch(page, url) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const pad = page.locator('#touch-pad');
  const button = key => pad.locator('[data-pad=' + key + ']');
  const center = async (key, id) => {
    const rect = await button(key).boundingBox();
    return { id, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  };
  const sample = (ticks = 1) => page.evaluate(n => {
    window.runTest.advance(n, true);
    return window.runTest.snapshot();
  }, ticks);
  const log = () => page.evaluate(() => window.runTest.combat());
  await page.goto(url + '?encounter=training&thu-nhap');
  await page.locator('.sector[data-form=fire]').tap();
  assert.equal(await pad.isVisible(), false);
  await page.locator('#ready-form').tap();
  await page.locator('[data-play=training]').tap();
  await pad.waitFor();
  assert.equal(await pad.locator('button:visible').count(), 4);
  const initial = await sample();
  assert.deepEqual(initial.aim, { x: -.95, z: -3.4 });
  const arena = await page.locator('#arena').boundingBox();
  await page.touchscreen.tap(arena.x + arena.width * .65, arena.y + arena.height * .5);
  const point = (await sample()).aim;
  assert.ok(point.x > 0);
  assert.deepEqual((await log()).primary, []);
  await button('secondary').tap();
  assert.deepEqual((await sample()).aim, initial.aim);
  assert.deepEqual((await log()).specialAim, point);
  assert.equal((await log()).secondary, 1);

  const left = await center('move', 1);
  const right = await center('primary', 2);
  const partial = { ...left, x: left.x + 15 };
  await touch('touchStart', left);
  await touch('touchMove', partial);
  const moving = await sample(2);
  assert.ok(moving.strength > 0 && moving.strength < 1 && moving.position.x > initial.position.x);
  await touch('touchStart', partial, right);
  await sample(20);
  await page.waitForTimeout(205);
  await touch('touchMove', partial, { ...right, y: right.y - 160 });
  await touch('touchEnd');
  assert.deepEqual((await sample()).movement, { x: 0, z: 0 });
  assert.deepEqual((await log()).primary, ['pressed', 'released']);
  assert.equal((await log()).gesture, 'hold');
  await button('primary').tap();
  assert.equal((await log()).gesture, 'tap');
  await touch('touchStart', partial);
  await touch('touchStart', partial, await center('dash', 3));
  const dash = await sample();
  assert.ok(dash.dashing);
  await touch('touchEnd');
  const after = await sample(15);
  assert.ok(Math.abs(Math.hypot(after.position.x - dash.position.x, after.position.z - dash.position.z) - 3.3) < .001);
  await touch('touchStart', left, right);
  await touch('touchCancel');
  assert.equal((await log()).primary.at(-1), 'cancelled');
  assert.equal(await pad.locator('[data-down]').count(), 0);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForFunction(() => [...document.querySelectorAll('[data-pad]')].every(button => {
    const r = button.getBoundingClientRect();
    return r.width >= 44 && r.top >= 0 && r.bottom <= innerHeight;
  }));
  await page.setViewportSize({ width: 1280, height: 820 });
  await pad.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + '?encounter=run4c&thu-nhap');
  await page.locator('.sector[data-form=storm]').tap();
  await page.locator('#ready-form').tap();
  await page.locator('[data-play=floor]').tap();
  await page.locator('#resume').waitFor();
  assert.equal(await pad.isVisible(), false);
  await page.locator('#resume').tap();
  await pad.waitFor();
  await touch('touchStart', await center('primary', 1));
  await sample(2);
  await page.keyboard.press('Escape');
  await pad.waitFor({ state: 'hidden' });
  await touch('touchEnd');
  await page.keyboard.press('Escape');
  await pad.waitFor();
  assert.equal((await sample()).primary, null);
  assert.equal(await pad.locator('[data-down]').count(), 0);
}

async function playTraining(page, url) {
  await page.goto(url + '?encounter=boss');
  await textIs(page, '#status', 'Chọn hệ');
  assert.deepEqual(await page.locator('.modes a').evaluateAll(links => links.map(a => a.dataset.mode)), ['run4c', 'training', 'dodge']);
  assert.equal(await page.locator('.modes [aria-current=page]').getAttribute('data-mode'), 'run4c');
  await page.locator('.modes a[data-mode=training]').click();
  await textIs(page, '#arena-mode', 'Phòng tập');
  for (const form of ['wind', 'grass', 'earth', 'ice', 'storm', 'fire']) {
    await page.locator('.sector[data-form=' + form + ']').click();
    await page.locator('#ready-form').click();
    await textIs(page, '#status', 'Đang tập');
    await page.waitForFunction(() => window.runTest.snapshot().tick > 0);
    const state = await page.evaluate(() => window.runTest.snapshot());
    assert.equal(state.kinds.filter(kind => kind === 'target').length, 3);
    assert.equal(await page.locator('#clear-room, .run-gates').count(), 0);
    assert.equal(await page.locator('.run-hud').isVisible(), false);
    assert.equal(await page.locator('#training-tip').isVisible(), true);
    await page.keyboard.press('Space');
    await textIs(page, '#dash-readout', '2/2');
    await page.keyboard.press('r');
    await textIs(page, '#status', 'Chọn hệ');
  }
  await page.locator('.modes a[data-mode=dodge]').click();
  await textIs(page, '#arena-mode', 'Phòng né chiêu');
  await page.locator('.sector[data-form=storm]').click();
  await page.locator('#ready-form').click();
  await textIs(page, '#status', 'Đang tập');
  const { kinds } = await page.evaluate(() => window.runTest.snapshot());
  assert.equal(kinds.filter(kind => ['charger', 'shooter', 'rift'].includes(kind)).length, 5);
  assert.equal(kinds.includes('target'), false);
  assert.equal(await page.locator('#dodge-tip').isVisible(), true);
  assert.equal(await page.locator('#training-tip').isVisible(), false);
}

async function playFloor(page, url, fullRoute) {
  const click = selector => page.locator(selector).click();
  const overlay = phase => page.locator('#pause-overlay[data-phase=' + phase + ']').waitFor();
  if (fullRoute) {
    await page.goto(url + '?encounter=run4b');
    await textIs(page, '#arena-mode', 'Demo 4C · Tầng 0');
    await page.goto(url + '?encounter=run4a');
    await textIs(page, '#arena-mode', 'Demo 4C · Tầng 0');
    assert.equal(await page.locator('.modes [aria-current=page]').getAttribute('data-mode'), 'run4c');
  } else {
    await page.goto(url + '?encounter=training');
    await click('[data-mode=run4c]');
  }
  await click('.sector[data-form=ice]');
  await click('#ready-form');
  await overlay('intro');
  await page.locator('#stat-hp').fill('450');
  const jump = async room => {
    await page.selectOption('#test-room', String(room));
    await click('#jump-room');
    await overlay('intro');
    assert.equal(await page.inputValue('#stat-hp'), '450');
    assert.match(await page.textContent('#run-room'), new RegExp('Test · Phòng ' + room + '/14'));
  };
  if (!fullRoute) {
    await jump(14);
    await page.waitForFunction(() => document.querySelector('#boss-hud-name').textContent.includes('Kharvex'));
    assert.equal(await page.locator('.boss-hud progress').evaluate(bar => bar.value / bar.max), 1);
    await click('#resume');
    await jump(11);
    await click('#resume');
    await jump(2);
    await jump(7);
  }
  const start = fullRoute ? 1 : 7;
  let rare = 0;
  for (let room = start; room <= (fullRoute ? 14 : 8); room++) {
    await overlay('intro');
    assert.match(await page.textContent('#run-room'), new RegExp('Phòng ' + room + '/14'));
    await click('#resume');
    if (room === 1 || room === 8) {
      const wave = await page.evaluate(() => window.runTest.defeatThree());
      assert.ok(wave.opening >= 3 && wave.opening <= 5);
      assert.equal(wave.markers, 3);
      assert.match(wave.progress, /Đã hạ 3\/1[0-5] · Đang gọi 3/);
      await page.waitForFunction(() => !window.runTest.snapshot().kinds.includes('summon'));
      assert.equal(await page.locator('.run-gates-card:visible').count(), 0);
    }
    if (room === 7) await checkBossAim(page);
    assert.equal(await page.locator('.boss-hud').isVisible(), room === 7 || room === 14);
    if (room === 14) assert.match(await page.textContent('#boss-hud-name'), /Kharvex/);
    await click('#clear-room');
    if (room === 14) break;
    const cards = page.locator('.run-gates-card');
    await cards.first().waitFor();
    assert.equal(await cards.count(), 2);
    assert.notEqual(await cards.first().getAttribute('data-upgrade'), await cards.last().getAttribute('data-upgrade'));
    rare += await page.locator('.run-gates-card[data-rarity=Rare]').count();
    if (room === 7) {
      assert.equal(await page.locator('.boss-hud').isVisible(), false);
      assert.match(await page.textContent('.run-gates-panel'), /Bờ tổ/);
    }
    if (room % 2) await cards.first().click();
    else await page.keyboard.press('2');
    if (room === 6) {
      await overlay('rest');
      assert.equal(await page.textContent('#summary-rooms'), '6/14');
      await click('#resume');
    }
  }
  if (fullRoute) {
    await overlay('victory');
    assert.equal(await page.locator('.boss-hud').isVisible(), false);
    assert.equal(rare, 1);
    assert.equal(await page.textContent('#summary-rooms'), '14/14');
    assert.match(await page.textContent('#run-reward'), /13\/13/);
    await click('#resume');
  } else await page.keyboard.press('r');
  await page.locator('.attune').waitFor();
  assert.equal(await page.locator('#test-room').isVisible(), false);
}

async function playDemo(page, url, form) {
  const air = form === 'wind';
  await page.goto(url + (air ? '?encounter=run3a' : '?encounter=run2b'));
  const click = selector => page.locator(selector).click();
  const stat = key => page.locator('#stat-' + key);
  assert.equal(await page.locator('.sector').count(), 6);
  await page.mouse.move(4, 4);
  assert.equal(await page.locator('.element-list dt').count(), 6);
  const icons = await page.locator('.sector .crest svg').evaluateAll(nodes => nodes.map(n => n.innerHTML));
  assert.equal(new Set(icons).size, 6);
  assert.equal(await page.locator('.sector[aria-disabled=true]').count(), 0);
  assert.deepEqual(await page.locator('.sector').evaluateAll(nodes => nodes.map(n => n.ariaLabel)),
    ['Pyro', 'Aero', 'Nature', 'Galacier', 'Earth', 'Thunder']);
  const ready = page.locator('#ready-form');
  assert.ok(await ready.isDisabled());
  await click(air ? '[data-form=ice]' : '[data-form=wind]');
  await page.waitForTimeout(1400);
  assert.ok(await ready.isVisible());
  await page.locator('[data-form=' + form + ']').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.sector[aria-pressed=true]').getAttribute('data-form'), form);
  await click('[data-form=earth]');
  await click('[data-form=grass]');
  await click('[data-form=' + form + ']');
  assert.equal(await page.locator('.sector[aria-pressed=true]').getAttribute('data-form'), form);
  assert.equal(await page.locator('.dial').getAttribute('data-active'), form);
  assert.ok(await ready.isEnabled());
  await ready.click();
  await page.locator('#resume').waitFor();
  assert.equal(await stat('mana').isVisible(), !air && form !== 'earth');
  assert.equal(await stat('armor').isVisible(), form === 'earth');
  assert.equal(await stat('hp').inputValue(), ({ grass: '90', earth: '175', ice: '150', storm: '100', wind: '75', fire: '75' })[form]);
  if (form === 'earth') {
    await stat('armor').fill('65');
    await textIs(page, '#energy-readout', '65/65');
  }
  await stat('hp').fill('450');
  await stat('dmg').fill('201');
  await stat('cr').fill('75');
  await stat('haste').fill('2.5');
  await click('.test-stats summary');
  assert(!await page.locator('#clear-room').isVisible());
  await click('.test-stats summary');
  let dmg = 201;
  let rare = 0;
  for (let room = 1; room <= 6; room++) {
    await page.locator('#pause-overlay[data-phase=intro]').waitFor();
    assert.equal(await stat('dmg').inputValue(), String(dmg));
    await click('#resume');
    if (room === 1) {
      if (form === 'grass' || form === 'earth') {
        const b = await page.locator('#arena').boundingBox();
        const x = b.x + 0.62 * b.width, y = b.y + 0.43 * b.height;
        await page.mouse.click(x, y, { button: 'right' });
        if (form === 'grass') await textIs(page, '#energy-readout', '60/75');
        else {
          await page.waitForFunction(() => /Húc [0-9]/.test(document.querySelector('#strike-readout').textContent));
        }
      }
      await stat('spd').fill('200');
      assert.equal(await stat('spd').inputValue(), '200');
      if (air) {
        const b = await page.locator('#arena').boundingBox();
        const x = b.x + b.width * 0.54, y = b.y + b.height * 0.33;
        await page.mouse.click(x, y);
        await textIs(page, '#energy-readout', '7/8');
        await page.mouse.click(x, y, { button: 'right' });
        await textIs(page, '#energy-readout', '8/8');
      }
    }
    assert.equal(await page.locator('#ground-size').textContent(), room === 6 ? 'Mặt sân 26 × 20 m' : 'Mặt sân 34 × 26 m');
    if (room === 6) await checkBossAim(page);
    await click('#clear-room');
    if (room === 6) break;
    const cards = page.locator('.run-gates-card');
    await cards.first().waitFor();
    const pair = await cards.evaluateAll(nodes => nodes.map(c => [c.dataset.upgrade, c.dataset.rarity]));
    assert.equal(pair.length, 2);
    assert.notEqual(pair[0][0], pair[1][0]);
    for (const [key, rarity] of pair) {
      assert(!['cr', 'haste'].includes(key));
      if (air || form === 'earth') assert.notEqual(key, 'mana');
      if (form !== 'earth') assert.notEqual(key, 'armor');
      if (rarity === 'Rare') rare++;
    }
    const index = room % 2;
    if (pair[index][0] === 'dmg') dmg += 10;
    if (index) await cards.nth(index).click();
    else await page.keyboard.press('1');
    if (room === 5) {
      await page.locator('#pause-overlay[data-phase=rest]').waitFor();
      await click('#resume');
    }
  }
  await page.locator('#pause-overlay[data-phase=victory]').waitFor();
  assert.equal(rare, 1);
  await click('#resume');
  await page.locator('.attune').waitFor();
  assert.ok(await ready.isDisabled());
  assert.equal(await page.locator('.dial[data-active],.sector[aria-pressed=true]').count(), 0);
  await click('[data-form=wind]');
  await ready.click();
  await page.locator('#resume').waitFor();
  assert.equal(await stat('dmg').inputValue(), '75');
  await click('#resume');
  await click('#clear-room');
  await page.locator('.run-gates-card').first().waitFor();
  await page.keyboard.press('r');
  await page.locator('.attune').waitFor();
  assert(!await page.locator('.run-gates-card').first().isVisible());
}

async function playRun(page, url, reward, viewport) {
  const vitality = reward === 'vitality';
  const start = page.locator('#resume');
  const canvas = page.locator('#arena');
  const gatePanel = page.locator('.run-gates-panel');
  await page.goto(`${url}?encounter=run`);
  await waitReady(page, 1, [100, 100], 2);
  const timeOrigin = await page.evaluate(() => performance.timeOrigin);
  await focused(start);
  assert.equal(await page.locator('.modes a').count(), 3);
  assert.equal(await page.locator('#training-tip').isVisible(), false);
  assert.equal(await page.locator('#run-tip').isVisible(), true);

  await page.keyboard.press('1');
  await page.keyboard.press('Escape');
  await textIs(page, '#status', 'Sẵn sàng');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await textIs(page, '#status', 'Sẵn sàng');
  await page.keyboard.up('Enter');
  await textIs(page, '#status', 'Đang đấu');
  await focused(canvas);

  await page.keyboard.press('Escape');
  await textIs(page, '#status', 'Tạm dừng');
  assert.equal(await page.locator('#pause-overlay').isVisible(), false);
  await focused(page.locator('#pause'));
  await page.keyboard.press('Space');
  await textIs(page, '#status', 'Đang đấu');
  await page.keyboard.down('w');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  const other = await page.context().newPage();
  try {
    await other.bringToFront();
    await textIs(page, '#status', 'Tạm dừng');
  } finally {
    await other.close();
    await page.bringToFront();
  }
  await textIs(page, '#status', 'Tạm dừng');
  assert.deepEqual((await page.evaluate(() => window.runTest.snapshot())).movement, { x: 0, z: 0 });
  await page.keyboard.up('w');
  await page.keyboard.press('Escape');
  await textIs(page, '#status', 'Đang đấu');
  await focused(canvas);

  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width * 0.35, bounds.y + bounds.height * 0.45);
  await page.mouse.down();
  await page.waitForFunction(() => window.runTest.snapshot().primary !== null);
  await page.keyboard.down('Enter');
  const hp = vitality ? 99 : 24;
  await page.evaluate((hp) => window.runTest.clearRoom({ hp, energy: 0 }), hp);
  await textIs(page, '#status', 'Chọn cổng');
  await gatePanel.waitFor();
  await textIs(page, '#energy-readout', '0/70');
  assert.equal(await page.locator('#pause-overlay').isVisible(), false);
  await focused(gatePanel.getByRole('heading'));
  const vitalityCard = gatePanel.getByRole('button', { name: /Sinh lực/ });
  const thunderCard = gatePanel.getByRole('button', { name: /Bước sấm/ });
  assert.equal((await page.evaluate(() => window.runTest.snapshot())).primary, null);
  if (!vitality) await page.mouse.up();
  await page.keyboard.press('Tab');
  await focused(vitalityCard);
  await page.keyboard.down('Enter'); // Lặp Enter đã được giữ từ trong trận.
  await page.keyboard.up('Enter');
  await textIs(page, '#status', 'Chọn cổng');
  await page.waitForFunction(() => window.runTest.glow() === 1);
  const gateBounds = await gatePanel.boundingBox();
  const hudBounds = await page.locator('.combat-hud').boundingBox();
  assert.ok(gateBounds.y + gateBounds.height <= bounds.y + bounds.height);
  assert.ok(hudBounds.y + hudBounds.height <= viewport.height);

  const carried = (await page.evaluate(() => window.runTest.snapshot())).hp;
  if (vitality && viewport.width === 1366) await page.keyboard.press('Enter');
  else if (vitality) await page.keyboard.press('1');
  else if (viewport.width === 1366) await page.keyboard.press('2');
  else {
    await page.keyboard.down('Space');
    await thunderCard.click();
    await page.keyboard.up('Space');
  }

  if (vitality) await page.mouse.up();

  const second = await waitReady(page, 2, [carried + (vitality ? 25 : 0), vitality ? 125 : 100], vitality ? 2 : 3);
  if (vitality) assert.ok(second.hp > 100, 'Ca Sinh lực cần hiển thị HP hiện tại trên 100');
  else assert.ok(second.hp <= 24, 'Ca Bước sấm cần giữ lượng HP thấp');
  assert.match(await page.locator('#run-reward').textContent(), vitality ? /Sinh lực.*\+25 HP/ : /Bước sấm.*3 lượt Dash/);
  assert.deepEqual(second.kinds.filter((kind) => kind === 'charger' || kind === 'shooter'), vitality
    ? ['charger', 'charger', 'shooter'] : ['charger', 'shooter', 'shooter']);
  assert.ok(second.ids.every((id) => !id.includes('outpost')));
  await focused(start);
  await page.keyboard.press('2');
  await textIs(page, '#status', 'Sẵn sàng');
  await start.click();
  await textIs(page, '#status', 'Đang đấu');
  await textIs(page, '#run-progress', 'Còn 3 quái');
  await page.evaluate((hp) => window.runTest.clearRoom({ hp, energy: 0 }), vitality ? second.hp : 0);
  await textIs(page, '#status', vitality ? 'Chiến thắng' : 'Thất bại');
  assert.match(await page.locator('#overlay-detail').textContent(), vitality
    ? /Phòng 2\/2 · Khu phong tỏa.*Sinh lực/ : /Phòng 2\/2 · Khu phong tỏa.*0\/100 HP.*Bước sấm/);
  await focused(start);
  if (vitality) {
    await page.keyboard.down('Space');
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
  } else await page.keyboard.press('r');
  await waitReady(page, 1, [100, 100], 2);
  await textIs(page, '#run-reward', 'Thưởng · Chưa chọn');
  await focused(start);
  assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin);
  await page.reload();
  await waitReady(page, 1, [100, 100], 2);
}

async function checkStartClicks(page, hold) {
  const start = await page.locator('#resume').boundingBox();
  const x = start.x + start.width / 2;
  const y = start.y + start.height / 2;
  if (hold) {
    await page.mouse.click(x, y);
    await page.mouse.down({ clickCount: 2 });
    await Promise.all([page.evaluate(() => window.runTest.advance(12)), page.waitForTimeout(245)]);
    await page.mouse.up({ clickCount: 2 });
  } else {
    await page.mouse.dblclick(x, y);
  }

  const combat = (ticks) => page.evaluate((ticks) => {
    window.runTest.advance(ticks);
    return window.runTest.combat();
  }, ticks);
  const afterClick = await combat(1);
  assert.deepEqual(afterClick.mouse, [['resume', 1], ['arena', 2]]);
  assert.deepEqual(afterClick, {
    melee: [], charged: false, flew: false, energy: 70, primary: [], secondary: 0, mouse: afterClick.mouse,
  });

  // Một chuỗi mới ngay tại điểm vừa nhấp vẫn đánh được, kể cả hai nhấp trên sân.
  await page.mouse.click(x, y);
  assert.equal((await combat(15)).melee.length, 1);
  await page.mouse.dblclick(x, y);
  const afterAttacks = await combat(33);
  assert.equal(afterAttacks.melee.length, 3);
  assert.deepEqual(afterAttacks.mouse.slice(2), [['arena', 1], ['arena', 1], ['arena', 2]]);
  assert.deepEqual(afterAttacks.primary, ['pressed', 'released', 'pressed', 'released', 'pressed', 'released']);
  assert.equal(afterAttacks.charged, false);
  assert.equal(afterAttacks.flew, false);
  assert.equal(afterAttacks.energy, 70);
  await page.mouse.click(x, y, { button: 'right' });
  assert.equal((await combat(0)).secondary, 1);
}

async function playStartRegression(page, url, room, hold) {
  // Điều khiển tick để đo đúng lúc nhận lệnh, kể cả khi Chromium vẽ chậm.
  await page.goto(`${url}?encounter=run&thu-nhap`);
  await page.evaluate(() => window.runTest.advance(0, true));
  await waitReady(page, 1, [100, 100], 2);
  if (room === 2) {
    if (hold) await page.locator('#resume').evaluate((button) => button.click());
    else await page.keyboard.press('Enter');
    await textIs(page, '#status', 'Đang đấu');
    await page.evaluate(() => {
      window.runTest.clearRoom({ hp: 100, energy: 70 });
      window.runTest.advance(1, true);
    });
    await textIs(page, '#status', 'Chọn cổng');
    const carried = (await page.evaluate(() => window.runTest.snapshot())).hp;
    await page.keyboard.press('2');
    await waitReady(page, 2, [carried, 100], 3);
  }
  await checkStartClicks(page, hold);
}

async function rotatedCover(page, url) {
  await page.goto(`${url}?encounter=run&thu-nhap`);
  await page.evaluate(() => window.runTest.advance(0, true));
  await page.keyboard.press('Enter');
  await page.evaluate(() => {
    window.runTest.clearRoom({ hp: 82, energy: 35 });
    window.runTest.advance(1, true);
  });
  await textIs(page, '#status', 'Chọn cổng');
  const layer = page.locator('.run-gates');
  for (const yaw of ['62', '-125']) {
    await page.locator('#camera-azimuth').fill(yaw);
    await page.evaluate(() => window.runTest.advance(0, true));
    const point = await page.evaluate(() => window.runTest.aperture(false));
    await page.mouse.move(point.x, point.y);
    assert.equal(await layer.getAttribute('data-over-aperture'), '');
    assert.equal(await page.evaluate(() => window.runTest.glow()), 1);
    await page.evaluate(() => window.runTest.aperture(true));
    await page.mouse.move(point.x + 2, point.y);
    assert.equal(await layer.getAttribute('data-over-aperture'), null);
    assert.equal(await page.evaluate(() => window.runTest.glow()), 0);
    await page.mouse.click(point.x + 2, point.y);
    await textIs(page, '#status', 'Chọn cổng');
    await page.evaluate(() => window.runTest.aperture(false));
  }
  await page.locator('.run-gates-card[data-reward="vitality"]').click();
  await waitReady(page, 2, [107, 125], 2);
}

async function groundedHammerHud(page, url, victory) {
  await page.goto(`${url}?encounter=run&thu-nhap`);
  const advance = (ticks) => page.evaluate((ticks) => window.runTest.advance(ticks, true), ticks);
  const snapshot = () => page.evaluate(() => window.runTest.snapshot());
  const bounds = await page.locator('#arena').boundingBox();
  const rightClickArena = () => page.mouse.click(
    bounds.x + bounds.width * 0.37, bounds.y + bounds.height * 0.35, { button: 'right' },
  );
  async function groundHammer() {
    await rightClickArena();
    await advance(34);
    assert.equal((await snapshot()).hammer, 'grounded');
    await textIs(page, '#strike-readout', 'Bấm phải để thu búa');
  }

  await advance(0);
  await waitReady(page, 1, [100, 100], 2);
  await textIs(page, '#strike-readout', 'Búa trong tay');
  await page.keyboard.press('Enter');
  await groundHammer();
  await page.keyboard.press('Escape');
  await advance(0);
  await textIs(page, '#strike-readout', 'Tạm dừng');
  await page.keyboard.press('Escape');
  await advance(0);
  await textIs(page, '#strike-readout', 'Bấm phải để thu búa');
  await rightClickArena();
  await advance(1);
  assert.equal((await snapshot()).hammer, 'returning');
  await textIs(page, '#strike-readout', 'Búa đang bay về');
  await advance(34);
  assert.equal((await snapshot()).hammer, 'held');
  assert.match(await page.locator('#strike-readout').textContent(), /Ném lại sau/);
  await rightClickArena();
  await advance(1);
  assert.equal((await snapshot()).hammer, 'held');
  await advance(59);
  await groundHammer();

  await page.evaluate(() => window.runTest.clearRoom({ hp: 82, energy: 70 }));
  await advance(180);
  await textIs(page, '#status', 'Chọn cổng');
  const frozen = await snapshot();
  assert.equal(frozen.hammer, 'grounded');
  assert.equal(await page.locator('#strike-readout').textContent(), 'Chọn cổng để tiếp tục');
  const point = await page.evaluate(() => window.runTest.aperture(false));
  await page.mouse.move(point.x, point.y);
  assert.equal(await page.locator('.run-gates').getAttribute('data-over-aperture'), '');
  await page.mouse.click(point.x, point.y, { button: 'right' });
  await page.locator('.run-gates-card[data-reward="vitality"]').click({ button: 'right' });
  await advance(34);
  await textIs(page, '#status', 'Chọn cổng');
  assert.deepEqual(await snapshot(), frozen);
  assert.equal(await page.evaluate(() => window.runTest.combat().secondary), 4);

  await page.keyboard.press('1');
  await waitReady(page, 2, [frozen.hp + 25, 125], 2);
  await page.keyboard.press('Enter');
  await groundHammer();
  await page.evaluate((won) => window.runTest.clearRoom({ hp: won ? 100 : 0, energy: 70 }), victory);
  await advance(1);
  await textIs(page, '#status', victory ? 'Chiến thắng' : 'Thất bại');
  assert.equal((await snapshot()).hammer, 'grounded');
  assert.equal(await page.locator('#strike-readout').textContent(), 'Lượt đã kết thúc');
}

test('Chromium kiểm tra Demo 4C, Demo 3A, Phòng tập và các liên kết cũ', async (t) => {
  const assets = await bundle();
  const contentTypes = { '.js': 'text/javascript', '.css': 'text/css' };
  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/favicon.ico') { response.writeHead(204).end(); return; }
    const body = assets.get(path);
    if (body === undefined) { response.writeHead(404).end(); return; }
    response.setHeader('Content-Type', contentTypes[extname(path)] ?? 'text/html; charset=utf-8');
    response.end(body);
  });
  let browser;
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const url = `http://127.0.0.1:${server.address().port}/`;
    browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    await scenario(t, browser, { width: 390, height: 844 }, 'Cảm ứng đa điểm, ngắm và xoay màn hình',
      page => playTouch(page, url), { hasTouch: true, isMobile: true });
    for (const viewport of viewports) {
      await scenario(t, browser, viewport, 'Nền tối khi mở và tải lại trước khi game sẵn sàng',
        page => checkFirstPaint(page, url));
      await scenario(t, browser, viewport, 'Phòng tập · sáu hệ và đổi hệ', page => playTraining(page, url));
      await scenario(t, browser, viewport, '4C · tầng 0 và vào thẳng phòng mẫu',
        page => playFloor(page, url, viewport.width === 1366));
      await scenario(t, browser, viewport, '3A · biến thân, chỉnh chỉ số, dọn quái, năm cổng và Varkha',
        page => playDemo(page, url, viewport.width === 1366 ? 'wind' : 'storm'));
      const fighter = viewport.width === 1366 ? 'grass' : 'earth';
      await scenario(t, browser, viewport, '3F · ' + fighter + ' qua sáu phòng', page => playDemo(page, url, fighter));
      const caster = viewport.width === 1366 ? 'ice' : 'fire';
      await scenario(t, browser, viewport, '3A · ' + caster + ' qua sáu phòng', page => playDemo(page, url, caster));
      await scenario(t, browser, viewport, 'Lời nhắc khi búa nằm đất ở cổng và màn kết quả',
        (page) => groundedHammerHud(page, url, viewport.width === 1366));
      await scenario(t, browser, viewport, 'Vật che trên sân khi xoay camera', (page) => rotatedCover(page, url));
      for (const room of [1, 2]) {
        for (const hold of [false, true]) {
          const label = hold ? 'Giữ nhấp thứ hai 245 ms' : 'Nhấp đúp Bắt đầu';
          await scenario(t, browser, viewport, `${label} ở phòng ${room}`, (page) => playStartRegression(page, url, room, hold));
        }
      }
      for (const [reward, name] of [['vitality', 'Sinh lực'], ['thunder', 'Bước sấm']]) {
        await scenario(t, browser, viewport, `Hành trình qua ${name}`, (page) => playRun(page, url, reward, viewport));
      }
      for (const [mode, label, intro] of [
        ['charger', 'Húc Giáp', 'Bắt đầu'], ['shooter', 'Gai Nhãn', 'Bắt đầu'],
        ['arena', 'Võ đài', 'Bắt đầu đợt 1'],
      ]) {
        await scenario(t, browser, viewport, label, async (page) => {
          await page.goto(`${url}${mode ? `?encounter=${mode}` : ''}`);
          await page.waitForFunction(() => document.querySelectorAll('#dash-slots .dash-slot').length === 2);
          assert.match(await page.locator('#arena-mode').textContent(), new RegExp(label));
          assert.equal(await page.locator('.modes a').count(), 3);
          assert.equal(await page.locator('.run-hud').isVisible(), false);
          assert.equal(await page.locator('.run-gates').count(), 0);
          if (intro) {
            await textIs(page, '#resume', intro);
            await page.locator('#resume').click();
          }
          await page.waitForFunction(() => document.querySelector('#status')?.dataset.state === 'open');
          await page.keyboard.press('Escape');
          await page.locator('#pause-overlay').waitFor();
          await page.keyboard.press('Escape');
          await page.locator('#pause-overlay').waitFor({ state: 'hidden' });
          await page.keyboard.press('r');
          await textIs(page, '#hp-readout', '100/100 HP');
          await textIs(page, '#energy-readout', '70/70');
          if (intro) await textIs(page, '#resume', intro);
        });
      }
    }
  } finally {
    await browser?.close();
    if (server.listening) {
      server.closeAllConnections();
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  }
});
