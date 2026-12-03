// Phase 4 audio coverage: every speakable text of both books must have a
// clip id, and the audio maps must list exactly the collected texts (no
// stale keys). CEC sentences must also resolve when punctuated, because
// the speaker punctuates listen sentences at run time ("How many cats?")
// while the map keys stay bare (the lookup fallback covers it).
import { describe, expect, it } from 'vitest';
import { ENGLISH_AUDIO_CLIPS, englishClipUrl } from '../../src/english/content/audio-map';
import {
  ENGLISH_AUDIO_CLIPS_LOOK,
  englishClipUrlLook,
} from '../../src/english/content/look/audio-map-look';
import { punctuateSentence } from '../../src/english/engine/items/listen-sentence-item';
import { collectClipTexts, collectLookClipTexts } from './collect-items';

describe('audio coverage (Phase 4)', () => {
  it('every CEC text has a clip id, and the CEC map lists exactly the collected texts', () => {
    const texts = collectClipTexts().map((i) => i.text);
    const missing = texts.filter((t) => !(t in ENGLISH_AUDIO_CLIPS));
    expect(missing).toEqual([]);
    expect(Object.keys(ENGLISH_AUDIO_CLIPS).sort()).toEqual([...texts].sort());
  });

  it('every CEC sentence resolves when punctuated (listen items speak punctuated text)', () => {
    const missing = collectClipTexts()
      .filter((i) => i.kind === 'sentence')
      .map((i) => punctuateSentence(i.text))
      .filter((t) => englishClipUrl(t) === null);
    expect(missing).toEqual([]);
  });

  it('every Look text has a clip id, and the Look map lists exactly the collected texts', () => {
    const texts = collectLookClipTexts().map((i) => i.text);
    const missing = texts.filter((t) => !(t in ENGLISH_AUDIO_CLIPS_LOOK));
    expect(missing).toEqual([]);
    expect(Object.keys(ENGLISH_AUDIO_CLIPS_LOOK).sort()).toEqual([...texts].sort());
    // Reused entries point at the CEC recording instead of a Look file.
    expect(englishClipUrlLook('cat')).toBe(englishClipUrl('cat'));
  });
});
