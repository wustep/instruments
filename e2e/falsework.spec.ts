// "Falsework" (/falsework): nineteen seats, ready and silent; it plays on all of them in 2D and in 3D; the
// volute waits for its entry in the third movement; and its sheet music opens on a part of it.
import { expect, test, type Page } from '@playwright/test';

const seats = ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'horn', 'trumpet', 'trumpet', 'trombone', 'tuba', 'timpani', 'glockenspiel', 'harp', 'violin', 'violin', 'viola', 'cello', 'bass', 'volute'];
const SHOTS = process.env.FALSEWORK_SHOTS;

async function ready(page: Page, fresh = true) {
  const lines = page.locator('.pl-line');
  await expect(lines).toHaveCount(19);
  expect(await lines.evaluateAll((els) => els.map((el) => el.getAttribute('data-voices')))).toEqual(seats);
  expect(await page.evaluate(() => {
    const w = window as any;
    const e = w.__orchestra.ensemble;
    return [e.piece.id, e.lineup, w.__player.playing, e.parts.some((p: any) => p.down.size > 0)];
  })).toEqual(['falsework', seats, false, false]);
  // (no sound is asked for before a gesture)
  if (fresh) expect(await page.evaluate(() => {
    const w = window as any;
    return !!w.__piano.ctx || w.__orchestra.ensemble.parts.some((p: any) => p.engine);
  })).toBe(false);
}
const down = (page: Page) => page.evaluate(() => (window as any).__orchestra.ensemble.parts.map((p: any) => p.down.size as number));

test('Falsework opens ready and silent, survives history and reload, and gives a changed lineup its own address', async ({ page }) => {
  await page.goto('/falsework');
  await ready(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'no sideways scroll').toBeLessThanOrEqual(0);
  await page.locator('a[data-route="notes"]:visible').first().click();
  await expect(page).toHaveURL(/\/notes$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/falsework(\?|$)/);
  await ready(page, false);
  await page.reload();
  await ready(page);
  await page.evaluate(() => (window as any).__orchestra.ensemble.removePart(18));
  await expect(page).toHaveURL(/\/orchestra\?v=1&seats=/);
});

for (const view of ['2d', '3d']) {
  test(`Falsework plays on all nineteen seats in ${view}; the volute waits for the keystone`, async ({ page }, info) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/falsework?view=${view}`);
    await ready(page);
    if (view === '3d') await page.waitForFunction(() => (window as any).__stage3d?.stats.frames > 3);
    await page.locator('.pl-play').click();
    await page.waitForFunction(() => {
      const w = window as any;
      return w.__player.playing && w.__orchestra.ensemble.parts.filter((p: any) => p.engine).length === 19;
    }, undefined, { timeout: 45_000 });
    // the gap (III): two players, holding a tritone, and no volute; then the keystone
    await page.evaluate(() => (window as any).__player.seek(436.5));
    await expect.poll(async () => (await down(page)).flatMap((n, i) => (n ? [i] : []))).toEqual([13, 16]);
    await expect.poll(async () => (await down(page))[18], { timeout: 20_000 }).toBeGreaterThanOrEqual(3);
    // the arch entire (IV): nearly everyone
    await page.evaluate(() => (window as any).__player.seek(610));
    await expect.poll(async () => (await down(page)).filter(Boolean).length, { timeout: 20_000 }).toBeGreaterThanOrEqual(14);
    await expect(page).toHaveURL(/\/falsework(\?|$)/);
    if (SHOTS) {
      await page.mouse.move(0, 0);
      await page.screenshot({ path: `${SHOTS}/falsework-${info.project.name}-${view}.png` });
    }
    expect(errors).toEqual([]);
  });
}
