const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base = process.env.PRACTICE_URL || 'http://127.0.0.1:5233/';
const shots = process.env.SHOTS;

async function check(browser, engine, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  // An installed iPhone web app can report no focus even while it is on screen.
  await context.addInitScript(() => { document.hasFocus = () => false; });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(30000);
  const tap = selector => page.locator(selector).tap();
  const state = () => page.locator('#status').getAttribute('data-state');
  const name = `${engine} ${width}x${height}`;
  const wide = width > height;
  const pause = wide ? '#field-pause' : '#pause';
  const resume = wide ? '#resume' : '#pause';
  const change = wide ? '#field-replay' : '#reset';
  async function choose(form, mode) {
    await tap(`[data-form="${form}"]`);
    await tap('#ready-form');
    await page.locator('.mode-choice').waitFor();
    if (shots) await page.screenshot({ path: `${shots}/choice-${engine}-${width}x${height}.png` });
    const problems = await page.locator('.mode-choice button').evaluateAll(nodes => nodes.filter(node => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return height < 44 || y < 0 || y + height > innerHeight || !node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    }).map(node => node.textContent));
    assert.deepEqual(problems, [], name);
    await tap(`[data-play="${mode}"]`);
  }

  // The home screen icon opens the root address, which is the practice room.
  await page.goto(base);
  await tap('[data-form="ice"]');
  await tap('#ready-form');
  await tap('#mode-choice-close');
  assert.ok(await page.locator('.attune').isVisible());
  await choose('ice', 'training');
  assert.equal(await state(), 'open', name);
  for (let i = 0; i < 3; i++) {
    await tap(pause);
    assert.equal(await state(), 'paused', name);
    await tap(resume);
    assert.equal(await state(), 'open', name);
  }
  await tap(pause);
  if (shots) await page.screenshot({ path: `${shots}/pause-${engine}-${width}x${height}.png` });
  await tap(change);
  await page.locator('.attune').waitFor();

  if (engine === 'chromium' && wide) {
    await choose('ice', 'training');
    const cdp = await context.newCDPSession(page);
    const center = async (selector, id) => {
      const box = await page.locator(selector).boundingBox();
      return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    // Pause and resume while the left thumb is also on the screen.
    const thumb = await center('[data-pad="move"]', 1);
    for (const [selector, expected] of [[pause, 'paused'], [resume, 'open']]) {
      await send('touchStart', [thumb]);
      await send('touchStart', [thumb, await center(selector, 2)]);
      await send('touchEnd', []);
      assert.equal(await state(), expected, name + ' with a thumb down');
    }
    // Sliding off a button cancels the tap.
    const start = await center(pause, 3);
    await send('touchStart', [start]);
    await send('touchMove', [{ ...start, y: start.y + 90 }]);
    await send('touchEnd', []);
    assert.equal(await state(), 'open');
    await tap(pause);
    await tap(change);
    await page.locator('.attune').waitFor();
  }

  await choose('storm', 'floor');
  await page.waitForFunction(() => location.search.includes('encounter=run4c') && !location.search.includes('form='));
  await page.locator('#overlay-title:visible').waitFor();
  assert.equal(await page.locator('.attune').isVisible(), false, 'The element carries over');
  assert.doesNotMatch(page.url(), /form=/);
  assert.equal(await page.locator('.test-stats summary span').textContent(), 'Thunder');
  await tap('#resume');
  assert.equal(await state(), 'open');
  await tap(pause);
  await tap(resume);
  assert.equal(await state(), 'open');
  await page.reload();
  await page.locator('.attune').waitFor();
  await choose('earth', 'training');
  await page.waitForFunction(() => location.search.includes('encounter=training') && !location.search.includes('form='));
  await page.locator('#status[data-state="open"]').waitFor({ state: 'attached' });
  assert.equal(await page.locator('.test-stats summary span').textContent(), 'Earth');
  assert.deepEqual(errors, []);
  await context.close();
  console.log(name, 'passed');
}

async function desktop(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto(base);
  await page.locator('[data-form="fire"]').click();
  await page.locator('#ready-form').click();
  await page.locator('#add-bot').waitFor();
  assert.equal(await page.locator('.mode-choice').isVisible(), false);
  await page.close();
}

(async () => {
  await Promise.all(Object.entries({ chromium, webkit }).map(async ([name, engine]) => {
    const browser = await engine.launch(name === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
    try {
      await Promise.all([[[844, 390], [568, 246]], [[808, 284], [390, 844]]].map(async sizes => {
        for (const [width, height] of sizes) await check(browser, name, width, height);
      }));
      await desktop(browser);
    } finally { await browser.close(); }
  }));
})().catch(error => { console.error(error); process.exitCode = 1; });
