// The third hint of a time question used to be "go one step at a time" whenever the child had to
// count minutes, find a date on the calendar or change a unit. Each form of the questions now
// names the next move with what is on screen, in both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { TIME_SKILLS } from '../../time/time-item-for-skill';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const COUNTING = [
  'clock-elapsed-minutes',
  'calendar-weekday',
  'calendar-days-between',
  'time-unit-convert',
];

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 300 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

/** "story/prompt"; the stories about starting or finishing something share a name. */
const formOf = (item: PracticeItem, index = 0): string => {
  const { key, params } = item.story;
  const one = key.startsWith('convToSmall_') && params?.a === 1 ? ' 1' : '';
  return `${key.replace(/^(start|end)[A-Z].+/, '$1*')}${one}/${
    playableSteps(item)[index]?.prompt.key
  }`;
};

/** Every third hint each form shows; a form with two different hints has two lines. */
function thirdHints(ids: readonly string[]): Record<string, string> {
  const seen: Record<string, Set<string>> = {};
  for (const id of ids)
    for (const item of items(id)) {
      const form = formOf(item);
      seen[form] ??= new Set();
      seen[form].add(reasoningHint(item, 3, 0));
    }
  return Object.fromEntries(
    Object.entries(seen).map(([form, texts]) => [form, [...texts].join(' | ')]),
  );
}

afterEach(() => setLanguage('vi'));

