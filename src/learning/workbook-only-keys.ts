// LOOK workbook skills (`en-lwb-*`) are practised only inside the workbook: daily practice
// never draws them, whatever the child has played. Matched on the raw key, so an id the skill
// catalog does not know yet is caught too.
import type { FactKey } from './fact-key';

export const WORKBOOK_ONLY_SKILL_PREFIX = 'en-lwb-';

export function isWorkbookOnlyKey(key: FactKey): boolean {
  return key.startsWith(`sk:${WORKBOOK_ONLY_SKILL_PREFIX}`);
}
