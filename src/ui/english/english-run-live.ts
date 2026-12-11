// Live English run state for the test hook (`window.__game.island`): the
// island run reports every round here, and daily practice (which never
// plays at the same time) reports its one item the same way.
import type { EnglishItem } from '../../english/english-types';

export interface EnglishRunLive {
  readonly round: number;
  readonly total: number;
  readonly done: boolean;
  readonly skillId: string | null;
  readonly item: EnglishItem | null;
  readonly hintRung: number;
}

let live: EnglishRunLive = {
  round: 0,
  // Pre-run placeholder; the first round overwrites it with the stage's rounds.
  total: 8,
  done: false,
  skillId: null,
  item: null,
  hintRung: 0,
};

export function getEnglishRunLive(): EnglishRunLive {
  return live;
}

export function setEnglishRunLive(next: EnglishRunLive): void {
  live = next;
}
