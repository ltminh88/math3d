// Workshop pictures on small upright phones: the drawing must give way to the
// words, never lie on them. Every workshop question, every state, both
// languages, from the shortest frame a child meets to a tall phone: no picture
// (or label drawn in one) on top of the story, a step, a hint or a remark, the
// numbers in the picture still readable, and no more scrolling than the frame
// already allows.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';
import { sizePictureLabelsInPage } from './picture-label-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

/** Scroll a hint or a remark may add, as the upright panel sheet already allows:
 *  a small Android phone and an iPhone with Safari's bars may scroll a little,
 *  taller frames may not; the same room covers a question just asked, which
 *  already scrolls a few px on the lowest frames. */
const FRAMES = [
  { width: 375, height: 553, room: 55 },
  { width: 320, height: 568, room: 55 },
  { width: 360, height: 640, room: 24 },
  { width: 375, height: 667, room: 1 },
  { width: 412, height: 839, room: 1 },
] as const;

/** Pictures that cannot reach 10 px labels and stay clean on the lowest frames keep the
 *  largest clean size, the same floors the picture-label sweep names. */
const CLEAN_MAX: Record<string, number> = {
  'meas-area-square': 8.7,
  'meas-ml': 9.5,
  'meas-ml-calc': 9.5,
  'meas-mm-convert': 9.6,
  'meas-perimeter-polygon': 7.1,
  'meas-perimeter-rect': 8.3,
  'meas-perimeter-square': 9.4,
  'meas-ruler-read': 9.6,
  'meas-temperature': 9.0,
  'meas-temperature-compare': 7.8,
  'meas-wp-fence': 9.7,
};

interface PictureMeasure {
  scrollY: number;
  pic: number;
  picText: number;
  /** Tallest overlap of a picture or its labels over the words, in px. */
  overWords: number;
  overSample: string;
  /** Which drawing the board holds, for the summary line. */
  kind: string;
}

/** Serialized into the page, so it must stay self-contained. */
function measureWorkshopPicture(): PictureMeasure {
  const panel = document.querySelector('.workshop-panel') as HTMLElement | null;
  const empty: PictureMeasure = {
    scrollY: 0,
    pic: 0,
    picText: 0,
    overWords: 0,
    overSample: panel ? '' : 'no panel',
    kind: 'none',
  };
  if (!panel) return empty;
  const shown = (el: Element): DOMRect | null => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden' ? null : r;
  };
  const boardChild = panel.querySelector('.workshop-board > *');
  const kind = boardChild
    ? ([...boardChild.classList].find((c) => c.startsWith('workshop-')) ?? boardChild.tagName)
    : 'none';
  // The words a child reads: story, each step's question, hint and remark,
  // measured line by line so a short last line is not blamed for its box.
  const wordBoxes: { name: string; r: DOMRect }[] = [];
  for (const el of panel.querySelectorAll(
    '.kit-step-card__story, .kit-step__prompt, .hint-area, .feedback, .workshop-station',
  )) {
    if (!shown(el) || !(el.textContent ?? '').trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    for (const r of range.getClientRects())
      if (r.width > 1 && r.height > 1)
        wordBoxes.push({ name: el.className.toString().slice(0, 28), r });
  }
  // The drawing: every picture svg in the board, the tile frame, and every
  // label drawn inside a picture (labels may spill past the svg's own box).
  const pictureBoxes: { name: string; r: DOMRect }[] = [];
  let pic = 0;
  let picText = 0;
  for (const svg of panel.querySelectorAll('.workshop-board svg')) {
    const r = shown(svg);
    if (!r || !svg.checkVisibility()) continue;
    pictureBoxes.push({ name: (svg as SVGSVGElement).className.baseVal.slice(0, 28) || 'svg', r });
    pic = Math.max(pic, r.height);
    for (const t of svg.querySelectorAll('text')) {
      if (!(t.textContent ?? '').trim()) continue;
      const tr = t.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0)
        pictureBoxes.push({ name: `label:${t.textContent?.trim().slice(0, 12)}`, r: tr });
      const m = (t as SVGTextElement).getScreenCTM();
      if (!m) continue;
      const size = Number.parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
      if (size > 0 && (picText === 0 || size < picText)) picText = size;
    }
  }
  const tiles = panel.querySelector('.workshop-tiles');
  const tilesRect = tiles ? shown(tiles) : null;
  if (tilesRect) pictureBoxes.push({ name: 'workshop-tiles', r: tilesRect });
  let overWords = 0;
  let overSample = '';
  for (const p of pictureBoxes)
    for (const w of wordBoxes) {
      const wide = Math.min(p.r.right, w.r.right) - Math.max(p.r.left, w.r.left);
      const tall = Math.min(p.r.bottom, w.r.bottom) - Math.max(p.r.top, w.r.top);
      // Depth into the words, not just the one line crossed: a picture that
      // covers the whole story is worse than one that clips its first line.
      const depth = p.r.bottom - w.r.top;
      if (wide > 2 && tall > 3 && depth > overWords) {
        overWords = depth;
        overSample = `${p.name} over ${w.name} ${Math.round(wide)}x${Math.round(tall)}`;
      }
    }
  return {
    scrollY: Math.max(0, Math.round(panel.scrollHeight - panel.clientHeight)),
    pic: Math.round(pic),
    picText: Math.round(picText * 10) / 10,
    overWords: Math.round(overWords),
    overSample,
    kind,
  };
}

for (const lang of ['vi', 'en'] as const)
  test(`workshop pictures stay clear of the words on upright phones (${lang})`, async ({
    page,
  }) => {
    await openLevel(page, 'workshop', lang);
    const wrong: string[] = [];
    for (const { width, height, room } of FRAMES) {
      await page.setViewportSize({ width, height });
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level: 'workshop',
        tiers: [1, 2, 3],
        seeds: [1, 4],
        measureSource: `(level) => {
          (${sizePictureLabelsInPage.toString()})(level);
          return (${measureWorkshopPicture.toString()})();
        }`,
      });
      expect(states.length, 'states looked at').toBeGreaterThan(100);
      const kinds = new Map<string, { states: number; over: number; scroll: number }>();
      for (const state of states as unknown as (PictureMeasure & {
        label: string;
        state: string;
      })[]) {
        const seen = kinds.get(state.kind) ?? { states: 0, over: 0, scroll: 0 };
        seen.states += 1;
        seen.over = Math.max(seen.over, state.overWords);
        seen.scroll = Math.max(seen.scroll, state.scrollY);
        kinds.set(state.kind, seen);
        const where = `${lang} ${width}x${height} ${state.label} ${state.state}`;
        if (state.overWords > 3) wrong.push(`${where}: picture ${state.overSample}`);
        const spare = room;
        if (state.scrollY > spare) wrong.push(`${where}: scrolls ${state.scrollY}px`);
        const skill = state.label.split(' t')[0] ?? state.label;
        const floor = height <= 568 ? (CLEAN_MAX[skill] ?? 10) : 10;
        if (state.picText && state.picText < floor)
          wrong.push(`${where}: picture text ${state.picText}px, picture ${state.pic}px`);
      }
      const summary = [...kinds.entries()]
        .sort()
        .map(([kind, s]) => `${kind} n=${s.states} over=${s.over} scroll=${s.scroll}`)
        .join(' | ');
      console.log(`WORKSHOP ${lang} ${width}x${height} states=${states.length} ${summary}`);
    }
    expect(wrong).toEqual([]);
  });
