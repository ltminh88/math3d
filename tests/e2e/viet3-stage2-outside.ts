// Outside the card, in the stage: every button of the screen is reachable at
// its middle and does not lie on the card, and the question count is not
// covered. The flying "+10 XP" is let pass. Runs in the page. Below it, the
// faults for a button that moved between two measures of the card.
import type { Measured } from './viet3-stage2-measure';

export function outsideFaults(kind: string): string[] {
  const faults: string[] = [];
  const host = document.querySelector('.viet1-panel') as HTMLElement;
  const panel = host.getBoundingClientRect();
  const layer = host.closest('.level-layer') ?? document.body;
  const outside = [...layer.querySelectorAll<HTMLElement>('button')].filter(
    (one) =>
      !host.contains(one) && one.getClientRects().length > 0 && !one.textContent?.includes('XP'),
  );
  for (const one of outside) {
    const r = one.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || !(one.contains(hit) || hit.contains(one)))
      faults.push(
        `${kind}: the button "${one.textContent?.trim().slice(0, 24) || one.getAttribute('aria-label') || ''}" outside the card cannot be tapped`,
      );
    const wide2 = Math.min(r.right, panel.right) - Math.max(r.left, panel.left);
    const high2 = Math.min(r.bottom, panel.bottom) - Math.max(r.top, panel.top);
    if (wide2 > 1 && high2 > 1)
      faults.push(
        `${kind}: the button "${one.textContent?.trim().slice(0, 24) || one.getAttribute('aria-label') || ''}" lies on the card`,
      );
  }
  const count = [...layer.querySelectorAll<HTMLElement>('*')].find(
    (one) =>
      !host.contains(one) &&
      one.children.length === 0 &&
      /^(Câu|Question) \d+\/\d+$/.test(one.textContent?.trim() ?? ''),
  );
  if (count) {
    const r = count.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || !(count.contains(hit) || hit.contains(count)))
      faults.push(`${kind}: "${count.textContent?.trim()}" is covered`);
  }
  return faults;
}

/** Faults for buttons that moved between two measures, matched by their words in order. */
export function movedFaults(
  kind: string,
  when: string,
  before: Measured['places'],
  after: Measured['places'],
): string[] {
  const faults: string[] = [];
  after.forEach((one, i) => {
    const was = before[i];
    if (!was || was.text !== one.text) return;
    if (one.box.some((place, j) => Math.abs(place - (was.box[j] as number)) > 1.5))
      faults.push(`${kind}: "${one.text.slice(0, 24)}" moved ${when}`);
  });
  return faults;
}
