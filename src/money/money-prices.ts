// Realistic per-item prices for the money word skills (R328 B3, phase file:
// "bảng giá hợp lý (món → khoảng giá) đặt ở một tệp dữ liệu riêng để test
// khoảng đọc chung"). Every price is a real Vietnamese retail price for that
// item, a multiple of 1 000 đồng and a paper-note denomination (the lesson
// uses notes only, no coins — so no 500 đồng prices). The most expensive
// item is 10 000 đồng, so every generated total stays ≤ 100 000 đồng
// (change-back at most 5 × 10 000, money-wp T2 at most 3 × 10 000 + 3 × 10 000).
import { pick, type Rng } from '../learning/seeded-rng';

/** Realistic prices (đồng) per item, keyed by the `i:` noun ref. */
export const PRICE_BY_ITEM: Readonly<Record<string, readonly number[]>> = {
  // One marble is cheap; a pack would cost more, but the stories buy singles.
  'i:marble': [1000],
  'i:candy': [1000, 2000],
  'i:flower': [2000, 5000],
  'i:book': [10000],
  'i:apple': [5000, 10000],
  'i:orange': [5000, 10000],
  'i:ball': [10000],
  'i:notebook': [5000, 10000],
  'i:pencil': [2000, 5000],
  'i:cake': [5000, 10000],
  'i:banana': [2000, 5000],
  'i:mango': [5000, 10000],
  'i:eraser': [1000, 2000],
  'i:crayon': [2000, 5000],
  'i:pen': [2000, 5000],
} as const;

/** One realistic price for `item` (a generic 1 000–5 000 đồng fallback keeps
 *  an unlisted item payable, but every money item must be listed above). */
export function pickPrice(rng: Rng, item: string): number {
  const list = PRICE_BY_ITEM[item] ?? [1000, 2000, 5000];
  return pick(rng, list);
}
