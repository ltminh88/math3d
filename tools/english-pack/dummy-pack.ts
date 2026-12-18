// Dummy book pack for every book, built only from our own placeholder text
// (never book material). It exercises the deploy chain end to end: every
// part, every book, the last stage of each book and the four expansion kinds.
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import type { LocalPackFile, PackBookId, PackStageSource } from './pack-handler';

const PIXEL_SVG = `data:image/svg+xml;base64,${Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="#7a5"/></svg>',
).toString('base64')}`;

const SKILLS = {
  cec: {
    order: 'en-alphabet-order',
    trace: 'en-trace-lower',
    initial: 'en-initial-sound-match',
    listen: 'en-listen-sentence',
    read: null,
  },
  look: {
    order: 'en-look-u1-pattern',
    trace: 'en-look-trace',
    initial: 'en-look-initial-sound-match',
    listen: 'en-look-listen-sentence',
    read: 'en-look-read-answer',
  },
  'look-wb': {
    order: 'en-look-u1-pattern',
    trace: 'en-look-trace',
    initial: 'en-look-initial-sound-match',
    listen: 'en-look-listen-sentence',
    read: 'en-look-read-answer',
  },
  'look-ex': {
    order: 'en-look-u1-pattern',
    trace: 'en-look-trace',
    initial: 'en-look-initial-sound-match',
    listen: 'en-look-listen-sentence',
    read: 'en-look-read-answer',
  },
} as const;

function dummyStage(book: PackBookId, stage: number): PackStageSource {
  const skills = SKILLS[book];
  const tag = `${book} placeholder stage ${stage}`;
  const pic = (n: number) => `${book}-${stage}-dummy${n}`;
  const items: unknown[] = [
    {
      kind: 'order-words',
      skillId: skills.order,
      source: 'pack',
      words: ['Quokka', 'placeholder', 'drifts', `${book}${stage}`],
    },
    { kind: 'trace-letter', skillId: skills.trace, source: 'pack', letter: 'q', case: 'lower' },
    {
      kind: 'same-initial-sound',
      skillId: skills.initial,
      source: 'pack',
      sound: 'z',
      choices: [1, 2, 3, 4, 5, 6].map((n) => ({ word: `zq${n}x`, picture: `img:${pic(n)}` })),
      answers: ['zq1x', 'zq2x'],
    },
    {
      kind: 'listen-choose-sentence',
      skillId: skills.listen,
      source: 'pack',
      sentence: `The ${tag} quokka hums softly.`,
      choices: [`The ${tag} quokka hums softly.`, `The ${tag} quokka naps loudly.`],
    },
  ];
  if (skills.read) {
    items.push({
      kind: 'read-and-answer',
      skillId: skills.read,
      source: 'pack',
      text: [`Zibbet the ${tag} quokka owns a teal kite.`],
      question: 'What color is the placeholder kite?',
      choices: ['teal', 'plum'],
      answer: 'teal',
    });
  }
  if (book === 'look-wb' || book === 'look-ex') {
    items.push({
      kind: 'sentence-builder',
      skillId: 'en-lwb-sentence-builder',
      source: 'pack',
      cards: ['Zibbet', 'hugs', `quokka${stage}`],
      picture: `img:${pic(1)}`,
      showPicture: true,
    });
  }
  const images = Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [pic(n), PIXEL_SVG]));
  return { items, images };
}

/** Dummy pack for one book: stage 1, a middle stage and the book's last stage. */
export function buildDummyPack(book: PackBookId): LocalPackFile {
  const last = ENGLISH_BOOKS[book].stages;
  const stages = [1, Math.ceil(last / 2), last];
  return {
    version: 1,
    book,
    stages: Object.fromEntries(stages.map((s) => [String(s), dummyStage(book, s)])),
  };
}
