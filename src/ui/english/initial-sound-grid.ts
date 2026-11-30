// Initial-sound grid — owned by expansion Phase 3B (same beginning sound).
// This stub keeps the mount dispatch complete so the kind, the skill ids and
// the answer check exist as contracts; the planner never yields the kind
// until 3B fills the stage map (see `content/new-kind-stage-skills.ts`).
import type { SameInitialSoundItem } from '../../english/english-types';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';

export function mountInitialSoundGrid(
  _item: SameInitialSoundItem,
  _hooks: EnglishWidgetHooks,
  _options: EnglishWidgetOptions,
): EnglishWidget {
  throw new Error('initial-sound grid is owned by expansion Phase 3B — not written yet');
}
