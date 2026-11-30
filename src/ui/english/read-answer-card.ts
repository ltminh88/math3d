// Read-and-answer card — owned by expansion Phase 3B.
// This stub keeps the mount dispatch complete so the kind, the skill ids and
// the answer check exist as contracts; the planner never yields the kind
// until 3B fills the stage map (see `content/new-kind-stage-skills.ts`).
import type { ReadAndAnswerItem } from '../../english/english-types';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';

export function mountReadAnswerCard(
  _item: ReadAndAnswerItem,
  _hooks: EnglishWidgetHooks,
  _options: EnglishWidgetOptions,
): EnglishWidget {
  throw new Error('read-answer card is owned by expansion Phase 3B — not written yet');
}
