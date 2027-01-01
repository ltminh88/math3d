// The letters of a long text: as large as they can be with all of it in sight. The sheet says how
// large they may get in a window and how small they may become (`--most`, `--least`); where even the
// smallest need more room than there is, the text scrolls.
export function useLargestLetters(box: HTMLElement): void {
  const sheet = getComputedStyle(box);
  const size = (name: string): number => Number.parseInt(sheet.getPropertyValue(name), 10);
  const [most, least] = [size('--most'), size('--least')];
  // Other letters are another length of text: the child's place is a part of it, not a distance.
  const place = box.scrollTop / box.scrollHeight;
  let letters = most;
  const print = (): void => box.style.setProperty('--letters', `${letters}px`);
  for (print(); letters > least && box.scrollHeight > box.clientHeight; print()) letters -= 1;
  if (place) box.scrollTop = place * box.scrollHeight;
}
