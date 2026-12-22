import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 1_800_000 });
const CHAIN = [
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
const SIZES = [
  [667, 375],
  [740, 360],
  [844, 390],
  [844, 340],
  [375, 667],
  [360, 740],
  [360, 640],
  [390, 664],
  [412, 839],
] as const;
const failures: string[] = [];
type Step = {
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
type State = {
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
let shotInfo: TestInfo | null = null;
const blur = (p: Page) => p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
async function press(t: Locator) {
  await t.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
  await t.click({ timeout: 5000 });
  await t.page().waitForTimeout(120);
}
async function measure(page: Page, region: string, label: string) {
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(w > h && (region === 'valley' || region === 'city') ? 3600 : 250);
    const m = await page.evaluate(
      ({ r, w, h, label }) => {
        const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
        const over = panel.scrollHeight - panel.clientHeight;
        const out: string[] = [];
        const els = [
          ...panel.querySelectorAll<HTMLElement>(
            '.hint-area,.feedback,[class*="hint-button"],.kit-pad,.kit-choices,.kit-multi,.kit-order,.kit-match,[class*="-next"],.kit-step-card',
          ),
        ].filter(
          (e) =>
            e.getBoundingClientRect().width > 0 &&
            (e.textContent?.trim() || e.className.includes('pad')),
        );
        for (const e of els) {
          const b = e.getBoundingClientRect();
          if (b.bottom > h + 1 || b.top < -1 || b.right > w + 1 || b.left < -1)
            out.push(
              `${e.className.split(' ')[0]}[${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`,
            );
        }
        // overlap hint/feedback/next/pad pairwise (only leaf-ish)
        const key = els.filter((e) => /hint-area|feedback|-next/.test(e.className));
        for (let i = 0; i < key.length; i++)
          for (let j = i + 1; j < key.length; j++) {
            const a = (key[i] as HTMLElement).getBoundingClientRect(),
              b = (key[j] as HTMLElement).getBoundingClientRect();
            if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
              out.push(
                `overlap:${(key[i] as HTMLElement).className.split(' ')[0]}~${(key[j] as HTMLElement).className.split(' ')[0]}`,
              );
          }
        for (const pot of panel.querySelectorAll<HTMLElement>('.garden-pot')) {
          const b = pot.getBoundingClientRect();
          const pb = panel.getBoundingClientRect();
          if (
            b.width > 0 &&
            (b.bottom > pb.bottom + 1 ||
              b.top < pb.top - 1 ||
              b.right > pb.right + 1 ||
              b.left < pb.left - 1)
          )
            out.push(
              `pot-cut[${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`,
            );
        }
        if ((r === 'garden' || r === 'numberfort') && w > h) {
          const zoom = document.querySelector('.level-zoom')?.getBoundingClientRect();
          for (const sel of [`.${r}-guide`, `.${r}-progress`]) {
            const e = document.querySelector(sel) as HTMLElement | null;
            if (!zoom || !e || e.hidden) continue;
            const b = e.getBoundingClientRect();
            if (
              b.width > 0 &&
              zoom.left < b.right &&
              b.left < zoom.right &&
              zoom.top < b.bottom &&
              b.top < zoom.bottom
            )
              out.push(`zoom-overlap:${sel}`);
          }
        }
        if (w > h && r === 'valley')
          for (const t of document.querySelectorAll<HTMLElement>('[data-target]')) {
            const b = t.getBoundingClientRect(),
              pb = panel.getBoundingClientRect(),
              cx = b.left + b.width / 2,
              cy = b.top + b.height / 2;
            if (b.width > 0 && cx > pb.left && cx < pb.right && cy > pb.top && cy < pb.bottom)
              out.push(`target-under-panel:${t.dataset.target}`);
          }
        if (w > h && r === 'city')
          for (const chip of document.querySelectorAll<HTMLElement>('.city-chip')) {
            const b = chip.getBoundingClientRect(),
              pb = panel.getBoundingClientRect();
            if (
              b.width > 0 &&
              b.left < pb.right &&
              pb.left < b.right &&
              b.top < pb.bottom &&
              pb.top < b.bottom
            )
              out.push(`badge-covered:${chip.textContent?.trim()}`);
          }
        for (const e of panel.querySelectorAll<HTMLElement>('[class*="story"],[class*="prompt"]')) {
          if (!e.textContent?.trim() || e.hidden || getComputedStyle(e).display === 'none')
            continue;
          const b = e.getBoundingClientRect();
          if (
            b.width === 0 ||
            (getComputedStyle(e).overflowY === 'hidden' &&
              getComputedStyle(e).textOverflow !== 'ellipsis' &&
              e.scrollHeight > e.clientHeight + 4)
          )
            out.push(
              `prompt-clipped:${e.className.split(' ')[0]}:${e.scrollHeight}/${e.clientHeight}/${getComputedStyle(e).overflowY}`,
            );
        }
        if (!label.includes('solved')) {
          const must = panel.querySelectorAll<HTMLElement>(
            '[class*="story"],[class*="prompt"],[class*="question"],svg,[class*="hint-button"]',
          );
          for (const e of must) {
            if (e.hidden || !e.textContent?.trim()) continue;
            const b = e.getBoundingClientRect();
            if (getComputedStyle(e).display === 'none' || b.width === 0 || b.height === 0)
              out.push(`hidden:${String(e.className).split(' ')[0]}`);
            else if (b.bottom > h + 1 || b.top < -1)
              out.push(`cut:${String(e.className).split(' ')[0]}`);
          }
        }
        let minText = 0;
        for (const t of panel.querySelectorAll('svg text')) {
          const svg = t.closest('svg') as SVGSVGElement;
          const vb = svg.viewBox?.baseVal;
          const scale = vb?.width ? svg.getBoundingClientRect().width / vb.width : 1;
          const fs =
            (t as SVGGraphicsElement).getBBox().height *
            (vb?.height ? svg.getBoundingClientRect().height / vb.height : scale);
          if (fs > 0 && (minText === 0 || fs < minText)) minText = fs;
        }
        const small = [...panel.querySelectorAll('button')]
          .filter(
            (b) =>
              !b.classList.contains('ws-cell') ||
              panel.querySelector('.workshop-place-row:not([hidden])'),
          )
          .filter((b) => {
            const r2 = b.getBoundingClientRect();
            return r2.width > 0 && (r2.width < 44 || r2.height < 44);
          })
          .map(
            (b) =>
              `${b.className}:${Math.round(b.getBoundingClientRect().width)}x${Math.round(b.getBoundingClientRect().height)}`,
          );
        return { over, out, small, minText };
      },
      { r: region, w, h, label },
    );
    if (m.minText) console.log(`mintext ${region} ${label} ${w}x${h} ${m.minText.toFixed(1)}`);
    if (m.over > 1 || m.out.length || m.small.length)
      failures.push(
        `${region} ${label} ${w}x${h} over=${m.over} ${m.out.join(' ')} small=${m.small.join(',')}`,
      );
  }
  await page.setViewportSize({ width: 412, height: 839 });
  await page.waitForTimeout(120);
}
const shotDone = new Set<string>();
async function shots(page: Page, region: string, tag = 'hint') {
  if (!shotInfo || !['valley', 'city', 'tower', 'workshop', 'field'].includes(region)) return;
  const key = `${region}-${tag}`;
  if (shotDone.has(key)) return;
  shotDone.add(key);
  const sizes =
    region === 'field'
      ? ([[360, 740]] as const)
      : ([
          [740, 360],
          [667, 375],
        ] as const);
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(w > h && (region === 'valley' || region === 'city') ? 3600 : 200);
    await page.screenshot({ path: shotInfo.outputPath(`${region}-${tag}-${w}x${h}.png`) });
  }
  await page.setViewportSize({ width: 412, height: 839 });
  await page.waitForTimeout(120);
}
async function hints(page: Page, region: string, label: string) {
  for (let rung = 1; rung <= 4; rung++) {
    const btn =
      region === 'field'
        ? page.locator('.field-tools button').nth(1)
        : page.locator(`.${region}-hint-button`);
    if (!(await btn.isVisible().catch(() => false))) await page.waitForTimeout(1500);
    if (!(await btn.isVisible().catch(() => false))) {
      failures.push(
        `${region} ${label} hint-button-hidden rung${rung} box=${JSON.stringify(await btn.boundingBox().catch(() => null))}`,
      );
      break;
    }
    if (!(await btn.isEnabled().catch(() => false))) break;
    await press(btn).catch(() => {});
    await measure(page, region, `${label}-rung${rung}`);
    if (rung === 1)
      await shots(page, region, label.includes('hintonly') ? 'hintonly' : 'wrong-hint1');
    if (rung === 4) await shots(page, region, 'allhints');
  }
}
async function enter(page: Page, region: string) {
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
const state = (page: Page, region: string) =>
  page.evaluate((r) => {
    const w = window as unknown as Record<string, { state?: () => unknown } | undefined>;
    return w[`__${r}`]?.state?.() ?? null;
  }, region) as Promise<State>;
async function typeNum(page: Page, v: number) {
  await blur(page);
  await page.keyboard.type(String(v));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
}
// generic step give (desktop keys / clicks) for card regions
async function giveStep(page: Page, region: string, e: Step, right: boolean) {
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
async function nextBtn(page: Page, region: string) {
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
    await measure(page, region, 'solved');
    await press(n);
  }
}
for (const region of CHAIN) {
  test(`every hint rung fits phone frames: ${region}`, async ({ page }, testInfo) => {
    shotInfo = testInfo;
    failures.length = 0;
    await enter(page, region);
    await shots(page, region, 'asking');
    for (let round = 0; round < 10; round++) {
      const s0 = await state(page, region);
      if (!s0 || s0.done) break;
      const label = `r${round}-${s0?.kind ?? s0?.format ?? s0?.type ?? s0?.station ?? ''}-${s0?.skillId ?? ''}`;
      if (region === 'field') {
        let s = s0;
        if (s.phase === 'planting') {
          await hints(page, region, `${label}-planting`);
          await blur(page);
          await page.keyboard.press('ArrowRight');
          for (let r = 0; r < s.rows; r++) {
            for (let k = 0; k < s.cols; k++) {
              await page.keyboard.press('Enter');
              if (k < s.cols - 1)
                await page.keyboard.press(r % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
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
          await measure(page, region, `${label}-wrong`);
          await hints(page, region, label);
          for (const id of s.correctOptions)
            await press(page.locator(`.field-answers [data-option="${id}"]`)).catch(() => {});
          await press(page.getByRole('button', { name: 'Kiểm tra' })).catch(() => {});
        } else {
          await typeNum(page, s.answer + 1);
          await measure(page, region, `${label}-wrong`);
          await hints(page, region, label);
          await typeNum(page, s.answer);
        }
        await nextBtn(page, region);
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
        if (data.kind !== 'family') await hints(page, region, `${label}-${data.kind}-hintonly`);
        await typeNum(page, (answers[0] as number) + 1);
        if (data.kind !== 'family') {
          await measure(page, region, `${label}-${data.kind}-wrong`);
          await hints(page, region, `${label}-${data.kind}`);
        }
        for (const v of answers) await typeNum(page, v);
        await nextBtn(page, region);
        continue;
      }
      if (region === 'city') {
        const s = s0;
        await hints(page, region, `${label}-hintonly`);
        if (s.kind === 'windows') {
          await typeNum(page, s.product + 1);
        } else {
          const wrong = s.houses.find((n: number) => n !== s.product);
          await press(page.locator(`.city-choices [data-value="${wrong}"]`));
        }
        await measure(page, region, `${label}-wrong`);
        await hints(page, region, label);
        if (s.kind === 'windows') await typeNum(page, s.product);
        else await press(page.locator(`.city-choices [data-value="${s.product}"]`));
        await nextBtn(page, region);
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
            await measure(page, region, `${label}-action-wrong`);
            await hints(page, region, `${label}-action`);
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
            await hints(page, region, `${label}-hintonly`);
            await giveStep(page, region, s.step, false);
            await measure(page, region, `${label}-wrong`);
            await hints(page, region, label);
            first = false;
          }
          await giveStep(page, region, s.step, true);
          s = await state(page, region);
        }
        await nextBtn(page, region);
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
            failures.push(
              `workshop card jumped ${Math.round(before?.y ?? 0)} -> ${Math.round(after?.y ?? 0)}`,
            );
        }
        s = await state(page, region);
        let first = true;
        while (!s.roundComplete && !s.done && (s.steps as Step[] | undefined)?.[s.stepIndex ?? 0]) {
          const step = (s.steps as Step[])[s.stepIndex ?? 0] as Step;
          const isLast = s.stepIndex === (s.steps as Step[]).length - 1;
          if (first || isLast) {
            await hints(page, region, `${label}-s${s.stepIndex}-hintonly`);
            await giveStep(page, region, step, false);
            await measure(page, region, `${label}-s${s.stepIndex}-wrong`);
            await hints(page, region, `${label}-s${s.stepIndex}`);
            first = false;
          }
          await giveStep(page, region, step, true);
          s = await state(page, region);
        }
        await nextBtn(page, region);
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
          await hints(page, region, `${label}-s${s.stepIndex ?? 0}-hintonly`);
          await giveStep(page, region, e, false);
          await measure(page, region, `${label}-s${s.stepIndex ?? 0}-wrong`);
          await hints(page, region, `${label}-s${s.stepIndex ?? 0}`);
          first = false;
        }
        await giveStep(page, region, e, true);
        const before = JSON.stringify(s);
        s = await state(page, region);
        if (JSON.stringify(s) === before) {
          failures.push(`${region} ${label} driver stuck`);
          break;
        }
        if (s.done) break;
        // round changed?
        const rNow = s.round ?? s.floor ?? s.chamber ?? s.index;
        const r0 = s0.round ?? s0.floor ?? s0.chamber ?? s0.index;
        if (rNow !== r0) break;
      }
      await nextBtn(page, region);
      const after = await state(page, region);
      if (after?.done) break;
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
