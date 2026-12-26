// A later step's hints speak about the calculation in hand: they neither repeat the rule of the
// step before nor copy the question back.
import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import type { HintRung } from '../../learning/hint-ladder';
import { mulberry32 } from '../../learning/seeded-rng';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { gardenHintText } from './garden-hints';
import { buildGardenItem, GARDEN_SKILLS } from './garden-round-plan';
import { gardenStrings } from './garden-strings';

const gs = gardenStrings(defineStrings);

/** Every product and sum a step asks for on its own, with its answer and the hints of rungs 2 to 4. */
function parts(): Map<string, { answer: number; hints: string[] }> {
  const found = new Map<string, { answer: number; hints: string[] }>();
  for (const id of GARDEN_SKILLS)
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = buildGardenItem(id, mulberry32(seed), tier);
        playableSteps(item).forEach((step, index) => {
          if (step.prompt.key !== 'askPart' || step.kind !== 'number') return;
          found.set(String(step.prompt.params?.text), {
            answer: step.answer,
            hints: ([2, 3, 4] as HintRung[]).map((rung) => gardenHintText(gs, rung, item, index)),
          });
        });
      }
  return found;
}

afterEach(() => setLanguage('vi'));

describe('the hints of the step in hand', () => {
  it('say what a product means, then ways to work it out', () => {
    const all = parts();
    expect(all.get('9 × 4')?.hints).toEqual([
      '9 × 4 là 9 được lấy 4 lần.',
      'Tính 9 × 3 trước, rồi thêm một lần 9.',
      'Đếm từng bước: 9, 18, 27, ?',
    ]);
    expect(all.get('3 × 20')?.hints.slice(1)).toEqual([
      'Nghĩ: 3 lần 2 chục là mấy chục?',
      'Đếm từng bước: 20, 40, ?',
    ]);
    expect(all.get('2 × 26')?.hints.slice(1)).toEqual([
      'Tách 26 thành 20 và 6, nhân từng phần rồi cộng lại.',
      'Tính 2 × 20 và 2 × 6, rồi cộng hai kết quả lại.',
    ]);
    // Counted by twos, "5, ?" would not show the step.
    expect(all.get('5 × 2')?.hints[2]).toBe('5 thêm 5 nữa là mấy?');
    expect(all.get('2 × 30')?.hints[2]).toBe('30 thêm 30 nữa là mấy?');
  });

  it('count on in a sum of two small numbers, which has no tens', () => {
    const all = parts();
    for (const [part, { hints }] of all)
      if (/^\d \+ \d$/.test(part)) {
        expect(hints.join(' '), part).not.toMatch(/chục|hàng/);
        expect(hints.join(' '), 'the question again').not.toContain(part);
      }
    expect(all.get('7 + 3')?.hints).toEqual([
      'Gộp 7 và 3 lại làm một.',
      'Bắt đầu từ 7, đếm thêm 3 nữa.',
      'Đếm từng bước: 7, 8, 9, ?',
    ]);
    expect(all.get('2 + 6')?.hints[2]).toBe('Đếm từng bước: 6, 7, ?');
    expect(all.get('9 + 1')?.hints[2]).toBe('Số liền sau của 9 là số nào?');
    expect(all.get('10 + 20')?.hints[2]).toBe('Nghĩ: 1 chục cộng 2 chục là mấy chục?');
    expect(all.get('30 + 6')?.hints[2]).toBe('Bắt đầu ở hàng đơn vị: 0 + 6 bằng mấy?');
  });

  it.each(['vi', 'en'] as const)('differ, stay short and never tell the answer, %s', (lang) => {
    setLanguage(lang);
    const all = parts();
    expect(all.size).toBeGreaterThan(300);
    for (const [part, { answer, hints }] of all) {
      expect(new Set(hints).size, part).toBe(3);
      const asked: string[] = part.match(/\d+/g) ?? [];
      for (const hint of hints) {
        expect(hint.length, hint).toBeLessThanOrEqual(79);
        expect(hint, 'the question, copied').not.toContain(`${part} = ?`);
        // "lấy 9 4 lần" was read as ninety-four times.
        expect(hint, 'two numbers side by side').not.toMatch(/\d \d/);
        expect(hint, 'a row of one number shows no step').not.toMatch(/: \d+, \?/);
        const told = (hint.match(/\d+/g) ?? []).filter((n) => !asked.includes(n));
        expect(told, hint).not.toContain(String(answer));
      }
    }
  });

  it('do not repeat what the step before was told', () => {
    for (const id of GARDEN_SKILLS)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 40; seed++) {
          const item = buildGardenItem(id, mulberry32(seed), tier);
          const steps = playableSteps(item);
          steps.forEach((step, index) => {
            // Two gaps of one pattern are the same question twice and share their rule.
            if (index === 0 || step.prompt.key === steps[index - 1]?.prompt.key) return;
            for (const rung of [2, 3] as const)
              expect(
                gardenHintText(gs, rung, item, index),
                `${id} tier ${tier} seed ${seed} step ${index} rung ${rung}`,
              ).not.toBe(gardenHintText(gs, rung, item, index - 1));
          });
        }
  });
});
