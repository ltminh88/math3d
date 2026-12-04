// "Kém" round-trip (Toán P6): "h giờ kém k" ⟺ (h−1):(60−k) for every shown time,
// including the 12 → 1 wrap; the phrase names the same instant as the face time.
import { describe, expect, it } from 'vitest';
import {
  isKemMinute,
  kemFromShown,
  kemHour,
  kemMinutes,
  kemToFaceMinutes,
  kemToShown,
} from './time-format-strings';

describe('kem phrase conversions', () => {
  it('the hour coming wraps 12 to 1', () => {
    expect(kemHour(12)).toBe(1);
    expect(kemHour(7)).toBe(8);
    expect(kemHour(1)).toBe(2);
  });

  it('minutes to the hour', () => {
    expect(kemMinutes(45)).toBe(15);
    expect(kemMinutes(59)).toBe(1);
    expect(kemMinutes(35)).toBe(25);
  });

  it('kém starts at minute 35 (book usage)', () => {
    expect(isKemMinute(34)).toBe(false);
    expect(isKemMinute(35)).toBe(true);
    expect(isKemMinute(59)).toBe(true);
  });

  it('phrase ⟺ face time round-trips for every shown time', () => {
    for (let h = 1; h <= 12; h++)
      for (let m = 35; m <= 59; m++) {
        const phrase = kemFromShown(h, m);
        expect(phrase).toEqual({ h: (h % 12) + 1, k: 60 - m });
        expect(kemToShown(phrase.h, phrase.k)).toEqual({ h, m });
        const expected = (h === 12 ? 720 : h * 60) + m;
        expect(kemToFaceMinutes(phrase.h, phrase.k)).toBe(expected);
      }
  });

  it('the 12:45 phrase names 1 giờ kém 15', () => {
    expect(kemFromShown(12, 45)).toEqual({ h: 1, k: 15 });
    expect(kemToShown(1, 15)).toEqual({ h: 12, m: 45 });
    expect(kemToFaceMinutes(1, 15)).toBe(765);
  });
});
