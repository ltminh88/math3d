// The grade-1 Vietnamese term practice test from under the Vietnamese
// blocks: ten questions under their area names, no hint, a wrong first try
// scores nothing for that question, the result names the missed area and
// its review button opens the stepped-back stage. The wallet never moves.
// The question box is also measured at the plan's window sizes, both
// languages, asked / wrong / done; VIET1_WIDE_LETTERS=1 measures it once more
// with wider letters, the way another machine may draw them.
import { type Page, test } from '@playwright/test';
import type { LessonPlannedStep } from '../../src/ui/lesson-test-hook';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { solveMatchStep } from './lesson-walkthrough-helpers';
import { wallet } from './play-part-of-a-run';
import { giveTheDeviceAVoice } from './spoken-questions';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const AREAS = {
  vi: [
    'Đọc tiếng và từ',
    'Nghe và đọc từ',
    'Vần và tranh',
    'Nối câu',
    'Đọc hiểu',
    'Chính tả và dấu thanh',
    'Điền vần, sửa câu',
    'Xếp câu',
    'Vần có âm cuối',
    'Vần khó và câu',
  ],
  en: [
    'Reading words',
    'Listen and read',
    'Rhymes and pictures',
    'Matching sentences',
    'Reading a story',
    'Spelling and tones',
    'Rhymes and sentences',
    'Sentence order',
    'Rhymes with ending sounds',
    'Hard rhymes and sentences',
  ],
} as const;

const SIZES = [
  [740, 360],
  [667, 375],
  [852, 393],
  [667, 331],
  [812, 325],
  [874, 352],
  [693, 320],
  [640, 360],
  [800, 360],
  [844, 390],
  [360, 640],
  [375, 553],
  [320, 568],
  [412, 839],
  [748, 670],
  [704, 702],
  [782, 796],
  [795, 760],
  [795, 810],
  [981, 950],
  [853, 533],
  [962, 601],
  [1250, 800],
  [1194, 834],
  [834, 1194],
  [1024, 694],
] as const;

/** The same practice test each time a test runs: the ids the page makes come from a counter,
 * and every test counts from a place of its own. */
async function pinIds(page: Page, from: number): Promise<void> {
  await page.addInitScript((start) => {
    let next = start;
    Object.defineProperty(Crypto.prototype, 'randomUUID', {
      value: () => `00000000-0000-4000-8000-${String(++next).padStart(12, '0')}`,
      configurable: true,
    });
  }, from);
}

async function openVietHome(page: Page, language: 'vi' | 'en', from: number): Promise<void> {
  await pinIds(page, from);
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await giveTheDeviceAVoice(page, true);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await page.locator('.home-subject-tab[data-subject="vietnamese"]').click();
  await expect(page.locator('.english-home-term-test')).toBeVisible();
}

async function answerStep(
  page: Page,
  press: Press,
  touch: boolean,
  step: LessonPlannedStep,
  index: number,
) {
  const row = page.locator('#dialog-content .daily-steps .kit-step').nth(index);
  if (step.kind === 'choice')
    await press(row.locator('.kit-choices').getByRole('button', { name: step.label, exact: true }));
  else if (step.kind === 'verdict')
    await press(row.locator('.kit-verdict button').nth(step.answer ? 0 : 1));
  else if (step.kind === 'match') {
    const tied = row.locator('.kit-match__left.paired');
    for (let n = await tied.count(); n > 0; n--) await press(tied.first());
    await solveMatchStep(page, row, step, touch);
  } else if (step.kind === 'order') {
    const build = row.locator('.viet1-build-card');
    if ((await build.count()) > 0) {
      for (const tile of step.answer)
        await press(build.filter({ hasText: step.tiles[tile] as string }).first());
      await press(row.locator('.viet1-build-check'));
    } else {
      for (const tile of step.answer)
        await press(row.locator(`.kit-order__tile[data-tile="${tile}"]`));
      await press(row.locator('.kit-order__done'));
    }
  } else if (step.kind === 'multi') {
    for (const id of step.ids) await press(row.locator(`[data-choice="${id}"]`));
    await press(row.locator('.kit-multi__done'));
  } else throw new Error(`vietnamese term test asks a ${step.kind} step`);
  await expect(row).toHaveClass(/kit-step--done/);
}

