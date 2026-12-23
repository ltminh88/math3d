import type { Locator, Page } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

export const CHAIN = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
];
export type DriveHooks = {
  measure: (page: Page, region: string, label: string) => Promise<void>;
  fail: (message: string) => void;
  shot?: (page: Page, region: string, tag: string) => Promise<void>;
};
export type Step = {
  kind: string;
  answer: number | boolean;
  index?: number;
  label?: string;
  ids?: string[];
  all?: string[];
  options?: string[];
  tiles?: string[];
  left?: string[];
  right?: string[];
  pairs?: number[];
};
export type State = {
  done?: boolean;
  kind?: string;
  format?: string;
  type?: string;
  station?: string;
  skillId?: string;
  phase?: string;
  rows: number;
  cols: number;
  answer: number;
  correctOptions: string[];
  product: number;
  houses: number[];
  targets: string[];
  rightTargets: string[];
  corners?: { id: string; fits: boolean }[];
  action?: string;
  step?: Step | string | null;
  steps?: Step[] | number;
  stepIndex?: number;
  roundComplete?: boolean;
  tiling?: boolean;
  expected?: Step | number | string;
  choices?: string[];
  round?: number;
  floor?: number;
  chamber?: number;
  index?: number;
};
const blur = (p: Page) => p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
async function press(t: Locator) {
  await t.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
  await t.click({ timeout: 5000 });
  await t.page().waitForTimeout(120);
}
export async function hints(page: Page, region: string, label: string, hooks: DriveHooks) {
  for (let rung = 1; rung <= 4; rung++) {
    const btn =
      region === 'field'
        ? page.locator('.field-tools button').nth(1)
        : page.locator(`.${region}-hint-button`);
    if (!(await btn.isVisible().catch(() => false))) await page.waitForTimeout(1500);
    // A spent hint button may be hidden by the sheet; that is the last rung.
    if (await btn.evaluate((b) => (b as HTMLButtonElement).disabled).catch(() => false)) break;
    if (!(await btn.isVisible().catch(() => false))) {
      hooks.fail(
        `${region} ${label} hint-button-hidden rung${rung} box=${JSON.stringify(await btn.boundingBox().catch(() => null))}`,
      );
      break;
    }
    if (!(await btn.isEnabled().catch(() => false))) break;
    await press(btn).catch(() => {});
    await hooks.measure(page, region, `${label}-rung${rung}`);
    if (rung === 1)
      await hooks.shot?.(page, region, label.includes('hintonly') ? 'hintonly' : 'wrong-hint1');
    if (rung === 4) await hooks.shot?.(page, region, 'allhints');
  }
}
export async function enter(page: Page, region: string) {
  await page.setViewportSize({ width: 412, height: 839 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const done = CHAIN.slice(0, CHAIN.indexOf(region));
  await page.evaluate(
    (d) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: d }),
    done,
  );
  await page.evaluate((r) => window.__game?.teleportToGate(r), region);
  await expect(page.locator('#interact')).toBeVisible();
  await page.locator('#interact').click();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await page.waitForTimeout(400);
}
export const state = (page: Page, region: string) =>
  page.evaluate((r) => {
    const w = window as unknown as Record<string, { state?: () => unknown } | undefined>;
    const hook = w[`__${r}`]?.state?.();
    if (hook) return hook;
    // Forest has no test hook; its panel dataset carries the round.
    const panel = document.querySelector(`.${r}-panel`) as HTMLElement | null;
    if (!panel || panel.hidden || !panel.getBoundingClientRect().height) return { done: true };
    return { ...panel.dataset };
  }, region) as Promise<State>;
