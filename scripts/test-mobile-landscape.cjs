const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const url = new URL('?encounter=run4c&bong=nhe', process.env.VITE_MOBILE_URL || 'http://127.0.0.1:55299/').href;
const pad = '#touch-pad button';
const auxiliary = '.topbar, .panel, .stage-footer, .test-stats, .room-picker, .camera-panel';

async function open(page) {
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/\/src\/main\.ts(?:\?|$)/, async route => {
    const response = await route.fetch();
    const source = await response.text();
    const loop = 'const loop = startFrameLoop(simulation, render);';
    assert.ok(source.includes(loop), 'Use the Vite development server');
    // Advance the real simulation on demand so the tests can check input and reach later rooms quickly.
    await route.fulfill({ response, body: source.replace(loop, `
      const loop = { resetClock() {} };
      window.mobileTest = {
        player: () => getPlayer(state),
        get phase() { return run.status().phase; },
        step(ticks = 1) {
          for (let i = 0; i < ticks; i++) simulation.step();
          render();
        },
        clearRoom: () => clearTestRoom(state, simulation.dispatch),
        defeat: () => { getCombatHealth(getPlayer(state)).hp = 0; },
      };
    `) });
  });
  await page.goto(url);
  await page.locator('.attune').waitFor();
  return errors;
}

async function fits(page, selectors, active = false) {
  await page.locator('html[data-phone-landscape]').waitFor({ state: 'attached' });
  assert.equal(await page.locator(`:is(${auxiliary}):visible`).count(), 0);
  assert.equal(await page.locator(`${pad}:visible`).count(), active ? 4 : 0);
  const problems = await page.evaluate(({ selectors, active, pad }) => {
    window.scrollTo(0, 900);
    const { offsetLeft, offsetTop, width, height } = visualViewport;
    const root = document.documentElement;
    const errors = [];
    if (scrollX || scrollY || root.scrollHeight > root.clientHeight || root.scrollWidth > root.clientWidth) {
      errors.push('The document can scroll');
    }
    const arena = document.querySelector('#arena').getBoundingClientRect();
    if (Math.abs(arena.width - width) > 1) errors.push('The arena does not span the visible width');
    for (const selector of ['#arena', ...selectors, ...(active ? [pad] : [])]) {
      const nodes = [...document.querySelectorAll(selector)].filter(node => !!node.getClientRects().length);
      if (!nodes.length) errors.push(`${selector} is hidden`);
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        if (rect.top < offsetTop - 1 || rect.bottom > offsetTop + height + 1 ||
            rect.left < offsetLeft - 1 || rect.right > offsetLeft + width + 1) {
          errors.push(`${selector} is outside the visible area (${JSON.stringify(rect)})`);
        }
        if (node.matches('button') && !node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))) {
          errors.push(`${selector} cannot be tapped`);
        }
      }
    }
    return errors;
  }, { selectors, active, pad });
  assert.deepEqual(problems, []);
}

async function gestureScope(page, stageAction) {
  const actual = await page.evaluate(() => {
    const stage = document.querySelector('.stage');
    const surface = document.querySelector('#arena');
    const hud = document.querySelector('.combat-hud');
    const outside = document.querySelector('.panel');
    function dispatch(target, type, touches = []) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'touches', { value: touches.map(target => ({ target })) });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    }
    const result = {
      stage: getComputedStyle(stage).touchAction,
      outside: getComputedStyle(outside).touchAction,
      singleTouch: dispatch(surface, 'touchstart', [surface]),
      singleMove: dispatch(surface, 'touchmove', [surface]),
      hudPinch: dispatch(hud, 'touchstart', [surface, hud]),
      mixedStart: dispatch(outside, 'touchstart', [surface, outside]),
      mixedMove: dispatch(outside, 'touchmove', [surface, outside]),
      mixedGesture: dispatch(document.body, 'gesturechange'),
    };
    dispatch(outside, 'touchcancel');
    result.stageGesture = dispatch(hud, 'gesturestart');
    result.outsideGestureAfterCancel = dispatch(outside, 'gesturechange');
    result.outsideStart = dispatch(outside, 'touchstart', [outside, outside]);
    result.outsideMove = dispatch(outside, 'touchmove', [outside, outside]);
    result.outsideGesture = dispatch(outside, 'gesturestart');
    dispatch(outside, 'touchend');
    return result;
  });
  const guarded = stageAction !== 'auto';
  assert.deepEqual(actual, {
    stage: stageAction, outside: 'auto', singleTouch: false, singleMove: false,
    hudPinch: guarded, mixedStart: guarded, mixedMove: guarded, mixedGesture: guarded,
    stageGesture: guarded, outsideGestureAfterCancel: false, outsideStart: false, outsideMove: false, outsideGesture: false,
  });
}

