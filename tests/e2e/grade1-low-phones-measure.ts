// The low-phone spec's own measures beside the sweep's: the loudspeaker's size, where the
// answers column stands (so a hint cannot move it), the answer kinds of the question, and
// whether anything in the card lies over anything else in it. The last one is spelled out
// part by part because a keypad can spill out of its grid row over the hint button and the
// remark while the card itself reports no scroll at all.
import { measurePanelInPage, type SweepRecord } from './level-states-sweep-drive';

export interface LowPhoneRecord extends SweepRecord {
  /** Smallest side of the question loudspeaker, 0 when there is none. */
  speaker: number;
  /** Top of the answers column, -1 when there is none. */
  anchorTop: number;
  /** Answer kinds of the question, comma joined (number, choice, order, ...). */
  forms: string;
}

type LowPhoneExtras = Pick<LowPhoneRecord, 'speaker' | 'anchorTop' | 'forms'> & {
  overlaps: number;
  sample: string;
};

function lowPhoneExtrasInPage(level: string): LowPhoneExtras {
  const panel = document.querySelector(`.${level}-panel`);
  const state = (
    window as unknown as { __math1?: { state(): { steps: { kind: string }[] } } }
  ).__math1?.state();
  const forms = (state?.steps ?? []).map((step) => step.kind).join(',');
  if (!panel) return { speaker: 0, anchorTop: -1, forms, overlaps: 0, sample: '' };
  const box = (el: Element | null): DOMRect | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden' ? null : r;
  };
  const speakerBox = box(panel.querySelector('.kit-question-speaker'));
  const stepsBox = box(panel.querySelector('.kit-step-card__steps'));
  // The question, the picture, the answers, the hint button, the remark and the hint line:
  // no two of them may lie over each other. The parts are the things a child reads or taps,
  // not the boxes that hold them: a finished step's answer chip stands beside the next
  // prompt on purpose, inside that step's box but over none of its words or keys.
  const parts = [
    '.kit-step-card__story',
    '.numberfort-scene > svg',
    '.dialog-scene',
    '.kit-step--done .kit-step__answer',
    // The answer controls themselves: they can spill out of the step's own box.
    '.kit-step__prompt',
    '.kit-step__statement',
    '.kit-pad',
    '.kit-choices',
    '.kit-order',
    '.kit-match',
    '.kit-verdict',
    '.kit-multi',
    '.kit-clock-setter',
    '.numberfort-hint-button',
    '.feedback',
    '.hint-area',
    '.numberfort-next',
    'button',
  ].flatMap((selector) =>
    [...panel.querySelectorAll(selector)].flatMap((el) => {
      if (
        el.matches('.feedback, .hint-area, .kit-step-card__story') &&
        !(el.textContent ?? '').trim()
      )
        return [];
      const r = box(el);
      if (!r) return [];
      // Words can spill out of their own box, and a box can hold empty room beside its
      // words; measure where the words are drawn. The hint line has a ground of its own,
      // so its whole box counts as well.
      if (
        el.matches(
          '.kit-step-card__story, .feedback, .hint-area, .kit-step__prompt, .kit-step__statement',
        )
      ) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const drawn = range.getBoundingClientRect();
        if (drawn.width > 0 && drawn.height > 0) {
          if (!el.matches('.hint-area')) return [{ el, r: drawn }];
          return [
            {
              el,
              r: new DOMRect(
                Math.min(r.left, drawn.left),
                Math.min(r.top, drawn.top),
                Math.max(r.right, drawn.right) - Math.min(r.left, drawn.left),
                Math.max(r.bottom, drawn.bottom) - Math.min(r.top, drawn.top),
              ),
            },
          ];
        }
      }
      return [{ el, r }];
    }),
  );
  let overlaps = 0;
  const samples: string[] = [];
  parts.forEach((a, i) => {
    for (const b of parts.slice(i + 1)) {
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 2 && h > 1) {
        overlaps += 1;
        if (samples.length < 3)
          samples.push(
            `over ${Math.round(w)}x${Math.round(h)} ${a.el.className.toString().slice(0, 24)}|${b.el.className.toString().slice(0, 24)}`,
          );
      }
    }
  });
  // The cards around the panel may not lie over it or each other either.
  const cards = ['.level-leave', '.level-zoom', '.numberfort-guide', '.numberfort-progress']
    .flatMap((selector) => {
      const el = document.querySelector(`.level-layer ${selector}`);
      const r = el && box(el);
      return el && r ? [{ el, r }] : [];
    })
    .concat([{ el: panel, r: panel.getBoundingClientRect() }]);
  cards.forEach((a, i) => {
    for (const b of cards.slice(i + 1)) {
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 2 && h > 1) {
        overlaps += 1;
        if (samples.length < 3)
          samples.push(
            `over ${Math.round(w)}x${Math.round(h)} ${a.el.className.toString().slice(0, 24)}|${b.el.className.toString().slice(0, 24)}`,
          );
      }
    }
  });
  return {
    speaker: speakerBox ? Math.round(Math.min(speakerBox.width, speakerBox.height)) : 0,
    anchorTop: stepsBox ? Math.round(stepsBox.top * 10) / 10 : -1,
    forms,
    overlaps,
    sample: samples.join(' '),
  };
}

/** Both measures as the source of one function, which the sweep runs inside the page. */
export const LOW_PHONE_MEASURE_SOURCE = `(level) => {
  const base = (${measurePanelInPage.toString()})(level);
  const extra = (${lowPhoneExtrasInPage.toString()})(level);
  return {
    ...base,
    ...extra,
    // The wrapper's own overlap count stands in for the sweep's: it measures the parts a
    // child reads or taps, where the sweep's step boxes count a finished step's answer
    // chip beside the next prompt as lying over that step.
    sample: extra.sample || base.sample,
  };
}`;
