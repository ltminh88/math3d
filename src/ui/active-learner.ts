// The child playing now. Before the store connects (boot, unit tests) it is the grade-3 child,
// the same default learnerOf gives a profile stored before the two child profiles.
import { type LearnerKind, learnerOf, type Profile } from '../store/save-schema';
import { connectedStore } from './progress-sync';

export function activeProfile(): Profile | undefined {
  return connectedStore()?.getSnapshot().profile;
}

export function activeLearner(): LearnerKind {
  return learnerOf(activeProfile() ?? {});
}
