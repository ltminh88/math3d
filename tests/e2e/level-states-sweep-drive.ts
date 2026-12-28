// In-page driver for the level-states sweep: measures one question panel in one
// state, and walks a skill level's every skill x tier x seed through its states
// (asking each step, hints 1-3, wrong with a hint open, done; a second wrong
// too when asked) synchronously in
// one evaluate, through the level's own controller via `window.__levelSweep`.
// Both functions are serialized into the page, so they must stay self-contained.

export interface SweepMeasure {
  scrollY: number;
  scrollX: number;
  smallButtons: number;
  smallText: number;
  minText: number;
  clipped: number;
  covered: number;
  hintInSight: boolean | null;
  nextInSight: boolean | null;
  sample: string;
  /** Height of the tallest picture, and the smallest text drawn in one, in px on screen. */
  pic: number;
  picText: number;
  /** Pictures squeezed so flat that nothing can be read from them. */
  flatPictures: number;
  /** Pairs lying on top of each other: parts of the panel (words, picture, keys, hint, remark,
   *  way on), and the cards on the screen (leave, zoom, guide, progress, the panel itself). */
  overlaps: number;
  /** Long answers (a time in words, a sum) that break in two lines. */
  brokenAnswers: number;
  /** Buttons or words lying outside the picture frame that holds them. */
  escapedPictureParts: number;
  /** Smallest side of the question loudspeaker, 0 when there is none. */
  speaker?: number;
  /** Top of the answers column, -1 when there is none. */
  anchorTop?: number;
}

export interface SweepRecord extends SweepMeasure {
  label: string;
  state: string;
  /** Answer kinds of the question, comma joined (number, choice, match, set-clock, ...). */
  forms?: string;
}