test('the younger child takes the Vietnamese term test under the Vietnamese blocks', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'desktop and tablet portrait carry this walk',
  );
  const press: Press = presser(info);
  await openVietHome(page, 'vi', 0);
  const entry = page.locator('.english-home-term-test');
  await expect(entry).toContainText('Thi thử cuối học kì 1');
  await expect(entry).toContainText('10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý');
  expect((await entry.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  const walletBefore = await wallet(page);
  await entry.scrollIntoViewIfNeeded();
  await press(entry);
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__lesson' in window);
  const content = page.locator('#dialog-content');
  await expect(content.locator('.daily-hint')).toBeHidden();

  for (let i = 0; i < 10; i++) {
    await expect.poll(async () => page.evaluate(() => window.__lesson?.state().index)).toBe(i);
    const state = await page.evaluate(() => window.__lesson?.state());
    expect(state?.total).toBe(10);
    await expect(content.locator('.daily-badge')).toHaveText(AREAS.vi[i] as string);
    const steps = await page.evaluate(() => window.__lesson?.steps() ?? null);
    if (!steps) throw new Error(`no steps at question ${i}`);
    if (i === 3) {
      // Matching sentences, paired one place round first: scores nothing.
      const step = steps[0];
      if (step?.kind !== 'match') throw new Error(`question 4 asks a ${step?.kind} step`);
      const row = content.locator('.daily-steps .kit-step').first();
      const left = row.locator('.kit-match__left');
      const right = row.locator('.kit-match__right');
      for (const [at, pair] of step.pairs.entries()) {
        await press(left.nth(at));
        await press(right.nth(step.pairs[(at + 1) % step.pairs.length] as number));
        void pair;
      }
      await press(row.locator('.kit-match__done'));
      await expect(content.locator('.feedback')).not.toHaveClass(/success/);
    }
    for (const [index, step] of steps.entries())
      await answerStep(page, press, info.project.use.hasTouch === true, step, index);
    await expect(content.locator('.feedback')).toHaveClass(/success/);
    await press(content.locator('.daily-next'));
  }

  await expect(content.locator('.term-test-score')).toHaveText('Điểm của bạn: 9/10');
  await expect(content.locator('.term-test-area')).toHaveCount(10);
  await expect(content.locator('.term-test-area.is-review')).toHaveCount(1);
  await expect(content.locator('.term-test-area.is-review')).toContainText('Nối câu');
  const review = content.locator('.term-test-review');
  await expect(review).toHaveCount(1);
  await expect(review).toHaveText('Ôn lại: Nối câu (Chặng 9)');
  expect(await wallet(page)).toEqual(walletBefore);

  await press(review);
  await expect(page.locator('.viet1-panel .kit-question-speaker')).toBeVisible();
  await expect(page.locator('#dialog')).not.toHaveJSProperty('open', true);
});

/** One whole test in the page, measured asked / wrong / done at one size:
 * no scroll, the area name in sight, no text over a button or out of its
 * own button, buttons tall enough and never covered at their middle. */
