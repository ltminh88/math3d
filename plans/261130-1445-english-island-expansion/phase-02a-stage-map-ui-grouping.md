# Phase 2A: stage map UI grouping

## Context links
- Parent: [plan.md](plan.md) (D2, D7) · Depends on: [Phase 1A](phase-01a-stage-engine-gate-review.md)
- Research: [researcher-01](research/researcher-01-engine-scaling-report.md) §1 (home cards, map overlay)
- Docs: `docs/code-standards.md` (tap-usable, ≥ 44 px, tablet projects)

## Overview
- Date: 2026-11-30
- Description: 49–52 stages must fit the English home (mode 1) and the map overlay replay list
  (normal play) on a phone and an iPad: stages grouped by block, the current block open, others
  collapsed, vertical scroll, lock hint for the 2-star gate.
- Priority: P1 (1B/2B may not append stages before this merges)
- Implementation status: done (#130)
- Review status: pending
- Owner: lane A muse-88 · Effort: 1.5d

## Key Insights
- `english-home-stage-cards.ts` renders one card per `book.stageNames` (41 lines today);
  `map-overlay.ts` (191 lines) renders one replay button per stage — needs its own module.
- Block starts come from the stage plan (main chunk); block titles from the book (home) or a
  generic "Khối n" (map overlay, no content import).
- Stage status already comes from `stageStatus` (Phase 0 gate), so the UI only renders it.

## Requirements
- Functional
  - Shared pure helper `levels/shared/stage-blocks.ts`: `groupStages(stages, blockStarts,
    progress)` → blocks with `{from, to, passed, stars, open}`; current block = block of `nextStage`.
  - Home (mode 1): block header (title, "n/m chặng", stars), expand/collapse by tap, current block
    open on load and scrolled into view; card states: passed (stars), next (highlight), open,
    locked with hint "Cần 2 ⭐ ở chặng trước" (only for gate ≥ 9).
  - Map overlay replay list: same grouping in a new `ui/map-stage-list.ts`, scroll container,
    max height to the viewport; locked stages not tappable.
  - Legacy stages 1–8 form block 0 "Bảng chữ cái" (CEC) / "Ôn nhanh" (Look) on the home.
  - All strings via `defineStrings` (vi source, en).
- Non-functional: targets ≥ 44 px; no horizontal scroll at 360 px; scroll uses native overflow
  (`-webkit-overflow-scrolling` not needed); `prefers-reduced-motion` respected for expand.

## Architecture
```
<id>-stage-plan.ts (BLOCK_STARTS) ─┐
level-stages.ts (stageStatus)     ─┴→ shared/stage-blocks.ts (pure, tested)
   → ui/english/english-home-stage-cards.ts (+ english-home-stage-block.ts)
   → ui/map-stage-list.ts ← ui/map-overlay.ts
```

## Related code files
- Create: `src/levels/shared/stage-blocks.ts` (+ test), `src/ui/english/english-home-stage-block.ts`,
  `src/ui/map-stage-list.ts` (+ css section), `tests/e2e/english-stage-map.spec.ts`
- Modify: `src/ui/english/english-home-stage-cards.ts` (+ test), `english-home.css`,
  `english-home-strings.ts`, `src/ui/map-overlay.ts`, `tests/e2e/english-mode.spec.ts`
- Do not touch: stage plans (1A, then 1B/2B), content, `quest-stage-line.ts` (already n/m)

## Implementation Steps
1. Branch `muse-88/english-stage-map` after 1A merges.
2. `stage-blocks.ts` + tests (legacy block, gate lock, grandfather-open, current block).
3. Home cards grouped; expand/collapse; scroll current into view.
4. Map overlay: extract the stage list into `map-stage-list.ts`; grouped + scroll.
5. E2E seeds progress through the test hook on the real 8-stage content (no fake content);
   `groupStages` unit tests cover 49/52 stages. 1B/2B extend `english-stage-map.spec.ts` with the
   real counts in their append PRs.
6. Check on 4 Playwright projects: tablet portrait/landscape scroll by `tap()` on block headers.
7. Gates; PR with `parity-change` (home + map overlay shots).

## Todo list
- [ ] `stage-blocks.ts` + tests
- [ ] Home grouped cards + strings
- [ ] Map overlay stage list module
- [ ] E2E on 4 projects; parity shots
- [ ] PR

## Success Criteria
- 49 and 52 stages render with no horizontal scroll at 360 px and 1024 px; the next stage is
  visible without scrolling after load.
- Locked stages show the hint and cannot start a run; legacy stages show today's states.
- `map-overlay.ts` < 200 lines after the extraction.

## Risk Assessment
- Too many taps for a child to reach the next stage. Mitigation: current block auto-open and a
  big "Chơi chặng n" button kept on top.
- Parity churn. Mitigation: one PR with the shot update, reviewer recaptures.

## Security Considerations
- None (render only).

## Next steps
- 1B/2B append stages and extend the stage-map e2e; 6 updates parity docs.
