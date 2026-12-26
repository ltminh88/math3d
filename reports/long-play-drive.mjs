// In-page drivers for long-play-weight.mjs: answer the question on screen
// (wrong once + hint on the first, then right) through the same buttons a
// child taps. Answers come from the test hooks, as in the e2e specs.
export const LEVELS = [
  'garden', 'cave', 'market', 'numberfort', 'valley', 'workshop',
  'field', 'forest', 'city', 'tower', 'island', 'look',
];
const SKILL_LEVELS = new Set(LEVELS.slice(0, 6));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function waitFor(page, fn, arg, timeout = 30_000) {
  await page.waitForFunction(fn, arg ?? null, { timeout, polling: 100 });
}

// One step-card step, right or wrong. Runs in the page; self-contained.
function answerStepInPage({ step, right }) {
  const click = (el) => el?.click();
  const row = document.querySelector('.kit-step:last-child');
  if (!row) return false;
  if (step.kind === 'number') {
    for (const d of String(right ? step.answer : step.answer + 1))
      click([...row.querySelectorAll('.kit-pad__key')].find((b) => b.textContent === d));
    click(row.querySelector('.kit-pad__key--ok'));
  } else if (step.kind === 'choice') {
    const i = right ? step.index : step.index === 0 ? 1 : 0;
    click(row.querySelectorAll('.kit-choices button')[i]);
  } else if (step.kind === 'verdict') {
    click(row.querySelector(`[data-verdict="${right ? step.answer : !step.answer}"]`));
  } else if (step.kind === 'multi') {
    const ids = right ? step.ids : step.ids.length < step.all.length ? step.all : step.all.slice(0, 1);
    for (const id of ids) click(row.querySelector(`[data-choice="${id}"]`));
    click(row.querySelector('.kit-multi__done'));
  } else if (step.kind === 'set-clock') {
    const h = right ? step.h : (step.h % 12) + 1;
    for (let i = 0; i < (h + 11) % 12; i++) click(row.querySelector('[data-clock="hour-plus"]'));
    for (let i = 0; i < step.m / step.snapMinutes; i++)
      click(row.querySelector('[data-clock="minute-plus"]'));
    click(row.querySelector('.kit-clock-setter__done'));
  } else if (step.kind === 'order') {
    for (const t of row.querySelectorAll('.kit-order__slot .kit-order__tile')) click(t);
    for (const t of right ? step.answer : [...step.answer].reverse())
      click(row.querySelector(`[data-tile="${t}"]`));
    click(row.querySelector('.kit-order__done'));
  } else {
    for (const l of row.querySelectorAll('[data-left][data-pair]')) click(l);
    const pairs = right ? step.pairs : step.pairs.map((_, i) => (i + 1) % step.pairs.length);
    pairs.forEach((r, l) => {
      click(row.querySelector(`[data-left="${l}"]`));
      click(row.querySelector(`[data-right="${r}"]`));
    });
    click(row.querySelector('.kit-match__done'));
  }
  return true;
}

async function skillQuestion(page, level, seed, first) {
  const steps = await page.evaluate(
    ([seed]) => {
      const hook = window.__levelSweep;
      const skill = hook.skills[seed % hook.skills.length];
      return hook.present(skill, seed + 1, 1 + (seed % 3));
    },
    [seed],
  );
  await sleep(120);
  if (first) {
    await page.evaluate((l) => document.querySelector(`.${l}-hint-button`)?.click(), level);
    await sleep(80);
    // Valley may open with a board action before the card step.
    await page.evaluate(() => {
      const v = window.__valley;
      if (v?.state().phase === 'action') {
        const t = v.state().rightTargets[0];
        if (t) document.querySelector(`[data-target="${t}"]`)?.click();
      }
    });
    await sleep(80);
    if (steps[0]) await page.evaluate(answerStepInPage, { step: steps[0], right: false });
    await sleep(150);
  }
  for (const step of steps) {
    await page.evaluate(answerStepInPage, { step, right: true });
    await sleep(120);
  }
}

