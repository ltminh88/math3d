// Round script of every extra-book stage: the exercise kinds of its book section, shared out
// over the stage's rounds in proportion to how many book items the section holds of each kind
// (every kind at least once), interleaved so one kind rarely follows itself. No slot takes
// more than 4 of 10 rounds (3 of 8): a section that is one long exercise would otherwise play
// as ten near-identical rounds, so the spare rounds take other own-written forms of the same
// unit. Each kind records under the skill that already makes it — the LOOK unit skills and
// the workbook's own — so a pack item of that kind fills the round when a pack is present,
// and the same skill's own generator plays the round from the unit's LOOK content when there
// is none (or the slot's own fallback, where the pack form cannot be generated safely).
import type { EnglishScriptSlot, EnglishSkillId } from '../../english-types';
import { PICTURE_FILL_UNITS } from '../look-wb/look-wb-kind-support';
import { lookWordsSkill } from '../look-wb/look-wb-known-words';
import { lookExStageKinds } from './look-ex-stage-kinds';
import type { LookExStageRow } from './look-ex-stage-table';

const slot = (skillId: EnglishSkillId, kind: EnglishScriptSlot['kind']): EnglishScriptSlot => ({
  skillId,
  kind,
});

const SPELL = slot('en-lwb-spell', 'order-words');
const BUILDER = slot('en-lwb-sentence-builder', 'sentence-builder');
const TRUE_FALSE = slot('en-lwb-true-false', 'true-false');
const FIRST_LETTER = slot('en-look-phonics-initial', 'letter-pick');
const READING = slot('en-look-read-answer', 'read-and-answer');
const SENTENCE_MATCH = slot('en-lwb-sentence-match', 'match-pairs');

/** Stages whose matching exercise is all sentence-to-picture (the rest match words). */
const SENTENCE_MATCH_STAGES: readonly number[] = [2, 17, 25, 27, 29, 35, 47];
/** Stages whose matching exercise mixes word and sentence boards (book items of each). */
const MIXED_MATCH: Readonly<Record<number, { words: number; sentences: number }>> = {
  1: { words: 11, sentences: 3 },
  33: { words: 8, sentences: 4 },
};

/** The LOOK unit a stage's pattern and word rounds draw on (its last word unit). */
const mainUnit = (row: LookExStageRow): number => row.wordUnits[row.wordUnits.length - 1] ?? 0;

const patternSkill = (row: LookExStageRow): EnglishSkillId =>
  mainUnit(row) === 0
    ? 'en-look-starter-pattern'
    : (`en-look-u${mainUnit(row)}-pattern` as EnglishSkillId);

const STARTER_WORD_SKILLS: readonly EnglishSkillId[] = [
  'en-look-starter-greetings',
  'en-look-starter-numbers',
  'en-look-starter-colors',
];

const wordsMatch = (row: LookExStageRow, nth: number): EnglishScriptSlot =>
  mainUnit(row) === 0
    ? slot(STARTER_WORD_SKILLS[nth % STARTER_WORD_SKILLS.length] as EnglishSkillId, 'match-pairs')
    : slot(lookWordsSkill(mainUnit(row)), 'match-pairs');

/**
 * A sentence board before the workbook has taught its sentences (content stage 1) plays own
 * word boards instead; pack sentence boards still fill the slot.
 */
const sentenceMatch = (row: LookExStageRow, nth: number): EnglishScriptSlot =>
  row.contentStage < 2 ? { ...SENTENCE_MATCH, ownFallback: wordsMatch(row, nth) } : SENTENCE_MATCH;

/** Builder rounds before its sentences are taught (content stage 1) play own word boards. */
const builder = (row: LookExStageRow, nth: number): EnglishScriptSlot =>
  row.contentStage < 2 ? { ...BUILDER, ownFallback: wordsMatch(row, nth) } : BUILDER;

