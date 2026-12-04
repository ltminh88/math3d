// Picture fill (LOOK workbook, pure): a LOOK unit pattern sentence with its last word blank, like
// the plain fill, but each option shows its LOOK picture beside the word and a prompt picture shows
// the answer, so the child can read the one right word off the pictures. Only sentences whose
// blank word has a picture take part, and no two options show equal or look-alike pictures.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_PATTERN_SENTENCES, lookBlankWord } from '../../content/look/look-patterns';
import { lookWordByName } from '../../content/look/look-units';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import type { EnglishItem, EnglishSkillId } from '../../english-types';

/** U3 is left out (every job looks alike) and U11 too (its sentences deny what the picture shows). */
export const PICTURE_FILL_UNITS: readonly number[] = [1, 2, 4, 5, 6, 7, 8, 9, 10, 12];

/** The bank word a blank stands for: itself, or its singular ("shops" → "shop"). */
const bankWord = (word: string): string => (lookWordByName(word) ? word : word.replace(/s$/, ''));

const pictureOf = (word: string): string | null => lookWordByName(bankWord(word))?.picture ?? null;

export function pictureFillItem(skillId: EnglishSkillId, tier: SkillTier, rng: Rng): EnglishItem {
  const unitMatch = /^en-look-u(\d+)-pattern$/.exec(skillId);
  const unitNumber = Number(unitMatch?.[1]);
  const bank = PICTURE_FILL_UNITS.includes(unitNumber)
    ? LOOK_PATTERN_SENTENCES[unitNumber]
    : undefined;
  const pictured = (bank ?? []).filter((s) => pictureOf(lookBlankWord(s)) !== null);
  if (pictured.length === 0) throw new Error(`picture fill: no pictured sentence for ${skillId}`);
  const picked = pick(rng, pictured);
  const keyWord = lookBlankWord(picked);
  const size = tier === 1 ? 2 : 3;
  const others = [...new Set(pictured.map(lookBlankWord))].filter((w) => w !== keyWord);
  const chosen = [keyWord];
  for (const word of shuffle(rng, others)) {
    if (chosen.length === size) break;
    const clashes = chosen.some(
      (c) => lookAlike(bankWord(c), bankWord(word)) || pictureOf(c) === pictureOf(word),
    );
    if (!clashes) chosen.push(word);
  }
  if (chosen.length < size)
    throw new Error(`picture fill: too few distinct pictures in ${skillId}`);
  const options = shuffle(rng, chosen);
  return {
    kind: 'fill-pattern',
    skillId,
    source: 'own',
    sentence: [...picked.words],
    blankIndex: picked.words.length - 1,
    options,
    optionPictures: options.map((option) => pictureOf(option) as string),
    picture: pictureOf(keyWord) as string,
    question: picked.question,
  };
}
