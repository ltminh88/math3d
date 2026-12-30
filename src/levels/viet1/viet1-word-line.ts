/** The word to read, what stands after the colon of a question, gets a line of its own and is
    never broken across lines. Call it once the loudspeaker is in place: that wraps the words. */
export function putWordOnItsOwnLine(card: Element): void {
  const story = card.querySelector('.kit-step-card__story');
  const words = story?.querySelector('.kit-question-line > span') ?? story;
  const text = words?.textContent ?? '';
  const colon = text.lastIndexOf(':');
  const read = text.slice(colon + 1).trim();
  if (!words || colon < 0 || !read) return;
  const word = document.createElement('span');
  word.className = 'viet1-word-line';
  word.textContent = read;
  words.textContent = `${text.slice(0, colon + 1)} `;
  words.append(word);
}