/** The slot one book-section kind plays as on this stage (`nth` of `total` repeats). */
function slotFor(row: LookExStageRow, kind: string, nth: number, total: number): EnglishScriptSlot {
  const unit = mainUnit(row);
  switch (kind) {
    case 'match-pairs': {
      if (SENTENCE_MATCH_STAGES.includes(row.stage)) return sentenceMatch(row, nth);
      const mixed = MIXED_MATCH[row.stage];
      if (!mixed) return wordsMatch(row, nth);
      const sentenceRounds = Math.max(
        1,
        Math.round((total * mixed.sentences) / (mixed.words + mixed.sentences)),
      );
      return nth >= total - sentenceRounds ? sentenceMatch(row, nth) : wordsMatch(row, nth);
    }
    case 'listen-pick-picture':
      return slot(lookWordsSkill(unit), 'listen-pick-picture');
    case 'spell-letters':
      return SPELL;
    case 'true-false':
      return TRUE_FALSE;
    case 'fill-pattern': {
      // Every pack fill carries a picture with one right choice. Own picture fills exist
      // only for the units whose wrong words cannot stay true; the other units play own
      // sentence-builder rounds instead of a plain fill.
      const pictureFill: EnglishScriptSlot = {
        skillId: patternSkill(row),
        kind: 'fill-pattern',
        pictureFill: true,
      };
      return PICTURE_FILL_UNITS.includes(unit)
        ? pictureFill
        : { ...pictureFill, ownFallback: row.contentStage < 2 ? wordsMatch(row, nth) : BUILDER };
    }
    case 'order-words':
    case 'sentence-builder':
      return builder(row, nth);
    case 'letter-pick':
      return FIRST_LETTER;
    case 'read-and-answer':
      return READING;
    case 'word-search':
      return slot('en-lwb-word-search', 'word-search');
    case 'color-by-text':
      return slot('en-lwb-color-by-text', 'color-by-text');
    case 'number-pictures':
      return slot('en-lwb-picture-order', 'number-pictures');
    default:
      throw new Error(`look-ex script: no slot for kind ${kind} on stage ${row.stage}`);
  }
}

/** Own-written forms of the stage's unit that take rounds past the per-slot cap. */
function fillerSlots(row: LookExStageRow): EnglishScriptSlot[] {
  const fillers = [wordsMatch(row, 0), SPELL, builder(row, 0), TRUE_FALSE, FIRST_LETTER];
  if (mainUnit(row) >= 1) fillers.push(READING);
  return fillers;
}

const slotKey = (s: EnglishScriptSlot): string => `${s.skillId}/${s.kind}`;

/** Rounds per section kind: proportional to book items, one each, capped; spare rounds spare. */
function roundsPerKind(row: LookExStageRow, cap: number): { rounds: number[]; spare: number } {
  const counts = lookExStageKinds(row.stage).map(([, count]) => count);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const exact = counts.map((count) => (row.rounds * count) / total);
  const rounds = counts.map(() => 1);
  let left = row.rounds - rounds.length;
  while (left > 0) {
    let pick = -1;
    for (let i = 0; i < counts.length; i++) {
      if ((rounds[i] as number) >= cap) continue;
      if (
        pick === -1 ||
        (exact[i] as number) - (rounds[i] as number) >
          (exact[pick] as number) - (rounds[pick] as number)
      )
        pick = i;
    }
    if (pick === -1) break;
    rounds[pick] = (rounds[pick] as number) + 1;
    left -= 1;
  }
  return { rounds, spare: left };
}

export function lookExStageScript(row: LookExStageRow): readonly EnglishScriptSlot[] {
  const cap = row.rounds === 10 ? 4 : 3;
  const { rounds, spare: allocatedSpare } = roundsPerKind(row, cap);
  let spare = allocatedSpare;
  const kinds = lookExStageKinds(row.stage);
  const groups = new Map<string, EnglishScriptSlot[]>();
  const add = (s: EnglishScriptSlot): void => {
    const group = groups.get(slotKey(s)) ?? [];
    group.push(s);
    groups.set(slotKey(s), group);
  };
  kinds.forEach(([kind], i) => {
    for (let nth = 0; nth < (rounds[i] as number); nth++)
      add(slotFor(row, kind, nth, rounds[i] as number));
  });
  // Two section kinds can share one slot (sentence ordering and builder): trim past the cap.
  for (const group of groups.values()) {
    while (group.length > cap) {
      group.pop();
      spare += 1;
    }
  }
  // Spare rounds cycle the unit's other forms, none past the cap.
  const fillers = fillerSlots(row);
  for (let n = 0, added = 0; added < spare; n++) {
    const filler = fillers[n % fillers.length] as EnglishScriptSlot;
    const key = slotKey(filler);
    const already = groups.get(key)?.length ?? 0;
    if (already >= cap) continue;
    add(mainUnit(row) === 0 && filler.kind === 'match-pairs' ? wordsMatch(row, n) : filler);
    added += 1;
  }
  // Interleave: the group with the most rounds left, never the previous group while another waits.
  const script: EnglishScriptSlot[] = [];
  let lastKey = '';
  for (let round = 0; round < row.rounds; round++) {
    let pick = '';
    for (const [key, group] of groups) {
      if (group.length === 0 || key === lastKey) continue;
      if (pick === '' || group.length > (groups.get(pick)?.length ?? 0)) pick = key;
    }
    if (pick === '') pick = [...groups].find(([, group]) => group.length > 0)?.[0] ?? '';
    script.push(groups.get(pick)?.shift() as EnglishScriptSlot);
    lastKey = pick;
  }
  return script;
}
