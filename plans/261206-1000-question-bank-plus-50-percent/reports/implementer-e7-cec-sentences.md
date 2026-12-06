# Implementer report — E7 CEC sentences

Branch `reviewer/e7-cec-sentences`, on `origin/main` `1720bfd9`. Local commit only, not pushed.

## Change
- `src/english/content/patterns.ts`: every pattern 6 → 9 sentences (+21). Header comment `≥ 6` → `≥ 9`.
- `src/english/content/cec-review-sentences.ts`: every review template 4 → 6 sentences (+6). Header comment `4 distinct` → `≥ 6 distinct`.
- Letter sentences untouched (Q38). Generators, rewards, word bank untouched.
- 30 new Kokoro clips (21 pattern + 3 what-is Q+A + 6 review), `public/english-audio/` root, 264 KB total. `audio-map.ts`, `clips.json`, `items.json` regenerated with `--book cec`.

## New sentences
| Pattern / template | Stage(s) | New sentences (blank = last word) |
|---|---|---|
| this-is | 1 | This is my brother · This is a duck · This is my bike |
| i-like | 1 | I like bananas · I like cake · I like books |
| i-have | 2 | I have a hat · I have an egg · I have a guitar |
| i-can | 3 | I can dance · I can eat an apple · I can draw a cat |
| i-see | 4 | I see the moon · I see a mouse · I see an owl |
| what-is | 5 | It is a rabbit (What is this?) · It is a robot (What is that?) · It is a tiger (What is this?) |
| my-favourite | 6 | My favourite drink is water · My favourite animal is a whale · My favourite toy is a kite |
| how-many | reviews | How many ducks · How many balls |
| o-clock | reviews | It is three o'clock · It is eight o'clock |
| i-am | reviews | I am six · I am quiet |

Word choice: blanks are bank words, most from the stage's own letter block or topics (duck/bike A–D at stage 1; hat/egg/guitar E–H at stage 2; moon/mouse/owl M–P at stage 4; rabbit/robot/tiger Q–T at stage 5; water/whale U–X and kite (toys) at stage 6). Frame words are only those the existing banks already use (a, an, my, the, is, can, see, like, have, favourite, many, am). No colour words added. Emoji: `six` 6️⃣, `quiet` 🤫.

## Tests (test-first, RED seen on assertions)
- `content-schema.test.ts`: new case "each pattern ≥ 9" (RED: `this-is: expected 6 ≥ 9`). Old `≥ 6` case kept.
- `cec-1b-content.test.ts` T6 `toBe(4)` → `≥ 6`; T7 distinct blanks = sentence count; T8 number list `two, three, four, six, eight, ten`, distinct numbers = sentence count (RED: `expected 4 ≥ 6`).
- `collect-items.test.ts` T9: expected texts built from the banks (pattern + what-is Q+A + letter + review), length and set equality, plus floor `≥ 63` pattern / `≥ 18` review texts so it never goes empty (RED: `expected 42 ≥ 63`).
- `fill-pattern-golden.test.ts` T5: digest `50119b9b` → `691ed8f6`.
- `generate-clips.test.ts`: no change needed (its counts are seed texts only).

## Commands
| Command | Exit |
|---|---|
| `npx tsc --noEmit` | 0 |
| `npm run lint` | 0 |
| `npx vitest run src/english src/ui/english tools/english-audio tools/practice/english-repeat-report.test.ts` | 0 (718 passed, 2 skipped) |
| `npx vitest run` (full) | 0 (424 files, 3455 passed, 4 skipped) |
| `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts -t after` | 0 |

| `npx playwright test tests/e2e/english-1b-units-playthrough.spec.ts tests/e2e/english-exercises.spec.ts` (all projects) | 1 — 23 passed, 5 failed, all `tablet-landscape`, all `locator.tap` timeouts "waiting for element to be visible, enabled and stable" (25.5 min run, machine loaded by parallel agents) |
| rerun of the 5 failed tests alone, `--project=tablet-landscape` | 0 (2 + 3 passed) |

