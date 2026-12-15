// The stone-group picture under a hint: `groups` groups of `perGroup` stones,
// with an aria-label naming the same counts. Shared by the bridge quiz hint
// (quiz-answer.ts) and the daily / lesson hint (daily-quiz-hint-html.ts) so
// the two can never draw the groups in opposite orders.

export function stoneGroupsHtml(groups: number, perGroup: number): string {
  return `<div class="stone-groups" aria-label="${groups} nhóm, mỗi nhóm có ${perGroup} viên đá">${Array.from(
    { length: groups },
    () => `<div class="stone-group">${'<i></i>'.repeat(perGroup)}</div>`,
  ).join('')}</div>`;
}
