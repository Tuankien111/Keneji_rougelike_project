const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base = process.env.PRACTICE_URL || 'http://127.0.0.1:5233/';
async function check(browser, touch, mode) {
  const page = await browser.newPage({ viewport: touch ? { width: 808, height: 284 } : { width: 1366, height: 768 },
    isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.setDefaultTimeout(12000);
  const hit = selector => page.locator(selector)[touch ? 'tap' : 'click']();
  const capture = name => process.env.SHOTS && page.screenshot({ path: process.env.SHOTS + '/' + mode + name + '.png' });
  await page.goto(new URL('?encounter=' + mode, base).href);
  await page.locator('.attune').waitFor();
  assert.equal(await page.locator('a[data-mode="training"]').count(), 1);
  assert.equal(await page.locator('a[data-mode="dodge"]').count(), 0);
  assert.equal(await page.locator('#add-bot').isVisible(), false);
  await hit('[data-form="fire"]');
  await hit('#ready-form');
  if (touch) await hit('[data-play="training"]');
  await page.locator('#add-bot').waitFor();
  await hit('#clear-bot');
  for (const kind of ['varkha', 'kharvex', 'target']) {
    await hit('#add-bot');
    await page.locator('#practice-bot-dialog').waitFor();
    assert.equal(await page.locator('#practice-bot-kind option').count(), 11);
    assert.equal(await page.locator('#practice-bot-count').inputValue(), '1');
    await page.locator('#practice-bot-kind').selectOption(kind);
    if (kind === 'target') await hit('#practice-bot-plus');
    if (kind === 'varkha') await capture('menu');
    await hit('#practice-bot-submit');
    await page.locator('#practice-bot-dialog').waitFor({ state: 'hidden' });
  }
  await page.waitForTimeout(550);
  await capture('battle');
  await hit('#clear-bot');
  await hit('#add-bot');
  if (touch) await hit('#practice-bot-close');
  else await page.keyboard.press('Escape');
  await page.locator('#practice-bot-dialog').waitFor({ state: 'hidden' });
  await page.locator('#add-bot').waitFor();
  if (touch) await hit('#field-pause');
  else await page.keyboard.press('Escape');
  assert.equal(await page.locator('#pause-label').textContent(), 'Tiếp tục');
  await page.goto(new URL('?encounter=run4c', base).href);
  await page.locator('.attune').waitFor();
  assert.equal(await page.locator('#add-bot').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(mode || 'root', 'passed');
}

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch(engine === chromium ? { args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'] } : {});
    try {
      if (engine === chromium) await check(browser, false, 'training');
      await check(browser, true, engine === chromium ? 'dodge' : '');
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
