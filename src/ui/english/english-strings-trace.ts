// Trace-letter strings, spread into the english-island namespace
// (english-strings.ts) so that file stays under the line limit.
export const TRACE_STRINGS_VI = {
  hintStrokeShown: 'Mình vừa tô mẫu một nét. Bạn nhìn rồi tô theo nhé.',
  wrongTrace: 'Chưa tô xong. Bạn tô theo các chấm rồi thử lại nhé.',
  cueTrace: 'Tô theo chữ này.',
  traceDot: 'Nét {n}',
};

export const TRACE_STRINGS_EN: Record<keyof typeof TRACE_STRINGS_VI, string> = {
  hintStrokeShown: 'I just traced one stroke. Watch it, then trace it yourself.',
  wrongTrace: 'Not finished yet. Follow the dots and try again.',
  cueTrace: 'Trace this letter.',
  traceDot: 'Stroke {n}',
};
