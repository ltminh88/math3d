// The questions of a practice run follow each other fast, and the next one may be read aloud by
// another voice: what the last one was saying ends with it. The speaker itself stays for the run.
import { afterEach, expect, it, vi } from 'vitest';
import { dailySpeaker, disposeDailySpeaker, hushDailySpeaker } from './english-daily-speaker';

const made = vi.fn();
const stop = vi.fn();
vi.mock('./english-speaker', () => ({
  createBrowserEnglishSpeaker: () => {
    made();
    return { stop, dispose: vi.fn() };
  },
}));

afterEach(() => {
  disposeDailySpeaker();
  vi.clearAllMocks();
});

it('cuts what the last question was saying and keeps the speaker', () => {
  const speaker = dailySpeaker();
  hushDailySpeaker();
  expect(stop).toHaveBeenCalledTimes(1);
  expect(dailySpeaker()).toBe(speaker);
});

it('makes no speaker only to silence it', () => {
  hushDailySpeaker();
  expect(made).not.toHaveBeenCalled();
});
