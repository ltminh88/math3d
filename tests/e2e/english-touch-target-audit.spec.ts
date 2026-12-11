// Touch-target audit of the English screens, the same measurement as
// touch-target-audit.spec.ts (the math screens): the English home with its
// stage cards, the docked CEC island run (stage 1 and stage 10, every round
// asking and the first answered state of each kind), the docked LOOK run
// (stage 13), and every LOOK workbook kind through the test seam in a frame
// with the look panel's own docked classes (true-false, number-pictures,
// spell, sentence match, picture fill, word search, sentence builder),
// asking and answered. On a coarse pointer every tappable control must take
// taps over at least 44 x 44 px and nothing else may sit on its centre.
//
// Kinds covered by the stages above: letter-pick, listen-pick-picture,
// match-pairs, order-words, fill-pattern, trace-letter,
// same-initial-sound, listen-choose-sentence, read-and-answer, true-false,
// number-pictures, word-search, sentence-builder. The stage tests assert
// the kinds they must turn up, so a script change that drops one goes red
// instead of quietly shrinking the audit.
//
// The workbook kinds above mount through the test seam, so one more test
// walks the real path (seeded profile, map, workbook gate list, stage 2)
// and measures the first widget inside the real docked panel, HUD and all,
// so anything the real layout covers goes red too.
//
// Not audited here: the book-pack unlock dialog (pack-unlock-dialog, only a
// grown-up with the pack code opens it), the 3D diorama behind the panel (no controls of its
// own), the finish card of a run (the same level shell card the math levels
// show), the daily-practice English cards (the same widgets in the dialog
// the math audit measures), controls that take no taps by design
// (pointer-events: none, like a trace dot under the current one), and any
// kind still being built on another branch.
//
// The size measured is the effective hit area, not the painted box: the
// audit walks elementFromPoint out from the centre along both axes and
// bisects each edge, stopping 56 px from the centre, so a wide control
// reports a capped size and anything under the threshold is measured
// exactly. Labels in failures are built from tag/id/class/data only, never
// from the text on screen.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  islandAnswer,
  islandTotal,
  nextRound,
  replayStage,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { answerWorkbookRight } from './phone-landscape-tap-checks';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const MIN_TAP_PX = 44;

interface Failure {
  screen: string;
  control: string;
  hit: string;
  box: string;
  coveredBy?: string;
  /** What sits just inside the top and bottom edges, when the hit area is short. */
  edges?: string;
}

/**
 * Fewest controls a round of each kind may turn up, asking: a little under
 * the count the kind really has (run header, speaker or hint, the widget's
 * own controls, leave), so a widget that mounts broken goes red.
 */
const KIND_FLOOR: Record<string, number> = {
  'letter-pick': 5,
  'listen-pick-picture': 5,
  'match-pairs': 8,
  'order-words': 6,
  'fill-pattern': 4,
  'trace-letter': 3,
  'same-initial-sound': 8,
  'listen-choose-sentence': 4,
  'read-and-answer': 6,
  'true-false': 3,
  'number-pictures': 8,
  'word-search': 50,
  'sentence-builder': 6,
};

