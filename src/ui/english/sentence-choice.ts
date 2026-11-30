// Sentence choice — owned by expansion Phase 3B (listen, choose the sentence).
// This stub keeps the mount dispatch complete so the kind, the skill ids and
// the answer check exist as contracts; the planner never yields the kind
// until 3B fills the stage map (see `content/new-kind-stage-skills.ts`).
import type { ListenChooseSentenceItem } from '../../english/english-types';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';

export function mountSentenceChoice(
  _item: ListenChooseSentenceItem,
  _hooks: EnglishWidgetHooks,
  _options: EnglishWidgetOptions,
): EnglishWidget {
  throw new Error('sentence choice is owned by expansion Phase 3B — not written yet');
}
