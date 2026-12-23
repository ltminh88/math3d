// Hint rungs in the recovered hint area: 1 encourage, 2 model (dealing one each in 3D, groups of
// stones in the card), 3 skip counting, 4 inverse multiplication (`? x 3 = 12`).
import type { HintRung } from '../../learning/hint-ladder';
import type { ForestRound } from './forest-round-flow';
import type { ForestStrings } from './forest-strings';

/** Counting by the divisor, stopping before the dividend: "3, 6, 9, 12, …".
 * Running to the dividend would hand over the quotient as the count of terms. */
export const skipCount = (round: ForestRound): string => {
  const terms = Math.max(1, Math.min(4, round.quotient - 1));
  const shown = Array.from({ length: terms }, (_, i) => round.divisor * (i + 1));
  return `${shown.join(', ')}, …`;
};

/** `blank` is the fact-family blank being filled (product, product, quotient,
 * divisor); the story rounds have the one quotient blank. */
export function hintText(
  ts: ForestStrings,
  rung: HintRung,
  round: ForestRound,
  blank?: number,
): string {
  if (rung <= 1)
    return ts(
      round.kind === 'family' ? 'hint1Family' : round.kind === 'pack' ? 'hint1Pack' : 'hint1',
    );
  if (rung === 2) {
    if (round.kind === 'share') return ts('hint2');
    if (round.kind === 'pack') return ts('hint2Pack', { size: round.divisor });
    return ts('hint2Family', { p: round.dividend, a: round.divisor, b: round.quotient });
  }
  if (rung === 3) return ts('hint3', { step: round.divisor, sequence: skipCount(round) });
  const mul = ts('mulSign');
  if (round.kind === 'family' && blank !== undefined && blank < 2) {
    const [a, b] = blank === 0 ? [round.divisor, round.quotient] : [round.quotient, round.divisor];
    return ts('hint4Product', { mul, a, b });
  }
  const known = round.kind === 'family' && blank === 3 ? round.quotient : round.divisor;
  return ts('hint4', { mul, divisor: known, dividend: round.dividend });
}

/** Stone groups (recovered `.stone-groups`): `divisor` groups of `quotient` stones. */
function stoneGroups(round: ForestRound): HTMLElement {
  const groups = document.createElement('div');
  groups.className = 'stone-groups';
  groups.setAttribute('aria-hidden', 'true');
  for (let g = 0; g < round.divisor; g++) {
    const group = document.createElement('div');
    group.className = 'stone-group';
    for (let s = 0; s < round.quotient; s++) group.append(document.createElement('i'));
    groups.append(group);
  }
  return groups;
}

/** Renders `rung` into the hint area and returns the text (for the screen-reader announcement). */
export function renderHint(
  area: HTMLElement,
  ts: ForestStrings,
  rung: HintRung,
  round: ForestRound,
  blank?: number,
): string {
  const text = hintText(ts, rung, round, blank);
  const p = document.createElement('p');
  p.textContent = text;
  const model = rung >= 2 && round.kind === 'family' ? [stoneGroups(round)] : [];
  area.replaceChildren(p, ...model);
  area.hidden = false;
  area.dataset.rung = String(rung);
  return text;
}
