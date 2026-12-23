// Round texts name the things on screen: packing has baskets, not friends to count, and the
// planting counter must not print the total the next question asks for.
import { describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { tf } from '../field/field-strings';
import { hintText } from './forest-hints';
import type { ForestRound } from './forest-round-flow';
import { forestStrings } from './forest-strings';

const ts = forestStrings(defineStrings);
const round = (kind: ForestRound['kind']): ForestRound =>
  ({ kind, dividend: 12, divisor: 3, quotient: 4 }) as ForestRound;

describe('forest and field round texts fit the round', () => {
  it('the first packing hint counts baskets, not friends', () => {
    setLanguage('vi');
    expect(hintText(ts, 1, round('pack'))).toContain('giỏ');
    expect(hintText(ts, 1, round('pack'))).not.toContain('số bạn');
    expect(hintText(ts, 1, round('share'))).toContain('số bạn');
  });

  it('the planting counter does not print the total being asked', () => {
    setLanguage('vi');
    expect(tf('planted', { count: 3, total: 18 })).not.toContain('18');
    setLanguage('en');
    expect(tf('planted', { count: 3, total: 18 })).not.toContain('18');
    setLanguage('vi');
  });
});
