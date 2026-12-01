// Which stages teach tracing (3A owns the entries): CEC single-letter
// units and Look block-review stages. Q2 (i), R238: lower and upper share
// one CEC stage — R246 (5) orders lower first on a tie and caps writing
// rounds at 2 per run; no box gate. The run
// merges this map into its pool (english-run.ts, R238 (A)); the planner
// treats an unmapped trace skill as unplannable.
import type { EnglishBookId, EnglishSkillId } from '../english-types';

const TRACE_STAGE_SKILLS: Readonly<Record<string, readonly EnglishSkillId[]>> = Object.freeze({
  // CEC single-letter stages: the letter is the unit's own title.
  'cec:10': ['en-trace-lower', 'en-trace-upper'],
  'cec:11': ['en-trace-lower', 'en-trace-upper'],
  'cec:12': ['en-trace-lower', 'en-trace-upper'],
  'cec:13': ['en-trace-lower', 'en-trace-upper'],
  'cec:16': ['en-trace-lower', 'en-trace-upper'],
  'cec:17': ['en-trace-lower', 'en-trace-upper'],
  'cec:18': ['en-trace-lower', 'en-trace-upper'],
  'cec:19': ['en-trace-lower', 'en-trace-upper'],
  'cec:22': ['en-trace-lower', 'en-trace-upper'],
  'cec:23': ['en-trace-lower', 'en-trace-upper'],
  'cec:24': ['en-trace-lower', 'en-trace-upper'],
  'cec:25': ['en-trace-lower', 'en-trace-upper'],
  'cec:28': ['en-trace-lower', 'en-trace-upper'],
  'cec:29': ['en-trace-lower', 'en-trace-upper'],
  'cec:30': ['en-trace-lower', 'en-trace-upper'],
  'cec:31': ['en-trace-lower', 'en-trace-upper'],
  'cec:34': ['en-trace-lower', 'en-trace-upper'],
  'cec:35': ['en-trace-lower', 'en-trace-upper'],
  'cec:36': ['en-trace-lower', 'en-trace-upper'],
  'cec:37': ['en-trace-lower', 'en-trace-upper'],
  'cec:40': ['en-trace-lower', 'en-trace-upper'],
  'cec:41': ['en-trace-lower', 'en-trace-upper'],
  'cec:42': ['en-trace-lower', 'en-trace-upper'],
  'cec:43': ['en-trace-lower', 'en-trace-upper'],
  'cec:46': ['en-trace-lower', 'en-trace-upper'],
  'cec:47': ['en-trace-lower', 'en-trace-upper'],
  // Look block-review stages: one trace skill, no case split.
  'look:17': ['en-look-trace'],
  'look:24': ['en-look-trace'],
  'look:31': ['en-look-trace'],
  'look:38': ['en-look-trace'],
  'look:45': ['en-look-trace'],
  'look:52': ['en-look-trace'],
});

export function traceStageSkills(book: EnglishBookId, stage: number): readonly EnglishSkillId[] {
  return TRACE_STAGE_SKILLS[`${book}:${stage}`] ?? [];
}

/** Every trace skill mapped at any stage (the planner's availability check). */
export function mappedTraceSkills(): ReadonlySet<EnglishSkillId> {
  return new Set(Object.values(TRACE_STAGE_SKILLS).flat());
}
