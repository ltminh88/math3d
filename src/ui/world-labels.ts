// DOM labels pinned to world points (VLM, bridge, level gates, regions, the west-bank signpost)
// and the current-area badge/toast.
import { Vector3 } from 'three';
import { areaAt, isAreaUnlocked } from '../config/expansion-region-lookup';
import { tx } from '../config/expansion-region-strings';
import { EXPANSION_SIGNPOSTS, LABELED_SIGNPOST_ID } from '../config/expansion-signposts';
import { getLegacyLanguage } from '../i18n/legacy-translator';
import { visibleLevelGates } from '../levels/shared/visible-level-gates';
import { areaText } from '../map/area-display-text';
import { LABELED_REGIONS } from './dom-template';
import { gameState, getWorld } from './game-state';
import { IN_PLACE, type Shift, stepAside, withMark } from './guide-sign-steps-aside';
import { byId } from './icons';
import { rememberCurrentArea } from './last-area-game-hooks';
import { showToast } from './toast-and-persist';
import {
  ABOVE,
  BELOW,
  type Box,
  type LabelOffset,
  type LabelOverlapState,
  labelBox,
  nextOverlapState,
} from './world-label-box';
import { ensureHudWatchers, getBlockerBoxes, labelSize, viewportSize } from './world-label-layout';

const VLM_LABEL_AT = new Vector3(-3, 3.5, 1.5);
const BRIDGE_LABEL_AT = new Vector3(7, 0.8, 0);
/** Gate labels float just above the gate sign. */
const GATE_LABEL_HEIGHT = 4.6;
const SIGNPOST_POSITION = EXPANSION_SIGNPOSTS.find((p) => p.id === LABELED_SIGNPOST_ID)?.position;
/** The signpost label floats over the pole cap (4.9). */
const SIGNPOST_LABEL_AT = new Vector3(SIGNPOST_POSITION?.[0], 5.6, SIGNPOST_POSITION?.[1]);

let signpostLabel: HTMLElement | undefined;

/**
 * The floating "Hang Đố Vui" label over the west-bank signpost (created on first use, after the
 * bridge label: the recovered shell template stays verbatim). Locked look until the bridge quest.
 */
function signpostLabelElement(): HTMLElement {
  if (!signpostLabel) {
    signpostLabel = document.createElement('div');
    signpostLabel.id = 'signpost-label';
    signpostLabel.className = 'world-label landmark region-label';
    signpostLabel.innerHTML = '<span class="region-icon"></span><strong></strong><small></small>';
    (signpostLabel.querySelector('strong') as HTMLElement).textContent = tx('caveName');
    (signpostLabel.querySelector('small') as HTMLElement).textContent = tx('signpostHint');
    byId('bridge-label').after(signpostLabel);
  }
  const locked = !gameState.progress.questComplete;
  if (signpostLabel.classList.contains('locked') !== locked || !signpostLabel.dataset.icon) {
    signpostLabel.classList.toggle('locked', locked);
    signpostLabel.dataset.icon = locked ? '🔒' : '🧩';
    (signpostLabel.querySelector('.region-icon') as HTMLElement).textContent =
      signpostLabel.dataset.icon;
  }
  return signpostLabel;
}

/** While the quest card is open the child reads there, and VLM's sign waits under it. */
const questCardFolded = () => byId('quest-card').classList.contains('collapsed');

/** Per-label overlap state from the previous frame, kept in the pure tracker. */
const overlapState = new WeakMap<HTMLElement, LabelOverlapState>();

interface LabelDecision {
  label: HTMLElement;
  hidden: boolean;
  transform: string;
  opacity: number;
  movedAside: boolean;
}

/**
 * Where `label` goes this frame, from cached boxes only (no layout reads): its screen
 * box, whether HUD overlap hides it (with hysteresis), and its distance fade.
 * A label given the boxes of the `others` never hides for HUD overlap — the VLM label is
 * the quest marker ("!") and the tap-to-talk button, so losing it on a phone leaves
 * the child with no way to find VLM. It still hides when paused or out of view.
 */
