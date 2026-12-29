// Once a Vietnamese stage opens, the bar gains its third button, after English and maths.
// Until then it does not stand there at all (the two-subject test beside this one).
import { afterAll, describe, expect, it, vi } from 'vitest';
import { element, stubPage } from './home-page-fake-dom';

vi.mock('../learner-landing', () => ({ mathAllowed: () => false }));
vi.mock('../../grade1/grade1-readiness', () => ({ anyGrade1StageReady: () => true }));
vi.mock('../../viet1/viet1-readiness', () => ({ anyVietStageReady: () => true }));

stubPage();
afterAll(() => vi.unstubAllGlobals());
const { renderHomeSubjectTabs } = await import('./home-subject-tabs');

describe('the third subject button', () => {
  it('stands third, says Tiếng Việt, and reports its press', () => {
    const page = element('english-home', 'section');
    page.append(element('english-home-hello'), element('english-home-title'));
    const chosen = vi.fn();
    renderHomeSubjectTabs(page as unknown as HTMLElement, 'vietnamese', chosen);
    const tabs = page.querySelectorAll('.home-subject-tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
    expect(tabs.map((tab) => tab.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
    tabs[2]?.click();
    expect(chosen).toHaveBeenCalledExactlyOnceWith('vietnamese');
  });
});
