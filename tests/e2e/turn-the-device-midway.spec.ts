// A child turns the device in the middle of a question. Nothing they have done may be lost
// (the number being typed, the chosen cell, the hint rung, the remark, the step they are on),
// the layout after the turn must be the layout of a page opened straight at that frame with the
// same question in the same state (within 2 px — that is how a size computed once and kept in
// `style` or in a cache shows up), the 3D labels and tap targets must stand where a fresh page
// puts them, and the first tap after the turn must count.
//
// Each place is driven through the same moments twice: once opened straight at the wide frame
// (the reference), once opened upright and turned wide and back at every moment. The same
// question is dealt both times (the level's own presenter, or Math.random pinned before the
// level is entered and before every act, so remarks and next questions match too).
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
// Layout is measured in CSS pixels; rendering at device scale only slows
// the software renderer without changing any box the test compares.
test.use({ deviceScaleFactor: 1, contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

interface Frame {
  width: number;
  height: number;
}
const PHONE_PAIRS: Array<[Frame, Frame]> = [
  [
    { width: 390, height: 664 },
    { width: 750, height: 342 },
  ],
];
const IPAD_PAIR: [Frame, Frame] = [
  { width: 834, height: 1194 },
  { width: 1194, height: 834 },
];

type Step =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index?: number; count?: number; label?: string }
  | { kind: 'verdict'; answer: boolean }
  | { kind: string; [key: string]: unknown };

interface Snapshot {
  boxes: Record<string, [number, number, number, number]>;
  state: string;
  scroll: number;
  /** How far the list can be scrolled in this frame. */
  reach: number;
}

/** Geometry and readable state of the open place, keyed by what each part is. */
function snapshotInPage(rootSelector: string): Snapshot {
  const root = document.querySelector(rootSelector) as HTMLElement | null;
  const boxes: Snapshot['boxes'] = {};
  const seen = new Map<string, number>();
  const scrollCandidates = root
    ? [root, ...root.querySelectorAll('#dialog-content, .english-run, .sticker-grid, .shop-items')]
    : [];
  const scroller = scrollCandidates
    .map((el) => el as HTMLElement)
    .sort((a, b) => b.scrollTop - a.scrollTop)
    .find((el) => el.scrollTop > 0 || el.scrollHeight > el.clientHeight + 1) as
    | HTMLElement
    | undefined;
  const scroll = scroller?.scrollTop ?? 0;
  const reach = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
  // The reward pop ("+2 xu") leaves on a timer, so whether a capture still
  // holds it is timing, not layout; it is not part of the compared state.
  const clean = (text: string) => text.replace(/\s*\+\d+ (xu|coins)/g, '');
  const add = (el: Element | null, name?: string, inside = false) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const text = clean((el.textContent ?? '').replace(/\s+/g, ' ').trim()).slice(0, 24);
    const base =
      name ?? `${el.tagName.toLowerCase()}.${el.className.toString().split(' ')[0]}:${text}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    boxes[`${base}#${n}`] = [
      Math.round(r.left * 10) / 10,
      // Content-relative: a list scrolled further is not a different layout.
      Math.round((r.top + (inside && scroller?.contains(el) ? scroll : 0)) * 10) / 10,
      Math.round(r.width * 10) / 10,
      Math.round(r.height * 10) / 10,
    ];
  };
  add(root, 'root');
  if (root)
    for (const el of root.querySelectorAll(
      'button, svg, [data-target], .kit-pad, .hint-area, .feedback, .english-choice, .sticker',
    ))
      add(el, undefined, true);
  for (const selector of [
    '.level-leave',
    '.level-zoom',
    '[class$="-guide"]',
    '[class$="-speech"]',
    '[class$="-progress"]',
    '.valley-target',
    '.field-label',
    '.city-labels > *',
    '.forest-labels > *',
    'canvas',
  ])
    for (const el of document.querySelectorAll(selector)) add(el, selector);
  const marks = [
    ...document.querySelectorAll(
      '[aria-pressed="true"], .selected, .active, [aria-selected="true"]',
    ),
  ]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    })
    .map(
      (el) =>
        `${el.className.toString().split(' ')[0]}:${clean((el.textContent ?? '').trim()).slice(0, 20)}`,
    )
    .join('|');
  const displays = [...document.querySelectorAll('.kit-pad__display')]
    .map((el) => (el.textContent ?? '').trim())
    .join('|');
  const text = root ? clean(root.innerText.replace(/\s+/g, ' ').trim()) : 'no root';
  const focused = document.activeElement
    ? `${document.activeElement.className.toString().split(' ')[0]}:${clean((document.activeElement.textContent ?? '').trim()).slice(0, 20)}`
    : '';
  return { boxes, state: `${text}\n[${marks}][${displays}][focus:${focused}]`, scroll, reach };
}

