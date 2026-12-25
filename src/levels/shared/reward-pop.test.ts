// The "+2 XP" pop leaves by itself. It used to wait for the end of its animation in the field and in
// the challenge round, and where a device asks for less motion no animation runs, so none ever ends.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appendRewardPop } from './reward-pop';

type Pop = { className: string; textContent: string; remove: () => void };

function screen() {
  const shown: Pop[] = [];
  const holder = { append: (pop: Pop) => shown.push(pop) };
  vi.stubGlobal('document', {
    createElement: () => {
      const pop: Pop = {
        className: '',
        textContent: '',
        remove: () => shown.splice(shown.indexOf(pop), 1),
      };
      return pop;
    },
  });
  return { shown, holder };
}

describe('the reward pop of a level', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('hangs on the level, not on the question panel, and leaves without an animation', () => {
    const { shown, holder } = screen();
    const panel = { closest: () => holder, append: () => expect.unreachable() };
    appendRewardPop(panel as unknown as HTMLElement, '+2 XP');
    expect(shown.map((pop) => pop.textContent)).toEqual(['+2 XP']);
    vi.advanceTimersByTime(2_000);
    expect(shown).toEqual([]);
  });

  it('stays with its panel outside a level', () => {
    const { shown, holder } = screen();
    const panel = { closest: () => null, append: holder.append };
    appendRewardPop(panel as unknown as HTMLElement, '+2 XP');
    expect(shown).toHaveLength(1);
  });

  it('leaves its timer behind when the level is left first', () => {
    const { shown, holder } = screen();
    const panel = { closest: () => holder, append: holder.append };
    const run = new AbortController();
    appendRewardPop(panel as unknown as HTMLElement, '+2 XP', run.signal);
    run.abort();
    expect(vi.getTimerCount()).toBe(0);
    expect(shown).toHaveLength(1);
  });
});
