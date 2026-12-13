// Rung-3 hints for the red/yellow paper-sheet area story: the paper is
// named as paper, never as the red/yellow card of the card framing.
import type { Misconception, PromptRef } from '../../reasoning/reasoning-types';

/** The paper hint for `promptKey`, or null when it is not a paper step. */
export function paperPartial(promptKey: string, rect: { a: number; b: number }): PromptRef | null {
  switch (promptKey) {
    case 'askRedPaperArea':
      return { key: 'h3AreaRect', params: rect };
    case 'askYellowPaperArea':
      return { key: 'h3DoublePaper' };
    case 'askYellowPaperSide':
      return { key: 'h3SideFromAreaPaper' };
    default:
      return null;
  }
}

const NOTES: Partial<Record<Misconception, string>> = {
  'perimeter-not-area': 'mPerimNotArea',
  'area-not-perimeter': 'mAreaNotPerim',
  'read-end-not-length': 'mReadEnd',
  'count-marks': 'mCountMarks',
};

/** A short note after a wrong choice that mixes up two ideas (chu vi / diện tích...), else null. */
export function misconceptionNote(m: Misconception | undefined): PromptRef | null {
  const key = m ? NOTES[m] : undefined;
  return key ? { key } : null;
}
