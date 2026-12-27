// The voice of the questions: only voices that live on the device, only while sound and reading
// aloud are on, never two texts at once, and in a test build never the computer's own voice.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VoiceLike } from '../../core/audio/speech-voice-picker';
import { setLanguage } from '../../i18n/i18n';
import { appSettings } from '../../store/app-settings';
import { createQuestionVoice } from './question-voice';
import { ENGLISH, FakeSpeech, VIETNAMESE } from './question-voice-fakes';

/** A tab as far as the voice looks at it: it can be hidden. */
let page: { hidden: boolean; addEventListener(type: string, listener: () => void): void };
let hide: (hidden?: boolean) => void;

/** The computer's own speech; a test build that so much as looks at it fails. */
const forbidden = new Proxy(
  {},
  {
    get: (_target, name) => {
      throw new Error(`the computer's own speech was asked for "${String(name)}"`);
    },
  },
);

class BrowserUtterance {
  lang = '';
  voice: unknown = null;
  volume = 1;
  rate = 1;
  constructor(readonly text: string) {}
}

const inTestBuild = (speech?: FakeSpeech) => {
  vi.stubGlobal('__testSpeech', speech);
  return createQuestionVoice('test');
};

const inTheGame = (speech: FakeSpeech) => {
  vi.stubGlobal('speechSynthesis', speech);
  vi.stubGlobal('SpeechSynthesisUtterance', BrowserUtterance);
  return createQuestionVoice('production');
};

beforeEach(() => {
  const listeners: (() => void)[] = [];
  page = {
    hidden: false,
    addEventListener: (type, listener) => {
      if (type === 'visibilitychange') listeners.push(listener);
    },
  };
  hide = (hidden = true) => {
    page.hidden = hidden;
    for (const listener of listeners) listener();
  };
  vi.stubGlobal('document', page);
});

afterEach(() => {
  vi.unstubAllGlobals();
  setLanguage('vi');
  appSettings.update({ sound: true, readAloud: true });
});

describe('a test build', () => {
  beforeEach(() => {
    vi.stubGlobal('speechSynthesis', forbidden);
    vi.stubGlobal('SpeechSynthesisUtterance', function forbiddenUtterance() {
      throw new Error("the computer's own speech was asked for words");
    });
  });

  it('has no voice, and never looks at the computer’s own', () => {
    const voice = inTestBuild();
    expect(voice.hasVoice()).toBe(false);
    expect(voice.mayRead()).toBe(false);
    expect(voice.say('Có mấy quả táo?')).toBe(false);
    expect(voice.sayOnPress('Chào bạn!')).toBe(false);
    voice.unlock();
    voice.stop();
    hide();
  });

  it('speaks through the stand-in a spec has put in place', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    expect(voice.mayRead()).toBe(true);
    voice.unlock();
    expect(voice.say('Có mấy quả táo?')).toBe(true);
    expect(speech.last).toMatchObject({ text: 'Có mấy quả táo?', lang: 'vi-VN', volume: 1 });
  });
});

describe('the game itself', () => {
  it('speaks with a voice of the device', () => {
    const speech = new FakeSpeech();
    const voice = inTheGame(speech);
    expect(voice.say('Có mấy quả táo?')).toBe(true);
    expect(speech.last).toBeInstanceOf(BrowserUtterance);
    expect(speech.last.voice).toBe(VIETNAMESE);
  });

  it.each([
    ['a voice that lives on a server', { ...VIETNAMESE, localService: false }],
    ['a voice that does not say where it lives', { lang: 'vi-VN', name: 'Vietnamese' }],
  ])('sends nothing to %s', (_name, remote: VoiceLike) => {
    const speech = new FakeSpeech([remote, ENGLISH]);
    const voice = inTheGame(speech);
    expect(voice.hasVoice()).toBe(false);
    expect(voice.say('Có mấy quả táo?')).toBe(false);
    expect(voice.sayOnPress('Chào bạn!')).toBe(false);
    expect(speech.words).toEqual([]);
  });

  it('takes the voice of the device when a server offers one too', () => {
    const speech = new FakeSpeech([{ ...VIETNAMESE, localService: false }, VIETNAMESE]);
    inTheGame(speech).say('Có mấy quả táo?');
    expect(speech.last.voice).toBe(VIETNAMESE);
  });

  it('does not use the stand-in of a test build', () => {
    vi.stubGlobal('__testSpeech', forbidden);
    const speech = new FakeSpeech();
    expect(inTheGame(speech).say('Có mấy quả táo?')).toBe(true);
  });

  it('is silent in a browser that cannot speak, and in one that cannot tell of new voices', () => {
    vi.stubGlobal('speechSynthesis', undefined);
    expect(createQuestionVoice('production').hasVoice()).toBe(false);
    const old = new FakeSpeech();
    Object.assign(old, { addEventListener: undefined, removeEventListener: undefined });
    expect(inTheGame(old).say('Có mấy quả táo?')).toBe(true);
  });
});

