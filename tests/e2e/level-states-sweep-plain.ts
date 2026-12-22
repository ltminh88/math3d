// The four fact levels (city, field, tower, forest) have no per-skill
// presenter: they are walked stage by stage (all six stages, Math.random
// pinned before entering each stage) through their own hooks and panels.
// Every state is measured on every frame by resizing the viewport, so the
// same question is seen at each size. In-page helpers are serialized, so
// they stay self-contained.
import type { Page } from '@playwright/test';
import type { SweepMeasure, SweepRecord } from './level-states-sweep-drive';

export interface PlainRecord extends SweepRecord {
  frame: string;
}

interface PlainInfo {
  label: string;
  done: boolean;
  complete: boolean;
  planting: boolean;
  step: number;
}

function plainInfoInPage(level: string): PlainInfo {
  const reasoning = document.querySelector('.reasoning-round') as HTMLElement | null;
  if (reasoning && reasoning.getBoundingClientRect().height > 0 && window.__reasoningRound) {
    const steps = [...reasoning.querySelectorAll('.kit-step')];
    const active = steps.findIndex((s) => !s.classList.contains('kit-step--done'));
    return {
      label: `reasoning ${window.__reasoningRound.skillId}`,
      done: false,
      complete: window.__reasoningRound.done(),
      planting: false,
      step: active < 0 ? steps.length : active,
    };
  }
  if (level === 'city') {
    const hook = window.__city;
    if (!hook) throw new Error('missing __city');
    const s = hook.state();
    return {
      label: `${s.kind} ${s.factKey}`,
      done: s.done,
      complete: s.roundComplete,
      planting: false,
      step: s.index,
    };
  }
  if (level === 'field') {
    const hook = window.__field;
    if (!hook) throw new Error('missing __field');
    const s = hook.state();
    return {
      label: `${s.type} ${s.rows}x${s.cols}`,
      done: s.phase === 'done',
      complete: s.phase === 'solved',
      planting: s.phase === 'planting',
      step: s.index,
    };
  }
  if (level === 'tower') {
    const hook = window.__tower;
    if (!hook) throw new Error('missing __tower');
    const s = hook.state();
    const next = document.querySelector('.tower-next') as HTMLElement | null;
    return {
      label: `${s.format} ${s.factKey}`,
      done: s.done,
      complete: !!next && !next.hidden && next.getBoundingClientRect().height > 0,
      planting: false,
      step: s.floor,
    };
  }
  const panel = document.querySelector('.forest-panel') as HTMLElement;
  const blanks = [...panel.querySelectorAll('.forest-blank')];
  const active = blanks.findIndex((b) => b.classList.contains('active'));
  const next = panel.querySelector('.forest-next') as HTMLElement | null;
  return {
    label: `${panel.dataset.kind} ${panel.dataset.dividend}/${panel.dataset.divisor}`,
    done: !!document.querySelector('.forest-done'),
    complete: !!next && !next.hidden && next.getBoundingClientRect().height > 0,
    planting: false,
    step: active < 0 ? blanks.length : active,
  };
}