function measureTest(page: Page, width: number, height: number, areas: readonly string[]) {
  return page.evaluate(
    async ({ w, h, areas }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const faults: string[] = [];
      const all = (selector: string, root: ParentNode = document): HTMLElement[] => [
        ...root.querySelectorAll<HTMLElement>(selector),
      ];
      const tablet = w > 700 && h > 559;
      const look = (at: string) => {
        const content = document.querySelector('#dialog-content') as HTMLElement;
        if (content.scrollHeight > content.clientHeight + 1)
          faults.push(`${at}scrolls ${content.scrollHeight - content.clientHeight} px`);
        if (content.scrollWidth > content.clientWidth + 1)
          faults.push(`${at}scrolls sideways ${content.scrollWidth - content.clientWidth} px`);
        const buttons = all('.kit-step button, .term-test-result button', content).filter(
          (button) => button.offsetParent !== null,
        );
        const box = content.getBoundingClientRect();
        for (const button of buttons) {
          const rect = button.getBoundingClientRect();
          if (rect.height < (tablet ? 56 : 44) - 0.5)
            faults.push(`${at}"${button.textContent?.trim()}" ${Math.round(rect.height)} px tall`);
          if (
            rect.left < box.left - 1 ||
            rect.right > box.right + 1 ||
            rect.top < box.top - 1 ||
            rect.bottom > box.bottom + 1
          )
            faults.push(`${at}"${button.textContent?.trim()}" cut by the box`);
          const middle = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          );
          if (middle !== button && !button.contains(middle))
            faults.push(`${at}"${button.textContent?.trim()}" covered at its middle`);
        }
        if (at.startsWith('result')) return;
        const letters = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
        for (let node = letters.nextNode(); node; node = letters.nextNode()) {
          const own = node.parentElement as HTMLElement;
          const text = node.textContent?.trim();
          if (!text || own.offsetParent === null || own.closest('svg, .kit-match__pair-no'))
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const line of range.getClientRects()) {
            const air = Math.max(
              0,
              (line.height - Number.parseFloat(getComputedStyle(own).fontSize)) / 2,
            );
            for (const button of buttons) {
              const rect = button.getBoundingClientRect();
              const over =
                Math.min(line.right, rect.right) - Math.max(line.left, rect.left) > 1 &&
                Math.min(line.bottom - air, rect.bottom) - Math.max(line.top + air, rect.top) > 1;
              if (button.contains(own)) {
                if (
                  line.left < rect.left - 1 ||
                  line.right > rect.right + 1 ||
                  line.top + air < rect.top - 1 ||
                  line.bottom - air > rect.bottom + 1
                )
                  faults.push(`${at}"${text}" leaves its button`);
              } else if (over) faults.push(`${at}"${text}" lies over a button`);
            }
          }
        }
      };
      type Step = NonNullable<ReturnType<NonNullable<Window['__lesson']>['steps']>>[number];
      const answer = (row: HTMLElement, step: Step, right: boolean): void => {
        const pressText = (text: string) =>
          all('button', row)
            .find((button) => button.textContent?.trim() === text)
            ?.click();
        if (step.kind === 'verdict') {
          all(`[data-verdict="${step.answer === right}"]`, row)[0]?.click();
        } else if (step.kind === 'choice') {
          const named = (button: HTMLElement) =>
            button.textContent?.trim() === step.label.trim() ||
            button.getAttribute('aria-label')?.trim() === step.label.trim();
          all('.kit-choices button', row)
            .find((button) => named(button) === right)
            ?.click();
        } else if (step.kind === 'multi') {
          const picks = all('[data-choice]', row).filter(
            (button) => step.ids.includes(button.dataset.choice ?? '') === right,
          );
          for (const pick of right ? picks : picks.slice(0, 1)) pick.click();
          all('.kit-multi__done', row)[0]?.click();
        } else if (step.kind === 'match') {
          for (const tied of all('.kit-match__left.paired', row)) tied.click();
          const partners = all('.kit-match__right', row);
          for (const [i] of all('.kit-match__left', row).entries()) {
            all('.kit-match__left', row)[i]?.click();
            partners[step.pairs[right ? i : (i + 1) % step.pairs.length] as number]?.click();
          }
          all('.kit-match__done', row)[0]?.click();
        } else if (step.kind === 'order') {
          const build = all('.viet1-build-card', row);
          if (build.length) {
            const wanted = step.answer.map((at) => step.tiles[at] as string);
            const other = step.tiles.find(
              (tile, at) => at >= step.tiles.length - 3 && tile !== wanted[2],
            ) as string;
            for (const text of right ? wanted : [wanted[0], wanted[1], other])
              pressText(text as string);
            all('.viet1-build-check', row)[0]?.click();
          } else {
            for (const tile of all('.kit-order__slots .kit-order__tile', row)) tile.click();
            for (const at of right ? step.answer : [...step.answer].reverse())
              all(`.kit-order__bank .kit-order__tile[data-tile="${at}"]`, row)[0]?.click();
            all('.kit-order__done', row)[0]?.click();
          }
        }
      };
      for (let index = 0; index < 10; index++) {
        for (let guard = 0; window.__lesson?.state().index !== index && guard < 100; guard++)
          await settle();
        const at = `q${index + 1} `;
        const badge = document.querySelector('#dialog-content .daily-badge');
        if (badge?.textContent?.trim() !== areas[index])
          faults.push(`${at}area name "${badge?.textContent?.trim()}"`);
        const steps = window.__lesson?.steps();
        if (!steps?.length) {
          faults.push(`${at}no steps`);
          break;
        }
        look(`${at}asked: `);
        const rows = () => all('#dialog-content .kit-step');
        const done = () =>
          rows().every((row) => row.classList.contains('kit-step--done')) ||
          (document.querySelector('.daily-next') as HTMLElement | null)?.hidden === false;
        answer(rows()[0] as HTMLElement, steps[0] as Step, false);
        await settle();
        look(`${at}wrong: `);
        if (!done()) {
          for (const [i, step] of steps.entries()) answer(rows()[i] as HTMLElement, step, true);
          await settle();
        }
        if (!done()) faults.push(`${at}never finished`);
        look(`${at}done: `);
        (document.querySelector('.daily-next') as HTMLElement | null)?.click();
        await settle();
      }
      look('result: ');
      return faults;
    },
    { w: width, h: height, areas },
  );
}