async function settle(page: Page, root: string): Promise<Snapshot> {
  // Two real frames first: the 3D framing follows the cards through
  // ResizeObservers, which are only delivered when a frame is produced —
  // on a software renderer a fixed wait can photograph the stale framing.
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    await Promise.race([
      (async () => {
        await frame();
        await frame();
      })(),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
  });
  await page.waitForTimeout(100);
  await page.evaluate(async (r) => {
    const el = document.querySelector(r);
    const animations = el ? el.getAnimations({ subtree: true }) : [];
    await Promise.race([
      Promise.all(animations.map((a) => a.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  }, root);
  let snap = await page.evaluate(snapshotInPage, root);
  // Two stable captures in a row: a panel that just grew reframes the 3D view
  // through a ResizeObserver, which on a software renderer can lag a capture
  // behind — one stable pair can still be the stale framing.
  let stable = 0;
  for (let i = 0; i < 16 && stable < 2; i++) {
    await page.waitForTimeout(120);
    const next = await page.evaluate(snapshotInPage, root);
    const drift = worstDelta(snap, next).delta;
    snap = next;
    // Exact stillness after two real frames is settled; near-stillness
    // needs a second confirming capture.
    stable = drift <= 0.5 ? 2 : drift <= 2 ? stable + 1 : 0;
  }
  return snap;
}

function worstDelta(a: Snapshot, b: Snapshot): { delta: number; worst: string[] } {
  const rows: Array<[number, string]> = [];
  for (const key of new Set([...Object.keys(a.boxes), ...Object.keys(b.boxes)])) {
    const x = a.boxes[key];
    const y = b.boxes[key];
    if (!x || !y) {
      rows.push([999, `${key} only in ${x ? 'first' : 'second'}`]);
      continue;
    }
    const delta = Math.max(...x.map((v, i) => Math.abs(v - (y[i] as number))));
    if (delta > 2) rows.push([delta, `${key} off by ${Math.round(delta)}px (${x} vs ${y})`]);
  }
  rows.sort((p, q) => q[0] - p[0]);
  return { delta: rows[0]?.[0] ?? 0, worst: rows.slice(0, 4).map((r) => r[1]) };
}

async function pinRandom(page: Page, seed: number): Promise<void> {
  await page.evaluate((s0) => {
    let s = s0;
    Math.random = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }, seed);
}

const clickIn = (page: Page, root: string, selector: string, nth = 0) =>
  page.evaluate(
    ([r, s, n]) => {
      const el = document.querySelectorAll(`${r} ${s}`)[n as number] as HTMLElement | undefined;
      el?.click();
      return !!el;
    },
    [root, selector, nth] as const,
  );

/** Answers one step-card step in the open panel/dialog, right or wrong. */
async function answerStep(page: Page, root: string, step: Step, right: boolean): Promise<void> {
  await page.evaluate(
    ([r, st, ok]) => {
      const step = st as {
        kind: string;
        answer?: number | boolean;
        index?: number;
        label?: string;
      };
      const rows = document.querySelectorAll(`${r} .kit-step`);
      const row = (rows[rows.length - 1] ?? document.querySelector(r)) as HTMLElement;
      const click = (el: Element | null | undefined) => (el as HTMLElement | null)?.click();
      if (step.kind === 'number') {
        for (let i = 0; i < 6; i++)
          click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === '⌫'));
        const value = (step.answer as number) + (ok ? 0 : 1);
        for (const digit of String(value))
          click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === digit));
        click(row.querySelector('.kit-pad__key--ok'));
      } else if (step.kind === 'choice') {
        // Level presenters name the right button by index, the practice dialog
        // by its label; either way the right button itself must be pressed.
        const buttons = [...row.querySelectorAll('.kit-choices button')];
        const right =
          step.label === undefined
            ? buttons[step.index as number]
            : buttons.find((b) => (b.textContent ?? '').trim() === step.label?.trim());
        click(ok ? right : buttons.find((b) => b !== right));
      } else if (step.kind === 'verdict') {
        click(row.querySelector(`[data-verdict="${ok ? step.answer : !step.answer}"]`));
      }
    },
    [root, step, right] as const,
  );
}

/** Panel text plus what is selected, so a tap that only marks a choice still counts. */
async function rootState(page: Page, root: string): Promise<string> {
  return page.evaluate((r) => {
    const el = document.querySelector(r) as HTMLElement | null;
    if (!el) return '';
    const marks = [
      ...el.querySelectorAll('[aria-pressed="true"], [aria-selected="true"], .selected, .active'),
    ]
      .map((m) => (m.textContent ?? '').trim())
      .join('|');
    return `${el.innerText}\n[${marks}]`;
  }, root);
}

