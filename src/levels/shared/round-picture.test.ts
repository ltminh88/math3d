// A column sum leaves a mark on the box of its picture: "the answers stand in here", so the panel
// may fold the answered questions away. The next question must not find that mark, or a question
// without a picture would lose its answers.
import { describe, expect, it, vi } from 'vitest';
import type { PracticeItem } from '../../practice/practice-scene';
import { showRoundPicture } from './round-picture';

const mounted: unknown[] = [];
vi.mock('../../ui/daily-item-picture', () => ({
  mountItemPicture: (host: HTMLElement, item: { scene?: unknown }) => {
    mounted.push(item);
    if (item.scene) {
      host.dataset.keepsAnswers = '';
      host.append('picture');
    }
    return { after: () => {}, caption: () => {} };
  },
}));

const columnSum = { scene: { kind: 'column-calc' } } as unknown as PracticeItem;
const mentalSum = {} as unknown as PracticeItem;

function standInHost() {
  const children: unknown[] = [];
  return {
    dataset: {} as Record<string, string>,
    children,
    append: (...more: unknown[]) => children.push(...more),
    replaceChildren: () => children.splice(0),
  };
}

describe('the picture of a round', () => {
  it('leaves nothing of a column sum to a question without a picture', () => {
    const host = standInHost();
    showRoundPicture(host as unknown as HTMLElement, columnSum);
    expect(host.children).toEqual(['picture']);
    expect('keepsAnswers' in host.dataset).toBe(true);

    showRoundPicture(host as unknown as HTMLElement, mentalSum);
    expect(host.children).toEqual([]);
    expect('keepsAnswers' in host.dataset).toBe(false);
  });

  it('draws nothing where a panel has no place for a picture', () => {
    mounted.length = 0;
    expect(showRoundPicture(undefined, columnSum)).toBeUndefined();
    expect(mounted).toEqual([]);
  });
});
