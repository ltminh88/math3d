// Levels without a gate on the big map: a child opens them from their own page. Each one says what
// it is called and whom it is for.
import type { LevelGate } from '../../config/level-gate-config';
import { grade1MathsAllowed } from '../../learning/grade1-maths-access';
import { viet1Allowed } from '../../learning/viet1-access';
import type { LearnerKind } from '../../store/save-schema';
import { viet3Allowed } from '../../viet3/viet3-access';
import math1Level from '../math1/math1-level';
import viet1Level from '../viet1/viet1-level';
import viet3Level from '../viet3/viet3-level';
import { gateNameOf, tl } from './level-host-strings';
import type { PlayableLevel } from './level-types';

export interface HomeLevel {
  readonly definition: PlayableLevel;
  name(): string;
  allowed(learner: LearnerKind): boolean;
}

const HOME_LEVELS: readonly HomeLevel[] = [
  { definition: math1Level, name: () => tl('homeMath1'), allowed: grade1MathsAllowed },
  { definition: viet1Level, name: () => tl('homeViet1'), allowed: viet1Allowed },
  { definition: viet3Level, name: () => tl('homeViet3'), allowed: viet3Allowed },
];

export const homeLevel = (levelId: string): HomeLevel | undefined =>
  HOME_LEVELS.find(({ definition }) => definition.id === levelId);

/** What a run is called on its screen: its gate's name, or the level's own when it has no gate. */
export const levelNameOf = (levelId: string): string =>
  homeLevel(levelId)?.name() ?? gateNameOf(levelId as LevelGate['levelId']);

/** What the button that ends a run says: where the child comes back to. */
export const leaveLabelOf = (levelId: string): string =>
  homeLevel(levelId) ? tl('leaveToStages') : tl('leave');

/** Told once the child is back there. */
export const backAgainOf = (levelId: string): string =>
  homeLevel(levelId) ? tl('backAtStages') : tl('backAtGate');
