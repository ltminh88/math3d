// Second shapes of five bare B2 add/sub skills (M7, question variety). Each skill
// draws its first or second shape 50/50 at every tier; the second one reuses the
// first one's numbers, so the arithmetic, the range and the answer never change —
// only the way the question is asked: a classmate's mental sum to judge, a
// bookshop's stock, a smudged digit, a frog on the number line, letters into
// mailboxes. Spread into the dispatcher after the base generators.
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { pickName } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { addSubChain, mentalRound } from './add-sub-calc-generators';
import { missingDigit } from './add-sub-error-generators';
import { numberLine } from './add-sub-format-generators';
import { matchAddSub } from './add-sub-match-generator';
import { arithmeticItem, ref } from './arithmetic-distractors';
import { RANGE_1000 } from './arithmetic-ranges';
import { type ShapeGenerator, twoShapes } from './arithmetic-two-shapes';

/** Re-asks a base item: new story and step prompts, same params, answers and scene. */
const reask = (
  base: PracticeItem,
  story: string,
  prompts: readonly string[],
  extra: Readonly<Record<string, string | number>> = {},
): PracticeItem => {
  const params = { ...extra, ...base.story.params };
  return {
    ...base,
    story: ref(story, Object.keys(params).length > 0 ? params : undefined),
    steps: base.steps.map((s, i) => ({
      ...s,
      prompt: ref(prompts[i] ?? s.prompt.key, s.prompt.params),
    })),
  };
};

/** The round slips a child makes on each tier's mental sums (hundreds, tens, fifties). */
const MENTAL_SLIPS: Readonly<Record<SkillTier, readonly number[]>> = {
  1: [100, -100],
  2: [10, -10, 100, -100],
  3: [50, -50, 100, -100],
};

/** "Bạn Mai nhẩm: 300 + 400 = 800. Đúng hay sai?" on a mental-round calc. */
const mentalCheck: ShapeGenerator = (rng, tier) => {
  let base = mentalRound(rng, tier);
  for (let t = 0; t < 20 && base.story.key !== 'mentalCalc'; t++) base = mentalRound(rng, tier);
  const first = base.steps[0];
  const ok = base.story.key === 'mentalCalc' && first?.kind === 'number';
  const expr = ok ? String(base.story.params?.expr) : '300 + 200';
  const answer = ok && first?.kind === 'number' ? first.answer : 500;
  const slips = MENTAL_SLIPS[tier].map((d) => answer + d).filter((v) => v >= 0 && v <= RANGE_1000);
  const truth = rng() < 0.5;
  const shown = truth ? answer : pick(rng, slips);
  const name = pickName(rng);
  const step: ReasoningStep = {
    kind: 'verdict',
    prompt: ref('isNameMentalTrue', { name }),
    statement: ref('stmtEq', { text: expr, value: shown }),
    answer: truth,
    ...(truth ? {} : { fix: { prompt: ref('askCorrect'), answer } }),
  };
  return arithmeticItem(
    'add-sub-mental-round',
    tier,
    ref('mentalCheck', { name, expr, shown }),
    [step],
    truth ? [] : [answer],
  );
};

const SHOP_STORY: Readonly<Record<string, string>> = {
  '++': 'chainShopBuyBuy',
  '+−': 'chainShopBuySell',
  '−+': 'chainShopSellBuy',
  '−−': 'chainShopSellSell',
};

/** The chain as a bookshop's notebooks: gets (+) or sells (−) twice. */
const chainShop: ShapeGenerator = (rng, tier) => {
  let base = addSubChain(rng, tier);
  const sellsAll = (i: PracticeItem) =>
    i.story.params?.op1 === '−' && Number(i.story.params?.b) >= Number(i.story.params?.a);
  for (let t = 0; t < 20 && sellsAll(base); t++) base = addSubChain(rng, tier);
  const { a, b, c, op1, op2 } = base.story.params ?? {};
  const story = SHOP_STORY[`${op1}${op2}`] ?? 'chainShopBuyBuy';
  const [s0, s1] = base.steps as [ReasoningStep, ReasoningStep];
  const after = op1 === '+' ? 'askShopAfterBuy' : 'askShopAfterSell';
  return {
    ...base,
    story: ref(story, { a: a ?? 0, b: b ?? 0, c: c ?? 0, op1: op1 ?? '+', op2: op2 ?? '+' }),
    steps: [
      { ...s0, prompt: ref(after, { b: b ?? 0 }) },
      { ...s1, prompt: ref(op2 === '−' ? 'askShopFinalLeft' : 'askShopFinal') },
    ],
  };
};

/** The jumps as a frog's hops, "lùi 500, lùi 10" — no signed numbers in Grade 3. */
const numberLineFrog: ShapeGenerator = (rng, tier) => {
  const base = numberLine(rng, tier);
  const jumps = String(base.story.params?.jumps ?? '0')
    .split(', ')
    .map(Number);
  const dir = jumps.some((by) => by < 0) ? 'Back' : 'Forward';
  const hops = Object.fromEntries(jumps.map((by, i) => [`j${i + 1}`, Math.abs(by)]));
  return reask(base, `numberLineFrog${dir}${Math.max(1, jumps.length)}`, ['askFrogLanding'], hops);
};

/** The missing digit as a smudge in a classmate's (correct) notebook. */
const missingSmudge: ShapeGenerator = (rng, tier) => {
  const base = missingDigit(rng, tier);
  return reask(base, 'missingDigitSmudge', ['askSmudgedDigit'], { name: pickName(rng) });
};

export const ADD_SUB_SECOND_SHAPE_GENERATORS: Readonly<Record<string, ShapeGenerator>> = {
  'add-sub-mental-round': twoShapes(mentalRound, mentalCheck),
  'add-sub-1000-chain': twoShapes(addSubChain, chainShop),
  'add-missing-digit': twoShapes(missingDigit, missingSmudge),
  'add-sub-number-line': twoShapes(numberLine, numberLineFrog),
  'add-sub-match': twoShapes(matchAddSub, (rng, tier) =>
    reask(matchAddSub(rng, tier), 'matchMailbox', ['matchMailboxPrompt']),
  ),
};
