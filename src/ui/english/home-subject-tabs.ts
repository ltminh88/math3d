// The two subjects of a child who never sees the village: English and maths share one page, and two
// large buttons say which of them is open. They stand in a bar with the greeting that stays at the
// top while the stages scroll by, so no tab slides away under the finger that pressed it. A page
// with one subject has no bar: it is the page it was before there were two.
import { anyGrade1StageReady } from '../../grade1/grade1-readiness';
import { mathAllowed } from '../learner-landing';
import { th } from './english-home-strings';
import './home-subject-tabs.css';

const SUBJECTS = ['english', 'maths'] as const;
export type HomeSubject = (typeof SUBJECTS)[number];

/** The other child finds maths in the village; this one finds it here, once a stage is ready. */
export const twoSubjects = (): boolean => !mathAllowed() && anyGrade1StageReady();

const greetingOf = (page: HTMLElement): HTMLElement[] =>
  ['.english-home-hello', '.english-home-title'].flatMap(
    (part) => page.querySelector<HTMLElement>(part) ?? [],
  );

function addBar(page: HTMLElement, onChoose: (subject: HomeSubject) => void): HTMLElement {
  const tabs = document.createElement('div');
  tabs.className = 'home-subject-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', th('subjects'));
  tabs.append(
    ...SUBJECTS.map((subject) => {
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

/**
 * Says on the page which subject is `open`. The bar is made once and its buttons stay the same
 * ones, so the tab just pressed keeps the focus; a child with one subject takes it away again.
 */
export function renderHomeSubjectTabs(
  page: HTMLElement,
  open: HomeSubject,
  onChoose: (subject: HomeSubject) => void,
): void {
  const shown = page.querySelector<HTMLElement>('.home-subject-bar');
  if (!twoSubjects()) {
    shown?.replaceWith(...greetingOf(page));
    delete page.dataset.subject;
    return;
  }
  page.dataset.subject = open;
  const bar = shown ?? addBar(page, onChoose);
  for (const tab of bar.querySelectorAll<HTMLElement>('.home-subject-tab'))
    tab.setAttribute('aria-pressed', String(tab.dataset.subject === open));
}
