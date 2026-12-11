// Touch-target audit of the math screens a child opens from the world: the
// profile picker, the question dialog (asking and answered), the shop (every
// tab, the buy confirmation and the gift history), the sticker book (every
// topic and the progress tab) and settings (with its save-code export and
// reset confirmation). On a coarse pointer every tappable control must take
// taps over at least 44 x 44 px and nothing else may sit on its centre.
//
// The size measured is the effective hit area, not the painted box: several
// controls look smaller than 44 px on purpose and grow an invisible hit area
// around themselves (src/styles/touch-hit-areas.css), so the audit walks
// elementFromPoint out from the centre along both axes and bisects each edge.
// The walk stops 56 px from the centre, so a wide control reports a capped
// size; anything under the threshold is measured exactly. A control wrapped
// in a <label> is measured through its label, which is what a finger taps.
// Labels in failures are built from tag/id/class/data only, never from the
// text on screen.
import { type Page, test } from '@playwright/test';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { readTableQuestion } from './table-question-parser';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const MIN_TAP_PX = 44;

interface Failure {
  screen: string;
  control: string;
  /** Effective hit area through the centre, px, one decimal. */
  hit: string;
  /** Painted box, px, one decimal. */
  box: string;
  /** What elementFromPoint finds on the centre, when it is not the control. */
  coveredBy?: string;
}

/** Coins enough for the shop's buy confirmation, through a returning save. */
async function seedReturningSave(page: Page): Promise<void> {
  await page.addInitScript(
    (save) => {
      const key = 'aigame3d_multiplication_save';
      if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
    },
    JSON.stringify({
      version: 1,
      xp: 30,
      coins: 300,
      bridge: 0,
      questAccepted: false,
      questComplete: false,
      avatar: 'boy',
      table: 0,
      sound: false,
      music: false,
      combo: 0,
      questionStats: {},
      review: [],
      started: true,
    }),
  );
}

/** Finite animations inside the dialog finished (loops like a nudge keep going). */
async function settleDialogContent(page: Page): Promise<void> {
  await waitDialogSettled(page);
  await page.locator('#dialog').evaluate(async (dialog) => {
    const finite = dialog
      .getAnimations({ subtree: true })
      .filter((a) => Number.isFinite(a.effect?.getTiming().iterations ?? 1));
    await Promise.all(finite.map((a) => a.finished.catch(() => undefined)));
  });
}

/**
 * Measures every visible tappable control inside `root`: scrolls it to the
 * middle of its scroll area, checks the centre, then walks the hit test out
 * along both axes. Returns how many were checked and the ones that fall short.
 */
async function auditScreen(
  page: Page,
  screen: string,
  root: string,
): Promise<{ checked: number; failures: Failure[] }> {
  const result = await page.evaluate(
    ({ root, min }) => {
      const describe = (el: Element): string => {
        const data = ['action', 'item', 'tab', 'topic', 'sticker', 'value']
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
      if (!container) return { checked: 0, failures: [] as Omit<Failure, 'screen'>[] };
      const controls = [
        ...container.querySelectorAll<HTMLElement>(
          'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="switch"]',
        ),
      ].filter((el) => {
        const style = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return (
          style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0
        );
      });
      const failures: Omit<Failure, 'screen'>[] = [];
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
        // Distance from the centre to the hit area's edge in one direction:
        // step out until the tap lands elsewhere, then bisect the last step.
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
        if (width < min || height < min)
          failures.push({ control: describe(el), hit: `${width}x${height}`, box });
      }
      return { checked: controls.length, failures };
    },
    { root, min: MIN_TAP_PX },
  );
  expect(result.checked, `${screen}: controls found`).toBeGreaterThan(0);
  return {
    checked: result.checked,
    failures: result.failures.map((f) => ({ screen, ...f })),
  };
}

async function closeDialog(page: Page): Promise<void> {
  await settleDialogContent(page);
  await page.locator('#close-dialog').tap();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
}

/**
 * A state switch inside an already-open dialog (a tab, a confirmation): the
 * blurred 3D world behind it renders about a frame a second on a slow
 * machine, so a real tap's actionability wait can take longer than the audit
 * itself. The openers above are real taps; these only change what is measured.
 */
