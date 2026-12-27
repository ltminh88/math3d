# Every English question type, looked at (report only)

Main `a16fb395`, 27/12/2026. Method: every (skill × kind) pair of the
four books — CEC 105, LOOK 108, LOOK workbook 46, LOOK extra 33, total
292 — mounted once at 1180×820 through the test hook's scripted run
(seed 7, first stage where the pair occurs), screenshot each, read as a
7-year-old with the sound off: does the question match what is shown,
does the picture match the word, can it be answered silently.
Screenshots stay on this machine (`~/workspace/lpw-logs/i-shots/`),
not pushed.

Six pairs could not be mounted as themselves: the workbook
`value-check` slot, the extra book's sentence-match slot and four
extra-book picture-fill slots play their `ownFallback`
(sentence-builder / match-pairs) in own play; the fallback screens
were shot instead. So `value-check` as a screen was not seen.

## Faults

1. **Same-initial-sound, answer "one" for the letter o** — LOOK stage 8,
   `en-look-initial-sound-match`, seed 7. Screen: "Tap every picture
   that starts with this sound. o" over candy/dancer/shop/teacher/1/
   climber; the only right picture is 1️⃣ ("one"). "One" starts with a
   /w/ sound, not the o sound the letter shows; with sound off the
   child must guess that the digit is the odd one, and with sound on
   the spoken sound and the shown letter disagree. The CEC twin
   (stage 8, letter a → ambulance) is fine.
2. **Case-pair asks a letter outside the stage** — CEC stage 44,
   `en-letters-y-z` + lent `case-pair`, seed 7: "Which letter goes
   with U?" (v/x/w/u). The stage teaches y–z; U/u belongs to an
   earlier block. Answerable, but it is not this stage's letters.
3. **"ball" with a yo-yo beside it** — CEC stage 6,
   `en-topic-toys` listen-pick-picture, seed 7: choices are a red
   yo-yo (round, string barely visible), a teddy and a football.
   A 7-year-old can honestly tap the red round thing for "ball" and
   be marked wrong. Same picture pair in match-pairs (LOOK U2 /
   workbook U2: yo-yo 🪀 next to balloon 🎈) is fine because the
   words are there to eliminate with.
4. **"question" is a red question mark** — CEC stage 5,
   `en-letters-q-t` and `en-sounds-q-t`, seed 7: "What is the first
   letter of this word?" over ❓, choices q/t/r. Nothing on screen
   says the word is "question"; silent, it is a guess between q and
   the other letters (the mark itself hints q only if the child
   already knows the word for it).
5. **People pictures do not tell people apart** — repeated across
   books: `teacher` among three faces (LOOK U3 stage 3, workbook
   stage 5), `friend` among three faces (LOOK U4, workbook stage 6),
   `boy`/`student`/`artist`/`dinosaur` match (LOOK U3, workbook
   stage 5, extra stages 14), `grandma`/`mother`/`brother` and
   `grandma`/`aunt`/`dad` match (CEC stage 7, LOOK U4), `cousin`/
   `uncle`/`baby` (workbook stage 6, extra stage 19), `mom` spelled
   from a woman's face (LOOK U4 spell). Only elimination or the
   teacher's board/glasses saves some of these; `friend` has no
   saving feature at all — any face could be the friend.
6. **Greeting pictures point the wrong way** — `goodbye` is a sunrise
   and `good morning` a waving hand (LOOK Starter stage 1 match,
   extra stage 1 match); the workbook stage 1 has them the sensible
   way (morning = sunrise, goodbye = hand). A child matching by
   picture meaning gets LOOK/extra wrong.
7. **Place pictures are interchangeable buildings** — `museum` /
   `town center` / `swimming pool` (LOOK U7 match: city skyline,
   columned building, wave), `bus stop` / `post office` / `bank`
   (workbook stage 11, extra stage 33: three small building icons).
   Silent, these are elimination puzzles, not word–picture matches.
8. **"big" is an elephant** — colour match boards (LOOK Starter,
   workbook stage 1, extra stage 1): yellow/black are colour discs,
   `big` is 🐘. In a colours board the elephant reads as "elephant"
   (or grey), not "big"; only elimination works.
9. **"apple" beside a tomato** — LOOK U10 listen-pick-picture,
   seed 7: 🍅 🍇 🍎. Both red round fruit; a young child may tap the
   tomato. (Workbook U10 apple with pizza/candy is fine.)
10. **Weak single pictures** (answerable only by elimination or
    audio): `blocks` = brick wall 🧱 (CEC stages 1 and 6 match),
    `quilt` = four colour squares (CEC stage 4 match), `tray` = a
    tiny shoe-like shape (LOOK/workbook/extra U10 match), `pencil
    case` = blue capsule (workbook stage 2, extra stage 3; also
    sentence-match "I carry my pencil case"), `doll` = clown face
    (workbook sentence-match), `park` spelled from a tree (LOOK U7
    spell), `kitchen` = frying pan 🍳 among table/mirror (LOOK U6 —
    reads as "egg" first), `ocean` = blue cap shape and `starfish`
    = yellow star (LOOK U11 match), `shell` = swirl (workbook/extra
    U11 match).

## Checked and fine

- The `c_t` vowel fill that started this item now shows the cat
  picture and asks "Which letter is missing?" (LOOK phonics, stage 5
  in this sweep) — answerable silently.
- Fill-pattern blanks show one dash per letter, so "This is a ___"
  cat/boat is decidable by length even silent; picture-fill variants
  show the picture. Order-words, sentence-builder, word-search,
  number-pictures, place-sticker, color-by-text, true/false,
  read-and-answer and trace screens all matched their questions in
  the shots taken.
- Listen-choose-sentence is by design not answerable silent (two
  written sentences, the audio decides) — noted, not counted a fault.
- No blank picture frames, no question/picture swaps, no clipped
  text at 1180×820 in the 286 shots read.

## Limits

One seed (7) and the first stage per pair; other seeds draw other
words/pictures, so picture faults that need a particular pairing
(like ball/yo-yo) will have cousins this sweep did not draw. Hint and
feedback states were not shot. `value-check` screen not seen (above).
