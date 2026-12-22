// A "find the unknown" story must end with the question it really asks ("Lúc
// đầu Vy có bao nhiêu cây bút sáp?"). "Số còn thiếu là mấy?" belongs to the
// bare equations, which have a ? to fill in; a story has none.
import { afterEach, describe, expect, test } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { renderPromptFor } from '../practice/family-prompt-registry';
import { familyOfSkill, itemForSkill } from '../practice/item-for-skill';

const SKILLS = ['unknown-add-sub-wp', 'unknown-mul-div-wp'];

type Names = { who1: string; who2: string };
/** How each story's question starts and ends, given the names in the story. */
const QUESTIONS: Record<string, (n: Names) => { vi: string[]; en: string[] }> = {
  unknownWpAddFirst: hadAtFirst,
  unknownWpSubFirst: hadAtFirst,
  unknownWpSubPack: hadAtFirst,
  unknownWpSubBags: hadAtFirst,
  unknownWpDivShare: hadAtFirst,
  unknownWpAddSecond: ({ who1, who2 }) => ({
    vi: [`${who2} đã cho ${who1} thêm bao nhiêu `, '?'],
    en: ['How many ', ` did ${who2} give ${who1}?`],
  }),
  unknownWpSubSecond: ({ who1, who2 }) => ({
    vi: [`${who1} đã cho ${who2} bao nhiêu `, '?'],
    en: ['How many ', ` did ${who1} give ${who2}?`],
  }),
  unknownWpMulBoxes: ({ who1 }) => ({
    vi: [`${who1} có bao nhiêu hộp?`, ''],
    en: [`How many boxes does ${who1} have?`, ''],
  }),
  unknownWpMulEach: () => ({
    vi: ['Mỗi hộp đựng bao nhiêu ', '?'],
    en: ['How many ', ' are in each box?'],
  }),
  unknownWpDivBoxes: boxesPacked,
  unknownWpMulSum: boxesPacked,
  unknownWpMulTeacher: boxesPacked,
};

function hadAtFirst({ who1 }: Names) {
  return {
    vi: [`Lúc đầu ${who1} có bao nhiêu `, '?'],
    en: ['How many ', ` did ${who1} have at first?`],
  };
}
function boxesPacked() {
  return { vi: ['Xếp được bao nhiêu hộp?', ''], en: ['How many boxes are filled?', ''] };
}

describe('questions of the find-the-unknown stories', () => {
  afterEach(() => setLanguage('vi'));

  test.each(['vi', 'en'] as const)('every story asks for its own unknown (%s)', (lang) => {
    setLanguage(lang);
    const seen = new Set<string>();
    const wrong = new Set<string>();
    for (const skillId of SKILLS) {
      const render = renderPromptFor(familyOfSkill(skillId));
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 300; seed++) {
          const { story, steps } = itemForSkill(skillId, mulberry32(seed), tier);
          seen.add(story.key);
          const names = {
            who1: String(story.params?.who1 ?? ''),
            who2: String(story.params?.who2 ?? ''),
          };
          const [start, end] = (QUESTIONS[story.key]?.(names)[lang] ?? ['no question', '']) as [
            string,
            string,
          ];
          const last = steps[steps.length - 1];
          const shown = last ? render(last.prompt) : '';
          if (!shown.startsWith(start) || !shown.endsWith(end) || /[{}]/.test(shown))
            wrong.add(`${story.key}: "${shown}"`);
        }
    }
    expect([...wrong].slice(0, 12)).toEqual([]);
    expect([...seen].sort()).toEqual(Object.keys(QUESTIONS).sort());
  });

  test('the bare equations keep their own question', () => {
    for (const skillId of ['unknown-add-sub', 'unknown-mul-div']) {
      const { steps } = itemForSkill(skillId, mulberry32(1), 2);
      const render = renderPromptFor(familyOfSkill(skillId));
      const last = steps[steps.length - 1];
      expect(last && render(last.prompt)).toBe('Số còn thiếu là mấy?');
    }
  });
});
