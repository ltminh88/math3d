// The questions with two groups or things that go away: the numbers a child hears are the numbers of
// the picture, the answer the game takes is the right one, and every story could happen.
import { afterEach, describe, expect, it } from 'vitest';
import { type Language, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { COUNTABLE_THINGS, type CountableThingId } from '../countable-things';
import type { Grade1Item } from '../grade1-item';
import { grade1ItemForSkill } from '../grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1-words';

const TIERS = [1, 2, 3] as const;
const SKILLS = ['g1-join-groups', 'g1-take-some-away', 'g1-picture-story'] as const;
type Skill = (typeof SKILLS)[number];
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);

const deal = (id: Skill, tier: SkillTier): readonly Grade1Item[] =>
  SEEDS.map((seed) => grade1ItemForSkill(id, mulberry32(seed), tier));
const everyItem = (look: (item: Grade1Item, id: Skill, words: string) => void): void => {
  for (const id of SKILLS)
    for (const tier of TIERS)
      for (const item of deal(id, tier)) look(item, id, renderGrade1Prompt(item.story));
};

/** What the picture shows: how many there were, how many came or went. */
function pictured({ scene }: Grade1Item): {
  thing: CountableThingId;
  sign: '+' | '−';
  a: number;
  b: number;
} {
  if (scene?.kind === 'g1-two-groups' && scene.mode === 'join')
    return { thing: scene.thing, sign: '+', a: scene.first, b: scene.second };
  if (scene?.kind === 'g1-take-away')
    return { thing: scene.thing, sign: '−', a: scene.count, b: scene.taken };
  throw new Error(`no such picture: ${scene?.kind}`);
}
const worthOf = (a: number, sign: string, b: number): number => (sign === '+' ? a + b : a - b);

const labels = (item: Grade1Item): readonly { text: string; correct: boolean }[] => {
  const step = item.steps[0];
  if (step?.kind !== 'choice') return [];
  return step.options.map((o) => ({ text: renderGrade1Prompt(o.label), correct: o.correct }));
};
const asksForASum = (item: Grade1Item): boolean => labels(item).some((o) => o.text.includes(' '));

afterEach(() => setLanguage('vi'));

describe('questions about two groups and about things that go away', () => {
  it('say the numbers of their picture, in its order', () => {
    everyItem((item, id, words) => {
      const { a, b } = pictured(item);
      const said = (words.match(/\d+/g) ?? []).map(Number);
      const where = `${id}: ${words}`;
      // Only the question that shows a picture and nothing else says no numbers.
      if (said.length === 0) expect(asksForASum(item), where).toBe(true);
      else expect(said, where).toEqual([a, b]);
    });
  });

  it('take the right answer, typed or on a button', () => {
    everyItem((item, id, words) => {
      const { a, sign, b } = pictured(item);
      const worth = worthOf(a, sign, b);
      const where = `${id}: ${words}`;
      const step = item.steps[0];
      if (step?.kind === 'number') return expect(step.answer, where).toBe(worth);
      const right = labels(item).filter((o) => o.correct);
      expect(right.length, where).toBe(1);
      const expected = asksForASum(item) ? `${a} ${sign} ${b}` : String(worth);
      expect(right[0]?.text, where).toBe(expected);
    });
  });

  it('offer three answers wherever there is something to choose', () => {
    everyItem((item, id, words) => {
      if (item.steps[0]?.kind === 'choice')
        expect(labels(item).length, `${id}: ${words} ${JSON.stringify(pictured(item))}`).toBe(3);
    });
  });

  it('offer no second answer that is also right', () => {
    everyItem((item, id, words) => {
      if (!asksForASum(item)) return;
      const { a, sign, b } = pictured(item);
      for (const { text, correct } of labels(item)) {
        if (correct) continue;
        const [first, other, second] = text.split(' ');
        const where = `${id}: ${words} ${text}`;
        expect(worthOf(Number(first), other as string, Number(second)), where).not.toBe(
          worthOf(a, sign, b),
        );
        if (sign === '+') continue;
        // Of 7 things 2 leave: 5 + 2 and 7 − 5 would describe that picture as well.
        const [rest, gone] = [String(a - b), String(b)];
        if (other === '+') expect([first, second].sort(), where).not.toEqual([rest, gone].sort());
        else expect(text, where).not.toBe(`${a} − ${rest}`);
      }
    });
  });

  it('offer the slips of a child: the other sign, a number of the question, one more or less', () => {
    const wrong = (id: Skill, tier: SkillTier, sum: boolean) =>
      deal(id, tier)
        .filter((item) => labels(item).length > 0 && asksForASum(item) === sum)
        .map((item) => ({ ...pictured(item), texts: labels(item).filter((o) => !o.correct) }));
    for (const { a, b, sign, texts } of wrong('g1-join-groups', 1, false)) {
      const near = [a + b - 1, a + b + 1, a, b].map(String);
      expect(sign).toBe('+');
      expect(texts.some((o) => near.includes(o.text))).toBe(true);
    }
    for (const { a, b, texts } of wrong('g1-take-some-away', 3, true)) {
      if (a + b > 10) continue;
      expect(texts.map((o) => o.text)).toContain(`${a} + ${b}`);
    }
  });

  it('never take a whole group of none, and take everything away only now and then', () => {
    let gone = 0;
    let all = 0;
    everyItem((item, id, words) => {
      const { a, sign, b } = pictured(item);
      expect(a, `${id}: ${words}`).toBeGreaterThanOrEqual(1);
      expect(b, `${id}: ${words}`).toBeGreaterThanOrEqual(1);
      if (sign === '+') return expect(a + b, words).toBeLessThanOrEqual(10);
      expect(b, words).toBeLessThanOrEqual(a);
      all += 1;
      if (a === b) gone += 1;
    });
    expect(gone / all).toBeGreaterThan(0.02);
    expect(gone / all).toBeLessThan(0.15);
  });

  it('come with a larger number at the last step', () => {
    const mean = (tier: SkillTier): number => {
      const totals = deal('g1-join-groups', tier).map((item) => {
        const { a, b } = pictured(item);
        return a + b;
      });
      return totals.reduce((sum, n) => sum + n, 0) / totals.length;
    };
    expect(mean(3)).toBeGreaterThan(mean(1) + 0.8);
  });

  it('strew the things only from the second step on', () => {
    for (const id of SKILLS) {
      const seeded = (tier: SkillTier) =>
        deal(id, tier).filter((item) => 'seed' in (item.scene ?? {}));
      expect(seeded(1)).toEqual([]);
      expect(seeded(2).length).toBe(SEEDS.length);
    }
  });
});

