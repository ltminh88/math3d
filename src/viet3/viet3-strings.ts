// The words of grade-3 Vietnamese questions, in both languages of the page.
import { defineBlockWords } from '../grade1/grade1-block-words';
import type { PromptRef } from '../reasoning/reasoning-types';
import { oppositeWords } from './opposite-words';
import { readingWords } from './reading-words';
import { sentenceWords } from './sentence-words';
import { spellingWords } from './spelling-words';
import { wordKindWords } from './word-kind-words';

export const viet3Words = defineBlockWords('viet3-questions', {
  vi: {
    onceMore: 'Đọc lại đề bài thật kĩ nhé!',
    ...readingWords.vi,
    ...wordKindWords.vi,
    ...sentenceWords.vi,
    ...spellingWords.vi,
    ...oppositeWords.vi,
  },
  en: {
    onceMore: 'Read the question again, slowly!',
    ...readingWords.en,
    ...wordKindWords.en,
    ...sentenceWords.en,
    ...spellingWords.en,
    ...oppositeWords.en,
  },
});

export const renderViet3Prompt = ({ key, params }: PromptRef): string =>
  key ? viet3Words.text(key, params) : '';
