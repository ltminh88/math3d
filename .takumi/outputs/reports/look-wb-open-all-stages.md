# LOOK workbook: content fixes + open all 21 stages

Branch `reviewer/look-wb-open-all-stages` from `origin/main` @ c38bde6f. Local commits only (not
pushed). Source review: `review-look-wb-stages-4-21.md` (B1–B4, N1, N2, N6). Owner decision:
Telegram Q26 = "A" (open all 21; each keeps its 2★ LOOK prerequisite).

## Fixes, each with a test seen red first

| Fix | Change | Test (red before → green after) |
|---|---|---|
| B1 picture fill shows a word its picture does not show (head 🙂, kitchen 🍳, garden) | `picture-fill-item.ts`: `pictureFillSentences` keeps only answers that pass `clearOnBoard` | `picture-fill-item-one-true-option.test.ts` "the answer is a word whose picture shows it": red with 75 bad items (u5 head, u6 kitchen/garden), green after |
| B2 "house" offered when the answer is a room | `picture-fill-item.ts`: `PLACES_WITHIN.house = kitchen, bedroom, bathroom, living room`; a place that holds the answer is never a wrong option | same file, "never offers house when the answer is a room": red with 21 items, green after |
| B3 + N1 + N2 look-alike boards | `LOOK_ALIKE_FAMILIES` += `['pants','jeans']`, `['dress','skirt']`, `['hand','finger','thumb']` | `look-wb-look-alike-pictures.test.ts` (independent picture check, never reads the families): added 👖~jeans svg, 👗~skirt svg, ✋/👆/thumb svg pairs. Red: 62 leaks (👆~svg 14, 👆~✋ 10, svg~👖 6, 👗~svg 4 …); green after |
| B4 untaught "giraffe" | match sentence `zoo` → "We go to the zoo." New Kokoro clip `we-go-to-the-zoo-33defb07.mp3`; orphan `there-s-a-giraffe-at-the-zoo-bc40eb44.mp3` + its `clips-look.json` entry removed; `items-look.json` + `audio-map-look-sentences.ts` regenerated | New `look-wb-sentence-words.test.ts`: every match sentence, builder sentence and picture-story line uses only words taught by its `minStage` or an allow-listed everyday word. Red: `giraffe`, `there's` at stage 11; green after |
| N6 "gay" in word-search filler | `word-search-blocklist.ts` (slurs/taunts line) += `gay` | `word-search-grid-safety.test.ts` `MUST_BLOCK` += `gay`: red (blocklist lacks it; 20 grids at 2000 seeds, e.g. stage 4 seeds 38, 146, 222), green after |

### B4 allow-lists (`src/english/content/look-wb/look-wb-sentence-words.ts`)

Measured, not guessed: the exact non-bank words the sentences use today.

- `EVERYDAY_WORDS_STAGES_2_3` (precedent of opened stages 2–3, allowed at every stage): i, we, my,
  our, a, the, this, is, and, in, with, very, have, write, cut, use, read, open, carry, need,
  play, kick, hug, ride, long, new, fast, sky.
- `EVERYDAY_WORDS_LATER_STAGES` (allowed only from stage 4; these are the review's "owner call"
  words plus glue words): she, he, an, are, to, at, on, for, out, after, together, every, see, go,
  like, likes, love, say, help, wash, wave, hear, smell, sit, close, look, take, make, please, wait,
  can, feed, pet, put, wear, drink, want, find, catch, give, kind, sick, warm, slow, wall, people,
  today, winter, day, dinner, party, home.
- A third test keeps both lists tight: every listed word must really be used in its stage range.
- The existing vocabulary tests (bank-word gate, `minStage` checks) are unchanged.

## Opening all 21 stages

`LOOK_WB_READY_STAGES` = stages 1–21 (comment updated). The 2★ LOOK prerequisite is untouched.
Tests that pinned {1, 2, 3} / "Sắp ra mắt", changed as the owner decision requires:

- `src/english/content/look-wb/look-wb-stage-scripts.test.ts`: "owner opened exactly stages 1–3"
  → "owner opened all 21 stages".
- `src/levels/look-wb/look-wb-readiness.test.ts`: `OPEN` = 1–21; production + override now checks
  stages 0–22 equal the table (the override can no longer change anything for 1–21); the
  `override: 'yes'` case now expects stage 4 ready.
- `src/levels/look-wb/look-wb-stage-plan.test.ts`: `prereq(4, LOOK 17 at 2★)` true (was false),
  added 1★ false and stage 21 at LOOK 52; `stageLockedHint(4)` = "Qua chặng 17 của LOOK để mở"
  (was "Sắp ra mắt"), plus stage 21 → 52.
- `src/levels/shared/stage-entry-block.test.ts`: the "not ready → Sắp ra mắt" test now checks
  stages 4 and 21 open from their LOOK stage (and stay locked at 16 / 51 LOOK stages);
  `gateStageSuffix` after stages 1–3 done = "Chặng 4/21".
- `src/ui/map-stage-list.test.ts`: 18 × "Sắp ra mắt" → LOOK 17 / 52 hints and no "Sắp ra mắt".
- `tests/e2e/english-look-wb.spec.ts`: header comment; real-readiness test now expects row 4
  "Qua chặng 17 của LOOK để mở", row 21 "Qua chặng 52 …", no "Sắp ra mắt" in the list.
- `docs/project-changelog.md`: new 2026-12-06 entry.

## Commands and exit codes

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0 (10 warnings, all in files I did not touch, e.g. `tests/e2e/lesson-practice.spec.ts:698`) |
| `npx vitest run src/english src/levels/look-wb src/ui/english tools/english-audio` | 82 files, 722 tests passed, exit 0 |
| `npx vitest run` (full) | 426 files, 3459 passed / 4 skipped, exit 0 (an earlier loaded run timed out two slow look-wb tests; rerun alone they passed) |
| `npx playwright test tests/e2e/english-look-wb --project=desktop-chromium` (own server, port 4733, `CI=1`) | 16 specs: 12 passed, 3 flaky, 1 failed, exit 1. All 4 were 240 s timeouts while load average was 35–67 (other agents' e2e runs) |
| Rerun of those 4 specs (number-pictures, sentence-builder, sentence-match, spell), `--workers=1` | 4 passed, exit 0 |

A first e2e run on port 4391 was invalid: Playwright reused another worktree's `vite preview`
server on that port (`reuseExistingServer`), so it tested someone else's build. It is not counted.

Kokoro clip: venv `/tmp/kk-venv-wb` built with uv, `collect-items.ts --book look` (1102 texts),
`generate-clips.mjs --book look` → 1 clip generated, 118 reused; venv deleted afterwards.

## Not done / open

- Owner calls from the review left as they are: reading distractors `cup` (stage 13) and `lion`
  (stage 21) from LOOK reading texts; the later-stage everyday words are allow-listed, not
  rewritten. Nits N3, N4, N5, N7, N8, N9 untouched.
- The sentence-word check covers match, builder and story lines; true/false templates and LOOK
  reading texts are not in it.