async function touchCombat(page, context, engine) {
  const tap = selector => page.locator(selector).tap();
  const step = ticks => page.evaluate(ticks => window.mobileTest.step(ticks), ticks);
  await tap('[data-pad="primary"]');
  await step();
  assert.equal(await page.evaluate(() => window.mobileTest.player().caster.pose?.type), 'bolt');
  await tap('[data-pad="secondary"]');
  await step();
  assert.equal(await page.evaluate(() => window.mobileTest.player().caster.rains.length), 1);

  if (engine === 'chromium') {
    const cdp = await context.newCDPSession(page);
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const zoom = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(visualViewport.scale))));
    async function pinchHud() {
      const hud = await page.locator('.run-hud').boundingBox();
      const points = offset => [-offset, offset].map((dx, id) => ({
        x: hud.x + hud.width / 2 + dx, y: hud.y + hud.height / 2, id,
      }));
      const before = await zoom();
      await send('touchStart', points(20));
      for (const offset of [35, 55, 85]) await send('touchMove', points(offset));
      await send('touchEnd', []);
      assert.equal(await zoom(), before);
    }
    await pinchHud();
    const stick = await page.locator('[data-pad="move"]').boundingBox();
    const dash = await page.locator('[data-pad="dash"]').boundingBox();
    const left = { x: stick.x + stick.width * .8, y: stick.y + stick.height / 2, id: 1 };
    const right = { x: dash.x + dash.width / 2, y: dash.y + dash.height / 2, id: 2 };
    await send('touchStart', [left]);
    await step(6);
    assert.ok(await page.evaluate(() => window.mobileTest.player().walkStrength > 0));
    await send('touchStart', [left, right]);
    assert.equal(await page.locator(`${pad}[data-down]`).count(), 2);
    await step();
    const scale = await zoom();
    await send('touchMove', [{ ...left, x: left.x - 55 }, { ...right, x: right.x + 55 }]);
    assert.equal(await zoom(), scale);
    assert.equal(await page.locator(`${pad}[data-down]`).count(), 2);
    await send('touchEnd', []);
    await step();
    assert.equal(await page.locator(`${pad}[data-down]`).count(), 0);
    assert.equal(await page.evaluate(() => window.mobileTest.player().movement.x), 0);
    await send('touchStart', [left]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('html:not([data-phone-landscape])').waitFor({ state: 'attached' });
    assert.equal(await page.locator(`${pad}[data-down]`).count(), 0);
    await step();
    assert.equal(await page.evaluate(() => window.mobileTest.player().movement.x), 0);
    await send('touchEnd', []);
    await page.evaluate(() => window.scrollTo(0, 0));
    const canvas = await page.locator('#arena').boundingBox();
    const start = { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height * .7, id: 3 };
    await send('touchStart', [start]);
    for (const dy of [30, 60, 120]) await send('touchMove', [{ ...start, y: start.y - dy }]);
    await send('touchEnd', []);
    await page.waitForFunction(() => scrollY > 0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await pinchHud();
    await cdp.detach();
    await page.setViewportSize({ width: 1024, height: 480 });
  } else {
    await tap('[data-pad="dash"]');
    await step();
  }
  assert.ok((await page.locator('#dash-readout').textContent()).startsWith('1/2'));
}

