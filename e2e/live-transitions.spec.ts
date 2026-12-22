import { expect, test } from '@playwright/test';

test('keyboard focus, seek, and menu navigation do not play the instrument', async ({ page }) => {
  await page.goto('/tango');
  await page.locator('.pl-bar').waitFor();
  const theme = page.locator('.theme-btn');
  await theme.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.theme-menu')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.locator('.theme-item').last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(theme).toBeFocused();

  const slider = page.getByRole('slider', { name: 'Position', exact: true });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuenow', '1');
  await page.keyboard.press('PageUp');
  await expect(slider).toHaveAttribute('aria-valuenow', '11');
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await page.locator('.pl-sheet').click();
  await page.locator('.sheet-part').click();
  const parts = page.locator('.sheet-menu .sheet-pick');
  await page.keyboard.press('End');
  await expect(parts.last()).toBeFocused();
  await page.keyboard.press('Home');
  await expect(parts.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.sheet-part')).toBeFocused();
  await page.locator('a[data-route=notes]').click();
  await page.keyboard.press('a');
  expect(await page.evaluate(() => (window as any).__piano.down.size)).toBe(0);
});

test('losing focus releases held pedals, including the middle pedal and a focused button', async ({ page }) => {
  await page.goto('/piano');
  await page.keyboard.down('b');
  const pedals = page.locator('.pedal');
  await expect(pedals.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(pedals.nth(2)).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.up('b');
  await pedals.nth(1).focus();
  await page.keyboard.down('Enter');
  await expect(pedals.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.up('Enter');
  await expect(pedals.nth(1)).toHaveAttribute('aria-pressed', 'false');
});

test('rapid instrument requests settle in order and a late piano design cannot undo the last pick', async ({ page }) => {
  await page.goto('/flute');
  await page.evaluate(async () => {
    const a = (window as any).__piano;
    await a.start();
    await Promise.all([a.setInstrument('violin'), a.setInstrument('piano'), a.setInstrument('oboe')]);
  });
  await expect(page).toHaveURL(/\/oboe/);
  await expect.poll(() => page.evaluate(() => (window as any).__piano.lastStats?.instrument)).toBe('oboe');
  await page.evaluate(async () => {
    const a = (window as any).__piano;
    await a.setInstrument('piano');
    await Promise.all([a.setPreset('grand'), a.setPreset('upright')]);
  });
  await expect(page).toHaveURL(/\/piano\/upright/);
  expect(await page.evaluate(() => (window as any).__piano.piano.preset)).toBe('upright');
});

test('the first key on a silent orchestra reaches the seat when its worklet starts', async ({ page }) => {
  await page.goto('/orchestra?seats=flute&keys=1');
  await page.keyboard.down('a');
  await expect.poll(() => page.evaluate(() => (window as any).__orchestra.ensemble.parts[0]?.frame?.voices ?? 0), { timeout: 15000 }).toBeGreaterThan(0);
  await page.keyboard.up('a');
});

test('Stop while Play awaits audio leaves the piece paused and a second Play schedules only once', async ({ page }) => {
  await page.goto('/tango');
  await page.locator('.pl-bar').waitFor();
  const state = await page.evaluate(async () => {
    const p = (window as any).__player;
    const play = p.play();
    p.stop();
    await play;
    const stopped = !p.playing;
    let starts = 0;
    const set = window.setInterval;
    window.setInterval = ((fn: TimerHandler, ms: number) => {
      if (ms === 30) starts++;
      return set(fn, ms);
    }) as typeof window.setInterval;
    await Promise.all([p.play(), p.play()]);
    p.stop();
    window.setInterval = set;
    return { stopped, starts };
  });
  expect(state).toEqual({ stopped: true, starts: 1 });
});

test('a MIDI unison survives either keyboard releasing or disconnecting', async ({ page }) => {
  await page.goto('/piano');
  const result = await page.evaluate(async () => {
    const a = (window as any).__piano;
    await a.start();
    const send = (from: string, velocity: number) => a.onMidi(new Uint8Array([144, 60, velocity]), from);
    send('first', 70);
    send('second', 80);
    send('first', 0);
    const held = a.down.has(60);
    send('first', 90);
    a.releaseDevice('second');
    const stillHeld = a.down.has(60);
    send('first', 0);
    return [held, stillHeld, a.down.has(60)];
  });
  expect(result).toEqual([true, true, false]);
});

test('a loaded orchestra keeps the full player and the key assignment within reach on small phones', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone');
  await page.goto('/passiton?view=2d');
  await page.locator('.pl-bar').waitFor();
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const theme of ['night-bench', 'evening-hall', 'day-studio', 'night-gallery']) {
      await page.evaluate((id) => (window as any).__themes.set(id, false), theme);
      const clipped = await page.evaluate(async () => {
        await document.fonts.ready;
        const bad = [...document.querySelectorAll('.pl-row button, .kf-toggle, .pl-bar')].filter((b) => {
          const r = b.getBoundingClientRect();
          if (!r.width) return false;
          return r.left < 0 || r.right > innerWidth || !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        });
        return { controls: bad.map((b) => b.className), overflow: document.documentElement.scrollWidth - innerWidth };
      });
      expect(clipped, `${theme} at ${width}px`).toEqual({ controls: [], overflow: 0 });
    }
  }
});

test('pedal edges stay between their original keystrokes while audio loads', async ({ page }) => {
  for (const path of ['/piano', '/orchestra?seats=upright&keys=1']) {
    await page.goto(path);
    await page.evaluate(() => {
      const w = window as any;
      const a = w.__piano;
      const post = MessagePort.prototype.postMessage;
      w.pedalTrace = [];
      MessagePort.prototype.postMessage = function (msg, ...args) {
        if (msg?.type === 'event') w.pedalTrace.push(msg.event.type);
        return Reflect.apply(post, this, [msg, ...args]);
      };
      a.soft(1);
      a.noteOn(60, 80, 'keys');
      a.sostenuto(1);
      a.sustain(1);
      a.noteOff(60, 'keys');
      a.soft(0);
      a.sustain(0);
    });
    // The disconnected solo node also gets pedal messages in Orchestra.
    await expect.poll(() => page.evaluate(() => (window as any).pedalTrace.slice(-7))).toEqual([
      'soft', 'noteOn', 'sostenuto', 'sustain', 'noteOff', 'soft', 'sustain',
    ]);
  }
});

test('an Orchestra key can restart a closed context and play on the replacement seat', async ({ page }) => {
  await page.goto('/orchestra?seats=flute&keys=1');
  await page.evaluate(async () => {
    const w = window as any;
    await w.__piano.start();
    await w.__orchestra.ensemble.ensureEngines();
    await w.__piano.ctx.close();
  });
  await page.keyboard.down('a');
  await expect.poll(() => page.evaluate(() => {
    const w = window as any;
    const part = w.__orchestra.ensemble.parts[0];
    return part.engine?.context === w.__piano.ctx && w.__piano.ctx.state === 'running' && part.frame?.voices > 0;
  }), { timeout: 15000 }).toBe(true);
  await page.keyboard.up('a');
});
