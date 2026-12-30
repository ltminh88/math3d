// A solver for Vietnamese questions: it answers each question the way a child must, from
// what the child sees and hears alone — the story drawn out as words in Vietnamese and in
// English, the picture, the words on the buttons and cards, and the word the speaker reads.
// It never reads `item.word` or `item.kind` to find the answer, and it splits a syllable
// with the hand-written tables below, never `splitSyllable`, so a generator that puts
// `correct` on a wrong button, reads a wrong word aloud, names a wrong rhyme or tone in
// the story, drops the tone from a blank, shows a picture that is not the word's, or lets
// another name of the picture stand as a wrong button turns this file red. The word table
// and the ordering-sentence table are its dictionary, as they are the child's vocabulary;
// the blocked syllables and the sounds read the same in some region are written out by
// hand here, not imported, so taking the sound part out of the production check is caught
// too. Stages 5–24 reuse this file: widen the sweep and the dictionary, keep the solver.
import { ORDER_SENTENCES } from './order-sentences';
import type { VietItem } from './viet-generators';
import { renderVietPrompt } from './viet-strings';
import { wordsUpTo } from './words';

/** Tone names in tone order, as a child meets them on the cards. */
const TONE_NAMES = ['không dấu', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng'] as const;
type ToneName = (typeof TONE_NAMES)[number];

/** Each vowel family in tone order: không dấu, huyền, sắc, hỏi, ngã, nặng. */
const VOWEL_FAMILIES =
  'aàáảãạ ăằắẳẵặ âầấẩẫậ eèéẻẽẹ êềếểễệ iìíỉĩị oòóỏõọ ôồốổỗộ ơờớởỡợ uùúủũụ ưừứửữự yỳýỷỹỵ'.split(' ');
const PLAIN = new Map<string, { base: string; tone: ToneName }>();
for (const family of VOWEL_FAMILIES)
  [...family].forEach((letter, at) => {
    const tone = TONE_NAMES[at];
    if (tone) PLAIN.set(letter, { base: family[0] as string, tone });
  });
const VOWELS = new Set(VOWEL_FAMILIES.map((family) => family[0]));
const INITIALS = 'ngh ng nh ch kh gh gi ph qu th tr b c d đ g h k l m n p r s t v x'.split(' ');

interface Parts {
  readonly initial: string;
  readonly rhyme: string;
  readonly tone: ToneName;
}

/** One syllable split by hand into first sound, rhyme and tone name. */
function splitByHand(syllable: string): Parts | undefined {
  const written = syllable.normalize('NFC').toLowerCase().trim();
  if (!written || written.includes(' ')) return undefined;
  let tone: ToneName = 'không dấu';
  let plain = '';
  for (const letter of written) {
    const found = PLAIN.get(letter);
    plain += found?.base ?? letter;
    if (found && found.tone !== 'không dấu') tone = found.tone;
  }
  const hasVowel = (text: string): boolean => [...text].some((letter) => VOWELS.has(letter));
  if (plain === 'y' || plain.startsWith('yê')) return { initial: '', rhyme: plain, tone };
  for (const initial of INITIALS) {
    if (!plain.startsWith(initial)) continue;
    let rhyme = plain.slice(initial.length);
    if (initial === 'qu' && rhyme.startsWith('y') && rhyme.length > 1) rhyme = `u${rhyme}`;
    if (initial === 'gi' && (!hasVowel(rhyme) || rhyme.startsWith('ê'))) rhyme = `i${rhyme}`;
    if (hasVowel(rhyme)) return { initial, rhyme, tone };
  }
  return hasVowel(plain) ? { initial: '', rhyme: plain, tone } : undefined;
}

/** Three parts joined by hand into the written syllable. */
function joinByHand(initial: string, rhyme: string, tone: ToneName): string {
  const letters = [...rhyme];
  const vowels = letters.flatMap((letter, at) => (VOWELS.has(letter) ? [at] : []));
  const marked = vowels.filter((at) => 'ăâêôơư'.includes(letters[at] as string));
  const pair = letters.slice(vowels[0], (vowels[1] ?? 0) + 1).join('');
  const at =
    marked.at(-1) ??
    (/[^aeiouyăâêôơư]$/.test(rhyme)
      ? vowels.at(-1)
      : ['oa', 'oe', 'uy'].includes(pair)
        ? vowels[1]
        : vowels[0]);
  if (at !== undefined) {
    const family = VOWEL_FAMILIES.find((one) => one[0] === letters[at]) as string;
    letters[at] = [...family][TONE_NAMES.indexOf(tone)] as string;
  }
  const toned = letters.join('');
  if (initial === 'gi' && rhyme.startsWith('i')) return `g${toned}`;
  if (initial === 'qu' && rhyme.startsWith('uy')) return `q${toned}`;
  return `${initial}${toned}`;
}

/** First sounds read the same in some region, written by hand. */
const SAME_SOUND: readonly (readonly string[])[] = [
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd', 'r', 'v'],
  ['tr', 'ch'],
  ['s', 'x'],
  ['l', 'n'],
];
const initialsAlike = (a: string, b: string): boolean =>
  a === b || SAME_SOUND.some((group) => group.includes(a) && group.includes(b));
const tonesAlike = (a: ToneName, b: ToneName): boolean =>
  a === b || (['hỏi', 'ngã'].includes(a) && ['hỏi', 'ngã'].includes(b));
const rhymesAlike = (a: string, b: string): boolean =>
  a === b || (a === 'y' && b === 'i') || (a === 'i' && b === 'y');

/** Two different words read aloud the same somewhere in the country. */
function soundAlike(a: string, b: string): boolean {
  if (a === b) return false;
  const left = a.split(' ');
  const right = b.split(' ');
  return (
    left.length === right.length &&
    left.every((syllable, at) => {
      const one = splitByHand(syllable);
      const two = splitByHand(right[at] as string);
      return Boolean(
        one &&
          two &&
          initialsAlike(one.initial, two.initial) &&
          rhymesAlike(one.rhyme, two.rhyme) &&
          tonesAlike(one.tone, two.tone),
      );
    })
  );
}

/** A whole sentence stands printed as in a book, with a capital and a full stop; gives back
 * its words as the table has them. */
function readPrinted(shown: string, where: string): string {
  const first = shown.charAt(0);
  check(/[^.]\.$/.test(shown), `${where}: no single full stop after “${shown}”`);
  check(first === first.toUpperCase(), `${where}: no capital letter in “${shown}”`);
  return `${first.toLowerCase()}${shown.slice(1, -1)}`;
}

/** Two sentences read the same somewhere, by hand: syllable by syllable. */
function sentencesAlikeByHand(a: string, b: string): boolean {
  if (a === b) return false;
  if (soundAlike(a, b)) return true;
  const left = a.split(' ');
  const right = b.split(' ');
  return (
    left.length === right.length &&
    left.every((syllable, at) => {
      if (syllable === right[at]) return true;
      const one = splitByHand(syllable);
      const two = splitByHand(right[at] as string);
      return Boolean(
        one &&
          two &&
          initialsAlike(one.initial, two.initial) &&
          tonesAlike(one.tone, two.tone) &&
          rhymeGroupsAlike(one.rhyme, two.rhyme),
      );
    })
  );
}

/** Syllables that must never reach a child, already named in the code, written by hand. */
const BLOCKED_BY_HAND = new Set(
  (
    'buồi cặc cặt cu dái địt đéo đĩ điếm lồn mu vú đụ đù chịch xoạc nứng dâm tục bậy hiếp ' +
    'cứt đái ỉa tè són rặn bô xí khắm ngu đần ngốc dốt khờ dại khùng điên què chột điếc câm ' +
    'lùn béo mập gầy xấu lười nhát hèn lé sứt thọt cụt mù đui chết giết mộ ma quỷ tù phò mọi mán khựa'
  ).split(' '),
);

/** Blocked by spelling or by sound: hỏi = ngã, the first-sound groups above except l/n
 * (joining those would ban an everyday word), and the rhymes y and i read the same. */
function blockedByHand(syllable: string): boolean {
  const written = syllable.normalize('NFC').toLowerCase();
  if (BLOCKED_BY_HAND.has(written)) return true;
  const parts = splitByHand(written);
  if (!parts) return false;
  const group = SAME_SOUND.find((one) => one.includes(parts.initial));
  const initials = group && !group.includes('l') ? group : [parts.initial];
  const tones: ToneName[] =
    parts.tone === 'hỏi' || parts.tone === 'ngã' ? ['hỏi', 'ngã'] : [parts.tone];
  const rhymes = parts.rhyme === 'y' || parts.rhyme === 'i' ? ['y', 'i'] : [parts.rhyme];
  return initials.some((initial) =>
    tones.some((tone) =>
      rhymes.some((rhyme) => BLOCKED_BY_HAND.has(joinByHand(initial, rhyme, tone))),
    ),
  );
}

/** The dictionary: every name each picture can be called, from the word table. */
const NAMES_BY_PICTURE = new Map<string, Set<string>>();
for (const entry of wordsUpTo(8)) {
  if (!entry.picture) continue;
  const names = NAMES_BY_PICTURE.get(entry.picture) ?? new Set<string>();
  names.add(entry.word);
  for (const also of entry.alsoCalled ?? []) names.add(also);
  NAMES_BY_PICTURE.set(entry.picture, names);
}
const namesOf = (picture: string): ReadonlySet<string> =>
  NAMES_BY_PICTURE.get(picture) ?? new Set();

/** Rhymes read the same in one region, written by hand: a listening question and the
 * wrong button of a picture question never hold two of one group. */
const RHYME_SAME_SOUND: readonly (readonly string[])[] = [
  ['an', 'ang'],
  ['ăn', 'ăng', 'anh'],
  ['ân', 'âng'],
  ['un', 'ung'],
  ['ưn', 'ưng'],
  ['in', 'inh'],
  ['ên', 'ênh'],
  ['at', 'ac'],
  ['ăt', 'ăc', 'ach'],
  ['ât', 'âc'],
  ['ut', 'uc'],
  ['ưt', 'ưc'],
  ['it', 'ich'],
  ['êt', 'êch'],
  ['iu', 'ưu'],
  ['i', 'y'],
  ['ôm', 'ơm'],
  ['ôp', 'ơp'],
  ['iên', 'iêng'],
  ['uôn', 'uông'],
  ['ươn', 'ương'],
  ['iêt', 'iêc'],
  ['uôt', 'uôc'],
  ['ươt', 'ươc'],
  ['iêm', 'im'],
  ['iêp', 'ip'],
  ['iêu', 'yêu', 'iu', 'ươu', 'ưu'],
  ['uôm', 'um'],
  ['uôi', 'ui'],
  ['ươm', 'ưm'],
  ['ươp', 'ưp'],
  ['ươi', 'ưi'],
];
const rhymeGroupsAlike = (a: string, b: string): boolean =>
  a !== b && RHYME_SAME_SOUND.some((group) => group.includes(a) && group.includes(b));

/** The vowel group of a rhyme by hand: a ă â, o ô ơ, e ê, u ư, and i with y. */
function vowelGroup(rhyme: string): string {
  const vowel = [...rhyme].find((letter) => 'aăâeêioôơuưy'.includes(letter)) ?? '';
  for (const group of ['aăâ', 'oôơ', 'eê', 'uư', 'iy']) if (group.includes(vowel)) return group;
  return vowel;
}

function check(holds: boolean, what: string): void {
  if (!holds) throw new Error(what);
}
const TABLE_WORDS = new Set(wordsUpTo(8).map((entry) => entry.word));

function checkShownClean(text: string, where: string): void {
  // A whole word of the table may stand even when one syllable reads like a blocked one.
  if (TABLE_WORDS.has(text)) return;
  for (const syllable of text.split(' ').filter(Boolean))
    check(!blockedByHand(syllable), `${where}: blocked syllable shown: ${syllable}`);
}

export type Form =
  | 'picture-word'
  | 'picture-word-tone'
  | 'word-picture'
  | 'build'
  | 'split'
  | 'fill-initial'
  | 'listen-picture'
  | 'fix-spelling'
  | 'find-initial'
  | 'find-rhyme'
  | 'find-tone'
  | 'true-false'
  | 'order'
  | 'match'
  | 'listen-word'
  | 'fill-rhyme'
  | 'order-word'
  | 'fill-last'
  | 'fix-final'
  | 'fill-word'
  | 'match-sentence'
  | 'listen-sentence'
  | 'fix-sentence'
  | 'sentence-picture'
  | 'sentence-true-false'
  | 'picture-sentence'
  | 'match-halves'
  | 'right-deed'
  | 'deed-true-false'
  | 'passage-picture'
  | 'passage-question'
  | 'passage-idea'
  | 'passage-true-false'
  | 'passage-events'
  | 'find-in-sentence'
  | 'match-job'
  | 'proper-name'
  | 'passage-pair'
  | 'find-in-passage'
  | 'passage-gap'
  | 'passage-about'
  | 'passage-ending';

/** The form of a question and what it asks about, read off the story as drawn in words. */
function readStory(story: string): { form: Form; asked: string } {
  const exact: readonly (readonly [string, Form])[] = [
    ['Nhìn tranh, chọn từ đúng.', 'picture-word'],
    ['Look at the picture and choose the right word.', 'picture-word'],
    ['Nhìn tranh, chọn từ đúng dấu.', 'picture-word-tone'],
    ['Look at the picture and choose the word with the right tone.', 'picture-word-tone'],
    ['Nhìn tranh, ghép tiếng đúng.', 'build'],
    ['Look at the picture and build the right syllable.', 'build'],
    ['Nghe từ được đọc, chọn tranh đúng.', 'listen-picture'],
    ['Listen to the word and choose the right picture.', 'listen-picture'],
    ['Nhìn tranh, chọn cách viết đúng.', 'fix-spelling'],
    ['Look at the picture and choose the right spelling.', 'fix-spelling'],
    ['Tiếng nào không có dấu thanh?', 'find-tone'],
    ['Which syllable has no tone mark?', 'find-tone'],
    ['Từ này có đúng với tranh không?', 'true-false'],
    ['Does this word match the picture?', 'true-false'],
    ['Nhìn tranh, xếp các thẻ thành câu đúng.', 'order'],
    ['Look at the picture and put the cards into the right sentence.', 'order'],
    ['Xếp các thẻ thành câu đúng.', 'order'],
    ['Put the cards into the right sentence.', 'order'],
    ['Câu này có đúng với tranh không?', 'sentence-true-false'],
    ['Does this sentence match the picture?', 'sentence-true-false'],
    ['Nhìn tranh, chọn câu đúng.', 'picture-sentence'],
    ['Look at the picture and choose the right sentence.', 'picture-sentence'],
    ['Nối người với nơi làm việc.', 'match-job'],
    ['Match each person to where they work.', 'match-job'],
    ['Nối hai nửa thành câu đúng.', 'match-halves'],
    ['Match the halves to make sentences.', 'match-halves'],
    ['Việc nào nên làm?', 'right-deed'],
    ['Which is the right thing to do?', 'right-deed'],
    ['Việc nào không nên làm?', 'right-deed'],
    ['Which is the wrong thing to do?', 'right-deed'],
    ['Làm thế này đúng hay sai?', 'deed-true-false'],
    ['Is this the right thing to do?', 'deed-true-false'],
    ['Nối tiếng với tranh đúng.', 'match'],
    ['Match each word to its picture.', 'match'],
    ['Nối vần với tranh đúng.', 'match'],
    ['Nối câu với tranh đúng.', 'match-sentence'],
    ['Match each sentence to its picture.', 'match-sentence'],
    ['Nghe câu được đọc, chọn tranh đúng.', 'listen-sentence'],
    ['Listen to the sentence and choose the right picture.', 'listen-sentence'],
    ['Match each rhyme to its picture.', 'match'],
    ['Nhìn tranh, chọn từ viết đúng.', 'fix-final'],
    ['Look at the picture and choose the word written right.', 'fix-final'],
    ['Nghe từ được đọc, chọn tiếng đúng.', 'listen-word'],
    ['Listen to the word and choose the right syllable.', 'listen-word'],
    ['Nhìn tranh, xếp hai tiếng thành từ đúng.', 'order-word'],
    ['Look at the picture and put the two syllables in order.', 'order-word'],
  ];
  for (const [text, form] of exact)
    if (story === text) return { form, asked: form === 'find-tone' ? 'không dấu' : '' };
  const patterns: readonly (readonly [RegExp, Form])[] = [
    [/^Đọc từ này, chọn tranh đúng: (.+)$/, 'word-picture'],
    [/^Read this word and choose the right picture: (.+)$/, 'word-picture'],
    [/^Tách tiếng này: (.+)$/, 'split'],
    [/^Split this syllable: (.+)$/, 'split'],
    [/^Nhìn tranh, chọn âm đầu còn thiếu: (.+)$/, 'fill-initial'],
    [/^Look at the picture and choose the missing first sound: (.+)$/, 'fill-initial'],
    [/^Nhìn tranh, chọn tiếng cuối còn thiếu: (.+)$/, 'fill-last'],
    [/^Look at the picture and choose the missing last syllable: (.+)$/, 'fill-last'],
    [/^Nhìn tranh, chọn vần còn thiếu: (.+)$/, 'fill-rhyme'],
    [/^Look at the picture and choose the missing rhyme: (.+)$/, 'fill-rhyme'],
    [/^Tiếng nào bắt đầu bằng âm (.+)\?$/, 'find-initial'],
    [/^Which syllable begins with the sound (.+)\?$/, 'find-initial'],
    [/^Tiếng nào có vần (.+)\?$/, 'find-rhyme'],
    [/^Which syllable has the rhyme (.+)\?$/, 'find-rhyme'],
    [/^Từ nào có vần (.+)\?$/, 'find-rhyme'],
    [/^Which word has the rhyme (.+)\?$/, 'find-rhyme'],
    [/^Đọc câu này, chọn tranh đúng: (.+)$/, 'sentence-picture'],
    [/^Read this sentence and choose the right picture: (.+)$/, 'sentence-picture'],
    [/^Câu này sai một từ, chọn từ đúng: (.+)$/, 'fix-sentence'],
    [/^One word in this sentence is wrong\. Choose the right one: (.+)$/, 'fix-sentence'],
    [/^Nhìn tranh, chọn từ còn thiếu: (.+)$/, 'fill-word'],
    [/^Look at the picture and choose the missing word: (.+)$/, 'fill-word'],
    [/^Chọn từ còn thiếu: (.+)$/, 'fill-word'],
    [/^Choose the missing word: (.+)$/, 'fill-word'],
    [/^Đọc bài, chọn tranh đúng: (.+)$/, 'passage-picture'],
    [/^Read this and choose the right picture: (.+)$/, 'passage-picture'],
    [/^Đọc bài rồi trả lời: (.+)$/, 'passage-question'],
    [/^Read this, then answer: (.+)$/, 'passage-question'],
    [/^Đọc bài rồi xếp thẻ: (.+)$/, 'passage-events'],
    [/^Read this, then order the cards: (.+)$/, 'passage-events'],
    [/^Chọn từ còn thiếu trong bài: (.+)$/, 'passage-gap'],
    [/^Choose the missing word: (.+)$/, 'passage-gap'],
    [/^Đọc bài rồi chọn câu cuối: (.+)$/, 'passage-ending'],
    [/^Read this, then choose the last sentence: (.+)$/, 'passage-ending'],
    [/^Chọn cách viết đúng tên riêng: (.+)$/, 'proper-name'],
    [/^Choose the right way to write the name: (.+)$/, 'proper-name'],
    [/^Tiếng nào có dấu (.+)\?$/, 'find-tone'],
    [/^Which syllable has the (.+) tone\?$/, 'find-tone'],
  ];
  const gapInEnglish = story.match(/^Choose the missing word: (.+\. .+)$/);
  if (gapInEnglish) return { form: 'passage-gap', asked: gapInEnglish[1] as string };
  const findIn = story.match(
    /^(?:Tìm tiếng có vần|Find the syllable with the rhyme) (.+?) (?:trong câu:|in this sentence:) (.+)$/,
  );
  if (findIn) return { form: 'find-in-sentence', asked: `${findIn[1]}\n${findIn[2]}` };
  const findInText = story.match(
    /^(?:Tìm tiếng có vần|Find the syllable with the rhyme) (.+?) (?:trong bài:|in this text:) (.+)$/,
  );
  if (findInText) return { form: 'find-in-passage', asked: `${findInText[1]}\n${findInText[2]}` };
  for (const [pattern, form] of patterns) {
    const found = story.match(pattern);
    if (found) return { form, asked: found[1] as string };
  }
  throw new Error(`story the solver cannot read: ${story}`);
}

const picturesOf = (item: VietItem): readonly string[] =>
  item.scene?.kind === 'g1-word-picture' ? item.scene.pictures : [];

/** Solves one question from what the child sees and hears; returns its form. */
export interface SolverSentence {
  readonly cards: readonly string[];
  readonly pictures?: readonly [string, string];
  readonly asked?: string;
  readonly wrong?: readonly [string, string];
  readonly cut?: number;
  readonly alsoTakes?: readonly string[];
  readonly good?: boolean;
  readonly about?: string;
  readonly seen?: { readonly right: string; readonly wrong: readonly [string, string] };
}

export interface SolverPassage {
  readonly sentences: readonly string[];
  readonly pictures?: readonly [string, string];
  readonly questions?: readonly {
    readonly ask: string;
    readonly right: string;
    readonly wrong: readonly [string, string];
  }[];
  readonly idea?: { readonly right: string; readonly wrong: readonly [string, string] };
  readonly events?: readonly string[];
  readonly says?: { readonly right: string; readonly wrong: string };
  readonly about?: { readonly right: string; readonly wrong: readonly [string, string] };
  readonly gap?: { readonly word: string; readonly wrong: readonly [string, string] };
  readonly endings?: readonly [string, string];
}

export interface SolverJob {
  readonly job: string;
  readonly place: string;
  readonly alsoAt?: readonly string[];
}

export function solve(
  item: VietItem,
  dictionary: readonly { word: string; picture?: string; alsoCalled?: readonly string[] }[] = [],
  sentences: readonly SolverSentence[] = [],
  tables: { passages?: readonly SolverPassage[]; jobs?: readonly SolverJob[] } = {},
): Form {
  const story = renderVietPrompt(item.story);
  check(!/\{\w+\}/.test(story), `unfilled story: ${story}`);
  const read = readStory(story);
  const asked = read.asked;
  let form = read.form;
  if (form === 'passage-question') {
    const promptKey = item.steps[0]?.prompt.key;
    if (promptKey === 'passageIdeaPrompt') form = 'passage-idea';
    if (promptKey === 'passageTrueFalsePrompt') form = 'passage-true-false';
    if (promptKey === 'passageAboutPrompt') form = 'passage-about';
    if (item.steps.length === 2) form = 'passage-pair';
  }
  const where = `${form} “${story}”`;
  if (form === 'passage-pair') {
    check(item.steps.length === 2, `${where}: not two steps`);
    check(item.hints.length === 2, `${where}: not two hint pairs`);
    const fitting = (tables.passages ?? []).filter((one) => one.sentences.join(' ') === asked);
    check(fitting.length === 1, `${where}: ${fitting.length} passages read as shown`);
    const passage = fitting[0] as SolverPassage;
    const questions = passage.questions ?? [];
    let firstAt = -1;
    item.steps.forEach((pairStep, at) => {
      check(pairStep.kind === 'choice', `${where}: step ${at} is no choice`);
      if (pairStep.kind !== 'choice') return;
      const prompt = renderVietPrompt(pairStep.prompt);
      const questionAt = questions.findIndex((one) => one.ask === prompt);
      check(questionAt >= 0, `${where}: no question asks “${prompt}”`);
      if (at === 0) firstAt = questionAt;
      check(questionAt === firstAt + at, `${where}: questions do not follow each other`);
      const question = questions[questionAt] as (typeof questions)[number];
      const texts = pairStep.options.map((option) => renderVietPrompt(option.label));
      check(texts.length === 3, `${where}: step ${at} has ${texts.length} buttons`);
      pairStep.options.forEach((option, on) => {
        checkShownClean(texts[on] as string, where);
        check(
          option.correct === (texts[on] === question.right),
          `${where}: button ${texts[on]} marked ${option.correct}`,
        );
        if (texts[on] !== question.right)
          check(
            (question.wrong as readonly string[]).includes(texts[on] as string),
            `${where}: button ${texts[on]} is no wrong answer of the question`,
          );
      });
    });
    return form;
  }
  const step = item.steps[0];
  check(item.steps.length === 1 && step !== undefined, `${where}: not one step`);
  if (!step) return form;
  const pictures = picturesOf(item);
  const namesByPicture = new Map<string, Set<string>>();
  for (const entry of dictionary) {
    if (!entry.picture) continue;
    const names = namesByPicture.get(entry.picture) ?? new Set<string>();
    names.add(entry.word);
    for (const also of entry.alsoCalled ?? []) names.add(also);
    namesByPicture.set(entry.picture, names);
  }
  const namesHere = (picture: string): ReadonlySet<string> =>
    namesByPicture.get(picture) ?? namesOf(picture);

  if (step.kind === 'choice') {
    // A button shows its picture or its words, never both.
    const shown = step.options.map((option) => ({
      picture: option.drawing ? option.drawing.replace(/^picture:/, '') : '',
      text: option.drawing ? '' : renderVietPrompt(option.label),
      label: renderVietPrompt(option.label),
    }));
    const matches: boolean[] = shown.map(() => false);
    const onePicture = (): ReadonlySet<string> => {
      check(pictures.length === 1, `${where}: expected one picture, saw ${pictures.length}`);
      const names = namesHere(pictures[0] as string);
      check(names.size > 0, `${where}: picture ${pictures[0]} names nothing in the table`);
      return names;
    };
    const pairButtons = (
      sentence: SolverSentence,
      where2: string,
      excluded: (one: SolverSentence) => boolean = () => false,
    ): void => {
      let firstShared = false;
      let secondShared = false;
      shown.forEach((button, at) => {
        check(button.picture !== '', `${where2}: button ${at} shows no picture pair`);
        const pair = button.picture.split('|');
        check(pair.length === 2, `${where2}: button ${at} is no pair: ${button.picture}`);
        const owner = sentences.find(
          (one) => one.cards.join(' ') === button.label,
        ) as SolverSentence;
        check(
          owner !== undefined && JSON.stringify(owner.pictures) === JSON.stringify(pair),
          `${where2}: button ${at} named “${button.label}” does not hold its scene`,
        );
        matches[at] = JSON.stringify(pair) === JSON.stringify(sentence.pictures ?? []);
        if (matches[at]) return;
        const shared = pair.filter((picture) =>
          (sentence.pictures ?? ([] as readonly string[])).includes(picture),
        ).length;
        check(shared === 1, `${where2}: wrong pair ${button.picture} shares ${shared} pictures`);
        if (pair[0] === sentence.pictures?.[0]) firstShared = true;
        if (pair[1] === sentence.pictures?.[1]) secondShared = true;
      });
      const sideStands = (at: 0 | 1): boolean =>
        sentences.some(
          (one) =>
            !excluded(one) &&
            one.pictures?.[at] === sentence.pictures?.[at] &&
            one.pictures?.[1 - at] !== sentence.pictures?.[1 - at],
        );
      check(firstShared || secondShared, `${where2}: no wrong pair shares a picture`);
      if (sideStands(0) && sideStands(1))
        check(
          firstShared && secondShared,
          `${where2}: wrong pairs do not share first and second picture in turn`,
        );
    };
    if (
      form === 'picture-word' ||
      form === 'picture-word-tone' ||
      form === 'fix-spelling' ||
      form === 'fix-final'
    ) {
      const names = onePicture();
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        matches[at] = names.has(button.text);
      });
      if (form === 'picture-word') {
        // The other two forms ask about spelling, so a button read the same may stand
        // there; here the child sounds the buttons out against the picture's name.
        const right = shown.find((_, at) => matches[at])?.text ?? '';
        shown.forEach((button, at) => {
          if (matches[at]) return;
          check(
            !soundAlike(button.text, right) &&
              ![...names].some((name) => soundAlike(button.text, name)),
            `${where}: wrong button ${button.text} reads like the right word ${right}`,
          );
        });
      }
    } else if (form === 'word-picture' || form === 'listen-picture') {
      const heard = form === 'word-picture' ? asked : (item.spoken ?? '');
      check(heard !== '', `${where}: nothing for the child to read or hear`);
      checkShownClean(heard, where);
      shown.forEach((button, at) => {
        const names = namesHere(button.picture);
        check(names.size > 0, `${where}: button picture ${button.picture} names nothing`);
        matches[at] = names.has(heard);
        if (!matches[at] && form === 'listen-picture')
          check(
            ![...names].some((name) => soundAlike(name, heard)),
            `${where}: wrong picture can be called a word read like ${heard}`,
          );
      });
    } else if (form === 'listen-word') {
      const heard = item.spoken ?? '';
      check(heard !== '', `${where}: nothing for the child to hear`);
      checkShownClean(heard, where);
      const heardParts = splitByHand(heard);
      check(heardParts !== undefined, `${where}: heard word does not split`);
      const groups = new Set<string>();
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        const parts = splitByHand(button.text);
        check(parts !== undefined, `${where}: button ${button.text} does not split`);
        if (!parts || !heardParts) return;
        groups.add(vowelGroup(parts.rhyme));
        matches[at] = button.text === heard;
        if (!matches[at]) {
          check(!soundAlike(button.text, heard), `${where}: wrong button reads like ${heard}`);
          check(
            !rhymeGroupsAlike(parts.rhyme, heardParts.rhyme),
            `${where}: wrong button rhyme ${parts.rhyme} reads like ${heardParts.rhyme}`,
          );
        }
      });
      check(groups.size === shown.length, `${where}: buttons share a vowel group`);
    } else if (form === 'fill-initial') {
      const names = onePicture();
      check(asked.startsWith('_'), `${where}: blank does not stand first: ${asked}`);
      const blank = splitByHand(asked.slice(1));
      check(blank !== undefined && blank.initial === '', `${where}: unreadable blank ${asked}`);
      if (!blank) return form;
      // The blank keeps the rhyme and the tone of a name of the picture: a blank that
      // has lost its tone mark matches no name and fails here.
      const fitting = [...names].filter((name) => {
        const parts = splitByHand(name);
        return parts?.rhyme === blank.rhyme && parts.tone === blank.tone;
      });
      check(fitting.length > 0, `${where}: no name of the picture fits the blank ${asked}`);
      shown.forEach((button, at) => {
        const joined = joinByHand(button.text, blank.rhyme, blank.tone);
        matches[at] = fitting.some((name) => splitByHand(name)?.initial === button.text);
        if (!matches[at]) {
          check(!names.has(joined), `${where}: wrong button joins to a name: ${joined}`);
          check(!blockedByHand(joined), `${where}: wrong button joins to blocked ${joined}`);
          check(
            !fitting.some((name) => soundAlike(joined, name)),
            `${where}: wrong button joins to ${joined}, read like a name of the picture`,
          );
        }
      });
    } else if (form === 'fill-rhyme') {
      const names = onePicture();
      const blankParts = asked.split(' ');
      const blankAt = blankParts.findIndex((one) => one.endsWith('_'));
      check(blankAt >= 0, `${where}: no blank stands in ${asked}`);
      const initial = (blankParts[blankAt] as string).slice(0, -1);
      check(initial !== '', `${where}: no first sound before the blank`);
      shown.forEach((button, at) => {
        const parts = splitByHand(button.text);
        check(
          parts !== undefined && parts.initial === '',
          `${where}: button ${button.text} is no rhyme`,
        );
        if (!parts) return;
        const joinedSyllable = joinByHand(initial, parts.rhyme, parts.tone);
        const joined = blankParts.map((one, i) => (i === blankAt ? joinedSyllable : one)).join(' ');
        matches[at] = names.has(joined);
        if (!matches[at]) {
          check(
            !blockedByHand(joinedSyllable),
            `${where}: wrong button joins to blocked ${joined}`,
          );
          check(
            ![...names].some((name) => soundAlike(joined, name)),
            `${where}: wrong button joins to ${joined}, read like a name of the picture`,
          );
        }
      });
    } else if (form === 'fill-last') {
      const names = onePicture();
      const blank = asked.split(' ');
      check(blank.length === 2 && blank[1] === '_', `${where}: blank is not last: ${asked}`);
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        const joined = `${blank[0]} ${button.text}`;
        matches[at] = names.has(joined);
        const parts = splitByHand(button.text);
        if (parts && 'ctp'.includes(parts.rhyme.slice(-1)))
          check(
            ['sắc', 'nặng', 'không dấu'].includes(parts.tone),
            `${where}: button ${button.text} ends in c/t/p with tone ${parts.tone}`,
          );
        if (!matches[at]) check(!blockedByHand(button.text), `${where}: wrong button blocked`);
      });
    } else if (form === 'sentence-picture') {
      const read = readPrinted(asked, where);
      checkShownClean(read, where);
      const fitting = sentences.filter((sentence) => sentence.cards.join(' ') === read);
      check(fitting.length === 1, `${where}: ${fitting.length} sentences read “${asked}”`);
      const owner = fitting[0] as SolverSentence;
      if (owner.seen) {
        const seen = owner.seen;
        shown.forEach((button, at) => {
          matches[at] = button.picture === seen.right;
          if (matches[at]) {
            check(button.label === read, `${where}: right button is named “${button.label}”`);
          } else {
            const wrongAt = seen.wrong.indexOf(button.picture as never);
            check(wrongAt >= 0, `${where}: button ${button.picture} is no seen picture`);
            const altered = owner.cards
              .map((card, i) =>
                i === owner.cards.indexOf(owner.asked ?? '')
                  ? ((owner.wrong ?? [])[wrongAt] ?? '')
                  : card,
              )
              .join(' ');
            check(
              button.label === altered,
              `${where}: button ${button.picture} is named “${button.label}”, not “${altered}”`,
            );
          }
        });
      } else pairButtons(owner, where);
    } else if (form === 'fix-sentence') {
      check(pictures.length === 2, `${where}: expected two pictures`);
      const read = readPrinted(asked, where);
      const fitting = sentences.filter(
        (sentence) =>
          JSON.stringify(sentence.pictures ?? []) === JSON.stringify(pictures) &&
          (sentence.wrong ?? []).some(
            (word) =>
              sentence.cards
                .map((card, at) =>
                  at === sentence.cards.indexOf(sentence.asked ?? '') ? word : card,
                )
                .join(' ') === read,
          ),
      );
      check(fitting.length === 1, `${where}: ${fitting.length} sentences fit the printed one`);
      const sentence = fitting[0] as SolverSentence;
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        matches[at] = button.text === sentence.asked;
        if (!matches[at])
          check(
            ((sentence.wrong ?? []) as readonly string[]).includes(button.text),
            `${where}: button ${button.text} is no wrong word of the sentence`,
          );
      });
    } else if (form === 'listen-sentence') {
      const heard = item.spoken ?? '';
      check(heard !== '', `${where}: nothing for the child to hear`);
      checkShownClean(heard, where);
      const fitting = sentences.filter((sentence) => sentence.cards.join(' ') === heard);
      check(fitting.length === 1, `${where}: ${fitting.length} sentences read “${heard}”`);
      const sentence = fitting[0] as SolverSentence;
      pairButtons(sentence, where, (one) => sentencesAlikeByHand(one.cards.join(' '), heard));
      shown.forEach((button, at) => {
        if (matches[at]) return;
        const owner = sentences.find((one) => one.cards.join(' ') === button.label);
        check(
          owner !== undefined && !sentencesAlikeByHand(owner.cards.join(' '), heard),
          `${where}: wrong scene “${button.label}” is read like “${heard}”`,
        );
      });
    } else if (form === 'fill-word') {
      check(pictures.length <= 2, `${where}: expected a scene or none`);
      const read = readPrinted(asked, where);
      const fitting = sentences.filter(
        (sentence) =>
          JSON.stringify(sentence.seen ? [sentence.seen.right] : (sentence.pictures ?? [])) ===
            JSON.stringify(pictures) &&
          sentence.cards
            .map((card, at) => (at === sentence.cards.indexOf(sentence.asked ?? '') ? '___' : card))
            .join(' ') === read,
      );
      check(fitting.length === 1, `${where}: ${fitting.length} sentences fit the blank`);
      const sentence = fitting[0] as SolverSentence;
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        matches[at] = button.text === sentence.asked;
        if (!matches[at])
          check(
            ((sentence.wrong ?? []) as readonly string[]).includes(button.text),
            `${where}: button ${button.text} is no wrong word of the sentence`,
          );
      });
    } else if (form === 'picture-sentence' && pictures.length === 1) {
      const owners = sentences.filter((one) => one.seen?.right === pictures[0]);
      check(owners.length === 1, `${where}: ${owners.length} sentences are seen as shown`);
      const owner = owners[0] as SolverSentence;
      shown.forEach((button, at) => {
        const read = readPrinted(button.text, where);
        checkShownClean(read, where);
        matches[at] = read === owner.cards.join(' ');
        if (!matches[at]) {
          const altered = (owner.wrong ?? []).map((word) =>
            owner.cards
              .map((card, i) => (i === owner.cards.indexOf(owner.asked ?? '') ? word : card))
              .join(' '),
          );
          check(altered.includes(read), `${where}: wrong button “${read}” is no altered sentence`);
        }
      });
    } else if (form === 'picture-sentence') {
      check(pictures.length === 2, `${where}: expected two pictures`);
      const lengths = shown.map((button) => button.text.split(' ').length);
      check(
        Math.max(...lengths) - Math.min(...lengths) <= 2,
        `${where}: buttons differ by more than two syllables`,
      );
      shown.forEach((button, at) => {
        const read = readPrinted(button.text, where);
        checkShownClean(read, where);
        const owner = sentences.find((one) => one.cards.join(' ') === read);
        check(owner !== undefined, `${where}: button “${button.text}” is no sentence`);
        if (!owner?.pictures) return;
        matches[at] = JSON.stringify(owner.pictures) === JSON.stringify(pictures);
        if (!matches[at]) {
          const shared = owner.pictures.filter((picture) => pictures.includes(picture)).length;
          check(shared === 1, `${where}: wrong sentence shares ${shared} pictures`);
        }
      });
    } else if (form === 'right-deed') {
      const reversed = story.includes('không nên') || story.includes('wrong thing');
      const owners = shown.map((button) => {
        const read = readPrinted(button.text, where);
        checkShownClean(read, where);
        const owner = sentences.find((one) => one.cards.join(' ') === read);
        check(owner !== undefined, `${where}: button “${button.text}” is no deed`);
        return owner as SolverSentence;
      });
      owners.forEach((owner, at) => {
        matches[at] = owner.good !== reversed;
      });
      const target = owners[matches.indexOf(true)] as SolverSentence;
      const sameAbout = sentences.some(
        (one) => one.about === target.about && one.good === reversed,
      );
      if (sameAbout)
        check(
          owners.some((one, at) => !matches[at] && one.about === target.about),
          `${where}: the same-about deed does not stand beside`,
        );
    } else if (
      form === 'passage-picture' ||
      form === 'passage-question' ||
      form === 'passage-idea' ||
      form === 'passage-about'
    ) {
      const passages = tables.passages ?? [];
      const fitting = passages.filter((one) => one.sentences.join(' ') === asked);
      check(fitting.length === 1, `${where}: ${fitting.length} passages read as shown`);
      const passage = fitting[0] as SolverPassage;
      if (form === 'passage-picture') {
        let firstShared = false;
        let secondShared = false;
        shown.forEach((button, at) => {
          const pair = button.picture.split('|');
          check(pair.length === 2, `${where}: button ${at} is no picture pair`);
          const owner = passages.find((one) => one.sentences[0] === button.label);
          check(
            owner !== undefined && JSON.stringify(owner.pictures) === JSON.stringify(pair),
            `${where}: button ${at} named “${button.label}” does not hold its scene`,
          );
          matches[at] = JSON.stringify(pair) === JSON.stringify(passage.pictures ?? []);
          if (matches[at]) return;
          const shared = pair.filter((picture) =>
            (passage.pictures ?? ([] as readonly string[])).includes(picture),
          ).length;
          check(shared === 1, `${where}: wrong pair ${button.picture} shares ${shared} pictures`);
          if (pair[0] === passage.pictures?.[0]) firstShared = true;
          if (pair[1] === passage.pictures?.[1]) secondShared = true;
        });
        check(firstShared && secondShared, `${where}: wrong pairs share one side only`);
      } else if (form === 'passage-question') {
        const prompt = renderVietPrompt(step.prompt);
        const question = (passage.questions ?? []).find((one) => one.ask === prompt);
        check(question !== undefined, `${where}: no question asks “${prompt}”`);
        shown.forEach((button, at) => {
          checkShownClean(button.text, where);
          matches[at] = button.text === question?.right;
          if (!matches[at])
            check(
              ((question?.wrong ?? []) as readonly string[]).includes(button.text),
              `${where}: button ${button.text} is no wrong answer of the question`,
            );
        });
      } else if (form === 'passage-about') {
        check(
          ['Bài này nói về điều gì?', 'What is this text about?'].includes(
            renderVietPrompt(step.prompt),
          ),
          `${where}: the prompt does not ask what the text is about`,
        );
        shown.forEach((button, at) => {
          checkShownClean(button.text, where);
          matches[at] = button.text === passage.about?.right;
          if (!matches[at])
            check(
              ((passage.about?.wrong ?? []) as readonly string[]).includes(button.text),
              `${where}: button “${button.text}” is no part-only answer`,
            );
        });
      } else {
        check(
          ['Câu nào kể đúng cả bài?', 'Which sentence tells the whole story?'].includes(
            renderVietPrompt(step.prompt),
          ),
          `${where}: the prompt does not ask for the whole story`,
        );
        shown.forEach((button, at) => {
          const read = readPrinted(button.text, where);
          checkShownClean(read, where);
          matches[at] = button.text === passage.idea?.right;
          if (!matches[at])
            check(
              ((passage.idea?.wrong ?? []) as readonly string[]).includes(button.text),
              `${where}: button “${button.text}” is no half-right sentence`,
            );
        });
      }
    } else if (form === 'passage-gap') {
      const fitting = (tables.passages ?? []).filter((one) => {
        if (!one.gap) return false;
        const text = one.sentences.join(' ');
        const at = text.indexOf(one.gap.word);
        return (
          at >= 0 && `${text.slice(0, at)}___${text.slice(at + one.gap.word.length)}` === asked
        );
      });
      check(fitting.length === 1, `${where}: ${fitting.length} passages fit the blank`);
      const passage = fitting[0] as SolverPassage;
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        matches[at] = button.text === passage.gap?.word;
        if (!matches[at])
          check(
            ((passage.gap?.wrong ?? []) as readonly string[]).includes(button.text),
            `${where}: button ${button.text} is no wrong word of the gap`,
          );
      });
      const settled = passage.sentences.find((one) => one.includes(passage.gap?.word ?? ''));
      check(
        renderVietPrompt(step.solved ?? { key: '' }) === settled,
        `${where}: the settled line is not the sentence with the word`,
      );
    } else if (form === 'passage-ending') {
      check(
        ['Câu nào hợp làm câu cuối?', 'Which sentence fits best at the end?'].includes(
          renderVietPrompt(step.prompt),
        ),
        `${where}: the prompt does not ask for the last sentence`,
      );
      const fitting = (tables.passages ?? []).filter(
        (one) => one.sentences.slice(0, 3).join(' ') === asked,
      );
      check(fitting.length === 1, `${where}: ${fitting.length} passages read as shown`);
      const passage = fitting[0] as SolverPassage;
      shown.forEach((button, at) => {
        readPrinted(button.text, where);
        checkShownClean(button.text, where);
        matches[at] = button.text === passage.sentences[3];
        if (!matches[at])
          check(
            ((passage.endings ?? []) as readonly string[]).includes(button.text),
            `${where}: button “${button.text}” is no ending of the passage`,
          );
      });
    } else if (form === 'find-in-passage') {
      const [rhyme, printed] = asked.split('\n');
      const syllables = (printed as string)
        .replace(/[.,!?;:]/g, '')
        .toLowerCase()
        .split(' ')
        .filter(Boolean);
      for (const syllable of syllables) checkShownClean(syllable, where);
      const names = new Set(['nam', 'hà', 'lan', 'bình', 'chi', 'tú']);
      const carrying = [...new Set(syllables.filter((one) => splitByHand(one)?.rhyme === rhyme))];
      check(carrying.length === 1, `${where}: rhyme ${rhyme} in ${carrying.length} syllables`);
      const right = carrying[0] as string;
      check(!names.has(right), `${where}: the syllable asked about is a name`);
      const texts = shown.map((button) => button.text);
      check(new Set(texts).size === texts.length, `${where}: a button stands twice`);
      const sharesLetter = (one: string): boolean =>
        [...(splitByHand(one)?.rhyme ?? '')].some((letter) => (rhyme as string).includes(letter));
      const nearAvailable = [...new Set(syllables.filter((one) => one !== right))].filter(
        (one) => !names.has(one) && splitByHand(one)?.rhyme !== rhyme && sharesLetter(one),
      ).length;
      let nearShown = 0;
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        check(syllables.includes(button.text), `${where}: button ${button.text} not in text`);
        check(!names.has(button.text), `${where}: button ${button.text} is a name`);
        matches[at] = splitByHand(button.text)?.rhyme === rhyme;
        if (!matches[at] && sharesLetter(button.text)) nearShown++;
      });
      check(
        nearShown === Math.min(2, nearAvailable),
        `${where}: ${nearShown} wrong buttons share a letter with ${rhyme}, ${nearAvailable} could`,
      );
    } else if (form === 'find-in-sentence') {
      const [rhyme, printed] = asked.split('\n');
      const read = readPrinted(printed as string, where);
      checkShownClean(read, where);
      const syllables = read.split(' ');
      const rhymes = syllables.map((one) => splitByHand(one)?.rhyme ?? '');
      check(
        rhymes.filter((one) => one === rhyme).length === 1,
        `${where}: rhyme ${rhyme} stands in ${rhymes.filter((one) => one === rhyme).length} syllables`,
      );
      const right = syllables[rhymes.indexOf(rhyme as string)] as string;
      const texts = shown.map((button) => button.text);
      check(new Set(texts).size === texts.length, `${where}: a button stands twice`);
      const sharesLetter = (one: string): boolean =>
        [...(splitByHand(one)?.rhyme ?? '')].some((letter) => (rhyme as string).includes(letter));
      const nearAvailable = [...new Set(syllables.filter((one) => one !== right))].filter(
        (one) => splitByHand(one)?.rhyme !== rhyme && sharesLetter(one),
      ).length;
      let nearShown = 0;
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        check(
          syllables.includes(button.text),
          `${where}: button ${button.text} is not in the sentence`,
        );
        matches[at] = splitByHand(button.text)?.rhyme === rhyme;
        if (!matches[at] && sharesLetter(button.text)) nearShown++;
      });
      check(
        nearShown === Math.min(2, nearAvailable),
        `${where}: ${nearShown} wrong buttons share a letter with ${rhyme}, ${nearAvailable} could`,
      );
    } else if (form === 'proper-name') {
      const read = readPrinted(asked, where);
      const fitting = sentences.filter(
        (sentence) =>
          sentence.cards
            .map((card, at) => (at === sentence.cards.indexOf(sentence.asked ?? '') ? '___' : card))
            .join(' ') === read,
      );
      check(fitting.length === 1, `${where}: ${fitting.length} sentences fit the blank`);
      const sentence = fitting[0] as SolverSentence;
      const capitalised = (name: string): boolean =>
        name.split(' ').every((one) => one.charAt(0) === one.charAt(0).toUpperCase());
      check(capitalised(sentence.asked ?? ''), `${where}: the name carries no capital`);
      shown.forEach((button, at) => {
        matches[at] = button.text === sentence.asked;
        if (!matches[at]) {
          check(
            ((sentence.wrong ?? []) as readonly string[]).includes(button.text),
            `${where}: button ${button.text} is no wrong spelling of the name`,
          );
          check(!capitalised(button.text), `${where}: wrong button ${button.text} is capitalised`);
        }
      });
    } else if (form === 'find-initial' || form === 'find-rhyme' || form === 'find-tone') {
      check(asked !== '', `${where}: the story asks about nothing`);
      if (form === 'find-tone')
        check((TONE_NAMES as readonly string[]).includes(asked), `${where}: unknown tone ${asked}`);
      shown.forEach((button, at) => {
        checkShownClean(button.text, where);
        const syllables = button.text.split(' ').map((one) => splitByHand(one));
        check(
          syllables.every((one) => one !== undefined),
          `${where}: button ${button.text} does not split`,
        );
        const parts = syllables[0];
        if (!parts) return;
        matches[at] =
          form === 'find-initial'
            ? parts.initial === asked
            : form === 'find-rhyme'
              ? syllables.some((one) => one?.rhyme === asked)
              : parts.tone === asked;
        if (!matches[at] && form === 'find-initial')
          check(
            !initialsAlike(parts.initial, asked),
            `${where}: wrong button ${button.text} begins with a sound read like ${asked}`,
          );
        if (!matches[at] && form === 'find-rhyme')
          check(
            syllables.every((one) => one && !rhymeGroupsAlike(one.rhyme, asked)),
            `${where}: wrong button ${button.text} holds a rhyme read like ${asked}`,
          );
      });
    } else {
      check(false, `${where}: choice step in a form the solver reads otherwise`);
    }
    const solved = matches.flatMap((match, at) => (match ? [at] : []));
    check(
      solved.length === 1,
      `${where}: ${solved.length} buttons are right (${shown.map((b) => b.text || b.picture).join(' / ')})`,
    );
    const marked = step.options.flatMap((option, at) => (option.correct ? [at] : []));
    check(marked.length === 1, `${where}: ${marked.length} buttons marked correct`);
    check(
      solved[0] === marked[0],
      `${where}: solver picks button ${solved[0]}, question marks ${marked[0]} ` +
        `(${shown.map((b) => b.text || b.picture).join(' / ')})`,
    );
    return form;
  }

  if (step.kind === 'verdict' && form === 'passage-true-false') {
    check(
      ['Câu này có đúng với bài không?', 'Does this sentence match the text?'].includes(
        renderVietPrompt(step.prompt),
      ),
      `${where}: the prompt does not ask against the text`,
    );
    const fitting = (tables.passages ?? []).filter((one) => one.sentences.join(' ') === asked);
    check(fitting.length === 1, `${where}: ${fitting.length} passages read as shown`);
    const passage = fitting[0] as SolverPassage;
    const statement = renderVietPrompt(step.statement);
    check(
      statement === passage.says?.right || statement === passage.says?.wrong,
      `${where}: statement “${statement}” is neither saying of the passage`,
    );
    check(
      step.answer === (statement === passage.says?.right),
      `${where}: statement matches the text: ${statement === passage.says?.right}`,
    );
    return form;
  }

  if (step.kind === 'verdict' && form === 'sentence-true-false') {
    check(pictures.length === 2, `${where}: expected two pictures`);
    const statement = readPrinted(renderVietPrompt(step.statement), where);
    checkShownClean(statement, where);
    const owner = sentences.find((one) => one.cards.join(' ') === statement);
    check(owner !== undefined, `${where}: statement “${statement}” is no sentence`);
    const expected = JSON.stringify(owner?.pictures ?? []) === JSON.stringify(pictures);
    check(step.answer === expected, `${where}: statement fits scene: ${expected}`);
    if (!expected) {
      const shared = (owner?.pictures ?? []).filter((picture) => pictures.includes(picture)).length;
      check(shared === 1, `${where}: wrong statement shares ${shared} pictures`);
    }
    return form;
  }

  if (step.kind === 'verdict' && form === 'deed-true-false') {
    const statement = readPrinted(renderVietPrompt(step.statement), where);
    checkShownClean(statement, where);
    const owner = sentences.find((one) => one.cards.join(' ') === statement);
    check(owner !== undefined, `${where}: statement “${statement}” is no deed`);
    check(step.answer === owner?.good, `${where}: deed is good: ${owner?.good}`);
    if (owner?.pictures)
      check(
        JSON.stringify(pictures) === JSON.stringify(owner.pictures),
        `${where}: scene is not the deed's`,
      );
    return form;
  }

  if (step.kind === 'verdict') {
    check(form === 'true-false', `${where}: verdict step outside true-false`);
    check(pictures.length === 1, `${where}: expected one picture`);
    const names = namesHere(pictures[0] as string);
    check(names.size > 0, `${where}: picture names nothing in the table`);
    const statement = renderVietPrompt(step.statement);
    checkShownClean(statement, where);
    const expected = names.has(statement);
    check(
      step.answer === expected,
      `${where}: card says ${statement}, picture is ${[...names].join('/')}, answer ${step.answer}`,
    );
    if (!expected)
      check(
        ![...names].some((name) => soundAlike(statement, name)),
        `${where}: card ${statement} reads like a name of the picture`,
      );
    return form;
  }

  if (step.kind === 'order' && step.rows) {
    check(form === 'build' || form === 'split', `${where}: rows outside build/split`);
    const { initials, rhymes, tones } = step.rows;
    const tiles = step.tiles.map((tile) => renderVietPrompt(tile));
    check(
      JSON.stringify(tiles) === JSON.stringify([...initials, ...rhymes, ...tones]),
      `${where}: tiles are not the three rows`,
    );
    check(step.answer.length === 3, `${where}: answer is not one card a row`);
    const picked = [
      initials[step.answer[0] as number],
      rhymes[(step.answer[1] as number) - initials.length],
      tones[(step.answer[2] as number) - initials.length - rhymes.length],
    ];
    check(picked.every(Boolean), `${where}: answer stands outside the rows`);
    const combos: { parts: Parts; joined: string; at: readonly number[] }[] = [];
    initials.forEach((initial, i) => {
      rhymes.forEach((rhyme, r) => {
        tones.forEach((tone, t) => {
          const parts = { initial, rhyme, tone: tone as ToneName };
          const joined = joinByHand(initial, rhyme, tone as ToneName);
          check(!blockedByHand(joined), `${where}: cards join to blocked ${joined}`);
          combos.push({
            parts,
            joined,
            at: [i, initials.length + r, initials.length + rhymes.length + t],
          });
        });
      });
    });
    const answerCombo = combos.find(
      (combo) => JSON.stringify(combo.at) === JSON.stringify(step.answer),
    );
    check(answerCombo !== undefined, `${where}: answer is no joining of the cards`);
    if (form === 'split') {
      checkShownClean(asked, where);
      const parts = splitByHand(asked);
      check(parts !== undefined, `${where}: ${asked} does not split`);
      check(
        answerCombo?.joined === asked &&
          answerCombo.parts.initial === parts?.initial &&
          answerCombo.parts.rhyme === parts?.rhyme &&
          answerCombo.parts.tone === parts?.tone,
        `${where}: cards answer ${answerCombo?.joined}, story asks to split ${asked}`,
      );
      check(
        combos.filter((combo) => combo.joined === asked).length === 1,
        `${where}: more than one joining makes ${asked}`,
      );
    } else {
      check(pictures.length === 1, `${where}: expected one picture`);
      const names = namesHere(pictures[0] as string);
      check(names.size > 0, `${where}: picture names nothing in the table`);
      const right = combos.filter((combo) => names.has(combo.joined));
      check(
        right.length === 1,
        `${where}: ${right.length} joinings name the picture (${right.map((c) => c.joined).join('/')})`,
      );
      check(
        right[0]?.joined === answerCombo?.joined,
        `${where}: cards answer ${answerCombo?.joined}, picture is ${[...names].join('/')}`,
      );
    }
    return form;
  }

  if (step.kind === 'order' && form === 'order-word') {
    const cards = step.tiles.map((tile) => renderVietPrompt(tile));
    for (const card of cards) checkShownClean(card, where);
    check(pictures.length === 1, `${where}: expected one picture`);
    const names = namesHere(pictures[0] as string);
    check(names.size > 0, `${where}: picture names nothing in the table`);
    check(step.answer.length === 2, `${where}: answer is not two cards`);
    const spelled = step.answer.map((at) => cards[at]).join(' ');
    check(
      names.has(spelled),
      `${where}: answer spells “${spelled}”, picture is ${[...names].join('/')}`,
    );
    // No other pair of cards, in either order, names the picture: spares stay spare.
    cards.forEach((one, i) => {
      cards.forEach((two, j) => {
        if (i === j) return;
        if (i === step.answer[0] && j === step.answer[1]) return;
        check(!names.has(`${one} ${two}`), `${where}: cards ${one} ${two} also name the picture`);
      });
    });
    check(
      !(cards[0] === spelled.split(' ')[0] && cards[1] === spelled.split(' ')[1]),
      `${where}: right cards already stand first in order`,
    );
    return form;
  }

  if (step.kind === 'order' && form === 'passage-events') {
    check(
      ['Việc nào xảy ra trước?', 'What happens first?'].includes(renderVietPrompt(step.prompt)),
      `${where}: the prompt does not ask what happens first`,
    );
    const fitting = (tables.passages ?? []).filter((one) => one.sentences.join(' ') === asked);
    check(fitting.length === 1, `${where}: ${fitting.length} passages read as shown`);
    const events = (fitting[0] as SolverPassage).events ?? [];
    const cards = step.tiles.map((tile) => renderVietPrompt(tile));
    for (const card of cards) checkShownClean(card, where);
    check(cards.length === events.length && [3, 4].includes(cards.length), `${where}: event cards`);
    const spelled = step.answer.map((at) => cards[at]);
    check(
      JSON.stringify(spelled) === JSON.stringify(events),
      `${where}: answer orders ${spelled.join(' / ')}, the text tells ${events.join(' / ')}`,
    );
    check(cards.join(' ') !== spelled.join(' '), `${where}: cards already stand in their order`);
    const settled = events.join(', ');
    check(
      renderVietPrompt(step.solved ?? { key: '' }) ===
        `${settled.charAt(0).toUpperCase()}${settled.slice(1)}.`,
      `${where}: the settled line is not the events as a sentence`,
    );
    return form;
  }

  if (step.kind === 'order') {
    check(form === 'order', `${where}: plain order step outside the ordering form`);
    const cards = step.tiles.map((tile) => renderVietPrompt(tile));
    for (const card of cards) checkShownClean(card, where);
    const fitting = (sentences.length ? sentences : ORDER_SENTENCES).filter(
      (sentence) =>
        JSON.stringify(sentence.pictures ?? []) === JSON.stringify(pictures) &&
        JSON.stringify([...sentence.cards].sort()) === JSON.stringify([...cards].sort()),
    );
    check(
      fitting.length === 1,
      `${where}: ${fitting.length} sentences fit cards ${cards.join(' / ')} and pictures ${pictures.join(' ')}`,
    );
    const sentence = fitting[0] as (typeof ORDER_SENTENCES)[number];
    check(
      JSON.stringify([...step.answer].sort((a, b) => a - b)) ===
        JSON.stringify(cards.map((_, at) => at)),
      `${where}: answer is not every card once`,
    );
    const spelled = step.answer.map((at) => cards[at]).join(' ');
    check(
      spelled === sentence.cards.join(' '),
      `${where}: answer spells “${spelled}”, pictures say “${sentence.cards.join(' ')}”`,
    );
    check(cards.join(' ') !== spelled, `${where}: cards already stand in their right order`);
    return form;
  }

  if (step.kind === 'match' && form === 'match-job') {
    const left = step.left.map((card) => renderVietPrompt(card));
    const right = step.right.map((option) => renderVietPrompt(option.label));
    check(left.length === 3 && right.length === 3, `${where}: not three pairs`);
    check(new Set(left).size === 3, `${where}: a job stands twice on the left`);
    check(new Set(right).size === 3, `${where}: a place stands twice on the right`);
    check(
      JSON.stringify([...step.pairs].sort((a, b) => a - b)) === '[0,1,2]',
      `${where}: pairs are not one place each`,
    );
    check(
      !left.every((_job, at) => step.pairs[at] === at),
      `${where}: right side already stands in its right order`,
    );
    const owners = left.map((job) => {
      checkShownClean(job, where);
      const fitting = (tables.jobs ?? []).filter((one) => one.job === job);
      check(fitting.length === 1, `${where}: ${fitting.length} rows name “${job}”`);
      return fitting[0] as SolverJob;
    });
    owners.forEach((owner, at) => {
      check(
        right[step.pairs[at] as number] === owner.place,
        `${where}: “${owner.job}” is joined to ${right[step.pairs[at] as number]}`,
      );
      for (const other of owners)
        if (other !== owner)
          check(
            !(owner.alsoAt ?? []).includes(other.place),
            `${where}: “${owner.job}” also works at “${other.place}”`,
          );
    });
    return form;
  }

  if (step.kind === 'match' && form === 'match-sentence') {
    const left = step.left.map((card) => renderVietPrompt(card));
    const right = step.right.map((option) => renderVietPrompt(option.label));
    check(left.length === 3 && right.length === 3, `${where}: not three pairs`);
    check(new Set(left).size === 3, `${where}: a sentence stands twice on the left`);
    check(new Set(right).size === 3, `${where}: a picture pair stands twice on the right`);
    const picturesOfPair = (pair: string): string[] =>
      [...pair].filter((letter) => letter !== '\ufe0f');
    const sharing = right.some((pair, at) =>
      right.some(
        (other, i) =>
          i > at && picturesOfPair(pair).some((picture) => picturesOfPair(other).includes(picture)),
      ),
    );
    check(sharing, `${where}: no two picture pairs share a picture`);
    left.forEach((text, at) => {
      const read = readPrinted(text, where);
      checkShownClean(read, where);
      const fitting = sentences.filter((sentence) => sentence.cards.join(' ') === read);
      check(fitting.length === 1, `${where}: ${fitting.length} sentences read “${text}”`);
      const pair = ((fitting[0] as SolverSentence).pictures ?? []).join('');
      check(
        right[step.pairs[at] as number] === pair,
        `${where}: “${text}” is joined to ${right[step.pairs[at] as number]}, its pictures are ${pair}`,
      );
      check(
        right.filter((one) => one === pair).length === 1,
        `${where}: the pair ${pair} stands more than once`,
      );
    });
    check(
      JSON.stringify([...step.pairs].sort((a, b) => a - b)) === '[0,1,2]',
      `${where}: pairs are not one picture pair each`,
    );
    return form;
  }

  if (step.kind === 'match' && form === 'match-halves') {
    const left = step.left.map((card) => renderVietPrompt(card));
    const right = step.right.map((option) => renderVietPrompt(option.label));
    check(left.length === 3 && right.length === 3, `${where}: not three pairs`);
    check(new Set(left).size === 3, `${where}: a first half stands twice`);
    check(new Set(right).size === 3, `${where}: a second half stands twice`);
    check(
      JSON.stringify([...step.pairs].sort((a, b) => a - b)) === '[0,1,2]',
      `${where}: pairs are not one second half each`,
    );
    check(
      !left.every((_half, at) => step.pairs[at] === at),
      `${where}: right side already stands in its right order`,
    );
    const halves = sentences.flatMap((sentence) =>
      sentence.cut
        ? [
            {
              sentence,
              first: sentence.cards.slice(0, sentence.cut).join(' '),
              second: sentence.cards.slice(sentence.cut).join(' '),
            },
          ]
        : [],
    );
    const owners = left.map((half) => {
      checkShownClean(half, where);
      const fitting = halves.filter((one) => one.first === half);
      check(fitting.length === 1, `${where}: ${fitting.length} sentences begin “${half}”`);
      return fitting[0] as (typeof halves)[number];
    });
    owners.forEach((owner, at) => {
      check(
        right[step.pairs[at] as number] === owner.second,
        `${where}: “${owner.first}” is joined to ${right[step.pairs[at] as number]}`,
      );
      for (const other of owners)
        if (other !== owner)
          check(
            !(owner.sentence.alsoTakes ?? []).includes(other.second),
            `${where}: “${owner.first}” could also take “${other.second}”`,
          );
    });
    return form;
  }

  if (step.kind === 'match') {
    check(form === 'match', `${where}: match step outside the matching form`);
    const left = step.left.map((card) => renderVietPrompt(card));
    const right = step.right.map((option) => renderVietPrompt(option.label));
    check(left.length === 3 && right.length === 3, `${where}: not three pairs`);
    check(new Set(left).size === 3, `${where}: a word stands twice on the left`);
    check(new Set(right).size === 3, `${where}: a picture stands twice on the right`);
    const rhymeCards = item.story.key === 'matchRhymePicture';
    if (!rhymeCards) for (const word of left) checkShownClean(word, where);
    // A card lies whole inside a name, syllable by syllable, or holds one.
    const inside = (one: string, other: string): boolean => {
      const part = one.split(' ');
      const whole = other.split(' ');
      return (
        part.length < whole.length &&
        whole.some(
          (_, at) =>
            at + part.length <= whole.length &&
            part.every((syllable, i) => whole[at + i] === syllable),
        )
      );
    };
    const fits = (word: string, names: ReadonlySet<string>): boolean =>
      [...names].some((name) => {
        // A rhyme card fits a name whose syllable carries exactly that rhyme and tone.
        if (rhymeCards) {
          const parts = name.split(' ').map((syllable) => splitByHand(syllable));
          return parts.some((part) => part && joinByHand('', part.rhyme, part.tone) === word);
        }
        return name === word || soundAlike(name, word) || inside(word, name) || inside(name, word);
      });
    const nearPair = left.some((word, at) =>
      left.some((other, i) => {
        if (i <= at) return false;
        const one = splitByHand(word);
        const two = splitByHand(other);
        return Boolean(one && two && (one.initial === two.initial || one.rhyme === two.rhyme));
      }),
    );
    check(nearPair, `${where}: no two words on the left are near (${left.join(' / ')})`);
    left.forEach((word, at) => {
      const picture = right[step.pairs[at] as number] as string;
      const names = namesHere(picture);
      check(names.size > 0, `${where}: picture ${picture} names nothing in the table`);
      check(
        rhymeCards ? fits(word, names) : names.has(word),
        `${where}: ${word} does not name ${picture} (${[...names].join('/')})`,
      );
      for (const other of left)
        if (other !== word) check(!fits(other, names), `${where}: ${other} also fits ${picture}`);
    });
    check(
      JSON.stringify([...step.pairs].sort((a, b) => a - b)) === '[0,1,2]',
      `${where}: pairs are not one picture each`,
    );
    return form;
  }

  check(false, `${where}: step kind ${step.kind} the solver cannot play`);
  return form;
}