async function phone(browser, engine) {
  const context = await browser.newContext({
    isMobile: true, hasTouch: true, viewport: { width: 1024, height: 480 }, deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = await open(page);
  const tap = selector => page.locator(selector).tap();
  await fits(page, ['.attune', '[data-form="fire"]', '#ready-form']);
  await tap('[data-form="fire"]');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.preview-stats:visible').waitFor();
  await gestureScope(page, 'pan-y');
  await page.locator('.preview-stats').scrollIntoViewIfNeeded();
  assert.ok(await page.evaluate(() => scrollY > 0));
  await page.setViewportSize({ width: 844, height: 390 });
  await fits(page, ['.attune', '#ready-form']);
  await tap('#ready-form');
  await fits(page, ['[data-play="training"]', '[data-play="floor"]', '#mode-choice-close']);
  await tap('[data-play="floor"]');
  await fits(page, ['#resume', '.run-hud', '.combat-hud']);
  await tap('#resume');
  await fits(page, ['#field-pause', '.run-hud', '.combat-hud'], true);
  await gestureScope(page, 'none');
  await touchCombat(page, context, engine);
  await tap('#field-pause');
  await fits(page, ['#resume', '#field-replay']);
  assert.equal(await page.locator('#resume').textContent(), 'Tiếp tục');
  await tap('#resume');

  await page.evaluate(() => {
    for (let i = 0; i < 4 && window.mobileTest.phase === 'fighting'; i++) {
      window.mobileTest.clearRoom();
      window.mobileTest.step(140);
    }
  });
  await fits(page, ['.run-gates-card:not([hidden])']);
  await page.locator('.run-gates-card:not([hidden])').first().tap();
  assert.match(await page.locator('#run-room').textContent(), /Phòng 2\/14/);

  for (const [room, boss] of [['7', 'Varkha'], ['14', 'Kharvex']]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#test-room:visible').waitFor();
    assert.ok(await page.locator('.camera-panel').isVisible());
    await page.locator('#test-room').selectOption(room);
    await tap('#jump-room');
    await page.locator('#jump-room').scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(() => scrollY > 0));
    await page.setViewportSize({ width: 844, height: 390 });
    await fits(page, ['#resume', '.boss-hud']);
    await tap('#resume');
    assert.ok(await page.getByRole('progressbar', { name: `Máu ${boss}`, exact: true }).isVisible());
    await fits(page, ['#field-pause', '.boss-hud', '.combat-hud'], true);
  }

  // Model Safari's toolbars and the iPhone's side and bottom safe areas.
  await page.evaluate(() => {
    const shell = document.querySelector('.shell');
    shell.style.setProperty('--safe-left', '47px');
    shell.style.setProperty('--safe-right', '47px');
    shell.style.paddingBottom = '21px';
  });
  for (const height of [272, 260]) {
    await page.evaluate(height => {
      Object.defineProperty(visualViewport, 'height', { configurable: true, value: height });
      visualViewport.dispatchEvent(new Event('resize'));
    }, height);
    const pause = await page.locator('#field-pause').boundingBox();
    const buttons = await page.locator(`${pad}, [data-skill="omega"]`).evaluateAll(nodes => nodes.map(node => {
      const { left, top, right, bottom } = node.getBoundingClientRect();
      return { name: node.dataset.pad ?? node.dataset.skill, left, top, right, bottom };
    }));
    // Round controls may share a bounding box corner, but their circles must stay apart.
    for (const [i, a] of buttons.entries()) for (const b of buttons.slice(i + 1)) {
      const gap = Math.hypot((a.left + a.right - b.left - b.right) / 2, (a.top + a.bottom - b.top - b.bottom) / 2) -
        (a.right - a.left + b.right - b.left) / 2;
      assert.ok(gap >= 0, `${a.name} overlaps ${b.name} at ${height}px`);
    }
    for (const { name, left, top, right, bottom } of buttons) {
      assert.ok(left >= 47 && right <= 844 - 47, `${name} must stay inside the safe area at ${height}px`);
      assert.ok(right <= pause.x || left >= pause.x + pause.width ||
        bottom <= pause.y || top >= pause.y + pause.height, `${name} overlaps Pause at ${height}px`);
    }
    await fits(page, ['#field-pause', '.boss-hud', '.combat-hud'], true);
    await page.touchscreen.tap(pause.x + pause.width / 2, pause.y + pause.height / 2);
    assert.equal(await page.locator('#status').getAttribute('data-state'), 'paused');
    await fits(page, ['#resume', '#field-replay']);
    await tap('#resume');
    assert.equal(await page.locator('#status').getAttribute('data-state'), 'open');
  }

  await page.evaluate(() => { window.mobileTest.defeat(); window.mobileTest.step(); });
  await fits(page, ['#resume', '#run-summary']);
  assert.equal(await page.locator('#overlay-title').textContent(), 'Keneji đã gục');
  await tap('#resume');
  await fits(page, ['.attune', '#ready-form']);
  assert.deepEqual(errors, []);
  await context.close();
}

// Simulate the measured Chrome layout. Only the document can be tested here,
// not the area outside the native iOS web view.
async function iphoneGutter(browser) {
  const page = await browser.newPage({
    viewport: { width: 808, height: 284 }, screen: { width: 896, height: 414 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 CriOS/159.0 Mobile/15E148 Safari/604.1',
    isMobile: true, hasTouch: true,
  });
  const errors = await open(page);
  const bounds = () => page.evaluate(() => {
    const root = document.documentElement;
    const shell = document.querySelector('.shell');
    const rect = shell.getBoundingClientRect();
    return {
      strip: root.hasAttribute('data-toolbar-strip'),
      colors: [root, document.body, shell].map(node => getComputedStyle(node).backgroundColor),
      bodyImage: getComputedStyle(document.body).backgroundImage,
      box: [rect.x, rect.y, rect.width, rect.height], overflow: root.scrollWidth - root.clientWidth,
    };
  });
  const layout = await bounds();
  assert.ok(layout.strip);
  assert.deepEqual(layout.box, [0, 0, 784, 352]);
  assert.equal(layout.overflow, 0);
  assert.deepEqual(layout.colors, Array(3).fill('rgb(16, 24, 26)'));
  assert.equal(layout.bodyImage, 'none');
  await page.locator('[data-form="fire"]').tap();
  await page.locator('#ready-form').tap();
  await page.locator('[data-play="floor"]').tap();
  await page.locator('#resume').tap();
  await page.locator('#field-pause').tap();
  await page.locator('#resume').waitFor();
  assert.deepEqual(await bounds(), layout);
  await page.setViewportSize({ width: 414, height: 700 });
  await page.locator('html:not([data-phone-landscape])').waitFor({ state: 'attached' });
  assert.match((await bounds()).bodyImage, /gradient/);
  assert.deepEqual(errors, []);
  await page.close();
}

async function desktop(browser) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = await open(page);
  assert.equal(await page.locator('html[data-phone-landscape]').count(), 0);
  assert.ok(await page.locator('.panel').isVisible());
  await gestureScope(page, 'auto');
  await page.locator('[data-form="fire"]').click();
  await page.locator('#ready-form').click();
  await page.locator('#resume').click();
  assert.equal(await page.locator(`${pad}:visible, #field-pause:visible`).count(), 0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pause-label').textContent(), 'Tiếp tục');
  assert.equal(await page.locator('#pause-overlay:visible').count(), 0);
  await page.locator('#pause').click();
  assert.equal(await page.locator('#status').getAttribute('data-state'), 'open');
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  for (const [name, engine] of Object.entries({ chromium, webkit })) {
    const browser = await engine.launch(name === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
    try {
      await iphoneGutter(browser);
      await phone(browser, name);
      await desktop(browser);
      console.log(`${name}: gesture scope, phone combat, boss rooms, pause/resume at 272px and 260px, and desktop passed`);
    } finally {
      await browser.close();
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
