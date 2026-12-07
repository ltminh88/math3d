# English repeat — final (E8)

Measured on `main` `1dcdca5a` (E1–E7 merged, look-wb stages 1–21 open, replay fixes #189/#192).
`REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts` rewrote
`english-repeat-after.md|.json` (the per-stage tables). Same meter as E1: seed 20261113 + stage,
10 runs per stage, the game's planner and the game's fresh draw, no pack, every round answered right.

Columns: **in-run** = a question already shown in the same run; **forced** = in-run repeats no draw
can avoid (the slots' question pools are too small for the rounds); **seen** = items of a run that
showed in any of the previous 5 runs, over all items; **distinct** = distinct questions over the 10 runs.

Compared with:
- **E1 baseline** = `18b5244f` (draw before E2: one `generateItem` per round). Its "before" file was
  regenerated in E2 with the story-keyed number-pictures fingerprint, so E2's own "before" differs
  slightly (CEC in-run 356 vs 366). The baseline has no forced column.
- **E2-after** = `8129d93d` (fresh draw, 64 tries, before E3–E7 content). look-wb had 3 open stages then.

## By book

| book | stages | in-run E1 → E2 → final | forced final | stages with avoidable repeat | seen % E1 → E2 → final | distinct E1 → E2 → final | stages ≤ 10% seen E1 → E2 → final |
|---|---|---|---|---|---|---|---|
| CEC | 49 | 366 → 119 → **119** | 119 | **0** | 43.8 → 43.4 → **42.5** | 2189 → 2429 → **2471** | 1 → 6 → **7** /49 |
| LOOK | 52 | 252 → 20 → **0** | 0 | **0** | 29.5 → 26.2 → **19.1** | 2495 → 2839 → **3129** | 2 → 15 → **16** /52 |
| look-wb 1–3 | 3 | 3 → 0 → **0** | 0 | **0** | 22.9 → 6.3 → **4.2** | 169 → 204 → **214** | 0 → 2 → **2** /3 |
| look-wb all | 21 | – | 0 | **0** | – → – → **7.1** | 1583 | **15** /21 |

## By group (final)

| group | stages | in-run | forced | seen % (E1 → final) |
|---|---|---|---|---|
| cec unit | 40 | 119 | 119 | 45.3 → 45.0 |
| cec review | 9 | 0 | 0 | 37.2 → 31.8 |
| look unit | 33 | 0 | 0 | 32.0 → 24.2 |
| look review | 7 | 0 | 0 | 19.0 → 0.0 |
| look reading | 12 | 0 | 0 | 30.3 → 18.6 |
| look-wb unit | 13 | 0 | 0 | 7.1 |
| look-wb review | 8 | 0 | 0 | 7.1 |

## Targets

1. **No avoidable repeat inside a run: MET in all 122 stages.** Every in-run repeat left (119, all
   CEC, 32 stages) is forced. LOOK U12 Từ mới (stage 49) dropped from 20 forced to 0 after E4 PR b.
2. **≤ 10% seen again over 5 replays: MET in 38 of 122 stages** (CEC 7, LOOK 16, look-wb 15).
   As a book: look-wb 7.1% meets it; LOOK 19.1% and CEC 42.5% do not.

## Stages that still miss target 2, and why

"Slot floor" below is a rough lower bound from the meter's slot pools (each slot's questions vs
how often the planner draws it in 6 runs). It ignores pools that two slots share, so the real floor
is often higher. Every miss comes from a small slot pool, not from the draw.

| stages | seen % | slot floor | what limits it |
|---|---|---|---|
| CEC "nhận biết" 9, 14, 20, 26, 32, 38 | 53 | 69 | Letters and sounds of a 4-letter block ask the same 4 questions, ~4.6 draws a run; also all 119 forced in-run repeats sit here and in the letter stages (15 per stage). |
| CEC 44 W–Z nhận biết | 51 | 48 | Same, 4-question letter/sound slots. |
| CEC single-letter stages 10–13, 16–19, 22–25, 28–31, 34–37, 40–43, 46–47 | 41–61 | 29–49 | Trace upper / trace lower: 1 question each (the stage's letter); initial-sound-match 1–36 questions. 1 forced in-run repeat per 10 runs (stage 16 E: 4). Repeating the letter is what the stage is for. |
| CEC reviews 15, 21, 27, 33, 39, 45 | 26–34 | 0–19 | Letter/sound slots of the block (4–9 questions, shared) plus listen-sentence (12), ~1 draw a run each. |
| CEC 48, 49 A–Z · Xếp chữ | 48 | 52 | 5 skills, 49 questions in all; listen-sentence (12) is drawn 2 times a run. |
| CEC 7 Y–Z | 27.5 | 0 (pools shared, real floor higher) | Y–Z letters/sounds share 11 questions; family listen-pick-picture 7. Two letters only. |
| LOOK Từ mới 11–49 (12 stages) | 26–34 | 34 | listen-choose-sentence: 8–9 questions per unit, drawn 2.7 times a run. |
| LOOK Câu hỏi 12–50 (12 stages) | 32.5–34 | 34 | Same listen slot, plus the question-pattern bank (9 per unit since E4). |
| LOOK 10 Starter Câu hỏi | 52.5 | 67.5 | Starter pattern: 9 questions, ~5.4 draws a run (order-words + fill). |
| LOOK reading 16, 20, 23, 27, 30, 34, 37, 41, 44, 48, 51 | 13–25 | 0–32 | read-and-answer: 2 texts per unit (E5) × their questions = 8–14, drawn 1.9 times a run. U1 reading (13) is at 3.3%. |
| look-wb 1 Starter, 6 U4, 7 Ôn tập 2, 8 U5, 13 Ôn tập 4, 20 Starters 1 | 12–21 | 0–27.5 | Phonics letter-pick (4 questions), spell order-words (7–29), Starters 1 true/false + spell drawn 2.7 times a run. |

The seen memory (24 fingerprints per skill) is not the limit: no stage draws one skill more than
6 times a run. Getting these stages under 10% needs more questions in exactly these slots, and most
are bounded by what the book teaches (a letter block has 4 letters, a trace stage has one letter,
a LOOK unit has its own sentence list). Candidates if the owner wants another round: LOOK
listen-choose-sentence (8–9 per unit → 15+), LOOK Starter pattern, look-wb spell words. CEC letter
stages should stay as they are.

## Notes
- Daily practice English items (≤ 2 a day) are outside this meter (plan decision).
- Pack items are not in the meter (no pack in the repo). E3's rotation is covered by
  `pack-item-pick.test.ts`.
