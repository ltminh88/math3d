import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import {
  MEASUREMENT_SKILLS,
  measurementItemForSkill,
  workshopItemForSkill,
} from '../../measurement/measurement-item-for-skill';
import { renderMeasurementPrompt } from '../../measurement/measurement-strings';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { reasoningHint } from '../shared/reasoning-round-hints';
import { WORKSHOP_FORM_HINT_STRINGS } from './workshop-form-hint-strings';
import { workshopHintStrings } from './workshop-hint-strings';
import { workshopHintText } from './workshop-hint-text';
import { workshopHint } from './workshop-hints';
import { WORKSHOP_STEP_WORDS } from './workshop-step-in-words';

const hs = workshopHintStrings(defineStrings);
const render = (ref: PromptRef) => hs(ref.key as never, ref.params);
const numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);
const LANGS = ['vi', 'en'] as const;

interface Asked {
  item: GeoItem;
  step: number;
  form: string;
}

/** Every question a child can meet, in the practice dialog and in the workshop level. */
const ASKED: Asked[] = [measurementItemForSkill, workshopItemForSkill].flatMap((draw) =>
  MEASUREMENT_SKILLS.flatMap((id) =>
    ([1, 2, 3] as SkillTier[]).flatMap((tier) =>
      Array.from({ length: 200 }, (_, seed) => draw(id, mulberry32(seed * 7919 + tier), tier)),
    ),
  ).flatMap((item) =>
    playableSteps(item).map((s, step) => ({
      item,
      step,
      form: `${item.story.key}/${s.prompt.key}`,
    })),
  ),
);

/** The first question of a form, so a check reads like the exercise it is about. */
const ask = (form: string): Asked => {
  const found = ASKED.find((q) => q.form === form);
  if (!found) throw new Error(`no question of the form ${form}`);
  return found;
};
/** What the child reads: a partial step that names the answer is replaced on the way. */
const shown = ({ item, step }: Asked, rung: 2 | 3) => workshopHintText(item, rung, step, render);
const hintOf = (form: string, rung: 2 | 3) => {
  const { item, step } = ask(form);
  return render(workshopHint(item, rung, step));
};

afterEach(() => setLanguage('vi'));

