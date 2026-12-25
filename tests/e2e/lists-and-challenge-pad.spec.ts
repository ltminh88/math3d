// Dialogs and lists measured whole: the challenge pad on upright iPads, every
// sticker page in English on a low iPad frame, lesson titles on sideways
// phones, and the open quest card beside the practice buttons.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { answerChallengeStep, openChallengeRound } from './open-challenge-round';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

async function play(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

test('challenge pad spreads across an upright iPad', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
  await page.setViewportSize({ width: 820, height: 1106 });
  // The same draw every run, so the challenge always asks for a number.
  await page.addInitScript(() => {
    let state = 8;
    Math.random = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  const steps = await openChallengeRound(page, 'field');
  const rows = page.locator('.reasoning-round .kit-step');
  for (let i = 0; i < steps.length; i++) {
    if (steps[i]?.kind === 'number') break;
    await answerChallengeStep(rows.nth(i), steps[i] as never);
  }
  await expect(page.locator('.reasoning-round .kit-pad')).toBeVisible();
  const problems: string[] = [];
  for (const frame of [
    { width: 744, height: 1133 },
    { width: 768, height: 1024 },
    { width: 820, height: 1106 },
    { width: 834, height: 1120 },
    { width: 1024, height: 1366 },
  ]) {
    await page.setViewportSize(frame);
    const m = await page.evaluate(() => {
      const panel = document.querySelector('.reasoning-round') as HTMLElement;
      const pad = panel.querySelector('.kit-pad') as HTMLElement;
      const keys = [...pad.querySelectorAll<HTMLElement>('.kit-pad__key')];
      const host = pad.parentElement as HTMLElement;
      const style = getComputedStyle(host);
      const room =
        host.clientWidth -
        Number.parseFloat(style.paddingLeft) -
        Number.parseFloat(style.paddingRight);
      return {
        room: Math.round(room),
        pad: Math.round(pad.getBoundingClientRect().width),
        padHeight: Math.round(pad.getBoundingClientRect().height),
        panelHeight: Math.round(panel.getBoundingClientRect().height),
        scroll: panel.scrollHeight - panel.clientHeight,
        firstRow: keys.filter(
          (k) =>
            Math.abs(k.getBoundingClientRect().top - (keys[0]?.getBoundingClientRect().top ?? 0)) <
            2,
        ).length,
        key: Math.round(keys[0]?.getBoundingClientRect().width ?? 0),
      };
    });
    if (m.pad < m.room - 2)
      problems.push(
        `${frame.width}x${frame.height}: pad ${m.pad} of ${m.room}px, ${m.firstRow} keys a row, key ${m.key}px, pad ${m.padHeight}px tall, panel ${m.panelHeight}px, scroll ${m.scroll}`,
      );
    if (m.firstRow !== 6)
      problems.push(`${frame.width}x${frame.height}: ${m.firstRow} keys in the first row`);
  }
  expect(problems).toEqual([]);
});

test('every English sticker page fits a low iPad frame', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frame is set by the test itself');
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await page.setViewportSize({ width: 1133, height: 637 });
  await play(page);
  await page.evaluate(() => window.__game?.openStickerBook());
  await waitDialogSettled(page);
  const pages = await page.evaluate(() => {
    const tabs = () => [...document.querySelectorAll<HTMLElement>('.sticker-tabs button')];
    const content = document.getElementById('dialog-content') as HTMLElement;
    return tabs().map((_tab, i) => {
      tabs()[i]?.click();
      content.scrollTop = 0;
      const names = [...document.querySelectorAll<HTMLElement>('.sticker-name')];
      return {
        page: i + 1,
        label: tabs()[i]?.textContent?.trim(),
        stickers: document.querySelectorAll('.sticker').length,
        scroll: content.scrollHeight - content.clientHeight,
        dialog: Math.round(document.getElementById('dialog')?.getBoundingClientRect().width ?? 0),
        contentH: content.clientHeight,
        cols: getComputedStyle(
          document.querySelector('.sticker-grid') ?? content,
        ).gridTemplateColumns.split(' ').length,
        tabsH: Math.round(
          document.querySelector('.sticker-tabs')?.getBoundingClientRect().height ?? 0,
        ),
        gridH: Math.round(
          document.querySelector('.sticker-grid')?.getBoundingClientRect().height ?? 0,
        ),
        smallest: names.length
          ? Math.min(...names.map((n) => Number.parseFloat(getComputedStyle(n).fontSize)))
          : null,
      };
    });
  });
  // A tapped sticker writes its line under the grid; that state fits too.
  await page.locator('.sticker-tabs button', { hasText: 'Arithmetic' }).click();
  await page.locator('.sticker').first().click();
  const tapped = await page.evaluate(() => {
    const content = document.getElementById('dialog-content') as HTMLElement;
    return content.scrollHeight - content.clientHeight;
  });
  expect(tapped, 'scroll with a sticker tapped').toBeLessThanOrEqual(1);
  expect(pages.length, 'sticker pages read').toBeGreaterThan(10);
  expect(pages.filter((p) => p.scroll > 1 || (p.smallest !== null && p.smallest < 13))).toEqual([]);
});

for (const lang of ['vi', 'en'] as const)
  test(`lesson titles read whole on sideways phones, ${lang}`, async ({ page }, info) => {
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
    await page.setViewportSize({ width: 740, height: 360 });
    await play(page);
    await page.locator('#open-lesson').click();
    await expect(page.locator('#dialog-content')).toContainText(/Chọn bài|Choose/);
    await waitDialogSettled(page);
    const problems: string[] = [];
    for (const frame of [
      { width: 740, height: 360 },
      { width: 844, height: 340 },
    ]) {
      await page.setViewportSize(frame);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: {
          left: frame.width > 800 ? 59 : 0,
          right: frame.width > 800 ? 59 : 0,
          bottom: frame.width > 800 ? 21 : 0,
        },
      });
      const found = await page.evaluate(() => {
        const out: string[] = [];
        const content = document.getElementById('dialog-content') as HTMLElement;
        content.scrollTop = 0;
        const dialog = document.getElementById('dialog') as HTMLElement;
        const box = dialog.getBoundingClientRect();
        for (const el of content.querySelectorAll<HTMLElement>(
          'h2, .dialog-eyebrow, .lesson-topic summary, .lesson-row__title, .lesson-continue',
        )) {
          if (!el.checkVisibility()) continue;
          const r = el.getBoundingClientRect();
          const cutX = el.scrollWidth > el.clientWidth + 1;
          const outside = r.left < box.left - 1 || r.right > box.right + 1;
          if (cutX || outside)
            out.push(
              `"${el.textContent?.trim().slice(0, 40)}" scrollW ${el.scrollWidth} clientW ${el.clientWidth} left ${Math.round(r.left)} right ${Math.round(r.right)} dialog ${Math.round(box.left)}-${Math.round(box.right)}`,
            );
        }
        const h2 = content.querySelector('h2')?.getBoundingClientRect();
        if (h2 && h2.top < box.top - 1)
          out.push(`h2 top ${Math.round(h2.top)} above dialog top ${Math.round(box.top)}`);
        const close = dialog.querySelector('.dialog-close')?.getBoundingClientRect();
        if (close)
          for (const el of content.querySelectorAll<HTMLElement>(
            'h2, .dialog-eyebrow, .lesson-topic summary, .lesson-continue',
          )) {
            if (!el.checkVisibility()) continue;
            const r = el.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(el);
            for (const line of range.getClientRects())
              if (
                line.left < close.right &&
                line.right > close.left &&
                line.top < close.bottom &&
                line.bottom > close.top
              )
                out.push(`"${el.textContent?.trim().slice(0, 40)}" under the close button`);
            void r;
          }
        return out;
      });
      problems.push(...found.map((f) => `${frame.width}x${frame.height}: ${f}`));
    }
    expect(problems).toEqual([]);
  });

