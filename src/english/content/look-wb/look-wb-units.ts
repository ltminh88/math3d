// LOOK workbook units: 21 stages — Starter, U1–U12 with a review after each pair, and two
// Starters stages. Stage 1 practises the LOOK Starter words with a fixed round script of
// existing kinds. The other stages have no words or script yet (the workbook's own content
// lands later): each names its LOOK word skills only, so a run there finds no word and
// resolves with nothing played.
import type { EnglishScriptSlot, EnglishSkillId, EnglishUnit } from '../../english-types';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';

const STARTER_SKILLS: readonly EnglishSkillId[] = [
  'en-look-starter-numbers',
  'en-look-starter-colors',
  'en-look-starter-greetings',
];

const STARTER_SCRIPT: readonly EnglishScriptSlot[] = [
  { skillId: 'en-look-starter-numbers', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-colors', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-greetings', kind: 'match-pairs' },
  { skillId: 'en-look-starter-numbers', kind: 'match-pairs' },
  { skillId: 'en-look-starter-colors', kind: 'match-pairs' },
  { skillId: 'en-look-starter-greetings', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-numbers', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-colors', kind: 'listen-pick-picture' },
];

type Shape = Pick<EnglishUnit, 'kind' | 'rounds' | 'block'>;

function wbUnit(
  stage: number,
  title: string,
  skillIds: readonly EnglishSkillId[],
  shape: Shape,
): EnglishUnit {
  return { id: `look-wb-unit-${stage}`, stage, title, skillIds, words: [], items: [], ...shape };
}

const wordsSkill = (unit: number): EnglishSkillId => `en-look-u${unit}-words` as EnglishSkillId;

/** Blocks 1–6: two lesson stages and their review (U1, U2, Ôn tập 1 …). */
function lessonBlocks(): EnglishUnit[] {
  const units: EnglishUnit[] = [];
  for (let block = 1; block <= 6; block++) {
    const first = 2 + (block - 1) * 3;
    const shape = (kind: 'unit' | 'review', rounds: number): Shape => ({
      kind,
      rounds,
      block: `look-wb-${block}`,
    });
    const [odd, even] = [wordsSkill(block * 2 - 1), wordsSkill(block * 2)];
    units.push(wbUnit(first, `U${block * 2 - 1}`, [odd], shape('unit', 8)));
    units.push(wbUnit(first + 1, `U${block * 2}`, [even], shape('unit', 8)));
    units.push(wbUnit(first + 2, `Ôn tập ${block}`, [odd, even], shape('review', 10)));
  }
  return units;
}

/** The 21 workbook stage units, in stage order. */
export const LOOK_WB_UNITS: readonly EnglishUnit[] = [
  {
    id: 'look-wb-unit-1',
    stage: 1,
    title: 'Starter',
    skillIds: STARTER_SKILLS,
    words: LOOK_STARTER_WORDS,
    items: [],
    kind: 'unit',
    rounds: STARTER_SCRIPT.length,
    block: 'look-wb-0',
    script: STARTER_SCRIPT,
  },
  ...lessonBlocks(),
  wbUnit(20, 'Starters 1', STARTER_SKILLS, { kind: 'review', rounds: 8, block: 'look-wb-7' }),
  wbUnit(21, 'Starters 2', STARTER_SKILLS, { kind: 'review', rounds: 8, block: 'look-wb-7' }),
];

/** The workbook unit for a stage (1–21); throws for any other stage. */
export function lookWbUnitForStage(stage: number): EnglishUnit {
  const found = LOOK_WB_UNITS.find((u) => u.stage === stage);
  if (!found) throw new Error(`look-wb unitForStage: no unit for stage ${stage}`);
  return found;
}