describe('what is said', () => {
  it('has words for its signs and blanks, in the language of the game', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.say('4 + 3 = ?');
    setLanguage('en');
    voice.say('4 + 3 = ?');
    expect(speech.said).toEqual(['4 cộng 3 bằng mấy?', 'What is 4 plus 3?']);
    expect(speech.last.voice).toBe(ENGLISH);
  });

  it('is nothing while the sound is off, or reading aloud is', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    for (const off of [{ sound: false }, { readAloud: false }]) {
      appSettings.update({ sound: true, readAloud: true, ...off });
      expect(voice.hasVoice()).toBe(true);
      expect(voice.mayRead()).toBe(false);
      expect(voice.say('Có mấy quả táo?')).toBe(false);
      voice.unlock();
    }
    expect([...speech.words, ...speech.wakes]).toEqual([]);
  });

  it('is said while reading aloud is off when somebody presses for it, but not without sound', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    appSettings.update({ readAloud: false });
    expect(voice.sayOnPress('Chào bạn!')).toBe(true);
    expect(voice.say('Có mấy quả táo?')).toBe(false);
    appSettings.update({ sound: false });
    expect(voice.sayOnPress('Chào bạn!')).toBe(false);
    expect(speech.said).toEqual(['Chào bạn!']);
  });

  it('can be asked for with reading aloud off, not without sound or without a voice', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    appSettings.update({ readAloud: false });
    expect(voice.canSay()).toBe(true);
    appSettings.update({ readAloud: true, sound: false });
    expect(voice.canSay()).toBe(false);
    appSettings.update({ sound: true });
    speech.list([]);
    expect(voice.canSay()).toBe(false);
  });
});

describe('two texts', () => {
  it('are never said at once: the older one is cut', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.say('Có mấy quả táo?');
    expect(speech.cancels).toBe(0);
    voice.say('Chạm vào từng quả táo để đếm nhé.');
    expect(speech.cancels).toBe(1);
    voice.stop();
    expect(speech.cancels).toBe(2);
  });

  it('give way to silence as well: no words are the end of the older ones', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.say('Có mấy quả táo?');
    expect(voice.say(' ')).toBe(false);
    expect(speech.said).toEqual(['Có mấy quả táo?']);
    expect(speech.cancels).toBe(1);
  });

  it('are not cut without need: some engines drop words that follow a cut', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.stop();
    voice.unlock();
    voice.stop();
    voice.say('Có mấy quả táo?');
    expect(speech.cancels).toBe(0);
  });
});

describe('words that have ended', () => {
  it('are no reason to cut before the next ones', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    for (const how of ['onend', 'onerror'] as const) {
      voice.say('Có mấy quả táo?');
      speech.last.onstart?.();
      speech.last[how]?.();
    }
    voice.say('Có mấy con cá?');
    expect(speech.cancels).toBe(0);
    voice.stop();
    expect(speech.cancels).toBe(1);
  });

  it('leave the newer ones to be cut when they end late', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.say('Có mấy quả táo?');
    const older = speech.last;
    voice.say('Có mấy con cá?');
    older.onend?.();
    voice.stop();
    expect(speech.cancels).toBe(2);
  });
});

describe('the start of speech on an iPad', () => {
  it('is woken without a sound', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.unlock();
    expect(speech.words).toEqual([]);
    expect(speech.wakes).toHaveLength(1);
    expect(speech.wakes[0]?.volume).toBe(0);
  });

  it('is woken before the voices are known, and only until the engine has started once', () => {
    const speech = new FakeSpeech([]);
    const voice = inTestBuild(speech);
    voice.unlock();
    voice.unlock();
    expect(speech.wakes).toHaveLength(2);
    speech.wakes[1]?.onstart?.();
    voice.unlock();
    expect(speech.wakes).toHaveLength(2);
  });

  it('is not woken any more once a question has been read', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    voice.say('Có mấy quả táo?');
    speech.last.onstart?.();
    voice.unlock();
    expect(speech.wakes).toEqual([]);
  });

  it('is still woken by a later tap when the words of a question were held back', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    const heard: boolean[] = [];
    voice.say('Có mấy quả táo?', (speaking) => heard.push(speaking));
    voice.unlock();
    expect(speech.wakes).toHaveLength(1);
    speech.wakes[0]?.onstart?.();
    speech.wakes[0]?.onend?.();
    expect(heard).toEqual([]);
  });
});

