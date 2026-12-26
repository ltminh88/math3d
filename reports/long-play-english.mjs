// English screens + practice dialogs for long-play-weight.mjs.
import { sleep, waitFor } from './long-play-drive.mjs';

// Answer the English item on screen, right or wrong where the board allows
// a plain wrong tap. Runs in the page; trace-letter needs a real drag and
// is handled by the caller returning 'trace'.
function englishActInPage(right) {
  const exp = window.__game.island.currentAnswer();
  if (!exp) return 'none';
  const click = (el) => el?.click();
  const byText = (root, text) =>
    [...root.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
  const panel = document.querySelector('.english-run') ?? document;
  const gridKinds = ['listen-pick-picture', 'letter-pick', 'fill-pattern',
    'listen-choose-sentence', 'read-and-answer', 'case-pair', 'value-check'];
  if (gridKinds.includes(exp.kind)) {
    const choices = panel.querySelectorAll('.english-choice-grid .english-choice, .english-choice');
    const i = right ? exp.index : exp.index === 0 ? 1 : 0;
    click(choices[i]);
  } else if (exp.kind === 'true-false') {
    const btns = [...panel.querySelectorAll('button')];
    const want = right ? exp.value : !exp.value;
    click(btns.find((b) => /^(Đúng|True)$/.test(b.textContent.trim())) && want
      ? btns.find((b) => /^(Đúng|True)$/.test(b.textContent.trim()))
      : btns.find((b) => /^(Sai|False)$/.test(b.textContent.trim())));
  } else if (exp.kind === 'match-pairs') {
    const cols = panel.querySelectorAll('.english-pair-column');
    for (const pair of exp.pairs) {
      click(byText(cols[0], pair.word));
      click(byText(cols[1], pair.word));
    }
  } else if (exp.kind === 'order-words' || exp.kind === 'same-initial-sound' ||
             exp.kind === 'sentence-builder') {
    for (const w of exp.words ?? exp.cards) click(byText(panel, w));
    click(panel.querySelector('.english-check'));
  } else if (exp.kind === 'place-sticker') {
    click(panel.querySelector(`.english-ps-sticker[data-sticker-index="${exp.sticker}"]`));
    click(panel.querySelector(`.english-ps-place[data-place-index="${right ? exp.place : (exp.place + 1) % 4}"]`));
  } else if (exp.kind === 'color-by-text') {
    click(panel.querySelector(`.english-cbt-swatch[data-color-index="${exp.color}"]`));
    click(panel.querySelector(`.english-cbt-object[data-object-index="${exp.object}"]`));
  } else if (exp.kind === 'number-pictures') {
    for (const n of exp.order)
      click(panel.querySelector(`.english-np-picture[data-picture-index="${n}"]`) ??
        panel.querySelectorAll('.english-np-picture')[n]);
    click(panel.querySelector('.english-check'));
  } else if (exp.kind === 'word-search') {
    for (const w of exp.words) {
      click(panel.querySelector(`.english-ws-cell[data-cell="${w.from}"]`));
      click(panel.querySelector(`.english-ws-cell[data-cell="${w.to}"]`));
    }
  } else if (exp.kind === 'trace-letter') return 'trace';
  else return `unknown:${exp.kind}`;
  return exp.kind;
}

export async function playEnglish(page) {
  for (let q = 0; q < 2; q++) {
    await waitFor(page, () => !!window.__game.island.currentAnswer());
    await sleep(150);
    if (q === 0) {
      await page.evaluate(() =>
        document.querySelector('.english-hint, [class*="hint-button"]')?.click());
      await sleep(100);
      await page.evaluate(englishActInPage, false);
      await sleep(300);
    }
    let kind = await page.evaluate(englishActInPage, true);
    if (kind === 'trace') {
      // Drag a rough stroke over the pad; the checker is lenient about shape
      // only along the glyph, so instead leave via next if it appears, else
      // record and move on by leaving the level (caller still leaves).
      const box = await page.locator('.trace-pad__svg').boundingBox().catch(() => null);
      if (box) {
        await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.8);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.2, { steps: 12 });
        await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.8, { steps: 12 });
        await page.mouse.up();
      }
      await sleep(300);
      kind = 'trace-letter(dragged)';
    }
    console.log(`  english q${q + 1}: ${kind}`);
    const next = page.locator('.english-next:visible');
    if (await next.count()) {
      await next.first().click();
      await sleep(350);
    } else if (q === 0) {
      // Wrong tap may have completed it or kind has no next yet; wait a bit.
      await sleep(500);
      const n2 = page.locator('.english-next:visible');
      if (await n2.count()) { await n2.first().click(); await sleep(350); }
    }
  }
}

