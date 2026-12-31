// Renders a reasoning prompt in the current language.
import { englishOrdinal } from '../i18n/english-ordinal';
import { reasoningStrings } from './reasoning-string-table';
import type { PromptRef } from './reasoning-types';

type Key = Parameters<typeof reasoningStrings>[0];

/** Renders a prompt in the current language; `i:<noun>` params become the translated noun. */
export function renderPrompt(prompt: PromptRef): string {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    params[name] =
      typeof value === 'string' && value.startsWith('i:')
        ? reasoningStrings(`item_${value.slice(2)}` as Key)
        : value;
  // English says a place in a row as an ordinal: "the 5th number".
  if (typeof params.pos === 'number') params.posth = englishOrdinal(params.pos);
  // The contrast second question starts again from the same number.
  const againKey =
    prompt.params?.again === 1
      ? {
          askThemN: 'askThemAgainN',
          askGapN: 'askGapAgainN',
          askBotN: 'askBotAgainN',
          askGiamN: 'askGiamAgainN',
        }[prompt.key]
      : undefined;
  const shown = reasoningStrings((againKey ?? prompt.key) as Key, params);
  // pickExpr with a goal: state the final question first ("Hỏi …? Bài này
  // giải bằng phép tính nào?"), so the calculation has a stated destination.
  const goalKey = prompt.params?.goalKey;
  if (prompt.key !== 'pickExpr' || typeof goalKey !== 'string') return shown;
  const goalParams: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    if (name.startsWith('g_')) goalParams[name.slice(2)] = value;
  const goal = renderPrompt({ key: goalKey, params: goalParams });
  return `${goal} ${shown}`;
}
