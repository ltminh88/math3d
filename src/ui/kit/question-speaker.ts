// The loudspeaker of a question for a child who cannot read yet: it reads the question when it
// comes up and again on every press, and whatever else the host gives it to say. With reading aloud
// switched off it only speaks when it is pressed.
import './question-speaker.css';
import { defineStrings } from '../../i18n/i18n';
import { questionVoice } from './question-voice';

const tq = defineStrings('questionSpeaker', {
  vi: { hear: 'Nghe câu hỏi' },
  en: { hear: 'Hear the question' },
});

export interface QuestionSpeakerOptions {
  /** What is read; a function when a later step of the question asks something else. */
  readonly question: string | (() => string);
  /** Ends with the question's screen: the voice stops and nothing is read any more. */
  readonly signal: AbortSignal;
}

export interface QuestionSpeaker {
  /** Reads another text in place of what is being read: a hint, the next step. */
  say(text: string): void;
  stop(): void;
}

const NOBODY = (): void => {};
/** Takes the speaker on the screen away; the next question does so before it speaks itself. */
let retireLast = NOBODY;

/**
 * The button and the words beside it stand together where the words alone stood: at the edge, or in
 * the middle of a card that centres them. The button has no letters, so the text of the question
 * stays what it was.
 */
function putButtonBefore(story: HTMLElement, onPress: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'kit-question-speaker';
  button.setAttribute('aria-label', tq('hear'));
  button.addEventListener('click', onPress);
  const words = document.createElement('span');
  words.append(...story.childNodes);
  const line = document.createElement('span');
  line.className = 'kit-question-line';
  line.append(button, words);
  story.append(line);
  return button;
}

/** Without a voice the card stays as it is; the button comes with the first one, even later on. */
export function mountQuestionSpeaker(
  card: HTMLElement,
  { question, signal }: QuestionSpeakerOptions,
): QuestionSpeaker {
  retireLast();
  const voice = questionVoice();
  const story = card.querySelector<HTMLElement>('.kit-step-card__story');
  let button: HTMLButtonElement | null = null;
  let unread = true;
  let retired = false;

  const lightUp = (speaking: boolean): void => {
    button?.classList.toggle('kit-question-speaker--speaking', speaking);
  };
  const ask = (say: typeof voice.say): void => {
    const asked = typeof question === 'string' ? question : question();
    if (!retired && say(asked, lightUp)) unread = false;
  };
  const refresh = (): void => {
    const canSay = voice.canSay();
    if (canSay && story) button ??= putButtonBefore(story, () => ask(voice.sayOnPress));
    if (button) button.hidden = !canSay;
    if (unread) ask(voice.say);
  };

  const forget = voice.onChange(refresh);
  const retire = (): void => {
    if (retired) return;
    retired = true;
    retireLast = NOBODY; // It would keep the card, and all around it, in memory.
    signal.removeEventListener('abort', retire);
    forget();
    voice.stop();
  };
  retireLast = retire;
  signal.addEventListener('abort', retire);
  // On an iPad only a tap opens the way for words that come later.
  if (!voice.mayRead()) voice.unlock();
  refresh();

  return {
    say: (text) => {
      unread = false;
      // With reading aloud off it would only cut the words somebody has pressed for.
      if (!retired && voice.mayRead()) voice.say(text, lightUp);
    },
    stop: () => {
      unread = false;
      if (!retired) voice.stop();
    },
  };
}
