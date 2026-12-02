// Which stages teach the three 3B kinds (3B owns the entries): CEC letter
// units → `en-initial-sound-match`, `en-listen-sentence`; CEC review stages
// → `en-listen-sentence` (R277: the review bank, not the letter sentences —
// stage 8 already lists the skill in its unit, so it is not repeated here);
// Look W/P stages → `en-look-listen-sentence`, R stages →
// `en-look-read-answer`, Look review stages → `en-look-initial-sound-match`.
// The run merges this map into its pool (english-run.ts, R238 (A)); the
// planner treats an unmapped skill as unplannable. Look review stages carry
// both `en-look-trace` (3A) and `en-look-initial-sound-match` here; the
// Starter stages (9–10) are not mapped — stage 9 has no pattern bank of its
// own, and stage 10's bank belongs to `en-look-starter-pattern`.
import type { EnglishBookId, EnglishSkillId } from '../english-types';

const NEW_KIND_STAGE_SKILLS: Readonly<Record<string, readonly EnglishSkillId[]>> = Object.freeze({
  // CEC single-letter stages: the letter is the unit's own title, and the
  // sentence is that letter's own sentence.
  'cec:10': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:11': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:12': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:13': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:16': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:17': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:18': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:19': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:22': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:23': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:24': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:25': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:28': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:29': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:30': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:31': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:34': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:35': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:36': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:37': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:40': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:41': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:42': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:43': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:46': ['en-initial-sound-match', 'en-listen-sentence'],
  'cec:47': ['en-initial-sound-match', 'en-listen-sentence'],
  // CEC block-review stages (R277): listen-choose-sentence drills the
  // review bank here, not the letter sentences. Stage 8 is not listed: its
  // unit already carries every skill, so repeating the skill would double
  // its weight in the planner pool.
  'cec:15': ['en-listen-sentence'],
  'cec:21': ['en-listen-sentence'],
  'cec:27': ['en-listen-sentence'],
  'cec:33': ['en-listen-sentence'],
  'cec:39': ['en-listen-sentence'],
  'cec:45': ['en-listen-sentence'],
  'cec:48': ['en-listen-sentence'],
  'cec:49': ['en-listen-sentence'],
  // Look W ("Từ mới") and P ("Câu hỏi") stages: one listen-sentence skill.
  'look:11': ['en-look-listen-sentence'],
  'look:12': ['en-look-listen-sentence'],
  'look:14': ['en-look-listen-sentence'],
  'look:15': ['en-look-listen-sentence'],
  'look:18': ['en-look-listen-sentence'],
  'look:19': ['en-look-listen-sentence'],
  'look:21': ['en-look-listen-sentence'],
  'look:22': ['en-look-listen-sentence'],
  'look:25': ['en-look-listen-sentence'],
  'look:26': ['en-look-listen-sentence'],
  'look:28': ['en-look-listen-sentence'],
  'look:29': ['en-look-listen-sentence'],
  'look:32': ['en-look-listen-sentence'],
  'look:33': ['en-look-listen-sentence'],
  'look:35': ['en-look-listen-sentence'],
  'look:36': ['en-look-listen-sentence'],
  'look:39': ['en-look-listen-sentence'],
  'look:40': ['en-look-listen-sentence'],
  'look:42': ['en-look-listen-sentence'],
  'look:43': ['en-look-listen-sentence'],
  'look:46': ['en-look-listen-sentence'],
  'look:47': ['en-look-listen-sentence'],
  'look:49': ['en-look-listen-sentence'],
  'look:50': ['en-look-listen-sentence'],
  // Look R ("Luyện từ") stages: one read-and-answer skill.
  'look:13': ['en-look-read-answer'],
  'look:16': ['en-look-read-answer'],
  'look:20': ['en-look-read-answer'],
  'look:23': ['en-look-read-answer'],
  'look:27': ['en-look-read-answer'],
  'look:30': ['en-look-read-answer'],
  'look:34': ['en-look-read-answer'],
  'look:37': ['en-look-read-answer'],
  'look:41': ['en-look-read-answer'],
  'look:44': ['en-look-read-answer'],
  'look:48': ['en-look-read-answer'],
  'look:51': ['en-look-read-answer'],
  // Look block-review stages: one initial-sound skill. The target letter is
  // drawn from the review's own pool (unit words + phonics pools), so 38/45/52
  // — short-vowel reviews with no initial-letter range — work too: the
  // target is the first letter of a CVC word in the pool.
  'look:17': ['en-look-initial-sound-match'],
  'look:24': ['en-look-initial-sound-match'],
  'look:31': ['en-look-initial-sound-match'],
  'look:38': ['en-look-initial-sound-match'],
  'look:45': ['en-look-initial-sound-match'],
  'look:52': ['en-look-initial-sound-match'],
});

export function newKindStageSkills(book: EnglishBookId, stage: number): readonly EnglishSkillId[] {
  return NEW_KIND_STAGE_SKILLS[`${book}:${stage}`] ?? [];
}

/** Every 3B-kind skill mapped at any stage (the planner's availability check). */
export function mappedNewKindSkills(): ReadonlySet<EnglishSkillId> {
  return new Set(Object.values(NEW_KIND_STAGE_SKILLS).flat());
}
