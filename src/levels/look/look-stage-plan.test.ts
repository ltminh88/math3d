// Stage plan for the Look islet (Phase 3, pure): 8 stages of Look 1 English, 8 rounds
// per run. Stage names follow the Phase 4 stage plan (Starter, U1–2 … U11–12, review).
import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../english/english-books';
import { LOOK_ROUNDS, LOOK_STAGE_NAMES, LOOK_STAGES, lookStageName } from './look-stage-plan';

describe('look stage plan', () => {
  it('has 8 stages of 8 rounds', () => {
    expect(LOOK_STAGES).toBe(8);
    expect(LOOK_ROUNDS).toBe(8);
  });

  it('names every stage after its Look 1 unit', () => {
    expect(LOOK_STAGE_NAMES).toEqual([
      'Starter',
      'U1–2',
      'U3–4',
      'U5–6',
      'U7–8',
      'U9–10',
      'U11–12',
      'Review',
    ]);
    for (let stage = 1; stage <= LOOK_STAGES; stage++) {
      expect(lookStageName(stage)).toBe(LOOK_STAGE_NAMES[stage - 1]);
    }
  });

  it('falls back to stage 1 outside 1–8', () => {
    expect(lookStageName(0)).toBe('Starter');
    expect(lookStageName(9)).toBe('Starter');
  });

  it('matches the Look book the run reads (one source of truth, two lists)', () => {
    expect(ENGLISH_BOOKS.look.stageNames).toEqual(LOOK_STAGE_NAMES);
    expect(ENGLISH_BOOKS.look.stages).toBe(LOOK_STAGES);
    expect(ENGLISH_BOOKS.look.rounds).toBe(LOOK_ROUNDS);
  });
});
