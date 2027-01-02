// The real cards of stage 2, played by real taps in the stage and in the practice box,
// across the windows of the plan in both languages.
// Every state is measured: just shown, three hints, a card in hand, every group full,
// a wrong answer, wrong with the hints, after three wrong answers, and solved.
import { type Locator, type Page, test } from '@playwright/test';
import type { Viet3Item } from '../../src/viet3/viet3-item';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type Press, presser } from './two-profiles-stand-in';
import { type Language, openViet3 } from './viet3-open-the-subject';
import {
  longestOfEachKind,
  practiceDraws,
  type Shell,
  shellFor,
  WINDOWS,
} from './viet3-stage2-draws';
import { measureCard, movedFaults } from './viet3-stage2-measure';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'sets its own window sizes');
});

/** Play one card through its states by real taps, measuring each; returns the faults. */
async function playCard(
  page: Page,
  press: Press,
  shell: Shell,
  item: Viet3Item,
): Promise<string[]> {
  const faults: string[] = [];
  const at = (selector: string): Locator => page.locator(`${shell.root} ${selector}`);
  const measure = async (when: string) => {
    const measured = await measureCard(page, shell.root, item.kind, item.numbers as string);
    faults.push(...measured.faults.map((fault) => `${fault} (${when})`));
    return measured.places;
  };
  const step = item.steps[0];
  const wrongAt =
    step?.kind === 'choice' || step?.kind === 'multi'
      ? step.options.findIndex((one) => !one.correct)
      : -1;
  const rightAt =
    step?.kind === 'choice' || step?.kind === 'multi'
      ? step.options.flatMap((one, i) => (one.correct ? [i] : []))
      : [];
  const answerButton = (i: number): Locator =>
    item.kind === 'word-in-sentence' || item.kind === 'two-in-sentence'
      ? at('.kit-in-text__word').nth(i)
      : at('.kit-choices button').nth(i);
  const sortInto = async (groups: readonly number[]) => {
    for (const [card, group] of groups.entries()) {
      await press(at(`[data-left="${card}"]`));
      await press(at(`[data-right="${group}"]`));
    }
  };
  let filledWrong = false;
  const submitWrong = async () => {
    if (item.kind === 'sort-words') {
      const pairs = step?.kind === 'match' ? step.pairs : [];
      // Fill the groups wrongly once; Xong on the same sorting is wrong again.
      if (!filledWrong) {
        await sortInto(pairs.map((group) => (group + 1) % 3));
        filledWrong = true;
        await measure('every group full');
      }
      const before = await measureCard(page, shell.root, item.kind, item.numbers as string);
      await press(at('.kit-match__done'));
      const after = await measure('wrong');
      faults.push(...movedFaults(item.kind, 'for a wrong answer', before.places, after));
    } else if (item.kind === 'two-in-sentence') {
      // Xong waits for exactly two words: two wrong ones hand it in wrong.
      const wrong =
        step?.kind === 'multi' ? step.options.flatMap((one, i) => (one.correct ? [] : [i])) : [];
      await press(answerButton(wrong[0] as number));
      await press(answerButton(wrong[1] as number));
      const before = await measureCard(page, shell.root, item.kind, item.numbers as string);
      await press(at('.kit-multi__done'));
      const after = await measure('wrong');
      faults.push(...movedFaults(item.kind, 'for a wrong answer', before.places, after));
    } else {
      const before = await measureCard(page, shell.root, item.kind, item.numbers as string);
      await press(answerButton(wrongAt));
      const after = await measure('wrong');
      faults.push(...movedFaults(item.kind, 'for a wrong answer', before.places, after));
    }
    // The place just tapped rests 400ms after a wrong answer; a tap inside
    // the rest is not counted, so wait it out before the next try.
    await page.waitForTimeout(450);
  };

  await shell.show();
  const shown = await measure('shown');
  for (let rung = 0; rung < 3; rung++) {
    const hint = at(shell.hint);
    if (await hint.isEnabled().catch(() => false)) await press(hint);
  }
  const hinted = await measure('three hints');
  faults.push(...movedFaults(item.kind, 'for a hint', shown, hinted));
  if (item.kind === 'sort-words' && step?.kind === 'match') {
    const still = (places: typeof shown) => places.filter((one) => one.where !== 'answer');
    await press(at('[data-left="0"]'));
    const holding = await measure('a card in hand');
    faults.push(...movedFaults(item.kind, 'while sorting', still(shown), still(holding)));
    await press(at('[data-left="0"]'));
    // Fill one group wrongly, then the rest: names, bank cards and Xong
    // must not move while cards are sorted in.
    const wrong = step.pairs.map((group) => (group + 1) % 3);
    const firstGroup = wrong.flatMap((group, card) => (group === wrong[0] ? [card] : []));
    for (const card of firstGroup) {
      await press(at(`[data-left="${card}"]`));
      await press(at(`[data-right="${wrong[card]}"]`));
    }
    const oneFull = await measure('one group full');
    faults.push(...movedFaults(item.kind, 'while sorting', still(shown), still(oneFull)));
    for (const [card, group] of wrong.entries()) {
      if (firstGroup.includes(card)) continue;
      await press(at(`[data-left="${card}"]`));
      await press(at(`[data-right="${group}"]`));
    }
    filledWrong = true;
    const allFull = await measure('every group full');
    faults.push(...movedFaults(item.kind, 'while sorting', still(shown), still(allFull)));
  }
  await submitWrong();
  const hint = at(shell.hint);
  if (await hint.isEnabled().catch(() => false)) await press(hint);
  await measure('wrong with the hints');
  await submitWrong();
  await submitWrong();
  await expect(at('.kit-step__answer')).toBeVisible();
  await measure('after three wrong answers');

  await shell.show();
  if (item.kind === 'sort-words' && step?.kind === 'match') {
    await sortInto(step.pairs);
    await measure('every group full, rightly');
    await press(at('.kit-match__done'));
  } else if (item.kind === 'two-in-sentence') {
    for (const i of rightAt) await press(answerButton(i));
    await press(at('.kit-multi__done'));
  } else await press(answerButton(rightAt[0] as number));
  await measure('solved');
  return faults;
}

