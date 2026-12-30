import assert from 'node:assert/strict';
import test from 'node:test';
import { coveredWidth, misplacedToolbar } from '../src/ui/phone-viewport';

const agent = (browser: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7_12 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${browser} Mobile/15E148 Safari/604.1`;
const chrome = agent('CriOS/159.0.8154.57');
const screen = { width: 414, height: 896 };
const area = { width: 808, height: 284 };

test('iPhone Chrome gets back the strip it reserves below the page', () => {
  assert.equal(misplacedToolbar(area, screen, chrome), 68);
  assert.equal(coveredWidth(area, screen, 68), 24);
});

test('A correct height, portrait and other browsers keep the reported size', () => {
  assert.equal(misplacedToolbar({ width: 784, height: 352 }, screen, chrome), 0);
  assert.equal(misplacedToolbar({ width: 414, height: 700 }, screen, chrome), 0);
  assert.equal(misplacedToolbar(area, screen, agent('Version/18.7')), 0);
  assert.equal(misplacedToolbar(area, screen, agent('CriOS/140.0.0.0')), 0);
});

test('An unexpectedly short page, such as one above a keyboard, is left alone', () => {
  assert.equal(misplacedToolbar({ width: 808, height: 150 }, screen, chrome), 0);
});
