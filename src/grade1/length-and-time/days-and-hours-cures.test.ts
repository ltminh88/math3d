// The words of every kind of question about days and hours, written out in both languages, and
// the direction each hint sends the child: right or left along the row of days, on or back
// around the clock. A hint that points the wrong way, or names the day asked for, fails here.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { type Grade1Item, NO_PROMPT } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { questionAloud, stepAloud } from '../question-aloud';
import { daysOfTheWeek } from './days-of-the-week';
import { hoursOnTheClock } from './hours-on-the-clock';

const TIERS = [1, 2, 3] as const;
const dayItems = TIERS.flatMap((tier) =>
  Array.from({ length: 600 }, (_, i) => daysOfTheWeek(mulberry32(i + 1), tier)),
);
const hourItems = TIERS.flatMap((tier) =>
  Array.from({ length: 600 }, (_, i) => hoursOnTheClock(mulberry32(i + 1), tier)),
);

/** The first question of a kind whose parameters match, so its words can be written out. */
function find(
  items: readonly Grade1Item[],
  key: string,
  params: Record<string, string | number> = {},
): Grade1Item {
  const found = items.find(
    (item) =>
      item.story.key === key &&
      Object.entries(params).every(([name, value]) => item.story.params?.[name] === value),
  );
  if (!found) throw new Error(`no ${key} ${JSON.stringify(params)}`);
  return found;
}
const words = (item: Grade1Item): string => renderGrade1Prompt(item.story);
const hintKeys = (item: Grade1Item): string[] => (item.hints[0] ?? []).map((hint) => hint.key);
const dayParam = (place: number) => ({ day: `k:day${place}` });

afterEach(() => setLanguage('vi'));

describe('the words of a question about the days', () => {
  const cases: readonly [string, Record<string, string | number>, string, string][] = [
    [
      'tomorrowIsWhat',
      dayParam(0),
      'Hôm nay là thứ hai. Ngày mai là thứ mấy?',
      'Today is Monday. What day is tomorrow?',
    ],
    [
      'yesterdayWasWhat',
      dayParam(2),
      'Hôm nay là thứ tư. Hôm qua là thứ mấy?',
      'Today is Wednesday. What day was yesterday?',
    ],
    [
      'todayBeforeTomorrow',
      dayParam(1),
      'Ngày mai là thứ ba. Hôm nay là thứ mấy?',
      'Tomorrow is Tuesday. What day is today?',
    ],
    [
      'todayAfterYesterday',
      dayParam(4),
      'Hôm qua là thứ sáu. Hôm nay là thứ mấy?',
      'Yesterday was Friday. What day is today?',
    ],
    [
      'rightAfter',
      dayParam(3),
      'Ngay sau thứ năm là thứ mấy?',
      'Which day comes right after Thursday?',
    ],
    [
      'rightBefore',
      dayParam(3),
      'Ngay trước thứ năm là thứ mấy?',
      'Which day comes right before Thursday?',
    ],
    [
      'between',
      { day: 'k:day0', to: 'k:day2' },
      'Giữa thứ hai và thứ tư là thứ mấy?',
      'Which day comes between Monday and Wednesday?',
    ],
    [
      'yesterdayOrTomorrow',
      { day: 'k:day1', to: 'k:day2' },
      'Hôm nay là thứ ba. Vậy thứ tư là hôm nào?',
      'Today is Tuesday. Which day is Wednesday?',
    ],
    [
      'dayAfterTomorrow',
      dayParam(0),
      'Hôm nay là thứ hai. Sau ngày mai là thứ mấy?',
      'Today is Monday. What day comes after tomorrow?',
    ],
    [
      'dayBeforeYesterday',
      dayParam(3),
      'Hôm nay là thứ năm. Hôm kia là thứ mấy?',
      'Today is Thursday. What day came before yesterday?',
    ],
    [
      'inDays',
      { day: 'k:day0', n: 3 },
      'Hôm nay là thứ hai. 3\u00a0ngày nữa là thứ mấy?',
      'Today is Monday. What day will it be in 3\u00a0days?',
    ],
    [
      'daysUntil',
      { day: 'k:day0', to: 'k:day4' },
      'Hôm nay là thứ hai. Mấy ngày nữa là thứ sáu?',
      'Today is Monday. How many days until Friday?',
    ],
  ];
  it.each(cases)('%s says the same in both languages', (key, params, vi, en) => {
    const item = find(dayItems, key, params);
    expect(words(item)).toBe(vi);
    setLanguage('en');
    expect(words(item)).toBe(en);
  });
});

