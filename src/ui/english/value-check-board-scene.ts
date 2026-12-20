// Painting one value-check scene button: the drawing comes from the lazily loaded art
// chunk, so a board mounted before that chunk arrives fills its scenes in when it lands.
import { ensureValueCheckArt, loadedValueCheckArt } from './value-check-art-loader';

/** Restart the pulse animation on a scene button, if it is still there. */
export function pulseSceneButton(el: HTMLElement | undefined): void {
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

/**
 * The game's own drawing, chosen by code; nothing from the pack reaches this markup.
 * The round awaits the art first, so this paints at once — without that wait the
 * scenes fill in when the chunk arrives, unless the board was destroyed meanwhile.
 */
export function paintValueCheckScene(
  button: HTMLElement,
  code: string,
  destroyed: () => boolean,
): void {
  const art = loadedValueCheckArt();
  if (art) button.innerHTML = art(code);
  else
    void ensureValueCheckArt().then((late) => {
      if (late && !destroyed()) button.innerHTML = late(code);
    });
}
