# Coverage: 1B units 9–49 vs CEC

Scope: Phase 1B PR 2 — one stage per CEC unit (41 stages, 9–49), 10 rounds
each (the plan's validated "10 rounds, 2 of them review"; stages 1–8 stay
8). Sources: `plans/261130-1445-english-island-expansion/plan.md` (Validation
Log 2026-11-30), researcher-02 §A1, `reports/coverage-1b-words.md`.

**Review stages drill their whole block** (the 1A invariant pinned in
`item-planner.test.ts`): a review unit's skills are the union of its block's
skills, so each VR unit also carries its block's letter skills and the recog
words that fill their pools. The "Trong game" column below lists the unit's
full word pool.

**How the per-letter key words were fixed.** The syllabus summary is
local-only (reviewer's machine), so the exact key-word list per letter is
reconstructed from what the repo pins down: the letter sentences, the recog
lists, the 45 words added in PR #128, and the have/syllabus counts. Where the
counts leave two candidates for one slot, BOTH ride along in the unit and the
row says so — the reviewer re-counts before merge and the extra word drops in
a follow-up. Words marked `*` below are NOT syllabus key words: they fill the
sound hunt because a letter-pick / listen pool needs ≥ 4 words.

## Totals

| | In book | In game |
|---|---|---|
| CEC units → stages | 41 | 41 (stages 9–49) |
| Letter key words (A–Z) | 105 | 105 named (Z 5/5: zoo — R219) |
| Bank words | — | 219 → 233 (+14: 5 shapes, 5 vegetables, 4 routines; star/onion/sleep/zoo were already in the bank) |
| Skill ids | — | 49 → 52 (+3 topic skills) |
| Sentences (letter/review) | 26 + 10 | 0 new — wired by 3B into the stage-skill maps |
| Patterns | 7 | 7 (in stages 1–8; no new pattern in 9–49) |

New bank words: one, three, five, seven, eight, nine, eleven, twelve (keycap
pictures, same style as two/four/six/ten), face 🙂, hair 💇 (VR4 face parts —
see the VR4 row; the book's 4 face parts are not confirmed name-by-name).

R219 new bank words: circle, square, triangle, rectangle, heart (5 self-drawn
SVGs; star ⭐ was already in the bank), carrot 🥕, tomato 🍅, potato 🥔,
corn 🌽, cabbage 🥬 (onion 🧅 was already in the bank), wake up 🌅, wash 🧼,
eat breakfast 🍳, go to school 🏫 (sleep 😴 was already in the bank).

## Unit by unit

`Từ trong sách` counts the syllabus key words for that unit; `Trong game`
lists the unit's word pool (served by its skills — every listed word reaches
at least one item kind in the unit).

| Chặng | Unit sách | Từ trong sách | Trong game | Skills | Ghi chú |
|---|---|---|---|---|---|
| 9 | U1 A–D nhận biết | 4 (apple, banana, cat, dog) | 4 — apple, banana, cat, dog | letters/sounds/words a-d | — |
| 10 | U2 A | 3 | 4 — apple, ant, alligator, arm* | letters/sounds/words a-d | arm* là từ body, thêm cho đủ pool |
| 11 | U3 B | 5 | 6 — banana, bear, bat, butterfly, ball, bird | letters/sounds/words a-d | Từ khoá thứ 5 chưa xác định (ball/bird) — cả 2 đều có trong game |
| 12 | U4 C | 4 | 4 — cat, cake, car, clock | letters/sounds/words a-d | Từ khoá thứ 4 chưa xác định chắc chắn (clock; cookie/cow/cap cũng có thể) |
| 13 | U5 D | 4 | 4 — dog, duck, dinosaur, drum | letters/sounds/words a-d | duck là từ khoá thứ 2 có khả năng cao nhất (chưa xác nhận) |
| 14 | U6 E–H nhận biết | 4 (elephant, fish, guitar, hat) | 4 | letters/sounds/words e-h | — |
| 15 | VR1 | ~12 số 1–12, 4 màu, động vật | 24 — số 1–12, red/blue/green/yellow, cat/dog/bird/fish/elephant/bear, guitar, hat | letters/sounds/words a-d + e-h, topic numbers/colors/animals | 4 màu: red, blue, green, yellow (sách không nêu tên 4 màu); guitar/hat lấp pool e-h |
| 16 | U7 E | 3 | 4 — elephant, egg, eat, eye* | letters/sounds/words e-h | eye* là từ body, thêm cho đủ pool |
| 17 | U8 F | 4 | 5 — fish, fairy, flower, fox, frog | letters/sounds/words e-h | Từ khoá thứ 4 chưa xác định (fox/frog) — cả 2 đều có trong game |
| 18 | U9 G | 3 | 4 — guitar, girl, gorilla, grapes* | letters/sounds/words e-h | grapes* là từ trong câu mẫu, không phải từ khoá |
| 19 | U10 H | 4 | 4 — hat, horse, hippo, house | letters/sounds/words e-h | Từ khoá thứ 4 chưa xác định chắc chắn (house; hand cũng có thể) |
| 20 | U11 I–L nhận biết | 4 (igloo, juice, kangaroo, lion) | 4 | letters/sounds/words i-l | — |
| 21 | VR2 | 5 màu, 4 hình, đếm tới 5 | 24 — 5 màu, one–five, circle/square/triangle/rectangle/star/heart, elephant/fish/guitar/hat, igloo/juice/kangaroo/lion | letters/sounds/words e-h + i-l, topic colors/numbers/shapes | Hình đủ 6 (R219: 4 hình trong sách + star, heart thêm cho đủ pool); từ nhận biết E–H/I–L lấp pool theo quy tắc ôn cả khối |
| 22 | U12 I | 3 | 4 — insect, iguana, igloo, ice* | letters/sounds/words i-l | ice* thêm cho đủ pool |
| 23 | U13 J | 5 | 5 — juice, jam, jelly, jacket, jump | letters/sounds/words i-l | Từ khoá thứ 5 chưa xác định chắc chắn (jump; jellyfish cũng có thể) |
| 24 | U14 K | 3 | 4 — king, kite, kangaroo, koala* | letters/sounds/words i-l | koala* thêm cho đủ pool |
| 25 | U15 L | 4 | 4 — lion, lemon, leaves, lollipop | letters/sounds/words i-l | — |
| 26 | U16 M–P nhận biết | 4 (monkey, nest, octopus, pig) | 4 | letters/sounds/words m-p | — |
| 27 | VR3 | 8 bộ phận cơ thể, 4 quả, màu | 26 — body 10, fruit 6, 4 màu, igloo/juice/kangaroo/lion, monkey/nest/octopus/pig | letters/sounds/words i-l + m-p, topic body/fruit/colors | 4 quả trong sách chưa đối chiếu tên; game gồm cả 6 quả trong topic fruit; từ nhận biết I–L/M–P lấp pool theo quy tắc ôn cả khối |
| 28 | U17 M | 6 | 6 — monkey, milk, monster, mushroom, moon, mouse | letters/sounds/words m-p | Từ khoá thứ 6 chưa xác định chắc chắn (mouse; mother cũng có thể) |
| 29 | U18 N | 4 | 4 — nest, nut, nap, ninja | letters/sounds/words m-p | — |
| 30 | U19 O | 3 | 4 — octopus, onion, ostrich, orange* | letters/sounds/words m-p | orange* thêm cho đủ pool |
| 31 | U20 P | 7 | 7 — pig, panda, pirate, parrot, princess, popcorn, pear | letters/sounds/words m-p | pizza là từ trong câu mẫu, không phải từ khoá — không có trong unit |
| 32 | U21 Q–T nhận biết | 4 (question, rainbow, sun, tiger) | 4 | letters/sounds/words q-t | — |
| 33 | VR4 | giờ 2/4/6/10, bộ phận mặt | 18 — two/four/six/ten, eye/nose/mouth/ear/face/hair, monkey/nest/octopus/pig, question/rainbow/sun/tiger | letters/sounds/words m-p + q-t, topic numbers/body | face/hair thêm theo ghi chú VR4 (chưa xác nhận 4 bộ phận mặt của sách có phải eye/nose/mouth/ear không); từ nhận biết M–P/Q–T lấp pool theo quy tắc ôn cả khối |
| 34 | U22 Q | 3 | 4 — quiet, quack, queen, quilt | letters/sounds/words q-t | Từ khoá thứ 3 chưa xác định (queen/quilt) — cả 2 đều có trong game; question thuộc U21 |
| 35 | U23 R | 5 | 5 — rabbit, rice, rainbow, rag, racket | letters/sounds/words q-t | — |
| 36 | U24 S | 5 | 5 — snake, sun, snail, spider, superhero | letters/sounds/words q-t | — |
| 37 | U25 T | 5 | 5 — tiger, tree, ten, tennis, tent | letters/sounds/words q-t | — |
| 38 | U26 U–X nhận biết | 4 (umbrella, vampire, witch, x-ray) | 4 | letters/sounds/words u-x | — |
| 39 | VR5 | 4 cảm xúc, 4 rau, màu | 22 — happy/sad/tired/hungry, 4 màu, carrot/tomato/potato/corn/cabbage/onion, question/rainbow/sun/tiger, umbrella/vampire/witch/x-ray | letters/sounds/words q-t + u-x, topic emotions/colors/vegetables | Rau đủ 6 (R219: 4 rau trong sách + corn, cabbage thêm; onion đã có trong bank); từ nhận biết Q–T/U–X lấp pool theo quy tắc ôn cả khối |
| 40 | U27 U | 3 | 4 — umbrella, unicorn, uncle, up | letters/sounds/words u-x | Từ khoá thứ 3 chưa xác định (uncle/up) — cả 2 đều có trong game |
| 41 | U28 V | 3 | 4 — vampire, van, violin, vet* | letters/sounds/words u-x | vet* là từ trong câu mẫu (không phải từ khoá); từ khoá thứ 3 chưa xác định chắc chắn (violin; vase/volcano cũng có thể) |
| 42 | U29 W | 4 | 4 — whale, water, witch, watch | letters/sounds/words u-x | — |
| 43 | U30 X | 3 | 4 — x-ray, xylophone, umbrella*, vampire* | letters/sounds/words u-x | **axe không có trong unit**: pool của engine lọc theo chữ cái ĐẦU, nên axe (a) không bao giờ vào được item u–x — axe vẫn được dạy như từ A ở chặng 1 và 8; cần kind "âm cuối" (3B) mới dạy được axe đúng nghĩa |
| 44 | U31 W–Z nhận biết | 4 (yo-yo, witch, zebra, x-ray) | 8 — 4 từ sách + umbrella/vampire (U–X) + yellow/yogurt (Y) | letters/sounds/words u-x + y-z | 4 từ sách trải 2 khối chữ cái nên unit mang cả 2 bộ skill; 4 từ thêm lấp pool mỗi khối |
| 45 | VR6 | 4 thói quen, 4 thiên nhiên, màu | 24 — nature 8, 4 màu, wake up/wash/eat breakfast/go to school/sleep, umbrella/vampire/witch/x-ray, yo-yo/zebra/yogurt | letters/sounds/words u-x + y-z, topic nature/colors/routines | Thói quen đủ 5 (R219: cụm động từ ngắn có hình; sleep đã có trong bank); từ nhận biết U–X/W–Z lấp pool theo quy tắc ôn cả khối |
| 46 | U32 Y | 4 | 4 — yo-yo, yogurt, yeti, yellow | letters/sounds/words y-z | Từ khoá thứ 4 chưa xác định chắc chắn (yellow; yarn cũng có thể) |
| 47 | U33 Z | 5 | 5 — zebra, zigzag, zip, zombie, zoo | letters/sounds/words y-z | Từ Z thứ 5 là zoo (R219: danh từ cụ thể, dễ vẽ hình, trẻ biết vườn thú; zero trùng topic numbers, zip đã có trong bank; zoo đã có sẵn trong bank với SVG_ZOO từ R75/R76) |
| 48 | U34 A–Z | 26 chữ cái | 28 — 1 từ/chữ cái (bảng chữ cái) + yellow, yogurt | en-alphabet-order, letters/sounds/words y-z | Xếp thứ tự chữ cái (dot-to-dot / chart / missing-letter trains); yellow/yogurt lấp pool y-z |
| 49 | U35 A–Z | 26 chữ cái | 28 — như U34 | en-alphabet-order, letters/sounds/words y-z | Như U34 (sách có 2 unit ôn A–Z) |

## 4 topic mới

| Topic | Từ | Dùng ở |
|---|---|---|
| numbers (12) | one–twelve | VR1, VR2, VR4 |
| emotions (4) | happy, sad, tired, hungry | VR5 |
| fruit (6) | apple, banana, orange, lemon, pear, grapes | VR3 |
| nature (8) | sun, moon, star, rain, snow, tree, flower, leaf | VR6 |

## 3 topic mới (R219)

| Topic | Từ | Dùng ở |
|---|---|---|
| shapes (6) | circle, square, triangle, rectangle, star, heart | VR2 |
| vegetables (6) | carrot, tomato, potato, corn, cabbage, onion | VR5 |
| routines (5) | wake up, wash, eat breakfast, go to school, sleep | VR6 |

## Những gì KHÔNG có trong PR này (chờ reviewer)
- **Từ khoá chưa xác định chắc chắn** (mỗi chữ 1 từ, xem bảng trên): B (ball/bird),
  C (clock/cookie/cow/cap), F (fox/frog), H (house/hand), J (jump/jellyfish),
  M (mouse/mother), Q (queen/quilt), U (uncle/up), V (violin/vase/volcano),
  Y (yellow/yarn), D (duck), Z (từ thứ 5 chưa có tên). Game gồm cả 2 ứng viên
  ở những chữ ghi "cả 2 đều có trong game" để reviewer đối chiếu rồi bỏ từ thừa.
- **axe (U30 X)**: engine hiện tại không có kind "âm cuối" — axe chỉ được dạy
  như từ A ở chặng 1 và 8. Nếu 3B thêm kind âm cuối thì unit X mới dạy đúng
  nghĩa.
- **Câu mẫu chữ cái + câu ôn tập** (cec-letter-sentences.ts,
  cec-review-sentences.ts): đã có từ PR #128, 3B nối vào bản đồ skill từng
  chặng — không phải việc của PR này.
- **Intro "Đủ tám câu"**: sửa trong PR này — chuỗi intro giờ nhận số câu thật
  của chặng (10 câu ở chặng 9–49, 8 câu ở chặng 1–8 và đảo Look).

## Kiểm tra trùng lặp

PR này không thêm câu mẫu nào (câu chữ cái + câu ôn tập đã có từ #128, 3B mới
nối vào), nên kiểm tra trùng câu mẫu của reviewer: 0 câu mới, 0 câu trùng.
Từ trong các unit có trùng nhau theo thiết kế (từ ôn tập/recog xuất hiện lại
ở nhiều chặng — đó là spaced review, không phải trùng nội dung).
