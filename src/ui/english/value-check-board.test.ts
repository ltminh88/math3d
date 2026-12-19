// Value-check board behaviour on the fake DOM: which scene hint rung 1 removes, what a
// hint after a checked wrong scene does, and how a refused pack clip is reported.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ValueCheckItem } from '../../english/english-types';
import {
  created,
  type FakeElement,
  stubDom,
} from '../../levels/shared/level-controller-test-harness';
import { runHintStep } from './english-run-hint';
import type { EnglishWidgetHooks } from './english-widget-layout';
import { mountValueCheckBoard } from './value-check-board';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const item: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,AAAA',
  scenes: ['u1-b-2', 'u1-a-1', 'u1-b-5'],
  answer: 1,
};

function mount(hooks: Partial<EnglishWidgetHooks> = {}) {
  const before = created.length;
  const full: EnglishWidgetHooks = {
    onAttempt: (attempt) =>
      attempt.kind === 'value-check' && attempt.index === item.answer
        ? { correct: true, reveal: false }
        : { correct: false, reveal: false },
    onSolved: vi.fn(),
    ...hooks,
  };
  const widget = mountValueCheckBoard(item, full, {
    glosses: [],
    doc: document as unknown as Document,
  });
  const els = created.slice(before);
  const scenes = els.filter((el) => el.dataset.sceneIndex !== undefined);
  const byClass = (name: string) =>
    els.find((el) =>
      (el.classList.add as ReturnType<typeof vi.fn>).mock.calls.some((call) => call.includes(name)),
    ) as FakeElement;
  return {
    widget,
    scenes,
    check: byClass('english-vc-check'),
    listen: byClass('english-vc-listen'),
  };
}

/** The last value render() toggled a class to on an element. */
function toggled(el: FakeElement, name: string): boolean {
  const calls = (el.classList.toggle as ReturnType<typeof vi.fn>).mock.calls.filter(
    (call) => call[0] === name,
  );
  return calls[calls.length - 1]?.[1] === true;
}

describe('value-check board hints', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it('hint rung 1 removes a wrong scene chosen at random, not always the first', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const { widget, scenes } = mount();
    expect(widget.helpOnce()).toBe(true);
    // Answer is scene 1; the wrong scenes are 0 and 2, and the draw picks the second.
    expect(toggled(scenes[2] as FakeElement, 'eliminated')).toBe(true);
    expect(toggled(scenes[0] as FakeElement, 'eliminated')).toBe(false);
    expect(toggled(scenes[1] as FakeElement, 'eliminated')).toBe(false);
  });

  it('a hint after a checked wrong scene helps nothing and is not charged', () => {
    const { widget, scenes, check } = mount();
    (scenes[0] as FakeElement).click();
    check.click();
    // Rung 1 would only remove the scene already marked wrong: no help, no charge,
    // and the run says its encouragement line instead.
    expect(runHintStep(item, 1, widget)).toEqual({ placed: false, message: 'hintEncourage' });
    expect(scenes.some((scene) => toggled(scene, 'eliminated'))).toBe(false);
    // The board's hint count still advanced, so rung 2 lights the right scene.
    expect(runHintStep(item, 2, widget)).toEqual({
      placed: true,
      message: 'hintValueCheckShown',
    });
    expect(toggled(scenes[1] as FakeElement, 'hinted')).toBe(true);
  });
});

describe('value-check board clip refusals', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  function stubAudio(play: () => Promise<void>): void {
    vi.stubGlobal(
      'Audio',
      class {
        play = play;
        pause(): void {}
        addEventListener(): void {}
      },
    );
  }

  it('reports a refused clip through the run notice', async () => {
    stubAudio(() => Promise.reject(new Error('refused')));
    const onAudioNotice = vi.fn();
    const { listen } = mount({ onAudioNotice });
    listen.click();
    await vi.waitFor(() => expect(onAudioNotice).toHaveBeenCalledWith('noAudio'));
  });

  it('a refusal arriving after the child moved on does not overwrite feedback', async () => {
    let refuse: (error: Error) => void = () => {};
    stubAudio(
      () =>
        new Promise<void>((_resolve, reject) => {
          refuse = reject;
        }),
    );
    const onAudioNotice = vi.fn();
    const { listen, scenes } = mount({ onAudioNotice });
    listen.click();
    (scenes[0] as FakeElement).click();
    refuse(new Error('refused late'));
    await Promise.resolve();
    await Promise.resolve();
    expect(onAudioNotice).not.toHaveBeenCalled();
  });
});