async function switchState(page: Page, selector: string): Promise<void> {
  await page.locator(selector).first().dispatchEvent('click');
  await settleDialogContent(page);
}

test('math screens: every control takes taps over at least 44 x 44 px', async ({ page }) => {
  await seedReturningSave(page);
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  test.skip(!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)), 'touch only');

  const failures: Failure[] = [];
  const checked: Record<string, number> = {};
  const audit = async (screen: string, root = '#dialog') => {
    const result = await auditScreen(page, screen, root);
    checked[screen] = result.checked;
    failures.push(...result.failures);
  };

  // Who is playing?
  await expect(page.locator('#profile-picker')).toBeVisible();
  await audit('profile picker', '#profile-picker');
  await pickProfile(page);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);

  // The question dialog, asking and answered.
  await page.locator('#learn').tap();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await settleDialogContent(page);
  await page.locator('#practice-all').tap();
  await expect(page.locator('.answers .answer').first()).toBeVisible();
  await settleDialogContent(page);
  await audit('question asking');
  const { answer } = await readTableQuestion(page.locator('#dialog-content'));
  await page.locator(`.answer[data-value="${answer}"]`).dispatchEvent('click');
  await expect(page.locator('#next-question')).toBeVisible();
  await settleDialogContent(page);
  await audit('question answered');
  await closeDialog(page);

  // The shop: the buy confirmation on the first shelf, then every tab and
  // the gift history behind the rewards tab.
  await page.locator('#open-shop').tap();
  await expect(page.locator('.shop-tabs')).toBeVisible();
  await settleDialogContent(page);
  await switchState(page, '.shop-card [data-action="ask"]');
  await expect(page.locator('.shop-confirm-actions')).toBeVisible();
  await audit('shop buy confirmation');
  await switchState(page, '.shop-confirm-actions [data-action="cancel"]');
  const shopTabs = await page
    .locator('.shop-tab')
    .evaluateAll((tabs) => tabs.map((t) => (t as HTMLElement).dataset.tab ?? ''));
  for (const tab of shopTabs) {
    await switchState(page, `#shop-tab-${tab}`);
    await expect(page.locator(`#shop-tab-${tab}`)).toHaveAttribute('aria-selected', 'true');
    await audit(`shop tab ${tab}`);
  }
  await switchState(page, '[data-action="gift-history"]');
  await expect(page.locator('.gift-history')).toBeVisible();
  await audit('shop gift history');
  await closeDialog(page);

  // The sticker book: every topic, then the progress tab.
  await page.locator('#sticker-book-button').tap();
  await expect(page.locator('.sticker-tabs')).toBeVisible();
  await settleDialogContent(page);
  const topics = await page
    .locator('.sticker-tabs [data-topic]')
    .evaluateAll((tabs) => tabs.map((t) => (t as HTMLElement).dataset.topic ?? ''));
  for (const topic of topics) {
    await switchState(page, `.sticker-tabs [data-topic="${topic}"]`);
    await expect(page.locator(`.sticker-tabs [data-topic="${topic}"]`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await audit(`sticker book ${topic}`);
  }
  await switchState(page, '.sticker-tabs [data-progress]');
  await audit('sticker book progress');
  await closeDialog(page);

  // Settings, its save-code export and its reset confirmation.
  await page.locator('#settings').tap();
  await expect(page.locator('#toggle-sound')).toBeVisible();
  await settleDialogContent(page);
  await audit('settings');
  await switchState(page, '#export-save-code');
  await expect(page.locator('#save-code-output')).toBeVisible();
  await audit('settings save-code export');
  await switchState(page, '#save-code-back');
  await expect(page.locator('#toggle-sound')).toBeVisible();
  await switchState(page, '#reset-progress');
  await expect(page.locator('#confirm-reset')).toBeVisible();
  await audit('settings reset confirmation');
  await closeDialog(page);

  // One line per distinct shortfall: the same tab row is measured on every
  // shelf, and a failure list that repeats it hides the other controls.
  const distinct = [
    ...new Map(failures.map((f) => [`${f.control}|${f.hit}|${f.coveredBy ?? ''}`, f])).values(),
  ];
  console.log(`touch targets checked: ${JSON.stringify(checked)}`);
  expect(distinct, 'controls under 44 x 44 px or covered at the centre').toEqual([]);
});
