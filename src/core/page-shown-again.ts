/**
 * Calls back whenever the page is seen again after another app or tab was in front. A browser may
 * have dropped the picture of a canvas meanwhile, so a scene that is not drawn all the time owes
 * a new one. Returns the function that stops the watch.
 */
export function watchPageShownAgain(onShown: () => void): () => void {
  const report = () => {
    if (document.visibilityState === 'visible') onShown();
  };
  document.addEventListener('visibilitychange', report);
  return () => document.removeEventListener('visibilitychange', report);
}