const LETTERS = process.env.VIET1_WIDE_LETTERS === '1' ? [false, true] : [false];
const PAGES = 4;

// Every size takes a practice test of its own, dealt by the button for another test.
for (const language of ['vi', 'en'] as const)
  for (let part = 0; part < PAGES; part++)
    for (const wide of LETTERS)
      test(`vietnamese term test fits ${language}, sizes ${part + 1} of ${PAGES}${wide ? ', wide letters' : ''}`, async ({
        page,
      }, info) => {
        test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
        await openVietHome(page, language, (part + 1) * 1000 + (language === 'en' ? 500 : 0));
        if (wide)
          await page.addStyleTag({
            content:
              '.math1-panel, .math1-panel *, #dialog-content * { letter-spacing: 0.012em !important; }',
          });
        const entry = page.locator('.english-home-term-test');
        await entry.scrollIntoViewIfNeeded();
        await entry.click();
        const faults: string[] = [];
        for (const [at, [width, height]] of SIZES.filter((_, n) => n % PAGES === part).entries()) {
          if (at > 0) await page.locator('#term-test-again').click();
          await page.setViewportSize({ width, height });
          await waitDialogSettled(page);
          await page.waitForFunction(() => '__lesson' in window);
          for (const fault of await measureTest(page, width, height, AREAS[language]))
            faults.push(`${width}x${height} ${fault}`);
          await expect(page.locator('.term-test-area')).toHaveCount(10);
        }
        expect(faults).toEqual([]);
      });

// One long word to a card: three equal cards beside a picture were narrower than these words in
// a tablet window next to another app.
const LONG_WORDS = [
  ['viet1-stage10', 2, 19, 'chuông'],
  ['viet1-stage10', 2, 24, 'giường'],
  ['viet1-stage12', 3, 474, 'ngoạm'],
  ['viet1-stage12', 3, 875, 'ngoạm'],
] as const;

for (const language of ['vi', 'en'] as const)
  test(`a long word stays inside its card to order (${language})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
    await openVietHome(page, language, 0);
    const outside: string[] = [];
    for (const [width, height] of [
      [748, 670],
      [704, 702],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const [skill, tier, seed, word] of LONG_WORDS) {
        await page.evaluate((q) => window.__game?.openPracticeItem(q.skill, q.seed, q.tier), {
          skill,
          seed,
          tier,
        });
        await waitDialogSettled(page);
        const cards = page.locator('#dialog-content .kit-order__bank .kit-order__tile');
        await expect(cards.filter({ hasText: word })).toHaveCount(1);
        const over = await cards.evaluateAll((all) =>
          all.map((card) => {
            const range = document.createRange();
            range.selectNodeContents(card);
            const letters = range.getBoundingClientRect();
            const box = card.getBoundingClientRect();
            return Math.max(box.left - letters.left, letters.right - box.right);
          }),
        );
        if (Math.max(...over) > 0.5)
          outside.push(`${width}x${height} ${word}: ${Math.max(...over).toFixed(1)} px`);
      }
    }
    expect(outside).toEqual([]);
  });
