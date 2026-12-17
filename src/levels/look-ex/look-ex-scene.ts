// Extra-book scene (own chunk): the extra book on the shared English level scene, framed by
// the Look islet's diorama, camera, panel and celebration with the extra book's own strings.
import { ENGLISH_BOOKS } from '../../english/english-books';
import { LookCamera } from '../look/look-camera';
import { showLookCelebration } from '../look/look-celebration';
import { buildLookDiorama } from '../look/look-diorama-builder';
import { LookPanel } from '../look/look-panel';
import { lookStarsForResult } from '../look/look-result';
import type { LookStrings } from '../look/look-strings';
import type { EnglishLevelStrings } from '../shared/english-level-scene';
import { createEnglishLevelScene } from '../shared/english-level-scene';
import { lookExStrings } from './look-ex-strings';
import { installLookExTestHook } from './look-ex-test-hook';
import '../look/look-level.css';

interface LookExSceneStrings extends EnglishLevelStrings {
  readonly cs: LookStrings;
}

const lookExModule = createEnglishLevelScene<LookExSceneStrings>({
  book: ENGLISH_BOOKS['look-ex'],
  sceneName: 'look-ex',
  buildDiorama: buildLookDiorama,
  createView: () => new LookCamera(),
  strings: (defineStrings) => {
    const cs = lookExStrings(defineStrings);
    return {
      cs,
      intro: (rounds) => cs('intro', { count: rounds }),
      zoomIn: cs('zoomIn'),
      zoomOut: cs('zoomOut'),
      stageLine: (n, m, stars) => cs('stageLine', { n, m, stars }),
    };
  },
  createPanel: (ui, strings) => new LookPanel(ui, strings.cs),
  starsForResult: lookStarsForResult,
  showCelebration: (root, strings, run, stars, onBack, bonus, stageLine) =>
    showLookCelebration(root, strings.cs, run, stars, onBack, bonus, stageLine),
  installTestHook: installLookExTestHook,
});

export default lookExModule;
export const { start } = lookExModule;
