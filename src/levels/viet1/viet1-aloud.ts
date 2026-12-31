// What the speaker reads of a Vietnamese question: the command alone, never
// the word the child must read and never the word buttons. A listening
// question reads its word after the command. Initial sounds and tone names
// are sent to the voice as they are taught.
import { getLanguage } from '../../i18n/i18n';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { renderVietPrompt } from '../../viet1/viet-strings';

interface VietAloudItem extends ReasoningItem {
  readonly kind?: string;
  readonly word?: string;
  readonly spoken?: string;
}

/** How an initial sound is sent to the voice: b is "bờ", never "bê". */
export const INITIAL_ALOUD: Readonly<Record<string, string>> = {
  b: 'bờ',
  c: 'cờ',
  d: 'dờ',
  đ: 'đờ',
  g: 'gờ',
  h: 'hờ',
  k: 'cờ',
  l: 'lờ',
  m: 'mờ',
  n: 'nờ',
  p: 'pờ',
  r: 'rờ',
  s: 'sờ',
  t: 'tờ',
  v: 'vờ',
  x: 'xờ',
  ch: 'chờ',
  gh: 'gờ',
  gi: 'dờ',
  kh: 'khờ',
  ng: 'ngờ',
  ngh: 'ngờ',
  nh: 'nhờ',
  ph: 'phờ',
  qu: 'quờ',
  th: 'thờ',
  tr: 'trờ',
};

const TONE_ALOUD: Readonly<Record<string, string>> = {
  ngang: 'ngang',
  huyền: 'huyền',
  sắc: 'sắc',
  hỏi: 'hỏi',
  ngã: 'ngã',
  nặng: 'nặng',
};

const ENGLISH_FIND: Readonly<Record<string, string>> = {
  findInitial: 'Which syllable begins with this sound?',
  findRhyme: 'Which syllable has this rhyme?',
  findTone: 'Which syllable has this tone?',
  findInSentence: 'Which syllable has this rhyme?',
};

/** The command with the word to read taken out of it: the story is built
 * again with the word left blank, never cut out of the built sentence. */
function commandAloud(item: VietAloudItem): string {
  if (getLanguage() === 'en' && ENGLISH_FIND[item.story.key])
    return ENGLISH_FIND[item.story.key] as string;
  const params: Record<string, string | number> = {
    ...(item.story.params ?? {}),
    word: '',
    words: '',
    blank: '',
    sentence: '',
    passage: '',
    question: '',
  };
  if (typeof params.initial === 'string')
    params.initial = INITIAL_ALOUD[params.initial] ?? params.initial;
  if (typeof params.tone === 'string') params.tone = TONE_ALOUD[params.tone] ?? params.tone;
  const text = renderVietPrompt({ key: item.story.key, params });
  return text
    .replace(/\s*:\s*$/, '.')
    .replace(/\s+([.?!])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** What a step asks beside the command, as on the questions about a passage: empty on every
 * card that asks nothing more. A question written in Vietnamese stays unread by an English
 * voice; the passage, and the sentence to judge, are always the child's own to read. */
export function vietStepAloud(item: ReasoningItem, stepIndex: number): string {
  const prompt = item.steps[stepIndex]?.prompt;
  if (!prompt?.key) return '';
  if (getLanguage() === 'en' && prompt.key === 'word') return '';
  return renderVietPrompt(prompt).replace(/\s+/g, ' ').trim();
}

/** The command, then what the open step asks, then the word of a listening question. */
export function vietQuestionAloud(item: ReasoningItem, stepIndex = 0): string {
  const viet = item as VietAloudItem;
  const spoken = getLanguage() === 'vi' && viet.spoken ? `${viet.spoken}.` : '';
  return [commandAloud(viet), vietStepAloud(item, stepIndex), spoken].filter(Boolean).join(' ');
}