describe('the words of a question about the hours', () => {
  const cases: readonly [string, string, string][] = [
    ['readClock', 'Đồng hồ chỉ mấy giờ?', 'What time is it?'],
    ['inOneHour', 'Một giờ nữa là mấy giờ?', 'What time will it be in one hour?'],
    ['oneHourAgo', 'Một giờ trước là mấy giờ?', 'What time was it one hour ago?'],
    ['inTwoHours', 'Hai giờ nữa là mấy giờ?', 'What time will it be in two hours?'],
    ['twoHoursAgo', 'Hai giờ trước là mấy giờ?', 'What time was it two hours ago?'],
  ];
  it.each(cases)('%s says the same in both languages', (key, vi, en) => {
    const item = find(hourItems, key);
    expect(words(item)).toBe(vi);
    setLanguage('en');
    expect(words(item)).toBe(en);
  });

  it('asks Lan, not the child playing, when she goes to bed', () => {
    const item = find(hourItems, 'momentOfDay', { doing: 'k:goToBed' });
    expect(words(item)).toBe('Lan đi ngủ lúc mấy giờ?');
    setLanguage('en');
    expect(words(item)).toBe('When does Mai go to bed?');
  });

  it('keeps the hour and its word on one line when the clock is to be set', () => {
    const item = find(hourItems, 'setTheClock', { hour: 11 });
    expect(words(item)).toBe('Chỉnh kim cho đúng 11\u00a0giờ nhé!');
    setLanguage('en');
    expect(words(item)).toBe("Set the clock to 11\u00a0o'clock!");
  });
});

describe('which way a hint sends the child', () => {
  it('sends one day right or left, over the end of the week by its own sentence', () => {
    for (const key of ['tomorrowIsWhat', 'todayAfterYesterday', 'rightAfter'])
      for (const item of dayItems.filter((i) => i.story.key === key))
        expect(hintKeys(item)[1], key).toBe(
          item.story.params?.day === 'k:day6' ? 'planNewWeek' : 'planOneRight',
        );
    for (const key of ['yesterdayWasWhat', 'todayBeforeTomorrow', 'rightBefore'])
      for (const item of dayItems.filter((i) => i.story.key === key))
        expect(hintKeys(item)[1], key).toBe(
          item.story.params?.day === 'k:day0' ? 'planWeekBefore' : 'planOneLeft',
        );
  });

  it('sends two days right or left, and says how the row goes on over the weekend', () => {
    // Saturday and Sunday going forward, Monday and Tuesday going back: the way wraps.
    for (const place of [5, 6]) {
      const item = find(dayItems, 'dayAfterTomorrow', dayParam(place));
      expect(hintKeys(item)[1]).toBe('planTwoRightOverWeekend');
      expect(renderGrade1Prompt(item.hints[0]?.[1] ?? { key: '' })).toBe(
        'Từ hôm nay, đi sang phải hai ô. Hết tuần thì đi tiếp từ ô đầu.',
      );
      setLanguage('en');
      expect(renderGrade1Prompt(item.hints[0]?.[1] ?? { key: '' })).toBe(
        'Take two steps to the right. After the last box, go on from the first.',
      );
      setLanguage('vi');
    }
    for (const place of [0, 1]) {
      const item = find(dayItems, 'dayBeforeYesterday', dayParam(place));
      expect(hintKeys(item)[1]).toBe('planTwoLeftOverWeekend');
      expect(renderGrade1Prompt(item.hints[0]?.[1] ?? { key: '' })).toBe(
        'Từ hôm nay, đi sang trái hai ô. Hết tuần thì đi tiếp từ ô cuối.',
      );
      setLanguage('en');
      expect(renderGrade1Prompt(item.hints[0]?.[1] ?? { key: '' })).toBe(
        'Take two steps to the left. Before the first box, go on from the last.',
      );
      setLanguage('vi');
    }
    // The plain one-day and two-day sentences, written out: right means right.
    const hintWords = (key: string, place: number) =>
      renderGrade1Prompt(find(dayItems, key, dayParam(place)).hints[0]?.[1] ?? { key: '' });
    expect(hintWords('tomorrowIsWhat', 2)).toBe('Ngày đến sau đứng ngay bên phải.');
    expect(hintWords('yesterdayWasWhat', 2)).toBe('Ngày đến trước đứng ngay bên trái.');
    expect(hintWords('dayAfterTomorrow', 4)).toBe('Từ hôm nay, đi sang phải hai ô.');
    expect(hintWords('dayBeforeYesterday', 2)).toBe('Từ hôm nay, đi sang trái hai ô.');
    setLanguage('en');
    expect(hintWords('tomorrowIsWhat', 2)).toBe(
      'The day that comes next stands just to the right.',
    );
    expect(hintWords('yesterdayWasWhat', 2)).toBe(
      'The day that came before stands just to the left.',
    );
    setLanguage('vi');
    // Inside the week the shorter sentence still stands.
    expect(hintKeys(find(dayItems, 'dayAfterTomorrow', dayParam(4)))[1]).toBe('planTwoRight');
    expect(hintKeys(find(dayItems, 'dayBeforeYesterday', dayParam(2)))[1]).toBe('planTwoLeft');
  });

  it('points at the middle, the side, the steps, as each kind of question needs', () => {
    const plan = (key: string) => hintKeys(find(dayItems, key))[1];
    expect(plan('between')).toBe('planInTheMiddle');
    expect(plan('yesterdayOrTomorrow')).toBe('planLeftOrRight');
    expect(plan('inDays')).toBe('planStepEachDay');
    expect(plan('daysUntil')).toBe('planCountSteps');
    // The step-each-day sentence written out, both languages: each day steps right.
    const step = find(dayItems, 'inDays').hints[0]?.[1] ?? { key: '' };
    expect(renderGrade1Prompt(step)).toBe(
      'Mỗi ngày là một bước sang phải. Hết tuần thì đi tiếp từ ô đầu.',
    );
    setLanguage('en');
    expect(renderGrade1Prompt(step)).toBe(
      'Each day is one step right. After the last box, go on from the first.',
    );
    setLanguage('vi');
  });

  it('moves the short hand on or back, once or twice, as the words say', () => {
    const plan = (key: string) => hintKeys(find(hourItems, key))[1];
    expect(plan('readClock')).toBe('planShortHandPoints');
    expect(plan('momentOfDay')).toBe('planShortHandPoints');
    expect(plan('inOneHour')).toBe('planShortHandOn');
    expect(plan('oneHourAgo')).toBe('planShortHandBack');
    expect(plan('inTwoHours')).toBe('planShortHandOnTwice');
    expect(plan('twoHoursAgo')).toBe('planShortHandBackTwice');
    const on = find(hourItems, 'inTwoHours');
    expect(renderGrade1Prompt(on.hints[0]?.[1] ?? { key: '' })).toBe(
      'Mỗi giờ, kim ngắn đi thêm một số. Cho kim đi hai lần nhé.',
    );
    const back = find(hourItems, 'twoHoursAgo');
    expect(renderGrade1Prompt(back.hints[0]?.[1] ?? { key: '' })).toBe(
      'Mỗi giờ, kim ngắn đi thêm một số. Cho kim lùi lại hai lần nhé.',
    );
  });
});