async function auditScreen(
  page: Page,
  screen: string,
  root: string,
  floor: number,
): Promise<{ checked: number; failures: Failure[] }> {
  const result = await page.evaluate(
    ({ root, min }) => {
      const describe = (el: Element): string => {
        const data = ['action', 'stage', 'kind', 'tf', 'cell', 'choiceIndex', 'pictureIndex']
          .map((key) => {
            const value = (el as HTMLElement).dataset?.[key];
            return value ? `[data-${key}="${value}"]` : '';
          })
          .join('');
        const cls = [...el.classList].map((c) => `.${c}`).join('');
        return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls}${data}`;
      };
      const round1 = (n: number) => Math.round(n * 10) / 10;
      const container = document.querySelector(root);
      const failures: Omit<Failure, 'screen'>[] = [];
      if (!container) return { checked: 0, failures };
      const controls = [
        ...container.querySelectorAll<HTMLElement>(
          'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="switch"]',
        ),
      ].filter((el) => {
        const style = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          style.pointerEvents !== 'none' &&
          r.width > 0 &&
          r.height > 0
        );
      });
      for (const el of controls) {
        const target = el.closest('label') ?? el;
        target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const r = target.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const hits = (x: number, y: number) => {
          const hit = document.elementFromPoint(x, y);
          return hit !== null && target.contains(hit);
        };
        const box = `${round1(r.width)}x${round1(r.height)}`;
        if (!hits(cx, cy)) {
          const hit = document.elementFromPoint(cx, cy);
          failures.push({
            control: describe(el),
            hit: '0x0',
            box,
            coveredBy: hit ? describe(hit) : 'outside the viewport',
          });
          continue;
        }
        const reach = (dx: number, dy: number): number => {
          const cap = 56;
          let inside = 0;
          let outside = cap;
          for (let d = 2; d <= cap; d += 2) {
            if (!hits(cx + dx * d, cy + dy * d)) {
              outside = d;
              break;
            }
            inside = d;
            if (d === cap) return cap;
          }
          for (let i = 0; i < 8; i++) {
            const mid = (inside + outside) / 2;
            if (hits(cx + dx * mid, cy + dy * mid)) inside = mid;
            else outside = mid;
          }
          return inside;
        };
        const width = round1(reach(-1, 0) + reach(1, 0));
        const height = round1(reach(0, -1) + reach(0, 1));
        if (width < min || height < min) {
          const at = (x: number, y: number) => {
            const hit = document.elementFromPoint(x, y);
            return hit ? describe(hit) : 'outside the viewport';
          };
          failures.push({
            control: describe(el),
            hit: `${width}x${height}`,
            box,
            edges: `top ${at(cx, r.top + 1)} | bottom ${at(cx, r.bottom - 1)} | left ${at(r.left + 1, cy)} | right ${at(r.right - 1, cy)}`,
          });
        }
      }
      for (const el of [container, ...container.querySelectorAll<HTMLElement>('*')])
        el.scrollTop = 0;
      return { checked: controls.length, failures };
    },
    { root, min: MIN_TAP_PX },
  );
  expect(result.checked, `${screen}: controls found`).toBeGreaterThanOrEqual(floor);
  return { checked: result.checked, failures: result.failures.map((f) => ({ screen, ...f })) };
}

/** Finite animations inside the root finished, so nothing is measured mid-glide. */
async function settle(page: Page, root: string): Promise<void> {
  await page.locator(root).evaluate(async (el) => {
    const finite = el
      .getAnimations({ subtree: true })
      .filter((a) => Number.isFinite(a.effect?.getTiming().iterations ?? 1));
    await Promise.all(finite.map((a) => a.finished.catch(() => undefined)));
  });
}

function report(checked: Record<string, number>, failures: Failure[]): void {
  const distinct = [
    ...new Map(failures.map((f) => [`${f.control}|${f.hit}|${f.coveredBy ?? ''}`, f])).values(),
  ];
  console.log(`english touch targets checked: ${JSON.stringify(checked)}`);
  expect(distinct, 'controls under 44 x 44 px or covered at the centre').toEqual([]);
}

async function touchOnly(page: Page): Promise<void> {
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');
}

/**
 * Plays one docked stage round by round: every round measured asking, the
 * first answered state of each kind measured too. Returns the kinds seen.
 */
async function auditStage(
  page: Page,
  panel: string,
  label: string,
  checked: Record<string, number>,
  failures: Failure[],
): Promise<Set<string>> {
  const total = await islandTotal(page);
  expect(total, `${label}: rounds`).toBeGreaterThan(1);
  const seen = new Set<string>();
  const answeredSeen = new Set<string>();
  for (let round = 1; round <= total; round += 1) {
    const kind = (await islandAnswer(page))?.kind ?? '';
    expect(kind, `${label} round ${round}: kind`).not.toBe('');
    seen.add(kind);
    await settle(page, panel);
    const asking = await auditScreen(page, `${label} ${kind} asking`, panel, KIND_FLOOR[kind] ?? 3);
    checked[`${label} r${round} ${kind}`] = asking.checked;
    failures.push(...asking.failures);
    await answerRight(page, true);
    if (!answeredSeen.has(kind)) {
      answeredSeen.add(kind);
      await settle(page, panel);
      const answered = await auditScreen(page, `${label} ${kind} answered`, panel, 3);
      checked[`${label} ${kind} answered`] = answered.checked;
      failures.push(...answered.failures);
    }
    if (round < total) await nextRound(page, true, round + 1);
  }
  return seen;
}

test('english home: every stage card and control takes taps over at least 44 x 44 px', async ({
  page,
}) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await touchOnly(page);
  // Every card open, so the audit measures cards a child can really tap.
  await page.evaluate(() => window.__game?.seedStageProgress('island', Array(49).fill(2)));
  await page.locator('#play-english').tap();
  await expect(page.locator('#english-home')).toBeVisible();
  const cards = await page.locator('.english-home-card').count();
  expect(cards, 'stage cards found').toBeGreaterThan(1);
  // Blocks start collapsed but the current one; open every one (each toggle
  // re-renders the home) so every card is measured, headers included.
  const headers = await page.locator('.english-home-block-header').count();
  expect(headers, 'stage blocks found').toBeGreaterThan(1);
  for (let i = 0; i < headers; i += 1) {
    const closed = page.locator('.english-home-block-header[aria-expanded="false"]').first();
    if ((await closed.count()) === 0) break;
    await closed.tap();
  }
  await expect(page.locator('.english-home-block-header[aria-expanded="false"]')).toHaveCount(0);
  await settle(page, '#english-home');
  const result = await auditScreen(page, 'english home', '#english-home', cards);
  report({ 'english home': result.checked }, result.failures);
});

test('CEC island stages 1 and 10: every round at least 44 x 44 px', async ({ page }) => {
  await startPlaying(page);
  await touchOnly(page);
  const checked: Record<string, number> = {};
  const failures: Failure[] = [];

  await replayStage(page, true, 'island', 1);
  const first = await auditStage(page, '.island-panel', 'cec stage 1', checked, failures);
  expect(first.has('match-pairs'), 'stage 1 plays match-pairs').toBe(true);
  await page.locator('.level-leave').tap();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);

  await replayStage(page, true, 'island', 10);
  const tenth = await auditStage(page, '.island-panel', 'cec stage 10', checked, failures);
  for (const kind of ['trace-letter', 'same-initial-sound', 'listen-choose-sentence'])
    expect(tenth.has(kind), `stage 10 plays ${kind}`).toBe(true);
  const cec = new Set([...first, ...tenth]);
  for (const kind of ['letter-pick', 'listen-pick-picture'])
    expect(cec.has(kind), `CEC stages 1 and 10 play ${kind}`).toBe(true);
  report(checked, failures);
});

test('LOOK stage 13: every round at least 44 x 44 px', async ({ page }) => {
  await startPlaying(page);
  await touchOnly(page);
  const checked: Record<string, number> = {};
  const failures: Failure[] = [];
  await replayStage(page, true, 'look', 13);
  const seen = await auditStage(page, '.look-panel', 'look stage 13', checked, failures);
  expect(seen.has('read-and-answer'), 'stage 13 plays read-and-answer').toBe(true);
  report(checked, failures);
});

const WORKBOOK = [
  { stage: 1, slots: [{ skillId: 'en-lwb-true-false', kind: 'true-false' }] },
  { stage: 6, slots: [{ skillId: 'en-lwb-picture-order', kind: 'number-pictures' }] },
  { stage: 9, slots: [{ skillId: 'en-lwb-spell', kind: 'order-words' }] },
  { stage: 12, slots: [{ skillId: 'en-lwb-sentence-match', kind: 'match-pairs' }] },
  {
    stage: 3,
    slots: [{ skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true }],
  },
  { stage: 13, slots: [{ skillId: 'en-lwb-word-search', kind: 'word-search' }] },
  { stage: 2, slots: [{ skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' }] },
] as const;

/** Answers the two larger workbook kinds right; the rest go through the shared helper. */
async function answerLargeKindRight(page: Page, kind: string): Promise<boolean> {
  const root = page.locator('#english-test-run');
  const expected = await islandAnswer(page);
  if (kind === 'word-search' && expected?.kind === 'word-search') {
    for (const { from, to } of expected.words) {
      await root.locator(`.english-ws-cell[data-cell="${from}"]`).tap();
      await root.locator(`.english-ws-cell[data-cell="${to}"]`).tap();
    }
  } else if (kind === 'sentence-builder' && expected?.kind === 'sentence-builder') {
    for (const card of expected.cards) {
      const escaped = card.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await root
        .locator('.english-bank .english-tile')
        .filter({ hasText: new RegExp(`^${escaped}$`) })
        .first()
        .tap();
    }
    await root.locator('.english-sb-check').tap();
  } else return false;
  await expect(root.locator('.english-next')).toBeVisible();
  return true;
}

test('LOOK workbook kinds: every widget at least 44 x 44 px', async ({ page }) => {
  await startPlaying(page);
  await touchOnly(page);
  // The look level's stylesheet loads with the level; leaving ends its run.
  await replayStage(page, true, 'look', 1);
  await page.locator('.level-leave').tap();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await page.evaluate(() => window.__game?.seedStageProgress('look-wb', Array(13).fill(1)));
  const root = page.locator('#english-test-run');
  const checked: Record<string, number> = {};
  const failures: Failure[] = [];
  expect(WORKBOOK.length, 'workbook kinds').toBeGreaterThan(1);
  for (const { stage, slots } of WORKBOOK) {
    await page.evaluate(([s, st]) => window.__game?.island.startWorkbookScript(s, 7, st), [
      slots,
      stage,
    ] as const);
    await root.evaluate((el: HTMLElement) => {
      el.className = 'look-panel english-panel--asking';
      el.style.cssText = 'z-index: 10000';
    });
    await expect(root.locator('.english-widget')).toBeVisible();
    const kind = slots[0].kind;
    await expect(
      root.locator('.english-widget'),
      `workbook stage ${stage} widget kind`,
    ).toHaveAttribute('data-kind', kind);
    const label = `workbook ${kind} stage ${stage}`;
    await settle(page, '#english-test-run');
    const asking = await auditScreen(
      page,
      `${label} asking`,
      '#english-test-run',
      KIND_FLOOR[kind] ?? 3,
    );
    checked[`${label} asking`] = asking.checked;
    failures.push(...asking.failures);
    if (!(await answerLargeKindRight(page, kind)))
      await answerWorkbookRight(page, root, (t) => t.tap());
    await settle(page, '#english-test-run');
    const answered = await auditScreen(page, `${label} answered`, '#english-test-run', 3);
    checked[`${label} answered`] = answered.checked;
    failures.push(...answered.failures);
  }
  report(checked, failures);
});

test('LOOK workbook by the real path: first widget in the real panel at least 44 x 44 px', async ({
  page,
}) => {
  // Same real entry as english-look-wb-playthrough.spec.ts: every workbook
  // stage forced ready (test builds only), LOOK seeded open, then the stage
  // is tapped in the map's workbook list - no test seam, no restyled frame.
  await page.addInitScript(() => {
    (globalThis as { __LOOK_WB_READY__?: unknown }).__LOOK_WB_READY__ = true;
  });
  await startPlaying(page);
  await touchOnly(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('look', Array(52).fill(2)));
  await page.locator('#open-map').tap();
  await page.locator('[data-region="look"]').tap();
  await page.locator('[data-map-level="look-wb"]').tap();
  const row = page.locator('#map-detail .map-replay-stage[data-replay-stage="2"]');
  await expect(row).toBeEnabled();
  await row.tap();
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator('.look-panel .english-widget')).toBeVisible();
  const kind = (await islandAnswer(page))?.kind ?? '';
  expect(kind, 'workbook stage 2 first round kind').not.toBe('');
  await expect(page.locator('.look-panel .english-widget')).toHaveAttribute('data-kind', kind);
  const checked: Record<string, number> = {};
  const failures: Failure[] = [];
  await settle(page, '.look-panel');
  const asking = await auditScreen(
    page,
    `workbook real panel ${kind} asking`,
    '.look-panel',
    KIND_FLOOR[kind] ?? 3,
  );
  checked[`workbook real panel ${kind} asking`] = asking.checked;
  failures.push(...asking.failures);
  await answerRight(page, true);
  await settle(page, '.look-panel');
  const answered = await auditScreen(
    page,
    `workbook real panel ${kind} answered`,
    '.look-panel',
    3,
  );
  checked[`workbook real panel ${kind} answered`] = answered.checked;
  failures.push(...answered.failures);
  report(checked, failures);
});
