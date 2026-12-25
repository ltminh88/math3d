// Every English question board in Safari's own engine on an iPad, asking, after a wrong try and
// solved. Safari 26 does not look again at some style rules Chrome follows, so a board can keep
// an earlier moment's layout on the children's iPads while every Chromium spec stays green:
// staleStyles() compares the shown style with a from-scratch one. The frames are iPad sizes with
// Safari's bars showing. One question of each kind (with the spelling, picture-fill,
// sentence-match and true/false-row variants and a faked value-check pack), split into groups
// so the file stays well under four minutes.
import { type Locator, type Page, test } from '@playwright/test';
import { overlapFaults } from './english-overlap-measure';
import { pinDraws } from './english-run-in-level-panel';
import { answerRight } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer } from './look-wb-variants-helpers';
import { answerWorkbookRight } from './phone-landscape-tap-checks';
import { staleStyles } from './stale-styles';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  [1194, 834],
  [1194, 760],
  [1024, 661],
  [834, 1194],
  [834, 1120],
] as const;

type Slot = {
  skillId: string;
  kind: string;
  pictureFill?: boolean;
  trueFalseLayout?: 'row';
  valueCheckUnit?: number;
  ownFallback?: { skillId: string; kind: string };
};
interface KindCase {
  name: string;
  stage: number;
  slot: Slot;
}
const GROUPS: KindCase[][] = [
  [
    {
      name: 'listen-pick-picture',
      stage: 1,
      slot: { skillId: 'en-words-a-d', kind: 'listen-pick-picture' },
    },
    { name: 'match-pairs-words', stage: 1, slot: { skillId: 'en-words-a-d', kind: 'match-pairs' } },
    { name: 'order-words', stage: 1, slot: { skillId: 'en-pattern-i-like', kind: 'order-words' } },
    {
      name: 'fill-pattern',
      stage: 1,
      slot: { skillId: 'en-look-u1-pattern', kind: 'fill-pattern' },
    },
  ],
  [
    {
      name: 'fill-picture',
      stage: 3,
      slot: { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true },
    },
    { name: 'letter-pick', stage: 1, slot: { skillId: 'en-letters-a-d', kind: 'letter-pick' } },
    { name: 'trace-letter', stage: 1, slot: { skillId: 'en-trace-lower', kind: 'trace-letter' } },
    {
      name: 'listen-choose-sentence',
      stage: 1,
      slot: { skillId: 'en-listen-sentence', kind: 'listen-choose-sentence' },
    },
    {
      name: 'sentence-match',
      stage: 12,
      slot: { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
    },
  ],
  [
    {
      name: 'read-and-answer',
      stage: 15,
      slot: { skillId: 'en-look-read-answer', kind: 'read-and-answer' },
    },
    {
      name: 'same-initial-sound',
      stage: 13,
      slot: { skillId: 'en-initial-sound-match', kind: 'same-initial-sound' },
    },
    { name: 'true-false', stage: 1, slot: { skillId: 'en-lwb-true-false', kind: 'true-false' } },
    {
      name: 'true-false-row',
      stage: 1,
      slot: { skillId: 'en-lwb-true-false', kind: 'true-false', trueFalseLayout: 'row' },
    },
    { name: 'spell', stage: 9, slot: { skillId: 'en-lwb-spell', kind: 'order-words' } },
  ],
  [
    {
      name: 'number-pictures',
      stage: 6,
      slot: { skillId: 'en-lwb-picture-order', kind: 'number-pictures' },
    },
    {
      name: 'word-search',
      stage: 13,
      slot: { skillId: 'en-lwb-word-search', kind: 'word-search' },
    },
    {
      name: 'sentence-builder',
      stage: 2,
      slot: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
    },
    {
      name: 'place-sticker',
      stage: 2,
      slot: { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' },
    },
  ],
  [
    {
      name: 'color-by-text',
      stage: 2,
      slot: { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' },
    },
    { name: 'case-pair', stage: 4, slot: { skillId: 'en-lwb-case-pair', kind: 'case-pair' } },
    {
      name: 'value-check',
      stage: 2,
      slot: {
        skillId: 'en-lwb-value-check',
        kind: 'value-check',
        valueCheckUnit: 1,
        ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
      },
    },
  ],
];

const FAKE_PACK = {
  version: 1,
  book: 'look-wb',
  itemStages: Array.from({ length: 12 }, () => 2),
  items: Array.from({ length: 12 }, () => ({
    kind: 'value-check',
    skillId: 'en-lwb-value-check',
    source: 'pack',
    key: 'look-wb.value.1',
    unit: 1,
    sentence: 'The placeholder sentence is here now.',
    gloss: 'Nghĩa giữ chỗ cho bài kiểm tra này',
    clipId: 'look-wb-value-u1',
    clip: 'data:audio/mpeg;base64,AAAA',
  })),
};

/** Height, letter and button faults of the board as shown now. */
async function measure(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const faults: string[] = [];
    const run = document.querySelector('.english-run') as HTMLElement;
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const item = run.querySelector('.english-run__item') as HTMLElement;
    for (const el of [run, panel, item]) {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    }
    const over = item.scrollHeight - item.clientHeight;
    if (over > 1) faults.push(`question ${over}px too high for its place`);
    const vis = (el: Element) => {
      const s = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0;
    };
    let pieces = 0;
    for (const el of run.querySelectorAll<HTMLElement>('*')) {
      if (!vis(el)) continue;
      pieces += 1;
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
      if (text) {
        const size = Number.parseFloat(getComputedStyle(el).fontSize);
        if (size < 13)
          faults.push(
            `font ${size}px ${el.className} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
          );
      }
      if (el.tagName === 'BUTTON' && !(el as HTMLButtonElement).disabled) {
        const b = el.getBoundingClientRect();
        if (Math.min(b.width, b.height) < 44)
          faults.push(`button ${Math.round(b.width)}x${Math.round(b.height)} ${el.className}`);
      }
    }
    // The header, the question with its buttons and the footer come to many more than ten.
    if (pieces < 10) faults.push(`only ${pieces} pieces on the board`);
    return [...new Set(faults)].slice(0, 6);
  });
}

GROUPS.forEach((group, gi) => {
  test(`english boards on an iPad in Safari, group ${gi + 1}: ${group.map((k) => k.name).join(', ')}`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'ipad-safari', "Safari's engine only");
    const press = presser(info);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await pinDraws(page);
    await page.route('**/api/english-pack', async (route) => {
      const body = (route.request().postDataJSON() ?? {}) as { passphrase?: string };
      if (body.passphrase === 'gia-dinh')
        await route.fulfill({ status: 200, json: { ok: true, pack: FAKE_PACK } });
      else await route.fulfill({ status: 401, json: { ok: false, error: 'bad-passphrase' } });
    });
    await page.setViewportSize({ width: 1194, height: 834 });
    await bootForWorkbook(page, press, 13);
    expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
    await expect(page.locator('.look-panel')).toBeVisible();
    page.setDefaultTimeout(8000);
    const failures: string[] = [];

    const ask = async (k: KindCase) => {
      await page.setViewportSize({ width: 1194, height: 834 });
      await page.evaluate(
        ([slot, stage]) =>
          window.__game?.island.startWorkbookScript(
            Array.from({ length: 3 }, () => slot) as never,
            7,
            stage,
          ),
        [k.slot, k.stage] as const,
      );
      await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
      if (k.name === 'value-check') await openValueCheck(page, press);
      await page.evaluate(() => {
        const layer = document.querySelector('.level-layer');
        const el = document.getElementById('english-test-run');
        if (!layer || !el) throw new Error('level layer or test run missing');
        for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
        el.className = 'look-panel glass english-panel--asking';
        el.style.cssText = 'z-index: 10000';
        layer.appendChild(el);
      });
      await expect(page.locator(`.english-widget[data-kind="${k.slot.kind}"]`)).toBeVisible();
    };

    const sweep = async (k: KindCase, state: string) => {
      for (const [w, h] of FRAMES) {
        await page.setViewportSize({ width: w, height: h });
        // WebKit looks at the new size again a beat after the resize (the step-down
        // sheet's picture size is the tell); measure the settled board, not the resize.
        await page.waitForFunction(
          () => {
            const run = document.querySelector('.english-run');
            if (!run) return false;
            const steppedDown = matchMedia(
              '(min-width: 700px) and (max-height: 739px) and (max-width: 1279px)',
            ).matches;
            const pic = getComputedStyle(run).getPropertyValue('--en-pic').trim();
            return pic === (steppedDown ? '72px' : '90px');
          },
          undefined,
          { timeout: 3000, polling: 50 },
        );
        const at = `${k.name} ${w}x${h} ${state}`;
        for (const line of await staleStyles(page, '#english-test-run'))
          failures.push(`${at}: stale ${line}`);
        for (const line of await measure(page)) failures.push(`${at}: ${line}`);
        for (const line of await overlapFaults(page)) failures.push(`${at}: ${line}`);
      }
      await page.setViewportSize({ width: 1194, height: 834 });
    };

    for (const k of group) {
      await ask(k);
      await sweep(k, 'asking');
      const remark = page.locator('#english-test-run .english-feedback');
      const said = await remark.textContent();
      expect(await tryWrong(page, k.name), `${k.name}: a wrong try can be made`).toBe(true);
      if (k.name === 'trace-letter') await expect(page.locator('.trace-dot--pulse')).toHaveCount(1);
      else expect(await remark.textContent(), `${k.name}: the wrong try was taken`).not.toBe(said);
      await sweep(k, 'wrong');
      // Solve a fresh copy of the same seeded item: a wrong try can leave selections toggled.
      await ask(k);
      await tryRight(page, k.name);
      await sweep(k, 'solved');
    }
    expect(errors).toEqual([]);
    expect(failures).toEqual([]);
  });
});

/** A press as a child makes it: one that is switched off takes none. */
async function pressIfItCan(target: Locator): Promise<void> {
  if (await target.evaluate((el) => (el as HTMLButtonElement).disabled === true)) return;
  await target.tap();
}

async function openValueCheck(page: Page, press: (t: Locator) => Promise<void>): Promise<void> {
  const root = page.locator('#english-test-run');
  await press(root.getByRole('button', { name: /Phụ huynh|Parent/ }));
  await expect(page.locator('.english-unlock-dialog')).toBeVisible();
  await page.locator('.english-unlock-dialog__input').fill('gia-dinh');
  await press(page.getByRole('button', { name: /Mở khóa|Unlock/ }));
  const builder = await currentAnswer(page);
  if (builder?.kind !== 'sentence-builder') throw new Error('no sentence-builder fallback');
  for (const card of builder.cards)
    await press(
      root
        .locator('.english-bank .english-tile:not([disabled])')
        .filter({ hasText: new RegExp(`^${escapeRe(card)}$`) })
        .first(),
    );
  await press(root.locator('.english-sb-check'));
  await press(root.locator('.english-next'));
  await expect(root.locator('.english-widget[data-kind="value-check"]')).toBeVisible();
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The first answer the child can still choose, leaving out the right one. */
async function firstLeft(answers: Locator, right = -1): Promise<Locator | null> {
  const usable = await answers.evaluateAll((all) =>
    all.map((b) => !(b as HTMLButtonElement).disabled),
  );
  const at = usable.findIndex((can, i) => can && i !== right);
  return at < 0 ? null : answers.nth(at);
}

async function tryWrong(page: Page, name: string): Promise<boolean> {
  const exp = await currentAnswer(page);
  if (!exp) return false;
  const root = page.locator('#english-test-run');
  const tap = pressIfItCan;
  if (exp.kind === 'trace-letter') {
    // A tap in the pad corner farthest from every start dot is a miss.
    const corner = await page.evaluate(() => {
      const svg = document.querySelector('.trace-pad__svg') as Element;
      const b = svg.getBoundingClientRect();
      const dots = [...document.querySelectorAll('[data-trace-dot]')].map((d) => {
        const r = d.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const corners = [
        { x: b.left + 4, y: b.top + 4 },
        { x: b.right - 4, y: b.top + 4 },
        { x: b.left + 4, y: b.bottom - 4 },
        { x: b.right - 4, y: b.bottom - 4 },
      ];
      return corners.sort(
        (a, c) =>
          Math.min(...dots.map((d) => Math.hypot(d.x - c.x, d.y - c.y))) -
          Math.min(...dots.map((d) => Math.hypot(d.x - a.x, d.y - a.y))),
      )[0] as { x: number; y: number };
    });
    await page.touchscreen.tap(corner.x, corner.y);
  } else if ('index' in exp) {
    const choices = root.locator(
      '.english-choice-grid .english-choice, .english-cp-option, .english-vc-scene',
    );
    const wrong = await firstLeft(choices, exp.index);
    if (!wrong) return false;
    await tap(wrong);
    const check = root.locator('.english-cp-check, .english-vc-check');
    if (await check.isVisible().catch(() => false)) await tap(check);
  } else if (exp.kind === 'true-false') {
    await tap(root.locator(`.english-tf-choice[data-tf="${!exp.value}"]`));
  } else if (exp.kind === 'match-pairs') {
    const picture = (word: string) => root.locator(`.english-pair-picture[aria-label="${word}"]`);
    const apart: string[] = [];
    for (const { word } of exp.pairs) if (await firstLeft(picture(word))) apart.push(word);
    const [word, other] = apart;
    if (!word || !other) return false;
    await tap(root.locator('.english-pair-word').filter({ hasText: word }).first());
    await tap(picture(other));
  } else if (exp.kind === 'order-words' || exp.kind === 'sentence-builder') {
    const cards = exp.kind === 'order-words' ? [...exp.words] : [...exp.cards];
    if (cards.length < 2) return false;
    for (const c of [cards[1], cards[0], ...cards.slice(2)] as string[])
      await tap(
        root
          .locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(c)}$`) })
          .first(),
      );
    await tap(root.locator('.english-check, .english-sb-check').first());
  } else if (exp.kind === 'same-initial-sound') {
    const picture = await firstLeft(root.locator('.english-initial-sound-grid button'));
    if (!picture) return false;
    await tap(picture);
    await tap(root.locator('.english-check'));
  } else if (exp.kind === 'number-pictures') {
    for (const i of [...exp.order].reverse())
      await tap(root.locator(`.english-np-picture[data-picture-index="${i}"]`));
    await tap(root.locator('.english-np-check'));
  } else if (exp.kind === 'place-sticker') {
    await tap(root.locator(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`));
    await tap(root.locator('.english-ps-place').nth(exp.place === 0 ? 1 : 0));
    await tap(root.locator('.english-ps-check'));
  } else if (exp.kind === 'color-by-text') {
    await tap(root.locator('.english-cbt-swatch').nth(exp.color === 0 ? 1 : 0));
    await tap(root.locator(`.english-cbt-object[data-object-index="${exp.object}"]`));
    await tap(root.locator('.english-cbt-check'));
  } else if (exp.kind === 'word-search') {
    const w = exp.words[0];
    if (!w) return false;
    await tap(root.locator(`.english-ws-cell[data-cell="${w.from}"]`));
    const cells = root.locator('.english-ws-cell');
    await tap(cells.nth((w.to + 1) % (await cells.count())));
  } else {
    return false;
  }
  await page.waitForTimeout(250);
  return (
    !(await root
      .locator('.english-next')
      .isVisible()
      .catch(() => false)) || name === 'same-initial-sound'
  );
}

async function tryRight(page: Page, name: string): Promise<void> {
  const exp = await currentAnswer(page);
  if (!exp) throw new Error('no answer');
  const root = page.locator('#english-test-run');
  const press = pressIfItCan;
  if (
    [
      'true-false',
      'number-pictures',
      'place-sticker',
      'color-by-text',
      'case-pair',
      'fill-pattern',
    ].includes(exp.kind) ||
    (exp.kind === 'match-pairs' && name === 'sentence-match') ||
    (exp.kind === 'order-words' && name === 'spell')
  ) {
    await answerWorkbookRight(page, root, press);
  } else if (exp.kind === 'match-pairs') {
    for (const pair of exp.pairs) {
      const wordBtn = root
        .locator('.english-pair-word')
        .filter({ hasText: new RegExp(`^${escapeRe(pair.word)}$`) })
        .first();
      if (await wordBtn.isDisabled().catch(() => false)) continue;
      await press(
        root
          .locator('.english-pair-word:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(pair.word)}$`) })
          .first(),
      );
      await press(root.locator(`.english-pair-picture[aria-label="${pair.word}"]`));
    }
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'word-search') {
    for (const { from, to } of exp.words) {
      await press(root.locator(`.english-ws-cell[data-cell="${from}"]`));
      await press(root.locator(`.english-ws-cell[data-cell="${to}"]`));
    }
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'sentence-builder') {
    for (const c of exp.cards)
      await press(
        root
          .locator('.english-bank .english-tile:not([disabled])')
          .filter({ hasText: new RegExp(`^${escapeRe(c)}$`) })
          .first(),
      );
    await press(root.locator('.english-sb-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'value-check') {
    await press(root.locator('.english-vc-scene').nth(exp.index));
    await press(root.locator('.english-vc-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else if (exp.kind === 'same-initial-sound') {
    for (const w of exp.words) await press(root.getByRole('button', { name: w, exact: true }));
    await press(root.locator('.english-check'));
    await expect(root.locator('.english-next')).toBeVisible();
  } else {
    await answerRight(page, true);
  }
  await page.waitForTimeout(200);
}