// Plain fact levels (field/forest/city/tower) + reasoning rounds, adapted
// from tests/e2e/level-states-sweep-plain.ts. Runs in the page.
function plainActInPage({ level, action }) {
  const click = (el) => (el ? (el.click(), true) : false);
  const pad = (root, value) => {
    for (const d of String(Math.abs(value)))
      click([...root.querySelectorAll('.kit-pad button')].find((b) => b.textContent?.trim() === d));
    click(root.querySelector('.kit-pad__key--ok'));
  };
  const reasoning = document.querySelector('.reasoning-round');
  if (reasoning?.getBoundingClientRect().height > 0 && window.__reasoningRound) {
    if (action === 'hint') return click(reasoning.querySelector('.reasoning-round__hint'));
    if (action === 'next') return click(reasoning.querySelector('.reasoning-round__next'));
    const steps = [...reasoning.querySelectorAll('.kit-step')];
    const i = steps.findIndex((s) => !s.classList.contains('kit-step--done'));
    const el = steps[i];
    const step = window.__reasoningRound.steps[i];
    if (!el || !step) return false;
    const wrong = action === 'wrong';
    if (step.kind === 'number') pad(el, step.answer + (wrong ? 1 : 0));
    else if (step.kind === 'verdict')
      click(el.querySelector(`[data-verdict="${wrong ? !step.answer : step.answer}"]`));
    else if (step.kind === 'choice') {
      const btns = [...el.querySelectorAll('.kit-choices button')];
      const right = btns.find((b) => b.textContent?.trim() === step.label);
      click(wrong ? btns.find((b) => b !== right) : right);
    } else if (step.kind === 'multi') {
      const boxes = [...el.querySelectorAll('[data-choice]')];
      const pick = wrong
        ? boxes.filter((b) => !step.ids.includes(b.getAttribute('data-choice') ?? ''))
        : boxes.filter((b) => step.ids.includes(b.getAttribute('data-choice') ?? ''));
      for (const b of pick.slice(0, wrong ? 1 : pick.length)) click(b);
      click(el.querySelector('.kit-multi__done'));
    } else return false;
    return true;
  }
  const panel = document.querySelector(`.${level}-panel`);
  if (!panel) return false;
  if (action === 'hint')
    return click(panel.querySelector(`.${level}-hint-button`) ??
      panel.querySelector('.field-tools .field-tool:last-child'));
  if (action === 'next') return click(panel.querySelector(`.${level}-next`));
  const wrong = action === 'wrong';
  if (level === 'city') {
    const s = window.__city.state();
    if (s.kind === 'windows') pad(panel, s.product + (wrong ? 1 : 0));
    else {
      const cards = [...panel.querySelectorAll('.city-choices [data-value]')];
      const right = cards.find((c) => c.getAttribute('data-value') === String(s.product));
      click(wrong ? cards.find((c) => c !== right) : right);
    }
  } else if (level === 'field') {
    if (action === 'plant') {
      const s = window.__field.state();
      document.activeElement?.blur();
      const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      key('ArrowRight');
      for (let r = 0; r < s.rows; r++) {
        for (let c = 0; c < s.cols; c++) {
          key('Enter');
          if (c < s.cols - 1) key(r % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
        }
        if (r < s.rows - 1) key('ArrowDown');
      }
      return true;
    }
    const s = window.__field.state();
    if (s.type === 'equations') {
      const options = [...panel.querySelectorAll('.field-answers [data-option]')];
      const right = options.filter((o) => s.correctOptions.includes(o.getAttribute('data-option') ?? ''));
      const wrongOne = options.find((o) => !s.correctOptions.includes(o.getAttribute('data-option') ?? ''));
      for (const o of wrong ? [right[0], wrongOne] : right) click(o);
      click(panel.querySelector('.field-equations > button.primary'));
    } else pad(panel, s.answer + (wrong ? 1 : 0));
  } else if (level === 'tower') {
    const s = window.__tower.state();
    if (s.step === 'number') pad(panel, Number(s.expected) + (wrong ? 1 : 0));
    else if (s.step === 'verdict') {
      const ri = s.expected === true ? 0 : 1;
      click(panel.querySelector(`.tower-answers .answer[data-index="${wrong ? 1 - ri : ri}"]`));
    } else {
      const ri = s.choices.indexOf(Number(s.expected));
      click(panel.querySelector(`.tower-answers .answer[data-index="${wrong ? (ri + 1) % s.choices.length : ri}"]`));
    }
  } else {
    const p = Number(panel.dataset.dividend);
    const a = Number(panel.dataset.divisor);
    const b = p / a;
    const answers = panel.dataset.kind !== 'family' ? [b] : a === b ? [p, b] : [p, p, b, a];
    const blanks = [...panel.querySelectorAll('.forest-blank')];
    const i = Math.max(0, blanks.findIndex((x) => x.classList.contains('active')));
    pad(panel, (answers[i] ?? b) + (wrong ? 1 : 0));
  }
  return true;
}

async function plainQuestion(page, level, first) {
  if (level === 'field') {
    await page.evaluate(plainActInPage, { level, action: 'plant' });
    await waitFor(page, () => window.__field?.state().phase === 'answer').catch(() => {});
  }
  if (first) {
    await page.evaluate(plainActInPage, { level, action: 'hint' });
    await sleep(80);
    await page.evaluate(plainActInPage, { level, action: 'wrong' });
    await sleep(200);
  }
  for (let guard = 0; guard < 8; guard++) {
    const done = await page.evaluate((l) => {
      const reasoning = document.querySelector('.reasoning-round');
      if (reasoning?.getBoundingClientRect().height > 0 && window.__reasoningRound)
        return window.__reasoningRound.done();
      if (l === 'city') return window.__city.state().roundComplete;
      if (l === 'field') return window.__field.state().phase === 'solved';
      if (l === 'tower') {
        const n = document.querySelector('.tower-next');
        return !!n && !n.hidden && n.getBoundingClientRect().height > 0;
      }
      const n = document.querySelector('.forest-next');
      return !!n && !n.hidden && n.getBoundingClientRect().height > 0;
    }, level);
    if (done) break;
    await page.evaluate(plainActInPage, { level, action: 'right' });
    await sleep(200);
  }
  await page.evaluate(plainActInPage, { level, action: 'next' });
  await sleep(250);
}

export async function playLevel(page, level, seed) {
  await page.evaluate((l) => window.__game.enterLevel(l), level);
  await waitFor(page, (l) => !!document.querySelector(`.${l}-panel`), level);
  await sleep(400);
  if (SKILL_LEVELS.has(level)) {
    await skillQuestion(page, level, seed, true);
    await skillQuestion(page, level, seed + 7, false);
  } else if (level === 'island' || level === 'look') {
    const { playEnglish } = await import('./long-play-english.mjs');
    await playEnglish(page);
  } else {
    await plainQuestion(page, level, true);
    await plainQuestion(page, level, false);
  }
  await page.evaluate(() => document.querySelector('.level-leave')?.click());
  await waitFor(page, () => !window.__game.levelRunning());
  await sleep(250);
}
