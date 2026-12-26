import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { freshDraw, simulateEnglishStageRuns } from './english-repeat-run-simulator';

describe('extra-book kind balance', () => {
  it('no kind takes more than 4 of 10 rounds in the first 8 runs of any stage', () => {
    const book = ENGLISH_BOOKS['look-ex'];
    const over: string[] = [];
    for (let stage = 1; stage <= 57; stage++) {
      const kinds: string[][] = [];
      simulateEnglishStageRuns(book, stage, 8, (input) => {
        const item = freshDraw(input);
        if (!kinds[input.runNo - 1]) kinds[input.runNo - 1] = [];
        kinds[input.runNo - 1]?.push(item.kind);
        return item;
      });
      for (const [run, runKinds] of kinds.entries()) {
        const counts = new Map<string, number>();
        for (const kind of runKinds) counts.set(kind, (counts.get(kind) ?? 0) + 1);
        for (const [kind, count] of counts) {
          if (count > 4) over.push(`stage ${stage} run ${run + 1} ${kind} ${count}`);
        }
      }
    }
    expect(over).toEqual([]);
  }, 300_000);
});
