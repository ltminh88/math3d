# Phase 6: parity + docs

## Context links
- Parent: [plan.md](plan.md) · Depends on: all phases (docs for each part may land as it merges)
- Docs: `docs/code-standards.md`, `docs/recovery-notes.md`, `docs/deployment-guide.md`,
  `docs/project-changelog.md`, `docs/development-roadmap.md`

## Overview
- Date: 2026-11-30
- Description: recapture parity shots touched by 2A/3A/3B, write the new stage model, gate,
  M3D7, kinds, tracing rule and pack build into the docs; close the folded-in phases of the
  two earlier English plans.
- Priority: P2
- Implementation status: done (parity recaptured; docs in the docs-sync PR)
- Review status: n/a (reviewer-owned)
- Owner: reviewer · Effort: 0.5d

## Key Insights
- Parity recapture happens per PR with `parity-change`; this phase checks the whole set once
  after the last merge.
- Two earlier plans list the pack phases as pending; mark them "folded into
  261130-1445 phase 5" instead of done.

## Requirements
- Functional
  - `code-standards.md`: stage model gains `legacyStages`/`unlockStars` (D2) + grandfather;
    per-stage rounds; spaced review slots; new kinds + tracing tap alternative; save codes
    "export writes M3D7".
  - `recovery-notes.md`: M3D7 format (= M3D6, stage-star cap 64) and old-build behaviour.
  - `deployment-guide.md`: pack build/emit/overlap steps, env var name, curl checks.
  - Changelog + roadmap entries; `AUDIO-CREDITS.md` checked.
  - Earlier plans: island phase 4 and Look phase 6 marked folded; Look phase 5 marked done (R176).
- Non-functional: docs only quote unit titles, counts and single words — no book text.

## Architecture
- n/a (docs + parity shots).

## Related code files
- Modify: `docs/code-standards.md`, `docs/recovery-notes.md`, `docs/deployment-guide.md`,
  `docs/project-changelog.md`, `docs/development-roadmap.md`, parity shot baselines,
  `plans/261126-0700-english-island/plan.md`, `plans/261126-2130-english-two-modes-look-island/plan.md`
- Create / delete: none

## Implementation Steps
1. After the last merge: full gates + parity run on 4 projects; recapture changed shots.
2. Update the docs above; check links and dates.
3. Update the two earlier plans' phase tables.
4. PR `docs: english island expansion`.

## Todo list
- [ ] Full parity run + recapture
- [ ] Docs updated
- [ ] Earlier plans reconciled
- [ ] PR

## Success Criteria
- Docs describe the shipped behaviour (reviewer reads code vs doc); parity green.
- `grep -rn "/8" src/levels src/ui/english` empty; no doc mentions an 8-stage cap as current.

## Risk Assessment
- Docs lag behind late tuning (tracing constants). Mitigation: docs point to the constant names,
  not values.

## Security Considerations
- No passphrase or pack content in docs; env var name only.

## Next steps
- Post-ship: author feedback on pace (rounds, gate) → tune constants in a follow-up.
