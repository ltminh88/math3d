// English number agreement for rendered text: a count of 1 takes the singular
// noun and verb ("1 orange", "there is 1 row"), every other count keeps the
// plural the templates and item nouns are written in. Applied once, in the
// shared string renderer, so no template or item noun needs its own variant.
// Vietnamese text never passes through here.

/** Plural -> singular for every countable noun the word problems use. */
const SINGULAR: Readonly<Record<string, string>> = Object.fromEntries(
  (
    'ones one, tens ten, hundreds hundred, thousands thousand, sweets sweet, ' +
    'dots dot, mangoes mango, cakes cake, bananas banana, apples apple, ' +
    'oranges orange, minutes minute, books book, notebooks notebook, ' +
    'marbles marble, crayons crayon, pencils pencil, boxes box, erasers eraser, ' +
    'groups group, balls ball, flowers flower, days day, months month, ' +
    'pieces piece, hours hour, angles angle, chairs chair, rows row, ' +
    'squares square, children child, friends friend, parts part, pages page, ' +
    'chickens chicken, cups cup, cards card, lots lot, batches batch, ' +
    'triangles triangle, rectangles rectangle, circles circle, bottles bottle, ' +
    'vases vase, students student, sheets sheet, plates plate, ' +
    'storybooks storybook, pens pen, people person, turns turn, digits digit, ' +
    'cats cat, dogs dog, dolls doll, ducks duck, cows cow, pigs pig, ' +
    'stones stone, labels label, cars car, bags bag, crates crate, eggs egg, ' +
    'grapes grape, cookies cookie, seeds seed, coins coin, stars star, ' +
    'pills pill, answers answer, pairs pair, options option, marks mark, ' +
    'sides side, segments segment, weeks week, years year, seconds second'
  )
    .split(', ')
    .map((pair) => pair.split(' ') as [string, string]),
);

const PLURALS = Object.keys(SINGULAR).join('|');
// Words templates put between the count and the noun: "1 red marbles",
// "1 more cakes", "1 right angles", "1 equal boxes", "1 toy cars".
const BETWEEN = 'red|blue|yellow|green|more|fewer|right|equal|toy|notebook';
// A count of 1 that is a count, not an addend: not "70 + 1 seats", not a
// decimal or a fraction part.
const ONE = String.raw`(?<![\d.,/+×−-])1`;

const ONE_NOUN = new RegExp(String.raw`${ONE} ((?:(?:${BETWEEN}) )?)(?:${PLURALS})\b`, 'gi');
const ONE_VERB = new RegExp(
  String.raw`(${ONE} (?:(?:${BETWEEN}) )?(?:${PLURALS}|${Object.values(SINGULAR).join('|')}) )(are|have|were)\b`,
  'gi',
);
const VERB_FOR: Readonly<Record<string, string>> = { are: 'is', have: 'has', were: 'was' };
// The reverse direction, for nouns a family writes in the singular
// ("2 equal sweet"): a count other than 1 takes the plural. Place-value
// words and "second" stay out; an attributive noun ("12 notebook labels")
// is left alone by the lookahead for a following noun.
const PLURAL: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(SINGULAR)
    .filter(([, singular]) => !['one', 'ten', 'hundred', 'thousand', 'second'].includes(singular))
    .map(([plural, singular]) => [singular, plural]),
);
const MANY_NOUN = new RegExp(
  String.raw`(?<![\d.,/+×−-])(\d+) ((?:(?:${BETWEEN}) )?)(?:${Object.keys(PLURAL).join('|')})\b(?!\s+(?:${PLURALS}|${Object.keys(PLURAL).join('|')})\b)`,
  'gi',
);

/** Fixes number agreement in one rendered English string. */
export function applyEnglishSingularPlural(text: string): string {
  let out = text.replace(/\b(\d+) ([A-Za-z]+)\(s\)/g, (_m, n: string, word: string) =>
    n === '1' ? `1 ${word}` : `${n} ${word}s`,
  );
  out = out.replace(/\b([Tt])here are 1\b/g, '$1here is 1');
  out = out.replace(/\bare there 1\b/g, 'is there 1');
  out = out.replace(ONE_NOUN, (match, between: string) => {
    const plural = match.slice(2 + between.length).toLowerCase();
    return `1 ${between}${SINGULAR[plural] ?? plural}`;
  });
  out = out.replace(MANY_NOUN, (match, n: string, between: string) => {
    if (n === '1') return match;
    const singular = match.slice(n.length + 1 + between.length).toLowerCase();
    return `${n} ${between}${PLURAL[singular] ?? singular}`;
  });
  out = out.replace(
    ONE_VERB,
    (_m, head: string, verb: string) => `${head}${VERB_FOR[verb.toLowerCase()] ?? verb}`,
  );
  return out;
}
