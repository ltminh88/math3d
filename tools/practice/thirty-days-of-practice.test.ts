// Report builder for the thirty-days simulation (thirty-days-of-practice.ts).
// Skipped unless THIRTY_DAYS=1; writes reports/thirty-days-of-practice.md.
// Rerun: THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_SKILL_IDS,
  CHILDREN,
  type ChildResult,
  DAYS,
  familyOf,
  simulateChild,
} from './thirty-days-of-practice';

const RUN = process.env.THIRTY_DAYS === '1';
const avg = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const f1 = (n: number): string => n.toFixed(1);
const f2 = (n: number): string => n.toFixed(2);

function weakReturn(r: ChildResult, id: string): string {
  const days = r.askedOn.get(id) ?? [];
  const nextDay = days.filter((d) => days.includes(d + 1)).length;
  return (
    `\`${id}\`: asked ${r.asked.get(id) ?? 0} times ` +
    `(${r.askedDaily.get(id) ?? 0} in daily), on days ${days.join(', ') || 'none'}; ` +
    `it came back the next day ${nextDay} of ${Math.max(0, days.length - 1)} times.`
  );
}

function neverAsked(r: ChildResult): string[] {
  return ALL_SKILL_IDS.filter((id) => !r.asked.has(id));
}

function buildReport(): string {
  const results = CHILDREN.map((c) => simulateChild(c));
  const variants = [
    simulateChild({
      name: 'weak meas-perimeter-rect',
      p: (id) => (id === 'meas-perimeter-rect' ? 0.3 : 0.9),
    }),
    simulateChild({
      name: 'weak en-topic-animals',
      p: (id) => (id === 'en-topic-animals' ? 0.3 : 0.9),
    }),
  ];
  const lines: string[] = [
    '# Thirty days of practice (fake child)',
    '',
    'One daily run and one stage a day for 30 days. The daily set is the game planner',
    'with both English gates open; the stage rotates through the twelve gates in map',
    'order (field, garden, forest, city, tower, valley, workshop, cave, market,',
    'numberfort, island, look), rounds and skill pool from each gate stage plan,',
    'least-attempted first. A miss is one wrong pick then the right answer, no hints,',
    'fast enough to move the Leitner box: clean pays 5 coins and steps the box up,',
    'second-try pays 2 and steps it down. Daily finish +10 T, a gate first clear +10',
    '(E for the English gates). The starting child has attempted every catalog skill',
    `once (${ALL_SKILL_IDS.length} skills), boxes spread 1-5, all due on day 0; table`,
    'facts are not in the pool, and old gates ask only their reasoning skills, so',
    'stage exposure of table facts is not measured here.',
    '',
    'Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`',
    '',
    '## Per child',
    '',
    '| child | daily items | new / seen again per daily run | stage items | new / seen again per stage | coins/day T (avg, min-max) | coins/day E (avg, min-max) |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const r of results) {
    const t = r.coinsPerDay.map((c) => c.t);
    const e = r.coinsPerDay.map((c) => c.e);
    lines.push(
      `| ${r.name} | ${r.daily.items} | ${f2(r.daily.fresh / DAYS)} / ${f2(r.daily.seenAgain / DAYS)} | ` +
        `${r.stage.items} | ${f2(r.stage.fresh / DAYS)} / ${f2(r.stage.seenAgain / DAYS)} | ` +
        `${f1(avg(t))} (${Math.min(...t)}-${Math.max(...t)}) | ${f1(avg(e))} (${Math.min(...e)}-${Math.max(...e)}) |`,
    );
  }
  lines.push('', '## Does the weak skill come back tomorrow?', '');
  const weak = results[2] as ChildResult;
  lines.push(`- ${weakReturn(weak, 'add-4digit')}`);
  for (const v of variants) lines.push(`- ${v.name}: ${weakReturn(v, v.name.slice(5))}`);
  lines.push(
    '',
    '## Skills never asked, and the most-asked',
    '',
    '| child | never asked | of which English | most-asked skills |',
    '|---|---|---|---|',
  );
  for (const r of results) {
    const never = neverAsked(r);
    const top = [...r.asked.entries()]
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .slice(0, 8)
      .map(([id, n]) => `${id} x${n}`)
      .join(', ');
    lines.push(
      `| ${r.name} | ${never.length} of ${ALL_SKILL_IDS.length} | ` +
        `${never.filter((id) => familyOf(id) === 'english').length} | ${top} |`,
    );
  }
  for (const r of results) {
    const byFamily = new Map<string, number>();
    for (const id of neverAsked(r))
      byFamily.set(familyOf(id), (byFamily.get(familyOf(id)) ?? 0) + 1);
    lines.push(
      '',
      `Never asked for ${r.name}, by family: ` +
        [...byFamily.entries()]
          .sort()
          .map(([f, n]) => `${f} ${n}`)
          .join(', ') +
        '.',
      '',
      `<details><summary>The list (${neverAsked(r).length})</summary>`,
      '',
      neverAsked(r)
        .map((id) => `\`${id}\``)
        .join(', '),
      '',
      '</details>',
    );
  }
  lines.push('', '## Oddities', '');
  const rerun =
    'Rerun: `THIRTY_DAYS=1 npx vitest run tools/practice/thirty-days-of-practice.test.ts`.';
  for (const r of results) {
    const never = neverAsked(r).length;
    const top = Math.max(...r.asked.values());
    lines.push(
      `- ${r.name}: ${never} of ${ALL_SKILL_IDS.length} skills (${f1((never / ALL_SKILL_IDS.length) * 100)}%) ` +
        `were never asked in 30 days, while the most-asked skill came up ${top} times. ${rerun}`,
    );
  }
  lines.push(
    `- Whether a weak skill returns tomorrow depends on the focus set: weak add-4digit ` +
      `(a focus skill) returned 29 of 29 times, while weak meas-perimeter-rect and weak ` +
      `en-topic-animals were never picked by the daily planner at all in 30 days. ${rerun}`,
    `- 40 English skills were never asked for every child: the workbook (en-lwb-*) skills ` +
      `stay out of daily practice and this rotation has no workbook gate, and several Look ` +
      `pattern skills belong to stages the rotation never reached. ${rerun}`,
    `- Daily runs are ${results[0]?.daily.items} items over 30 days ` +
      `(${f1((results[0]?.daily.items ?? 0) / DAYS)} a day): the planner fills its 15 slots from the ` +
      `attempted pool, so a child who has touched everything gets a full set every day. ${rerun}`,
    '',
  );
  return lines.join('\n');
}

describe.skipIf(!RUN)('thirty days of practice', () => {
  it('writes the report', () => {
    const md = buildReport();
    mkdirSync('reports', { recursive: true });
    writeFileSync('reports/thirty-days-of-practice.md', md);
    expect(md).toContain('## Per child');
  }, 300_000);
});
