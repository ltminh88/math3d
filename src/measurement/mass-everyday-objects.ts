// Everyday packets and share objects (Math plan Phase 4, R254): the legacy
// gram-total and balance-share questions weigh real objects, so each object
// carries its realistic range and the generator only draws values inside it.
// A child who knows the real world must never be marked wrong.
//
// gramTotal (meas-gram-calc): two packets, each drawn from a packet whose
// range contains its weight. The three [10, 90] packets guarantee a match
// for every weight the generator draws (multiples of 5, sum ≤ 100).
// balanceShare (meas-gram T3): two equal objects on one pan. The egg range
// is capped at 50 (the reviewer approved 40–60) so the total stays ≤ 100,
// the skill's number cap.
export interface MassEverydayObject {
  /** i18n key (`i:cookieBag` renders via `item_cookieBag`). */
  readonly item: string;
  /** Smallest / largest realistic weight in grams. */
  readonly lo: number;
  readonly hi: number;
}

/** Packets for the gram-total question (meas-gram-calc). */
export const PACKET_OBJECTS: readonly MassEverydayObject[] = [
  { item: 'i:candyBag', lo: 10, hi: 90 },
  { item: 'i:cookieBag', lo: 10, hi: 90 },
  { item: 'i:seedBag', lo: 10, hi: 90 },
  { item: 'i:noodleBag', lo: 65, hi: 85 },
];

/** Equal objects for the balance-share question (meas-gram T3, count 2). */
export const SHARE_OBJECTS: readonly MassEverydayObject[] = [
  { item: 'i:shareCandy', lo: 3, hi: 10 },
  { item: 'i:shareGrape', lo: 5, hi: 10 },
  { item: 'i:shareCookie', lo: 10, hi: 20 },
  { item: 'i:shareEgg', lo: 40, hi: 50 },
];