/** Real touchscreen tap on the first candidate whose centre is on screen. */
async function tapVisible(page: Page, selector: string): Promise<boolean> {
  // Selector order is priority order; a union locator would return DOM order
  // (the canvas first), so try each selector in turn.
  for (const part of selector.split(',')) {
    if (await tapFirstVisible(page, part.trim())) return true;
  }
  return false;
}

async function tapFirstVisible(page: Page, selector: string): Promise<boolean> {
  const candidates = page.locator(selector);
  const count = await candidates.count();
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  for (let i = 0; i < count; i++) {
    const box = await candidates
      .nth(i)
      .boundingBox({ timeout: 2000 })
      .catch(() => null);
    if (!box) continue;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (x < 0 || y < 0 || x > viewport.width || y > viewport.height) continue;
    const hit = await candidates
      .nth(i)
      .evaluate(
        (el, point) => {
          const style = getComputedStyle(el);
          if (
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            Number(style.opacity) === 0
          )
            return false;
          const top = document.elementFromPoint(point.x, point.y);
          return top !== null && (top === el || el.contains(top));
        },
        { x, y },
      )
      .catch(() => false);
    if (!hit) continue;
    await page.touchscreen.tap(x, y);
    return true;
  }
  return false;
}

interface Place {
  name: string;
  root: string;
  lang?: string;
  /** Boots are done by the runner; this opens the place and deals the same question. */
  open(page: Page): Promise<void>;
  /** Chained moments: each act moves from the previous moment to this one. */
  moments: Array<{
    name: string;
    act(page: Page): Promise<void>;
    /** Left out on iPads, where the place shows whole and there is nothing to scroll. */
    phonesOnly?: boolean;
  }>;
  /** A real tap on an answer after the last turn; returns what changed. */
  tapAfterTurn(page: Page): Promise<string>;
}

const ALL_LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'cave',
  'market',
  'numberfort',
  'valley',
  'workshop',
];

async function boot(page: Page, frame: Frame, lang = 'vi'): Promise<void> {
  await page.setViewportSize(frame);
  await page.addInitScript((l) => {
    // Both drives must deal the same question: the reference drive records
    // answers and bumps the run-start counter, which would deal the turned
    // drive a different question from the same pinned random.
    localStorage.clear();
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
  }, lang);
  // Sound is not part of the layout being compared.
  await page.route('**/*.mp3', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => document.getElementById('play')?.click());
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ALL_LEVELS,
  );
}

