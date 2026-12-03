// LOOK workbook scene (own chunk): the workbook book on the shared English level scene, framed
// by the Look islet's diorama, camera, panel and celebration with the workbook's own strings.
import { ENGLISH_BOOKS } from '../../english/english-books';
import { LookCamera } from '../look/look-camera';
import { showLookCelebration } from '../look/look-celebration';
import { buildLookDiorama } from '../look/look-diorama-builder';
import { LookPanel } from '../look/look-panel';
import { lookStarsForResult } from '../look/look-result';
import type { LookStrings } from '../look/look-strings';
import type { EnglishLevelStrings } from '../shared/english-level-scene';
import { createEnglishLevelScene } from '../shared/english-level-scene';
import { lookWbStrings } from './look-wb-strings';
import { installLookWbTestHook } from './look-wb-test-hook';
import '../look/look-level.css';

interface LookWbSceneStrings extends EnglishLevelStrings {
  readonly cs: LookStrings;
}

const lookWbModule = createEnglishLevelScene<LookWbSceneStrings>({
  book: ENGLISH_BOOKS['look-wb'],
  sceneName: 'look-wb',
  buildDiorama: buildLookDiorama,
  createView: () => new LookCamera(),
  strings: (defineStrings) => {
    const cs = lookWbStrings(defineStrings);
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
  installTestHook: installLookWbTestHook,
});

export default lookWbModule;
export const { start } = lookWbModule;
