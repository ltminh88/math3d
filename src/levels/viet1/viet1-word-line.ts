/** What is there to read, after the line break of a question or else after its colon, gets a line of
    its own; a single word is never broken across lines. Only once the loudspeaker is in place: that
    wraps the words. */
function putWordOnItsOwnLine(card: Element): void {
  const story = card.querySelector('.kit-step-card__story');
  const words = story?.querySelector('.kit-question-line > span') ?? story;
  const text = words?.textContent ?? '';
  const lineBreak = text.indexOf('\n');
  const command = text.slice(0, lineBreak < 0 ? text.lastIndexOf(':') + 1 : lineBreak);
  const read = text.slice(command.length).trim();
  if (!words || !command || !read) return;
  const word = document.createElement('span');
  word.className = 'viet1-word-line';
  word.textContent = read;
  words.textContent = `${command} `;
  words.append(word);
}

/** Every line of a card a child has to read by themselves. */
const LINES_TO_READ =
  '.viet1-word-line, .kit-step__statement, .kit-match__left, .kit-choices button';

/** Marks the sheets read: the form of the question, a sentence (it takes smaller letters than a
    word, and two lines where one is too narrow) and a text longer than one line. Only once the
    words stand on their own line. */
function markCard(card: HTMLElement, kind?: string): void {
  const lines = [...card.querySelectorAll(LINES_TO_READ)].map((line) =>
    (line.textContent ?? '').trim(),
  );
  if (kind) card.dataset.kind = kind;
  card.toggleAttribute(
    'data-sentence',
    lines.some((line) => line.split(/\s+/).length > 2),
  );
  card.toggleAttribute(
    'data-text',
    lines.some((line) => line.length > 24),
  );
}

/** What a card needs once it stands and its loudspeaker is in place, in the level and in the
    practice box alike. */
export function showWordsToRead(card: HTMLElement, kind?: string): void {
  putWordOnItsOwnLine(card);
  markCard(card, kind);
}