// Solve one practice dialog run (daily or lesson) to its finish screen.
// Steps come from __daily/__lesson; quiz items are parsed from the equation.
function practiceStepInPage({ hookName }) {
  const hook = window[hookName];
  const content = document.querySelector('#dialog-content');
  const click = (el) => el?.click();
  const state = hook?.state();
  if (!state || state.index >= state.total) return 'done';
  if (content.querySelector('.english-widget')) return 'english';
  const steps = hook.steps();
  if (!steps) {
    const eq = content.querySelector('.equation')?.textContent.trim() ?? '';
    const story = content.querySelector('.quiz-word-story')?.textContent.trim() ?? '';
    const ask = content.querySelector('.quiz-word-ask')?.textContent.trim() ?? '';
    const choices = [...content.querySelectorAll('.answers .answer')].map((el) => ({
      label: (el.querySelector('span')?.textContent ?? el.textContent ?? '').trim(),
      value: Number(el.dataset.value),
      el,
    }));
    let answer = null;
    let m = ask.match(/(?:bằng|equals)\s*(\d+)\s*\?/);
    if (m) answer = Number(m[1]);
    if (answer === null && (m = ask.match(/(\d+)\s*([×:])\s*(\d+)\s*☐\s*(\d+)/))) {
      const r = m[2] === '×' ? +m[1] * +m[3] : +m[1] / +m[3];
      answer = r < +m[4] ? 1 : r === +m[4] ? 2 : 3;
    }
    if (answer === null && (m = eq.match(/^(\d+)\s*([×:])\s*(\d+)\s*=/)))
      answer = m[2] === '×' ? +m[1] * +m[3] : +m[1] / +m[3];
    if (answer === null && (m = eq.match(/^\?\s*×\s*(\d+)\s*=\s*(\d+)$/))) answer = +m[2] / +m[1];
    if (answer === null && (m = eq.match(/^(\d+)\s*×\s*\?\s*=\s*(\d+)$/))) answer = +m[2] / +m[1];
    if (answer === null && (m = eq.match(/^\?\s*:\s*(\d+)\s*=\s*(\d+)$/))) answer = +m[1] * +m[2];
    if (answer === null && (m = eq.match(/^([\d, ]+),\s*\?$/))) {
      const terms = m[1].split(',').map((s) => Number(s.trim()));
      const step = terms.length > 1 ? terms[1] - terms[0] : terms[0];
      answer = terms[terms.length - 1] + step;
    }
    if (answer === null && (m = story.match(/Có (\d+) nhóm, mỗi nhóm (\d+)/)))
      answer = +m[1] * +m[2];
    if (answer === null && (m = story.match(/Có (\d+).*chia đều vào (\d+) nhóm/)))
      answer = +m[1] / +m[2];
    const hit = choices.find((c) => c.value === answer);
    if (!hit) return `quiz-unparsed eq=${eq} story=${story} ask=${ask}`;
    click(hit.el);
    return 'quiz';
  }
  steps.forEach((step, i) => {
    const row = content.querySelectorAll('.daily-steps .kit-step')[i];
    if (!row) return;
    if (step.kind === 'number') {
      for (const d of String(step.answer))
        click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === d));
      click(row.querySelector('.kit-pad__key--ok'));
    } else if (step.kind === 'choice') {
      click([...row.querySelectorAll('.kit-choices button')]
        .find((b) => b.textContent.trim() === step.label));
    } else if (step.kind === 'verdict') click(row.querySelector(`[data-verdict="${step.answer}"]`));
    else if (step.kind === 'multi') {
      for (const id of step.ids) click(row.querySelector(`[data-choice="${id}"]`));
      click(row.querySelector('.kit-multi__done'));
    } else if (step.kind === 'set-clock') {
      const read = () => {
        const t = row.querySelector('.kit-clock-setter__readout')?.textContent ?? '';
        const mm = /(\d+):(\d{2})/.exec(t);
        return mm ? { h: +mm[1], m: +mm[2] } : { h: 12, m: 0 };
      };
      for (let g = 0; g < 12 && read().h !== step.h; g++)
        click(row.querySelector('[data-clock="hour-plus"]'));
      for (let g = 0; g < 60 && read().m !== step.m; g++)
        click(row.querySelector('[data-clock="minute-plus"]'));
      click(row.querySelector('.kit-clock-setter__done'));
    } else if (step.kind === 'order') {
      for (const ti of step.answer)
        click([...row.querySelectorAll('.kit-order__bank button')]
          .find((b) => b.textContent.trim() === step.tiles[ti]));
      click(row.querySelector('.kit-order__done'));
    } else if (step.kind === 'match') {
      const cols = row.querySelectorAll('.kit-match__column');
      step.left.forEach((label, li) => {
        click([...cols[0].querySelectorAll('button')].find((b) => b.textContent.trim() === label));
        click([...cols[1].querySelectorAll('button')]
          .find((b) => b.textContent.trim() === step.right[step.pairs[li]]));
      });
      click(row.querySelector('.kit-match__done'));
    }
  });
  return 'skill';
}

export async function playPractice(page, which) {
  const hookName = which === 'daily' ? '__daily' : '__lesson';
  await page.evaluate((id) => document.getElementById(id)?.click(),
    which === 'daily' ? 'open-daily' : 'open-lesson');
  await waitFor(page, () => document.querySelector('#dialog')?.hasAttribute('open'));
  await sleep(400);
  if (which === 'lesson') {
    // Picker: continue button if present, else first lesson row.
    await page.evaluate(() => {
      (document.querySelector('#lesson-continue') ??
        document.querySelector('button.lesson-row'))?.click();
    });
    await sleep(500);
  }
  for (let guard = 0; guard < 40; guard++) {
    const r = await page.evaluate(practiceStepInPage, { hookName });
    if (r === 'done') break;
    if (String(r).startsWith('quiz-unparsed')) throw new Error(r);
    if (r === 'english') await page.evaluate(englishActInPage, true);
    await sleep(250);
    await page.evaluate(() => {
      (document.querySelector('#dialog-content #next-question') ??
        document.querySelector('#dialog-content .daily-next'))?.click();
    });
    await sleep(300);
  }
  await page.evaluate(() => document.getElementById('close-dialog')?.click());
  await sleep(300);
}
