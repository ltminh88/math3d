# Researcher 01: English engine findings for LOOK workbook practice

Source: codebase only (the "English /" folder was never opened). File:line refs are as of main 8926278d.

## Item kinds (9 today)
`EnglishItemKind` is in `src/english/english-types.ts:83-92`. A new kind has to be registered in each of these places:
1. `english-types.ts`: the kind union, the item interface, and the `EnglishItem` union.
2. `english-pack-contract.ts` `isEnglishItem` (:49-128). Without a case here, pack items of the new kind are rejected.
3. `engine/item-planner.ts`: `NEW_KINDS` (:13-18) and `kindsForSkill` (:34-63). `kindsForSkill` matches by prefix, so a new skill id can be captured by the wrong rule.
4. `engine/item-generators.ts`: the switch at :37-54, plus `engine/items/<kind>-item.ts`.
5. `engine/answer-check.ts`: the `Attempt` union, `checkAnswer`, and the expected-answer switch.
6. `engine/english-wrong-feedback.ts`: its switch.
7. `ui/english/english-widget-mount.ts`: two switches, plus `glossesFor`. `glossesFor` has a silent else branch that assumes `item.words`.
8. `ui/english/english-kind-traits.ts`: a `Record<EnglishItemKind, …>`, so the compiler forces an entry.
9. A widget module and its CSS.

Skills: the `EnglishSkillId` union (`english-types.ts:55-78`), `look-skill-ids.ts` (46 ids, append-only), and `english-skill-entries.ts`. To schedule a skill on a stage, add a `'look:<n>'` entry in `content/new-kind-stage-skills.ts`; `run.ts:182` merges those entries in.

## LOOK stages
- `src/levels/look/look-stage-plan.ts`: `LOOK_STAGES = 52`, `LOOK_BLOCK_STARTS = [1,9,11,18,25,32,39,46]`, unlock at 2 stars.
- Units are built with `lookUnit(stage, title, skillIds, words, {kind, rounds, block})` in `look-units-block-0..6.ts`.
- Unit kinds are `'unit'|'review'|'reading'|'phonics'` (`english-types.ts:251`). Default rounds: 8. `reading`: 6. `review`: 10.
- In-run review (stage ≥ 9, not a review stage): `floor(rounds/4)` rounds come from the weakest earlier skills (lowest Leitner box first, then least recently seen). Trace rounds are capped at 2 per run.
- Save codes: M3D7 and M3D8 cap `stageStars` at **64** per level (`save-code-codec.ts:15`, `delta-validation.ts:50`). LOOK has 52 stages, so **at most 12 new stages** can be added without a new save-code version.

## Pack
- Pack items replace own items for the same skill and kind inside a round (`english-run-round.ts:63-73`). They do not add rounds.
- The local pack is `{version:1, book, stages:{"<n>":{items, images}}}` and each response must stay ≤ 4.5 MB.
- Every item needs `source:'pack'` and a `skillId` in `LOOK_SKILL_IDS`.
- Allowed stage keys run from 1 to `ENGLISH_BOOKS.look.stages`, so they widen automatically when stages are added.
- Images travel as data URIs in `images`. Build with `tools/english-pack/build-pack.mjs --book look`; `check-overlap.mjs` and the leak scan guard copied text in own content.

## Rewards and profiles
- Every path goes through `questionReward` (#146 tiers).
- The P2+P3 branch adds `contentAccessFor`: grade1 → books `['cec']` only. LOOK, and therefore any LOOK workbook practice, is grade3 (the grade-3 player) only.
- The grade-3 player's praise-only rule covers only `letter-pick` and `trace-letter`. A workbook "write the first letter" built on `letter-pick` would therefore pay him 0. Decide whether that is intended.

## Host mapping (workbook activity → existing kind)
| Activity | Host | New UI |
|---|---|---|
| Look-and-read ✓/✗ | `read-and-answer` (choices ✓/✗) | none (or a small `true-false` kind for two big buttons) |
| Read-and-match (word↔picture) | `match-pairs` | none; sentence↔picture needs long-label tiles |
| Unscramble letters | `order-words` with letter tiles | check tile rendering and TTS |
| Write the first letter | `letter-pick` (picture prompt) | none |
| Listen-and-circle | `listen-pick-picture` / `listen-choose-sentence` | none |
| Number pictures in story order | `order-words` with picture tiles | verify emoji/image tiles |
| Find-and-circle word search | none | new grid widget (high cost) |
| Read-and-color/draw | none | new colour-by-instruction widget (medium-high) |
| Write about you (open answer) | none; a choice proxy via `fill-pattern` | avoid free text (breaks answer-check) |

Ranked cheapest first: reuse kinds (0 new) → long-label match → `true-false` → colour-by-text → word search → open answer (avoid).

## Unresolved
- Whether pack items match by skill and kind exactly (`english-run-round.ts:65`).
- Whether item pictures resolve through the pack `images` map.
- Whether `word-tile-order.ts` supports emoji or image tiles.
