import { expect, test, type Page } from '@playwright/test';

const seats = ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'horn', 'trumpet', 'trombone', 'timpani', 'violin', 'violin', 'viola', 'cello', 'bass'];
async function ready(page: Page, fresh = true) {
  const lines = page.locator('.pl-line');
  await expect(lines).toHaveCount(14);
  expect(await lines.evaluateAll((els) => els.map((el) => el.getAttribute('data-voices')))).toEqual(seats);
  expect(await page.evaluate(() => {
    const w = window as any;
    const e = w.__orchestra.ensemble;
    return [e.piece.id, e.lineup, w.__player.playing, e.parts.some((p: any) => p.down.size > 0)];
  })).toEqual(['soundings', seats, false, false]);
  if (fresh) expect(await page.evaluate(() => {
    const w = window as any;
    return !!w.__piano.ctx || w.__orchestra.ensemble.parts.some((p: any) => p.engine);
  })).toBe(false);
}

test('Soundings opens ready and silent, survives history and reload, and gives a changed lineup its own address', async ({ page }) => {
  await page.goto('/soundings');
  await ready(page);
  await page.locator('a[data-route="notes"]:visible').first().click();
  await expect(page).toHaveURL(/\/notes$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/soundings(\?|$)/);
  await ready(page, false);
  await page.goForward();
  await expect(page).toHaveURL(/\/notes$/);
  await page.goBack();
  await page.reload();
  await ready(page);
  await page.evaluate(() => (window as any).__orchestra.ensemble.removePart(5));
  await expect(page).toHaveURL(/\/orchestra\?v=1&seats=/);
});

for (const view of ['2d', '3d']) {
  test(`Soundings plays on all fourteen seats in ${view}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/soundings?view=${view}`);
    await ready(page);
    if (view === '3d') await page.waitForFunction(() => (window as any).__stage3d?.stats.frames > 3);
    await page.locator('.pl-play').click();
    await page.waitForFunction(() => {
      const w = window as any;
      return w.__player.playing && w.__orchestra.ensemble.parts.filter((p: any) => p.engine).length === 14;
    });
    await page.evaluate(() => (window as any).__player.seek(153.3));
    await page.waitForFunction(() => (window as any).__orchestra.ensemble.parts.filter((p: any) => p.down.size).length >= 6);
    await expect(page).toHaveURL(/\/soundings(\?|$)/);
    if (process.env.SOUNDINGS_SHOTS && info.project.name === 'desktop') {
      await page.mouse.move(0, 0);
      await page.screenshot({ path: `${process.env.SOUNDINGS_SHOTS}/soundings-${view}.png` });
    }
    expect(errors).toEqual([]);
  });
}
