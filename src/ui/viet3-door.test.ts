// The start screen: a second door beside the one to English, once there is a stage behind it. Until
// then nothing at all is added, not even a hidden part.
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { element, type FakeElement, stubPage } from './english/home-page-fake-dom';

const stage = vi.hoisted(() => ({ ready: false }));
vi.mock('../viet3/viet3-readiness', () => ({ anyViet3StageReady: () => stage.ready }));

let welcome: FakeElement;
let english: FakeElement;
vi.mock('./icons', () => ({ byId: () => english, icon: () => '<svg></svg>' }));
stubPage();
afterAll(() => vi.unstubAllGlobals());
const { doorWords, syncViet3Door } = await import('./viet3-door');

beforeEach(() => {
  welcome = element('welcome', 'section');
  english = element('primary play-button', 'button');
  welcome.append(element('play', 'button'), english, element('learn', 'button'));
});

const order = () => welcome.children.map((one) => one.className);

describe('what a door says', () => {
  it('is what it always said while there is one door', () => {
    stage.ready = false;
    expect(doorWords('Tiếng Anh lớp 1')).toBe('Tiếng Anh lớp 1 <svg></svg>');
  });

  it('keeps the number of the grade beside its word on half a row', () => {
    stage.ready = true;
    const grade = (words: string) => `<span class="start-doors__grade">${words}</span>`;
    expect(doorWords('Tiếng Anh lớp 1')).toBe(`Tiếng Anh ${grade('lớp 1')} <svg></svg>`);
    expect(doorWords('Grade 3 Vietnamese')).toBe(`${grade('Grade 3')} Vietnamese <svg></svg>`);
  });
});

describe('the door to grade-3 Vietnamese', () => {
  it('is not there at all while no stage is open', () => {
    stage.ready = false;
    syncViet3Door(vi.fn(), true);
    expect(order()).toEqual(['play', 'primary play-button', 'learn']);
  });

  it('stands in one row with the door to English, which stays the same button', () => {
    stage.ready = true;
    const open = vi.fn();
    syncViet3Door(open, true);
    expect(order()).toEqual(['play', 'start-doors', 'learn']);
    const [first, second, ...others] = welcome.children[1]?.children ?? [];
    expect(first).toBe(english);
    expect(others).toEqual([]);
    expect(second).toMatchObject({ id: 'play-viet3', className: 'primary play-button' });
    expect((second as unknown as HTMLElement).innerHTML).toContain('lớp 3</span>');
    second?.click();
    expect(open).toHaveBeenCalledOnce();
  });

  it('is taken away again for the younger child, the English door back in its place', () => {
    stage.ready = true;
    syncViet3Door(vi.fn(), true);
    expect(order()).toEqual(['play', 'start-doors', 'learn']);
    syncViet3Door(vi.fn(), false);
    expect(order()).toEqual(['play', 'primary play-button', 'learn']);
    expect(welcome.children[1]).toBe(english);
  });
});
