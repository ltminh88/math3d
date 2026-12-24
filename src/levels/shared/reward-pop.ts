// The "+2 XP" pop in a level: it hangs on the level layer, not on the question
// panel, so level-host.css can keep it in the strip beside the panel instead of
// over the prompt. Outside a level layer it stays with its panel.
export function appendRewardPop(panel: HTMLElement, text: string): HTMLElement {
  const pop = document.createElement('span');
  pop.className = 'reward-pop';
  pop.textContent = text;
  (panel.closest('.level-layer') ?? panel).append(pop);
  return pop;
}
