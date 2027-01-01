// The sticker book (phase 12): a world dialog with one page per topic. It reads the store's
// fact/skill stats and derives the stickers (learning/sticker-book.ts) — it never touches
// coins or the shop. It never opens while a level runs (openDialog enforces that).
// Empty family pages stay hidden until their first skill exists.

import { progressRows } from '../learning/progress-view-model';
import { skillEntry } from '../learning/skill-catalog';
import {
  createEarningTracker,
  deriveStickers,
  type Sticker,
  type StickerTopic,
  topicProgress,
  visibleTopics,
} from '../learning/sticker-book';
import { openDialog } from './dialog';
import { byId } from './icons';
import { connectedStore } from './progress-sync';
import { progressViewHtml } from './progress-view';
import { ts as progressTs } from './progress-view-strings';
import './sticker-book.css';
import { stickerName, stickerNameInSentence, ts } from './sticker-book-strings';
import { stickerEmoji } from './sticker-emoji';
import { viet3ProgressPartHtml } from './viet3-progress';

const TOPIC_TITLE: Record<StickerTopic, Parameters<typeof ts>[0]> = {
  tables: 'topicTables',
  remainder: 'topicRemainder',
  'unknown-pattern': 'topicUnknownPattern',
  'expression-logic': 'topicExpressionLogic',
  geometry: 'topicGeometry',
  measurement: 'topicMeasurement',
  number: 'topicNumber',
  arithmetic: 'topicArithmetic',
  fraction: 'topicFraction',
  time: 'topicTime',
  money: 'topicMoney',
  data: 'topicData',
  english: 'topicEnglish',
  'english-look': 'topicEnglishLook',
};

function stickerButtonHtml(sticker: Sticker): string {
  const name = stickerName(sticker.id);
  const state = ts(sticker.earned ? 'earnedState' : 'unearnedState');
  return `<button type="button" class="sticker${sticker.earned ? ' earned' : ''}" data-sticker="${sticker.id}" aria-label="${name}, ${state}"><span class="sticker-emoji" aria-hidden="true">${stickerEmoji(sticker.topic, sticker.id)}</span><span class="sticker-name">${name}</span></button>`;
}

/** The tapped sticker's name + earned line (and its SGK lesson for a skill sticker). */
function showDetail(sticker: Sticker): void {
  const detail = document.querySelector('.sticker-detail');
  if (!detail) return;
  const line = ts(sticker.earned ? 'earnedLine' : 'unearnedLine', {
    name: stickerName(sticker.id),
  });
  const lesson = sticker.id.startsWith('sk:') ? skillEntry(sticker.id.slice(3))?.lesson : undefined;
  detail.textContent = lesson ? `${line} ${ts('lessonLine', { lesson })}` : line;
}

const topicAt = (topics: readonly StickerTopic[], index: number): StickerTopic =>
  topics[((index % topics.length) + topics.length) % topics.length] as StickerTopic;

/** Opens the book on `topic` (default: the first page). Re-renders on every page flip. */
export function openStickerBook(topic: StickerTopic | 'progress' = 'tables'): void {
  const factStats = connectedStore()?.getSnapshot().factStats ?? {};
  const stickers = deriveStickers(factStats);
  const topics = visibleTopics(stickers);
  const isProgress = topic === 'progress';
  const shown = isProgress ? topic : topics.includes(topic) ? topic : (topics[0] ?? 'tables');
  const page = isProgress ? [] : stickers.filter((s) => s.topic === shown);
  const { earned, total } = isProgress
    ? { earned: 0, total: 0 }
    : topicProgress(stickers, shown as StickerTopic);
  const tabsHtml = `<div class="sticker-tabs" role="group" aria-label="${ts('title')}">${topics.map((t) => `<button type="button" data-topic="${t}" aria-pressed="${t === shown}">${ts(TOPIC_TITLE[t])}</button>`).join('')}<button type="button" data-progress aria-pressed="${isProgress}">${progressTs('tab')}</button></div>`;
  const bodyHtml = isProgress
    ? `<div class="dialog-eyebrow">${ts('eyebrow')}</div>${tabsHtml}<div class="progress-view">${progressViewHtml(progressRows(factStats))}${viet3ProgressPartHtml()}</div>`
    : `<div class="dialog-eyebrow">${ts('eyebrow')}</div>${tabsHtml}<p class="sticker-count" aria-label="${ts('countLabel', { earned, total })}">${earned}/${total}</p><div class="sticker-grid">${page.map(stickerButtonHtml).join('')}</div><p class="sticker-detail" aria-live="polite">${ts('bookNote')}</p><div class="sticker-nav"><button type="button" id="sticker-prev" class="secondary">← ${ts('prevPage')}</button><button type="button" id="sticker-next" class="secondary">${ts('nextPage')} →</button></div>`;
  openDialog(ts('title'), bodyHtml, 'sticker-book');
  // openDialog refuses while a level runs: nothing to wire then (the book stays closed).
  const dialog = document.getElementById('dialog');
  if (!(dialog instanceof HTMLDialogElement) || !dialog.open) return;
  for (const tab of document.querySelectorAll<HTMLButtonElement>('[data-topic]')) {
    tab.onclick = () => openStickerBook(tab.dataset.topic as StickerTopic);
  }
  for (const tab of document.querySelectorAll<HTMLButtonElement>('[data-progress]')) {
    tab.onclick = () => openStickerBook('progress');
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-sticker]')) {
    button.onclick = () => {
      const sticker = page.find((s) => s.id === button.dataset.sticker);
      if (sticker) showDetail(sticker);
    };
  }
  if (!isProgress) {
    const index = topics.indexOf(shown as StickerTopic);
    byId('sticker-prev').onclick = () => openStickerBook(topicAt(topics, index - 1));
    byId('sticker-next').onclick = () => openStickerBook(topicAt(topics, index + 1));
  }
}

/** Earning lines VLM has not said yet, oldest first (the guide-dialog patch reads these). */
const pendingLines: string[] = [];
let tracker = createEarningTracker();

/**
 * Subscribes to session commits once the store is connected (called from bootstrap after
 * bootStore): the baseline is the child's already-owned stickers, so an old save never
 * announces; each sticker earned during play is announced exactly once.
 */
export function wireStickerEarning(): void {
  const store = connectedStore();
  if (!store) return;
  tracker.noteBaseline(store.getSnapshot().factStats);
  store.on('session-committed', () => {
    const fresh = tracker.check(store.getSnapshot().factStats);
    for (const sticker of fresh) {
      pendingLines.push(ts('earningLine', { name: stickerNameInSentence(sticker.id) }));
      if (pendingLines.length > 10) pendingLines.shift();
    }
  });
}

/**
 * The other child is now playing: start a fresh tracker on their stickers (the last child's
 * stickers must not hide the new child's first ones) and drop lines meant for the last child.
 */
export function restartStickerEarning(): void {
  const store = connectedStore();
  if (!store) return;
  pendingLines.splice(0, pendingLines.length);
  tracker = createEarningTracker();
  tracker.noteBaseline(store.getSnapshot().factStats);
}

/** Earning lines VLM has not said yet; clears them. */
export function takePendingEarningLines(): string[] {
  return pendingLines.splice(0, pendingLines.length);
}

/** Non-consuming read of the pending lines, for the test hook. */
export function pendingEarningLines(): string[] {
  return [...pendingLines];
}
