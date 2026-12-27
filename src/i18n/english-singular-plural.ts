// English number agreement for rendered text: a count of 1 takes the singular
// noun and verb ("1 orange", "there is 1 row"), every other count keeps the
// plural the templates and item nouns are written in. Applied once, in the
// shared string renderer, so no template or item noun needs its own variant.
// Vietnamese text never passes through here.

/** Plural -> singular for every countable noun the rendered text uses,
 * word problems and interface counts alike. */
const SINGULAR: Readonly<Record<string, string>> = {
  ones: 'one',
  tens: 'ten',
  hundreds: 'hundred',
  thousands: 'thousand',
  sweets: 'sweet',
  dots: 'dot',
  mangoes: 'mango',
  cakes: 'cake',
  bananas: 'banana',
  apples: 'apple',
  strawberries: 'strawberry',
  carrots: 'carrot',
  oranges: 'orange',
  minutes: 'minute',
  books: 'book',
  notebooks: 'notebook',
  marbles: 'marble',
  crayons: 'crayon',
  pencils: 'pencil',
  boxes: 'box',
  erasers: 'eraser',
  groups: 'group',
  balls: 'ball',
  balloons: 'balloon',
  rabbits: 'rabbit',
  butterflies: 'butterfly',
  bees: 'bee',
  birds: 'bird',
  flowers: 'flower',
  days: 'day',
  months: 'month',
  pieces: 'piece',
  hours: 'hour',
  angles: 'angle',
  chairs: 'chair',
  rows: 'row',
  squares: 'square',
  children: 'child',
  friends: 'friend',
  parts: 'part',
  pages: 'page',
  chickens: 'chicken',
  cups: 'cup',
  cards: 'card',
  lots: 'lot',
  batches: 'batch',
  triangles: 'triangle',
  rectangles: 'rectangle',
  circles: 'circle',
  bottles: 'bottle',
  vases: 'vase',
  students: 'student',
  sheets: 'sheet',
  plates: 'plate',
  storybooks: 'storybook',
  pens: 'pen',
  people: 'person',
  turns: 'turn',
  digits: 'digit',
  cats: 'cat',
  dogs: 'dog',
  dolls: 'doll',
  ducks: 'duck',
  cows: 'cow',
  pigs: 'pig',
  stones: 'stone',
  labels: 'label',
  cars: 'car',
  bags: 'bag',
  crates: 'crate',
  eggs: 'egg',
  grapes: 'grape',
  cookies: 'cookie',
  seeds: 'seed',
  coins: 'coin',
  stars: 'star',
  pills: 'pill',
  answers: 'answer',
  pairs: 'pair',
  options: 'option',
  marks: 'mark',
  sides: 'side',
  segments: 'segment',
  weeks: 'week',
  years: 'year',
  seconds: 'second',
  windows: 'window',
  floors: 'floor',
  items: 'item',
  spoonfuls: 'spoonful',
  degrees: 'degree',
  millilitres: 'millilitre',
  tries: 'try',
  bars: 'bar',
  seats: 'seat',
  fingers: 'finger',
  steps: 'step',
};

const PLURALS = Object.keys(SINGULAR).join('|');
// Words templates put between the count and the noun: "1 red marbles",
// "1 more cakes", "1 right angles", "1 equal boxes", "1 toy cars",
// "1 such boxes", "+1 English coins".
const BETWEEN = 'red|blue|yellow|green|more|fewer|right|equal|toy|notebook|such|english';
// A count of 1 that is a count, not an addend or part of a larger number:
// not "400 + 20 + 1 books", not "21", "0.1", "1:1" or "Q1". Division
// blocks too ("100 ÷ 1 millilitres", "100 : 1 millilitres"), but a sentence
// colon does not ("Plot turned: 1 row of 5"): ÷ and : block only with a
// digit in front of them, and the colon only with a space in front of it
// too, so a numbered label ("Step 2: 1 apple") is not read as division.
const ONE = String.raw`(?<![\d.,/:A-Za-z])(?<![+×−\-=] )(?<!\d ?÷ )(?<!\d : )1`;
// The two wallets write "1 E coins" / "1 T coins". Only the capital letter
// and only before "coins": a lowercase "1 t boxes" is tonnes, not a wallet,
// so this branch runs without the case-insensitive flag the others use.
const ONE_COIN = new RegExp(String.raw`${ONE} ([ET]) coins( are| have| were)?\b`, 'g');

const ONE_NOUN = new RegExp(String.raw`${ONE} ((?:(?:${BETWEEN}) )?)(?:${PLURALS})\b`, 'gi');
const ONE_VERB = new RegExp(
  String.raw`(${ONE} (?:(?:${BETWEEN}) )?(?:${PLURALS}|${Object.values(SINGULAR).join('|')}) )(are|have|were)\b`,
  'gi',
);
const VERB_FOR: Readonly<Record<string, string>> = { are: 'is', have: 'has', were: 'was' };
// No reverse rule (a count other than 1 forcing the plural): it rewrote
// "the 0 mark of the ruler" and attributive nouns. A family that writes a
// noun in the singular (meas-gram once had "2 equal sweet") must fix it at
// its source instead.

/** Fixes number agreement in one rendered English string. */
export function applyEnglishSingularPlural(text: string): string {
  let out = text.replace(/\b(\d+) ([A-Za-z]+)\(s\)/g, (_m, n: string, word: string) =>
    n === '1' ? `1 ${word}` : `${n} ${word}s`,
  );
  // "There are 1 000 / 1,000 / 1.5" is a larger number, not a count of one.
  out = out.replace(/\b([Tt])here are 1(?![.,]?\d| \d{3}\b)/g, '$1here is 1');
  out = out.replace(/\bare there 1(?![.,]?\d| \d{3}\b)/g, 'is there 1');
  out = out.replace(ONE_NOUN, (match, between: string) => {
    const plural = match.slice(2 + between.length).toLowerCase();
    return `1 ${between}${SINGULAR[plural] ?? plural}`;
  });
  out = out.replace(
    ONE_VERB,
    (_m, head: string, verb: string) => `${head}${VERB_FOR[verb.toLowerCase()] ?? verb}`,
  );
  out = out.replace(
    ONE_COIN,
    (_m, letter: string, verb?: string) =>
      `1 ${letter} coin${verb ? ` ${VERB_FOR[verb.trim()] ?? verb.trim()}` : ''}`,
  );
  return out;
}
