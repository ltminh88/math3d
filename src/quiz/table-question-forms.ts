// Table-question forms (R188): one × / : fact, several visible question forms.
// The fact key and Leitner stay untouched (stats, stars, daily unchanged); only
// the visible form varies. The signature of a shown question is `key + form`,
// so a replayed fact in a new form is a new question for the repeat meter.
// Pure (no DOM): the repeat meter imports this module too.
import { TABLES } from '../config/world-constants';
import { type FactKey, parseFactKey } from '../learning/fact-key';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';

/** One visible form of a table-fact question. 'find-factor' has two orientations. */
export type TableQuestionForm =
  | 'direct'
  | 'find-factor-a'
  | 'find-factor-b'
  | 'div-link'
  | 'groups'
  | 'count-on'
  | 'which-fact'
  | 'compare-sign';

/** The five form kinds (R188): find-factor covers both orientations. */
export type TableFormKind = 'direct' | 'find-factor' | 'div-link' | 'groups' | 'count-on';

/** A compare-sign option. Its numeric code ('<' = 1, '=' = 2, '>' = 3) is the
 *  option value: option values must stay ≥ 1 (daily-question.test.ts). */
export type CompareSign = '<' | '=' | '>';

export function compareSignCode(sign: CompareSign): number {
  return sign === '<' ? 1 : sign === '=' ? 2 : 3;
}

export function compareSignOfCode(code: number): CompareSign {
  return code === 1 ? '<' : code === 2 ? '=' : '>';
}

/** How many nouns the groups story can use (table-form-strings.ts defines them). */
export const TABLE_GROUP_NOUN_COUNT = 4;

