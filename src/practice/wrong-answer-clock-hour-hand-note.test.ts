// A wrong hour gets one note about the hour hand, whatever the minutes. "Which number is it
// closest to?" was right at 10:00 but led to 10 at 9:45: the hand stands between 9 and 10,
// nearer to 10, and 10:45 is the wrong answer the note is meant to put right.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { ClockScene } from '../time/time-scene-types';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const time = (h: number, m: number) => ({
  key: 'digital',
  params: { h, mm: String(m).padStart(2, '0') },
});

function noteFor(h: number, m: number, picked: number): string {
  const scene: ClockScene = { kind: 'clock', h, m, minUnitPx: 28 };
  const item: PracticeItem = {
    skillId: 'clock-read-5min',
    tier: 1,
    story: { key: 'clockStory' },
    steps: [
      {
        kind: 'choice',
        prompt: { key: 'askClock' },
        options: [
          { id: 'right', label: time(h, m), correct: true },
          { id: 'wrong', label: time(picked, m), correct: false, misconception: 'near-miss' },
        ],
      },
    ],
    work: [],
    scene,
  };
  const note = explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: 0,
    answer: 'wrong',
    missNumber: 1,
  });
  return note ? twa(note.key as Parameters<typeof twa>[0]) : '';
}

afterEach(() => setLanguage('vi'));

describe('the note about the hour hand', () => {
  it('fits a hand on a number and a hand between two numbers', () => {
    for (const [h, m, picked] of [
      [10, 0, 11],
      [9, 45, 10],
      [7, 35, 8],
    ] as const) {
      setLanguage('vi');
      expect(noteFor(h, m, picked)).toBe(
        'Bạn nhìn lại kim giờ nhé: nó chỉ đúng một số, hay nằm giữa hai số nào?',
      );
      setLanguage('en');
      expect(noteFor(h, m, picked)).toBe(
        'Look at the hour hand again: is it on a number, or between two? Which ones?',
      );
    }
  });
});
