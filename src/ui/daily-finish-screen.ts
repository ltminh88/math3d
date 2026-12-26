// The daily run's finish screen (phase 11): streak, coins earned, completion bonus when the
// run counted, and the button back to the world. A missed day restarts the streak at 1 and
// the screen only ever celebrates the current count (no penalty copy).
import { DAILY_FINISH_COINS } from '../learning/daily-streak';
import type { ReplayPayTier } from '../learning/replay-pay';
import type { DailyProgress } from '../store/save-schema';
import { td } from './daily-practice-strings';
import { trp } from './replay-pay-strings';

export function finishScreenHtml(
  daily: DailyProgress | undefined,
  coins: number,
  eCoins: number,
  counted: boolean,
  firstTry = 0,
  total = 0,
  replayTier: ReplayPayTier = 'full',
): string {
  const note =
    replayTier === 'half'
      ? `<p class="dialog-copy">${trp('note')}</p>`
      : replayTier === 'none'
        ? `<p class="dialog-copy">${trp('noCoinsNote')}</p>`
        : '';
  return `<p class="dialog-copy">${td('streak', { n: daily?.dailyStreak ?? 0 })}</p>${coins > 0 ? `<p class="dialog-copy">${td('finishCoins', { coins })}</p>` : ''}${note}${eCoins > 0 ? `<p class="dialog-copy">${td('finishECoins', { coins: eCoins })}</p>` : ''}${counted ? `<p class="dialog-copy">${td('finishBonus', { coins: DAILY_FINISH_COINS })}</p>` : ''}${total > 0 ? `<p class="dialog-copy">${td('firstTryLine', { n: firstTry, total })}</p>` : ''}<button type="button" class="primary wide" id="daily-back">${td('backToWorld')}</button>`;
}
