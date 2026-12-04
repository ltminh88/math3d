// A small grammar for checking sentence-builder content (pure): every card gets its possible
// word classes, and an order of cards is grammatical when some tagging of it matches one of a
// few sentence shapes, questions and a fronted place phrase included. A builder item is only
// valid when exactly one order of its cards is grammatical, so a child is never marked wrong
// for another correct sentence. The shapes ignore meaning and agreement on purpose: they let
// through more orders than English does, never fewer.
import { lookWordByName } from '../content/look/look-units';

export type CardTag =
  | 'SUBJ'
  | 'OBJ'
  | 'PRON'
  | 'DET'
  | 'ADJ'
  | 'NOUN'
  | 'VERB'
  | 'BE'
  | 'AUX'
  | 'PREP';

const words = (tag: CardTag, list: string): [string, CardTag][] =>
  list.split(' ').map((w) => [w, tag]);

const LEXICON: ReadonlyMap<string, readonly CardTag[]> = (() => {
  const map = new Map<string, CardTag[]>();
  for (const [word, tag] of [
    ...words('SUBJ', 'i we he she they'),
    ...words('OBJ', 'me us him them'),
    ...words('PRON', 'you it'),
    ...words('DET', 'a an the my our your his her their some two three'),
    ...words('ADJ', 'big small new long'),
    ...words('BE', 'am is are'),
    ...words('AUX', 'can'),
    ...words('PREP', 'in on at to with under'),
    ...words(
      'VERB',
      'have has like likes love see use open close read ride play kick hug help wash brush make ' +
        'clean visit feed wear eat drink find draw watch want need carry pet swim fly sing',
    ),
    ['put on', 'VERB'] as [string, CardTag],
  ]) {
    map.set(word, [...(map.get(word) ?? []), tag]);
  }
  return map;
})();

/** The word classes a card can take, or null for a word the game has not taught. */
export function cardTags(card: string): readonly CardTag[] | null {
  const word = card.toLowerCase();
  const tags = [...(LEXICON.get(word) ?? [])];
  const bank = lookWordByName(word) ?? lookWordByName(word.replace(/s$/, ''));
  if (bank && !tags.some((t) => t !== 'VERB')) tags.push('NOUN');
  return tags.length > 0 ? tags : null;
}

const NP = '(?:PRON|(?:DET )?(?:ADJ )?NOUN)';
const SUBJECT = `(?:SUBJ|${NP})`;
const OBJECT = `(?:OBJ|${NP})`;
const PLACE = `(?:PREP ${OBJECT})`;
const VERB_TAIL = `(?: ${OBJECT})?(?: ${OBJECT})?(?: ${PLACE})?`;
const COMPLEMENT = `(?:ADJ|${OBJECT}|${PLACE})`;

const SHAPES: readonly RegExp[] = [
  `${SUBJECT} VERB${VERB_TAIL}`,
  `${SUBJECT} AUX VERB${VERB_TAIL}`,
  `${SUBJECT} BE ${COMPLEMENT}`,
  `AUX ${SUBJECT} VERB${VERB_TAIL}`,
  `BE ${SUBJECT} ${COMPLEMENT}`,
  `${PLACE} ${SUBJECT} VERB${VERB_TAIL}`,
  `${PLACE} ${SUBJECT} BE ${COMPLEMENT}`,
  `VERB${VERB_TAIL}`,
].map((shape) => new RegExp(`^${shape}$`));

function* taggings(tags: readonly (readonly CardTag[])[]): Generator<string> {
  const [first, ...rest] = tags;
  if (!first) {
    yield '';
    return;
  }
  for (const tag of first) {
    for (const tail of taggings(rest)) yield tail ? `${tag} ${tail}` : tag;
  }
}

function isGrammatical(cards: readonly string[]): boolean {
  const tags = cards.map(cardTags);
  if (tags.some((t) => t === null)) return false;
  for (const tagging of taggings(tags as CardTag[][])) {
    if (SHAPES.some((shape) => shape.test(tagging))) return true;
  }
  return false;
}

function* permutations(cards: readonly string[]): Generator<string[]> {
  if (cards.length <= 1) {
    yield [...cards];
    return;
  }
  for (const [i, card] of cards.entries()) {
    for (const rest of permutations(cards.filter((_, j) => j !== i))) yield [card, ...rest];
  }
}

/** Every distinct order of the cards that is grammatical, the given order first when it is. */
export function grammaticalOrders(cards: readonly string[]): string[][] {
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const order of permutations(cards)) {
    const key = order.join(' ');
    if (seen.has(key)) continue;
    seen.add(key);
    if (isGrammatical(order)) out.push(order);
  }
  return out;
}
