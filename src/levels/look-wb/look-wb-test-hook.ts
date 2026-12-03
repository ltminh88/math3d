// Test builds only (`vite build --mode test`): `window.__lookWb` lets e2e specs read the running
// workbook run (stage, whether it resolved and what it returned). Installed from the scene
// behind `import.meta.env.MODE === 'test'`, removed when the level exits.

import type { LookTestHook } from '../look/look-test-hook';
import type { EnglishLevelTestState } from '../shared/english-level-scene';

declare global {
  interface Window {
    __lookWb?: LookTestHook;
  }
}

export function installLookWbTestHook(read: () => EnglishLevelTestState): () => void {
  window.__lookWb = {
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
  };
  return () => {
    delete window.__lookWb;
  };
}
