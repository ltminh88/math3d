// Elapsed minutes between two clocks and ordering digital times.
// (Phase 6: tách từ clock-generators.ts — đọc/xem giờ ở clock-read-generators.ts.)
// Toán P6: clock-elapsed-minutes also draws the end-after / start-before forms
// (clock-end-start-generators.ts); the duration form keeps half of the draws.
import { pick, shuffle } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { type Candidate, numberChoiceStep, ref } from '../reasoning/reasoning-distractors';
import { endStartItem } from './clock-end-start-generators';
import { clockScene, labelChoiceStep, seqLabel, timeItem, timeSceneItem } from './time-distractors';
import { clock12, digitalText } from './time-ranges';
import type { TimeGenerator } from './time-scene-types';

const FIVE_MIN = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

const ELAPSED_FORMS: readonly FormOption<'duration' | 'end' | 'start'>[] = [
  { form: 'duration', minTier: 1 },
  { form: 'duration', minTier: 1 },
  { form: 'end', minTier: 1 },
  { form: 'start', minTier: 1 },
];

export const clockElapsedMinutes: TimeGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, ELAPSED_FORMS);
  if (form !== 'duration') return endStartItem(rng, tier, form);
  const startH = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const);
  // T1 stays inside one hour, so the start minute leaves room for at least 5 minutes.
  const startM =
    tier === 1
      ? pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50] as const)
      : pick(rng, FIVE_MIN);
  const startMin = startH * 60 + startM;
  const minE = tier === 3 ? 10 : 5;
  const maxE = tier === 1 ? 30 : tier === 2 ? 60 : 100;
  const possible: number[] = [];
  for (let e = minE; e <= maxE; e += 5)
    if (tier === 1 ? startM + e < 60 : startMin + e <= 835) possible.push(e);
  const elapsed = pick(rng, possible);
  const end = clock12(startMin + elapsed);
  const candidates: Candidate<number>[] = [
    { value: elapsed + 60, misconception: 'elapsed-hour' as const },
  ];
  const step = numberChoiceStep(rng, ref('askElapsed'), elapsed, candidates);
  return timeSceneItem(
    'clock-elapsed-minutes',
    tier,
    ref('elapsedStory'),
    [step],
    clockScene(startH, startM, { endH: end.h, endM: end.m }),
    [elapsed],
  );
};

export const timesOrderDigital: TimeGenerator = (rng, tier) => {
  // Three distinct 24h times: T1 hour-only far apart, T2 mixed minutes, T3 close together.
  let times: { h: number; m: number }[];
  if (tier === 1) {
    const hours = shuffle(rng, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
    times = hours.slice(0, 3).map((h) => ({ h, m: 0 }));
  } else if (tier === 2) {
    const seen = new Set<number>();
    times = [];
    while (times.length < 3) {
      const h = 6 + Math.floor(rng() * 17);
      const m = pick(rng, FIVE_MIN);
      const key = h * 60 + m;
      if (!seen.has(key)) {
        seen.add(key);
        times.push({ h, m });
      }
    }
  } else {
    const baseH = 6 + Math.floor(rng() * 15);
    const baseM = pick(rng, FIVE_MIN);
    const base = baseH * 60 + baseM;
    times = [0, 1, 2].map((k) => {
      const total = base + k * pick(rng, [5, 10, 15, 20, 25, 30]);
      return { h: Math.floor(total / 60), m: total % 60 };
    });
    times = [...new Map(times.map((t) => [t.h * 60 + t.m, t])).values()];
    while (times.length < 3) {
      const total = base + 35 + times.length * 5;
      times.push({ h: Math.floor(total / 60), m: total % 60 });
    }
  }
  const sorted = [...times].sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m));
  const shuffled = shuffle(rng, times);
  const story = ref('orderStory', {
    a: digitalText(shuffled[0]?.h ?? 0, shuffled[0]?.m ?? 0),
    b: digitalText(shuffled[1]?.h ?? 0, shuffled[1]?.m ?? 0),
    c: digitalText(shuffled[2]?.h ?? 0, shuffled[2]?.m ?? 0),
  });
  const correctSeq = seqLabel(
    digitalText(sorted[0]?.h ?? 0, sorted[0]?.m ?? 0),
    digitalText(sorted[1]?.h ?? 0, sorted[1]?.m ?? 0),
    digitalText(sorted[2]?.h ?? 0, sorted[2]?.m ?? 0),
  );
  const PERMS = [
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ] as const;
  const perms = shuffle(
    rng,
    PERMS.map(([a, b, c]) => [sorted[a], sorted[b], sorted[c]]),
  ).slice(0, 3);
  const step = labelChoiceStep(
    rng,
    ref('askOrder'),
    correctSeq,
    perms.map((seq) => ({
      value: seqLabel(
        digitalText(seq[0]?.h ?? 0, seq[0]?.m ?? 0),
        digitalText(seq[1]?.h ?? 0, seq[1]?.m ?? 0),
        digitalText(seq[2]?.h ?? 0, seq[2]?.m ?? 0),
      ),
      misconception: 'wrong-order' as const,
    })),
  );
  return timeItem('times-order-digital', tier, story, [step]);
};