describe('the third hint of a time question', () => {
  it('names the next move for that form of question', () => {
    expect(thirdHints(COUNTING)).toEqual({
      'elapsedStory/askElapsed':
        'Theo kim dài từ giờ đầu tới giờ sau: đi qua mỗi số là thêm năm phút nhé.',
      'end*/askEndTime':
        'Đọc giờ trên đồng hồ trước, rồi cho kim dài đi tiếp: mỗi số là thêm năm phút.',
      'start*/askStartTime':
        'Đọc giờ trên đồng hồ trước, rồi cho kim dài đi lùi: mỗi số là bớt năm phút.',
      'calendarStory/askWeekday':
        'Tìm ngày đó trên tờ lịch, rồi nhìn lên đầu cột xem là thứ mấy nhé.',
      'weekdayBirthdayStory/askWeekdayBirthday':
        'Tìm ngày đó trên tờ lịch, rồi nhìn lên đầu cột xem là thứ mấy nhé.',
      'weekdayTripStory/askWeekdayTrip':
        'Tìm ngày đó trên tờ lịch, rồi nhìn lên đầu cột xem là thứ mấy nhé.',
      'calendarStory/askBetween':
        'Đặt tay vào ngày đầu, nhảy từng ngày tới ngày sau, đếm số lần nhảy nhé.',
      'betweenBirthdayStory/askBetweenBirthday':
        'Đặt tay vào ngày đầu, nhảy từng ngày tới ngày sau, đếm số lần nhảy nhé.',
      'betweenSproutStory/askBetweenSprout':
        'Đặt tay vào ngày đầu, nhảy từng ngày tới ngày sau, đếm số lần nhảy nhé.',
      'convToSmall_hm 1/askConvFill':
        'Kim dài quay hết một vòng là một giờ. Vòng đó có bao nhiêu vạch phút nhỉ?',
      'convToSmall_dh 1/askConvFill':
        'Một ngày kim ngắn quay hai vòng. Mỗi vòng mười hai giờ, hai vòng là mấy giờ?',
      'convToSmall_wd 1/askConvFill':
        'Kể tên từng ngày, từ thứ Hai đến Chủ nhật, rồi đếm xem có mấy ngày nhé.',
      'convToSmall_ym 1/askConvFill':
        'Kể tên từng tháng, từ tháng Một tới hết năm, rồi đếm xem có mấy tháng nhé.',
      'convToSmall_hm/askConvFill':
        'Một giờ là sáu mươi phút, nên lấy sáu mươi nhân với số giờ nhé.',
      'convToSmall_dh/askConvFill':
        'Một ngày là hai mươi tư giờ, nên lấy số đó nhân với số ngày nhé.',
      'convToSmall_wd/askConvFill': 'Một tuần là bảy ngày, nên lấy bảy nhân với số tuần nhé.',
      'convToSmall_ym/askConvFill':
        'Một năm là mười hai tháng, nên lấy mười hai nhân với số năm nhé.',
      'convCompound_hm/askConvFill':
        'Một giờ là sáu mươi phút. Đổi số giờ ra phút, rồi cộng thêm số phút còn lại.',
      'convCompound_dh/askConvFill':
        'Một ngày là hai mươi tư giờ. Đổi số ngày ra giờ, rồi cộng số giờ còn lại.',
      'convCompound_wd/askConvFill':
        'Một tuần là bảy ngày. Đổi số tuần ra ngày, rồi cộng thêm số ngày còn lại.',
      'convCompound_ym/askConvFill':
        'Một năm là mười hai tháng. Đổi số năm ra tháng, rồi cộng số tháng còn lại.',
      'convToBig_hm/askConvFill':
        'Một giờ là sáu mươi phút. Cộng dần từng giờ tới khi đủ số phút đề cho nhé.',
      'convToBig_dh/askConvFill':
        'Một ngày là hai mươi tư giờ. Cộng dần từng ngày tới khi đủ số giờ đề cho.',
      'convToBig_wd/askConvFill':
        'Cộng dần từng tuần tới khi đủ số ngày đề cho, rồi đếm xem được mấy tuần nhé.',
      'convToBig_ym/askConvFill':
        'Một năm là mười hai tháng. Cộng dần từng năm tới khi đủ số tháng đề cho.',
    });
  });

  it('the second hint points at the part of the calendar that question needs', () => {
    const seconds = (id: string): string[] => [
      ...new Set(items(id).map((item) => reasoningHint(item, 2, 0))),
    ];
    expect(seconds('calendar-weekday')).toEqual([
      'Tờ lịch có bảy cột, mỗi cột là một thứ trong tuần.',
    ]);
    expect(seconds('calendar-days-between')).toEqual([
      'Tìm cả hai ngày trên tờ lịch trước nhé: chúng ở cùng một tháng.',
    ]);
    for (const item of items('calendar-days-between')) {
      const { d1, d2 } = playableSteps(item)[0]?.prompt.params ?? {};
      expect(Number(d2), 'both dates are on the one page shown').toBeGreaterThan(Number(d1));
      expect(Number(d2)).toBeLessThanOrEqual(31);
    }
  });

  it('going back to the start time takes minutes off, in either language', () => {
    const third = (): string => reasoningHint(startTime, 3, 0);
    const startTime = items('clock-elapsed-minutes').find(
      (item) => playableSteps(item)[0]?.prompt.key === 'askStartTime',
    ) as PracticeItem;
    expect(third()).toMatch(/đi lùi.*bớt năm phút/);
    setLanguage('en');
    expect(third()).toMatch(/back.*five minutes less/);
  });

  it('no time question keeps the neutral lines, in either language', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const neutral = [trr('lookAny'), trr('planAny')];
      for (const id of TIME_SKILLS)
        for (const item of items(id))
          for (const rung of [2, 3])
            expect(neutral, `${lang} ${formOf(item)}`).not.toContain(reasoningHint(item, rung, 0));
    }
  });

  it('never tells how many small units one big unit has when that is the answer', () => {
    // By the units being changed: a day may still be told as two rounds of twelve hours.
    const facts: Record<string, RegExp> = {
      hm: /sáu mươi|sixty/i,
      dh: /hai mươi|twenty/i,
      wd: /bảy|seven/i,
      ym: /mười hai|twelve/i,
    };
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const item of items('time-unit-convert')) {
        const form = formOf(item);
        // "49 ngày = … tuần" is 7 as well, so that form does not name the fact either.
        if (!/ 1\/|^convToBig_wd/.test(form)) continue;
        checked++;
        const units = item.story.key.slice(-2);
        expect(reasoningHint(item, 3, 0), `${lang} ${form}`).not.toMatch(facts[units] ?? /./);
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('has no digit that could be read as the answer, and fits the low landscape panel', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of COUNTING)
        for (const item of items(id)) {
          const text = reasoningHint(item, 3, 0);
          expect(text, `${lang} ${formOf(item)}`).not.toMatch(/\d/);
          expect(text.length, `${lang} ${text}`).toBeLessThanOrEqual(79);
        }
    }
  });
});

describe('a missing number whose other side is worked out first', () => {
  it('says how to add the two numbers, not just to take it step by step', () => {
    const twoSteps = items('unknown-mul-div').filter(
      (item) => playableSteps(item)[0]?.prompt.key === 'askPart',
    );
    expect(twoSteps.length).toBeGreaterThan(100);
    for (const item of twoSteps) {
      expect(String(playableSteps(item)[0]?.prompt.params?.text)).toContain('+');
      expect(reasoningHint(item, 3, 0)).toBe(
        'Cộng hàng đơn vị trước, có hàng chục thì cộng tiếp hàng chục nhé.',
      );
    }
  });
});
