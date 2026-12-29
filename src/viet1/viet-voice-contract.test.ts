// Listening questions come only in Vietnamese with a Vietnamese voice on the device: the
// shared door decides, so a stage screen cannot ask one by accident.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { ENGLISH, FakeSpeech, VIETNAMESE } from '../ui/kit/question-voice-fakes';

const speech = new FakeSpeech([VIETNAMESE, ENGLISH]);
globalThis.__testSpeech = speech;
const { vietItemForSkill } = await import('./viet-item-for-skill');

const listening = (seeds = 300): number =>
  Array.from({ length: seeds }, (_, seed) =>
    vietItemForSkill('viet1-stage2', mulberry32(seed), 1),
  ).filter((item) => item.needsVoice).length;

afterAll(() => {
  setLanguage('vi');
  globalThis.__testSpeech = undefined;
});

describe('listening only in Vietnamese with a voice', () => {
  it('Vietnamese with a Vietnamese voice may ask it', () => {
    setLanguage('vi');
    speech.list([VIETNAMESE, ENGLISH]);
    expect(listening()).toBeGreaterThan(0);
  });

  it('English never asks it, voice or not', () => {
    setLanguage('en');
    speech.list([VIETNAMESE, ENGLISH]);
    expect(listening()).toBe(0);
  });

  it('Vietnamese without a Vietnamese voice never asks it', () => {
    setLanguage('vi');
    speech.list([ENGLISH]);
    expect(listening()).toBe(0);
  });
});
