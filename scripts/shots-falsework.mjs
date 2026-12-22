// "Falsework" photographed as it plays: the nineteen in 3D at the crossing of the last movement, and the sheet
// music of one part as it goes by (the cello's, alone with a violin). A build served anywhere:
//   BASE=http://localhost:4272 STAGE=stage.png SHEET=sheet.png node scripts/shots-falsework.mjs
import { chromium } from '@playwright/test';

const BASE = process.env.BASE ?? 'http://localhost:4199';
const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-angle=metal', '--enable-gpu'] });
const errors = [];
const open = async (view) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${BASE}/falsework?view=${view}`);
  await page.waitForFunction(() => window.__orchestra?.ensemble?.lineup?.length === 19);
  if (view === '3d') await page.waitForFunction(() => window.__stage3d?.stats.frames > 3, undefined, { timeout: 60000 });
  await page.locator('.pl-play').click();
  await page.waitForFunction(() => window.__orchestra.ensemble.parts.filter((p) => p.engine).length === 19, undefined, { timeout: 60000 });
  return page;
};
const state = (page) => page.evaluate(() => ({ url: location.pathname + location.search, playing: window.__player.playing, sounding: window.__orchestra.ensemble.parts.filter((p) => p.down.size).length, context: window.__orchestra.ensemble.parts[0].engine?.ctx?.state ?? window.__piano?.ctx?.state }));

if (process.env.STAGE) {
  const page = await open('3d');
  await page.evaluate(() => window.__player.seek(604));
  await page.waitForTimeout(3600);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: process.env.STAGE });
  console.log('stage', JSON.stringify(await state(page)));
  await page.close();
}
if (process.env.SHEET) {
  const page = await open('2d');
  await page.evaluate(() => window.__player.seek(561));
  await page.locator('.player .pl-sheet').click();
  await page.locator('.sheet .vf-stavenote').first().waitFor({ timeout: 30000 });
  const part = process.env.PART ?? 'Cello';
  await page.locator('.sheet-part').first().click().catch(() => {});
  const item = page.locator(`.sheet [role^="menuitem"], .sheet [role="option"]`).filter({ hasText: new RegExp(`^\\s*${part}\\s*$`, 'i') }).first();
  if (await item.count()) await item.click();
  await page.waitForTimeout(6500);
  await page.mouse.move(0, 0);
  await page.screenshot({ path: process.env.SHEET });
  console.log('sheet', JSON.stringify({ ...(await state(page)), part: await page.locator('.sheet-part-name').textContent(), lit: await page.locator('.sheet .vf-stavenote.on').count() }));
  await page.close();
}
console.log('errors', errors.length ? errors : 'none');
await browser.close();
