// The loudspeaker of a question: where its button stands, what it reads and when it is silent.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { appSettings } from '../../store/app-settings';
import type { mountQuestionSpeaker, QuestionSpeakerOptions } from './question-speaker';
import { ENGLISH, FakeSpeech, VIETNAMESE } from './question-voice-fakes';
import { openSmallPage, SmallElement } from './small-dom-for-tests';

const QUESTION = 'Có mấy quả táo?';

let speech: FakeSpeech;
let page: ReturnType<typeof openSmallPage>;
let mount: typeof mountQuestionSpeaker;
let leave: AbortController;

/** The game's voice is made once for the whole page, so every test opens a page of its own. */
beforeEach(async () => {
  vi.resetModules();
  speech = new FakeSpeech();
  vi.stubGlobal('__testSpeech', speech);
  page = openSmallPage();
  leave = new AbortController();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** A card as the step kit makes it: the question, a sum kept whole in it, and the steps. */
function cardAsking(html = 'Có mấy <span class="kit-expr">quả táo?</span>'): SmallElement {
  const card = new SmallElement('section');
  card.innerHTML = `<p class="kit-step-card__story">${html}</p><ol class="kit-step-card__steps"></ol>`;
  page.body.append(card);
  return card;
}

const storyOf = (card: SmallElement) => card.querySelector('.kit-step-card__story') as SmallElement;
const buttonOf = (card: SmallElement) => card.querySelector('button');

/** Modules are fresh in each test, and so are the settings and the language they read. */
async function open(settings: Partial<ReturnType<typeof appSettings.get>> = {}) {
  const [speaker, app, i18n] = await Promise.all([
    import('./question-speaker'),
    import('../../store/app-settings'),
    import('../../i18n/i18n'),
  ]);
  mount = speaker.mountQuestionSpeaker;
  app.appSettings.update({ sound: true, readAloud: true, ...settings });
  i18n.setLanguage('vi');
  return { settings: app.appSettings, setLanguage: i18n.setLanguage };
}

const speakerOn = (card: SmallElement, options: Partial<QuestionSpeakerOptions> = {}) =>
  mount(card as unknown as HTMLElement, { question: QUESTION, signal: leave.signal, ...options });

describe('the button', () => {
  it('stands inside the question, in one line with its words, and adds no letter to them', async () => {
    await open();
    const card = cardAsking();
    speakerOn(card);
    const story = storyOf(card);
    expect(card.children.map((c) => c.tagName)).toEqual(['p', 'ol']);
    expect(story.className).toBe('kit-step-card__story');
    expect(story.children.map((c) => c.className)).toEqual(['kit-question-line']);
    expect(story.children[0]?.children.map((c) => c.tagName)).toEqual(['button', 'span']);
    expect(story.textContent).toBe(QUESTION);
    expect(story.querySelector('.kit-expr')?.textContent).toBe('quả táo?');
    expect(buttonOf(card)?.textContent).toBe('');
    expect(buttonOf(card)?.type).toBe('button');
  });

  it('says what it does in the language of the game', async () => {
    const game = await open();
    const card = cardAsking();
    speakerOn(card);
    expect(buttonOf(card)?.getAttribute('aria-label')).toBe('Nghe câu hỏi');
    game.setLanguage('en');
    const english = cardAsking();
    speakerOn(english);
    expect(buttonOf(english)?.getAttribute('aria-label')).toBe('Hear the question');
  });

  it('is not there without a voice, and the card stays as it was', async () => {
    speech.list([ENGLISH], true);
    await open();
    const card = cardAsking();
    const before = card.outerHTML;
    const speaker = speakerOn(card);
    speaker.say('Đếm nhé.');
    speaker.stop();
    expect(card.outerHTML).toBe(before);
    expect(speech.said).toEqual([]);
  });

  it('comes when the voices do', async () => {
    speech.list([], true);
    await open();
    const card = cardAsking();
    speakerOn(card);
    expect(buttonOf(card)).toBeNull();
    speech.list([VIETNAMESE]);
    expect(buttonOf(card)?.hidden).toBe(false);
    speech.list([ENGLISH, VIETNAMESE]);
    expect(card.querySelectorAll('button')).toHaveLength(1);
  });

  it('is away while the sound is off', async () => {
    const { settings } = await open({ sound: false });
    const card = cardAsking();
    speakerOn(card);
    expect(buttonOf(card)).toBeNull();
    settings.update({ sound: true });
    expect(buttonOf(card)?.hidden).toBe(false);
    settings.update({ sound: false });
    expect(buttonOf(card)?.hidden).toBe(true);
  });

  it('stays while reading aloud is off: a child who cannot read asks for the words', async () => {
    const { settings } = await open({ readAloud: false });
    const card = cardAsking();
    const speaker = speakerOn(card);
    speaker.say('Đếm nhé.');
    expect(speech.said).toEqual([]);
    expect(buttonOf(card)?.hidden).toBe(false);
    buttonOf(card)?.click();
    expect(speech.said).toEqual([QUESTION]);
    settings.update({ readAloud: true });
    expect(speech.said).toEqual([QUESTION]);
  });

  it('shows that it is speaking, and only then', async () => {
    await open();
    const card = cardAsking();
    const speaker = speakerOn(card);
    const quiet = buttonOf(card)?.className;
    speech.last.onstart?.();
    expect(buttonOf(card)?.className).toBe(`${quiet} kit-question-speaker--speaking`);
    speech.last.onend?.();
    expect(buttonOf(card)?.className).toBe(quiet);
    speaker.say('Đếm nhé.');
    speech.last.onstart?.();
    speaker.stop();
    expect(buttonOf(card)?.className).toBe(quiet);
  });
});

describe('the question', () => {
  it('is read once when it comes up, and again on every press', async () => {
    await open();
    const card = cardAsking();
    speakerOn(card);
    expect(speech.said).toEqual([QUESTION]);
    buttonOf(card)?.click();
    buttonOf(card)?.click();
    expect(speech.said).toEqual([QUESTION, QUESTION, QUESTION]);
    expect(speech.cancels).toBe(2);
  });

  it('is what is asked by then when a press comes at a later step', async () => {
    await open();
    const card = cardAsking();
    let step = 'Mấy chục?';
    speakerOn(card, { question: () => `34 gồm mấy chục và mấy đơn vị? ${step}` });
    step = 'Mấy đơn vị?';
    buttonOf(card)?.click();
    expect(speech.said).toEqual([
      '34 gồm mấy chục và mấy đơn vị? Mấy chục?',
      '34 gồm mấy chục và mấy đơn vị? Mấy đơn vị?',
    ]);
  });

  it('is read once when the voices come late', async () => {
    speech.list([], true);
    await open();
    speakerOn(cardAsking());
    speech.list([VIETNAMESE]);
    speech.list([]);
    speech.list([VIETNAMESE]);
    expect(speech.said).toEqual([QUESTION]);
  });

  it('wakes the engine of an iPad inside the tap when it has to wait for the voices', async () => {
    speech.list([], true);
    await open();
    speakerOn(cardAsking());
    expect(speech.wakes).toHaveLength(1);
  });

  it('is not read late over something newer', async () => {
    speech.list([], true);
    await open();
    const card = cardAsking();
    speakerOn(card).say('Đếm nhé.');
    speech.list([VIETNAMESE]);
    expect(speech.said).toEqual([]);
    expect(buttonOf(card)).not.toBeNull();
  });

  it('is not read late once it is answered', async () => {
    speech.list([], true);
    await open();
    speakerOn(cardAsking()).stop();
    speech.list([VIETNAMESE]);
    expect(speech.said).toEqual([]);
  });

  it('waits for a page that is out of sight', async () => {
    await open();
    page.hide();
    speakerOn(cardAsking());
    expect(speech.said).toEqual([]);
    page.hide(false);
    expect(speech.said).toEqual([QUESTION]);
    page.hide();
    page.hide(false);
    expect(speech.said).toEqual([QUESTION]);
  });

  it('is read from a card that shows no words of it', async () => {
    await open();
    const card = new SmallElement('section');
    const before = card.outerHTML;
    speakerOn(card);
    expect(speech.said).toEqual([QUESTION]);
    expect(card.outerHTML).toBe(before);
  });
});

describe('another text', () => {
  it('is read in place of what is being said', async () => {
    await open();
    const speaker = speakerOn(cardAsking());
    speaker.say('Bạn nhìn khung: 4 + 3 = ?');
    expect(speech.said).toEqual([QUESTION, 'Bạn nhìn khung: 4 cộng 3 bằng mấy?']);
    expect(speech.cancels).toBe(1);
  });

  it('leaves the words somebody has pressed for alone while reading aloud is off', async () => {
    await open({ readAloud: false });
    const card = cardAsking();
    const speaker = speakerOn(card);
    buttonOf(card)?.click();
    speaker.say('Đếm nhé.');
    expect(speech.said).toEqual([QUESTION]);
    expect(speech.cancels).toBe(0);
  });

  it('is silence when there are no words in it', async () => {
    await open();
    speakerOn(cardAsking()).say('');
    expect(speech.said).toEqual([QUESTION]);
    expect(speech.cancels).toBe(1);
  });
});

describe('the voice is cut', () => {
  it('when the question is left', async () => {
    await open();
    const card = cardAsking();
    const speaker = speakerOn(card);
    leave.abort();
    expect(speech.cancels).toBe(1);
    speaker.say('Đếm nhé.');
    buttonOf(card)?.click();
    expect(speech.said).toEqual([QUESTION]);
  });

  it('when a new question comes up, which the older one cannot disturb any more', async () => {
    await open();
    const older = cardAsking();
    const olderSpeaker = speakerOn(older);
    speakerOn(cardAsking(), { question: 'Hàng nào nhiều hơn?' });
    expect(speech.cancels).toBe(1);
    olderSpeaker.stop();
    olderSpeaker.say('Đếm nhé.');
    buttonOf(older)?.click();
    expect(speech.said).toEqual([QUESTION, 'Hàng nào nhiều hơn?']);
    expect(speech.cancels).toBe(1);
  });

  it('and a question that was left hears nothing of voices that come later', async () => {
    speech.list([], true);
    await open();
    const card = cardAsking();
    speakerOn(card);
    leave.abort();
    speech.list([VIETNAMESE]);
    expect(buttonOf(card)).toBeNull();
    expect(speech.said).toEqual([]);
  });
});
