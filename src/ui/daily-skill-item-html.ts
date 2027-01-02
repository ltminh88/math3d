// The body HTML of one practice skill item (split out of daily-skill-item.ts):
// an already-counted note, the badge, the scene picture host, the step-card
// host, the hint area and the footer. Callers keep importing it through
// daily-skill-item.ts, which re-exports it.
import { trr } from '../levels/shared/reasoning-round-strings';
import { td } from './daily-practice-strings';

/** The badge a skill item wears: grade-3 Vietnamese names its subject, the rest the challenge. */
export function skillBadgeText(skillId: string): string {
  return skillId.startsWith('viet3-') ? `📖 ${trr('viet3Badge')}` : `🧠 ${trr('badge')}`;
}

/** Body HTML for the item: an already-counted note, the badge, the scene picture host, and the step-card host. */
export function skillItemHtml(
  index: number,
  total: number,
  noteText: string | null,
  badge = `🧠 ${trr('badge')}`,
  options?: { exam?: boolean },
): string {
  // An exam question has no hint to offer: the button is drawn hidden
  // ([hidden] is display:none), so the footer keeps its shape.
  const hintHidden = options?.exam ? ' hidden' : '';
  const note = noteText ? `<p class="daily-note">${noteText}</p>` : '';
  return `${note}<div class="dialog-eyebrow">${td('itemOf', { n: index + 1, total }).toUpperCase()}</div><p class="daily-badge">${badge}</p><div class="daily-scene"></div><div class="daily-steps"></div><div class="daily-hint-area" hidden></div><p class="feedback" role="status"></p><div class="daily-footer"><button type="button" class="secondary daily-hint"${hintHidden}>💡 ${trr('hint')}</button><button type="button" class="text-button daily-leave">${td('leave')}</button></div><button type="button" class="primary wide daily-next" hidden></button>`;
}
