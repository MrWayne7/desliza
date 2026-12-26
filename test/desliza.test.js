const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

let browser;
test.before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }); });
test.after(async () => { await browser.close(); });

async function open(tag, { height = 3000, lang = 'en', reduced = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.setContent(`<!doctype html><html lang="${lang}"><body style="margin:0"><div id="c" style="height:${height}px"></div>${tag}</body></html>`);
  await page.evaluate(() => {
    window.events = [];
    for (const n of ['desliza:show', 'desliza:hide']) document.addEventListener(n, () => window.events.push(n));
  });
  await page.addScriptTag({ path: path.join(__dirname, '..', 'desliza.js') });
  return page;
}
const on = (page) => page.evaluate(() => document.querySelector('desliza-hint').hasAttribute('data-on'));

test('appears on a long page and leaves on scroll', async () => {
  const page = await open('<desliza-hint delay="50"></desliza-hint>');
  await page.waitForSelector('desliza-hint[data-on]');
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForFunction(() => window.events.length === 2);
  assert.equal(await on(page), false);
  assert.deepEqual(await page.evaluate(() => window.events), ['desliza:show', 'desliza:hide']);
  await page.close();
});

test('stays away on a short page, then appears if the page grows', async () => {
  const page = await open('<desliza-hint delay="20"></desliza-hint>', { height: 400 });
  await page.waitForTimeout(200);
  assert.equal(await on(page), false);
  await page.evaluate(() => { document.getElementById('c').style.height = '3000px'; });
  await page.waitForSelector('desliza-hint[data-on]');
  await page.close();
});

test('never appears if the visitor scrolls first', async () => {
  const page = await open('<desliza-hint delay="300"></desliza-hint>');
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForTimeout(500);
  assert.equal(await on(page), false);
  await page.close();
});

test('click moves to the target', async () => {
  const page = await open('<desliza-hint delay="20" target="#t"></desliza-hint><div id="t" style="height:900px"></div>', { height: 1500, reduced: true });
  await page.waitForSelector('desliza-hint[data-on]');
  await page.locator('desliza-hint button').click();
  await page.waitForFunction(() => scrollY === 1500);
  await page.close();
});

test('label follows the page language and is never parsed as HTML', async () => {
  const es = await open('<desliza-hint delay="20"></desliza-hint>', { lang: 'es-CO' });
  assert.equal(await es.locator('desliza-hint span').textContent(), 'Desliza');
  await es.close();
  const page = await open('<desliza-hint delay="20" label="&lt;img src=x&gt;"></desliza-hint>');
  assert.equal(await page.locator('desliza-hint img').count(), 0);
  assert.equal(await page.locator('desliza-hint span').textContent(), '<img src=x>');
  await page.close();
});

test('the hidden button cannot be focused', async () => {
  const page = await open('<desliza-hint delay="5000"></desliza-hint>');
  await page.keyboard.press('Tab');
  assert.notEqual(await page.evaluate(() => document.activeElement.tagName), 'DESLIZA-HINT');
  await page.close();
});