test('open quest card leaves no guide name between the practice buttons', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
  await page.setViewportSize({ width: 667, height: 375 });
  await play(page);
  await page.evaluate(() => window.__game?.settleCamera());
  const card = page.locator('#quest-card');
  if (((await card.getAttribute('class')) ?? '').includes('collapsed'))
    await page.locator('#quest-toggle').click();
  await expect(card).not.toHaveClass(/collapsed/);
  const problems: string[] = [];
  for (const frame of [
    { width: 640, height: 360 },
    { width: 667, height: 375 },
  ]) {
    await page.setViewportSize(frame);
    await page.evaluate(() => window.__game?.settleCamera());
    const m = await page.evaluate(() => {
      const label = document.getElementById('milo-label');
      const daily = document.getElementById('open-daily')?.getBoundingClientRect();
      const lesson = document.getElementById('open-lesson')?.getBoundingClientRect();
      const cardBox = document.getElementById('quest-card')?.getBoundingClientRect();
      const text = label?.textContent?.trim();
      const r = label?.getBoundingClientRect();
      // What a child sees at the label's centre and at points between the buttons.
      const seen = (x: number, y: number) => {
        const el = document.elementFromPoint(x, y);
        return el ? `${el.id || el.className}`.slice(0, 40) : 'none';
      };
      return {
        text,
        label: r && {
          left: Math.round(r.left),
          right: Math.round(r.right),
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
        },
        daily: daily && {
          left: Math.round(daily.left),
          right: Math.round(daily.right),
          top: Math.round(daily.top),
          bottom: Math.round(daily.bottom),
        },
        lesson: lesson && {
          left: Math.round(lesson.left),
          right: Math.round(lesson.right),
          top: Math.round(lesson.top),
          bottom: Math.round(lesson.bottom),
        },
        card: cardBox && {
          left: Math.round(cardBox.left),
          right: Math.round(cardBox.right),
          top: Math.round(cardBox.top),
          bottom: Math.round(cardBox.bottom),
        },
        centre: r ? seen((r.left + r.right) / 2, (r.top + r.bottom) / 2) : 'no label',
        exposed: r
          ? (() => {
              let n = 0;
              for (let x = r.left + 2; x < r.right; x += 4)
                for (let y = r.top + 2; y < r.bottom; y += 4) {
                  const el = document.elementFromPoint(x, y);
                  if (el && label?.contains(el)) n++;
                }
              return n;
            })()
          : -1,
      };
    });
    if (m.exposed !== 0) problems.push(`${frame.width}x${frame.height}: ${JSON.stringify(m)}`);
  }
  expect(problems).toEqual([]);
});
