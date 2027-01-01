// The page of grade-3 Vietnamese: its words, its blocks of stages, and how a tap starts a run.
import { enterHomeLevel } from '../../levels/shared/level-entry';
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { viet3StageReady } from '../../viet3/viet3-readiness';
import { VIET3_BLOCKS, viet3BlockName, viet3StageName } from '../../viet3/viet3-stages';
import { activeLearner } from '../active-learner';
import { th } from './english-home-strings';
import { homeStageBlocks } from './home-stage-cards';
import type { HomeSubjectPage } from './home-subject-pages';
import './home-viet3-page.css';

export const viet3HomePage = (stageStars: readonly number[]): HomeSubjectPage => ({
  title: th('viet3Title'),
  subtitle: th('viet3Subtitle'),
  cardsGroup: th('vietCardsGroup'),
  blocks: homeStageBlocks(
    {
      levelId: VIET3_LEVEL,
      ready: viet3StageReady,
      blockStarts: VIET3_BLOCKS.map((block) => block.from),
      stageName: viet3StageName,
    },
    activeLearner(),
    stageStars,
  ),
  blockTitle: ({ from }) => {
    const row = VIET3_BLOCKS.find((block) => block.from === from);
    return row ? viet3BlockName(row.block) : '';
  },
  // Unset, every card would start with the word "Chữ" of the English alphabet.
  nameOf: ({ name }) => name,
  enter: (stage) => enterHomeLevel(VIET3_LEVEL, stage),
});
