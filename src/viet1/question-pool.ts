// The closed pool of stages 1–4 and how a run of eight is drawn from it: no question twice in
// a run, and none of the last run again in the next.
import { buildQuestion, choice, firstSyllable, slips, type VietQuestion, WORDS } from './questions';
import { soundName, toneName } from './questions-sound';
import { splitSyllable } from './syllable';
import type { VietWord } from './words';

export type { VietQuestion } from './questions';

const pictured = (stage: number): VietWord[] => (WORDS[stage] ?? []).filter((word) => word.picture);

function matchQuestions(stage: number): VietQuestion[] {
  const words = pictured(stage);
  const questions: VietQuestion[] = [];
  for (let at = 0; at + 2 < words.length; at += 3) {
    const three = words.slice(at, at + 3);
    questions.push({
      id: `viet${stage}-match-${three.map((word) => word.word).join('-')}`,
      stage,
      tier: 1,
      kind: 'match',
      prompt: 'Nối tiếng với tranh.',
      options: [],
      answer: 0,
      pairs: three.map((word) => [word.word, word.picture as string] as const),
    });
  }
  return questions;
}

function fixSpelling(stage: number): VietQuestion[] {
  const wrongInitial: Readonly<Record<string, string>> = {
    k: 'c',
    gh: 'g',
    ngh: 'ng',
    c: 'k',
    g: 'gh',
    ng: 'ngh',
  };
  const questions: VietQuestion[] = [];
  for (const target of WORDS[stage] ?? []) {
    const split = splitSyllable(firstSyllable(target.word));
    const wrong = split && wrongInitial[split.initial];
    if (!split || !wrong) continue;
    const wrongWord = `${wrong}${target.word.slice(split.initial.length)}`;
    questions.push({
      ...choice(stage, 2, 'fix-spelling', `Tiếng nào viết đúng: ${wrongWord}?`, target),
      id: `viet${stage}-fix-spelling-${target.word}`,
    });
  }
  return questions;
}

function stageQuestions(stage: number): VietQuestion[] {
  const words = WORDS[stage] ?? [];
  const questions: VietQuestion[] = [
    ...pictured(stage).map((word) =>
      choice(stage, 1, 'picture-word', 'Tranh này là tiếng nào?', word),
    ),
    ...words.map((word) =>
      buildQuestion(
        stage,
        stage <= 2 ||
          (stage === 3 &&
            !['ia', 'ua', 'ưa'].includes(splitSyllable(firstSyllable(word.word))?.rhyme ?? ''))
          ? 1
          : 2,
        word,
      ),
    ),
    ...words.map((word) => toneName(stage, word)),
    ...words
      .filter((word) => splitSyllable(firstSyllable(word.word))?.initial)
      .map((word) => soundName(stage, word, 'initial')),
    ...words.map((word) => soundName(stage, word, 'rhyme')),
  ];
  if (stage === 2) {
    questions.push(
      ...matchQuestions(stage),
      ...words.map((word) => {
        const split = splitSyllable(firstSyllable(word.word));
        const blanked = split ? `_${word.word.slice(split.initial.length)}` : word.word;
        return {
          ...choice(stage, 2, 'fill-initial', `Điền âm đầu: ${blanked}`, word),
          id: `viet${stage}-fill-initial-${word.word}`,
        };
      }),
      ...pictured(stage).map((word) => ({
        ...choice(stage, 2, 'listen-picture', 'Nghe rồi chọn tranh.', word),
        id: `viet${stage}-listen-picture-${word.word}`,
        spoken: word.word,
        needsVoice: true,
        optionPictures: undefined,
      })),
    );
  }
  if (stage === 3) questions.push(...fixSpelling(stage));
  if (stage === 4) {
    questions.push(
      ...words.map((word, index) => {
        const wrong = slips(stage, word, 1)[0] as string;
        const truthful = index % 2 === 0;
        return {
          id: `viet${stage}-true-false-${word.word}`,
          stage,
          tier: 1 as const,
          kind: 'true-false' as const,
          prompt: 'Đúng hay sai?',
          word: truthful ? word.word : wrong,
          picture: word.picture,
          options: ['✓', '✗'],
          answer: truthful ? 0 : 1,
        };
      }),
      ...words.map((word) => ({
        id: `viet${stage}-order-${word.word}`,
        stage,
        tier: 2 as const,
        kind: 'order' as const,
        prompt: 'Xếp thẻ thành từ.',
        word: word.word,
        picture: word.picture,
        options: [],
        answer: 0,
        tiles: [...word.word.split(' ')].reverse(),
      })),
    );
  }
  return questions;
}

export const VIET_QUESTIONS: readonly VietQuestion[] = [1, 2, 3, 4].flatMap(stageQuestions);

/** Eight questions of one stage, none from the last run. Tiers take turns as they come. */
export function drawVietRun(
  stage: number,
  rng: () => number,
  previous: readonly string[] = [],
): VietQuestion[] {
  const pool = VIET_QUESTIONS.filter(
    (question) => question.stage === stage && !previous.includes(question.id),
  );
  const shuffled = [...pool];
  for (let at = shuffled.length - 1; at > 0; at--) {
    const swap = Math.floor(rng() * (at + 1));
    [shuffled[at], shuffled[swap]] = [shuffled[swap] as VietQuestion, shuffled[at] as VietQuestion];
  }
  return shuffled.slice(0, 8);
}
