// Texts of time items for 7-9 year olds (vi source, KNTT terms; en mirror). Generators
// only name keys. Digital times are one key (`digital` = "8:15"); weekdays are one key
// per weekday (`wd_1` = "thứ Hai"); Roman numerals are one key (`roman` = "VIII").
import { defineStrings } from '../i18n/i18n';
import type { PromptRef } from '../reasoning/reasoning-types';
import { END_START_EN, END_START_VI } from './time-end-start-strings';
import { TIME_EXTRA_EN, TIME_EXTRA_VI } from './time-strings-extra';
import { UNIT_CONVERT_EN, UNIT_CONVERT_VI } from './time-unit-convert-strings';

const vi = {
  digital: '{h}:{mm}',
  num: '{n}',
  roman: '{r}',
  hour: '{h} giờ',
  kem: '{h} giờ kém {k} phút',
  wd_0: 'Chủ nhật',
  wds_0: 'CN',
  wds_1: 'T2',
  wds_2: 'T3',
  wds_3: 'T4',
  wds_4: 'T5',
  wds_5: 'T6',
  wds_6: 'T7',
  wd_1: 'thứ Hai',
  wd_2: 'thứ Ba',
  wd_3: 'thứ Tư',
  wd_4: 'thứ Năm',
  wd_5: 'thứ Sáu',
  wd_6: 'thứ Bảy',
  seq: '{a}, {b}, {c}',
  clockStory: 'Nhìn đồng hồ.',
  askClock: 'Đồng hồ chỉ mấy giờ?',
  askClockRoman: 'Kim ngắn chỉ số La Mã nào?',
  askClock24: 'Viết theo 24 giờ, đồng hồ chỉ mấy giờ?',
  sangChieuStoryMorning: 'Buổi sáng, đồng hồ chỉ như hình bên.',
  sangChieuStoryAfternoon: 'Buổi chiều, đồng hồ chỉ như hình bên.',
  sangChieuStoryEvening: 'Buổi tối, đồng hồ chỉ như hình bên.',
  elapsedStory: 'Hai đồng hồ chỉ giờ bắt đầu và giờ kết thúc. Hỏi đã qua bao nhiêu phút?',
  askElapsed: 'Đã qua bao nhiêu phút?',
  orderStory: 'Có ba giờ: {a}, {b}, {c}. Xếp theo thứ tự từ sớm đến muộn.',
  askOrder: 'Thứ tự đúng là:',
  monthStory: 'Tháng {m} năm {y}.',
  askMonthDays: 'Tháng này có bao nhiêu ngày?',
  calendarStory: 'Xem tờ lịch tháng {m} năm {y}.',
  askWeekday: 'Ngày {d} là thứ mấy?',
  askBetween: 'Ngày {d1} và ngày {d2} cách nhau bao nhiêu ngày?',
  roman24Story: '{part}, đồng hồ số La Mã chỉ như hình bên.',
  item_afternoon24: 'Buổi chiều',
  item_evening24: 'Buổi tối',
  setClockStory: 'Đặt đồng hồ theo giờ cho trước.',
  askSetClock: 'Đặt đồng hồ chỉ {h} giờ {mm} phút.',
  askSetClockHour: 'Đặt đồng hồ chỉ {h} giờ.',
  askClockKem: 'Đồng hồ chỉ mấy giờ kém mấy phút?',
  askSetClockKem: 'Đặt đồng hồ chỉ {h} giờ kém {k} phút.',
  ...END_START_VI,
  ...UNIT_CONVERT_VI,
  ...TIME_EXTRA_VI,
};

const en = {
  digital: '{h}:{mm}',
  num: '{n}',
  roman: '{r}',
  hour: "{h} o'clock",
  kem: '{k} minutes to {h}',
  wd_0: 'Sunday',
  wds_0: 'Sun',
  wds_1: 'Mon',
  wds_2: 'Tue',
  wds_3: 'Wed',
  wds_4: 'Thu',
  wds_5: 'Fri',
  wds_6: 'Sat',
  wd_1: 'Monday',
  wd_2: 'Tuesday',
  wd_3: 'Wednesday',
  wd_4: 'Thursday',
  wd_5: 'Friday',
  wd_6: 'Saturday',
  seq: '{a}, {b}, {c}',
  clockStory: 'Look at the clock.',
  askClock: 'What time is it?',
  askClockRoman: 'Which Roman numeral does the short hand point to?',
  askClock24: 'On the 24-hour clock, what time is it?',
  sangChieuStoryMorning: 'In the morning, the clock shows the time in the picture.',
  sangChieuStoryAfternoon: 'In the afternoon, the clock shows the time in the picture.',
  sangChieuStoryEvening: 'In the evening, the clock shows the time in the picture.',
  elapsedStory: 'The two clocks show the start time and the end time. How many minutes passed?',
  askElapsed: 'How many minutes passed?',
  orderStory: 'Here are three times: {a}, {b}, {c}. Put them in order from earliest to latest.',
  askOrder: 'The correct order is:',
  monthStory: '{mName} {y}.',
  askMonthDays: 'How many days are in this month?',
  calendarStory: 'Look at the calendar page for {mName} {y}.',
  askWeekday: 'What day of the week is the {dth}?',
  askBetween: 'How many days are there between the {d1th} and the {d2th}?',
  roman24Story: '{part}, the clock with Roman numerals shows the time in the picture.',
  item_afternoon24: 'In the afternoon',
  item_evening24: 'In the evening',
  setClockStory: 'Set the clock to the given time.',
  askSetClock: 'Set the clock to {h}:{mm}.',
  askSetClockHour: "Set the clock to {h} o'clock.",
  askClockKem: 'How many minutes to which hour?',
  askSetClockKem: 'Set the clock to {k} minutes to {h}.',
  ...END_START_EN,
  ...UNIT_CONVERT_EN,
  ...TIME_EXTRA_EN,
};

const ts = defineStrings('time', { vi, en });

export type Translator = (key: string, params?: Record<string, string | number>) => string;

/** Renders with `tr`; `i:<noun>` params become the translated `item_<noun>` of the same table. */
export function renderPromptWith(tr: Translator, prompt: PromptRef): string {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    params[name] =
      typeof value === 'string' && value.startsWith('i:') ? tr(`item_${value.slice(2)}`) : value;
  return tr(prompt.key, params);
}

/** 1st, 2nd, 3rd, 4th, 11th, 21st: a day of the month as English says it. */
function ordinal(day: number): string {
  const ending = ['th', 'st', 'nd', 'rd'][day % 10] ?? 'th';
  return `${day}${day > 10 && day < 14 ? 'th' : ending}`;
}

/** Every day param (d, d1, d2) also comes as an English ordinal: {dth}, {d1th}, {d2th}. */
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function withOrdinals(prompt: PromptRef): PromptRef {
  const params = { ...prompt.params };
  for (const name of ['d', 'd1', 'd2']) {
    const day = params[name];
    if (typeof day === 'number') params[`${name}th`] = ordinal(day);
  }
  // English says the month's name: {mName} rides beside the month number.
  if (typeof params.m === 'number') params.mName = MONTHS[params.m - 1] ?? params.m;
  return { ...prompt, params };
}

export const renderTimePrompt = (prompt: PromptRef): string =>
  renderPromptWith(ts as Translator, withOrdinals(prompt));