The e2e failures look like load timeouts, not content: stages 9, 14, 49 use no pattern sentence, and all 5 pass in isolation. Reviewer should rerun e2e in CI.

## Repeat meter (CEC rows changed, before → after)
| row | seen prev 5 | distinct |
|---|---|---|
| cec (all) | 2058 (43.4%) → 2016 (42.5%) | — |
| cec unit | 1753 (45.4%) → 1736 (45.0%) | — |
| cec review | 305 (34.7%) → 280 (31.8%) | — |
| 1 A–D | 7 (8.8%) → 4 (5.0%) | 65 → 72 |
| 2 E–H | 7 → 5 (6.3%) | 68 → 71 |
| 3 I–L | 6 → 4 (5.0%) | 67 → 71 |
| 4 M–P | 5 → 4 (5.0%) | 69 → 71 |
| 5 Q–T | 5 → 4 (5.0%) | 71 → 71 |
| 6 U–X | 12 (15.0%) → 7 (8.8%) | 64 → 70 |
| 8 A–Z | 5 → 2 (2.5%) | 75 → 77 |
| 15 Ôn tập 1 | 30 → 30 | 63 → 65 |
| 21 Ôn tập 2 | 25 → 30 (30.0%) | 66 → 66 |
| 27 Ôn tập 3 | 27 → 26 | 70 → 70 |
| 33 Ôn tập 4 | 34 → 34 | 60 → 64 |
| 39 Ôn tập 5 | 31 → 29 | 61 → 62 |
| 45 Ôn tập 6 | 33 → 33 | 60 → 63 |
| 48 / 49 Xếp chữ | 60 (60%) → 48 (48%) | 40 → 44 |

In-run repeats unchanged (119, all forced). Small ±1 shifts on letter stages 10–13, 24, 25, 31, 37, 41, 44 come from the reshuffled seeded draw. Stage 21 seen rose 25 → 30 (draw reshuffle on a 10-run sample; distinct unchanged).

## Deviations / notes
- The phase's success metric "`en-pattern-*` distinct 10/14 → ≥ 15/≥ 20" has no per-skill column in the E1 report; the stage rows above are what the meter gives.
- Venv at `/tmp/kk-venv-cec` (deleted after). `generate-clips.mjs` reads `items.json`, so `npx tsx tools/english-audio/collect-items.ts --book cec` must run first (the recipe does not say so).
- Independent content review (recipe step 10) not done here.

## Review fix (B1)
`I can play` → `I can eat an apple` (`play` is taught at stage 4, i-can starts at stage 3; `eat` is a stage-3 action, `apple` A–D). One new clip, orphan `i-can-play-3cc3a58a.mp3` deleted, stale `i-can-play` manifest entry removed by hand (the generator merges the manifest and never prunes). T5 digest `691ed8f6` → `f1556328`. tsc 0, lint 0, `npx vitest run src/english tools/english-audio` 0 (553 passed). Repeat report not regenerated for this one-sentence swap.

## Owner fix Q25: existing i-can verbs taught after stage 3
| old | new |
|---|---|
| I can swim | I can go to school |
| I can run | I can jump like a frog |
| I can sing | I can eat grapes |
| I can write | I can draw my hand |

New test `content-schema.test.ts` "i-can uses only words taught by its first stage (3)": every i-can word must be in the stage 1–3 unit pools (multi-word bank entries split, e.g. `go to school`), the stage 1–2 pattern sentences (this-is, i-like, i-have), or `can`. RED before the swap (`I can swim: swim`). No existing test pinned the old sentences. 4 new clips, 4 orphan mp3s and their `clips.json` entries removed (no stale manifest entry left). T5 digest `f1556328` → `83ab9331`. tsc 0, lint 0, `npx vitest run src/english tools/english-audio` 0 (554 passed). The comment in `src/ui/english/english-widget-mount.ts:71` still cites "I can swim" as an example; left as is (outside CEC content scope).
