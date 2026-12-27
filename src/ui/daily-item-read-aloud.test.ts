// In practice a grade-1 question is read aloud, with its hints and what is said after a mistake.
// Praise is not, and a question of grade 3 keeps its page and its silence.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Grade1Item } from '../grade1/grade1-item';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import { itemForSkill } from '../practice/item-for-skill';
import type { PracticeItem } from '../practice/practice-scene';
import type { PromptRef } from '../reasoning/reasoning-types';
import { FakeSpeech } from './kit/question-voice-fakes';
import { openSmallPage, SmallElement } from './kit/small-dom-for-tests';

vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ bump: vi.fn(), showToast: vi.fn() }));

/** A key no table knows stands for itself. */
const words = (key: string): PromptRef => ({ key });
const typed = (prompt: string, answer: number) =>
  ({ kind: 'number', prompt: words(prompt), answer }) as const;
const TENS_AND_ONES: Grade1Item = {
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

afterEach(() => vi.unstubAllGlobals());

async function open(item: PracticeItem, isLast = false) {
  const { gameState } = await import('./game-state');
  for (const sound of ['correct', 'hint', 'tone'] as const)
    vi.spyOn(gameState.audio, sound).mockImplementation(() => {});
  const { mountSkillItem, skillItemHtml } = await import('./daily-skill-item');
  content.innerHTML = skillItemHtml(1, 6, null);
  const plan = { skillId: item.skillId, tier: item.tier, factKey: `sk:${item.skillId}`, item };
  const callbacks = { onAnswered: vi.fn(), onNext: vi.fn(), onLeave: vi.fn() };
  const mounted = mountSkillItem(plan, isLast, new AbortController().signal, callbacks);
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

const speaker = () => content.querySelector('button.kit-question-speaker');
const story = () => content.querySelector('.kit-step-card__story');
const heardSince = (n: number) => speech.said.slice(n);

describe('a question of grade 1', () => {
  it('is read when it comes up, and its button stands before its words', async () => {
    const item = itemForSkill('g1-count-to-5', mulberry32(3), 1);
    await open(item);
    expect(speech.said).toEqual([story()?.textContent]);
    expect(story()?.children[0]?.children[0]).toBe(speaker());
    // The words stand under the picture they speak of, and the button went there with them.
    expect(story()?.parentElement?.className).toBe('daily-scene');
    speaker()?.click();
    expect(speech.said).toHaveLength(2);
  });

  it('has its hints read, one after the other', async () => {
    const { press } = await open(TENS_AND_ONES);
    press('💡 Gợi ý');
    press('💡 Gợi ý');
    press('💡 Gợi ý');
    expect(speech.said).toEqual([
      '34 gồm mấy chục và mấy đơn vị? Mấy chục?',
      'Đọc lại đề thật chậm nhé. Bài cho biết gì? Bài hỏi gì?',
      'Bạn đếm các bó chục nhé.',
      'Mỗi bó là một chục.',
    ]);
  });

  it('has the sentence after a wrong answer read', async () => {
    const { type } = await open(TENS_AND_ONES);
    type(5);
    expect(heardSince(1)).toEqual([content.querySelector('.feedback')?.textContent]);
    expect(speech.last.text).toContain('Chưa đúng rồi');
  });

  it('goes on to the next step without its praise', async () => {
    const { type } = await open(TENS_AND_ONES);
    type(3);
    expect(content.querySelector('.feedback')?.textContent).toContain('Đúng rồi!');
    expect(heardSince(1)).toEqual(['Mấy đơn vị?']);
    speaker()?.click();
    expect(speech.last.text).toBe('34 gồm mấy chục và mấy đơn vị? Mấy đơn vị?');
  });

  it('is silent once it is solved', async () => {
    const { type, callbacks } = await open(TENS_AND_ONES);
    type(3);
    const cuts = speech.cancels;
    type(4);
    expect(callbacks.onAnswered).toHaveBeenCalledOnce();
    expect(heardSince(1)).toEqual(['Mấy đơn vị?']);
    expect(speech.cancels).toBe(cuts + 1);
  });

  it('says that the answer is filled in, and what comes next', async () => {
    const { type } = await open(TENS_AND_ONES);
    for (const wrong of [5, 6, 7]) type(wrong);
    expect(speech.last.text).toMatch(/đã điền đáp án rồi.*\. Mấy đơn vị\?$/);
    for (const wrong of [5, 6, 7]) type(wrong);
    expect(speech.last.text).toMatch(/đã điền đáp án rồi[^?]*\.$/);
  });

  it.each([false, true])('is silent once the child goes on (last question: %s)', async (isLast) => {
    const { type, press, callbacks } = await open(TENS_AND_ONES, isLast);
    for (const wrong of [5, 6, 7, 5, 6, 7]) type(wrong);
    const cuts = speech.cancels;
    press(content.querySelector('.daily-next')?.textContent ?? '');
    expect(callbacks.onNext).toHaveBeenCalledOnce();
    expect(speech.cancels).toBe(cuts + 1);
  });

  it('is silent once its page is gone', async () => {
    const { mounted } = await open(TENS_AND_ONES);
    mounted.destroy();
    expect(speech.cancels).toBe(1);
  });
});

describe('a question of grade 3', () => {
  const skills = SKILL_CATALOG.filter((entry) => entry.family !== 'english').map(({ id }) => id);

  it('is not read and has no loudspeaker, whatever its skill', async () => {
    expect(skills.length).toBeGreaterThan(50);
    const voices = vi.spyOn(speech, 'getVoices');
    for (const id of skills) {
      const { press, mounted } = await open(itemForSkill(id, mulberry32(7), 1));
      press('💡 Gợi ý');
      expect(content.outerHTML, id).not.toMatch(/speaker|question-line/);
      expect(story()?.querySelector('button'), id).toBeNull();
      mounted.destroy();
    }
    expect(voices).not.toHaveBeenCalled();
    expect([...speech.words, ...speech.wakes]).toEqual([]);
  });
});
