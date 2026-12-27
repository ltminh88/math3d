// After a stage the village behind the English home is one still picture: only what is owed (the
// page coming up, the tablet turned) is drawn. In full view it always moves.
import { describe, expect, it } from 'vitest';
import { BackdropFrames } from './backdrop-frames';

const tenFrames = (behindPage: boolean, still: boolean) => {
  const backdrop = new BackdropFrames();
  return Array.from({ length: 10 }, () => backdrop.due(behindPage, still)).filter(Boolean).length;
};

describe('the village behind a page', () => {
  it('draws nothing by itself once it stands still', () => {
    expect(tenFrames(true, true)).toBe(0);
  });

  it('is drawn in every frame in full view, even if nobody said that it may move again', () => {
    expect(tenFrames(false, true)).toBe(10);
  });
});
