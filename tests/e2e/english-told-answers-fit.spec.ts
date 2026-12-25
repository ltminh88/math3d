// Told and solved English answers fit small sideways phones: the correct
// answer, its gloss and the feedback line stay in sight at 640x360,
// 667x331, 667x375, 740x360 and notched 812x325, asking, after one wrong
// try, solved and after three wrong tries, in both UI languages. From
// 360 px high every kind keeps its Listen button when the answer shows,
// and kinds and frames that already fitted keep the height of their
// answer buttons too.
import { expect, test } from '@playwright/test';
import { SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { presser } from './two-profiles-stand-in';

const FRAMES: Array<[number, number, boolean]> = [
  [640, 360, false],
  [667, 331, false],
  [667, 375, false],
  [740, 360, false],
  [812, 325, true],
];
type Case = { skillId: string; kind: string; stage: number; pictureFill?: boolean };
const wb = (skillId: string, kind: string, stages: number[]): Case[] =>
  stages.map((stage) => ({ skillId, kind, stage }));
const KINDS: Record<string, Case[]> = {
  'sentence-match': wb('en-lwb-sentence-match', 'match-pairs', [2, 7, 15, 18]),
  'picture-fill': [1, 2, 5, 6].map((u) => ({
    skillId: `en-look-u${u}-pattern`,
    kind: 'fill-pattern',
    stage: u + 1,
    pictureFill: true,
  })),
  'sentence-builder': wb('en-lwb-sentence-builder', 'sentence-builder', [2, 7, 15, 18]),
  'listen-sentence': wb('en-look-listen-sentence', 'listen-choose-sentence', [4, 7, 11, 18]),
  'fill-pattern': [1, 4, 7, 10].map((u) => ({
    skillId: `en-look-u${u}-pattern`,
    kind: 'fill-pattern',
    stage: 18,
  })),
  'read-and-answer': wb('en-look-read-answer', 'read-and-answer', [7, 11, 15, 18]),
};

for (const lang of ['vi', 'en']) {
  for (const [name, cases] of Object.entries(KINDS)) {
    test(`told answers fit ${lang} ${name}`, async ({ page }, info) => {
      test.setTimeout(SLOW_TEST_MS);
      if (lang === 'en')
        await page.addInitScript(() =>
          localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
        );
      await bootForWorkbook(page, presser(info), 16);
      await page.evaluate(() => window.__game?.enterLevel('look' as never));
      await page.locator('.look-panel').first().waitFor();
      const problems: string[] = [];
      for (const [w, h, notch] of FRAMES) {
        await page.setViewportSize({ width: w, height: h });
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Emulation.setSafeAreaInsetsOverride', {
          insets: notch ? { left: 50, right: 50, bottom: 21 } : { left: 0, right: 0, bottom: 0 },
        });
        const rows = await page.evaluate(
          async ({ casesIn, frameW, frameH }) => {
            const out: string[] = [];
            const frame = () => new Promise((r) => setTimeout(r, 0));
            const layer = document.querySelector('.level-layer') as HTMLElement;
            let current: { kind: string; pictureFill?: boolean } | null = null;
            const baseline = { listen: false, choice: 0 };
            const read = (label: string, scrollByDesign = false) => {
              const run = document.querySelector('#english-test-run .english-run') as HTMLElement;
              const panel = document.getElementById('english-test-run') as HTMLElement;
              const item = run.querySelector('.english-run__item') as HTMLElement;
              const over = Math.max(
                item.scrollHeight - item.clientHeight,
                run.scrollHeight - run.clientHeight,
                panel.scrollHeight - panel.clientHeight,
              );
              // Sentence-builder asking/wrong scrolls by design on short frames
              // (english-safari-frames); solved and told must fit whole.
              if (over > 1 && !scrollByDesign)
                out.push(
                  `${label} scrolls ${over}px item=${item.scrollHeight - item.clientHeight} run=${run.scrollHeight - run.clientHeight} panel=${panel.scrollHeight - panel.clientHeight}`,
                );
              const walker = document.createTreeWalker(run, NodeFilter.SHOW_TEXT);
              for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                const el = n.parentElement as HTMLElement;
                if (el.getClientRects().length === 0) continue;
                const text = n.textContent ?? '';
                if (
                  /[A-Za-zÀ-ỹ]/.test(text) &&
                  Number.parseFloat(getComputedStyle(el).fontSize) < 13
                )
                  out.push(`${label} small text "${text.trim().slice(0, 24)}"`);
                for (const m of text.matchAll(/\S+/g)) {
                  const range = document.createRange();
                  range.setStart(n, m.index ?? 0);
                  range.setEnd(n, (m.index ?? 0) + m[0].length);
                  const tops = new Set(
                    [...range.getClientRects()].map((b) => Math.round(b.top / 4)),
                  );
                  if (tops.size > 1) out.push(`${label} broken word "${m[0]}"`);
                  const box = range.getBoundingClientRect();
                  const btn = el.closest('button')?.getBoundingClientRect();
                  if (
                    /[A-Za-zÀ-ỹ]/.test(m[0]) &&
                    btn &&
                    (box.top < btn.top - 2 ||
                      box.bottom > btn.bottom + 2 ||
                      box.left < btn.left - 1 ||
                      box.right > btn.right + 1)
                  )
                    out.push(`${label} word outside its button "${m[0]}"`);
                }
              }
              for (const b of run.querySelectorAll('button')) {
                const r = b.getBoundingClientRect();
                if (r.height > 0 && r.height < 43.5)
                  out.push(`${label} button ${b.className} ${Math.round(r.height)}px`);
              }
              const next = run.querySelector<HTMLButtonElement>('.english-next');
              const hint = run.querySelector<HTMLButtonElement>('.english-hint');
              if (next && !next.hidden && current) {
                const { kind, pictureFill } = current;
                const squeezed =
                  frameW >= 640 &&
                  frameW <= 700 &&
                  frameH <= 379 &&
                  (kind === 'match-pairs' ||
                    (kind === 'fill-pattern' && pictureFill) ||
                    (frameH <= 366 &&
                      [
                        'fill-pattern',
                        'sentence-builder',
                        'listen-choose-sentence',
                        'read-and-answer',
                      ].includes(kind)));
                // The moment the answer shows is when a child most wants to hear it.
                const listen = run.querySelector('.english-listen');
                if (
                  frameH >= 360 &&
                  baseline.listen &&
                  (!listen || listen.getClientRects().length === 0)
                )
                  out.push(`${label} listen button gone beside Next`);
                if (squeezed) {
                  if (hint && hint.getClientRects().length > 0)
                    out.push(`${label} hint still shown beside Next`);
                } else if (frameW <= 740 && frameH >= 360) {
                  // It fitted before this sheet: buttons keep their asking
                  // height (within 2 px).
                  for (const b of run.querySelectorAll('.english-choice')) {
                    const r = b.getBoundingClientRect();
                    if (r.height > 0 && baseline.choice && r.height < baseline.choice - 2)
                      out.push(
                        `${label} choice shrank ${Math.round(baseline.choice)} to ${Math.round(r.height)}px`,
                      );
                  }
                }
              }
            };
            for (const c of casesIn) {
              current = c;
              for (const path of ['told', 'solved'] as const) {
                const { stage, ...slot } = c;
                window.__game?.island.startWorkbookScript([slot] as never, 3, stage);
                for (
                  let i = 0;
                  i < 40 && !document.querySelector('#english-test-run .english-widget');
                  i++
                )
                  await frame();
                const el = document.getElementById('english-test-run') as HTMLElement;
                if (!el?.querySelector('.english-widget')) {
                  out.push(`${c.skillId} ${stage} no widget`);
                  continue;
                }
                for (const p of layer.querySelectorAll('.look-panel')) if (p !== el) p.remove();
                el.className = 'look-panel glass english-panel--asking';
                el.style.cssText = 'z-index: 10000';
                layer.appendChild(el);
                await frame();
                const label = `${c.skillId} stage ${stage}`;
                baseline.listen =
                  (el.querySelector('.english-listen')?.getClientRects().length ?? 0) > 0;
                baseline.choice = Math.max(
                  0,
                  ...[...el.querySelectorAll('.english-choice')].map(
                    (b) => b.getBoundingClientRect().height,
                  ),
                );
                // biome-ignore lint/suspicious/noExplicitAny: test probe reads the answer key
                const exp = window.__game?.island.currentAnswer() as any;
                const q = (s: string) => [...el.querySelectorAll<HTMLButtonElement>(s)];
                const tile = (t: string) =>
                  q('.english-bank .english-tile:not([disabled])')
                    .find((b) => (b.textContent ?? '').trim() === t)
                    ?.click();
                const nextShown = () => q('.english-next')[0]?.hidden === false;
                if (path === 'solved') {
                  read(`${label} asking`, exp.kind === 'sentence-builder');
                  if (exp.kind === 'match-pairs')
                    for (const p of exp.pairs) {
                      q('.english-pair-word')
                        .find((b) => (b.textContent ?? '').trim() === p.word)
                        ?.click();
                      q('.english-pair-picture')
                        .find((b) => b.getAttribute('aria-label') === p.word)
                        ?.click();
                    }
                  else if (exp.kind === 'sentence-builder') {
                    for (const t of exp.cards) tile(t);
                    q('.english-sb-check')[0]?.click();
                  } else
                    (
                      q(`.english-choice[data-choice-index="${exp.index}"]`)[0] ??
                      q('.english-choice')[exp.index]
                    )?.click();
                  for (let i = 0; i < 12 && !nextShown(); i++) await frame();
                  read(`${label} ${nextShown() ? 'solved' : 'NOT SOLVED'}`);
                  continue;
                }
                const rot = <T>(a: T[], n: number) => [...a.slice(n), ...a.slice(0, n)];
                const tries: Array<() => void> = [];
                if (exp.kind === 'sentence-builder') {
                  const want = [...exp.cards] as string[];
                  const orders = [[...want].reverse(), rot(want, 1), rot(want, 2)].filter(
                    (o) => o.join(' ') !== want.join(' '),
                  );
                  for (const o of orders)
                    tries.push(() => {
                      for (const b of q('.english-slot .english-tile')) b.click();
                      for (const t of o) tile(t);
                      q('.english-sb-check')[0]?.click();
                    });
                } else if (exp.kind === 'match-pairs') {
                  const words = exp.pairs.map((x: { word: string }) => x.word) as string[];
                  for (const [a, b] of [
                    [0, 1],
                    [0, 2],
                    [1, 0],
                    [1, 2],
                  ] as Array<[number, number]>)
                    tries.push(() => {
                      q('.english-pair-word')
                        .find((x) => (x.textContent ?? '').trim() === words[a])
                        ?.click();
                      q('.english-pair-picture')
                        .find((x) => x.getAttribute('aria-label') === words[b])
                        ?.click();
                    });
                } else {
                  const n = q('.english-choice').length;
                  const wrongs = Array.from({ length: n }, (_, i) => i).filter(
                    (i) => i !== exp.index,
                  );
                  for (const i of [...wrongs, ...wrongs, ...wrongs])
                    tries.push(() =>
                      (
                        q(`.english-choice[data-choice-index="${i}"]`)[0] ?? q('.english-choice')[i]
                      )?.click(),
                    );
                }
                let misses = 0;
                for (const t of tries) {
                  if (nextShown()) break;
                  t();
                  misses++;
                  await frame();
                  await frame();
                  if (misses === 1 && !nextShown())
                    read(`${label} wrong`, exp.kind === 'sentence-builder');
                }
                for (let i = 0; i < 12 && !nextShown(); i++) await frame();
                read(`${label} ${nextShown() ? 'told' : 'NOT TOLD'}`);
              }
            }
            return out;
          },
          { casesIn: cases, frameW: w, frameH: h },
        );
        for (const r of rows) problems.push(`${w}x${h}${notch ? ' notch' : ''} ${r}`);
      }
      expect(problems, problems.join('\n')).toEqual([]);
    });
  }
}
