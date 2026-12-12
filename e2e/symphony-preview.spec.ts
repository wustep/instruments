// SYMPHONY_PREVIEW=1 runs these against the review build. The ordinary build
// must have neither the MIDI payloads nor the extra short addresses.
import { expect, test } from '@playwright/test';
import { PREVIEWS } from '../apps/web/preview/pieces.ts';

const reviewing = process.env.SYMPHONY_PREVIEW === '1';
// Seek just before Edition of the Morning, The Full Span and The Extra Step.
const tutti: Record<string, number> = { hottype: 484.6, espalier: 186.6, stair: 611.2 };

for (const piece of PREVIEWS) {
  const path = `/${piece.path}`;
  if (!reviewing) {
    test(`${path} is absent from the ordinary build`, async ({ page, request }) => {
      // Vite answers missing paths with HTML. A 200 alone would prove nothing.
      const response = await request.get(`/pieces/${piece.file}`);
      expect((await response.body()).subarray(0, 4).toString()).not.toBe('MThd');
      await page.goto(path);
      await expect(page.locator('.player .pl-play')).toBeVisible();
      expect(new URL(page.url()).pathname).not.toBe(path);
      expect(await page.evaluate(() => (window as any).__player.loaded)).toBeFalsy();
    });
    continue;
  }

  for (const view of ['2d', '3d']) {
    test(`${path} loads silently and plays by direct link in ${view} without entering the menu`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const play = page.locator('.player .pl-play');
      const ready = async (fresh = true) => {
        await expect(play).toHaveAttribute('aria-label', `Play ${piece.composer}, ${piece.title}`);
        await expect(page.locator('.pl-line')).toHaveCount(piece.parts.length);
        expect(await page.evaluate(() => {
          const w = window as any;
          const e = w.__orchestra.ensemble;
          return [e.piece.id, e.lineup, w.__player.playing, e.parts.some((p: any) => p.down.size > 0)];
        })).toEqual([piece.id, piece.parts.map((p) => p.voice), false, false]);
        if (fresh) expect(await page.evaluate(() => {
          const w = window as any;
          return !!w.__piano.ctx || w.__orchestra.ensemble.parts.some((p: any) => p.engine);
        })).toBe(false);
        expect(new URL(page.url()).pathname).toBe(path);
      };
      await page.goto(`${path}?view=${view}`);
      await ready();
      if (view === '2d') {
        await page.locator('.pl-pieces').click();
        const menu = page.locator('.score-menu .sm-item');
        await expect(menu).toHaveCount(12);
        await expect(menu.last()).toHaveAttribute('data-piece', 'soundings');
        await expect(page.locator(`[data-piece="${piece.id}"]`)).toHaveCount(0);
        await page.keyboard.press('Escape');
        await page.locator('a[data-route="notes"]:visible').first().click();
        await expect(page).toHaveURL(/\/notes$/);
        await page.goBack();
        // The menu gesture can warm the audio context. The score stays silent.
        await ready(false);
        await page.reload();
        await ready();
      } else {
        await page.waitForFunction(() => (window as any).__stage3d?.stats.frames > 3);
      }
      await play.click();
      await page.waitForFunction(() => {
        const w = window as any;
        return w.__player.playing && w.__orchestra.ensemble.parts.every((p: any) => p.engine);
      });
      await page.evaluate((time) => (window as any).__player.seek(time), tutti[piece.id]);
      await page.waitForFunction(() => {
        const w = window as any;
        const a = w.__piano.analyser;
        const samples = new Float32Array(a.fftSize);
        a.getFloatTimeDomainData(samples);
        return w.__orchestra.ensemble.parts.filter((p: any) => p.down.size).length >= 4 && samples.some((x) => Math.abs(x) > 0.005);
      });
      expect(new URL(page.url()).pathname).toBe(path);
      if (view === '2d') {
        await page.locator('.pl-sheet').click();
        await expect(page.locator('.sheet .vf-stavenote').first()).toBeAttached();
        await expect(page.locator('.sheet-title')).toContainText(piece.title);
      }
      await page.evaluate(() => {
        const w = window as any;
        w.__player.stop();
        w.__orchestra.ensemble.removePart(1);
      });
      await expect(page).toHaveURL(/\/orchestra\?v=1&seats=/);
      expect(errors).toEqual([]);
    });
  }
}
