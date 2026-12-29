// English home (two-modes Phase 2): the DOM home for English mode — CEC stage cards with
// stars, a card tap enters the island, "Về menu" goes back to the welcome menu. Lazily
// imported from the welcome, so it stays out of the main chunk. The world is never
// activated here: while this page is open the level exit target is 'english-home', so a
// run's exit shows this page again with fresh stars. A child who never sees the village has
// maths here too, on a second tab.

import { grade1StageReady } from '../../grade1/grade1-readiness';
import { setLevelExitTarget } from '../../levels/shared/level-exit-target';
import { isLevelRunning } from '../../levels/shared/level-gates';
import { appSettings } from '../../store/app-settings';
import { activeProfile } from '../active-learner';
import { gameState } from '../game-state';
import { byId } from '../icons';
import { restDoubleTaps } from '../kit/next-step-rests';
import { mathAllowed } from '../learner-landing';
import { returnToMenu } from '../menu-language-start';
import { connectedStore } from '../progress-sync';
import { startGrade1TermTest } from '../term-test-grade1';
import { tt } from '../term-test-strings';
import './english-home.css';
import './english-home-landscape.css';
import './english-home-clear-of-the-top-bar.css';
import { renderEnglishHomeLearnerTools } from './english-home-learner-tools';
import { renderEnglishHomeBlock } from './english-home-stage-block';
import { th } from './english-home-strings';
import { type HomeSubjectPage, homeSubjectPage } from './home-subject-pages';
import { type HomeSubject, renderHomeSubjectTabs, twoSubjects } from './home-subject-tabs';

let home: HTMLElement | undefined;
let unsubscribe: (() => void) | undefined;
/** The tab last pressed. The page opens on English; a run comes back to the tab it left from. */
let subject: HomeSubject = 'english';
/** Expanded blocks by first stage; unset means the current block (open on load). */
const expandedBlocksOf: Record<HomeSubject, Map<number, boolean>> = {
  english: new Map(),
  maths: new Map(),
  vietnamese: new Map(),
};

function renderHome(section: HTMLElement): void {
  // Another tab of the browser may have handed this page to the child who has only English here.
  const open = twoSubjects() ? subject : 'english';
  const page = homeSubjectPage(open);
  const expandedBlocks = expandedBlocksOf[open];
  renderHomeSubjectTabs(section, open, chooseSubject);
  const name = activeProfile()?.nickname ?? '';
  const hello = section.querySelector('.english-home-hello') as HTMLElement;
  hello.textContent = name ? th('hello', { name }) : '';
  hello.hidden = !name;
  (section.querySelector('.english-home-title') as HTMLElement).textContent = page.title;
  (section.querySelector('.english-home-sub') as HTMLElement).textContent = page.subtitle;
  const menu = section.querySelector('.english-home-menu') as HTMLElement;
  menu.textContent = th('backToMenu');
  menu.hidden = !mathAllowed();
  renderEnglishHomeLearnerTools(
    section.querySelector('.english-home-learner') as HTMLElement,
    mathAllowed(),
  );
  const list = section.querySelector('.english-home-cards') as HTMLElement;
  list.setAttribute('aria-label', page.cardsGroup);
  list.replaceChildren(
    ...page.blocks.map((block, index) =>
      renderEnglishHomeBlock(block, {
        title: page.blockTitle(block, index),
        expanded: expandedBlocks.get(block.from) ?? block.open,
        onToggle: () => {
          const expanded = !(expandedBlocks.get(block.from) ?? block.open);
          expandedBlocks.set(block.from, expanded);
          renderHome(section);
        },
        onEnterStage: (stage) => void enterStage(page, stage),
        nameOf: page.nameOf,
      }),
    ),
  );
  const termTest = section.querySelector('.english-home-term-test') as HTMLElement;
  termTest.hidden = open !== 'maths' || !grade1StageReady(25);
  termTest.innerHTML = `<span class="term-test-entry__title">${tt('title')}</span><span class="term-test-entry__rules">${tt('rulesLine')}</span>`;
}

