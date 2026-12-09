# Phase 5: book pack server (per book, per stage)

## Context links
- Parent: [plan.md](plan.md) (D8, Q8) · Depends on: Phase 0 (contract: stage ≤ book.stages, new
  kinds); real pack content after 1B + 2B (final stage numbers)
- Folds in (both still pending, superseded by this phase):
  [island phase 4](../261126-0700-english-island/phase-04-book-pack-function-deploy.md),
  [Look phase 6](../261126-2130-english-two-modes-look-island/phase-06-per-book-pack-function.md)
- Research: [researcher-01](research/researcher-01-engine-scaling-report.md) §4; island research 02 (Vercel)
- Docs: `docs/deployment-guide.md`, `public/vercel.json`, `vite.config.ts`

## Overview
- Date: 2026-11-30
- Description: build per-book packs from the local `English /` folder (reviewer only), emit one
  passphrase-gated Vercel function `/api/english-pack` into the deploy folder, serve items and
  per-stage image parts for stages 1–49 (CEC) and 1–52 (Look); verify on a preview with a dummy
  pack first. The game works fully without the pack.
- Priority: P2
- Implementation status: done (#151, #195, #206, #209; real packs: plan 261207-2100)
- Review status: n/a (reviewer-owned)
- Owner: reviewer only (Muses never open `English /`) · Effort: 1.5d

## Key Insights
- Client exists: `pack-client.ts` POSTs `{passphrase, part, stage?, book?}`; maps 401 →
  bad-passphrase, 503 → pack-unavailable; storage per `book.packKey` (`'current'` CEC, `'look'`).
- Primary: zero-config `api/english-pack.mjs` emitted into `.preview/deploy/`; fallback: Build
  Output API v3 `--prebuilt` (vercel.json ignored there → rewrites/headers in `config.json`).
- Hobby: 4.5 MB per response; images as compressed WebP, one part per stage per book.
- Verbatim book material lives only in the pack (local JSON inlined at emit time), never in git.

## Requirements
- Functional
  - `pack-handler.ts`: `POST` only; `book ∈ {cec, look}` (else 400); `part ∈ {items, images}`;
    `stage` integer 1..book.stages for images (else 400); `timingSafeEqual` against
    `process.env.ENGLISH_PACK_PASSPHRASE`; mismatch → delay then 401; env missing or book pack
    absent → 503; every response `Cache-Control: no-store`; never log the body.
  - `build-pack.mjs --book cec|look`: local source → local pack JSON keyed by stage (1..N), items
    validated by `isEnglishPack` (includes the 4 new kinds), images per stage < 4.5 MB asserted.
  - `check-overlap.mjs` per book: no sentence in `src/english/content/**` equals a pack sentence.
  - `emit-pack-function.mjs`: inlines present packs; fails if any static file in the deploy folder
    contains a pack string (leak scan).
  - `public/vercel.json` rewrite `/((?!api/).*)`; `vite.config.ts`
    `navigateFallbackDenylist: [/^\/api\//]`.
  - `ENGLISH_PACK_PASSPHRASE` (Production scope) set by the author on Vercel; never in repo/chat.
- Non-functional: function bundle size asserted; deploy command gains only the emit + overlap steps.

## Architecture
- `English /<book src>` → `build-pack.mjs --book` → local `pack-<book>.json` (git-ignored) →
  `check-overlap.mjs` → `emit-pack-function.mjs .preview/deploy` → `api/english-pack.mjs` →
  `vercel deploy .preview/deploy` → `POST /api/english-pack`.

## Related code files
- Create: `tools/english-pack/pack-handler.ts` (+ test), `build-pack.mjs`,
  `emit-pack-function.mjs`, `check-overlap.mjs`
- Modify: `public/vercel.json`, `vite.config.ts`, `.gitignore` (local pack JSONs)
- Never commit: `English /**`, generated `api/english-pack.mjs`, `pack-*.json`

## Implementation Steps
1. **Right after Phase 0:** dummy pack (own placeholder strings, both books) → preview deploy →
   curl with the bypass header: wrong passphrase 401; right 200; unknown book 400; stage 0/53 400;
   `GET /api/english-pack.mjs` does not leak source; SPA routes serve `index.html`; function in
   deploy log; preset "Other", no build command. Any failure → Build Output API fallback.
2. Handler + unit tests (timing-safe compare, delay, no-store, whitelist, 503 cases).
3. `build-pack.mjs` per book against final stage numbers (after 1B/2B), images per stage.
4. `check-overlap.mjs` per book; run against current content.
5. Emit + leak scan; preview with the real pack; unlock on a tablet: CEC stage 12 and Look stage 20
   play pack items; a device unlocked earlier keeps its CEC pack under `'current'`.
6. Production only on "deploy đi".

## Todo list
- [ ] Dummy-pack preview + curl checks + preset check
- [ ] Handler + tests
- [ ] build-pack per book, per stage images
- [ ] Overlap check per book
- [ ] Emit + leak scan; preview with real pack
- [ ] Prod deploy on "deploy đi"

## Success Criteria
- curl: 401 wrong, 200 right, 400 bad book/stage, 503 without env — for both books.
- Every image response < 4.5 MB; no static URL exposes pack data; SW precaches no `api/`.
- Game without passphrase: every stage 1–49 / 1–52 fully playable.

## Risk Assessment
- Source served statically under approach A. Mitigation: step 1 curl; fallback B.
- Brute force (no Hobby rate limit). Mitigation: failure delay; optional firewall rule.
- Pack sentence equals own sentence. Mitigation: overlap check blocks the deploy.

## Security Considerations
- Gated, not encrypted: passphrase holders and deploy access can read it (family use).
- Passphrase only in env + POST body; never URL, logs, repo or chat. `book`/`stage` whitelisted.

## Next steps
- Phase 6 documents the pack build, env var and deploy command.