export async function typeNum(page: Page, v: number) {
  await blur(page);
  await page.keyboard.type(String(v));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
}
// generic step give (desktop keys / clicks) for card regions
export async function giveStep(page: Page, region: string, e: Step, right: boolean) {
  const card = page.locator(`.${region}-card, .${region}-panel`).first();
  if (!e) return;
  if (e.kind === 'number') return typeNum(page, right ? Number(e.answer) : Number(e.answer) + 1);
  if (e.kind === 'verdict') {
    await blur(page);
    await page.keyboard.press((right ? e.answer : !e.answer) ? '1' : '2');
    await page.waitForTimeout(150);
    return;
  }
  if (e.kind === 'choice') {
    const choiceBtns = card.locator('.kit-choices button, .tower-choices button');
    if (typeof e.index === 'number' && (await choiceBtns.count()) > e.index) {
      const idx = right ? e.index : e.index === 0 ? 1 : 0;
      await press(choiceBtns.nth(idx)).catch(async () => {
        await blur(page);
        await page.keyboard.press(String(idx + 1));
      });
    } else if (typeof e.index === 'number' && e.index >= 0) {
      await blur(page);
      await page.keyboard.press(String((right ? e.index : e.index === 0 ? 1 : 0) + 1));
    } else {
      const btns = card.locator('.kit-choices button');
      const n = await btns.count();
      for (let i = 0; i < n; i++) {
        const t = (await btns.nth(i).textContent())?.trim();
        if ((t === e.label) === right) {
          await press(btns.nth(i));
          break;
        }
      }
    }
    await page.waitForTimeout(150);
    return;
  }
  if (e.kind === 'multi') {
    const ids = e.ids ?? e.options ?? [];
    const all = e.all ?? ids;
    const picks = right ? ids : ids.length < all.length ? all : all.slice(0, 1);
    for (const id of picks) {
      const b = card.locator(`[data-choice="${id}"]`);
      if (await b.count()) await press(b);
      else {
        await blur(page);
        await page.keyboard.press(String(Number(String(id).slice(1)) + 1));
      }
    }
    const done = card.locator('.kit-multi__done');
    if (await done.count()) await press(done);
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    return;
  }
  if (e.kind === 'order') {
    const tiles = e.tiles ?? [];
    const order = right
      ? (e.answer as unknown as number[])
      : [...(e.answer as unknown as number[])].reverse();
    for (const i of order) {
      const label = tiles[i];
      if (label)
        await press(
          card.locator('.kit-order__bank').getByRole('button', { name: label, exact: true }),
        );
    }
    await press(card.locator('.kit-order__done'));
    return;
  }
  if (e.kind === 'match') {
    const n = (e.left ?? []).length;
    for (let i = 0; i < n; i++) {
      const rightLabel = (e.right ?? [])[
        right ? ((e.pairs ?? [])[i] ?? 0) : (((e.pairs ?? [])[i] ?? 0) + 1) % n
      ];
      await press(
        card
          .locator('.kit-match__column')
          .first()
          .getByRole('button', { name: (e.left ?? [])[i], exact: true }),
      );
      await press(
        card
          .locator('.kit-match__column')
          .nth(1)
          .getByRole('button', { name: rightLabel, exact: true }),
      );
    }
    return;
  }
  throw new Error(`unhandled step ${region} ${e.kind}`);
}
export async function nextBtn(page: Page, region: string, hooks: DriveHooks) {
  let n = page.locator(`.${region}-next`);
  if (!(await n.isVisible().catch(() => false)))
    n = page
      .locator(`.${region}-panel button`)
      .filter({
        hasText:
          /Tiếp tục|Luống tiếp theo|Đơn tiếp theo|Tầng tiếp theo|Phòng tiếp theo|Vòng tiếp theo/,
      })
      .first();
  if (await n.isVisible().catch(() => false)) {
    await hooks.measure(page, region, 'solved');
    await press(n);
  }
}
export async function driveRegion(page: Page, region: string, hooks: DriveHooks) {
  await enter(page, region);
  await hooks.shot?.(page, region, 'asking');
  for (let round = 0; round < 10; round++) {
    const s0 = await state(page, region);
    if (!s0 || s0.done) break;
    const label = `r${round}-${s0?.kind ?? s0?.format ?? s0?.type ?? s0?.station ?? ''}-${s0?.skillId ?? ''}`;
    if (region === 'field') {
      let s = s0;
      if (s.phase === 'planting') {
        await hints(page, region, `${label}-planting`, hooks);
        await blur(page);
        await page.keyboard.press('ArrowRight');
        for (let r = 0; r < s.rows; r++) {
          for (let k = 0; k < s.cols; k++) {
            await page.keyboard.press('Enter');
            if (k < s.cols - 1) await page.keyboard.press(r % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
          }
          if (r < s.rows - 1) await page.keyboard.press('ArrowDown');
        }
        await page
          .waitForFunction(() => window.__field?.state().phase === 'answer')
          .catch(() => {});
        s = await state(page, region);
      }
      if (s.type === 'equations') {
        const ids = await page.evaluate(() =>
          [...document.querySelectorAll('.field-answers [data-option]')].map(
            (e) => (e as HTMLElement).dataset.option,
          ),
        );
        const wrong = ids.find((x) => x && !s.correctOptions.includes(x));
        if (wrong) await press(page.locator(`.field-answers [data-option="${wrong}"]`));
        await press(page.getByRole('button', { name: 'Kiểm tra' })).catch(() => {});
        await hooks.measure(page, region, `${label}-wrong`);
        await hints(page, region, label, hooks);
        for (const id of s.correctOptions)
          await press(page.locator(`.field-answers [data-option="${id}"]`)).catch(() => {});
        await press(page.getByRole('button', { name: 'Kiểm tra' })).catch(() => {});
      } else {
        await typeNum(page, s.answer + 1);
        await hooks.measure(page, region, `${label}-wrong`);
        await hints(page, region, label, hooks);
        await typeNum(page, s.answer);
      }
      await nextBtn(page, region, hooks);
      continue;
    }
    if (region === 'forest') {
      const data = await page
        .locator('.forest-panel')
        .evaluate((el) => ({ ...(el as HTMLElement).dataset }));
      const deal = page.locator('.forest-deal');
      while (
        (await deal.isVisible().catch(() => false)) &&
        (await deal.isEnabled().catch(() => false))
      )
        await press(deal);
      const check = page.locator('.forest-check');
      if (await check.isVisible().catch(() => false)) await press(check);
      const p = Number(data.dividend),
        a = Number(data.divisor),
        b = p / a;
      const answers = data.kind !== 'family' ? [b] : a === b ? [p, b] : [p, p, b, a];
      await hints(page, region, `${label}-${data.kind}-hintonly`, hooks);
      await typeNum(page, (answers[0] as number) + 1);
      await hooks.measure(page, region, `${label}-${data.kind}-wrong`);
      await hints(page, region, `${label}-${data.kind}`, hooks);
      for (const [i, v] of answers.entries()) {
        await typeNum(page, v);
        await hooks.measure(page, region, `${label}-${data.kind}-answered${i}`);
      }
      await nextBtn(page, region, hooks);
      continue;
    }
    if (region === 'city') {
      const s = s0;
      await hints(page, region, `${label}-hintonly`, hooks);
      if (s.kind === 'windows') {
        await typeNum(page, s.product + 1);
      } else {
        const wrong = s.houses.find((n: number) => n !== s.product);
        await press(page.locator(`.city-choices [data-value="${wrong}"]`));
      }
      await hooks.measure(page, region, `${label}-wrong`);
      await hints(page, region, label, hooks);
      if (s.kind === 'windows') await typeNum(page, s.product);
      else await press(page.locator(`.city-choices [data-value="${s.product}"]`));
      await nextBtn(page, region, hooks);
      continue;
    }
    if (region === 'valley') {
      let s = s0;
      if (s.phase === 'action') {
        const wrong = s.targets.find((t: string) => !s.rightTargets.includes(t));
        if (wrong) {
          await blur(page);
          for (let i = 0; i < 14; i++) {
            await page.keyboard.press('ArrowRight');
            const f = await page.evaluate(
              () => (document.activeElement as HTMLElement | null)?.dataset.target,
            );
            if (f === wrong) break;
          }
          await page.keyboard.press('Enter');
          await page.waitForTimeout(200);
          await hooks.measure(page, region, `${label}-action-wrong`);
          await hints(page, region, `${label}-action`, hooks);
        }
        s = await state(page, region);
        if (s.phase === 'action') {
          const corner = s.corners?.find((c) => !c.fits) ?? s.corners?.[0];
          const target = s.action === 'set-square' && corner ? corner.id : s.rightTargets[0];
          await blur(page);
          for (let i = 0; i < 14; i++) {
            await page.keyboard.press('ArrowRight');
            const f = await page.evaluate(
              () => (document.activeElement as HTMLElement | null)?.dataset.target,
            );
            if (f === target) break;
          }
          await page.keyboard.press('Enter');
          await page.waitForTimeout(250);
          s = await state(page, region);
        }
      }
      let first = true;
      while (s.phase === 'steps' && s.step && typeof s.step !== 'string') {
        if (first) {
          await hints(page, region, `${label}-hintonly`, hooks);
          await giveStep(page, region, s.step, false);
          await hooks.measure(page, region, `${label}-wrong`);
          await hints(page, region, label, hooks);
          first = false;
        }
        await giveStep(page, region, s.step, true);
        s = await state(page, region);
      }
      await nextBtn(page, region, hooks);
      continue;
    }
    if (region === 'workshop') {
      let s = s0;
      if (s.station === 'fence') {
        const side = page.locator('.ws-side[role="button"]').first();
        if (await side.count()) await press(side);
        for (
          let i = 0;
          i < 4 &&
          !(await page
            .locator('.workshop-walk-next')
            .isDisabled()
            .catch(() => true));
          i++
        )
          await press(page.locator('.workshop-walk-next'));
      }
      if (s.tiling) {
        await press(page.locator('.ws-cell').last());
        await press(page.locator('.ws-cell').first());
        const before = await page.locator('.workshop-card-host').boundingBox();
        await press(page.locator('.workshop-place-row'));
        const after = await page.locator('.workshop-card-host').boundingBox();
        if (Math.abs((after?.y ?? 0) - (before?.y ?? 0)) > 1)
          hooks.fail(
            `workshop card jumped ${Math.round(before?.y ?? 0)} -> ${Math.round(after?.y ?? 0)}`,
          );
      }
      s = await state(page, region);
      let first = true;
      while (!s.roundComplete && !s.done && (s.steps as Step[] | undefined)?.[s.stepIndex ?? 0]) {
        const step = (s.steps as Step[])[s.stepIndex ?? 0] as Step;
        const isLast = s.stepIndex === (s.steps as Step[]).length - 1;
        if (first || isLast) {
          await hints(page, region, `${label}-s${s.stepIndex}-hintonly`, hooks);
          await giveStep(page, region, step, false);
          await hooks.measure(page, region, `${label}-s${s.stepIndex}-wrong`);
          await hints(page, region, `${label}-s${s.stepIndex}`, hooks);
          first = false;
        }
        await giveStep(page, region, step, true);
        s = await state(page, region);
      }
      await nextBtn(page, region, hooks);
      continue;
    }
    // tower garden cave market numberfort: step loops
    let s = s0;
    let first = true;
    let guard = 0;
    const expectedOf = (x: State): Step | null =>
      region === 'tower'
        ? typeof x.step === 'string'
          ? {
              kind: x.step,
              answer: x.expected as number,
              index:
                x.step === 'choice'
                  ? (x.choices ?? []).map(String).indexOf(String(x.expected))
                  : undefined,
            }
          : null
        : region === 'garden'
          ? typeof x.step === 'string'
            ? {
                kind: x.step,
                answer: x.expected as number,
                label: String(x.expected),
                index:
                  x.step === 'choice'
                    ? (x.choices ?? []).map(String).indexOf(String(x.expected))
                    : undefined,
              }
            : null
          : ((x.expected as Step) ?? null);
    while (guard++ < 14) {
      const e = expectedOf(s);
      if (!e) break;
      const totalSteps = typeof s.steps === 'number' ? s.steps : null;
      const isLast = totalSteps !== null && s.stepIndex === totalSteps - 1;
      if (first || isLast) {
        await hints(page, region, `${label}-s${s.stepIndex ?? 0}-hintonly`, hooks);
        await giveStep(page, region, e, false);
        await hooks.measure(page, region, `${label}-s${s.stepIndex ?? 0}-wrong`);
        await hints(page, region, `${label}-s${s.stepIndex ?? 0}`, hooks);
        first = false;
      }
      await giveStep(page, region, e, true);
      const before = JSON.stringify(s);
      s = await state(page, region);
      // A fact family asks the same numbers twice in a row, so an unchanged
      // state there is progress, not a stuck driver; the guard bounds it.
      if (JSON.stringify(s) === before && s.format !== 'family') {
        hooks.fail(`${region} ${label} driver stuck`);
        break;
      }
      if (s.done) break;
      // round changed?
      const rNow = s.round ?? s.floor ?? s.chamber ?? s.index;
      const r0 = s0.round ?? s0.floor ?? s0.chamber ?? s0.index;
      if (rNow !== r0) break;
    }
    await nextBtn(page, region, hooks);
    const after = await state(page, region);
    if (after?.done) break;
  }
}

export type PanelMeasure = {
  scroll: number;
  overlaps: number;
  zoomOverlap: boolean;
  sample: string;
  pic: number;
  minPic: number;
  minOut: number;
  small: number;
};

/** Parts a child reads or taps lying on each other, panel scroll, zoom cover. */
export const measurePanel = (page: Page, region: string): Promise<PanelMeasure> =>
  page.evaluate((r) => {
    const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
    const visible = (el: Element) => {
      const b = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      return b.width > 0 && b.height > 0 && st.display !== 'none' && st.visibility !== 'hidden'
        ? b
        : null;
    };
    const drawn = (el: Element) => {
      if (!visible(el)) return null;
      const bare = getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)';
      if (el.matches('svg') || (el.matches('button') && !bare)) return el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      const b = range.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? b : null;
    };
    const parts = [
      ...panel.querySelectorAll(
        '.kit-step-card__story, .kit-step, .hint-area, .feedback, button[class*="-next"],' +
          ' button[class*="hint-button"], .workshop-board > *, [class*="-scene"] > svg,' +
          ' .garden-pots, .workshop-walk',
      ),
      ...[...panel.children].filter((el) =>
        /-(station|stage|kind|format|prompt)\b/.test(el.className),
      ),
    ];
    const boxes = parts.flatMap((el) => {
      const b = drawn(el);
      return b ? [{ el, b }] : [];
    });
    let overlaps = 0;
    const samples: string[] = [];
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const w = Math.min(a.b.right, b.b.right) - Math.max(a.b.left, b.b.left);
        const h = Math.min(a.b.bottom, b.b.bottom) - Math.max(a.b.top, b.b.top);
        if (w > 2 && h > 3) {
          overlaps += 1;
          if (samples.length < 3)
            samples.push(
              `${(a.el.getAttribute('class') ?? '').slice(0, 24)}x${(b.el.getAttribute('class') ?? '').slice(0, 24)} ${Math.round(w)}x${Math.round(h)}`,
            );
        }
      }
    });
    const pb = panel.getBoundingClientRect();
    const zoom = document.querySelector('.level-zoom');
    const zb = zoom ? visible(zoom) : null;
    const zoomOverlap =
      !!zb && zb.left < pb.right && zb.right > pb.left && zb.top < pb.bottom && zb.bottom > pb.top;
    let pic = 0;
    let minPic = 0;
    for (const svg of panel.querySelectorAll('svg')) {
      const b = visible(svg);
      if (!b || b.height < 30 || b.width < 60) continue;
      pic = Math.max(pic, b.height);
      for (const t of svg.querySelectorAll('text')) {
        const m = (t as SVGTextElement).getScreenCTM();
        if (!m || !(t.textContent ?? '').trim()) continue;
        const size = Number.parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
        if (size > 0 && (minPic === 0 || size < minPic)) minPic = size;
      }
    }
    let minOut = 0;
    for (const el of panel.querySelectorAll('*')) {
      const own = [...el.childNodes].some(
        (n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0,
      );
      if (!own || el.closest('svg') || el.tagName === 'KBD' || !visible(el)) continue;
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (size > 0 && (minOut === 0 || size < minOut)) minOut = size;
    }
    const small = [...panel.querySelectorAll('button')].filter((btn) => {
      const b = visible(btn);
      return !!b && (b.width < 43.5 || b.height < 43.5);
    }).length;
    return {
      scroll: Math.max(0, panel.scrollHeight - panel.clientHeight),
      overlaps,
      zoomOverlap,
      sample: samples.join(' '),
      pic: Math.round(pic),
      minPic: Math.round(minPic * 10) / 10,
      minOut,
      small,
    };
  }, region);
