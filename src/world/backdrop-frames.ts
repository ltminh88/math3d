// On a tablet the English home leaves little more than the edges of the title screen's village in
// sight, for as long as a child looks for a stage there. The mill, the clouds and the slow turn go
// on, but only one frame in three draws them. Each of the others saves some 460 draw calls: a
// cooler tablet, and a page that scrolls without waiting for the scene behind it.

/** One drawn frame in so many: 20 a second on a 60 Hz screen. */
export const BACKDROP_EVERY = 3;

export class BackdropFrames {
  /** The very first frame is due at once: the shaders are compiled with it. */
  private sinceDrawn = BACKDROP_EVERY;

  /** Whether the village is drawn in this frame: always in full view, every third time behind a page. */
  due(behindPage: boolean): boolean {
    this.sinceDrawn += 1;
    if (behindPage && this.sinceDrawn < BACKDROP_EVERY) return false;
    this.sinceDrawn = 0;
    return true;
  }
}
