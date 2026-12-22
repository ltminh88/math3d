// Math answer buttons must keep their whole label inside the button and
// the item inside its frame. Every math skill's labels were enumerated
// from the generators (161 skills, tiers 1-3, vi and en): the widest are
// the choose-all-correct statements (118 chars en, 86 vi; the heaviest
// real items total 467/326 chars over four options), the 45-char reading
// of 99 999, the 42-char fraction-shaded sentence, the match expressions
// and the order tiles. The statement options scrolled the practice
// dialog's item area 59-221 px on phone landscape and the dialog itself
// 46-119 px on short upright phones and 51-78 px at 1024x768, so a child
// had to scroll to read every statement and reach the done button; the
// match board scrolled 47-77 px and the order board 2-23 px on phone
// landscape. The labels below are those widest real items, mounted in the
// real dialog chrome and the real reasoning-round panel, measured at the
// eight frames: text at least 2 px from every button edge (Range rects),
// nothing under the close button, buttons >= 44 px, text >= 13 px, and
// no scrolling inside the dialog, the item area or the panel.
import { readFileSync } from 'node:fs';
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const FRAMES = [
  [667, 375],
  [740, 360],
  [844, 390],
  [375, 667],
  [360, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
] as const;

const CASES: Array<{ name: string; kind: string; labels: string[] }> = [
  {
    name: 'choose-all-correct en',
    kind: 'multi',
    labels: [
      'The big basket has 20 mangoes and the small one has 4 mangoes. The big basket has 16 times as many as the small one.',
      'The big basket has 40 oranges and the small one has 10 oranges. The big basket has 30 times as many as the small one.',
      'The big basket has 30 mangoes and the small one has 10 mangoes. The big basket has 3 more mangoes than the small one.',
      'The big basket has 35 bananas and the small one has 7 bananas. The big basket has 28 more bananas than the small one.',
    ],
  },
  {
    name: 'choose-all-correct vi',
    kind: 'multi',
    labels: [
      'Rổ to có 16 quả cam, rổ nhỏ có 4 quả cam. Rổ to nhiều hơn rổ nhỏ 12 quả cam.',
      'Rổ to có 10 quả chuối, rổ nhỏ có 2 quả chuối. Rổ to nhiều hơn rổ nhỏ 5 quả chuối.',
      'Có 19 cây bút sáp, xếp mỗi hộp 2 cây bút sáp thì được 9 hộp, còn thừa 1 cây bút sáp.',
      'Có 79 cây bút chì, xếp mỗi hộp 5 cây bút chì thì được 15 hộp, còn thừa 4 cây bút chì.',
    ],
  },
  {
    name: 'num-read-write-100000',
    kind: 'choice',
    labels: [
      'chín mươi hai nghìn chín trăm sáu mươi chín',
      'chín mươi hai nghìn chín trăm năm mươi chín',
      'hai mươi chín nghìn chín trăm sáu mươi chín',
      'chín mươi hai nghìn chín trăm bảy mươi chín',
    ],
  },
  {
    name: 'fraction-shaded en',
    kind: 'choice',
    labels: ['1/7', 'Cannot say — the parts are not equal.', '1/4', '1/6'],
  },
  { name: 'add-sub-match', kind: 'match', labels: Array(8).fill('1\u202f000 − 293') },
  { name: 'meas-len-order', kind: 'order', labels: Array(4).fill('1000 mm') },
  { name: 'quiz answers', kind: 'answers', labels: ['10 × 10', '100', '90'] },
];

async function measure(page: Page, place: string, c: (typeof CASES)[number]) {
  return page.evaluate(
    async ({ place, c }) => {
      await document.fonts.ready;
      const btn = (cls: string, label: string) =>
        `<button type="button" class="${cls}">${label}</button>`;
      let widget = '';
      if (c.kind === 'choice')
        widget = `<div class="kit-choices">${c.labels.map((l) => btn('secondary', l)).join('')}</div>`;
      else if (c.kind === 'multi')
        widget = `<div class="kit-multi">${c.labels.map((l) => btn('kit-multi__option', l)).join('')}${btn('kit-multi__done primary', 'Xong')}</div>`;
      else if (c.kind === 'order')
        widget = `<div class="kit-order"><div class="kit-order__slots">${'<div class="kit-order__slot"></div>'.repeat(4)}</div><div class="kit-order__bank">${c.labels.map((l) => btn('kit-order__tile', l)).join('')}</div>${btn('kit-order__done primary', 'Xong')}</div>`;
      else if (c.kind === 'match')
        widget = `<div class="kit-match"><div class="kit-match__columns"><div class="kit-match__column">${c.labels
          .slice(0, 4)
          .map((l) => btn('kit-match__left', l))
          .join('')}</div><div class="kit-match__column">${c.labels
          .slice(4)
          .map((l) => btn('kit-match__right', l))
          .join('')}</div></div>${btn('kit-match__done primary', 'Xong')}</div>`;
      const answers = `<div class="answers">${c.labels
        .map(
          (l, i) =>
            `<button type="button" class="answer" data-value="${i}"><span>${l}</span></button>`,
        )
        .join('')}</div>`;
      const card = `<section class="kit-step-card"><p class="kit-step-card__story">Câu chuyện của bài toán này dài vừa phải để giống bài thật.</p><ol class="kit-step-card__steps"><li class="kit-step kit-step--${c.kind}"><p class="kit-step__prompt">Bạn chọn đáp án đúng nhé?</p>${widget}</li></ol></section>`;
      const dialog = document.getElementById('dialog') as HTMLDialogElement;
      const content = document.getElementById('dialog-content') as HTMLElement;
      document.querySelector('.reasoning-round')?.remove();
      if (place === 'practice') {
        content.innerHTML =
          c.kind === 'answers'
            ? `<h2 id="dialog-title">Luyện tập hôm nay</h2><div class="dialog-eyebrow">CÂU 1/10</div><p class="question-intro">Bạn tìm được kết quả không?</p><p class="equation">10 × 10 = ?</p>${answers}<p class="feedback" id="feedback"></p><div class="hint-area" id="hint-area" hidden></div><div class="quiz-footer"><button type="button" id="hint">💡 Gợi ý</button></div><button type="button" class="text-button daily-leave">Rời</button>`
            : `<h2 id="dialog-title">Luyện tập hôm nay</h2><div class="dialog-eyebrow">CÂU 1/10</div><p class="daily-badge">🧠 Toán</p><div class="daily-scene"></div><div class="daily-steps">${card}</div><div class="daily-hint-area" hidden></div><p class="feedback" role="status"></p><div class="daily-footer"><button type="button" class="secondary daily-hint">💡 Gợi ý</button><button type="button" class="text-button daily-leave">Rời</button></div><button type="button" class="primary wide daily-next" hidden></button>`;
        if (!dialog.open) dialog.showModal();
      } else {
        if (dialog.open) dialog.close();
        const root = document.createElement('section');
        root.className = 'reasoning-round glass';
        root.innerHTML = `<p class="dialog-eyebrow reasoning-round__eyebrow">LUỐNG 1/6</p><p class="reasoning-round__badge">🧠 Toán</p><h2 class="reasoning-round__title">Thử thách</h2><button type="button" class="secondary reasoning-round__hint">💡 Gợi ý</button><div class="hint-area reasoning-round__hint-area" hidden></div><div class="reasoning-round__body">${c.kind === 'answers' ? answers : card}</div><p class="feedback" role="status"></p><button type="button" class="primary wide reasoning-round__next" hidden>Tiếp</button>`;
        document.body.append(root);
      }
      const scope: HTMLElement =
        place === 'practice'
          ? content
          : (document.querySelector('.reasoning-round') as HTMLElement);
      const close = document.getElementById('close-dialog')?.getBoundingClientRect();
      let worst = 999;
      let small = 0;
      let underClose = 0;
      let font = 99;
      const sel =
        '.kit-choices button, .kit-multi__option, .kit-order__tile, ' +
        '.kit-match__left, .kit-match__right, .answers .answer';
      for (const b of scope.querySelectorAll(sel)) {
        const box = b.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        if (box.width < 44 || box.height < 44) small += 1;
        font = Math.min(font, Number.parseFloat(getComputedStyle(b).fontSize));
        const range = document.createRange();
        range.selectNodeContents(b);
        for (const r of range.getClientRects()) {
          if (!r.width) continue;
          worst = Math.min(
            worst,
            r.left - box.left,
            box.right - r.right,
            r.top - box.top,
            box.bottom - r.bottom,
          );
        }
        if (
          place === 'practice' &&
          close &&
          box.left < close.right &&
          box.right > close.left &&
          box.top < close.bottom &&
          box.bottom > close.top
        )
          underClose += 1;
      }
      const steps = scope.querySelector('.daily-steps') as HTMLElement | null;
      return {
        worst: Math.round(worst * 10) / 10,
        small,
        underClose,
        font,
        scroll: Math.max(
          content.scrollHeight - content.clientHeight,
          steps ? steps.scrollHeight - steps.clientHeight : 0,
          place === 'level' ? scope.scrollHeight - scope.clientHeight : 0,
        ),
      };
    },
    { place, c },
  );
}

test('math answer labels stay inside their buttons without scrolling', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'frames are resized inside the test');
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.addStyleTag({
    content: readFileSync('src/levels/shared/reasoning-round.css', 'utf8'),
  });
  const failures: string[] = [];
  for (const place of ['practice', 'level'] as const) {
    for (const c of CASES) {
      for (const [w, h] of FRAMES) {
        await page.setViewportSize({ width: w, height: h });
        const m = await measure(page, place, c);
        if (place === 'practice') await waitDialogSettled(page);
        const at = `${place} ${c.name} ${w}x${h}`;
        if (m.worst < 2) failures.push(`${at}: text ${m.worst} px from a button edge`);
        if (m.scroll > 1) failures.push(`${at}: scrolls ${m.scroll} px`);
        if (m.small > 0) failures.push(`${at}: ${m.small} buttons under 44 px`);
        if (m.font < 13) failures.push(`${at}: text ${m.font} px under 13 px`);
        if (m.underClose > 0) failures.push(`${at}: ${m.underClose} buttons under close`);
      }
    }
  }
  expect(failures).toEqual([]);
});
