import { mkdirSync, writeFileSync } from 'node:fs';
import { type Page, test } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';
import { CHAIN, driveRegion } from './level-hint-rungs-drive';

test.use({ locale: 'vi-VN', hasTouch: true });
test.describe.configure({ timeout: 1_800_000 });
const SIZES = [
  [360, 640],
  [360, 740],
  [375, 667],
  [390, 664],
  [412, 839],
  [430, 932],
  [412, 915],
] as const;
const rows: Record<string, unknown>[] = [];
const failures: string[] = [];
const tag = process.env.UPRIGHT_TAG ?? 'run';

const SKIP: Record<string, string[]> = {
  numberfort: ['add-sub-column'],
  garden: ['add-sub-column'],
  workshop: ['meas-area-count', 'meas-area-equal'],
  market: ['money-pick-notes'],
};
async function measure(page: Page, region: string, label: string) {
  if ((SKIP[region] ?? []).some((k) => label.includes(k))) return;
  const sizes = process.env.UPRIGHT_SIZE
    ? SIZES.filter(([w, h]) => `${w}x${h}` === process.env.UPRIGHT_SIZE)
    : SIZES;
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(region === 'valley' || region === 'city' ? 900 : 220);
    const m = await page.evaluate(
      ({ r, w, h }) => {
        const panel = document.querySelector(`.${r}-panel`) as HTMLElement;
        const pb = panel.getBoundingClientRect();
        const pics = [
          ...panel.querySelectorAll<HTMLElement>(
            'svg, .dialog-scene, [class*="-scene"], [class*="-board"], .garden-pots, .cave-board',
          ),
        ].filter((e) => e.getBoundingClientRect().height > 0);
        // outermost picture only: drop descendants of another picture
        const outer = pics.filter((e) => !pics.some((o) => o !== e && o.contains(e)));
        const picH = Math.max(0, ...outer.map((e) => e.getBoundingClientRect().height));
        let minPic = 0;
        for (const t of panel.querySelectorAll('svg text')) {
          const svg = t.closest('svg') as SVGSVGElement;
          const vb = svg.viewBox?.baseVal;
          if (!vb?.height || !svg.getBoundingClientRect().height) continue;
          const fs =
            (t as SVGGraphicsElement).getBBox().height *
            (svg.getBoundingClientRect().height / vb.height);
          if (fs > 0 && (minPic === 0 || fs < minPic)) minPic = fs;
        }
        let minOut = 0;
        const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent?.trim()) continue;
          const e = n.parentElement as HTMLElement;
          if (e.closest('svg') || e.tagName === 'KBD' || getComputedStyle(e).display === 'none')
            continue;
          const b = e.getBoundingClientRect();
          if (!b.width || !b.height) continue;
          const fs = Number.parseFloat(getComputedStyle(e).fontSize);
          if (fs > 0 && (minOut === 0 || fs < minOut)) minOut = fs;
        }
        const out: string[] = [];
        for (const e of panel.querySelectorAll<HTMLElement>(
          '.hint-area,.feedback,[class*="hint-button"],.kit-pad,.kit-choices,.kit-multi,.kit-order,.kit-match,[class*="-next"]',
        )) {
          const b = e.getBoundingClientRect();
          if (!b.width || !e.textContent?.trim()) continue;
          if (b.bottom > h + 1 || b.top < -1 || b.right > w + 1 || b.left < -1)
            out.push(`${e.className.split(' ')[0]}@${Math.round(b.top)}-${Math.round(b.bottom)}`);
        }
        const guide = document.querySelector(`.${r}-guide`) as HTMLElement | null;
        const gb = guide && !guide.hidden ? guide.getBoundingClientRect() : null;
        const guideGap = gb ? Math.round(pb.top - gb.bottom) : null;
        const covered: string[] = [];
        for (const e of document.querySelectorAll<HTMLElement>('[data-target], .city-chip')) {
          const b = e.getBoundingClientRect();
          const cx = b.left + b.width / 2;
          const cy = b.top + b.height / 2;
          if (b.width && cx > pb.left && cx < pb.right && cy > pb.top && cy < pb.bottom)
            covered.push(e.dataset.target ?? e.textContent?.trim() ?? 'chip');
        }
        const small = [...panel.querySelectorAll('button')]
          .filter((b) => {
            const b2 = b.getBoundingClientRect();
            return b2.width > 0 && (b2.width < 44 || b2.height < 44);
          })
          .map((b) => `${b.className}:${Math.round(b.getBoundingClientRect().height)}`);
        return {
          over: panel.scrollHeight - panel.clientHeight,
          panelTop: Math.round(pb.top),
          panelH: Math.round(pb.height),
          picH: Math.round(picH),
          minPic: Math.round(minPic * 10) / 10,
          minOut,
          guideGap,
          out,
          covered,
          small,
        };
      },
      { r: region, w, h },
    );
    rows.push({ region, label, size: `${w}x${h}`, ...m });
    if (m.over > 70 || m.small.length || (m.guideGap !== null && m.guideGap < -1))
      failures.push(
        `${region} ${label} ${w}x${h} over=${m.over} small=${m.small.join(',')} gap=${m.guideGap}`,
      );
    if (process.env.UPRIGHT_SHOTS && w === 360 && h === 640 && /rung4|wrong|solved/.test(label)) {
      const dir = `${process.env.HOME}/workspace/phone-upright-shots/${tag}`;
      mkdirSync(dir, { recursive: true });
      await page.screenshot({
        path: `${dir}/${region}-${label.replace(/[^a-z0-9]+/gi, '_')}-${w}x${h}.png`,
      });
    }
  }
  await page.setViewportSize({ width: 412, height: 839 });
  await page.waitForTimeout(120);
}

for (const region of CHAIN) {
  test(`upright phone panel: ${region}`, async ({ page }) => {
    failures.length = 0;
    rows.length = 0;
    await driveRegion(page, region, {
      measure,
      fail: (msg) => failures.push(msg),
    });
    const dir = `${process.env.HOME}/workspace/phone-upright-rows`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/${tag}-${region}.json`, JSON.stringify(rows, null, 1));
    const worst = [...rows].sort((a, b) => Number(b.over) - Number(a.over)).slice(0, 8);
    console.log(
      worst
        .map(
          (r) =>
            `${r.region} ${r.label} ${r.size} over=${r.over} pic=${r.picH} minPic=${r.minPic} minOut=${r.minOut} top=${r.panelTop} gap=${r.guideGap} out=${(r.out as string[]).join(',')} cov=${(r.covered as string[]).join(',')}`,
        )
        .join('\n'),
    );
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
