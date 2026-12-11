// DESIGN TRY-OUT ONLY (not for a PR): a character preview frame in the shop's
// avatar tab, from URL params, so the family can approve where it sits.
// ?tshop=1&tavatar=girl&titems=avatar-gold-crown,avatar-butterfly-wings
import {
  Color,
  CylinderGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { tryPlayerGroup } from '../levels/island/design-try-player';

const CSS = `
dialog:has(.try-shop-body) { width: min(880px, calc(100vw - 28px)); }
.try-shop-body { display: flex; gap: 16px; align-items: flex-start; }
.try-preview {
  position: sticky; top: 0; flex: 0 0 248px; height: 368px; z-index: 3;
  border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line);
  background: #dff3f0;
}
.try-preview canvas { display: block; width: 100%; height: 100%; }
.try-preview-name {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 8px 10px;
  font-weight: 800; font-size: 14px; text-align: center; color: var(--ink);
  background: color-mix(in srgb, var(--paper) 86%, transparent);
}
.try-shop-body .shop-items { flex: 1 1 auto; min-width: 0; }
@media (max-height: 700px) and (min-width: 720px) {
  .try-preview { flex-basis: 216px; height: 300px; }
}
@media (max-width: 719px) {
  .try-shop-body { flex-direction: column; }
  .try-preview { flex: none; width: 100%; height: 196px; }
  .try-shop-body .shop-items { width: 100%; }
}
`;

export function addDesignTryShopPreview(panel: HTMLElement, tab: string): void {
  const q = new URLSearchParams(location.search);
  if (!q.has('tshop') || tab !== 'avatar-outfit') return;
  const items = panel.querySelector<HTMLElement>('#shop-items');
  if (!items) return;
  if (!document.getElementById('try-shop-css')) {
    const style = document.createElement('style');
    style.id = 'try-shop-css';
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  const body = document.createElement('div');
  body.className = 'try-shop-body';
  items.replaceWith(body);
  const frame = document.createElement('div');
  frame.className = 'try-preview';
  frame.setAttribute('aria-hidden', 'true');
  const label = document.createElement('div');
  label.className = 'try-preview-name';
  label.textContent = q.get('tlabel') ?? 'Đang mặc thử';
  body.append(frame, items);
  frame.appendChild(label);

  const scene = new Scene();
  scene.background = new Color(0xdff3f0);
  scene.add(new HemisphereLight(0xf2f6ff, 0x8a7a5a, 1.15));
  const key = new DirectionalLight(0xfff2d8, 1.25);
  key.position.set(-4, 7, 6);
  scene.add(key, key.target);
  const sand = new Mesh(
    new CylinderGeometry(1.55, 1.55, 0.14, 28),
    new MeshStandardMaterial({ color: 0xe8d29a, roughness: 1, flatShading: true }),
  );
  sand.position.y = -0.07;
  scene.add(sand);
  const player = tryPlayerGroup(
    q.get('tavatar') ?? 'girl',
    (q.get('titems') ?? '').split(',').filter(Boolean),
  );
  // Three-quarter view: face, dress and the back item all read at once.
  player.rotation.y = 0.55;
  scene.add(player);

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  frame.prepend(renderer.domElement);
  const draw = (): void => {
    const w = frame.clientWidth || 248;
    const h = frame.clientHeight || 368;
    renderer.setSize(w, h, false);
    const camera = new PerspectiveCamera(34, w / h, 0.1, 40);
    // Fit the whole figure (2.1 + a hat) whatever shape the frame takes.
    const fit = 1.55 / Math.tan((34 * Math.PI) / 360);
    camera.position.set(0.6, 1.5, Math.max(fit, fit / (w / h) / 1.4));
    camera.lookAt(0, 1.08, 0);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(draw);
  setTimeout(draw, 350);
}
