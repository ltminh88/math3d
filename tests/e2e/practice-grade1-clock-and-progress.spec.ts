// The grade-1 practice box on the frames a child actually holds: the full-hours clock
// keeps its buttons still when the tap-first note appears, fits a sideways phone in
// every state with its tick in sight, no answer runs under the close button on the
// pictureless questions, and the parent's maths progress stands in two columns on a
// tablet instead of scrolling.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project; sizes are set below');
});

const HOURS = 'g1-hours-on-the-clock';
type Lang = 'vi' | 'en';

async function openBox(page: Page, lang: Lang): Promise<void> {
  await page.addInitScript((language) => {
    globalThis.__MATH1_READY__ = true;
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
}

/** Opens the seeded set-the-clock question at a frame; returns the hour it asks for. */
async function openClock(page: Page, width: number, height: number): Promise<number> {
  await page.setViewportSize({ width, height });
  await page.evaluate((skill) => window.__game?.openPracticeItem(skill, 4, 1), HOURS);
  await waitDialogSettled(page);
  const story = await page.locator('#dialog-content .kit-step-card__story').innerText();
  const hour = Number(/(\d+)/.exec(story)?.[1]);
  expect(hour, story).toBeGreaterThanOrEqual(1);
  return hour;
}

/** A tap on the number `hour` of the clock face in the practice box. */
async function tapHour(page: Page, hour: number): Promise<void> {
  const face = page.locator('#dialog-content .kit-clock-setter__face');
  const box = await face.boundingBox();
  if (!box) throw new Error('no clock face');
  await face.click({
    position: {
      x: box.width * (0.5 + 0.38 * Math.sin((hour * Math.PI) / 6)),
      y: box.height * (0.5 - 0.38 * Math.cos((hour * Math.PI) / 6)),
    },
  });
}

/** How far the dialog and its steps scroll, px. */
const scrollOf = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const over = (el: Element | null) => (el ? Math.max(0, el.scrollHeight - el.clientHeight) : 0);
    return Math.max(
      over(document.getElementById('dialog-content')),
      over(document.querySelector('#dialog-content .daily-steps')),
    );
  });

/** The clock buttons' places measured from the face, so a moving box cannot hide a jump. */
const buttonsFromFace = (page: Page) =>
  page.evaluate(() => {
    const at = (selector: string) => {
      const el = document.querySelector(`#dialog-content ${selector}`);
      if (!el) throw new Error(`${selector} missing`);
      return el.getBoundingClientRect();
    };
    const face = at('.kit-clock-setter__face');
    const place = (selector: string) => {
      const box = at(selector);
      return { x: box.left - face.left, y: box.top - face.top };
    };
    return {
      minus: place('[data-clock="hour-minus"]'),
      plus: place('[data-clock="hour-plus"]'),
      done: place('.kit-clock-setter__done'),
    };
  });