for (const language of ['vi', 'en'] as const)
  for (const where of ['stage', 'practice'] as const)
    for (let part = 0; part < 5; part++)
      test(`stage 2 cards fit in the ${where}, ${language}, windows ${part + 1}/5`, async ({
        page,
      }, info) => {
        const tap = presser(info);
        const press: Press = (target) => target.click({ force: true });
        await openViet3(page, tap, language as Language);
        if (where === 'stage') {
          await page.evaluate(() => window.__game?.seedStageProgress('viet3', [1, 1, 1]));
          expect(await page.evaluate((n) => window.__game?.enterHomeLevel('viet3', n), 2)).toBe(
            'entered',
          );
          await expect(page.locator('.viet1-panel .kit-step').first()).toBeVisible();
        }
        await page.evaluate(async () => {
          // The Vietnamese subset loads only when a Vietnamese card first
          // shows; load it before measuring, or the first window is
          // measured in a fallback font.
          await Promise.all([
            document.fonts.load('400 20px Nunito', 'nấu nướng mênh mông'),
            document.fonts.load('700 20px Nunito', 'nấu nướng mênh mông'),
            document.fonts.load('700 20px "Baloo 2"', 'nấu nướng mênh mông'),
          ]);
          await document.fonts.ready;
        });
        const items = longestOfEachKind();
        expect(items.map((item) => item.kind).sort()).toEqual(
          ['odd-word', 'sort-words', 'two-in-sentence', 'word-in-sentence', 'word-kind'].sort(),
        );
        const draws = practiceDraws();
        expect(draws).toHaveLength(3);
        const faults: string[] = [];
        for (const [width, height] of WINDOWS.slice(part * 7, part * 7 + 7)) {
          await page.setViewportSize({ width, height });
          const walks =
            where === 'stage'
              ? items.map((item) => ({ item, shell: shellFor(page, where, item) }))
              : draws.map((draw) => ({
                  item: draw.item,
                  shell: shellFor(page, where, draw.item, draw),
                }));
          for (const { item, shell } of walks) {
            const found = await playCard(page, press, shell, item);
            faults.push(...found.map((fault) => `${width}x${height} ${where}, ${fault}`));
          }
        }
        expect(faults.slice(0, 40)).toEqual([]);
        expect(faults).toEqual([]);
      });
