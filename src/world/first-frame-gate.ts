/**
 * Holds the very first world frame until the scene's shaders have compiled
 * asynchronously, so opening the page reaches the child picker without the
 * synchronous shader-compile stall. The DOM (picker, play button, panels) is
 * never held: a child who taps play early enters at once, and the scene draws
 * as soon as compiling finishes. If compiling takes longer than the timeout
 * or fails, frames draw the old way. Only the first frame is gated; entering
 * a level later draws immediately.
 */
export interface FirstFrameGate {
  /** Draws through `draw` when the gate is open; returns whether it drew. */
  tryDraw(draw: () => void): boolean;
}

export function createFirstFrameGate(deps: {
  compile: () => Promise<unknown>;
  timeoutMs: number;
}): FirstFrameGate {
  let open = false;
  let started = false;
  const release = () => {
    open = true;
  };
  return {
    tryDraw(draw) {
      if (!started) {
        started = true;
        const timer = setTimeout(release, deps.timeoutMs);
        let compiling: Promise<unknown>;
        try {
          compiling = deps.compile();
        } catch {
          // Compiling threw before it could promise anything: draw the old way.
          clearTimeout(timer);
          release();
          draw();
          return true;
        }
        compiling.then(
          () => {
            clearTimeout(timer);
            release();
          },
          () => {
            clearTimeout(timer);
            release();
          },
        );
      }
      if (!open) return false;
      draw();
      return true;
    },
  };
}
