// What a voice says for a question. It skips or misreads signs and blanks, so they become the words
// a teacher uses: "4 + 3 = ?" is "4 cộng 3 bằng mấy?". Numbers stay digits, which it reads well,
// and a sentence without signs stays as it is.
import type { SpeechLanguage } from '../core/audio/speech-voice-picker';

/** One side of a sum or a comparison: "7", "4 + 3", "8 cm − 3 cm". */
const SIDE = /\d+(?: cm)?(?: [+−] \d+(?: cm)?)*/.source;
/** Two sides and dots for the sign between them; the question may follow a colon. */
const WHICH_SIGN = new RegExp(`^(${SIDE}) … (${SIDE})(:.*)?$`);
const ONLY_A_SUM = new RegExp(`^(${SIDE}) = [?]$`);
/** No word in front of it: this question mark stands for a number, it does not end a question. */
const BLANK = /(?<!\S)\?/g;
/** "3, 4, ?, 6" */
const BLANK_IN_A_ROW = /(?<!\S)\?(?=,)|(?<=, )\?/g;
const HYPHEN_AS_MINUS = /(?<=[\d?]|cm) ?- ?(?=[\d?])/g;
const CENTIMETRES = /(\d+ )?(?<!\p{L})cm(?!\p{L})/gu;
const TIME = /(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g;
const SIGN = / ?([+−=<>]) ?/g;

interface Teacher {
  readonly signs: Readonly<Record<string, string>>;
  readonly compare: (left: string, right: string) => string;
  readonly whichSign: string;
  /** The unit behind the number, if there is one. */
  readonly centimetres: (n: number | null) => string;
  readonly time: (hours: string, minutes: string) => string;
  /** What this language says in its own way, signs and blanks still in it. */
  readonly phrases: (text: string) => string;
  /** The blanks said as numbers. */
  readonly blanks: (text: string) => string;
}

const TEACHERS: Readonly<Record<SpeechLanguage, Teacher>> = {
  vi: {
    signs: { '+': 'cộng', '−': 'trừ', '=': 'bằng', '>': 'lớn hơn', '<': 'bé hơn' },
    compare: (left, right) => `So sánh ${left} với ${right}`,
    whichSign: ': dấu nào đúng?',
    centimetres: () => 'xăng-ti-mét',
    time: (hours, minutes) =>
      minutes === '00' ? `${hours} giờ` : `${hours} giờ ${Number(minutes)} phút`,
    phrases: (text) => text.replace(/(?<=dấu )\?/gi, 'chấm hỏi'),
    // "mấy" is a number up to ten, "bao nhiêu" any number.
    blanks: (text) => {
      const large = (text.match(/\d+/g) ?? []).some((n) => Number(n) > 10);
      return text.replace(BLANK, large ? 'bao nhiêu' : 'mấy');
    },
  },
  en: {
    signs: { '+': 'plus', '−': 'minus', '=': 'equals', '>': 'greater than', '<': 'less than' },
    compare: (left, right) => `Compare ${left} with ${right}`,
    whichSign: ': which sign is right?',
    centimetres: (n) => (n === 1 ? 'centimetre' : 'centimetres'),
    time: (hours, minutes) => (minutes === '00' ? `${hours} o'clock` : `${hours}:${minutes}`),
    phrases: (text) =>
      text
        .replace(ONLY_A_SUM, 'What is $1?')
        .replace(/(?<=\d|cm) (?=[<>] )/g, ' is ')
        .replace(/\bthe \?/gi, 'the question mark')
        .replace(/\b(of|for) \?/gi, '$1 the question mark'),
    blanks: (text) => text.replace(BLANK_IN_A_ROW, 'blank').replace(BLANK, 'what'),
  },
};

export function spokenQuestion(text: string, language: SpeechLanguage): string {
  const teacher = TEACHERS[language];
  const written = text
    .trim()
    .replace(/[ \u00A0]+/g, ' ')
    .replace(HYPHEN_AS_MINUS, ' − ')
    .replace(
      WHICH_SIGN,
      (_all, left: string, right: string, asked: string | undefined) =>
        teacher.compare(left, right) + (asked ?? teacher.whichSign),
    );
  const phrased = teacher.phrases(written);
  const filled = teacher.blanks(phrased);
  const asks = filled !== phrased && !/[.?!]$/.test(filled);
  return `${filled}${asks ? '?' : ''}`
    .replace(
      CENTIMETRES,
      (_all, n: string | undefined) => (n ?? '') + teacher.centimetres(n ? Number(n) : null),
    )
    .replace(TIME, (_all, hours: string, minutes: string) => teacher.time(hours, minutes))
    .replace(SIGN, (_all, sign: string) => ` ${teacher.signs[sign]} `)
    .replace(/ (?=[,.:?!]|$)/g, '')
    .trimStart();
}
