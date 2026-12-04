// "Kém" time conversions (Toán P6): the clock shows (h, m) with m >= 35 and the child
// reads it as "{H} giờ kém {k}" — H is the hour coming, k the minutes to it.
// The phrase and the face time round-trip exactly: (h, m) ⟺ (H, k).
import { toMinutes12 } from './time-ranges';

/** The hour the phrase names: the hour coming (12 wraps to 1). */
export const kemHour = (h: number): number => (h % 12) + 1;

/** Minutes to the coming hour (1..25 for m 35..59). */
export const kemMinutes = (m: number): number => 60 - m;

/** True when the shown minute reads as "kém" (book usage: m >= 35). */
export const isKemMinute = (m: number): boolean => m >= 35;

/** The phrase (H, k) for a shown time (h, m). */
export function kemFromShown(h: number, m: number): { h: number; k: number } {
  return { h: kemHour(h), k: kemMinutes(m) };
}

/** The shown time (h, m) a phrase (H, k) names. */
export function kemToShown(H: number, k: number): { h: number; m: number } {
  return { h: H === 1 ? 12 : H - 1, m: 60 - k };
}

/** Face minutes of a phrase (H, k): the same instant as the shown time. */
export function kemToFaceMinutes(H: number, k: number): number {
  const { h, m } = kemToShown(H, k);
  return toMinutes12(h, m);
}
