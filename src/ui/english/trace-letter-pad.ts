// Trace-letter pad — owned by expansion Phase 3A (letter tracing).
// This stub keeps the mount dispatch complete so the kind, the skill ids and
// the answer check exist as contracts; the planner never yields the kind
// until 3A fills the stage map (see `content/trace-stage-skills.ts`).
import type { TraceLetterItem } from '../../english/english-types';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';

export function mountTraceLetterPad(
  _item: TraceLetterItem,
  _hooks: EnglishWidgetHooks,
  _options: EnglishWidgetOptions,
): EnglishWidget {
  throw new Error('trace-letter pad is owned by expansion Phase 3A — not written yet');
}
