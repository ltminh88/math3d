// Measuring the two new answer ways in a browser: the widgets have no content
// yet, so the spec builds the same DOM the widgets build (pinned by their unit
// tests) inside a stage shell and a practice-box shell, with the app's own
// sheets, and reads the geometry back. One call measures every variant at the
// current window size and returns the faults it found.
import type { Page } from '@playwright/test';
import type { MeasureCase } from './two-new-answer-ways-cases';

export async function measureCases(page: Page, cases: MeasureCase[]): Promise<string[]> {
  return page.evaluate((given) => {
    const faults: string[] = [];
    const el = (tag: string, cls: string, text = '') => {
      const node = document.createElement(tag);
      node.className = cls;
      node.textContent = text;
      return node;
    };
    const button = (cls: string, text: string) => {
      const node = el('button', `kit-button kit-button--secondary ${cls}`, text);
      node.setAttribute('type', 'button');
      return node as HTMLButtonElement;
    };
    const TARGETS =
      '.kit-in-text__word, .kit-match__left, .kit-match__right, .kit-multi__done, .kit-match__done';
    const rects = (root: Element, selector: string) =>
      [...root.querySelectorAll(selector)].map((node) => ({
        node,
        r: node.getBoundingClientRect(),
        text: node.textContent ?? '',
      }));

    for (const one of given) {
      const where = `${one.shell}/${one.kind}/${one.lang}${one.widened ? '/wide' : ''} ${innerWidth}x${innerHeight}`;
      const say = (vi: string, en: string) => (one.lang === 'vi' ? vi : en);
      const overlay = el('div', 'measure-overlay');
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:20000;background:#fff;color:#222;overflow:hidden';
      if (one.widened) {
        const wider = document.createElement('style');
        wider.textContent =
          '.measure-overlay, .measure-overlay * { letter-spacing: 0.012em !important; }';
        overlay.appendChild(wider);
      }
      const shell = one.shell === 'stage' ? el('div', 'level-layer') : el('div', 'practice-shell');
      if (one.shell === 'practice') shell.id = 'dialog-content';
      shell.style.cssText = 'height:100%;box-sizing:border-box;padding:14px;overflow:hidden';
      const card = el('section', 'kit-step-card');
      card.style.cssText = 'height:100%;box-sizing:border-box';
      const story = el('p', 'kit-step-card__story', say('Một câu chuyện ngắn.', 'A short story.'));
      const list = el('ol', 'kit-step-card__steps');
      const row = el('li', 'kit-step');
      row.appendChild(el('p', 'kit-step__prompt', say('Chạm vào từ đúng.', 'Tap the right word.')));
      let widget: HTMLElement;
      if (one.kind === 'inline') {
        widget = el('div', 'kit-multi kit-in-text');
        widget.dataset.doubleTap = 'board';
        const sentence = el('p', 'kit-in-text__sentence');
        let unit: HTMLElement | null = null;
        for (const piece of one.pieces) {
          if (typeof piece === 'number') {
            unit = el('span', 'kit-in-text__unit');
            const word = button('kit-in-text__word', one.words[piece] ?? '');
            word.dataset.choice = String(piece);
            word.setAttribute('aria-pressed', 'false');
            unit.appendChild(word);
            sentence.appendChild(unit);
          } else if (unit && /^[.,;:!?]/.test(piece)) {
            unit.appendChild(document.createTextNode(piece[0] as string));
            if (piece.length > 1) sentence.appendChild(document.createTextNode(piece.slice(1)));
            unit = null;
          } else {
            sentence.appendChild(document.createTextNode(piece));
            unit = null;
          }
        }
        const done = button('kit-multi__done', say('Xong', 'Done'));
        widget.append(sentence, done);
      } else {
        widget = el('div', 'kit-match kit-match--groups');
        widget.dataset.doubleTap = 'board';
        const groups = el('div', 'kit-match__groups');
        const ready = Math.ceil(one.words.length / one.groups.length);
        one.groups.forEach((name, j) => {
          const box = el('div', 'kit-match__group');
          const header = button('kit-match__right', name);
          header.dataset.right = String(j);
          header.dataset.pair = String(j + 1);
          const held = el('div', 'kit-match__group-cards');
          for (let n = 0; n < ready; n++) held.appendChild(el('div', 'kit-match__slot'));
          box.append(header, held);
          groups.appendChild(box);
        });
        const bank = el('div', 'kit-match__bank');
        one.words.forEach((word, i) => {
          const cardButton = button('kit-match__left', word);
          cardButton.dataset.left = String(i);
          cardButton.setAttribute('aria-pressed', 'false');
          bank.appendChild(cardButton);
        });
        widget.append(groups, bank, button('kit-match__done', say('Xong', 'Done')));
      }
      row.appendChild(widget);
      list.appendChild(row);
      const feedback = el('div', 'feedback', say('Chưa đúng, thử lại nhé!', 'Not yet!'));
      card.append(story, list, feedback);
      shell.appendChild(card);
      overlay.appendChild(shell);
      document.body.appendChild(overlay);

      const least = innerWidth >= 744 && innerHeight >= 694 ? 56 : 44;
      const targets = rects(widget, TARGETS);
      for (const { node, r, text } of targets) {
        if (r.width < least - 0.5 || r.height < least - 0.5)
          faults.push(
            `${where}: target "${text}" ${r.width.toFixed(0)}x${r.height.toFixed(0)} < ${least}`,
          );
        if (
          r.left < -0.5 ||
          r.right > innerWidth + 0.5 ||
          r.top < -0.5 ||
          r.bottom > innerHeight + 0.5
        )
          faults.push(`${where}: "${text}" outside the window`);
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit !== node && !node.contains(hit))
          faults.push(`${where}: "${text}" covered at its centre`);
        if (node.scrollWidth > node.clientWidth + 1)
          faults.push(`${where}: "${text}" clipped sideways`);
      }
      if (shell.scrollHeight > shell.clientHeight + 1)
        faults.push(`${where}: shell scrolls ${shell.scrollHeight - shell.clientHeight}px`);
      if (card.scrollHeight > card.clientHeight + 1)
        faults.push(`${where}: card scrolls ${card.scrollHeight - card.clientHeight}px`);

      if (one.kind === 'inline') {
        const sentence = widget.querySelector('.kit-in-text__sentence') as HTMLElement;
        const sentenceSize = getComputedStyle(sentence).fontSize;
        const words = rects(widget, '.kit-in-text__word');
        for (const { node, text } of words)
          if (getComputedStyle(node).fontSize !== sentenceSize)
            faults.push(`${where}: word "${text}" not the sentence size`);
        for (let i = 0; i < words.length; i++)
          for (let j = i + 1; j < words.length; j++) {
            const a = words[i]?.r as DOMRect;
            const b = words[j]?.r as DOMRect;
            const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
            const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
            if (Math.hypot(dx, dy) < 7.5)
              faults.push(`${where}: words ${i} and ${j} closer than 8px`);
          }
        for (const unitNode of widget.querySelectorAll('.kit-in-text__unit')) {
          const last = unitNode.lastChild;
          if (last?.nodeType !== Node.TEXT_NODE) continue;
          const range = document.createRange();
          range.selectNodeContents(last);
          const punct = range.getBoundingClientRect();
          const word = unitNode.querySelector('button')?.getBoundingClientRect() as DOMRect;
          if (punct.left < word.right - 1 || punct.top > word.bottom || punct.bottom < word.top)
            faults.push(`${where}: punctuation left its word`);
        }
      }

      // Choosing, marking wrong, or sorting a card in moves no other button.
      const before = new Map(targets.map(({ node, r }) => [node, [r.left, r.top]]));
      let sortedNode: Element | null = null;
      if (one.kind === 'inline') {
        const word = widget.querySelector('.kit-in-text__word') as HTMLElement;
        word.setAttribute('aria-pressed', 'true');
        word.classList.add('wrong');
      } else {
        const cardButton = widget.querySelector('.kit-match__bank .kit-match__left') as HTMLElement;
        sortedNode = cardButton;
        const room = el('span', 'card-room');
        const r = cardButton.getBoundingClientRect();
        room.style.cssText = `flex:none;width:${r.width}px;height:${r.height}px`;
        cardButton.before(room);
        widget.querySelector('.kit-match__slot')?.appendChild(cardButton);
        cardButton.classList.add('paired');
        cardButton.setAttribute('aria-pressed', 'true');
      }
      const after = rects(widget, TARGETS);
      for (const { node, r, text } of after) {
        const was = before.get(node) as number[];
        const moved = Math.max(
          Math.abs(r.left - (was[0] as number)),
          Math.abs(r.top - (was[1] as number)),
        );
        // The sorted card itself goes up into its group; every other button stays.
        if (node !== sortedNode && moved > 1)
          faults.push(`${where}: "${text}" moved ${moved.toFixed(0)}px`);
      }
      overlay.remove();
    }
    return faults;
  }, cases);
}
