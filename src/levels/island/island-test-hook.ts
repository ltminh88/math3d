// Test builds only (`vite build --mode test`): `window.__island` lets e2e specs read the
// running run (stage, whether the run resolved and what it returned). Installed from the
// scene behind `import.meta.env.MODE === 'test'`, removed when the level exits.
import type { EnglishLevelTestState } from '../shared/english-level-kit';
import type { LevelPlayerState } from '../shared/level-player';

export interface IslandTestHook {
  state(): {
    stage: number;
    total: number;
    done: boolean;
    roundsPlayed: number;
    correctCount: number;
    stars: number;
  };
  /** The child walking the islet: model, place, worn meshes. */
  player(): LevelPlayerState | null;
}

declare global {
  interface Window {
    __island?: IslandTestHook;
  }
}

export function installIslandTestHook(read: () => EnglishLevelTestState): () => void {
  window.__island = {
    state: () => {
      const s = read();
      return {
        stage: s.stage,
        total: s.total,
        done: s.done,
        roundsPlayed: s.result?.roundsPlayed ?? 0,
        correctCount: s.result?.correctCount ?? 0,
        stars: s.stars,
      };
    },
    player: () => read().player,
  };
  return () => {
    delete window.__island;
  };
}