for (const lang of ['vi', 'en'] as const) {
  test(`the clock buttons stand still when the tap-first note appears (${lang})`, async ({
    page,
  }) => {
    await openBox(page, lang);
    for (const [width, height] of [
      [1194, 810],
      [1024, 694],
      [834, 1194],
      [740, 360],
      [667, 375],
    ] as const) {
      await openClock(page, width, height);
      // Two frames and the fonts, so the first measure is of the settled box.
      const settle = () =>
        page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              void document.fonts.ready.then(() =>
                requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
              );
            }),
        );
      await settle();
      const before = await buttonsFromFace(page);
      const done = page.locator('#dialog-content .kit-clock-setter__done');
      await done.tap();
      // A pressed button sits 2 px lower (`button:active`); Chromium keeps
      // that state for about half a second after a tap, so wait it out.
      await expect.poll(() => done.evaluate((button) => button.matches(':active'))).toBe(false);
      await settle();
      const note = page.locator('#dialog-content .kit-clock-setter__note');
      await expect(note, `${width}x${height}`).toBeVisible();
      const after = await buttonsFromFace(page);
      for (const key of ['minus', 'plus', 'done'] as const) {
        expect(
          Math.abs(after[key].x - before[key].x),
          `${width}x${height} ${key} x`,
        ).toBeLessThanOrEqual(1);
        expect(
          Math.abs(after[key].y - before[key].y),
          `${width}x${height} ${key} y`,
        ).toBeLessThanOrEqual(1);
      }
      // The note itself stands whole inside the frame.
      const noteBox = await note.boundingBox();
      expect(noteBox, `${width}x${height} note`).not.toBeNull();
      expect(noteBox?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((noteBox?.x ?? 0) + (noteBox?.width ?? 0)).toBeLessThanOrEqual(width + 1);
      expect((noteBox?.y ?? 0) + (noteBox?.height ?? 0)).toBeLessThanOrEqual(height + 1);
    }
  });

  test(`the clock fits a sideways phone in every state, tick in sight (${lang})`, async ({
    page,
  }) => {
    await openBox(page, lang);
    for (const [width, height] of [
      [740, 360],
      [667, 375],
      [844, 390],
    ] as const) {
      const hour = await openClock(page, width, height);
      const at = `${width}x${height}`;
      expect(await scrollOf(page), `${at} asking`).toBeLessThanOrEqual(1);
      await page.locator('#dialog-content .kit-clock-setter__done').tap();
      await expect(page.locator('#dialog-content .kit-clock-setter__note')).toBeVisible();
      expect(await scrollOf(page), `${at} note`).toBeLessThanOrEqual(1);
      const hint = page.locator('#dialog-content .daily-hint');
      for (let rung = 1; rung <= 3; rung += 1) {
        await hint.tap();
        expect(await scrollOf(page), `${at} hint ${rung}`).toBeLessThanOrEqual(1);
      }
      await tapHour(page, (hour % 12) + 1);
      await page.locator('#dialog-content .kit-clock-setter__done').tap();
      expect(await scrollOf(page), `${at} wrong`).toBeLessThanOrEqual(1);
      await tapHour(page, hour);
      await page.locator('#dialog-content .kit-clock-setter__done').tap();
      const answer = page.locator('#dialog-content .kit-step--done .kit-step__answer');
      await expect(answer, `${at} done`).toBeVisible();
      expect(await scrollOf(page), `${at} done`).toBeLessThanOrEqual(1);
      const box = await answer.boundingBox();
      expect(box, `${at} tick`).not.toBeNull();
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0), `${at} tick right`).toBeLessThanOrEqual(width + 1);
      expect((box?.y ?? 0) + (box?.height ?? 0), `${at} tick bottom`).toBeLessThanOrEqual(
        height + 1,
      );
    }
  });

  test(`no pictureless answer runs under the close button (${lang})`, async ({ page }) => {
    await openBox(page, lang);
    // Stage 2 tiers 2-3, stage 4 tiers 2-3, stage 15 tier 1, stage 16 every tier.
    const items = [
      ['g1-count-to-10', 2],
      ['g1-count-to-10', 3],
      ['g1-signs', 2],
      ['g1-signs', 3],
      ['g1-read-write-numbers', 1],
      ['g1-compare-order-100', 1],
      ['g1-compare-order-100', 2],
      ['g1-compare-order-100', 3],
    ] as const;
    const faults: string[] = [];
    for (const [width, height] of [
      [740, 360],
      [667, 375],
      [693, 320],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const [skill, tier] of items) {
        const found = await page.evaluate(
          ({ skill, tier }) => {
            type Step = NonNullable<
              ReturnType<NonNullable<Window['__game']>['openPracticeItem']>
            >['steps'][number];
            const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
              ...root.querySelectorAll<HTMLElement>(selector),
            ];
            // The first pictureless draw of this skill and tier.
            let opened: ReturnType<NonNullable<Window['__game']>['openPracticeItem']> | undefined;
            for (let seed = 1; seed <= 30 && !opened; seed += 1) {
              const item = window.__game?.openPracticeItem(skill, seed, tier as 1 | 2 | 3);
              if (item && item.picture === null) opened = item;
            }
            if (!opened) return [`${skill} ${tier}: no pictureless draw in 30 seeds`];
            const under: string[] = [];
            const look = (state: string) => {
              const close = document.getElementById('close-dialog')?.getBoundingClientRect();
              if (!close) throw new Error('no close button');
              const keys = all('#dialog-content .kit-step:not(.kit-step--done) button').filter(
                (key) => key.checkVisibility(),
              );
              if (keys.length === 0) under.push(`${state}: no answer buttons`);
              for (const key of keys) {
                const box = key.getBoundingClientRect();
                const across = Math.min(box.right, close.right) - Math.max(box.left, close.left);
                const down = Math.min(box.bottom, close.bottom) - Math.max(box.top, close.top);
                if (across > 0.5 && down > 0.5)
                  under.push(
                    `${state}: "${key.textContent?.trim()}" under the close button by ${Math.round(across)}x${Math.round(down)}px`,
                  );
              }
            };
            const answerWrong = (step: Step) => {
              const row = all('#dialog-content .kit-step:not(.kit-step--done)')[0];
              if (!row) throw new Error('no step in hand');
              const press = (text: string) =>
                all('button', row)
                  .find((button) => button.textContent?.trim() === text)
                  ?.click();
              if (step.kind === 'number') {
                for (const digit of String(step.answer + 1)) press(digit);
                all('.kit-pad__key--ok', row)[0]?.click();
              } else if (step.kind === 'choice') {
                all('.kit-choices button', row)
                  .find((button) => button.textContent?.trim() !== step.label.trim())
                  ?.click();
              } else if (step.kind === 'verdict') {
                all(`[data-verdict="${!step.answer}"]`, row)[0]?.click();
              } else if (step.kind === 'multi') {
                all('[data-choice]', row)[0]?.click();
                all('.kit-multi__done', row)[0]?.click();
              } else if (step.kind === 'match') {
                const partners = all('.kit-match__right', row);
                for (const [i, tile] of all('.kit-match__left', row).entries()) {
                  tile.click();
                  partners[(i + 1) % partners.length]?.click();
                }
                all('.kit-match__done', row)[0]?.click();
              } else if (step.kind === 'order') {
                for (const tile of all('.kit-order__bank .kit-order__tile', row).reverse())
                  tile.click();
                all('.kit-order__done', row)[0]?.click();
              } else {
                throw new Error(`unexpected step kind ${step.kind}`);
              }
            };
            look('asking');
            const step = opened.steps[0];
            if (!step) return [`${skill} ${tier}: no steps`];
            answerWrong(step);
            look('wrong');
            const hint = all('#dialog-content .daily-hint')[0] as HTMLButtonElement | undefined;
            for (let rung = 1; hint && !hint.disabled && rung <= 3; rung += 1) {
              hint.click();
              look(`wrong, hint ${rung}`);
            }
            return under.map((fault) => `${skill} tier ${tier} ${fault}`);
          },
          { skill, tier },
        );
        faults.push(...found.map((fault) => `${width}x${height} ${fault}`));
      }
    }
    expect(faults.slice(0, 20), `${faults.length} faults`).toEqual([]);
  });

  test(`the parent's maths progress stands in two columns (${lang})`, async ({ page }) => {
    await openBox(page, lang);
    // Every written block met, each with its three lines: name, stages passed, last tries.
    await page.evaluate(async () => {
      await window.__game?.seedStageProgress(
        'math1',
        Array.from({ length: 29 }, () => 2),
      );
      const recent = { box: 3, attempts: 8, correct: 5, recent: 0b10110101, recentCount: 8 };
      await window.__game?.seedFactStats({
        'sk:g1-count-to-5': recent,
        'sk:g1-join-groups': recent,
        'sk:g1-to-twenty': recent,
        'sk:g1-round-tens': recent,
        'sk:g1-longer-shorter': recent,
      });
    });
    await page.locator('#settings').tap();
    await waitDialogSettled(page);
    await page.locator('#grade1-maths-progress').tap();
    await waitDialogSettled(page);
    // The five written blocks, each with its two lines. Block 5 is not
    // seeded here, so this holds whether or not it is open yet.
    for (const block of [1, 2, 3, 4, 6])
      await expect(
        page.locator(`.g1-progress-row[data-block="${block}"] .g1-progress-row__line`),
      ).toHaveCount(2);
    await expect(page.locator('.g1-progress-row').first()).toContainText('8');
    for (const [width, height] of [
      [1194, 760],
      [1080, 702],
      [1024, 744],
      [1024, 694],
    ] as const) {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate(() => {
        const content = document.getElementById('dialog-content') as HTMLElement;
        const [first, second] = [...document.querySelectorAll('.g1-progress-row')].map((row) =>
          row.getBoundingClientRect(),
        );
        return {
          scrolls: Math.max(0, content.scrollHeight - content.clientHeight),
          topGap: Math.abs((first?.top ?? 0) - (second?.top ?? 0)),
          sideBySide: (second?.left ?? 0) >= (first?.right ?? 0) - 1,
        };
      });
      expect(seen.scrolls, `${width}x${height} scrolls`).toBeLessThanOrEqual(1);
      expect(seen.topGap, `${width}x${height} first two tops`).toBeLessThanOrEqual(1);
      expect(seen.sideBySide, `${width}x${height} first two side by side`).toBe(true);
    }
  });
}
