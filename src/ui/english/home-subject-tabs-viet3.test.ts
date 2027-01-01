// The child who learns maths in the village gets a bar of subjects too, once a stage of grade-3
// Vietnamese is open. Until then the page stays the page it was, and the younger child's bar
// never changes.
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { element, type FakeElement, stubPage } from './home-page-fake-dom';

const child = vi.hoisted(() => ({ mathInVillage: true, stageReady: true }));
vi.mock('../learner-landing', () => ({ mathAllowed: () => child.mathInVillage }));
vi.mock('../../grade1/grade1-readiness', () => ({ anyGrade1StageReady: () => true }));
vi.mock('../../viet1/viet1-readiness', () => ({ anyVietStageReady: () => true }));
vi.mock('../../viet3/viet3-readiness', () => ({ anyViet3StageReady: () => child.stageReady }));

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { homeSubjects, renderHomeSubjectTabs, threeSubjects, twoSubjects } = await import(
  './home-subject-tabs'
);

let page: FakeElement;
const chosen = vi.fn();
const render = (open: 'english' | 'viet3' | 'vietnamese') =>
  renderHomeSubjectTabs(page as unknown as HTMLElement, open, chosen);
const tabs = () => page.querySelectorAll('.home-subject-tab');
const names = () => tabs().map((tab) => tab.textContent);

const TODAY = ['english-home-hello', 'english-home-title', 'english-home-sub'];

beforeEach(() => {
  Object.assign(child, { mathInVillage: true, stageReady: true });
  chosen.mockClear();
  page = element('english-home', 'section');
  page.append(...TODAY.map((name) => element(name)));
});

describe('the subjects of the child who learns maths in the village', () => {
  it('are English alone, on the page as it was, while no stage is open', () => {
    child.stageReady = false;
    expect(homeSubjects()).toEqual(['english']);
    render('english');
    expect(page.all().map((one) => one.className)).toEqual(TODAY);
    expect(page.dataset).toEqual({});
  });

  it('are English and Vietnamese once a stage is open', () => {
    render('viet3');
    expect(names()).toEqual(['Tiếng Anh', 'Tiếng Việt']);
    expect(tabs().map((tab) => tab.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(page.dataset).toEqual({ subject: 'viet3' });
    tabs()[1]?.click();
    expect(chosen).toHaveBeenCalledExactlyOnceWith('viet3');
  });

  it('do not count as the two or three subjects the younger child is told about', () => {
    expect([twoSubjects(), threeSubjects()]).toEqual([false, false]);
  });
});

describe('the younger child', () => {
  it('keeps the three subjects, whatever the other child has open', () => {
    child.mathInVillage = false;
    render('vietnamese');
    expect(names()).toEqual(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
    expect(page.dataset).toEqual({ subject: 'vietnamese', subjects: '3' });
  });

  it('never meets the buttons made for the other child', () => {
    render('english');
    child.mathInVillage = false;
    render('english');
    expect(names()).toEqual(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
    expect(page.querySelectorAll('.home-subject-bar')).toHaveLength(1);
    expect(page.querySelectorAll('.english-home-title')).toHaveLength(1);
    child.mathInVillage = true;
    render('english');
    expect(names()).toEqual(['Tiếng Anh', 'Tiếng Việt']);
  });
});
