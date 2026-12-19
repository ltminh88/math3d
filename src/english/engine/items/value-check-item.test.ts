import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { ValueCheckItem } from '../../english-types';
import { valueCheckSceneFingerprint, withValueCheckScenes } from './value-check-item';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const pack: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,AAAA',
};

const answerSceneOf = (item: ValueCheckItem): string => item.scenes?.[item.answer ?? -1] as string;

/** The answer scenes 200 seeded plays draw, given this `seen` history. */
function drawnAnswerScenes(seen: readonly number[]): Set<string> {
  const drawn = new Set<string>();
  for (let seed = 1; seed <= 200; seed++) {
    drawn.add(answerSceneOf(withValueCheckScenes(pack, mulberry32(seed), seen)));
  }
  return drawn;
}

describe('value-check scene draw', () => {
  it('draws any of the unit answer scenes when nothing was shown before', () => {
    expect(drawnAnswerScenes([])).toEqual(new Set(['u1-a-1', 'u1-a-2', 'u1-a-3']));
  });

  it('never repeats the answer scene the last play showed', () => {
    const seen = [valueCheckSceneFingerprint(pack, 'u1-a-1')];
    expect(drawnAnswerScenes(seen)).toEqual(new Set(['u1-a-2', 'u1-a-3']));
  });

  it('avoids only the newest shown answer scene, older ones may return', () => {
    const seen = [
      valueCheckSceneFingerprint(pack, 'u1-a-1'),
      valueCheckSceneFingerprint(pack, 'u1-a-2'),
    ];
    expect(drawnAnswerScenes(seen)).toEqual(new Set(['u1-a-1', 'u1-a-3']));
  });

  it('ignores shown scenes of another unit', () => {
    const unit2: ValueCheckItem = { ...pack, key: 'look-wb.value.2', unit: 2 };
    const seen = [valueCheckSceneFingerprint(unit2, 'u2-a-1')];
    expect(drawnAnswerScenes(seen)).toEqual(new Set(['u1-a-1', 'u1-a-2', 'u1-a-3']));
  });

  it('keeps the shown-scene fingerprint apart from the item fingerprint history', () => {
    // One fingerprint per scene, and none of them is another scene's.
    const fps = ['u1-a-1', 'u1-a-2', 'u1-a-3'].map((scene) =>
      valueCheckSceneFingerprint(pack, scene),
    );
    expect(new Set(fps).size).toBe(3);
  });
});