function fnv1a(s: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Fingerprint of one shown form of a fact — recorded into `seen` like Phase 2. */
export function tableFormFingerprint(factKey: string, form: TableQuestionForm): number {
  return fnv1a(`${factKey}|${form}`);
}

/** The fingerprint of a built question, if it has a table form (undefined otherwise). */
export function tableQuestionFingerprint(q: {
  factKey: string;
  form?: TableQuestionForm;
}): number | undefined {
  return q.form === undefined ? undefined : tableFormFingerprint(q.factKey, q.form);
}

/**
 * Which factor is the table (the first factor of `a × b`, read as a taken b
 * times): the filtered table, else a random
 * valid one. Moved here from learning-quiz-adapter so the meter orients a fact
 * exactly the way the game does (lesson/daily runs use table 0).
 */
export function orientTableFact(key: FactKey, table: number, rng: Rng): [number, number] {
  const parsed = parseFactKey(key);
  if (parsed?.op !== 'mul') throw new Error(`table-forms: not a multiplication fact "${key}"`);
  const { min, max } = parsed;
  if (table === min || table === max) return [table, table === min ? max : min];
  const ways: Array<[number, number]> = [[min, max]];
  if (min !== max) ways.push([max, min]);
  const valid = ways.filter(([a]) => TABLES.includes(a));
  return pick(rng, valid.length ? valid : ways);
}

/**
 * Forms a fact may show at this Leitner box. Box 1 shows the easy forms
 * (direct, div-link) plus groups; box ≥ 2 adds the hard
 * forms (find-factor, count-on, which-fact); box ≥ 3 adds compare-sign; box ≥ 4
 * drops direct (the child knows the fact by then — ask it another way).
 * Count-on only counts by a small step: the sequence shows `count - 1` terms
 * before "?", so it is offered only when 2 ≤ count ≤ 5.
 */
export function eligibleTableForms(
  op: 'mul' | 'div',
  box: number,
  count: number,
): TableQuestionForm[] {
  const forms: TableQuestionForm[] = ['direct', 'div-link'];
  if (box < 2) return [...forms, 'groups'];
  forms.push('find-factor-a', 'find-factor-b', 'groups');
  if (op === 'mul' && count >= 2 && count <= 5) forms.push('count-on');
  forms.push('which-fact');
  if (box >= 3) forms.push('compare-sign');
  if (box >= 4) return forms.filter((f) => f !== 'direct');
  return forms;
}

/**
 * Picks a form by rng, avoiding forms this fact has just seen (their fingerprints
 * are in `seen`) and, after them, the forms in `avoid` (the previous run of this
 * lesson / daily plus this run). Order: a form in neither, else one not in
 * `avoid`, else any eligible form — the seen list is capped, so a fact cycles
 * through its forms. An empty `avoid` picks exactly as without it.
 */
export function pickTableForm(
  op: 'mul' | 'div',
  box: number,
  count: number,
  factKey: string,
  seen: readonly number[] | undefined,
  rng: Rng,
  avoid: readonly number[] = [],
): TableQuestionForm {
  const eligible = eligibleTableForms(op, box, count);
  const outside = (fps: readonly number[]) =>
    eligible.filter((f) => !fps.includes(tableFormFingerprint(factKey, f)));
  const fresh = outside([...(seen ?? []), ...avoid]);
  const notLastRun = outside(avoid);
  return pick(rng, fresh.length > 0 ? fresh : notLastRun.length > 0 ? notLastRun : eligible);
}

/**
 * The (first, second, big) triple of a table question, for rendering:
 * mul is (a, b, product), div is (quotient, divisor, dividend). Derived only
 * from the stable fields — `answer` is the asked value and varies by form.
 */
export function tableTriple(q: {
  factKey: string;
  a: number;
  b: number;
  answer: number;
  c?: number;
}): { x: number; y: number; z: number } {
  return q.factKey.startsWith('div:')
    ? { x: q.a / q.b, y: q.b, z: q.c ?? q.a }
    : { x: q.a, y: q.b, z: q.c ?? q.a * q.b };
}

/** The completed equation shown in the feedback, e.g. `3 × 4 = 12` / `12 : 3 = 4`. */
export function tableQuestionSolved(q: {
  factKey: string;
  a: number;
  b: number;
  answer: number;
  c?: number;
}): string {
  const { x, y, z } = tableTriple(q);
  return q.factKey.startsWith('div:') ? `${z} : ${y} = ${x}` : `${x} × ${y} = ${z}`;
}

/** The value a form asks for, from the built question's own fields (walkthrough oracle). */
export function expectedTableAnswer(q: {
  factKey: string;
  a: number;
  b: number;
  answer: number;
  c?: number;
  form?: TableQuestionForm;
  compareTo?: number;
}): number {
  const { x, y, z } = tableTriple(q);
  if (q.form === 'compare-sign') {
    if (q.compareTo === undefined) throw new Error('table-forms: compare-sign needs compareTo');
    const result = q.factKey.startsWith('div:') ? x : z;
    return compareSignCode(result < q.compareTo ? '<' : result > q.compareTo ? '>' : '=');
  }
  if (q.factKey.startsWith('div:')) {
    if (q.form === 'find-factor-b') return y;
    if (q.form === 'div-link') return z;
    return x;
  }
  if (q.form === 'find-factor-a' || q.form === 'div-link') return x;
  if (q.form === 'find-factor-b') return y;
  return z;
}

/**
 * Two wrong factors near the answer (1..10), preferring the other factor of
 * the triple — a near miss for a find-factor / div-link question.
 */
export function nearFactorDistractors(answer: number, other: number, rng: Rng): number[] {
  const candidates = [...new Set([answer - 2, answer - 1, answer + 1, answer + 2, other])].filter(
    (n) => n >= 1 && n <= 10 && n !== answer,
  );
  return shuffle(rng, candidates).slice(0, 2);
}

/**
 * Two wrong dividends near `c` (steps of the divisor), for the div-link form
 * on a div fact (`? : b = a`): one step short, one step too far.
 */
export function nearDividendDistractors(c: number, divisor: number, rng: Rng): number[] {
  const candidates = [
    ...new Set([c - divisor, c + divisor, c - 2 * divisor, c + 2 * divisor]),
  ].filter((n) => n > 0 && n !== c);
  return shuffle(rng, candidates).slice(0, 2);
}