function plainActInPage(args: { level: string; action: string }): boolean {
  const { level, action } = args;
  const click = (el: Element | null | undefined): boolean => {
    if (!el) return false;
    (el as HTMLElement).click();
    return true;
  };
  const pad = (root: ParentNode, value: number): void => {
    for (const digit of String(Math.abs(value)))
      click(
        [...root.querySelectorAll('.kit-pad button')].find((b) => b.textContent?.trim() === digit),
      );
    click(root.querySelector('.kit-pad__key--ok'));
  };
  const reasoning = document.querySelector('.reasoning-round') as HTMLElement | null;
  if (reasoning && reasoning.getBoundingClientRect().height > 0 && window.__reasoningRound) {
    if (action === 'hint') return click(reasoning.querySelector('.reasoning-round__hint'));
    if (action === 'next') return click(reasoning.querySelector('.reasoning-round__next'));
    const steps = [...reasoning.querySelectorAll('.kit-step')];
    const index = steps.findIndex((s) => !s.classList.contains('kit-step--done'));
    const stepEl = steps[index] as HTMLElement;
    const step = window.__reasoningRound.steps[index];
    if (!stepEl || !step) return false;
    const wrong = action === 'wrong';
    if (step.kind === 'number') pad(stepEl, step.answer + (wrong ? 1 : 0));
    else if (step.kind === 'verdict')
      click(stepEl.querySelector(`[data-verdict="${wrong ? !step.answer : step.answer}"]`));
    else if (step.kind === 'choice') {
      const buttons = [...stepEl.querySelectorAll('.kit-choices button')];
      const right = buttons.find((b) => b.textContent?.trim() === step.label);
      click(wrong ? buttons.find((b) => b !== right) : right);
    } else if (step.kind === 'multi') {
      const boxes = [...stepEl.querySelectorAll('[data-choice]')];
      const pick = wrong
        ? boxes.filter((b) => !step.ids.includes(b.getAttribute('data-choice') ?? ''))
        : boxes.filter((b) => step.ids.includes(b.getAttribute('data-choice') ?? ''));
      for (const b of pick.slice(0, wrong ? 1 : pick.length)) click(b);
      click(stepEl.querySelector('.kit-multi__done'));
    } else return false;
    return true;
  }
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  if (action === 'hint')
    return click(
      panel.querySelector(`.${level}-hint-button`) ??
        panel.querySelector('.field-tools .field-tool:last-child'),
    );
  if (action === 'next') return click(panel.querySelector(`.${level}-next`));
  const wrong = action === 'wrong';
  if (level === 'city') {
    const hook = window.__city;
    if (!hook) throw new Error('missing __city');
    const s = hook.state();
    if (s.kind === 'windows') pad(panel, s.product + (wrong ? 1 : 0));
    else {
      const cards = [...panel.querySelectorAll('.city-choices [data-value]')];
      const right = cards.find((c) => c.getAttribute('data-value') === String(s.product));
      click(wrong ? cards.find((c) => c !== right) : right);
    }
    return true;
  }
  if (level === 'field') {
    if (action === 'plant') {
      const hook = window.__field;
      if (!hook) throw new Error('missing __field');
      const s = hook.state();
      (document.activeElement as HTMLElement | null)?.blur();
      const key = (k: string) =>
        document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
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
    const hook = window.__field;
    if (!hook) throw new Error('missing __field');
    const s = hook.state();
    if (s.type === 'equations') {
      const options = [...panel.querySelectorAll('.field-answers [data-option]')];
      const right = options.filter((o) =>
        s.correctOptions.includes(o.getAttribute('data-option') ?? ''),
      );
      const wrongOne = options.find(
        (o) => !s.correctOptions.includes(o.getAttribute('data-option') ?? ''),
      );
      const pick = wrong ? [right[0], wrongOne] : right;
      for (const o of pick) click(o);
      click(panel.querySelector('.field-equations > button.primary'));
    } else pad(panel, s.answer + (wrong ? 1 : 0));
    return true;
  }
  if (level === 'tower') {
    const hook = window.__tower;
    if (!hook) throw new Error('missing __tower');
    const s = hook.state();
    if (s.step === 'number') pad(panel, Number(s.expected) + (wrong ? 1 : 0));
    else if (s.step === 'verdict') {
      const rightIndex = s.expected === true ? 0 : 1;
      click(
        panel.querySelector(
          `.tower-answers .answer[data-index="${wrong ? 1 - rightIndex : rightIndex}"]`,
        ),
      );
    } else {
      const rightIndex = s.choices.indexOf(Number(s.expected));
      const index = wrong ? (rightIndex + 1) % s.choices.length : rightIndex;
      click(panel.querySelector(`.tower-answers .answer[data-index="${index}"]`));
    }
    return true;
  }
  // forest: blanks from the panel dataset, current blank is .active
  const p = Number(panel.dataset.dividend);
  const a = Number(panel.dataset.divisor);
  const b = p / a;
  const answers = panel.dataset.kind !== 'family' ? [b] : a === b ? [p, b] : [p, p, b, a];
  const blanks = [...panel.querySelectorAll('.forest-blank')];
  const index = Math.max(
    0,
    blanks.findIndex((blank) => blank.classList.contains('active')),
  );
  pad(panel, (answers[index] ?? b) + (wrong ? 1 : 0));
  return true;
}

function plainWalkInPage(args: {
  level: string;
  stage: number;
  measureSource: string;
  infoSource: string;
  actSource: string;
}): SweepRecord[] {
  const measure = new Function(`return (${args.measureSource})`)() as (
    level: string,
  ) => SweepMeasure;
  const info = new Function(`return (${args.infoSource})`)() as (level: string) => PlainInfo;
  const act = new Function(`return (${args.actSource})`)() as (a: {
    level: string;
    action: string;
  }) => boolean;
  const records: SweepRecord[] = [];
  const take = (label: string, state: string): void => {
    records.push({ ...measure(args.level), label, state });
  };
  for (let round = 0; round < 12; round++) {
    let current = info(args.level);
    const label = `s${args.stage} ${current.label}`;
    if (current.done) {
      take(label, 'done');
      break;
    }
    take(label, current.planting ? 'planting' : 'asking');
    if (current.planting) {
      act({ level: args.level, action: 'plant' });
      current = info(args.level);
      take(label, 'asking');
    }
    for (let rung = 1; rung <= 3; rung++) {
      if (!act({ level: args.level, action: 'hint' })) break;
      take(label, `hint${rung}`);
    }
    act({ level: args.level, action: 'wrong' });
    take(label, 'wrong-hint');
    for (let guard = 0; guard < 8; guard++) {
      current = info(args.level);
      if (current.complete || current.done) break;
      if (guard > 0) take(label, `asking-step${current.step}`);
      if (!act({ level: args.level, action: 'right' })) break;
    }
    current = info(args.level);
    take(label, current.done ? 'done' : 'answered');
    if (current.done) break;
    act({ level: args.level, action: 'next' });
  }
  return records;
}

export async function walkPlainLevel(
  page: Page,
  level: string,
  frames: Array<[number, number]>,
  enter: (page: Page, level: string) => Promise<void>,
  leave: (page: Page) => Promise<void>,
  measureSource: string,
): Promise<PlainRecord[]> {
  const records: PlainRecord[] = [];
  // One walk per frame: resizing between states made the 3D scene re-render
  // on every measure, which cost half a second a state on this machine.
  for (let stage = 1; stage <= 6; stage++) {
    for (const [width, height] of frames) {
      await page.evaluate(
        ([lvl, stars]) => window.__game?.seedStageProgress(lvl as string, stars as number[]),
        [level, Array(stage - 1).fill(2)],
      );
      await page.evaluate(
        (seed) => {
          let state = seed;
          Math.random = () => {
            state |= 0;
            state = (state + 0x6d2b79f5) | 0;
            let t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        },
        stage * 1000 + level.length,
      );
      await page.setViewportSize({ width, height });
      await enter(page, level);
      await page.evaluate(() => {
        for (const canvas of document.querySelectorAll('canvas'))
          (canvas as HTMLElement).style.visibility = 'hidden';
      });
      const walked = await page.evaluate(plainWalkInPage, {
        level,
        stage,
        measureSource,
        infoSource: plainInfoInPage.toString(),
        actSource: plainActInPage.toString(),
      });
      for (const r of walked) records.push({ ...r, frame: `${width}x${height}` });
      await leave(page);
    }
  }
  return records;
}
