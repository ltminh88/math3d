// Geometry skills added after the legacy catalog (Math plan Phase 10), appended at the end of
// SKILL_CATALOG — append-only, like every family list. B8 reaches the polyline through its mix
// of B7; B22 and B79 reach the collinear points through B16.
import { entry, type SkillEntry, t1, t2 } from '../learning/skill-entry';

export const GEOMETRY_ENTRIES: readonly SkillEntry[] = Object.freeze([
  entry('geo-polyline-length', 'geometry', [t1(7, 28, 43), t2(58)]),
  entry('geo-collinear', 'geometry', [t1(7, 16)]),
]);
