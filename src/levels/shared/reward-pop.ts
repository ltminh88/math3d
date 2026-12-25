/** As long as the animation of the pop, which does not run where a device asks for less motion. */
const POP_MS = 1300;

/** The pop leaves on a timer, never on its animation ending: with less motion none ever ends. */
function leaveOnTimer(pop: HTMLElement, signal?: AbortSignal): void {
  const timer = setTimeout(() => pop.remove(), POP_MS);
  signal?.addEventListener('abort', () => clearTimeout(timer), { once: true });
}

// The "+2 XP" pop in a level: it hangs on the level layer, not on the question
// panel, so level-toast-and-reward-pop.css can keep it in the strip beside the
// panel instead of over the prompt. Outside a level layer it stays with its panel.
export function appendRewardPop(panel: HTMLElement, text: string, signal?: AbortSignal): void {
  const pop = document.createElement('span');
  pop.className = 'reward-pop';
  pop.textContent = text;
  (panel.closest('.level-layer') ?? panel).append(pop);
  leaveOnTimer(pop, signal);
}

/** The same pop on a button, filled by the caller (its words, and a coin picture where paid). */
export function appendRewardPopOn(button: HTMLElement, fill: (pop: HTMLElement) => void): void {
  const pop = document.createElement('b');
  pop.className = 'reward-pop';
  fill(pop);
  button.append(pop);
  leaveOnTimer(pop);
}
