// Two things in the settings of the grade-1 child: a switch for reading aloud, and a button that
// lets a parent hear the voice of the device, or says in one line what is missing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LearnerKind } from '../store/save-schema';
import { ENGLISH, FakeSpeech, VIETNAMESE } from './kit/question-voice-fakes';
import { openSmallPage, SmallElement } from './kit/small-dom-for-tests';

let learner: LearnerKind = 'grade1';
vi.mock('./active-learner', () => ({ activeLearner: () => learner }));

let speech: FakeSpeech;
let content: SmallElement;

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  learner = 'grade1';
  speech = new FakeSpeech();
  vi.stubGlobal('__testSpeech', speech);
  vi.stubGlobal('__MATH1_READY__', true);
  const { body } = openSmallPage();
  content = new SmallElement('div');
  body.append(content);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function open(settings: { sound?: boolean; readAloud?: boolean; lang?: 'vi' | 'en' } = {}) {
  const { lang = 'vi', ...switches } = settings;
  const { appSettings } = await import('../store/app-settings');
  appSettings.update({ sound: true, readAloud: true, ...switches });
  (await import('../i18n/i18n')).setLanguage(lang);
  const section = await import('./settings-question-voice');
  content.innerHTML = section.questionVoiceSettingsHtml();
  section.wireQuestionVoiceSettings();
  return appSettings;
}

const find = (selector: string) => content.querySelector(selector) as SmallElement;
const note = () => find('[role="status"]').textContent;
const press = () => find('#try-voice').click();

describe('the settings', () => {
  it('show the two to a grade-1 child who has maths to play', async () => {
    await open();
    expect(content.querySelectorAll('button').map((b) => b.id)).toEqual([
      'try-voice',
      'toggle-read-aloud',
    ]);
    expect(find('span').textContent).toBe('Đọc câu hỏi thành tiếng');
    expect(find('#toggle-read-aloud').getAttribute('aria-label')).toBe('Đọc câu hỏi thành tiếng');
    expect(find('#try-voice').textContent?.trim()).toBe('Nghe thử giọng đọc');
    expect(note()).toBe('');
  });

  it('show them in English too', async () => {
    await open({ lang: 'en' });
    expect(find('span').textContent).toBe('Read questions aloud');
    expect(find('#try-voice').textContent?.trim()).toBe('Try the voice');
  });

  it('show nothing new before a stage of maths is ready', async () => {
    vi.stubGlobal('__MATH1_READY__', undefined);
    await open();
    expect(content.childNodes).toEqual([]);
  });

  it('show nothing new to the grade-3 child, and do not look for a voice', async () => {
    learner = 'grade3';
    const voices = vi.spyOn(speech, 'getVoices');
    await open();
    expect(content.childNodes).toEqual([]);
    expect(voices).not.toHaveBeenCalled();
  });
});

describe('the switch', () => {
  it.each([true, false])('shows and turns the setting (from %s)', async (readAloud) => {
    const settings = await open({ readAloud });
    const button = find('#toggle-read-aloud');
    expect(button.getAttribute('aria-checked')).toBe(String(readAloud));
    button.click();
    expect(settings.get().readAloud).toBe(!readAloud);
    expect(button.getAttribute('aria-checked')).toBe(String(!readAloud));
  });
});

describe('the voice to try', () => {
  it.each([
    ['vi', 'Chào bạn, mình sẽ đọc câu hỏi cho bạn nghe nhé.', VIETNAMESE],
    ['en', 'Hello, I will read the questions to you.', ENGLISH],
  ] as const)(
    'says one sentence, even while reading aloud is off (%s)',
    async (lang, text, own) => {
      await open({ lang, readAloud: false });
      press();
      expect(speech.said).toEqual([text]);
      expect(speech.last.voice).toBe(own);
      speech.last.onstart?.();
      vi.advanceTimersByTime(60_000);
      expect(note()).toBe('');
    },
  );

  it('has come by the time a parent presses: the settings ask for the voices when they open', async () => {
    speech.list([], true);
    await open();
    speech.list([VIETNAMESE]);
    press();
    expect(speech.said).toHaveLength(1);
    expect(note()).toBe('');
  });

  it('is missing: one sentence says so and where an iPad keeps it', async () => {
    speech.list([ENGLISH], true);
    await open();
    press();
    expect(speech.said).toEqual([]);
    expect(note()).toBe(
      'Máy này chưa có giọng đọc tiếng Việt. Trên iPad, bạn vào Cài đặt › Trợ năng › Đọc & Nói (máy cũ: Nội dung được đọc) › Giọng nói để tải về, rồi mở lại trò chơi nhé.',
    );
  });

  it('is missing for the English game', async () => {
    speech.list([VIETNAMESE], true);
    await open({ lang: 'en' });
    press();
    expect(note()).toMatch(
      /^This device has no English voice yet\. .*Accessibility › Read & Speak/,
    );
  });

  it('cannot be heard while the sound is off: the line says which switch', async () => {
    await open({ sound: false });
    press();
    expect(speech.said).toEqual([]);
    expect(note()).toBe('Âm thanh đang tắt. Bạn bật “Hiệu ứng âm thanh” rồi thử lại nhé.');
  });

  it('is there but does not begin: the line says so, until it does', async () => {
    await open();
    press();
    vi.advanceTimersByTime(3000);
    expect(note()).toBe('');
    vi.advanceTimersByTime(1000);
    expect(note()).toBe(
      'Giọng đọc chưa lên tiếng. Bạn đóng hẳn trò chơi, mở lại rồi thử lần nữa nhé.',
    );
    speech.last.onstart?.();
    expect(note()).toBe('');
  });

  it('is not called silent when an older iPad only tells of an end after a second press', async () => {
    await open();
    press();
    speech.last.onstart?.();
    press();
    speech.last.onend?.();
    vi.advanceTimersByTime(60_000);
    expect(speech.said).toHaveLength(2);
    expect(note()).toBe('');
  });
});

describe('the settings dialog', () => {
  async function buttonsOf(who: LearnerKind): Promise<string[]> {
    learner = who;
    content.innerHTML = '<div id="dialog"><div id="dialog-content"></div></div>';
    Object.assign(find('#dialog'), { open: true });
    const { gameState } = await import('./game-state');
    gameState.world = { paused: false, clearInput: () => {} } as never;
    const { openSettings } = await import('./settings-dialog');
    openSettings();
    return content.querySelectorAll('button').map((button) => button.id);
  }

  it('has them right below the two older switches', async () => {
    const ids = await buttonsOf('grade1');
    expect(ids.slice(0, 5)).toEqual([
      'toggle-sound',
      'toggle-music',
      'try-voice',
      'toggle-read-aloud',
      'save-now',
    ]);
    press();
    expect(speech.said).toHaveLength(1);
  });

  it('is the same as ever for the grade-3 child', async () => {
    expect(await buttonsOf('grade3')).toEqual([
      'toggle-sound',
      'toggle-music',
      'save-now',
      'export-save-code',
      'switch-player',
      'return-menu',
      'reset-progress',
    ]);
    const ready = content.outerHTML;
    vi.stubGlobal('__MATH1_READY__', undefined);
    await buttonsOf('grade3');
    expect(content.outerHTML).toBe(ready);
  });
});
