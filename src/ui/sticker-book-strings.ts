import { defineStrings } from '../i18n/i18n';
import { NAMES as arithmeticNames } from './sticker-names-arithmetic';
import { NAMES as coreNames } from './sticker-names-core';
import { NAMES as englishNames } from './sticker-names-english';
import { NAMES as fractionTimeMoneyDataNames } from './sticker-names-fraction-time-money-data';
import { NAMES as geometryMeasurementNames } from './sticker-names-geometry-measurement';
import { NAMES as lookNames } from './sticker-names-look';
import { NAMES as numberNames } from './sticker-names-number';

/** Sticker book strings: vi is the source, written for kids aged 7-9. */
export const ts = defineStrings('stickerBook', {
  vi: {
    title: 'Sổ dán hình',
    eyebrow: 'BỘ SƯU TẬP CỦA BẠN',
    openButton: 'Sổ dán hình',
    topicTables: 'Bảng nhân',
    topicRemainder: 'Chia và số dư',
    topicUnknownPattern: 'Tìm số chưa biết và quy luật',
    topicExpressionLogic: 'Biểu thức và đúng/sai',
    topicGeometry: 'Hình học',
    topicMeasurement: 'Đo lường',
    topicNumber: 'Số',
    topicArithmetic: 'Phép tính',
    topicFraction: 'Phân số',
    topicTime: 'Thời gian',
    topicMoney: 'Tiền',
    topicData: 'Thống kê',
    topicEnglish: 'Tiếng Anh',
    topicEnglishLook: 'Look 1',
    prevPage: 'Trang trước',
    nextPage: 'Trang sau',
    earnedLine: '{name} — bạn đã thuộc!',
    unearnedLine: '{name} — luyện thêm để dán hình này nhé!',
    lessonLine: 'SGK Toán 3 · {lesson}',
    earningLine: 'Bạn vừa dán được hình {name}!',
    bookNote: 'Hình có màu là hình bạn đã dán được. Chạm vào một hình để xem tên nhé!',
    countLabel: 'Đã dán {earned} trên tổng số {total} hình',
    earnedState: 'đã dán',
    unearnedState: 'chưa dán',
    tableName: 'Bảng nhân {n}',
    skillEnLookWords: 'Từ mới · Bài {n}',
    skillEnLookPattern: 'Mẫu câu · Bài {n}',
    skillEnLookQuestions: 'Hỏi và đáp · Bài {n}',
  },
  en: {
    title: 'Sticker book',
    eyebrow: 'YOUR COLLECTION',
    openButton: 'Sticker book',
    topicTables: 'Times tables',
    topicRemainder: 'Division and remainders',
    topicUnknownPattern: 'Missing numbers and patterns',
    topicExpressionLogic: 'Expressions and true-or-false',
    topicGeometry: 'Geometry',
    topicMeasurement: 'Measurement',
    topicNumber: 'Numbers',
    topicArithmetic: 'Arithmetic',
    topicFraction: 'Fractions',
    topicTime: 'Time',
    topicMoney: 'Money',
    topicData: 'Data and chance',
    topicEnglish: 'English',
    topicEnglishLook: 'Look 1',
    prevPage: 'Previous page',
    nextPage: 'Next page',
    earnedLine: '{name} — you know it!',
    unearnedLine: '{name} — practise more to earn this sticker!',
    lessonLine: 'Grade 3 maths · {lesson}',
    earningLine: 'You just earned the {name} sticker!',
    bookNote: 'Coloured stickers are the ones you earned. Tap a sticker to see its name!',
    countLabel: 'Earned {earned} of {total} stickers',
    earnedState: 'earned',
    unearnedState: 'not earned yet',
    tableName: 'Times table {n}',
    skillEnLookWords: 'New words · Unit {n}',
    skillEnLookPattern: 'Pattern · Unit {n}',
    skillEnLookQuestions: 'Ask and answer · Unit {n}',
  },
});

const SKILL_NAMES: Readonly<Record<string, () => string>> = {
  ...coreNames,
  ...geometryMeasurementNames,
  ...numberNames,
  ...arithmeticNames,
  ...fractionTimeMoneyDataNames,
  ...englishNames,
  ...lookNames,
};

/** Child-facing name of a sticker ('table:3' or 'sk:<skillId>'). */
export function stickerName(id: string): string {
  if (id.startsWith('table:')) return ts('tableName', { n: id.slice(6) });
  const skillId = id.slice(3);
  const lookWords = /^en-look-u(\d+)-words$/.exec(skillId);
  if (lookWords) return ts('skillEnLookWords', { n: lookWords[1] as string });
  const lookPattern = /^en-look-u(\d+)-pattern$/.exec(skillId);
  if (lookPattern) return ts('skillEnLookPattern', { n: lookPattern[1] as string });
  const lookQuestions = /^en-look-u(\d+)-pattern-questions$/.exec(skillId);
  if (lookQuestions) return ts('skillEnLookQuestions', { n: lookQuestions[1] as string });
  return SKILL_NAMES[skillId]?.() ?? id;
}

/** The name inside a sentence, in quotes where a "?" or ":" of its own would break the sentence. */
export function stickerNameInSentence(id: string): string {
  const name = stickerName(id);
  return /[?:]/.test(name) ? `“${name}”` : name;
}
