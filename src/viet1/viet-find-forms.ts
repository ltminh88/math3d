// Finding a sound among three words, true-or-false about a picture, and ordering the cards
// of a short sentence.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { ORDER_SENTENCES } from './order-sentences';
import { TONE_NAMES, type Tone } from './syllable';
import { findPool } from './viet-find-pool';
import { choiceStep, pictured, wordOption } from './viet-forms';
import { makeVietItem, type VietItem, type VietKind } from './viet-item';
import { pick, pickMostlyFresh, pickTarget, shuffled, wrongWords } from './viet-pick';
import type { AnySentence } from './viet-sentence-pick';
import { type VietWord, WORDS_BY_STAGE, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });

export function find(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  kind: VietKind,
  table: readonly VietWord[] = wordsUpTo(stage),
): VietItem {
  const { ready, fresh, askedOf, wrongFor } = findPool(stage, kind, table);
  const target = pickMostlyFresh(rng, ready, fresh);
  const asked = askedOf(target);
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
        // Stage 4 knows only words yet: its line keeps the letters of the cards.
        solved: dealable.length
          ? { key: 'sentence', params: { sentence: cards.join(' ') } }
          : { key: 'word', params: { word: cards.join(' ') } },
      },
    ],
    [hint(sentence.pictures ? 'hintPicture' : 'hintRead'), hint('hintOrder')],
    { pictures: sentence.pictures },
  );
}
