// The phone island band's one height threshold: below it the panel
// covers the islet for the whole run instead of jumping mid-round.
// island-band.css carries the same number in its media query (CSS
// cannot import this); every script reader uses this constant, so the
// three can never drift apart.
export const ISLAND_BAND_MIN_HEIGHT = 839;