/** Brings the current block into view after the home opens (no smooth scroll). */
function scrollCurrentBlockIntoView(section: HTMLElement): void {
  section.querySelector('.english-home-block.current')?.scrollIntoView({ block: 'nearest' });
}

/** The other subject opens the way the page does: from its top, then down to the current block. */
function chooseSubject(next: HomeSubject): void {
  if (!home || next === subject) return;
  subject = next;
  renderHome(home);
  home.scrollTop = 0;
  scrollCurrentBlockIntoView(home);
}

function ensureHome(): HTMLElement {
  if (home) return home;
  const section = document.createElement('section');
  section.id = 'english-home';
  section.className = 'english-home';
  section.hidden = true;
  section.tabIndex = -1;
  section.setAttribute('aria-labelledby', 'english-home-title');
  section.innerHTML =
    '<p class="english-home-hello" hidden></p>' +
    '<h1 id="english-home-title" class="english-home-title"></h1>' +
    '<p class="english-home-sub"></p>' +
    '<div class="english-home-learner" hidden></div>' +
    '<div class="english-home-cards" role="group" aria-label=""></div>' +
    '<button type="button" class="secondary english-home-tool english-home-term-test" hidden></button>' +
    '<button type="button" id="english-home-menu" class="text-button english-home-menu"></button>';
  (section.querySelector('.english-home-menu') as HTMLElement).addEventListener(
    'click',
    leaveEnglishMode,
  );
  (section.querySelector('.english-home-term-test') as HTMLElement).addEventListener('click', () =>
    startGrade1TermTest(
      (stage) => void enterStage(homeSubjectPage('maths'), stage),
      showEnglishHome,
    ),
  );
  // The button that ends a run gives way to the stages: an eager finger must not open one.
  restDoubleTaps(section);
  (byId('world').parentElement as HTMLElement).append(section);
  home = section;
  return section;
}

/** Enters one stage; a run that never starts leaves the child on the home. */
async function enterStage(page: HomeSubjectPage, stage: number): Promise<void> {
  if (!home || isLevelRunning()) return;
  home.hidden = true;
  const outcome = await page.enter(stage);
  if (outcome !== 'entered' && !isLevelRunning()) showEnglishHome();
}

/**
 * The village behind this page. A stage leaves the world asleep and its own last picture on the
 * canvas: waking the world owes one picture of the village, and that view stays until the menu.
 */
function putVillageBehind(): void {
  const { world } = gameState;
  if (!world) return;
  // On a slow network "Chơi" may have been tapped while this page was on its way.
  world.active = false;
  world.behindPage = true;
  if (!world.suspended) return;
  world.stillBehindPage = true;
  world.resume();
}

/** Back to the welcome menu: exits English mode, so later runs return to the world. */
export function leaveEnglishMode(): void {
  setLevelExitTarget('world');
  const { world } = gameState;
  if (world) world.behindPage = world.stillBehindPage = false;
  unsubscribe?.();
  unsubscribe = undefined;
  if (home) home.hidden = true;
  returnToMenu();
}

/**
 * Shows the home again with fresh stars — the exit target the host calls after every run,
 * and the fallback when a run never starts. The store subscription re-renders the cards
 * when the run's commit lands (the host commits in the background after exit).
 */
export function showEnglishHome(): void {
  const section = ensureHome();
  putVillageBehind();
  renderHome(section);
  byId('welcome').hidden = true;
  byId('hud').hidden = true;
  byId('area-label').hidden = true;
  byId('world-caption').hidden = true;
  byId('menu-footer').hidden = true;
  document.body.classList.remove('playing');
  section.hidden = false;
  section.focus({ preventScroll: true });
  scrollCurrentBlockIntoView(section);
  if (!unsubscribe) {
    unsubscribe = connectedStore()?.subscribe(() => {
      if (home && !home.hidden) renderHome(home);
    });
  }
}

/** Opens English mode from the welcome: remembers the choice, never activates the world. */
export function startEnglishHome(): void {
  subject = 'english';
  if (mathAllowed()) appSettings.update({ playMode: 'english' });
  setLevelExitTarget('english-home', showEnglishHome);
  // A level may have begun while this file was on its way: then the page comes at its end.
  if (!isLevelRunning()) showEnglishHome();
}