describe('a few days from now', () => {
  const inDays = dayItems.filter((item) => item.story.key === 'inDays');

  it('never asks a whole week away, whose answer the first hint would name', () => {
    expect(inDays.length).toBeGreaterThan(50);
    for (const item of inDays) {
      expect(Number(item.story.params?.n)).toBeLessThanOrEqual(6);
      const [step] = item.steps;
      if (step?.kind !== 'choice') throw new Error('no choice');
      const right = step.options.find((o) => o.correct)?.label ?? { key: '' };
      for (const language of ['vi', 'en'] as const) {
        setLanguage(language);
        const name = renderGrade1Prompt(right).toLowerCase();
        for (const hint of item.hints.flat())
          expect(renderGrade1Prompt(hint).toLowerCase()).not.toContain(name);
      }
      setLanguage('vi');
    }
  });

  it('does not always put the answer between its two neighbours', () => {
    let middle = 0;
    let todayOffered = 0;
    let twoLessOffered = 0;
    for (const item of inDays) {
      const [step] = item.steps;
      if (step?.kind !== 'choice') throw new Error('no choice');
      const places = step.options.map((o) => Number(o.id));
      const day = Number(String(item.story.params?.day).slice(-1));
      const away = Number(item.story.params?.n);
      const right = (day + away) % 7;
      const wrong = places.filter((place) => place !== right);
      if (wrong.includes((right + 6) % 7) && wrong.includes((right + 1) % 7)) middle += 1;
      if (wrong.includes(day)) todayOffered += 1;
      if (wrong.includes((day + away - 2 + 7) % 7)) twoLessOffered += 1;
      expect(new Set(places).size).toBe(3);
    }
    expect(middle).toBeLessThan(inDays.length);
    expect(todayOffered).toBeGreaterThan(0);
    expect(twoLessOffered).toBeGreaterThan(0);
  });
});

describe('where the right answer stands, and what the voice reads', () => {
  it('does not keep the right day in one place', () => {
    const stands = [0, 0, 0];
    for (const item of dayItems) {
      const [step] = item.steps;
      if (step?.kind !== 'choice' || item.story.key === 'yesterdayOrTomorrow') continue;
      const at = step.options.findIndex((o) => o.correct);
      stands[at] = (stands[at] ?? 0) + 1;
    }
    const total = stands.reduce((sum, n) => sum + n, 0);
    for (const n of stands) expect(n / total).toBeGreaterThan(0.15);
  });

  it('reads the days on the buttons, and no answers that are numbers', () => {
    const days = find(dayItems, 'rightAfter', dayParam(0));
    expect(questionAloud(days, 0)).toMatch(/Thứ ba, .+ hay .+\?$/);
    const hours = find(hourItems, 'readClock');
    expect(stepAloud(hours, 0)).toBe('');
    const numeric: Grade1Item = {
      ...days,
      steps: [
        {
          kind: 'choice',
          prompt: NO_PROMPT,
          options: ['3', '4', '5'].map((id, i) => ({
            id,
            label: { key: id },
            correct: i === 0,
          })),
        } satisfies ReasoningStep,
      ],
    };
    expect(stepAloud(numeric, 0)).toBe('');
  });
});
