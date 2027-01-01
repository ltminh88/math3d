// The door to grade-3 Vietnamese on the start screen: it shares a row with the door to English. While
// no stage is open nothing is added, so the start screen is exactly the one it was.
import { anyViet3StageReady } from '../viet3/viet3-readiness';
import { th } from './english/english-home-strings';
import { byId, icon } from './icons';
import './viet3-door.css';

/** "lớp 3", "Grade 3": on half a row a name may take two lines, and its number stays with its word. */
const GRADE = /\S+ \d+/;

/** What a door says. */
export const doorWords = (name: string): string => {
  const words = anyViet3StageReady()
    ? name.replace(GRADE, '<span class="start-doors__grade">$&</span>')
    : name;
  return `${words} ${icon('book')}`;
};

let doors: HTMLElement | undefined;

/** The door stands only for the child who may play it, and only once a stage is open: for the
    younger child it is taken away again, row and all, so nothing new is there at all. */
export function syncViet3Door(open: () => void, allowed: boolean): void {
  const english = byId('play-english');
  if (!allowed || !anyViet3StageReady()) {
    doors?.replaceWith(english);
    doors = undefined;
    return;
  }
  // The row of a page already gone does not count.
  const parent = english.parentElement ?? (english as unknown as { parent?: HTMLElement }).parent;
  if (doors && parent === doors) return;
  doors = undefined;
  const door = document.createElement('button');
  door.id = 'play-viet3';
  door.className = 'primary play-button';
  door.innerHTML = doorWords(th('viet3Title'));
  door.addEventListener('click', open);
  doors = document.createElement('div');
  doors.className = 'start-doors';
  english.replaceWith(doors);
  doors.append(english, door);
}
