// English home stage block (expansion Phase 2A): one collapsible block of stage
// cards on the English home — a header button (title, "n/m chặng", stars) and
// the cards inside. The current block opens on load; a locked card past the
// legacy stages shows the 2-star hint. DOM only; grouping stays pure in
// english-home-stage-cards.ts.
import { englishStageDisplayName } from '../../english/english-stage-display-name';
import { getLanguage } from '../../i18n/i18n';
import type { EnglishHomeBlock, EnglishHomeCard } from './english-home-stage-cards';
import { th } from './english-home-strings';

export interface EnglishHomeBlockView {
  /** The block's title ("Bảng chữ cái" for the legacy block, "Khối n" after). */
  readonly title: string;
  /** Expanded on load: the current block, unless the child collapsed it. */
  readonly expanded: boolean;
  readonly onToggle: () => void;
  readonly onEnterStage: (stage: number) => void;
  /** What stands on a card; unset: the letters of an English stage, "Chữ A–D". */
  readonly nameOf?: (card: EnglishHomeCard) => string;
}

const lettersOf = (card: EnglishHomeCard): string =>
  englishStageDisplayName(card.name, getLanguage());

/** One stage card button — the same markup the flat home rendered before 2A. */
function cardButton(
  card: EnglishHomeCard,
  { onEnterStage, nameOf = lettersOf }: EnglishHomeBlockView,
): HTMLElement {
  const stageName = nameOf(card);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `english-home-card${card.next ? ' next' : ''}${
    card.status === 'completed' ? ' completed' : ''
  }`;
  button.disabled = !card.enterable;
  button.dataset.stage = String(card.stage);
  button.setAttribute(
    'aria-label',
    th('cardLabel', { stageName, stars: card.stars }) +
      (card.enterable ? '' : ` — ${th('lockedNote')}`),
  );
  const stage = document.createElement('span');
  stage.className = 'english-home-card-stage';
  stage.textContent = th('stage', { n: card.stage });
  const name = document.createElement('strong');
  name.textContent = stageName;
  const stars = document.createElement('span');
  stars.className = 'english-home-card-stars';
  stars.setAttribute('aria-hidden', 'true');
  stars.textContent = card.starsText;
  button.append(stage, name, stars);
  if (card.lockHint) {
    const hint = document.createElement('small');
    hint.className = 'english-home-card-lock';
    hint.textContent = th('lockHint2Star');
    button.append(hint);
  }
  if (card.enterable) button.addEventListener('click', () => onEnterStage(card.stage));
  return button;
}

/** One block section: header button + cards (hidden while collapsed). */
export function renderEnglishHomeBlock(
  block: EnglishHomeBlock,
  view: EnglishHomeBlockView,
): HTMLElement {
  const section = document.createElement('section');
  section.className = `english-home-block${block.open ? ' current' : ''}${
    view.expanded ? ' expanded' : ''
  }`;
  section.dataset.blockFrom = String(block.from);

  const header = document.createElement('button');
  header.type = 'button';
  header.className = 'english-home-block-header';
  header.setAttribute('aria-expanded', String(view.expanded));
  const title = document.createElement('span');
  title.className = 'english-home-block-title';
  title.textContent = view.title;
  const meta = document.createElement('span');
  meta.className = 'english-home-block-meta';
  meta.textContent = th('blockMeta', {
    passed: block.passed,
    total: block.cards.length,
    stars: block.stars,
  });
  const chevron = document.createElement('span');
  chevron.className = 'english-home-block-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.textContent = '▾';
  header.append(title, meta, chevron);
  header.addEventListener('click', view.onToggle);

  const cards = document.createElement('div');
  cards.className = 'english-home-block-cards';
  cards.hidden = !view.expanded;
  cards.replaceChildren(...block.cards.map((card) => cardButton(card, view)));

  section.append(header, cards);
  return section;
}
