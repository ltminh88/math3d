// M5 second situation of fraction-of-set-number (the teacher shares school things):
// the sentence reads back whole, the T2 wrong options are the named traps, and the T3
// "k children" step gets the "k parts" explanations worded for children.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { twa } from '../practice/wrong-answer-strings';
import { fractionItemForSkill } from './fraction-item-for-skill';
import type { FractionItem } from './fraction-scene-types';
import { renderFractionPrompt } from './fraction-strings';

afterEach(() => setLanguage('vi'));

function shareItem(tier: SkillTier): FractionItem {
  for (let seed = 0; seed < 200; seed++) {
    const item = fractionItemForSkill('fraction-of-set-number', mulberry32(seed), tier);
    if (item.story.key === 'shareEqualStory') return item;
  }
  throw new Error(`no share story at tier ${tier}`);
}

describe('M5 fraction situation: the teacher shares equally', () => {
  it('reads back as whole sentences in vi and en', () => {
    const story = { key: 'shareEqualStory', params: { count: 12, item: 'i:pencil', n: 4 } };
    expect(renderFractionPrompt(story)).toBe(
      'Cô giáo có 12 cái bút chì, chia đều cho 4 bạn. Mỗi bạn được 1/4 số đó.',
    );
    expect(renderFractionPrompt({ key: 'askKFriends', params: { k: 3, item: 'i:label' } })).toBe(
      '3 bạn được tất cả mấy cái nhãn vở?',
    );
    setLanguage('en');
    expect(renderFractionPrompt(story)).toBe(
      'The teacher has 12 pencils and shares them equally among 4 children. Each child gets 1/4 of them.',
    );
  });

  it('T2 offers the whole set and the number of children as the wrong answers', () => {
    const item = shareItem(2);
    const step = item.steps[0];
    const count = Number(item.story.params?.count);
    const n = Number(item.story.params?.n);
    expect(step?.kind).toBe('choice');
    if (step?.kind !== 'choice') return;
    const right = step.options.find((o) => o.correct);
    expect(Number(right?.label.params?.n)).toBe(count / n);
    const tags = step.options.filter((o) => !o.correct).map((o) => o.misconception);
    expect(tags).toContain('forget-divide');
    if (n !== count / n) expect(tags).toContain('wrong-denominator');
  });

  it('T3 "k children" wrong answers get the k-parts hints worded for children', () => {
    const item = shareItem(3);
    const count = Number(item.story.params?.count);
    const n = Number(item.story.params?.n);
    const part = count / n;
    const k = Number(item.steps[1]?.prompt.params?.k);
    expect(item.steps[1]?.prompt.key).toBe('askKFriends');
    const explain = (answer: number) =>
      explainWrongAnswer({
        skillId: item.skillId,
        tier: 3,
        item,
        stepIndex: 1,
        answer,
        missNumber: 1,
      });
    if (part !== k * part)
      expect(explain(part)).toEqual({ key: 'fracKFriendsOnePart', params: { k } });
    if (count !== k * part)
      expect(explain(count)).toEqual({ key: 'fracKFriendsWhole', params: { count, k } });
    if (k !== part && k !== k * part && k !== count)
      expect(explain(k)).toEqual({ key: 'fracKFriendsK', params: { k } });
    expect(twa('fracKFriendsOnePart', { k })).toBe(
      `Bạn mới tính phần của một bạn thôi. Bài hỏi ${k} bạn, mình nhân phần một bạn với ${k} nhé.`,
    );
  });
});