describe('the forms a stage asks in', () => {
  const share = (id: Skill, tier: SkillTier, form: (item: Grade1Item) => boolean): number =>
    deal(id, tier).filter(form).length / SEEDS.length;
  const typed = (item: Grade1Item): boolean => item.steps[0]?.kind === 'number';

  it.each(['g1-join-groups', 'g1-take-some-away'] as const)(
    '%s: numbers to choose, then to type, then the sum itself',
    (id) => {
      expect(share(id, 1, typed)).toBe(0);
      expect(share(id, 1, asksForASum)).toBe(0);
      for (const tier of [2, 3] as const) {
        expect(share(id, tier, typed)).toBeGreaterThan(0.3);
        expect(share(id, tier, asksForASum)).toBeGreaterThan(0.3);
        expect(share(id, tier, typed) + share(id, tier, asksForASum)).toBe(1);
      }
    },
  );

  it('a story is typed at first; later the picture alone asks for its sum', () => {
    expect(share('g1-picture-story', 1, typed)).toBe(1);
    expect(share('g1-picture-story', 2, asksForASum)).toBeGreaterThan(0.3);
    expect(share('g1-picture-story', 3, asksForASum)).toBeGreaterThan(0.4);
  });

  it('a story adds about as often as it takes away', () => {
    for (const tier of TIERS) {
      const adds = share('g1-picture-story', tier, (item) => pictured(item).sign === '+');
      expect(adds, `step ${tier}`).toBeGreaterThan(0.4);
      expect(adds, `step ${tier}`).toBeLessThan(0.65);
    }
  });
});

/** What a thing may do in a story, told by the words of the story. */
const MAY: Readonly<Record<Language, readonly (readonly [RegExp, readonly CountableThingId[]])[]>> =
  {
    vi: [
      [/bay (đi|tới)/, ['bee', 'butterfly', 'bird']],
      [/[Tt]rên cây/, ['bird']],
      [/[Tt]rong vườn/, ['bee', 'butterfly']],
      [/bay mất|mua thêm/, ['balloon']],
      [/bơi/, ['fish']],
      [/chạy (đi|tới)/, ['rabbit', 'cat', 'dog', 'car']],
      [/bãi cỏ/, ['rabbit', 'cat', 'dog']],
      [/[Bb]ãi xe/, ['car']],
      [/[Tt]rong rổ/, ['apple', 'orange', 'banana', 'strawberry', 'carrot', 'ball']],
      [/[Tt]rong lọ/, ['flower']],
      [/lấy (đi|ra)/, ['apple', 'orange', 'banana', 'strawberry', 'carrot', 'ball', 'flower']],
    ],
    en: [
      [/flew (away|in)/, ['bee', 'butterfly', 'bird', 'balloon']],
      [/\btree\b/, ['bird']],
      [/garden/, ['bee', 'butterfly']],
      [/swam/, ['fish']],
      [/\bran\b/, ['rabbit', 'cat', 'dog']],
      [/drove/, ['car']],
      [/basket/, ['apple', 'orange', 'banana', 'strawberry', 'carrot', 'ball']],
      [/vase/, ['flower']],
    ],
  };

describe('the stories', () => {
  it.each(['vi', 'en'] as const)('let things do only what they do (%s)', (language) => {
    setLanguage(language);
    everyItem((item, id, words) => {
      const { thing } = pictured(item);
      for (const [pattern, things] of MAY[language])
        if (pattern.test(words)) expect(things, `${id}: ${words}`).toContain(thing);
    });
  });

  it('let every one of these happen', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      const told: string[] = [];
      everyItem((_item, _id, words) => told.push(words));
      for (const [pattern] of MAY[language])
        expect(
          told.some((words) => pattern.test(words)),
          String(pattern),
        ).toBe(true);
    }
  });

  it('count each thing with its own word: "con", "quả", "bông"', () => {
    everyItem((item, id, words) => {
      const counter = COUNTABLE_THINGS[pictured(item).thing].vi.split(' ')[0] as string;
      const asked = words.match(/mấy (\p{L}+)\?/u);
      if (asked) expect(asked[1], `${id}: ${words}`).toBe(counter);
      const second = words.match(/\d+[^\d]*\d+ (\p{L}+)/u);
      if (second) expect(second[1], `${id}: ${words}`).toBe(counter);
    });
  });

  it('are plain English for one thing and for many', () => {
    setLanguage('en');
    everyItem((_item, id, words) => {
      const where = `${id}: ${words}`;
      expect(words, where).not.toMatch(/\b1 [a-z]+s\b(?! (flew|swam|ran|drove))/);
      expect(words, where).not.toMatch(/were 1\b|[tc]:|\{|\}/);
      expect(words.length, where).toBeLessThanOrEqual(85);
    });
  });
});
