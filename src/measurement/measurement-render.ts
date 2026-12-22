// Renders a measurement prompt; shared labels (units, numbers, letters) fall
// back to geometry. Numbers from 1000 up are grouped the textbook way
// ("1 000 g") at this one place, story, question and options alike. Two labels carry Vietnamese text as data (the weekday on a
// temperature option, the read-aloud area in words), so the English screen
// translates those values here instead of showing them as drawn.
import {
  renderGeometryPrompt,
  renderPromptWith,
  type Translator,
} from '../geometry/geometry-strings';
import { getLanguage } from '../i18n/i18n';
import { numberToEnglishWords } from '../numbers/number-words-en';
import { numberToVietnameseWords } from '../numbers/number-words-vi';
import { formatDigitRuns } from '../numbers/numbers-format';
import type { PromptRef } from '../reasoning/reasoning-types';
import { withBlankUnit } from './length-strings';
import { MEASUREMENT_KEYS, measurementStrings } from './measurement-string-table';

const DAY_EN: Readonly<Record<string, string>> = {
  'Thứ hai': 'Monday',
  'Thứ ba': 'Tuesday',
  'Thứ tư': 'Wednesday',
};

/** Vietnamese read-aloud words (0–99) back to their number, for English. */
const NUMBER_BY_VI_WORDS = new Map(
  Array.from({ length: 100 }, (_, n) => [numberToVietnameseWords(n), n] as const),
);

export const renderMeasurementPrompt = (prompt: PromptRef): string => {
  if (getLanguage() === 'en' && prompt.key === 'letter') {
    const day = DAY_EN[String(prompt.params?.l)];
    if (day) return day;
  }
  if (!(prompt.key in MEASUREMENT_KEYS)) return formatDigitRuns(renderGeometryPrompt(prompt));
  let shown = withBlankUnit(prompt);
  const w = shown.params?.w;
  if (getLanguage() === 'en' && typeof w === 'string') {
    const n = NUMBER_BY_VI_WORDS.get(w.toLowerCase());
    if (n !== undefined) {
      const words = numberToEnglishWords(n);
      shown = {
        ...shown,
        params: {
          ...shown.params,
          w: w[0] === w[0]?.toUpperCase() ? words[0]?.toUpperCase() + words.slice(1) : words,
        },
      };
    }
  }
  return formatDigitRuns(renderPromptWith(measurementStrings as Translator, shown));
};
