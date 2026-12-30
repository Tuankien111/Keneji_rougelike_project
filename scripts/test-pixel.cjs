// Run against a Vite server or a static build with Playwright installed outside the game.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const base = process.env.PIXEL_URL || 'http://127.0.0.1:5173/';

async function check(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.location().url + ' ' + message.text());
  });
  await page.goto(new URL('?encounter=run4c', base).href);
  await page.click('[data-form=fire]');
  await page.click('#ready-form');
  await page.click('#resume');
  await page.keyboard.press('Escape');
  const screen = page.locator('#viewport canvas').first();
  const shots = new Set();
  for (const value of ['192', '288', '384']) {
    await page.selectOption('#pixel-resolution', value);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    shots.add((await screen.screenshot()).toString('base64'));
  }
  assert.equal(shots.size, 3, 'each resolution should repaint the paused scene');
  // A real change starts with the select focused. Do not click the arena to resume.
  const resolution = page.locator('#pixel-resolution');
  await resolution.focus();
  await page.keyboard.press('ArrowUp');
  assert.equal(await resolution.inputValue(), '288');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#status').getAttribute('data-state'), 'open');
  await resolution.focus();
  await page.keyboard.press('ArrowDown');
  assert.equal(await resolution.inputValue(), '384');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'arena');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#status').getAttribute('data-state'), 'paused');
  const dictionary = await page.locator('.art-panel a[href*="tu-dien"]').getAttribute('href');
  const alternate = new URL(await page.locator('#compare-art').getAttribute('href'));
  assert.equal(alternate.searchParams.get('encounter'), 'run4c');
  assert.equal(alternate.searchParams.get('art'), 'classic');
  await page.goto(alternate.href);
  await page.waitForSelector('[data-form=fire]');
  assert.equal(await page.locator('#pixel-resolution').isVisible(), false);
  assert.match(await page.locator('a[data-mode=training]').getAttribute('href'), /art=classic/);
  await page.goto(new URL(dictionary, base).href);
  assert.equal(await page.locator('article').count(), 34);
  await page.locator('input').fill('do nham');
  assert.match(await page.locator('article:visible h3').innerText(), /Roughness map/);
  await page.locator('input').fill('');
  await page.locator('nav button').last().click();
  assert.equal(await page.locator('article:visible').count(), 6);
  const illustration = () => page.locator('canvas').evaluate(el => el.toDataURL());
  for (const button of await page.locator('.tools button').all()) {
    const before = await illustration();
    await button.click();
    assert.ok(before !== await illustration(), 'toggle changed no pixels');
  }
  assert.deepEqual(errors, []);
  console.log('Pixel resolutions, comparison, glossary and lighting examples passed.');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { await check(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
