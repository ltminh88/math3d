// DESIGN TRY-OUT ONLY (not for a PR): places the player on the island path from
// URL params so the family can approve the look before any product code.
// ?tp=0.5&tscale=0.8&tavatar=girl&titems=avatar-gold-crown,avatar-butterfly-wings&tpath=8
import { Group, Mesh, MeshBasicMaterial, type Scene, SphereGeometry } from 'three';
import { cosmeticById } from '../../shop/cosmetic-catalog';
import { partsMesh } from '../../shop/vertex-color-parts';
import { buildGirlModel } from '../../world/characters-girl-model';
import { buildPlayerModel, PLAYER_ANCHORS } from '../../world/characters-milo-avatar';
import type { WorldBuildContext } from '../../world/world-build-context';

/** Bridge -> front shore -> east -> back shore -> west -> in to the flag. */
export const TRY_PATH: readonly (readonly [number, number])[] = [
  [-2, 5.5],
  [-2.2, 3.6],
  [-0.6, 3.95],
  [1.2, 3.75],
  [2.7, 2.9],
  [3.85, 0.9],
  [3.85, -1.2],
  [2.7, -3.15],
  [0.4, -3.65],
  [-1.6, -3.4],
  [-3.3, -2.1],
  [-3.8, 0.1],
  [-3.0, 2.1],
  [-1.5, 1.3],
  [-0.15, 0.15],
];

export function tryPathAt(fraction: number): [number, number] {
  const segs = TRY_PATH.slice(1).map((p, i) => {
    const a = TRY_PATH[i] as readonly [number, number];
    return Math.hypot(p[0] - a[0], p[1] - a[1]);
  });
  let d = Math.max(0, Math.min(1, fraction)) * segs.reduce((s, v) => s + v, 0);
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i] as number;
    if (d <= s) {
      const a = TRY_PATH[i] as readonly [number, number];
      const b = TRY_PATH[i + 1] as readonly [number, number];
      const t = s === 0 ? 0 : d / s;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    d -= s;
  }
  return [...(TRY_PATH.at(-1) as readonly [number, number])] as [number, number];
}

export function tryPlayerGroup(avatar: string, itemIds: readonly string[]): Group {
  const player = new Group();
  const ctx: WorldBuildContext = {
    scene: undefined as never,
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
  };
  if (avatar === 'girl') buildGirlModel(ctx, player);
  else buildPlayerModel(ctx, player);
  for (const id of itemIds) {
    const item = cosmeticById(id);
    if (!item || item.anchor === 'ground') continue;
    const mesh = partsMesh(`cosmetic:${item.id}`, item.buildParts());
    mesh.position.set(...PLAYER_ANCHORS[item.anchor]);
    player.add(mesh);
  }
  return player;
}

export function addDesignTryPlayer(scene: Scene): void {
  const q = new URLSearchParams(location.search);
  if (!q.has('tp')) return;
  if (q.has('tband') && !document.getElementById('try-band-css')) {
    const style = document.createElement('style');
    style.id = 'try-band-css';
    style.textContent = `@media (max-width: 760px) {
      .island-panel.english-panel--asking { top: 348px !important; }
      .island-guide { font-size: 11px; }
    }`;
    document.head.appendChild(style);
  }
  const stops = Number(q.get('tpath') ?? 0);
  if (stops > 0) {
    const dot = new SphereGeometry(0.14, 12, 8);
    const small = new SphereGeometry(0.05, 8, 6);
    const gold = new MeshBasicMaterial({ color: 0xe08a00 });
    const pale = new MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i <= 140; i++) {
      const [x, z] = tryPathAt(i / 140);
      const m = new Mesh(small, pale);
      m.position.set(x, 0.22, z);
      scene.add(m);
    }
    for (let k = 0; k <= stops; k++) {
      const [x, z] = tryPathAt(k / stops);
      const m = new Mesh(dot, gold);
      m.position.set(x, 0.3, z);
      scene.add(m);
    }
  }
  const player = tryPlayerGroup(
    q.get('tavatar') ?? 'girl',
    (q.get('titems') ?? '').split(',').filter(Boolean),
  );
  const [x, z] = tryPathAt(Number(q.get('tp')));
  player.position.set(x, 0.16, z);
  player.scale.setScalar(Number(q.get('tscale') ?? 0.8));
  // Idle at a stop: turned to the camera, so the child sees the face and outfit.
  player.rotation.y = Number(q.get('tface') ?? 0.12);
  player.traverse((o) => {
    o.castShadow = false;
  });
  scene.add(player);
  // Optional second figure for the scale comparison shot.
  if (q.has('tp2')) {
    const other = tryPlayerGroup(q.get('tavatar') ?? 'girl', []);
    const [x2, z2] = tryPathAt(Number(q.get('tp2')));
    other.position.set(x2, 0.16, z2);
    other.scale.setScalar(Number(q.get('tscale2') ?? 1));
    other.rotation.y = 0.12;
    scene.add(other);
  }
}
