// The two subjects on the page of a child who never sees the village: who gets the tabs, what they
// say, and that a page without them is left exactly as it was.
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { element, type FakeElement, stubPage } from './home-page-fake-dom';

const child = vi.hoisted(() => ({ mathInVillage: false, stageReady: true }));
vi.mock('../learner-landing', () => ({ mathAllowed: () => child.mathInVillage }));
vi.mock('../../grade1/grade1-readiness', () => ({ anyGrade1StageReady: () => child.stageReady }));

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { renderHomeSubjectTabs, twoSubjects } = await import('./home-subject-tabs');

let page: FakeElement;
const chosen = vi.fn();
const render = (open: 'english' | 'maths') =>
  renderHomeSubjectTabs(page as unknown as HTMLElement, open, chosen);
const tabs = () => page.querySelectorAll('.home-subject-tab');
const pressed = () => tabs().map((tab) => tab.getAttribute('aria-pressed'));
const outline = () => page.all().map((one) => one.className);

const TODAY = ['english-home-hello', 'english-home-title', 'english-home-sub'];

beforeEach(() => {
  Object.assign(child, { mathInVillage: false, stageReady: true });
  chosen.mockClear();
  page = element('english-home', 'section');
  page.append(...TODAY.map((name) => element(name)));
});

describe('who has two subjects', () => {
  it('is a child without maths in the village, once a maths stage is ready', () => {
    expect(twoSubjects()).toBe(true);
    child.stageReady = false;
    expect(twoSubjects()).toBe(false);
    Object.assign(child, { mathInVillage: true, stageReady: true });
    expect(twoSubjects()).toBe(false);
  });
});

describe('the tabs of the two subjects', () => {
  it('leaves the page as it was while no maths stage is ready, and for the grade-3 child', () => {
    vi.stubGlobal('__VIET3_READY__', false);
    for (const other of [{ stageReady: false }, { mathInVillage: true }]) {
      Object.assign(child, { mathInVillage: false, stageReady: true }, other);
      render('english');
      expect(outline()).toEqual(TODAY);
      expect(page.dataset).toEqual({});
    }
  });

  it('shows both subjects and says which one is open', () => {
    render('english');
    expect(tabs().map((tab) => tab.textContent)).toEqual(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
    expect(pressed()).toEqual(['true', 'false', 'false']);
    expect(page.dataset.subject).toBe('english');
    const group = tabs()[0]?.parent;
    expect(group?.getAttribute('role')).toBe('group');
    expect(group?.getAttribute('aria-label')).toBe('Chọn môn học');
  });

  it('keeps the same buttons when the subject changes, so the pressed one keeps the focus', () => {
    render('english');
    const before = tabs();
    render('maths');
    expect(tabs()).toEqual(before);
    expect(tabs()[1]).toBe(before[1]);
    expect(pressed()).toEqual(['false', 'true', 'false']);
    expect(page.dataset.subject).toBe('maths');
  });

  it('says which subject was pressed', () => {
    render('english');
    tabs()[1]?.click();
    expect(chosen).toHaveBeenCalledExactlyOnceWith('maths');
  });

  it('goes away without a trace when a child without the tabs opens the page', () => {
    vi.stubGlobal('__VIET3_READY__', false);
    render('maths');
    child.mathInVillage = true;
    render('english');
    expect(outline()).toEqual(TODAY);
    expect(page.children).toHaveLength(TODAY.length);
    expect(page.dataset).toEqual({});
  });
});