describe('a measuring hint is about the question on screen', () => {
  it('no question gets only "read it again" or "one step at a time"', () => {
    const neutral = new Set<string>();
    for (const { item, step, form } of ASKED)
      for (const [rung, key] of [
        [2, 'h2Look'],
        [3, 'h3Look'],
      ] as const)
        if (workshopHint(item, rung, step).key === key) neutral.add(`${form} rung ${rung}`);
    expect([...neutral].sort()).toEqual([]);
  });

  it('names only numbers the child can read in the exercise', () => {
    const invented = new Set<string>();
    for (const { item, step, form } of ASKED) {
      const s = item.scene;
      const seen = new Set<number>([1, 2, 4, 10, ...numbers(renderMeasurementPrompt(item.story))]);
      for (const { prompt } of playableSteps(item))
        for (const n of numbers(renderMeasurementPrompt(prompt))) seen.add(n);
      if (s.kind === 'ruler') for (const n of [s.fromMm, s.fromMm / 10]) seen.add(n);
      if (s.kind === 'balance') for (const n of [...s.weights, s.count]) seen.add(n);
      if (s.kind === 'jug') for (const n of [s.capacity, s.marks]) seen.add(n);
      if (s.kind === 'thermometers') seen.add(s.minorStep);
      if (s.kind === 'side-polygon')
        s.sides.forEach((n, i) => {
          if (!s.hidden.includes(i)) seen.add(n);
        });
      if (s.kind === 'rect') {
        if (s.showWidth) seen.add(s.width);
        if (s.showHeight) seen.add(s.height);
      }
      for (const rung of [2, 3])
        for (const n of numbers(render(workshopHint(item, rung, step))))
          if (!seen.has(n)) invented.add(`${form} rung ${rung}: ${n}`);
    }
    expect([...invented].slice(0, 8)).toEqual([]);
  });

  it('a frame worked back from its edge never shows the side to find', () => {
    for (const { item, step, form } of ASKED) {
      if (form !== 'rectFrameBack/askHalfPerim') continue;
      const width = playableSteps(item)[step + 1];
      const side =
        width?.kind === 'choice' && width.options.find((o) => o.correct)?.label.params?.n;
      expect(typeof side).toBe('number');
      const hint = reasoningHint(item, 3, step);
      expect(hint).toContain(`${item.story.params?.p} : 2`);
      expect(numbers(hint)).not.toContain(side);
    }
  });

  it('the third hint says more than the second, whatever the numbers are', () => {
    const repeated = new Set<string>();
    for (const asked of ASKED)
      if (shown(asked, 3) === shown(asked, 2)) repeated.add(asked.form.split('/')[1] ?? '');
    // These four fall back to their rule by an earlier decision.
    expect([...repeated].sort()).toEqual(['askCutArea', 'askSide', 'askTemp', 'askWaterMl']);
  });

  it('"1 dm = ? cm" is remembered or worked out, never told', () => {
    const one = ASKED.filter(
      ({ item, step }) =>
        playableSteps(item)[step]?.prompt.key === 'askDmToCm' && item.story.params?.a === 1,
    );
    expect(one.length).toBeGreaterThan(0);
    for (const lang of LANGS) {
      setLanguage(lang);
      for (const asked of one)
        for (const rung of [2, 3] as const)
          expect(shown(asked, rung)).not.toMatch(/10|bằng mười|is ten|are ten/i);
    }
  });

  it('a card with one side known takes that side from half the perimeter', () => {
    const form = 'perimCardMissing/askMissing';
    const { item } = ask(form);
    expect(hintOf(form, 3)).toContain(`${item.story.params?.p} chia đôi`);
    expect(hintOf(form, 3)).toContain('nửa chu vi');
  });

  it('the hottest and the coldest place are looked for at different ends', () => {
    const hottest = ASKED.filter(({ form }) => /askHottest/.test(form)).map((a) => shown(a, 3));
    const coldest = ASKED.filter(({ form }) => /askColdest/.test(form)).map((a) => shown(a, 3));
    expect(new Set(hottest).size).toBe(1);
    expect(new Set(coldest).size).toBe(1);
    expect(hottest[0]).toContain('cao nhất');
    expect(coldest[0]).toContain('thấp nhất');
  });

  it('"1 kg = ? g" is remembered or worked out, never told', () => {
    for (const form of ['convertKgToG/askConvert', 'convertLToMl/askConvert'])
      for (const lang of LANGS) {
        setLanguage(lang);
        for (const rung of [2, 3] as const) {
          const hint = hintOf(form, rung).toLowerCase();
          expect(hint).not.toMatch(/một nghìn|one thousand|1.?000/);
        }
      }
  });

  it('a side along the wall is left out of the sum, a gate or path is taken away', () => {
    for (const form of ['fenceWall/askFence', 'fenceBedWall/askBedEdge']) {
      expect(hintOf(form, 2)).toContain('sát tường');
      expect(hintOf(form, 3)).toContain('ba cạnh');
    }
    expect(hintOf('fenceGate/askFence', 3)).toContain('trừ đi phần cổng');
    expect(hintOf('fenceBedGate/askBedEdge', 3)).toContain('trừ đi lối đi');
  });

  it('eggs, grapes and biscuits are not called packets', () => {
    for (const lang of LANGS) {
      setLanguage(lang);
      expect(hintOf('balanceShare/askEachG', 2)).not.toMatch(/gói|packet/);
    }
  });

  it('squared paper is called paper, shapes are called shapes', () => {
    for (const rung of [2, 3] as const) {
      expect(hintOf('areaPaperBigger/askPaperBigger', rung)).toMatch(/mảnh/i);
      expect(hintOf('areaBigger/askBigger', rung)).toMatch(/hình/i);
    }
    expect(hintOf('areaPaperBiggerDiff/askPaperMore', 3)).toContain('mảnh A');
  });

  it('every sentence is short enough for a phone and used by some question', () => {
    const used = new Set<string>();
    for (const { item, step } of ASKED)
      for (const rung of [2, 3])
        workshopHintText(item, rung, step, (ref) => {
          used.add(ref.key);
          return render(ref);
        });
    for (const lang of LANGS)
      for (const [key, text] of Object.entries({
        ...WORKSHOP_FORM_HINT_STRINGS[lang],
        ...WORKSHOP_STEP_WORDS[lang],
      })) {
        expect(text.length, `${lang} ${key}: ${text}`).toBeLessThan(80);
        expect(text, `${lang} ${key}`).toMatch(/[.?!]$/);
        expect(used.has(key), `${key} is never shown`).toBe(true);
      }
  });
});
