// The subjects of a child share one page, and large buttons say which of them is open. They stand in
// a bar with the greeting that stays at the top while the stages scroll by, so no tab slides away
// under the finger that pressed it. A page with one subject has no bar: it is the page it was before
// there were two.
import { anyGrade1StageReady } from '../../grade1/grade1-readiness';
import { anyVietStageReady } from '../../viet1/viet1-readiness';
import { anyViet3StageReady } from '../../viet3/viet3-readiness';
import { mathAllowed } from '../learner-landing';
import { th } from './english-home-strings';
import './home-subject-tabs.css';
import './home-three-subjects.css';

/** `vietnamese` is grade 1's and `viet3` grade 3's: no child has both. */
export type HomeSubject = 'english' | 'maths' | 'vietnamese' | 'viet3';

/** What this child finds here, in the order of the buttons. Vietnamese stands last, and only once a
 * stage of it is open; until then the page is exactly the one it was. */
export function homeSubjects(): readonly HomeSubject[] {
  if (mathAllowed()) return anyViet3StageReady() ? ['english', 'viet3'] : ['english'];
  if (!twoSubjects()) return ['english'];
  return threeSubjects() ? ['english', 'maths', 'vietnamese'] : ['english', 'maths'];
}

/** The other child finds maths in the village; this one finds it here, once a stage is ready. */
export const twoSubjects = (): boolean => !mathAllowed() && anyGrade1StageReady();

export const threeSubjects = (): boolean => twoSubjects() && anyVietStageReady();

const greetingOf = (page: HTMLElement): HTMLElement[] =>
  ['.english-home-hello', '.english-home-title'].flatMap(
    (part) => page.querySelector<HTMLElement>(part) ?? [],
  );

function addBar(
  page: HTMLElement,
  subjects: readonly HomeSubject[],
  onChoose: (subject: HomeSubject) => void,
): HTMLElement {
  const tabs = document.createElement('div');
  tabs.className = 'home-subject-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', th('subjects'));
  tabs.append(
    ...subjects.map((subject) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'home-subject-tab';
      tab.dataset.subject = subject;
      tab.textContent = th(subject);
      tab.addEventListener('click', () => onChoose(subject));
      return tab;
    }),
  );
  const bar = document.createElement('div');
  bar.className = 'home-subject-bar';
  bar.append(tabs, ...greetingOf(page));
  page.prepend(bar);
  return bar;
}

/** The bar stands for these subjects, and not for those of the child who had the page before. */
const isBarOf = (bar: HTMLElement, subjects: readonly HomeSubject[]): boolean =>
  [...bar.querySelectorAll<HTMLElement>('.home-subject-tab')]
    .map((tab) => tab.dataset.subject)
    .join() === subjects.join();

/**
 * Says on the page which subject is `open`. The bar is made once and its buttons stay the same
 * ones, so the tab just pressed keeps the focus; a child with one subject takes it away again.
 */
export function renderHomeSubjectTabs(
  page: HTMLElement,
  open: HomeSubject,
  onChoose: (subject: HomeSubject) => void,
): void {
  const subjects = homeSubjects();
  let bar = page.querySelector<HTMLElement>('.home-subject-bar');
  if (bar && !isBarOf(bar, subjects)) {
    bar.replaceWith(...greetingOf(page));
    bar = null;
  }
  if (subjects.length > 2) page.dataset.subjects = String(subjects.length);
  else delete page.dataset.subjects;
  if (subjects.length < 2) {
    delete page.dataset.subject;
    return;
  }
  page.dataset.subject = open;
  bar ??= addBar(page, subjects, onChoose);
  for (const tab of bar.querySelectorAll<HTMLElement>('.home-subject-tab'))
    tab.setAttribute('aria-pressed', String(tab.dataset.subject === open));
}
