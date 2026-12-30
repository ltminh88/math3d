// Finding a sound among three words, true-or-false about a picture, and ordering the cards
// of a short sentence.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { ORDER_SENTENCES } from './order-sentences';
import { INITIAL_SPOKEN, sameSoundGroup } from './same-sound';
import { STAGE_SOUNDS } from './stage-sounds';
import { TONE_NAMES, type Tone } from './syllable';
import { choiceStep, pictured, single, wordOption } from './viet-forms';
import { makeVietItem, type VietItem, type VietKind } from './viet-item';
import { headOf, pick, pickMostlyFresh, pickTarget, shuffled, wrongWords } from './viet-pick';
import { rhymesReadAlike } from './viet-rhyme-groups';
import type { AnySentence } from './viet-sentence-pick';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });
const READY = new Map<string, VietWord[]>();

const PLAIN_RHYME = /^[aeiouy]+$/;

/** Every syllable of a word split, in order. */
const headsOf = (word: string) =>
  word.split(' ').map((one) => headOf(one) as NonNullable<ReturnType<typeof headOf>>);

export function find(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  kind: VietKind,
  table: readonly VietWord[] = wordsUpTo(stage),
): VietItem {
  // From stage 9 find-rhyme takes two-syllable words too, pictured or not: some of
  // their rhymes stand in no single pictured word. The other kinds stay one syllable.
  const all = kind === 'find-rhyme' && stage >= 9 ? [...table] : single(table);
  // A word with no first sound is never asked about its first sound, and never stands as a
  // wrong answer there either: the question would name no sound at all.
  const pool =
    kind === 'find-initial' ? all.filter((word) => headOf(word.word)?.initial !== '') : all;
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  /** The feature asked about: for a rhyme, a fresh one of the stage when the word has it. */
  const featureOf = (word: VietWord): string => {
    const heads = headsOf(word.word);
    if (kind === 'find-initial') return (heads[0] as (typeof heads)[number]).initial;
    if (kind === 'find-tone') return (heads[0] as (typeof heads)[number]).tone;
    return (
      heads.find((head) => freshRhymes.has(head.rhyme))?.rhyme ??
      (heads[0] as (typeof heads)[number]).rhyme
    );
  };
  /** A wrong word carries the asked feature in no syllable, nor one read the same. */
  const carriesAsked = (word: VietWord, asked: string): boolean =>
    headsOf(word.word).some((head) =>
      kind === 'find-rhyme'
        ? head.rhyme === asked || rhymesReadAlike(head.rhyme, asked)
        : kind === 'find-initial'
          ? head.initial === asked
          : head.tone === asked,
    );
  const nearTarget = (other: VietWord, target: VietWord): boolean =>
    headsOf(other.word).some((one) =>
      headsOf(target.word).some((two) => one.initial === two.initial || one.rhyme === two.rhyme),
    );
  const eligible =
    kind === 'find-tone'
      ? pool.filter((word) => PLAIN_RHYME.test(headOf(word.word)?.rhyme ?? ''))
      : pool;
  const wrongFor = (target: VietWord): VietWord[] => {
    const asked = featureOf(target);
    const group = kind === 'find-initial' ? sameSoundGroup(asked) : undefined;
    return eligible.filter(
      (other) =>
        other.word !== target.word &&
        !carriesAsked(other, asked) &&
        !(group?.includes(headOf(other.word)?.initial ?? '') ?? false) &&
        nearTarget(other, target) &&
        !target.alsoCalled?.includes(other.word) &&
        !other.alsoCalled?.includes(target.word),
    );
  };
  const cacheKey = `${stage}|${kind}|${table.length}|${table[0]?.word ?? ''}`;
  let ready = READY.get(cacheKey);
  if (!ready) {
    ready = eligible.filter((target) => {
      const asked = featureOf(target);
      // The right word never is the thing asked about, printed or read aloud: asking for
      // the sound b must not be answered by the word the speaker just read for b, asking
      // for a rhyme not by that rhyme standing alone, asking for a tone not by its name.
      const askedForms =
        kind === 'find-initial'
          ? [asked, INITIAL_SPOKEN[asked] ?? '']
          : kind === 'find-rhyme'
            ? [asked]
            : [TONE_NAMES[asked as Tone]];
      if (askedForms.includes(target.word)) return false;
      return wrongFor(target).length >= 2;
    });
    READY.set(cacheKey, ready);
  }
  const target = pickMostlyFresh(
    rng,
    ready,
    ready.filter(
      (word) => (WORDS_BY_STAGE[stage] ?? []).includes(word) || freshRhymes.has(featureOf(word)),
    ),
  );
  const asked = featureOf(target);
  const wrong = shuffled(rng, wrongFor(target)).slice(0, 2);
  const twoSyllable =
    kind === 'find-rhyme' && [target, ...wrong].some((word) => word.word.includes(' '));
  const story: PromptRef =
    kind === 'find-initial'
      ? { key: 'findInitial', params: { initial: asked } }
      : kind === 'find-rhyme'
        ? { key: twoSyllable ? 'findRhymeWord' : 'findRhyme', params: { rhyme: asked } }
        : asked === 'ngang'
          ? { key: 'findNoTone' }
          : { key: 'findTone', params: { tone: TONE_NAMES[asked as Tone] } };
  const plan =
    kind === 'find-initial'
      ? 'hintFindInitial'
      : kind === 'find-rhyme'
        ? twoSyllable
          ? 'hintFindRhymeWord'
          : 'hintFindRhyme'
        : 'hintTone';
  return makeVietItem(
    stage,
    tier,
    kind,
    target.word,
    story,
    choiceStep(
      rng,
      wordOption(target.word, true),
      wrong.map((w) => wordOption(w.word, false)),
    ),
    [hint('hintRead'), hint(plan)],
    {},
  );
}

