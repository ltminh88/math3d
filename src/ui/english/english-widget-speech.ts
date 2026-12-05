// How a widget speaks (PR #172 review). A speaker tap may show a notice (no voice, muted).
// Speech the widget starts on its own — the letter-pick auto-play on mount, a trace letter
// finished by a drag, a finished answer read aloud — goes through the no-notice path: it runs
// outside a tap, where an iPad refuses audio, so a "no voice" note there would be false. An
// answer or the end of the item drops the notice of a tap still waiting for its late check.
import type { EnglishWidget, EnglishWidgetHooks } from './english-widget-layout';

export interface WidgetSpeech {
  readonly onSpeak: (text: string) => unknown;
  readonly readAloud: (text: string) => unknown;
  /** Drops the notice of a tap still waiting (the child answered, or the item ended). */
  readonly cancelNotes?: () => void;
}

/** The speech options a widget gets; `promptText` is null when the kind has no "🔊 Nghe". */
export function widgetSpeechOptions(speech: WidgetSpeech, promptText: string | null) {
  const { onSpeak, readAloud } = speech;
  return {
    ...(promptText === null
      ? {}
      : { speak: { onSpeak: () => onSpeak(promptText), autoSpeak: () => readAloud(promptText) } }),
    speakLine: (text: string) => onSpeak(text),
    readAloud: (text: string) => readAloud(text),
  };
}

/** Hooks that drop a waiting notice before the run hears an answer. */
export function hooksThatDropNotes(
  hooks: EnglishWidgetHooks,
  speech: WidgetSpeech,
): EnglishWidgetHooks {
  return {
    ...hooks,
    onAttempt: (attempt) => {
      speech.cancelNotes?.();
      return hooks.onAttempt(attempt);
    },
    onSolved: () => {
      speech.cancelNotes?.();
      hooks.onSolved();
    },
  };
}

/** The widget, whose destroy also drops a waiting notice. */
export function widgetThatDropsNotes(widget: EnglishWidget, speech: WidgetSpeech): EnglishWidget {
  const destroy = widget.destroy.bind(widget);
  widget.destroy = () => {
    speech.cancelNotes?.();
    destroy();
  };
  return widget;
}
