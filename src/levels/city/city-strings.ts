import type { defineStrings } from '../../i18n/i18n';

/**
 * City strings (vi source, short sentences for 7-9 year olds). Registered through
 * `LevelContext.defineStrings` once and reused by later runs.
 */
const define = (defineFn: typeof defineStrings) =>
  defineFn('city', {
    vi: {
      title: 'Thành Phố Con Số',
      intro: 'Bác đưa thư làm lẫn hết gói hàng rồi! Mình cùng giúp bác giao đúng nhà nhé.',
      round: 'Lượt {n}/{total}',
      reasoningLine: 'Gói hàng cuối là một câu đố của bác đưa thư. Bạn thử sức nhé!',
      reasoningTitle: 'Câu đố của bác đưa thư',
      deliverPrompt: 'Gói hàng {t} × {m} giao đến nhà số mấy?',
      windowsPrompt: 'Tòa nhà có {m} tầng, mỗi tầng {t} cửa sổ. Có tất cả bao nhiêu cửa sổ?',
      reversePrompt: 'Nhà số {p} đang chờ gói hàng. Gói nào là của nhà này?',
      deliverGuide:
        'Bấm gói hàng rồi bấm vào nhà, hoặc kéo gói sang. Chọn số nhà ở bảng cũng được.',
      windowsGuide: 'Mất điện rồi! Bấm vào từng tầng để bật đèn, rồi đếm cửa sổ nhé.',
      reverseGuide: 'Bấm gói có phép nhân bằng số nhà nhé.',
      lightFloor: 'Bật đèn một tầng',
      litCount: '{floors}/{total} tầng sáng',
      house: 'Nhà số {n}',
      houseChip: 'Nhà {n}',
      parcel: 'Gói hàng {label}',
      floor: 'Tầng {n}',
      floorLit: 'Tầng {n} sáng đèn. Đã sáng {floors} trên {total} tầng.',
      bandRest: '{n} cửa sổ',
      bandFirst: '5 cửa sổ',
      hint: 'Gợi ý',
      next: 'Tiếp tục',
      correct: 'Đúng rồi! {equation}',
      wrong: 'Chưa đúng, mình thử lại nhé!',
      revealed: 'Mình cùng xem nhé: {equation}',
      hint1: 'Đọc lại phép nhân nhé. Bạn làm được mà!',
      hintSplit:
        'Tách {t} thành 5 và {rest}: 5 × {m} = {five}, {rest} × {m} = {part}. Cộng lại nhé!',
      hintSkip: 'Mỗi tầng thêm {t} cửa sổ: {steps}',
      hintCount: 'Đếm thêm {t}, đếm {m} lần: {steps}',
      hintCommute: 'Đổi chỗ hai số: {t} × {m} = {m} × {t}. Tính theo bảng {m} cho dễ nhé!',
      hintNearSquare: '{t} × {m} = {s} × {s} + {s}. Mà {s} × {s} = {square} đó.',
      hintFive: 'Nhớ số này nhé: {a} × 5 = {five}. Thêm {n} lần {a} nữa là ra {a} × {b}.',
      hintTen:
        'Mẹo số 10: {a} × 10 = {ten}. Bớt đi {back} lần {a} (tức là bớt {minus}) là ra {a} × {b}.',
      hintReverse1: 'Gói nào nhân ra đúng {p}? Bạn tính thử từng gói nhé!',
      hintReverseCompare:
        'Tính từng gói rồi so với {p}: lớn hơn {p} là quá, nhỏ hơn {p} là chưa tới.',
      hintReverseRuleOut: 'Gói {label} không phải của nhà này: {label} = {value}, không phải {p}.',
      hintReverseTried: 'Gói đã thử chưa đúng; tính gói khác xem có ra {p} không nhé.',
      hintReverseDivide: 'Nhớ phép chia nhé: {p} : {t} = ? Gói đúng là {t} nhân với số đó.',
      doneTitle: 'Thành phố sáng đèn rồi!',
      doneLine: 'Gói hàng nào cũng đến đúng nhà. Cảm ơn bạn đã giúp bác đưa thư!',
      doneScore: '+{xp} XP · +{coins} xu',
      bonusLine: 'Thưởng lần đầu hoàn thành: +{xp} XP · +{coins} xu',
      stars: '{n}/3 sao',
      stageLine: 'Chặng {n}/{m} · {stars} sao',
      zoomIn: 'Phóng to',
      zoomOut: 'Thu nhỏ',
      backToGate: 'Về cổng',
      keysHelp:
        'Mũi tên di chuyển lựa chọn. Phím số chọn thẻ hoặc nhập đáp án. Enter xác nhận, H xem gợi ý.',
      reward: '+{xp} XP',
    },
    en: {
      title: 'Number City',
      intro:
        'The postman mixed up all the parcels! Let’s help him deliver each one to the right house.',
      round: 'Round {n}/{total}',
      reasoningLine: 'The last parcel is the postman’s puzzle. Have a go!',
      reasoningTitle: 'The postman’s puzzle',
      deliverPrompt: 'Which house number gets the parcel {t} × {m}?',
      windowsPrompt: 'The building has {m} floors with {t} windows each. How many windows in all?',
      reversePrompt: 'House {p} is waiting for a parcel. Which parcel is it?',
      deliverGuide:
        'Tap the parcel, then a house, or drag it over. You can also pick a house number.',
      windowsGuide: 'The power is out! Tap each floor to light it, then count the windows.',
      reverseGuide: 'Tap the parcel whose multiplication equals the house number.',
      lightFloor: 'Light one floor',
      litCount: '{floors}/{total} floors lit',
      house: 'House {n}',
      houseChip: 'No. {n}',
      parcel: 'Parcel {label}',
      floor: 'Floor {n}',
      floorLit: 'Floor {n} is lit. {floors} of {total} floors are lit.',
      bandRest: '{n} windows',
      bandFirst: '5 windows',
      hint: 'Hint',
      next: 'Next',
      correct: 'Right! {equation}',
      wrong: 'Not yet, let’s try again!',
      revealed: 'Let’s look together: {equation}',
      hint1: 'Read the multiplication again. You can do it!',
      hintSplit:
        'Split {t} into 5 and {rest}: 5 × {m} = {five}, {rest} × {m} = {part}. Add them up!',
      hintSkip: 'Each floor adds {t} windows: {steps}',
      hintCount: 'Count by {t}, {m} times: {steps}',
      hintCommute: 'Swap the numbers: {t} × {m} = {m} × {t}. The {m} table is easier!',
      hintNearSquare: '{t} × {m} = {s} × {s} + {s}. And {s} × {s} = {square}.',
      hintFive: 'Start from {a} × 5 = {five}. Add {n} × {a} to get {a} × {b}.',
      hintTen:
        'Use 10: {a} × 10 = {ten}. Take away {back} times {a} (that is {minus}) to get {a} × {b}.',
      hintReverse1: 'Which parcel makes exactly {p}? Work out each one!',
      hintReverseCompare: 'Work out each parcel: over {p} is too much, under {p} is not enough.',
      hintReverseRuleOut: 'Parcel {label} is not for this house: {label} = {value}, not {p}.',
      hintReverseTried: 'That parcel was not right; work out another one for {p}.',
      hintReverseDivide: 'Think division: {p} ÷ {t} = ? The right parcel is {t} times that number.',
      doneTitle: 'The city lights are on!',
      doneLine: 'Every parcel reached the right house. Thank you for helping the postman!',
      doneScore: '+{xp} XP · +{coins} coins',
      bonusLine: 'First-clear bonus: +{xp} XP · +{coins} coins',
      stars: '{n}/3 stars',
      stageLine: 'Stage {n}/{m} · {stars} stars',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      backToGate: 'Back to the gate',
      keysHelp:
        'Arrow keys move the choice. Number keys pick a card or enter an answer. Enter confirms; H shows a hint.',
      reward: '+{xp} XP',
    },
  });

export type CityStrings = ReturnType<typeof define>;
let cached: CityStrings | undefined;

/** The city translator (namespace registered on first use, reused by later runs). */
export function cityStrings(defineFn: typeof defineStrings): CityStrings {
  cached ??= define(defineFn);
  return cached;
}