export function measurePanelInPage(level: string): SweepMeasure {
  // The shared reasoning round (city/field/tower/forest) replaces the level panel.
  const reasoning = document.querySelector('.reasoning-round') as HTMLElement | null;
  const panel =
    reasoning && reasoning.getBoundingClientRect().height > 0
      ? reasoning
      : (document.querySelector(`.${level}-panel`) as HTMLElement | null);
  const empty: SweepMeasure = {
    scrollY: 0,
    scrollX: 0,
    smallButtons: 0,
    smallText: 0,
    minText: 0,
    clipped: 0,
    covered: 0,
    hintInSight: null,
    nextInSight: null,
    sample: panel ? '' : 'no panel',
    pic: 0,
    picText: 0,
    flatPictures: 0,
    overlaps: 0,
    brokenAnswers: 0,
    escapedPictureParts: 0,
    speaker: 0,
    anchorTop: -1,
  };
  if (!panel) return empty;
  const visible = (el: Element): DOMRect | null => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return null;
    return r;
  };
  let scrollY = 0;
  let scrollX = 0;
  for (const el of [panel, ...panel.querySelectorAll('*')]) {
    const node = el as HTMLElement;
    const style = getComputedStyle(node);
    if (node === panel || /auto|scroll/.test(style.overflowY))
      scrollY = Math.max(scrollY, node.scrollHeight - node.clientHeight);
    if (node === panel || /auto|scroll/.test(style.overflowX))
      scrollX = Math.max(scrollX, node.scrollWidth - node.clientWidth);
  }
  const p = panel.getBoundingClientRect();
  let smallButtons = 0;
  let smallText = 0;
  let minText = 0;
  let clipped = 0;
  let covered = 0;
  const samples: string[] = [];
  const note = (kind: string, el: Element) => {
    if (samples.length < 3) samples.push(`${kind}:${el.className.toString().slice(0, 40)}`);
  };
  const hit = (el: Element, r: DOMRect): boolean => {
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const at = document.elementFromPoint(x, y);
    return !!at && (at === el || el.contains(at) || at.contains(el));
  };
  for (const btn of panel.querySelectorAll('button')) {
    const r = visible(btn);
    if (!r) continue;
    if (r.width < 43.5 || r.height < 43.5) {
      smallButtons += 1;
      note(`btn ${Math.round(r.width)}x${Math.round(r.height)}`, btn);
    }
    if (r.left < -1 || r.right > innerWidth + 1 || r.left < p.left - 1 || r.right > p.right + 1) {
      clipped += 1;
      note('clip', btn);
    } else if (r.top >= 0 && r.bottom <= innerHeight && !hit(btn, r)) {
      covered += 1;
      note('cover', btn);
    }
  }
  for (const el of panel.querySelectorAll('*')) {
    const own = [...el.childNodes].some(
      (n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0,
    );
    if (!own || el.closest('svg')) continue;
    const r = visible(el);
    if (!r) continue;
    const size = Number.parseFloat(getComputedStyle(el).fontSize);
    if (size > 0 && (minText === 0 || size < minText)) minText = size;
    if (size > 0 && size < 12.5) {
      smallText += 1;
      note(`text ${size}px`, el);
    }
    if (r.left < -1 || r.right > innerWidth + 1) {
      clipped += 1;
      note('clip-text', el);
    }
  }
  let pic = 0;
  let picText = 0;
  let flatPictures = 0;
  for (const svg of panel.querySelectorAll('svg')) {
    // A picture squeezed to nothing has no box, yet its place in the question is empty.
    if (!svg.checkVisibility()) continue;
    const r = svg.getBoundingClientRect();
    if (r.height < 30 || r.width < 60) {
      flatPictures += 1;
      note(`flat ${Math.round(r.width)}x${Math.round(r.height)}`, svg);
      continue;
    }
    pic = Math.max(pic, r.height);
    for (const t of svg.querySelectorAll('text')) {
      const m = (t as SVGTextElement).getScreenCTM();
      if (!m || !(t.textContent ?? '').trim()) continue;
      const size = Number.parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
      if (size > 0 && (picText === 0 || size < picText)) picText = size;
    }
  }
  // The parts a child reads or taps, each by the box of what is drawn in it: a title may be
  // laid out as wide as the panel with the hint button beside its words.
  const drawn = (el: Element): DOMRect | null => {
    if (!visible(el)) return null;
    const bare = getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)';
    if (el.matches('svg') || (el.matches('button') && !bare)) return el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    if (el.childElementCount > 0) return r;
    // Words are measured as tall as their font reaches at most, which is more than their line.
    const line = Number.parseFloat(getComputedStyle(el).lineHeight);
    const above = Math.max(0, ((range.getClientRects()[0]?.height ?? 0) - line) / 2) || 0;
    return new DOMRect(r.x, r.y + above, r.width, r.height - 2 * above);
  };
  const parts = [
    ...panel.querySelectorAll(
      '.kit-step-card__story, .kit-step, .hint-area, .feedback, button[class*="-next"], button[class*="hint-button"], .workshop-board > *, [class*="-scene"] > svg',
    ),
    ...[...panel.children].filter((el) =>
      /-(station|stage|kind|format|prompt)\b/.test(el.className),
    ),
  ];
  const boxes = parts.flatMap((el) => {
    const r = drawn(el);
    return r ? [{ el, r }] : [];
  });
  // The cards around the panel: a word under another card cannot be read, a button under one
  // loses its taps.
  const cards = [
    '.level-leave',
    '.level-zoom',
    `:is(.${level}-guide, .${level}-speech)`,
    `.${level}-progress`,
  ].flatMap((selector) => {
    const el = document.querySelector(`.level-layer ${selector}`);
    const r = el && visible(el);
    return el && r ? [{ el, r }] : [];
  });
  cards.push({ el: panel, r: p });
  let overlaps = 0;
  const countCrossings = (list: { el: Element; r: DOMRect }[]) => {
    list.forEach((a, i) => {
      for (const b of list.slice(i + 1)) {
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 3) {
          overlaps += 1;
          note(
            `over ${Math.round(w)}x${Math.round(h)} ${b.el.className.toString().slice(0, 24)}`,
            a.el,
          );
        }
      }
    });
  };
  countCrossings(boxes);
  countCrossings(cards);
  let brokenAnswers = 0;
  for (const answer of panel.querySelectorAll('.kit-choices--long button')) {
    const range = document.createRange();
    range.selectNodeContents(answer);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1);
    if (new Set(lines.map((r) => Math.round(r.top / 6))).size > 1) brokenAnswers += 1;
  }
  // The picture frame itself can fit while a button or a line inside it spills
  // over its edge onto the story; measure the contents against their frame.
  let escapedPictureParts = 0;
  const pictureFrames = [
    ...panel.querySelectorAll(
      '.workshop-tiles, .workshop-board > *, .garden-scene, .market-scene, .numberfort-scene, .valley-scene, .dialog-scene',
    ),
  ].filter((frame, _i, all) => !all.some((other) => other !== frame && other.contains(frame)));
  for (const frame of pictureFrames) {
    const f = visible(frame);
    if (!f) continue;
    for (const el of frame.querySelectorAll('button, *')) {
      if (el.closest('svg')) continue;
      const ownText = [...el.childNodes].some(
        (n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0,
      );
      if (el.tagName !== 'BUTTON' && !ownText) continue;
      const r = visible(el);
      if (!r) continue;
      if (
        r.left < f.left - 1 ||
        r.right > f.right + 1 ||
        r.top < f.top - 1 ||
        r.bottom > f.bottom + 1
      ) {
        escapedPictureParts += 1;
        note(`escape ${Math.round(r.top - f.top)}/${Math.round(r.bottom - f.bottom)}`, el);
      }
    }
  }
  const sight = (selector: string): boolean | null => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = visible(el);
    if (!r) return null;
    return r.top >= -1 && r.bottom <= innerHeight + 1 && hit(el, r);
  };
  return {
    scrollY: Math.max(0, Math.round(scrollY)),
    scrollX: Math.max(0, Math.round(scrollX)),
    smallButtons,
    smallText,
    minText: Math.round(minText * 10) / 10,
    clipped,
    covered,
    hintInSight:
      sight('.reasoning-round__hint') ??
      sight(`.${level}-hint-button`) ??
      sight('.field-tools .field-tool:last-child'),
    nextInSight: sight('.reasoning-round__next') ?? sight(`.${level}-next`),
    sample: samples.join(' '),
    pic: Math.round(pic),
    picText: Math.round(picText * 10) / 10,
    flatPictures,
    overlaps,
    brokenAnswers,
    escapedPictureParts,
    speaker: (() => {
      const el = panel.querySelector('.kit-question-speaker');
      const r = el ? visible(el) : null;
      return r ? Math.round(Math.min(r.width, r.height)) : 0;
    })(),
    anchorTop: (() => {
      const steps = panel.querySelector('.kit-step-card__steps');
      const r = steps ? visible(steps) : null;
      return r ? Math.round(r.top * 10) / 10 : -1;
    })(),
  };
}

type SweepStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index: number; count: number }
  | { kind: 'multi'; ids: string[]; all: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number; snapMinutes: number }
  | { kind: 'order'; answer: number[] }
  | { kind: 'match'; pairs: number[] };

/** One frame of one skill level: every skill x tier x seed, every state. */
export function sweepSkillLevelInPage(args: {
  level: string;
  tiers: number[];
  seeds: number[];
  measureSource: string;
  /** Only these skills; all of the level's when left out. */
  skills?: string[] | null;
  /** Also answer wrong a second time, with the hints still open. */
  wrongTwice?: boolean;
}): SweepRecord[] {
  const measure = new Function(`return (${args.measureSource})`)() as (
    level: string,
  ) => SweepMeasure;
  const hook = (
    window as unknown as {
      __levelSweep?: {
        skills: readonly string[];
        present(skillId: string, seed: number, tier: number): SweepStep[];
      };
      __valley?: { state(): { phase: string | null; rightTargets: string[] } };
    }
  ).__levelSweep;
  if (!hook) throw new Error('no __levelSweep hook');
  const records: SweepRecord[] = [];
  const click = (el: Element | null | undefined) => (el as HTMLElement | null)?.click();
  const panel = () => document.querySelector(`.${args.level}-panel`) as HTMLElement;
  const answer = (step: SweepStep, right: boolean) => {
    const row = panel().querySelector('.kit-step:last-child') as HTMLElement;
    if (!row) return;
    if (step.kind === 'number') {
      const value = right ? step.answer : step.answer + 1;
      for (const digit of String(value))
        click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === digit));
      click(row.querySelector('.kit-pad__key--ok'));
    } else if (step.kind === 'choice') {
      const index = right ? step.index : step.index === 0 ? 1 : 0;
      click(row.querySelectorAll('.kit-choices button')[index]);
    } else if (step.kind === 'verdict') {
      click(row.querySelector(`[data-verdict="${right ? step.answer : !step.answer}"]`));
    } else if (step.kind === 'multi') {
      const ids = right
        ? step.ids
        : step.ids.length < step.all.length
          ? step.all
          : step.all.slice(0, 1);
      for (const id of ids) click(row.querySelector(`[data-choice="${id}"]`));
      click(row.querySelector('.kit-multi__done'));
    } else if (step.kind === 'set-clock') {
      const shown = /(\d+):(\d+)/.exec(
        row.querySelector('.kit-clock-setter__readout')?.textContent ?? '',
      );
      const hour = Number(shown?.[1] ?? 12);
      const minute = Number(shown?.[2] ?? 0);
      const h = right ? step.h : (step.h % 12) + 1;
      for (let i = 0; i < (h - hour + 24) % 12; i++)
        click(row.querySelector('[data-clock="hour-plus"]'));
      for (let i = 0; i < ((step.m - minute + 60) % 60) / step.snapMinutes; i++)
        click(row.querySelector('[data-clock="minute-plus"]'));
      click(row.querySelector('.kit-clock-setter__done'));
    } else if (step.kind === 'order') {
      // A wrong order stays in the slots: send every tile back before re-placing.
      for (const tile of row.querySelectorAll('.kit-order__slot .kit-order__tile')) click(tile);
      const order = right ? step.answer : [...step.answer].reverse();
      for (const tile of order) click(row.querySelector(`[data-tile="${tile}"]`));
      click(row.querySelector('.kit-order__done'));
    } else {
      // Wrong pairs stay tied: untie every left tile before re-pairing.
      for (const left of row.querySelectorAll('[data-left][data-pair]')) click(left);
      const pairs = right ? step.pairs : step.pairs.map((_, i) => (i + 1) % step.pairs.length);
      pairs.forEach((rightIndex, leftIndex) => {
        click(row.querySelector(`[data-left="${leftIndex}"]`));
        click(row.querySelector(`[data-right="${rightIndex}"]`));
      });
      click(row.querySelector('.kit-match__done'));
    }
  };
  for (const skillId of hook.skills.filter((s) => !args.skills || args.skills.includes(s)))
    for (const tier of args.tiers)
      for (const seed of args.seeds) {
        const label = `${skillId} t${tier} s${seed}`;
        let steps: SweepStep[];
        try {
          steps = hook.present(skillId, seed, tier);
        } catch (error) {
          records.push({
            ...measure(args.level),
            label,
            state: `present-error ${String(error).slice(0, 80)}`,
            forms: '',
          });
          continue;
        }
        const forms = steps.map((step) => step.kind).join(',');
        const record = (state: string) =>
          records.push({ ...measure(args.level), label, state, forms });
        // Valley rounds may open with a board action before the step card.
        const valley = (
          window as unknown as {
            __valley?: { state(): { phase: string | null; rightTargets: string[] } };
          }
        ).__valley;
        if (args.level === 'valley' && valley?.state().phase === 'action') {
          record('asking-action');
          for (let rung = 1; rung <= 3; rung++) {
            click(document.querySelector('.valley-hint-button'));
            record(`hint${rung}-action`);
          }
          const right = valley.state().rightTargets[0];
          if (right) click(document.querySelector(`[data-target="${right}"]`));
        }
        steps.forEach((step, i) => {
          record(`asking-step${i + 1}`);
          for (let rung = 1; rung <= 3; rung++) {
            const hint = document.querySelector(
              `.${args.level}-hint-button`,
            ) as HTMLButtonElement | null;
            if (!hint || hint.disabled || hint.hidden) break;
            hint.click();
            record(`hint${rung}-step${i + 1}`);
          }
          answer(step, false);
          record(`wrong-step${i + 1}`);
          if (args.wrongTwice) {
            answer(step, false);
            record(`wrong-again-step${i + 1}`);
          }
          answer(step, true);
        });
        record('done');
      }
  return records;
}
