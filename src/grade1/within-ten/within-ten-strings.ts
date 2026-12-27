// Block 2, adding and taking away within ten: each stage's name on its card (`stage<n>`), what VLM
// says while it is played (`guide<n>`), the questions and the hints. A question has at most 45
// characters, a word problem at most 70.
import { defineBlockWords } from '../grade1-block-words';

export const withinTenWords = defineBlockWords('grade1WithinTen', { vi: {}, en: {} });
