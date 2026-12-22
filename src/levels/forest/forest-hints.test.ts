import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import type { HintRung } from '../../learning/hint-ladder';
import { hintText } from './forest-hints';
import type { ForestRound, RoundKind } from './forest-round-flow';
import { forestStrings } from './forest-strings';

const ts = forestStrings(defineStrings);
const round = (kind: RoundKind): ForestRound => ({
  kind,
  factKey: 'div:30/3',
  dividend: 30,
  divisor: 3,
  quotient: 10,
});

afterEach(() => setLanguage('vi'));

describe('forest hint ladder', () => {
  it('the first hint of a fact family points at the sums: no fruit or friend is on screen', () => {
    setLanguage('vi');
    expect(hintText(ts, 1, round('family'))).toBe(
      'Đọc lại phép tính thật chậm nhé. Bạn làm được mà!',
    );
    setLanguage('en');
    expect(hintText(ts, 1, round('family'))).toBe('Read the sums again slowly. You can do it!');
  });

  it('sharing and packing rounds still start by counting the fruit', () => {
    setLanguage('vi');
    for (const kind of ['share', 'pack'] as const)
      expect(hintText(ts, 1, round(kind))).toContain('Đếm lại số quả');
  });

  it('a fact family keeps its own later hints', () => {
    setLanguage('vi');
    const later = ([2, 3, 4] as HintRung[]).map((rung) => hintText(ts, rung, round('family')));
    expect(later).toEqual([
      'Xem nè: 30 quả chia thành 3 nhóm, mỗi nhóm 10 quả.',
      'Đếm thêm 3: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30',
      'Nhớ phép nhân nhé: ? × 3 = 30',
    ]);
  });
});
