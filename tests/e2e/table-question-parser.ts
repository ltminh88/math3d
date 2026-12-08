// Shared parser for R188 table-question forms (tests only).
//
// Every table fact renders in one of six forms — direct, find-factor-a,
// find-factor-b, div-link, groups (word story) or count-on — and the shown
// form decides the answer. The four specs that solved quiz items each grew
// their own inline copy of this parser (ca128f1), and two older copies
// (lesson-walkthrough-helpers, pwa-offline) still only understood the direct
// form, which is what went red a second time on CI #124 (R202). There is now
// exactly one copy: parse it here, read it through the locator helpers.
import type { Locator } from '@playwright/test';

export interface TableQuestion {
  answer: number;
  /** The two factors of the underlying mul triple (a, b) — for target checks. */
  fx: number;
  fy: number;
  /** Rendered text used as the question label. */
  label: string;
}

/** Pure: the answer + factors of one rendered table question, in any form. */
export function parseTableQuestion(
  equation: string,
  story: string,
  ask = '',
  choices: { label: string; value: number }[] = [],
): Omit<TableQuestion, 'label'> {
  const a = ask.trim();
  // Phase 04 which-fact: "Phép tính nào có kết quả bằng 24?" — the answer is
  // the target; the factors come from the correct choice's label.
  let am = a.match(/(?:bằng|equals)\s*(\d+)\s*\?/);
  if (am) {
    const target = Number(am[1]);
    const correct = choices.find((c) => c.value === target);
    const label = correct?.label ?? '';
    const mul = label.match(/^(\d+)\s*×\s*(\d+)$/);
    if (mul) return { answer: target, fx: Number(mul[1]), fy: Number(mul[2]) };
    const div = label.match(/^(\d+)\s*:\s*(\d+)$/);
    if (div) return { answer: target, fx: Number(div[1]) / Number(div[2]), fy: Number(div[2]) };
    throw new Error(`cannot parse which-fact choices for target ${target}`);
  }
  // Phase 04 compare-sign: "Điền dấu thích hợp: 6 × 4 ☐ 25" — the answer is
  // the sign code ('<' = 1, '=' = 2, '>' = 3, matching the option values).
  am = a.match(/(\d+)\s*([×:])\s*(\d+)\s*☐\s*(\d+)/);
  if (am) {
    const [x, y, cmp] = [Number(am[1]), Number(am[3]), Number(am[4])];
    const result = am[2] === '×' ? x * y : x / y;
    const fx = am[2] === '×' ? x : x / y;
    const fy = y;
    return { answer: result < cmp ? 1 : result === cmp ? 2 : 3, fx, fy };
  }
  const eq = equation.trim();
  if (eq) {
    // Direct: "a × b = ?" asks the product; "c : b = ?" asks the quotient.
    let m = eq.match(/^(\d+)\s*([×:])\s*(\d+)\s*=/);
    if (m) {
      const [a, b] = [Number(m[1]), Number(m[3])];
      return m[2] === '×' ? { answer: a * b, fx: a, fy: b } : { answer: a / b, fx: a / b, fy: b };
    }
    // Find-factor-a: "? × b = c" asks a.
    m = eq.match(/^\?\s*×\s*(\d+)\s*=\s*(\d+)$/);
    if (m) {
      const f = Number(m[2]) / Number(m[1]);
      return { answer: f, fx: f, fy: Number(m[1]) };
    }
    // Find-factor-b: "a × ? = c" asks b.
    m = eq.match(/^(\d+)\s*×\s*\?\s*=\s*(\d+)$/);
    if (m) {
      const f = Number(m[2]) / Number(m[1]);
      return { answer: f, fx: Number(m[1]), fy: f };
    }
    // Div-link on a div fact: "? : b = a" asks the dividend c = a * b.
    m = eq.match(/^\?\s*:\s*(\d+)\s*=\s*(\d+)$/);
    if (m) {
      const [b, a] = [Number(m[1]), Number(m[2])];
      return { answer: a * b, fx: a, fy: b };
    }
    // Count-on: "a, 2a, …, ?" asks the next term. One shown term (b = 2):
    // the step is the term itself.
    m = eq.match(/^([\d, ]+),\s*\?$/);
    if (m) {
      const terms = (m[1] ?? '').split(',').map((s) => Number(s.trim()));
      const last = terms[terms.length - 1] ?? 0;
      const step = terms.length > 1 ? (terms[1] ?? 0) - (terms[0] ?? 0) : (terms[0] ?? 0);
      return { answer: last + step, fx: terms[0] ?? 0, fy: terms.length + 1 };
    }
    throw new Error(`cannot parse equation: ${eq}`);
  }
  const s = story.trim();
  // Groups (mul): "Có b nhóm, mỗi nhóm a …" asks the product.
  let m = s.match(/Có (\d+) nhóm, mỗi nhóm (\d+)/);
  if (m) return { answer: Number(m[1]) * Number(m[2]), fx: Number(m[2]), fy: Number(m[1]) };
  // Groups (div): "Có c …, chia đều vào b nhóm" asks the share.
  m = s.match(/Có (\d+).*chia đều vào (\d+) nhóm/);
  if (m) {
    const share = Number(m[1]) / Number(m[2]);
    return { answer: share, fx: share, fy: Number(m[2]) };
  }
  throw new Error(`cannot parse groups story: ${s}`);
}

/** Reads the rendered table question inside a dialog (Node context). */
export async function readTableQuestion(content: Locator): Promise<TableQuestion> {
  const eqEl = content.locator('.equation');
  const storyEl = content.locator('.quiz-word-story');
  const askEl = content.locator('.quiz-word-ask');
  const equation = (await eqEl.count()) > 0 ? ((await eqEl.textContent()) ?? '') : '';
  const story = (await storyEl.count()) > 0 ? ((await storyEl.textContent()) ?? '') : '';
  const ask = (await askEl.count()) > 0 ? ((await askEl.textContent()) ?? '') : '';
  // Phase 04: which-fact needs the choice labels (the kbd digit is part of
  // the button text, so read the label span, not the whole button).
  const choices = await content.locator('.answers .answer').evaluateAll((els) =>
    els.map((el) => ({
      label: (el.querySelector('span')?.textContent ?? el.textContent ?? '').trim(),
      value: Number((el as HTMLElement).dataset.value),
    })),
  );
  const label = equation.trim() || story.trim() || ask.trim();
  return { ...parseTableQuestion(equation, story, ask, choices), label };
}

/** The answer only. */
export async function readTableQuestionAnswer(content: Locator): Promise<number> {
  return (await readTableQuestion(content)).answer;
}
