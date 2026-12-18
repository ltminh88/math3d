// Test builds only (`vite build --mode test`): `window.__lookEx` lets e2e specs read the
// running extra-book run (stage, whether it resolved and what it returned). Installed from the
// scene behind `import.meta.env.MODE === 'test'`, removed when the level exits.

import type { LookTestHook } from '../look/look-test-hook';
import type { EnglishLevelTestState } from '../shared/english-level-scene';

declare global {
  interface Window {
    __lookEx?: LookTestHook;
  }
}

export function installLookExTestHook(read: () => EnglishLevelTestState): () => void {
  window.__lookEx = {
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
    delete window.__lookEx;
  };
}