describe('whoever asked for the words', () => {
  it('hears when they start and when they are over', () => {
    const speech = new FakeSpeech();
    const heard: boolean[] = [];
    inTestBuild(speech).say('Có mấy quả táo?', (speaking) => heard.push(speaking));
    expect(heard).toEqual([]);
    speech.last.onstart?.();
    expect(heard).toEqual([true]);
    speech.last.onend?.();
    speech.last.onerror?.();
    expect(heard).toEqual([true, false]);
  });

  it('hears nothing of older words once newer ones are said', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    const heard: string[] = [];
    voice.say('Có mấy quả táo?', (speaking) => heard.push(`question ${speaking}`));
    const question = speech.last;
    question.onstart?.();
    voice.say('Đếm nhé.', (speaking) => heard.push(`hint ${speaking}`));
    speech.last.onstart?.();
    question.onend?.();
    expect(heard).toEqual(['question true', 'question false', 'hint true']);
  });

  it('hears that they are over when the voice is stopped', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    const heard: boolean[] = [];
    voice.say('Có mấy quả táo?', (speaking) => heard.push(speaking));
    speech.last.onstart?.();
    voice.stop();
    expect(heard).toEqual([true, false]);
  });
});

describe('the voice stops', () => {
  it('when the page is hidden', () => {
    const speech = new FakeSpeech();
    inTestBuild(speech).say('Có mấy quả táo?');
    hide();
    expect(speech.cancels).toBe(1);
  });

  it('and says nothing to a hidden page, which hears of it when it is back', () => {
    const speech = new FakeSpeech();
    const voice = inTestBuild(speech);
    const seen: boolean[] = [];
    voice.onChange(() => seen.push(voice.say('Có mấy quả táo?')));
    hide();
    expect(voice.say('Có mấy quả táo?')).toBe(false);
    expect(voice.sayOnPress('Chào bạn!')).toBe(false);
    expect(speech.said).toEqual([]);
    hide(false);
    expect(seen).toEqual([true]);
  });

  it.each([{ sound: false }, { readAloud: false }])('when %o is chosen', (off) => {
    const speech = new FakeSpeech();
    inTestBuild(speech).say('Có mấy quả táo?');
    appSettings.update(off);
    expect(speech.cancels).toBe(1);
  });

  it('but not when some other setting changes', () => {
    const speech = new FakeSpeech();
    inTestBuild(speech).say('Có mấy quả táo?');
    appSettings.update({ music: !appSettings.get().music });
    expect(speech.cancels).toBe(0);
  });

  it('nor then, when somebody has pressed for the words while reading aloud is off', () => {
    const speech = new FakeSpeech();
    appSettings.update({ readAloud: false });
    inTestBuild(speech).sayOnPress('Có mấy quả táo?');
    appSettings.update({ music: !appSettings.get().music });
    expect(speech.cancels).toBe(0);
    appSettings.update({ sound: false });
    expect(speech.cancels).toBe(1);
  });
});

describe('whether a question can be read', () => {
  it('is told anew when the voices arrive and when a switch is turned', () => {
    const speech = new FakeSpeech([]);
    const voice = inTestBuild(speech);
    const seen: boolean[] = [];
    const forget = voice.onChange(() => seen.push(voice.mayRead()));
    expect(voice.mayRead()).toBe(false);
    speech.list([VIETNAMESE]);
    appSettings.update({ sound: false });
    appSettings.update({ sound: true });
    expect(seen).toEqual([true, false, true]);
    forget();
    appSettings.update({ sound: false });
    expect(seen).toHaveLength(3);
  });

  it('is seen even when the voices arrive without a word', () => {
    const speech = new FakeSpeech([]);
    const voice = inTestBuild(speech);
    expect(voice.hasVoice()).toBe(false);
    speech.list([VIETNAMESE], true);
    expect(voice.hasVoice()).toBe(true);
    expect(voice.say('Có mấy quả táo?')).toBe(true);
  });
});

describe('the whole game', () => {
  it('has one voice, made when it is first needed', async () => {
    vi.resetModules();
    const speech = new FakeSpeech();
    const look = vi.spyOn(speech, 'getVoices');
    vi.stubGlobal('__testSpeech', speech);
    const { questionVoice, unlockQuestionVoice } = await import('./question-voice');
    expect(look).not.toHaveBeenCalled();
    unlockQuestionVoice();
    expect(speech.wakes).toHaveLength(1);
    expect(questionVoice()).toBe(questionVoice());
  });
});
