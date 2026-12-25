/** As long as the animation of the pop, which does not run where a device asks for less motion. */
const POP_MS = 1300;

// The "+2 XP" pop in a level: it hangs on the level layer, not on the question
// panel, so level-host.css can keep it in the strip beside the panel instead of
// over the prompt. Outside a level layer it stays with its panel.
export function appendRewardPop(panel: HTMLElement, text: string, signal?: AbortSignal): void {
  const pop = document.createElement('span');
  pop.className = 'reward-pop';
  pop.textContent = text;
  (panel.closest('.level-layer') ?? panel).append(pop);
  const timer = setTimeout(() => pop.remove(), POP_MS);
  signal?.addEventListener('abort', () => clearTimeout(timer), { once: true });
}
