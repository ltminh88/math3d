/** The real-life rewards shelf (S2): names + prices hard-coded in this one file.
 * Prices are in English coins (E); at most one reward per calendar week (see reward-week.ts).
 * A reward is not a cosmetic: it has no mesh, no equip, and its purchase is recorded with
 * the week so a reinstall or a save-code restore cannot reset the limit. */

export interface RealReward {
  readonly id: string;
  /** Price in English coins (E). */
  readonly price: number;
  readonly emoji: string;
}

export const REAL_REWARDS: readonly RealReward[] = [
  { id: 'reward-mario-1h', price: 3000, emoji: '🍄' },
  { id: 'reward-pokemon-game-1h', price: 3000, emoji: '⚡' },
  { id: 'reward-pokemon-coin', price: 4000, emoji: '🪙' },
  { id: 'reward-gift-20k', price: 3000, emoji: '🎁' },
  { id: 'reward-gift-50k', price: 4000, emoji: '🎁' },
  { id: 'reward-gift-100k', price: 5000, emoji: '🎁' },
];

export const realRewardById = (id: string): RealReward | undefined =>
  REAL_REWARDS.find((r) => r.id === id);
