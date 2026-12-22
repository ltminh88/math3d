// Nhóm 6 (R35) — đồng hồ số La Mã / sáng–chiều: roman-clock-hour / clock-sang-chieu-24h.
// Toán P6 adds the "kém" reading forms of clock-read-5min / clock-read-minute: the
// passed-hour trap ('kem-wrong-hour') gets its own explanation, and the shared traps
// (five-min misread, near hour) explain the same way. Other read-item traps keep the
// generic sentence (null) instead of a period/Roman fallback that does not fit.
// One choice step (step 0). The scene holds the 12-hour face ({h, m}); whether it is
// morning lives only in the story key (after noon the hour names the part of the day), and
// the right 24-hour time only in the correct option's label — so the matcher trusts the
// option's misconception tag and reads its numbers from the scene. Morning has no am-pm
// trap: the [h, m] candidate equals the answer and is filtered out by the generator.
import { partAfterNoon } from '../time/time-ranges';
import type { ClockScene } from '../time/time-scene-types';
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';

/** The big numeral of a subtractive pair: IV↔VI reads around V, IX↔XI around X. */
const ROMAN_BIG: Record<number, string> = { 4: 'V', 6: 'V', 9: 'X', 11: 'X' };

/** The minutes a digital or "kém" label names (kém counts down, the sign does not matter). */
const minuteOf = (params: Record<string, string | number> | undefined): number =>
  Number(params?.mm ?? params?.k);

/** Hour hand only when the picked hour is wrong; a minutes-only miss points at the minute
 * hand (5-minute marks, or the small 1-minute marks). */
function nearMissHint(ctx: WrongAnswerContext, scene: ClockScene): WrongAnswerExplanation {
  const picked = ctx.option?.label;
  const right =
    ctx.step.kind === 'choice' ? ctx.step.options.find((o) => o.correct)?.label : undefined;
  const timed = (key?: string) => key === 'digital' || key === 'kem';
  if (!picked || !right || !timed(picked.key) || picked.key !== right.key)
    return { key: 'clockNearHour' };
  if (Number(picked.params?.h) !== Number(right.params?.h)) {
    // A "kém" reading names the coming hour, not the number just passed —
    // but only when the picked hour IS that passed number; any other wrong
    // hour keeps the hour-hand sentence.
    if (picked.key === 'kem' && Number(picked.params?.h) === scene.h)
      return { key: 'clockKemWrongHour', params: { h: (scene.h % 12) + 1, wrong: scene.h } };
    return { key: 'clockNearHour' };
  }
  const diff = Math.abs(minuteOf(picked.params) - minuteOf(right.params));
  return { key: diff % 5 === 0 ? 'clockNearMinute' : 'clockNearMinuteOne' };
}

export function explainClock(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  const roman = ctx.skillId === 'roman-clock-hour';
  const read = ctx.skillId === 'clock-read-5min' || ctx.skillId === 'clock-read-minute';
  // Read items have no period/Roman fallback: an unhandled trap keeps the generic
  // sentence instead of an explanation that does not fit the question.
  const fallback: WrongAnswerExplanation | null = read
    ? null
    : { key: roman ? 'clockRomanFallback' : 'clockSangChieuFallback' };
  const scene = ctx.item.scene as ClockScene | undefined;
  if (scene?.kind !== 'clock') return fallback;
  const tag = ctx.option?.misconception;
  if (tag === 'kem-wrong-hour') {
    return {
      key: 'clockKemWrongHour',
      params: { h: (scene.h % 12) + 1, wrong: scene.h },
    };
  }
  if (tag === 'am-pm-12h') {
    const storyKey = ctx.item.story.key;
    if (storyKey === 'sangChieuStoryMorning') return fallback;
    const evening = partAfterNoon(scene.h) === 'evening';
    return {
      key: evening ? 'clockWrongPeriodEvening' : 'clockWrongPeriodAfternoon',
      params: { h: scene.h },
    };
  }
  if (tag === 'five-min-misread') {
    const mark = scene.m / 5;
    // The sentence counts in fives up to the mark; it never turns the mark
    // itself into minutes.
    if (Number.isInteger(mark) && mark > 0) return { key: 'clockFiveMin', params: { mark } };
    return fallback;
  }
  if (tag === 'roman-subtractive') {
    if (!roman) return fallback;
    const big = ROMAN_BIG[scene.h];
    if (big) return { key: 'clockRomanSubtractive', params: { big } };
    return fallback;
  }
  if (tag === 'near-miss') return nearMissHint(ctx, scene);
  return fallback;
}