function labelDecision(
  label: HTMLElement,
  at: Vector3,
  offset: LabelOffset,
  hide: boolean,
  blockers: readonly Box[],
  others?: readonly Box[],
): LabelDecision {
  const projected = getWorld().project(at);
  const opacity = Math.max(0, Math.min(1, 1 - (projected.distance - 70) / 70));
  const prev = overlapState.get(label);
  // Off-screen or behind the camera, the projected coordinates are meaningless, so
  // the hysteresis state is left alone instead of being overwritten with a guess.
  let covered = false;
  let aside: Shift = IN_PLACE;
  if (projected.visible) {
    const box = labelBox({ x: projected.x, y: projected.y }, labelSize(label), offset);
    const next = nextOverlapState(prev, box, blockers, !!others);
    covered = next.hidden;
    overlapState.set(label, next);
    if (others && questCardFolded())
      aside = stepAside(withMark(box), blockers, viewportSize(), others, next.stillFrames);
  }
  const lift = offset.liftPx === 0 ? '' : ` translateY(${offset.liftPx}px)`;
  const movedAside = aside.dx !== 0 || aside.dy !== 0;
  const nudge = movedAside ? ` translate(${aside.dx}px,${aside.dy}px)` : '';
  return {
    label,
    hidden: hide || !projected.visible || opacity <= 0 || covered,
    transform: `translate(${projected.x}px,${projected.y}px) translate(${offset.dx * 100}%,${offset.dy * 100}%)${lift}${nudge}`,
    opacity,
    movedAside,
  };
}

/**
 * Repositions every floating label (all hidden while the world is paused). Reads every
 * decision first, then writes them all, so no layout read is interleaved with a write.
 */
export function projectWorldLabels(): void {
  ensureHudWatchers();
  const paused = getWorld().paused;
  const blockers = getBlockerBoxes();
  const decisions: LabelDecision[] = [];
  decisions.push(labelDecision(byId('bridge-label'), BRIDGE_LABEL_AT, BELOW, paused, blockers));
  for (const gate of visibleLevelGates()) {
    decisions.push(
      labelDecision(
        byId(`gate-${gate.levelId}-label`),
        new Vector3(gate.position[0], GATE_LABEL_HEIGHT, gate.position[1]),
        // The garden gate stands inside the small garden region, so at the opening view its
        // label lands on the region label (measured overlap 3828 px² on mobile-pixel,
        // 6732 px² on desktop-chromium, both in English mode). Lift it one label height so
        // both labels read; the other gates stand clear of their region labels.
        gate.levelId === 'garden' ? { dx: -0.5, dy: -1, liftPx: -56 } : ABOVE,
        paused,
        blockers,
      ),
    );
  }
  for (const region of LABELED_REGIONS) {
    decisions.push(
      labelDecision(
        byId(`${region.id}-label`),
        new Vector3(region.center[0], region.labelHeight, region.center[1]),
        ABOVE,
        paused,
        blockers,
      ),
    );
  }
  decisions.push(labelDecision(signpostLabelElement(), SIGNPOST_LABEL_AT, ABOVE, paused, blockers));
  // VLM's sign comes last: when it steps aside it looks for a place where no other sign stands.
  const others = decisions.flatMap((d) => (!d.hidden && overlapState.get(d.label)?.lastBox) || []);
  decisions.push(labelDecision(byId('milo-label'), VLM_LABEL_AT, ABOVE, paused, blockers, others));
  for (const d of decisions) {
    d.label.hidden = d.hidden;
    if (!d.hidden) {
      d.label.style.transform = d.transform;
      d.label.style.opacity = String(d.opacity);
      d.label.classList.toggle('moved-aside', d.movedAside);
    }
  }
}

/**
 * Updates the area badge when the player enters another region (replaying the `arrive`
 * animation) and welcomes them to unlocked regions beyond the village and garden.
 */
export function updateCurrentArea(): void {
  const world = getWorld();
  const position = world.player.position;
  const region = areaAt(position.x, position.z);
  if (region.id === gameState.currentRegionId) return;
  const firstCheck = gameState.currentRegionId === '';
  gameState.currentRegionId = region.id;
  rememberCurrentArea(region.id);
  byId('area-icon').textContent = region.icon;
  byId('area-name').textContent = areaText(region, 'name');
  byId('area-sub').textContent = areaText(region, 'subtitle');
  const badge = byId('area-label');
  badge.classList.remove('arrive');
  void badge.offsetWidth;
  badge.classList.add('arrive');
  if (
    !firstCheck &&
    world.active &&
    region.id !== 'village' &&
    region.id !== 'garden' &&
    isAreaUnlocked(region, gameState.progress.questComplete)
  ) {
    showToast(
      getLegacyLanguage() === 'vi'
        ? `Chào mừng đến ${region.name}!`
        : `Welcome to ${areaText(region, 'name')}!`,
    );
  }
}
