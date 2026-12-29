// One exam question in the practice box: no hint button to see, the plain
// "try again" sentence after a miss (never the hint offer, never the
// per-skill explanation), read aloud for grade 1, and a praise-only outcome
// with no coin pop when solved.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Grade1Item } from '../grade1/grade1-item';
import { setLanguage } from '../i18n/i18n';
import { dailyRewardPopText } from '../learning/scoring';
import { mulberry32 } from '../learning/seeded-rng';
import { wrongAnswerFeedback } from '../levels/shared/wrong-answer-feedback';
import { itemForSkill } from '../practice/item-for-skill';
import type { PracticeItem } from '../practice/practice-scene';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { FakeSpeech } from './kit/question-voice-fakes';
import { openSmallPage, SmallElement } from './kit/small-dom-for-tests';

vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ bump: vi.fn(), showToast: vi.fn() }));

const words = (key: string): PromptRef => ({ key });
const typed = (prompt: string, answer: number) =>
  ({ kind: 'number', prompt: words(prompt), answer }) as const;
const TWO_STEPS: Grade1Item = {
  skillId: 'g1-count-to-5',
  tier: 1,
  story: words('34 gồm mấy chục và mấy đơn vị?'),
  steps: [typed('Mấy chục?', 3), typed('Mấy đơn vị?', 4)],
  work: [],
  hints: [
    [words('Bạn đếm các bó chục nhé.'), words('Mỗi bó là một chục.')],
    [words('Bạn đếm các que lẻ nhé.'), words('Đếm từng que.')],
  ],
};

let speech: FakeSpeech;
let page: ReturnType<typeof openSmallPage>;
let content: SmallElement;

beforeEach(() => {
  vi.resetModules();
  speech = new FakeSpeech();
  vi.stubGlobal('__testSpeech', speech);
  page = openSmallPage();
  content = new SmallElement('div');
  content.setAttribute('id', 'dialog-content');
  page.body.append(content);
});

afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
});

async function openExam(item: PracticeItem, badge = 'Đo lường') {
  const { gameState } = await import('./game-state');
  for (const sound of ['correct', 'hint', 'tone'] as const)
    vi.spyOn(gameState.audio, sound).mockImplementation(() => {});
  const { mountSkillItem, skillItemHtml } = await import('./daily-skill-item');
  content.innerHTML = skillItemHtml(0, 10, null, badge, { exam: true });
  const plan = { skillId: item.skillId, tier: item.tier, factKey: `sk:${item.skillId}`, item };
  const callbacks = { onAnswered: vi.fn(), onNext: vi.fn(), onLeave: vi.fn() };
  const mounted = mountSkillItem(plan, false, new AbortController().signal, callbacks, {
    exam: true,
  });
  const press = (label: string) => {
    const found = content.querySelectorAll('button').filter((b) => b.textContent === label);
    expect(found.length, `no button says "${label}"`).toBeGreaterThan(0);
    found.at(-1)?.click();
  };
  const type = (n: number) => {
    for (const key of `${n}✓`) press(key);
  };
  return { mounted, callbacks, press, type };
}

const hintButton = () => content.querySelector('.daily-hint') as SmallElement | null;
const feedback = () => content.querySelector('.feedback')?.textContent ?? '';

describe('an exam question', () => {
  it('shows no hint button, after two misses and on the next step too', async () => {
    const { type } = await openExam(TWO_STEPS);
    expect(hintButton()?.hidden).toBe(true);
    expect(hintButton()?.disabled).toBe(true);
    type(5);
    expect(hintButton()?.hidden).toBe(true);
    expect(hintButton()?.disabled).toBe(true);
    expect(hintButton()?.className).not.toContain('offer');
    type(6);
    expect(hintButton()?.hidden).toBe(true);
    expect(hintButton()?.className).not.toContain('offer');
    type(3);
    expect(hintButton()?.hidden).toBe(true);
    expect(hintButton()?.disabled).toBe(true);
  });

  it('clicking the hidden hint button by code shows no hint', async () => {
    const { type } = await openExam(TWO_STEPS);
    type(5);
    hintButton()?.click();
    expect(content.querySelector('.daily-hint-area')?.hidden).toBe(true);
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
  });

  it('says only "try again" after the first and second miss, in Vietnamese', async () => {
    const { type } = await openExam(TWO_STEPS);
    type(5);
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
    type(6);
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
  });

  it('says only "try again" after a miss, in English', async () => {
    const { setLanguage: setFreshLanguage } = await import('../i18n/i18n');
    setFreshLanguage('en');
    const { type } = await openExam(TWO_STEPS, 'Measuring');
    type(5);
    expect(feedback()).toBe('Not quite, try again.');
    type(6);
    expect(feedback()).toBe('Not quite, try again.');
  });

  it('never shows the per-skill explanation a practice question would', async () => {
    // A real item whose first step, missed by one, earns a specific sentence
    // in practice; the exam must still say only the plain sentence.
    let found: { item: PracticeItem; answer: number; wrong: number } | undefined;
    for (let seed = 1; seed <= 200 && !found; seed++) {
      const item = itemForSkill('wp-times-then-sub', mulberry32(seed), 1);
      const step = playableSteps(item)[0];
      if (step?.kind !== 'number') continue;
      for (let delta = -30; delta <= 30 && !found; delta++) {
        if (delta === 0 || step.answer + delta < 0) continue;
        const explanation = wrongAnswerFeedback({
          skillId: item.skillId,
          tier: 1,
          item,
          stepIndex: 0,
          answer: step.answer + delta,
          missNumber: 1,
        });
        if (explanation) found = { item, answer: step.answer, wrong: step.answer + delta };
      }
    }
    expect(found, 'no item with a specific explanation found').toBeDefined();
    if (!found) return;
    const { type } = await openExam(found.item);
    type(found.wrong);
    expect(feedback()).toBe('Chưa đúng rồi, bạn thử lại nhé.');
  });

  it('reads the plain sentence aloud for grade 1', async () => {
    const { type } = await openExam(TWO_STEPS);
    const before = speech.said.length;
    type(5);
    expect(speech.said.slice(before)).toEqual(['Chưa đúng rồi, bạn thử lại nhé.']);
  });

  it('stamps the outcome praise-only and shows no coin pop when solved', async () => {
    const { type, callbacks } = await openExam(TWO_STEPS);
    type(3);
    type(4);
    expect(callbacks.onAnswered).toHaveBeenCalledOnce();
    const outcome = callbacks.onAnswered.mock.calls[0]?.[0];
    expect(outcome).toMatchObject({ correct: true, firstTry: true, rewardPolicy: 'praise-only' });
    expect(dailyRewardPopText(outcome)).toBeNull();
    const next = content.querySelector('.daily-next');
    expect(next?.textContent).not.toContain('xu');
    expect(next?.textContent).not.toContain('+');
  });
});
