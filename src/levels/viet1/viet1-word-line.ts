/** The word to read, what stands after the colon of a question, gets a line of its own and is
    never broken across lines. Only once the loudspeaker is in place: that wraps the words. */
function putWordOnItsOwnLine(card: Element): void {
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

/** A sentence takes smaller letters than a word, and two lines where one is too narrow: the card
    that holds one is marked for the sheet. Only once the word stands on its own line. */
function markSentenceCard(card: Element): void {
  const lines = card.querySelectorAll('.viet1-word-line, .kit-step__statement, .kit-match__left');
  const isLong = (line: Element) => (line.textContent ?? '').trim().split(/\s+/).length > 2;
  card.toggleAttribute('data-sentence', [...lines].some(isLong));
}

/** What a card needs once it stands and its loudspeaker is in place, in the level and in the
    practice box alike. */
export function showWordsToRead(card: Element): void {
  putWordOnItsOwnLine(card);
  markSentenceCard(card);
}