export function trueFalse(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(wordsUpTo(stage));
  const fresh = pool.filter((word) => (WORDS_BY_STAGE[stage] ?? []).includes(word));
  const target =
    stage >= 5 && fresh.length && rng() < 0.8
      ? pickTarget(rng, fresh, pool, 1)
      : pickTarget(rng, pool, pool, 1);
  const right = rng() < 0.5;
  const shown = right ? target : (wrongWords(rng, target, pool, 1)[0] as VietWord);
  return makeVietItem(
    stage,
    tier,
    'true-false',
    target.word,
    { key: 'trueFalse' },
    [
      {
        kind: 'verdict',
        prompt: { key: '' },
        statement: { key: 'word', params: { word: shown.word } },
        answer: right,
      },
    ],
    [hint('hintPicture'), hint('hintTrueFalse')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}

export function order(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly (AnySentence & { readonly manyOrders?: true })[] = [],
): VietItem {
  // Cards that two people could change places in are never dealt to order.
  const dealable = table.filter((one) => !one.manyOrders);
  type Orderable = {
    readonly cards: readonly string[];
    readonly pictures?: readonly [string, string];
  };
  const pool: readonly Orderable[] = dealable.length ? dealable : ORDER_SENTENCES;
  const sentence = pick(rng, pool);
  const cards = sentence.cards;
  // The cards never stand already in their right order.
  let tiles = shuffled(
    rng,
    cards.map((card, at) => ({ card, at })),
  );
  for (let tries = 0; tries < 100 && tiles.every((tile, at) => tile.at === at); tries++)
    tiles = shuffled(
      rng,
      cards.map((card, at) => ({ card, at })),
    );
  return makeVietItem(
    stage,
    tier,
    'order',
    cards.join(' '),
    { key: sentence.pictures ? 'order' : 'orderNoPicture' },
    [
      {
        kind: 'order',
        prompt: { key: '' },
        tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile.card } })),
        answer: cards.map((_, at) => tiles.findIndex((tile) => tile.at === at)),
        solved: { key: 'word', params: { word: cards.join(' ') } },
      },
    ],
    [hint(sentence.pictures ? 'hintPicture' : 'hintRead'), hint('hintOrder')],
    { pictures: sentence.pictures },
  );
}
