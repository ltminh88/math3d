// The room the field's equation label keeps under the plot, and how far the
// camera steps back so the label ends above the panel.
/** Room under the plot's front edge for the equation label hanging below it (CSS px). */
export const LABEL_PX = 56;

/**
 * Where the framed plot ends. The equation label under the plot keeps its room
 * above the panel, and the plot takes what is left: a tall panel (a hint open,
 * the round solved) makes the plot smaller, never slides the label under the
 * panel or out of sight. Only where that would leave the plot next to nothing
 * does it take a quarter of the height whatever the panel leaves, so that there
 * is a plot at all.
 */
export function fieldPlotBottom(
  height: number,
  viewTop: number,
  top: number,
  panelTop: number,
  plot: boolean,
): { bottom: number; labelRoom: number } {
  const share = (part: number) => viewTop + height * part;
  const labelRoom = panelTop - LABEL_PX;
  const bottom = plot
    ? labelRoom - top >= 72
      ? labelRoom
      : Math.max(labelRoom, Math.min(share(0.25), Math.max(panelTop, share(0.12))))
    : Math.max(panelTop, share(0.25));
  return { bottom, labelRoom };
}

/**
 * The label hangs under the middle of the front edge, which perspective draws
 * lower than the box's corners the fit checks: on a phone with a tall panel it
 * still slid under it, or out of sight. The camera steps back until the label
 * ends above the panel; the rows compress towards the middle, so none goes
 * under the guide card. `labelEnds` says where the label ends at a distance.
 */
export function distanceForEquationLabel(
  away: number,
  panelTop: number,
  labelEnds: (distance: number) => number,
): number {
  if (labelEnds(away) <= panelTop) return away;
  let near = away;
  let back = away * 3;
  for (let i = 0; i < 24; i++) {
    const mid = (near + back) / 2;
    if (labelEnds(mid) <= panelTop) back = mid;
    else near = mid;
  }
  return back;
}