/** The six levels that ask through a step card, dealt one fixed multi-step question. */
function stepCardLevel(level: string, skill: string, secondSkill = skill, secondTier = 2): Place {
  const root = `.${level}-panel`;
  let steps: Step[] = [];
  const present = async (page: Page, skillId = skill, tier = 2) => {
    steps = await page.evaluate(
      ([s, t]) => {
        const hook = (
          window as unknown as {
            __levelSweep?: { present(a: string, b: number, c: number): Step[] };
            __valley?: { state(): { phase: string | null; rightTargets: string[] } };
          }
        ).__levelSweep;
        const dealt = hook?.present(s as string, 1, t as never) ?? [];
        return dealt;
      },
      [skillId, tier] as const,
    );
    // Valley may open on the board: lift the right stone to reach the question.
    await page.evaluate(() => {
      const w = window as unknown as {
        __valley?: { state(): { phase: string | null; rightTargets: string[] } };
      };
      if (w.__valley?.state().phase === 'action') {
        const right = w.__valley.state().rightTargets[0];
        (document.querySelector(`[data-target="${right}"]`) as HTMLElement | null)?.click();
      }
    });
    await page.waitForTimeout(150);
  };
  return {
    name: level,
    root,
    async open(page) {
      await pinRandom(page, 4242);
      await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
      await expect(page.locator(root)).toBeVisible();
      await present(page);
    },
    moments: [
      {
        name: 'typing/selected',
        async act(page) {
          const first = steps[0] as Step;
          if (first.kind === 'number')
            await page.evaluate(
              ([r, digit]) => {
                const row = document.querySelector(`${r} .kit-step:last-child`) as HTMLElement;
                [...row.querySelectorAll('.kit-pad__key')]
                  .find((b) => b.textContent === digit)
                  ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
              },
              [root, String(first.answer)[0]] as const,
            );
          else
            await page.evaluate((r) => {
              (document.querySelector(`${r} .kit-choices button`) as HTMLElement | null)?.focus();
            }, root);
        },
      },
      {
        name: 'hint 2',
        async act(page) {
          await clickIn(page, root, `.${level}-hint-button`);
          await page.waitForTimeout(80);
          await clickIn(page, root, `.${level}-hint-button`);
        },
      },
      {
        name: 'just wrong',
        act: (page) => answerStep(page, root, steps[0] as Step, false),
      },
      {
        name: 'just right, next waiting',
        async act(page) {
          for (const step of steps) {
            await answerStep(page, root, step, true);
            await page.waitForTimeout(100);
          }
        },
      },
      {
        name: 'step 2',
        async act(page) {
          // A one-step question answered right is the previous moment again,
          // so deal the two-step skill and stop on its second step.
          await present(page, secondSkill, secondTier);
          expect(steps.length, `${level} step 2 needs a two-step question`).toBeGreaterThan(1);
          await answerStep(page, root, steps[0] as Step, true);
          await expect
            .poll(() =>
              page.evaluate(
                (r) =>
                  [...document.querySelectorAll(`${r} .kit-step`)].map((row) =>
                    row.classList.contains('kit-step--done'),
                  ),
                root,
              ),
            )
            // Later steps may not be in the page yet; the rows that are
            // must read first done, the rest still asking.
            .toEqual(expect.arrayContaining([true, false]));
        },
      },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, root);
      const tapped = await tapVisible(
        page,
        `${root} .kit-choices button, ${root} .kit-pad__key, [data-target], .valley-target, ${root} button.primary`,
      );
      if (!tapped) return 'no answer to tap';
      await page.waitForTimeout(250);
      const after = await rootState(page, root);
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

/** The four fact levels, entered with Math.random pinned so both drives deal the same round. */
function plainLevel(level: string): Place {
  const root = `.${level}-panel`;
  const act = (action: string) => page_act(action);
  function page_act(action: string) {
    return async (page: Page) => {
      await page.evaluate(
        ([l, a]) => {
          const w = window as unknown as Record<string, { state(): Record<string, unknown> }>;
          const panel = document.querySelector(`.${l}-panel`) as HTMLElement;
          const click = (el: Element | null | undefined) => (el as HTMLElement | null)?.click();
          const pad = (value: number) => {
            for (let i = 0; i < 6; i++)
              click(
                [...panel.querySelectorAll('.kit-pad button')].find(
                  (b) => b.textContent?.trim() === '⌫',
                ),
              );
            for (const digit of String(Math.abs(value)))
              click(
                [...panel.querySelectorAll('.kit-pad button')].find(
                  (b) => b.textContent?.trim() === digit,
                ),
              );
            click(panel.querySelector('.kit-pad__key--ok'));
          };
          const reasoning = document.querySelector('.reasoning-round') as HTMLElement | null;
          if (a === 'hint') {
            click(
              reasoning?.querySelector('.reasoning-round__hint') ??
                panel.querySelector(`.${l}-hint-button`) ??
                panel.querySelector('.field-tools .field-tool:last-child'),
            );
            return;
          }
          if (a === 'next') {
            click(
              reasoning?.querySelector('.reasoning-round__next') ??
                panel.querySelector(`.${l}-next`),
            );
            return;
          }
          const wrong = a === 'wrong';
          if (l === 'city') {
            const s = w.__city?.state() as { kind: string; product: number };
            if (s.kind === 'windows') pad(s.product + (wrong ? 1 : 0));
            else {
              const cards = [...panel.querySelectorAll('.city-choices [data-value]')];
              const right = cards.find((c) => c.getAttribute('data-value') === String(s.product));
              click(wrong ? cards.find((c) => c !== right) : right);
            }
          } else if (l === 'field') {
            const s = w.__field?.state() as {
              type: string;
              answer: number;
              correctOptions: string[];
            };
            if (s.type === 'equations') {
              const options = [...panel.querySelectorAll('.field-answers [data-option]')];
              const right = options.filter((o) =>
                s.correctOptions.includes(o.getAttribute('data-option') ?? ''),
              );
              const wrongOne = options.find(
                (o) => !s.correctOptions.includes(o.getAttribute('data-option') ?? ''),
              );
              // Clear any earlier picks first.
              for (const o of options)
                if (o.getAttribute('aria-pressed') === 'true' || o.classList.contains('selected'))
                  click(o);
              for (const o of wrong ? [right[0], wrongOne] : right) click(o);
              click(panel.querySelector('.field-equations > button.primary'));
            } else pad(s.answer + (wrong ? 1 : 0));
          } else if (l === 'tower') {
            const s = w.__tower?.state() as {
              step: string;
              expected: unknown;
              choices: number[];
            };
            if (s.step === 'number') pad(Number(s.expected) + (wrong ? 1 : 0));
            else if (s.step === 'verdict') {
              const rightIndex = s.expected === true ? 0 : 1;
              click(
                panel.querySelector(
                  `.tower-answers .answer[data-index="${wrong ? 1 - rightIndex : rightIndex}"]`,
                ),
              );
            } else {
              const rightIndex = s.choices.indexOf(Number(s.expected));
              click(
                panel.querySelector(
                  `.tower-answers .answer[data-index="${wrong ? (rightIndex + 1) % s.choices.length : rightIndex}"]`,
                ),
              );
            }
          } else {
            const p = Number(panel.dataset.dividend);
            const d = Number(panel.dataset.divisor);
            const b = p / d;
            const answers = panel.dataset.kind !== 'family' ? [b] : d === b ? [p, b] : [p, p, b, d];
            const blanks = [...panel.querySelectorAll('.forest-blank')];
            const index = Math.max(
              0,
              blanks.findIndex((blank) => blank.classList.contains('active')),
            );
            pad((answers[index] ?? b) + (wrong ? 1 : 0));
          }
        },
        [level, action] as const,
      );
      await page.waitForTimeout(120);
    };
  }
  return {
    name: level,
    root,
    async open(page) {
      await pinRandom(page, 4242);
      await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
      await expect(page.locator(root)).toBeVisible();
      await page.waitForTimeout(200);
    },
    moments: [
      {
        name: 'typing/selected',
        async act(page) {
          await page.evaluate((l) => {
            const panel = document.querySelector(`.${l}-panel`) as HTMLElement;
            const key = [...panel.querySelectorAll('.kit-pad button')].find(
              (b) => b.textContent?.trim() === '7',
            ) as HTMLElement | undefined;
            if (key) key.click();
            else {
              const first = panel.querySelector(
                '.field-answers [data-option], .city-choices [data-value], .tower-answers .answer',
              ) as HTMLElement | null;
              if (l === 'field') first?.click();
              else first?.focus();
            }
          }, level);
        },
      },
      {
        name: 'hint 2',
        async act(page) {
          await act('hint')(page);
          await act('hint')(page);
        },
      },
      { name: 'just wrong', act: act('wrong') },
      {
        name: 'just right, next waiting',
        async act(page) {
          for (let i = 0; i < 6; i++) {
            const done = await page.evaluate((l) => {
              const next = document.querySelector(`.${l}-next`) as HTMLElement | null;
              return !!next && !next.hidden && next.getBoundingClientRect().height > 0;
            }, level);
            if (done) break;
            await act('right')(page);
          }
        },
      },
      {
        name: 'step 2 / next round',
        async act(page) {
          await pinRandom(page, 777);
          await act('next')(page);
          await page.waitForTimeout(300);
        },
      },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, root);
      let tapped = false;
      if (level === 'field') {
        const point = await page.evaluate(() => {
          const hook = (
            window as unknown as {
              __field?: {
                state(): { phase: string };
                openRows(): string[];
                cellId(row: number, col: number): string;
                point(id: string): { x: number; y: number } | null;
              };
            }
          ).__field;
          if (hook?.state().phase !== 'planting') return null;
          const row = hook.openRows()[0];
          if (!row) return null;
          const r = Number(row.split(':')[1] ?? 0);
          return hook.point(hook.cellId(r, 0)) ?? hook.point(row);
        });
        if (point) {
          await page.touchscreen.tap(point.x, point.y);
          tapped = true;
        }
      }
      if (!tapped)
        tapped = await tapVisible(
          page,
          `${root} [data-option], ${root} .answer, ${root} .kit-pad__key, canvas`,
        );
      if (!tapped) return 'no answer to tap';
      await page.waitForTimeout(250);
      const after = await rootState(page, root);
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

function practicePlace(name: string, lang: string): Place {
  const root = '#dialog';
  let steps: Step[] = [];
  return {
    name,
    root,
    lang,
    async open(page) {
      steps = await page.evaluate(
        () => window.__game?.openPracticeItem('add-sub-column', 1, 1).steps ?? [],
      );
      await waitDialogSettled(page);
    },
    moments: [
      {
        name: 'typing/selected',
        async act(page) {
          const first = steps[0] as Step;
          if (first.kind === 'number') {
            await page.evaluate(
              ([digit]) => {
                const row = document.querySelector('#dialog .kit-step:last-child') as HTMLElement;
                [...row.querySelectorAll('.kit-pad__key')]
                  .find((b) => b.textContent === digit)
                  ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
              },
              [String(first.answer)[0]] as const,
            );
            await expect
              .poll(() =>
                page.evaluate(
                  () => document.querySelector('#dialog .kit-pad__display')?.textContent ?? '',
                ),
              )
              .not.toBe('');
          } else {
            // A choice step has nothing to type: the child has landed on a
            // button but not pressed it yet.
            await page.evaluate(() => {
              (
                document.querySelector(
                  '#dialog .kit-choices button, #dialog [data-verdict]',
                ) as HTMLElement | null
              )?.focus();
            });
            await expect
              .poll(() =>
                page.evaluate(
                  () =>
                    document.activeElement?.closest('#dialog .kit-choices, #dialog .kit-step') !==
                    null,
                ),
              )
              .toBe(true);
          }
        },
      },
      {
        name: 'hint 2',
        async act(page) {
          const hintText = () =>
            page.evaluate(() => {
              const area = document.querySelector('#dialog .daily-hint-area') as HTMLElement;
              return area.hidden ? '' : (area.textContent ?? '').trim();
            });
          await clickIn(page, root, '.daily-hint');
          await expect.poll(hintText).not.toBe('');
          const first = await hintText();
          await page.waitForTimeout(80);
          await clickIn(page, root, '.daily-hint');
          await expect.poll(hintText).not.toBe(first);
        },
      },
      {
        name: 'just wrong',
        async act(page) {
          await answerStep(page, root, steps[0] as Step, false);
          await expect
            .poll(() =>
              page.evaluate(() =>
                (document.querySelector('#dialog .feedback')?.textContent ?? '').trim(),
              ),
            )
            .not.toBe('');
        },
      },
      {
        name: 'just right, next waiting',
        async act(page) {
          for (const step of steps) {
            await answerStep(page, root, step, true);
            await page.waitForTimeout(100);
          }
          await expect
            .poll(() =>
              page.evaluate(() => {
                const next = document.querySelector('#dialog .daily-next') as HTMLElement;
                return !next.hidden && next.getBoundingClientRect().height > 0;
              }),
            )
            .toBe(true);
        },
      },
      {
        name: 'step 2',
        async act(page) {
          steps = await page.evaluate(
            () => window.__game?.openPracticeItem('add-sub-column', 1, 1).steps ?? [],
          );
          await waitDialogSettled(page);
          expect(steps.length, 'practice step 2 needs a two-step question').toBeGreaterThan(1);
          await answerStep(page, root, steps[0] as Step, true);
          await expect
            .poll(() =>
              page.evaluate(() =>
                [...document.querySelectorAll('#dialog .kit-step')].map((row) =>
                  row.classList.contains('kit-step--done'),
                ),
              ),
            )
            // Later steps may not be in the page yet; the rows that are
            // must read first done, the rest still asking.
            .toEqual(expect.arrayContaining([true, false]));
        },
      },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, '#dialog');
      const tapped = await tapVisible(page, '#dialog .kit-choices button, #dialog .kit-pad__key');
      if (!tapped) return 'no answer to tap';
      await page.waitForTimeout(250);
      const after = await rootState(page, '#dialog');
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

function islandPlace(): Place {
  const root = '.english-run';
  const answer = async (page: Page, right: boolean) => {
    await page.evaluate((ok) => {
      const expected = window.__game?.island.currentAnswer() as { index?: number } | null;
      const choices = document.querySelectorAll('.english-choice-grid .english-choice');
      const index = ok ? (expected?.index ?? 0) : expected?.index === 0 ? 1 : 0;
      (choices[index] as HTMLElement | undefined)?.click();
    }, right);
    await page.waitForTimeout(180);
  };
  return {
    name: 'english island run',
    root,
    async open(page) {
      await page.evaluate(() => window.__game?.island.start(9, 7));
      await expect(page.locator(root)).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => window.__game?.island.currentAnswer()))
        .not.toBeNull();
      await page.waitForTimeout(200);
    },
    moments: [
      {
        name: 'typing/selected',
        async act(page) {
          await page.evaluate(() => {
            (
              document.querySelector('.english-choice-grid .english-choice') as HTMLElement | null
            )?.focus();
          });
        },
      },
      {
        name: 'hint 2',
        async act(page) {
          const hint = () =>
            page.evaluate(() => {
              const btn = [...document.querySelectorAll('.english-run button')].find((b) =>
                (b.textContent ?? '').includes('Gợi ý'),
              ) as HTMLElement | undefined;
              btn?.click();
            });
          await hint();
          await page.waitForTimeout(100);
          await hint();
        },
      },
      { name: 'just wrong', act: (page) => answer(page, false) },
      { name: 'just right, next waiting', act: (page) => answer(page, true) },
      {
        name: 'step 2 / next round',
        async act(page) {
          await clickIn(page, root, '.english-next');
          await page.waitForTimeout(300);
        },
      },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, '.english-run');
      const tapped = await tapVisible(page, '.english-choice-grid .english-choice');
      if (!tapped) return 'no answer to tap';
      await page.waitForTimeout(300);
      const after = await rootState(page, '.english-run');
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

function shopPlace(): Place {
  const root = 'dialog[open]';
  const tab = (index: number) => async (page: Page) => {
    await page.evaluate((i) => {
      const tabs = document.querySelectorAll(
        'dialog[open] [role="tab"], dialog[open] .shop-tabs button',
      );
      (tabs[i] as HTMLElement | undefined)?.click();
    }, index);
    await page.waitForTimeout(180);
  };
  const scroll = (top: number) => async (page: Page) => {
    await page.evaluate((t) => {
      const dialog = document.querySelector('dialog[open]') as HTMLElement;
      const scroller = [dialog, ...dialog.querySelectorAll('*')].find(
        (el) => (el as HTMLElement).scrollHeight > (el as HTMLElement).clientHeight + 40,
      ) as HTMLElement | undefined;
      if (scroller) scroller.scrollTop = t;
    }, top);
    await page.waitForTimeout(120);
  };
  return {
    name: 'shop',
    root,
    async open(page) {
      await page.evaluate(() =>
        (document.querySelector('#open-shop') as HTMLElement | null)?.click(),
      );
      await expect(page.locator(root)).toBeVisible();
      await page.waitForTimeout(250);
    },
    moments: [
      { name: 'tab chosen', act: tab(1) },
      { name: 'list scrolled', act: scroll(240) },
      { name: 'another tab', act: tab(2) },
      { name: 'list scrolled again', act: scroll(160) },
      { name: 'first tab', act: tab(0) },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, 'dialog[open]');
      const tapped = await tapVisible(
        page,
        'dialog[open] .shop-tab[aria-selected="false"], dialog[open] [role="tab"], dialog[open] .shop-action',
      );
      if (!tapped) return 'no tab to tap';
      await page.waitForTimeout(250);
      const after = await rootState(page, 'dialog[open]');
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

function stickerPlace(): Place {
  const root = 'dialog[open]';
  return {
    name: 'sticker book',
    root,
    async open(page) {
      await page.evaluate(() => window.__game?.openStickerBook());
      await expect(page.locator(root)).toBeVisible();
      await page.waitForTimeout(250);
    },
    moments: [
      {
        name: 'sticker chosen',
        async act(page) {
          await clickIn(page, root, '.sticker', 2);
          await page.waitForTimeout(150);
        },
      },
      {
        name: 'list scrolled',
        phonesOnly: true,
        async act(page) {
          await page.evaluate(() => {
            const dialog = document.querySelector('dialog[open]') as HTMLElement;
            const scroller = [dialog, ...dialog.querySelectorAll('*')].find(
              (el) => (el as HTMLElement).scrollHeight > (el as HTMLElement).clientHeight + 40,
            ) as HTMLElement | undefined;
            if (scroller) scroller.scrollTop = 200;
          });
          await page.waitForTimeout(120);
        },
      },
      {
        name: 'next page',
        async act(page) {
          await clickIn(page, root, '#sticker-next');
          await page.waitForTimeout(180);
        },
      },
      {
        name: 'sticker chosen again',
        async act(page) {
          await clickIn(page, root, '.sticker', 1);
          await page.waitForTimeout(150);
        },
      },
      {
        name: 'next page again',
        async act(page) {
          await clickIn(page, root, '#sticker-next');
          await page.waitForTimeout(180);
        },
      },
    ],
    async tapAfterTurn(page) {
      const before = await rootState(page, 'dialog[open]');
      // The header fills the low frame; a child scrolls down to reach a sticker.
      await page.evaluate(() => {
        const dialog = document.querySelector('dialog[open]') as HTMLElement;
        const scroller = [dialog, ...dialog.querySelectorAll('*')]
          .map((el) => el as HTMLElement)
          .sort((a, b) => b.scrollHeight - b.clientHeight - (a.scrollHeight - a.clientHeight))[0];
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      });
      await page.waitForTimeout(100);
      const tapped = await tapVisible(
        page,
        'dialog[open] .sticker, dialog[open] #sticker-next, dialog[open] #sticker-prev',
      );
      if (!tapped) return 'no sticker to tap';
      await page.waitForTimeout(250);
      const after = await rootState(page, 'dialog[open]');
      return before === after ? 'tap changed nothing' : 'tap counted';
    },
  };
}

const PLACES: Place[] = [
  plainLevel('field'),
  plainLevel('forest'),
  plainLevel('city'),
  plainLevel('tower'),
  stepCardLevel('garden', 'pattern-add'),
  stepCardLevel('cave', 'expr-brackets'),
  stepCardLevel('market', 'money-change-back'),
  stepCardLevel('numberfort', 'num-neighbors-1000'),
  stepCardLevel('valley', 'geo-shape-count', 'geo-solid-parts', 3),
  stepCardLevel('workshop', 'meas-area-count'),
  practicePlace('practice dialog (maths)', 'vi'),
  practicePlace('practice dialog (maths in English)', 'en'),
  islandPlace(),
  shopPlace(),
  stickerPlace(),
];

async function drive(
  page: Page,
  place: Place,
  pair: [Frame, Frame],
  turned: boolean,
  reference: Snapshot[],
  faults: string[],
): Promise<Snapshot[]> {
  const [upright, wide] = pair;
  await boot(page, turned ? upright : wide, place.lang ?? 'vi');
  await place.open(page);
  const snaps: Snapshot[] = [];
  const moments = place.moments.filter((m) => pair !== IPAD_PAIR || !m.phonesOnly);
  for (const [i, moment] of moments.entries()) {
    await pinRandom(page, 9000 + i);
    // A moment that does nothing (a selector that matches no button, an answer
    // never pressed) would turn a green test into no test at all, and a moment
    // that lands on the previous moment's screen checks that screen twice.
    const beforeAct = turned ? null : await page.evaluate(snapshotInPage, place.root);
    await moment.act(page);
    if (!turned) {
      const snap = await settle(page, place.root);
      if (beforeAct && beforeAct.state === snap.state && beforeAct.scroll === snap.scroll)
        faults.push(`${place.name} ${moment.name}: the act changed nothing`);
      const previous = snaps[snaps.length - 1];
      if (previous && previous.state === snap.state && previous.scroll === snap.scroll)
        faults.push(`${place.name} ${moment.name}: same screen as the previous moment`);
      snaps.push(snap);
      continue;
    }
    const before = await settle(page, place.root);
    await page.setViewportSize(wide);
    const afterTurn = await settle(page, place.root);
    const ref = reference[i] as Snapshot;
    const geo = worstDelta(ref, afterTurn);
    if (geo.delta > 2) faults.push(`${moment.name} turned wide: ${geo.worst.join('; ')}`);
    if (ref.state !== afterTurn.state)
      faults.push(
        `${moment.name} turned wide: state differs from fresh page\n  fresh: ${ref.state.slice(0, 240)}\n  turned: ${afterTurn.state.slice(0, 240)}`,
      );
    await page.setViewportSize(upright);
    const back = await settle(page, place.root);
    const backGeo = worstDelta(before, back);
    if (backGeo.delta > 2) faults.push(`${moment.name} turned back: ${backGeo.worst.join('; ')}`);
    // Where the wide frame's list ends sooner the browser stops there, and stays there after.
    if (Math.abs(Math.min(before.scroll, afterTurn.reach) - back.scroll) > 2)
      faults.push(`${moment.name} turned back: scroll ${before.scroll} -> ${back.scroll}`);
    if (before.state !== back.state)
      faults.push(
        `${moment.name} turned back: state lost\n  before: ${before.state.slice(0, 240)}\n  after: ${back.state.slice(0, 240)}`,
      );
    snaps.push(before);
  }
  if (turned) {
    await page.setViewportSize(wide);
    await page.waitForTimeout(300);
    const tap = await place.tapAfterTurn(page);
    if (tap !== 'tap counted') faults.push(`first tap after turning: ${tap}`);
  }
  return snaps;
}

for (const place of PLACES) {
  for (const pair of PHONE_PAIRS)
    test(`${place.name}: turning ${pair[0].width}x${pair[0].height} to ${pair[1].width}x${pair[1].height} and back loses nothing`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'mobile-pixel', 'phone frames are set by the test');
      const faults: string[] = [];
      const reference = await drive(page, place, pair, false, [], faults);
      await drive(page, place, pair, true, reference, faults);
      expect(faults).toEqual([]);
    });
  test(`${place.name}: turning the iPad 834x1194 to 1194x834 and back loses nothing`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'tablet-portrait', 'iPad frame is set by the test');
    const faults: string[] = [];
    const reference = await drive(page, place, IPAD_PAIR, false, [], faults);
    await drive(page, place, IPAD_PAIR, true, reference, faults);
    expect(faults).toEqual([]);
  });
}
