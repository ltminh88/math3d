// River hint gate: the bridge hint shows once per stuck episode, however long
// the key is held. A new episode starts only after a short stretch with no
// stuck frame, so a brief release does not show it again.
const EPISODE_RESET_MS = 2_000;

/** Returns true exactly when the hint should show for this frame. */
export function createRiverHintGate(): (stuck: boolean, nowMs: number) => boolean {
  let lastStuckAt = Number.NEGATIVE_INFINITY;
  return (stuck, nowMs) => {
    if (!stuck) return false;
    const freshEpisode = nowMs - lastStuckAt > EPISODE_RESET_MS;
    lastStuckAt = nowMs;
    return freshEpisode;
  };
}
