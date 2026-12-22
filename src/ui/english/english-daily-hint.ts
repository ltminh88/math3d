// One tap on "Gợi ý" for an English item in the daily dialog: the same
// step the island run takes, so the line said always matches what the
// widget just did. The daily reward never reads `placed` — the round is
// recorded through the miss budget's hint rung alone — so delegating the
// whole step changes no coin maths here.
import type { EnglishItem } from '../../english/english-types';
import { type RunHintStep, runHintStep } from './english-run-hint';
import type { EnglishWidget } from './english-widget-layout';

export function dailyHintStep(
  item: EnglishItem,
  rung: number,
  widget: Pick<EnglishWidget, 'helpOnce'>,
): RunHintStep {
  return runHintStep(item, rung, widget);
}
