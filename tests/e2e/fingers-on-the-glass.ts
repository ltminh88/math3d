// Fingers made of single touches, the way Playwright makes its own taps. Chrome's ready-made ones
// (`Input.synthesizeScrollGesture`, `…PinchGesture`) take another way in, and on GitHub's machines
// nothing of them arrives: a list never scrolled there, and two fingers never enlarged a page that
// could be enlarged.
import type { CDPSession } from '@playwright/test';

export interface Spot {
  x: number;
  y: number;
}

/** On its way a finger is seen this often: Chrome takes one long step for a slip. */
const STEPS = [1, 2, 3, 4, 5, 6, 7, 8];

/** One finger comes down at `from`, moves `far` px down the glass (up when negative) and lifts. */
export async function slideFinger(cdp: CDPSession, from: Spot, far: number): Promise<void> {
  const finger = (share: number) => [{ x: from.x, y: from.y + far * share, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: finger(0) });
  for (const step of STEPS) {
    const touchPoints = finger(step / STEPS.length);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

/** Two fingers come down side by side around `middle` and move 90 px apart, each to its side. */
export async function spreadTwoFingers(cdp: CDPSession, middle: Spot): Promise<void> {
  const fingers = (share: number) => [
    { x: middle.x - 20 - 90 * share, y: middle.y, id: 1 },
    { x: middle.x + 20 + 90 * share, y: middle.y, id: 2 },
  ];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(0) });
  for (const step of STEPS) {
    const touchPoints = fingers(step / STEPS.length);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
