// The pointer stream of a scene. A finger that rests elsewhere on the page makes every later finger
// "not primary" for the browser; the scene must hear it all the same.
import { beforeEach, describe, expect, it } from 'vitest';
import { PointerInput } from './pointer-input';

type Ear = (event: unknown) => void;

class FakeScene {
  style: { touchAction?: string } = {};
  private readonly ears = new Map<string, Ear>();
  addEventListener(type: string, ear: Ear): void {
    this.ears.set(type, ear);
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 200, height: 100 };
  }
  setPointerCapture(): void {}
  send(type: string, pointerId: number, more: object = {}): void {
    const at = { clientX: 50, clientY: 50, button: 0, pointerType: 'touch', isPrimary: true };
    this.ears.get(type)?.({ pointerId, ...at, ...more });
  }
}

let scene: FakeScene;
let heard: string[];
beforeEach(() => {
  scene = new FakeScene();
  heard = [];
  const input = new PointerInput(scene as unknown as HTMLElement);
  input.events.on(({ phase, pointerId }) => heard.push(`${phase} ${pointerId}`));
});

describe('the pointer stream of a scene', () => {
  it('hears a finger that comes while another rests elsewhere on the page', () => {
    const beside = { isPrimary: false };
    scene.send('pointerdown', 7, beside);
    scene.send('pointermove', 7, beside);
    scene.send('pointerup', 7, beside);
    expect(heard).toEqual(['down 7', 'move 7', 'up 7']);
  });

  it('follows one finger at a time, and never the one that came second', () => {
    scene.send('pointerdown', 1);
    scene.send('pointerdown', 2, { isPrimary: false });
    scene.send('pointermove', 2, { isPrimary: false });
    scene.send('pointerup', 1);
    scene.send('pointermove', 2, { isPrimary: false });
    scene.send('pointerup', 2, { isPrimary: false });
    expect(heard).toEqual(['down 1', 'up 1']);
  });
});
