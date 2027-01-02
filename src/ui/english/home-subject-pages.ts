// What the page of stages shows for each subject: its words, its blocks, and how a tap on a card
// starts the run.
import { GRADE1_MATHS_LEVEL } from '../../learning/grade1-maths-access';
import { VIET1_LEVEL } from '../../learning/viet1-access';
import { enterHomeLevel } from '../../levels/shared/level-entry';
import { enterLevelFromMap } from '../../levels/shared/level-gates';
import type { EnterOutcome } from '../../levels/shared/level-host';
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { activeLearner } from '../active-learner';
import { unlockQuestionVoice } from '../kit/question-voice';
import { connectedStore } from '../progress-sync';
import type { EnglishHomeBlockView } from './english-home-stage-block';
import { type EnglishHomeBlock, englishHomeBlocks } from './english-home-stage-cards';
import { th } from './english-home-strings';
import type { HomeSubject } from './home-subject-tabs';
import { viet3HomePage } from './home-viet3-page';
import {
  mathBlockName,
  mathHomeBlocks,
  vietBlockTitle,
  vietHomeBlocks,
} from './math-home-stage-cards';
import './math-home-stage-cards.css';

export interface HomeSubjectPage {
  readonly title: string;
  readonly subtitle: string;
  /** What the list of stages is called for a child who hears the page. */
  readonly cardsGroup: string;
  readonly blocks: readonly EnglishHomeBlock[];
  readonly blockTitle: (block: EnglishHomeBlock, index: number) => string;
  readonly nameOf?: EnglishHomeBlockView['nameOf'];
  /** Called inside the tap on the card. */
  readonly enter: (stage: number) => Promise<EnterOutcome>;
}

/** Best stars per stage from the store (the same progress the world gate reads). */
const starsOf = (levelId: string): readonly number[] =>
  connectedStore()?.getSnapshot().levelProgress[levelId]?.stageStars ?? [];

/** Not async: a browser lets a page speak only after a tap that it was asked to speak in. */
function enterMathsStage(stage: number): Promise<EnterOutcome> {
  unlockQuestionVoice();
  return enterHomeLevel(GRADE1_MATHS_LEVEL, stage);
}

/** Not async, for the same reason: the voice unlocks inside the tap. */
function enterVietStage(stage: number): Promise<EnterOutcome> {
  unlockQuestionVoice();
  return enterHomeLevel(VIET1_LEVEL, stage);
}

const PAGES: Readonly<Record<HomeSubject, () => HomeSubjectPage>> = {
  english: () => ({
    title: th('title'),
    subtitle: th('subtitle'),
    cardsGroup: th('cardsGroup'),
    blocks: englishHomeBlocks(starsOf('island')),
    blockTitle: (_block, index) =>
      index === 0 ? th('legacyBlockTitle') : th('blockTitle', { n: index + 1 }),
    enter: (stage) => enterLevelFromMap('island', stage),
  }),
  maths: () => ({
    title: th('mathsTitle'),
    subtitle: th('mathsSubtitle'),
    cardsGroup: th('mathsCardsGroup'),
    blocks: mathHomeBlocks(activeLearner(), starsOf(GRADE1_MATHS_LEVEL)),
    blockTitle: mathBlockName,
    // Broken after its hyphen, "One-step" left "One-" on a line of its own;
    // a range like 1–100 breaks after its dash the same way.
    nameOf: ({ name }) => name.replace(/-/g, '\u2011').replaceAll('–', '\u2060–\u2060'),
    enter: enterMathsStage,
  }),
  vietnamese: () => ({
    title: th('vietTitle'),
    subtitle: th('vietSubtitle'),
    cardsGroup: th('vietCardsGroup'),
    blocks: vietHomeBlocks(activeLearner(), starsOf(VIET1_LEVEL)),
    blockTitle: vietBlockTitle,
    // Unset, every card would start with the word "Chữ" of the English alphabet: "Chữ Lá khô".
    nameOf: ({ name }) => name,
    enter: enterVietStage,
  }),
  viet3: () => viet3HomePage(starsOf(VIET3_LEVEL)),
};

export const homeSubjectPage = (subject: HomeSubject): HomeSubjectPage => PAGES[subject]();
