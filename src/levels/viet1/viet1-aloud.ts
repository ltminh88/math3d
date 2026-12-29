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

/** The command with the word to read taken out of it. */
function commandAloud(item: VietAloudItem): string {
  const params = { ...(item.story.params ?? {}) };
  if (typeof params.initial === 'string')
    params.initial = INITIAL_ALOUD[params.initial] ?? params.initial;
  if (typeof params.tone === 'string') params.tone = TONE_ALOUD[params.tone] ?? params.tone;
  let text = renderVietPrompt({ key: item.story.key, params });
  // "Đọc tiếng này, chọn tranh đúng: lá" — the word after the colon is the
  // child's to read, so the speaker stops before it.
  const colon = text.lastIndexOf(':');
  if (colon >= 0 && item.word && text.slice(colon + 1).trim() === item.word)
    text = `${text.slice(0, colon)}.`;
  else if (item.word && text.includes(item.word)) text = text.replace(item.word, '').trim();
  return text.replace(/\s+/g, ' ').trim();
}

export function vietQuestionAloud(item: ReasoningItem): string {
  const viet = item as VietAloudItem;
  const command = commandAloud(viet);
  if (getLanguage() === 'en') return command;
  return viet.spoken ? `${command} ${viet.spoken}.` : command;
}

/** The next step asks nothing the command has not: the speaker stays quiet. */
export const vietStepAloud = (): string => '';
