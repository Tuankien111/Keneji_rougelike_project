// Run against the built game. Pixel and classic should expose the same controls.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const url = new URL('?encounter=run4c', process.env.PIXEL_URL || 'http://127.0.0.1:5173/');
const names = { fire: 'Pyro', wind: 'Aero', grass: 'Nature', ice: 'Galacier', earth: 'Earth', storm: 'Thunder' };

async function portrait(page) {
  // Keep the labels, elemental wheel and the pedestal out of this sample.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const { x, y, width, height } = await page.locator('#arena').boundingBox();
  const clip = { x: x + width * .16, y: y + height * .32, width: width * .20, height: height * .32 };
  return (await page.screenshot({ clip })).toString('base64');
}

async function check(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(url.href);
  const ready = page.locator('#ready-form');
  await ready.waitFor();
  assert.ok(await ready.isDisabled());
  const base = await portrait(page);
  const seen = new Set([base]);
  for (const [form, name] of Object.entries(names)) {
    const sector = page.locator('.sector[data-form=' + form + ']');
    await sector.click();
    assert.equal(await sector.getAttribute('aria-pressed'), 'true');
    assert.equal(await ready.innerText(), 'Sẵn sàng · ' + name);
    const shot = await portrait(page);
    assert.ok(!seen.has(shot), 'Expected a distinct portrait for ' + name);
    seen.add(shot);
  }
  await ready.click();
  for (const [room, boss] of [[1, null], [6, null], [7, 'Varkha'], [14, 'Kharvex'], [1, null]]) {
    await page.selectOption('#test-room', String(room));
    await page.click('#jump-room');
    await page.click('#resume');
    await page.locator('#status[data-state=open]').waitFor({ state: 'attached' });
    if (boss) {
      const bar = page.getByRole('progressbar', { name: 'Máu ' + boss });
      await bar.waitFor();
      assert.ok(await bar.evaluate(el => el.value > 0));
      if (room === 7) await page.locator('.boss-hud').getByText(/Độc ×[123]/).first().waitFor();
    } else {
      assert.ok(await page.locator('.boss-hud').isHidden());
    }
    await page.keyboard.press('Escape');
    await page.locator('#status[data-state=paused]').waitFor({ state: 'attached' });
  }
  url.searchParams.set('art', 'classic');
  await page.goto(url.href);
  await ready.waitFor();
  assert.notEqual(await portrait(page), base);
  await page.click('.sector[data-form=wind]');
  await ready.click();
  await page.click('#resume');
  assert.deepEqual(errors, []);
  console.log('Base and six forms, rooms 1/6/7/14/1, poison, boss HUD and classic start passed.');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { await check(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
