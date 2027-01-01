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

export function addViet3Door(open: () => void): void {
  if (!anyViet3StageReady()) return;
  const door = document.createElement('button');
  door.id = 'play-viet3';
  door.className = 'primary play-button';
  door.innerHTML = doorWords(th('viet3Title'));
  door.addEventListener('click', open);
  const row = document.createElement('div');
  row.className = 'start-doors';
  const english = byId('play-english');
  english.replaceWith(row);
  row.append(english, door);
}
