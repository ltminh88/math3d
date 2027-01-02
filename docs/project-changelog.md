# Project changelog

## 2027-01-02 — Grade-3 Vietnamese: the first four stages are written, not open yet

- A new subject for the older child, with a page of its own and a second door beside "Tiếng Anh
  lớp 1" on the start screen. Neither child sees any of it until a stage is listed in
  `VIET3_READY_STAGES`, which is still empty.
- Stage 1 is reading: eighteen short stories of our own, 117–138 syllables each, with six questions
  to a story; a run takes two stories and asks four questions about each. The story stays beside the
  question, and it alone scrolls where a window is too small for it.
- Stages 2–4 ask short questions: words for things, actions and qualities, three kinds of sentences
  and their end marks, and letters that are easily mixed up (c/k, g/gh, ng/ngh, tr/ch, s/x).
- Once a stage is open, the daily practice deals at most four Vietnamese questions out of fifteen,
  none of them from a reading stage, and the parents' progress tab counts the subject.
- The stars of the new subject travel in a save code of their own, `M3D13`, written only when there
  are any. From this version on the daily practice passes over a skill it does not know.

## 2027-01-02 — A wrong answer in grade-3 maths is told which slip it is

- A wrong button of a maths question now says what went wrong, such as "with both kinds of signs,
  multiply and divide first", where it used to say "not quite". 173 remarks in both languages cover
  70 % of the wrong buttons (34 % before). A number that is merely close to the right one keeps the
  general sentence on purpose. No remark gives the answer away.
- In grade-1 Vietnamese the hint offers itself only once a beginner can have read the question: 1.5
  seconds for each syllable, then ten quiet seconds. The hint button works at any moment.
- The places in one table of temperatures fit one and the same day, and no two are closer than 2 °C.

## 2027-01-01 — Cards and English answers stand still under the finger

- Ordering boards in maths, Vietnamese and English: a card that goes up leaves its room empty, so the
  other cards stay where they are, and a card that comes back finds its old place. In a low window
  the empty rooms give way first, so nothing scrolls or overlaps because of them.
- English questions in a level keep their answers in place when a remark or the next part opens.
- On boards with a button of their own to check, what has just appeared under the finger rests for
  0.4 seconds, so a double tap no longer checks the board.

## 2027-01-01 — The answers in the question box stand still

- The box of a practice question, of the tables and of the bridge quiz stood in the middle of the
  window, so the remark after a wrong tap lifted every answer by half its own height: 6–46 px in a
  practice question, 45–112 px in one of the tables. It now keeps its upper edge from the first
  touch on and grows downwards.
- The place is worked out by the style sheet alone (`question-box-place.css`) from the window, the
  height of the box and what has opened in it. The sheets set the free margin (`--edge`); one rule
  limits the height of every dialog, with the same heights as before.

## 2027-01-01 — The answers stand still when the remark appears

- In the ten levels of grade 3 a wrong answer opened its remark under the buttons, and in upright,
  near-square and low windows all of them jumped up by a line or more just as the next tap came
  down. The remark now opens above the answers, or below them where the panel hangs from the top.
  The same holds for the extra question at the end of a run.
- The tallest questions no longer scroll in the narrow upright windows of an iPad beside another app.
- Sixteen English sentences of the maths questions are plainer: "How many boxes can be filled?",
  "What is the 5th number?".

## 2026-12-31 — Grade-3 question cards fit small windows

- The cards of the six skill levels no longer scroll or hide words in near-square tablet windows, on
  low phones held upright or sideways, and in low computer windows.
- A new browser check walks the tightest questions of each level through every state; the full sweep
  over every kind of question runs on demand.

## 2026-12-31 — Maths hints and remarks hold for the answer just given

- A few hints and remarks led a child on to a wrong answer or spoke of things that are not on the
  card: "one more car" when there was one too many already, a carried 1 where nothing is carried, a
  row to look for in a table of one row. They now fit the step and the answer in front of the child.

## 2026-12-31 — The browser tests share their machines evenly again

- The 20 test jobs on GitHub are cut anew by measured times after the many new tests of the week: a
  full run is about 20 minutes shorter.

## 2026-12-31 — A practice test for grade-1 Vietnamese

- The Vietnamese page has a button for a practice test of the first term, for every child of that
  page, however many stages are open. Ten questions, one point each only when the whole question is
  right at the first try; at the end the score, the ten areas and at most three questions to review.
  No hints, no coins.

## 2026-12-31 — Cards fit small windows and phones

- Grade-1 maths cards no longer scroll in small windows: an iPad beside another app, a phone under a
  browser's bars, a phone held sideways.
- Vietnamese cards with a text no longer scroll on phones of the usual sizes and keep clear of the
  iPhone's home bar. In the smallest windows a long text may still scroll a little.
- The close button of the practice box no longer lies on the words of a maths question on low phones.

## 2026-12-31 — Grade-1 subjects are tested in Safari

- Whole runs by touch, and the cards of grade-1 maths and Vietnamese at the sizes of an app installed
  on iPads and iPhones.

## 2026-12-31 — Grade-1 Vietnamese is complete: sentences, stories and reading

- Blocks 4 to 6 are open on the younger child's page: sentences (stages 13 to 16), stories and texts
  (17 to 20) and reading (21 to 24). The first stage of each block is open from the start, one star
  opens the next. Stage 24 reviews the whole year.
- Eighteen new kinds of questions. A child reads a sentence, a story of two sentences or a text of
  three or four, and chooses the picture, the answer, the idea or the ending; puts what happens in
  order; joins two halves of a sentence, or a person and a place of work; finds a syllable by its
  rhyme; chooses the missing word, the good deed or the name written right; says right or wrong.
- Every sentence is our own, uses only syllables taught by its stage and has one right answer. A
  second reader went through all of them.
- The daily practice deals the new kinds too, once their stage has been tried.
- A new browser check looks for words covered by anything else on the card, in every state of a
  question.

## 2026-12-30 — Grade-1 Vietnamese opens: sounds and rhymes

- The younger child's page has a third button, Vietnamese, beside English and maths. Twelve stages
  are open: 1 to 4 sounds and tones, 5 to 8 rhymes, 9 to 12 hard rhymes and the first short
  sentences.
- A stage deals eight questions: match pictures and words, put a syllable together from its first
  sound, rhyme and tone, split one, find or mend a sound, put words in order, choose the missing
  word, right or wrong, and listening questions when the device has a Vietnamese voice.
- Only syllables learned by that stage appear, in the wrong answers too, and never two that sound the
  same somewhere in the country. A rhyme that stands alone on a card passes the same word check as a
  whole syllable. A picture a child cannot name alone stands only beside its word.
- The daily practice deals Vietnamese once a stage has been tried: at most five of the fifteen
  questions, maths at most seven, English the rest.
- The progress box in Settings counts maths and Vietnamese under one another. Save codes are now
  version 12; older codes still work.

## 2026-12-30 — The browser tests share their machines evenly

- The 20 test jobs on GitHub are cut by measured times: a full run takes about 80 minutes instead of
  104, the longest job 53 instead of 88.

## 2026-12-30 — English mode writes numbers and division the English way

- Grade-3 questions about reading and writing numbers use English number words, up to 100,000.
- Division is written ÷ in every English question, hint and picture. Vietnamese keeps the colon.
- "Correct answers" in Settings counts first tries only: the last ten questions of each skill.

## 2026-12-30 — Two more kinds of questions for grade 1

- Stage 11 also asks for sums with two signs, such as 8 − 4 + 5: the answer, a missing number, or
  the right sign between the sum and a number.
- Stage 4 also asks for the greatest or the least of three or four numbers, or of four sums.
- Both kinds are in the practice test. The number of stages and stars is unchanged.
- Four written answers stand two by two on phones held upright and in shared iPad windows, so the
  card no longer scrolls there.

## 2026-12-30 — Groundwork for grade-1 Vietnamese, not open yet

- The level, its card and the questions of stages 1–4 (sounds and tones) are in the game but closed:
  a child sees no change until a stage opens.
- Joining a first sound, a rhyme and a tone into a syllable is a new way to answer, by three rows of
  cards.

## 2026-12-29 — A practice test for the end of term 1

- Both children can take a practice test: ten questions, one point each, and a point only when the
  whole question is right at the first try. There is no hint button. A question missed can be tried
  again for no point; after three misses its answer is shown and the test goes on.
- Grade 3 finds it on top of the lesson list (lessons 1 to 44), grade 1 under the maths stages
  (numbers to 10, adding and subtracting to 10, shapes and places).
- The last page shows the score, the ten areas, and at most three buttons that open the lesson or the
  stage of a question missed. No coins and no XP; the answers count in the statistics as usual. The
  next test deals no question of the one before.
- Questions about "how many times as many" stay within the times tables.
- Column sums in the garden no longer scroll in English on phones with a notch held sideways.

## 2026-12-29 — Signs over the world keep apart

- Where two signs over the village would cover each other, one steps up or down to the nearest clear
  place, at most 80 px from its own, and walks there a little at a time. With no clear place near by
  it hides until there is one. Before, the signs of the two LOOK gates lay over each other in the
  middle of the village, and the meadow's sign touched the sign of the field gate.

## 2026-12-29 — All six blocks of grade-1 maths are open

- Stages 22 to 25: flat shapes in every size and turn, counting the shapes a picture is built of,
  cubes and cuboids among everyday things, and places (left, right, above, below, in front, behind,
  between).
- All 29 stages can be played. The first stage of every block is open from the start, one star opens
  the next, and the daily practice deals from the new stages once they have been tried.
- In stages 22 to 25 a run takes its shapes, solids and places by turns, so none is left out and no
  sentence comes twice running.

## 2026-12-29 — Grade-1 maths on phones held sideways, and in the practice box

- On phones held sideways a whole question fits the card without scrolling from 340 px of height up,
  and hints no longer push the answers.
- Practice box: pressing "Done" before touching the clock no longer moves its buttons, the clock's
  question does not scroll on phones held sideways, and no answer lies under the close button.
- "Maths progress" for parents stands in two columns on low tablets instead of scrolling.

## 2026-12-29 — Daily practice of the grade-3 child, and maths progress for parents

- The nine places kept for adding, subtracting and lengths go only to skills that are due that day.
  The rest of the run is dealt from every other skill, so tables, shapes and time come round sooner.
  A child who has tried fewer than fifteen facts and skills keeps the earlier rule.
- Settings of the grade-1 child has a button "Maths progress": one row for each block with the stages
  passed and the share of the last ten questions right at the first try.

## 2026-12-29 — Lengths, and adding and subtracting to 100, for grade-1 maths (nothing to see yet)

- Stages 26 and 27: longer and shorter with two or three things lined up at one end, and measuring in
  whole centimetres on a ruler of 15 cm.
- Stages 18 to 21: whole tens, a two-digit number and ones, column sums typed one column at a time,
  and one-step word problems with a two-part bar as a hint. Nothing carries and nothing borrows.

## 2026-12-29 — Seventeen maths stages open for the grade-1 child

- The grade-1 child's page has two sides, English and Maths. Three blocks are open: numbers to 10,
  adding and subtracting to 10, numbers to 100 (stages 1 to 17). The first stage of every block is
  open from the start; one star opens the next.
- The daily practice of that child deals maths questions too, at most seven of fifteen.
- A clock that has been set to a full hour is confirmed as "11 o'clock", as children say it, not as
  "11:00".

## 2026-12-28 — The forest and the city keep their side, and small cures

- In the forest and the city the scene stays on its side of the card while a child opens hints. Each
  window size keeps its own side, also when the device is turned and turned back. Before, the trees or
  the street could jump to the other side of the card. On phones held sideways the animals and the
  pile of fruit no longer stand behind the card.
- On tablets held upright, 744 to 834 px wide, the big map's title is one line and covers no place.
- "Friend" has a picture of its own, two children side by side, instead of one person. It is not
  offered beside "twins" or "parents" any more, nor "apple" beside "tomato".
- On a folding phone opened out and held sideways the English boards fit without scrolling.
- In English the workshop's thermometers say "Morning", "Evening" and the days' English names, the top
  level says "Highest level", and the quest card's reward is in English too.

## 2026-12-28 — Numbers to ten and to a hundred for grade-1 maths (nothing to see yet)

- Stages 1 to 6 count to five and to ten, compare two rows of things, choose between >, < and =, look
  for the part of a number that lies under a cloth, and find the missing number of a sequence.
- Stages 13 to 17 go up to twenty with a bundle of ten and single sticks, ask for tens and ones, read
  and write numbers up to a hundred ("mười lăm", "hai mươi mốt", "hai mươi tư"), compare and order
  them, and leave one cell of the hundred chart empty.
- Bundles and sticks count by touch: a bundle adds ten, a stick adds one.

## 2026-12-28 — A maths level at rest is not drawn again and again

- While a child was thinking, seven maths levels and the grade-1 card drew their scene sixty times a
  second although nothing moved. It is drawn now when something in it changes, so a device stays
  cooler. On a Mac with its graphics chip a level at rest takes 0.06–0.08 s of processor time a second
  instead of 0.27–0.43.
- The tower, the workshop, the cave and the garden's swaying flowers move as before.

## 2026-12-28 — Full hours and days of the week, second look (nothing to see yet)

- A clock the child has set stays on its card with the right hour. It used to go away with "Xong".
- "Xong" before a number was touched asks for a touch and does not count as a wrong answer. Typing 13
  or 14 says that after 12 the clock counts from 1 again.
- Around the weekend a hint says how the row of seven days goes on. Before, it could send a child past
  the end of the row.
- In daily practice the clock is large on small phones too.

## 2026-12-28 — The big map is drawn only when something on it changes

- The open map was drawn anew in every frame although only the ring round the child's arrow moves. It
  is drawn now when a place is chosen, when the child's progress or the window's size changes, or when
  a font arrives late. The ring pulses up to ten times a second, more slowly on a slow device, and
  stands still under reduced motion. The small map in the corner rests while the big map or a dialog
  lies over the village.
- On a Mac with its graphics chip the open map takes 0.16 s of processor time a second instead of 0.39.
  A computer that draws without such a chip shows 50–58 frames a second instead of 4–16.

## 2026-12-28 — Quotation marks stay with their sum

- A sum, a measure or a number between quotation marks or brackets could leave a lone mark at the end
  or the start of a line, in questions, hints and remarks. The marks move with it now.

## 2026-12-28 — Two more stages of grade-1 maths: full hours and the days of the week (nothing to see yet)

- Stage 28 shows a large clock on the full hour and asks what time it is, by itself or as a moment of
  a child's day, later one or two hours before and after. Or the child sets the clock: the long hand
  waits at 12 and a tap on a number brings the short one there. Stage 29 shows the seven days in a row,
  Monday first as at school, and asks for tomorrow, yesterday, the day between two others, and how
  many days there are still to wait.
- The loudspeaker also reads the answers when they are words, so a child who cannot read yet knows
  which button says "Thứ ba".

## 2026-12-28 — Pictures to touch and count, and three stages with small stories (nothing to see yet)

- A thing in a picture lights up when a child touches it and shows the number of the touch; a button
  starts the count again. The pictures: things in rows or strewn about, a ten-frame, two groups that
  drift together, a group under a cloth, things that leave, and two rows to compare.
- Stage 7 puts two groups together, stage 9 takes some away, stage 12 tells a small story of birds,
  fish, fruit or balloons that come or go. A run never asks for the same two numbers twice.
- The longest story, its picture, the hint and the answers fit every iPad window in both languages:
  nothing scrolls and nothing lies over anything else.

## 2026-12-28 — The ground for grade-1 maths (nothing to see yet)

- Everything the stages of grade-1 maths will stand on is in the game, with one sample stage and the
  three stages that ask sums within ten without a picture. No child sees them: a stage opens only
  once its questions have been read through.
- The younger child's page will have two large tabs, English and maths. A maths stage is played in
  the number castle on a card with large pictures and answers, and comes back to its tab with its
  stars and coins.
- A loudspeaker reads each question, its hints and what was wrong with an answer, for a child who
  cannot read yet. It uses a voice of the device itself; where there is none, there is no button.
  Parents can switch it off and try the voice in the settings.
- Daily practice will ask up to 7 questions of grade-1 maths among its 15 and give a child 1.5
  seconds more for each thing to touch while counting. Save codes carry the stars of the new
  stages; codes of today are written and read as before.
- Sums within ten are remembered one by one on the device: a sum that went wrong comes back in one of
  the next two runs, and a child who gets them right meets 65 or all 66 of them in 21 runs.
- In daily practice a word that is still being said stops when the next question comes up. It used
  to go on into that question.

## 2026-12-28 — First sounds are asked by ear

- The question "which of these begin with this sound?" went by spelling. "Eleven" and "eraser" were
  right answers for the e of "egg", "onion" and "one" for the o of "octopus", and "unicorn" counted
  as wrong beside the y of "yellow". In the 34 stages that ask it 283 of 6,800 boards taught a wrong
  sound; none does now. The boards that taught none stay as they were.

## 2026-12-28 — The workshop's pictures on small upright phones, settings in half an iPad

- At 375×553 and 320×568 the scale, the jug, the squares and the ladder of lengths lay up to 22 px
  over the question. They keep clear of it now; answers with two weights or two jugs stand two to a
  row there.
- Settings and the sticker book fit an iPad's half screen (about 500–700 × 600–760) without
  scrolling. They were 52 and 36 px too high.

## 2026-12-27 — The big map on small phones held sideways and on upright iPads

- There the panel under the map scrolled its place's name and "Vào chơi" away, so a child saw rows of
  stages without knowing of which place. Name, button, the gates and the row of places stay in sight
  now and only the list of stages scrolls: in two columns on a phone held sideways, one below the
  other on an iPad 744–834 px wide, also in the part of the screen it keeps beside another app. On
  these iPads no place on the map lies under the panel, nor its name.

## 2026-12-27 — Two hints that fit their question

- In the ones column of a subtraction the hint spoke of a third number that is never there. It says
  now that the ten that was borrowed is in the number on top already.
- The last hint of a change of unit spoke of "hai đơn vị", also where three lengths in three units
  are put in order. It says "các đơn vị" now.

## 2026-12-27 — Pictures that say what the question says

- Every kind of maths question with a picture was looked at beside its words, 257 pairs. None was
  impossible to answer, but ten pictures said something else than the words, in the practice box
  and in the workshop:
  - "Đã khoanh 1/2 số đó" over marbles that were only coloured: a line is drawn round them now.
  - "Chọn hai quả cân để cân thăng bằng" over a scale that already stood level with one pan empty:
    it leans to the heavier side, and stands level when both pans are laden. "1 kg = 500 g + ? g"
    has no weights to compare; its bag lies on a plain scale.
  - Two things weighed together were drawn as two of the same, with the name of the first one. They
    have two colours and are called "cả hai thứ".
  - "Miếng giấy đỏ" was green. It is red.
  - "Buổi trưa mùa hè ở Hà Nội … khoảng bao nhiêu?" showed a thermometer that stood at a number.
    It shows a question mark.
  - "Hộp sữa chua chứa được khoảng bao nhiêu mi-li-lít?" stood beside a jug marked "100 ml", which
    is the answer. The jug has no size beside such a question now.
  - Circles "xếp sát nhau" had gaps between them, a path through a flower bed was called a gate, the
    outlines of money notes and dice were cut at the edge of the picture, and a length of two digits
    stood on the side it belongs to.
- In the workshop "Xong" could hardly be read until everything was chosen (1.8 : 1), and it paled
  once it could be pressed. It looks like the ✓ key of the same card now, as in the other levels.
- A question that came up just while a slow tablet was being turned was scrolled down to its number
  keys, and its heading was gone. It starts at its top now.

## 2026-12-27 — Words that stand out

- The cards over the 3D scenes are half clear and took on the colour of what lay behind them, and
  the softer words on them were pale: what VLM says, the progress cards, the start page, the page of
  the English stages, the cards of the village. The weakest had 2.1 : 1. The softer colours are
  darker now and the cards in the levels let less through; every word in sight when one of these
  screens opens has at least 4.5 : 1 against what lies behind it, large ones 3 : 1. Signs in the
  village still fade with their distance.
- A stage or a place still shut was drawn at half strength, its words too. It has a paler ground and
  a dashed edge now, like a sticker not won yet, and its words can be read like the others. So can
  the two buttons in the field that rest while a child plants (2.5 : 1 before).
- The browser tests on GitHub draw the 3D picture with half a dot for each pixel of the page
  instead of 1 to 1.25. In a trial with twelve tests that took a third off their time. The game
  itself and the comparison of its pictures are untouched.

## 2026-12-27 — Small words of the English pages, larger

- On the page that lists the English stages, "Chặng 3" and the words of a stage still shut were
  written in 11 px on phones and small tablets. They have 13 px there now.
- In the three LOOK books the guide's opening sentence was written in 12 px on phones, and in
  English its last line lay behind the question. The sentence is shorter, has 13 px and stands
  whole above the question. On the English island the guide's words had 11 px on phones held
  upright: 13 px there too.
- The browser tests on GitHub are split into jobs of about the same length again: the longest had
  taken 87 minutes while others were done after half an hour.

## 2026-12-27 — Which letter is missing?

- LOOK's questions for a missing vowel ("c_t", seven stages) could not be answered: they asked for
  the first letter of the word, over an empty picture frame, and the speaker said "see tee". They
  ask "Từ này còn thiếu chữ cái nào?" now, with the word's picture beside it; the speaker says the
  word, and once the letter is found it goes into its place and the word's meaning is shown.
- On an iPad the picture over the answers of an English question stood 13 px beside the middle.
- A practice set none of whose questions could be fetched ended with "Xong rồi!", ten coins and a day
  of the streak. It ends without counting; a set in which one question came up counts as before.

## 2026-12-27 — English words said cleanly

- Every word, phrase and letter name recorded on its own began with a murmur of a tenth of a
  second: "eat" sounded like "meet", "fox" like "vox", "leaf" like "belief". The letters A and H
  were called "eye" and "ich", "What can't a pig do?" was asked as "What can a pig do?", eight
  sentences with "I read" or "We read" were in the past, and some sentences ended in a hiss, as if
  one mirror were two. 505 recordings were made again: words are said behind another word now and
  cut out, and the voice is told the sounds it does not find by itself. Nine words keep their old
  recording: behind another word their vowel came out wrong, "bed" as "bad" and "vest" as "vast".
- Length and loudness of a recording say nothing about such faults, so a speech recogniser hears
  new recordings before they are committed (`tools/english-audio/listen.py`). It took 84 of the 517
  replaced ones for something else, and 14 of the new ones: 13 of those are other spellings of the
  same sound ("sea" and "c"), the last is the wide vowel of "ball".

## 2026-12-27 — The village comes back behind the English home

- After a stage the page that lists the stages stood before that stage's own last picture, cut off
  at its edges, and before a bare colour once the tablet was turned. The village stands there again,
  as one still picture: it is drawn again when the window changes, when a dialog opens and when one
  comes back from another app, not otherwise.
- On a slow network a child could press "Tiếng Anh" and then "Chơi": the page came up over a village
  that went on moving, and the arrow keys walked about behind it. The page stops it now. Over a
  level its cards did nothing: there the page waits until the level ends.
- Coming back from another app draws the village once more wherever it is not drawn all the time:
  behind that page, behind a dialog and behind the map. A browser may drop such a picture meanwhile.

## 2026-12-27 — The notice on upright phones, and a pattern that fills itself in

- On a phone held upright the notice at the start of a run ("Hôm nay bạn đã chơi phần này nhiều lần
  rồi…") stood for four seconds over the ruler, the clock or another picture of the question. It
  takes the place of VLM's words now, and the "+10 XP" of a right answer floats above it. Where those
  words are the question itself, as with the four sums of the Field on a low phone, the panel asks it
  in the place of its two tools, so that the plot keeps its size while it is counted.
- In "Các số xếp theo một quy luật" a number the child had found stayed a "?" in the question. It is
  written in there now, one after the other, typed or picked, in the levels and in the practice box.
- Changing, comparing and sorting lengths: the last hint said only to write down the numbers one
  knows. It tells the child to count the steps between the two units now. In an addition the hint of
  the ones column spoke of a carried 1 there cannot be; it names the two digits.
- In the garden a hint takes only the room of its words on low screens, so that no key is pushed
  below the edge.
- Behind the English home the 3D village is drawn on one frame of three until a stage is played: a
  tablet shows little more than its edges.
- The settings opened over the English home: "Về màn hình chính", "Đổi người chơi" and a new journey
  left that home standing on the start menu, whose buttons no finger could reach. It gives way now.
- In a window shared with another app VLM's words touched the floor card of the tower in English,
  and up to 760 px of width a first-sound question showed its letter small.

## 2026-12-27 — The big map on phones: the stages in sight, not below the edge

- On a phone the list of stages lay under the map's places, a blurb and the gates, so that one to
  four stages were in sight and the list scrolled inside a panel that scrolled as well. The panel
  stands still now: the places are one row to push sideways, the place's name stands beside "Vào
  chơi", and at least three stages are in sight upright, two on a low phone and sideways, first
  those of the block a child is in. A place still shut says in the same panel how to open it. Phones
  under 720 px of width held sideways keep the panel they had.
- On phones up to 380 px wide the button "Luyện tập hôm nay" showed a calendar and no words. It
  says its name there too.

## 2026-12-27 — The game beside another app, and on an 8-inch tablet held sideways

- An iPad that gives another app a part of its screen, and a small Android tablet held sideways,
  leave the game a window no layout was made for, 700 to 1000 px wide. In the maths levels the zoom
  buttons lay on the progress there and the question on VLM's words, and clocks, areas and long
  sentences had to be scrolled; in the practice box the keys, the hint and the way on lay below the
  edge. Every question of the levels, the English boards and the practice box stands whole in the
  usual sizes of such windows now, in Safari and with the game installed, with its hints, its
  remarks and the way on.
- Settings and the sticker book use the width of those windows too.
- Phones, whole iPads and computers look as before.

## 2026-12-27 — Two windows at once, big numbers, a quicker start

- With the game open in two windows, one wrote its settings over the other's, and with them the
  marks that say when each child had the quick check. Each window now changes only what was changed
  in it. A stage played in both at the same time paid in full twice; it pays in full once.
- Coins, XP and prices from 1 000 up are written in groups of three, as in the textbook: "99 999",
  not "99999".
- The first picture of the world waits until its colours and shadows are ready to be drawn, instead
  of holding up the page. On a computer slowed down four times "Ai đang chơi?" came after 7.4 seconds
  instead of 11.1. Until then the sky's colour stands behind the buttons.

## 2026-12-26 — Nearly twice as many different English questions

- A child who plays an English stage again meets new questions. Over twenty runs of each of the
  179 stages there are 20 057 different ones instead of 10 455, and of all that were asked 4 per
  cent had come in the five runs before instead of 36. A run is as long as before and pays the same
  coins.
- CEC has thirty more words, each with a picture, a meaning and a recording, three sentences for
  every letter instead of one, and twice as many pattern and review sentences. Its questions about
  the time know all twelve hours.
- A letter stage of CEC also asks which letter the words of other letters begin with. The answer
  was nearly always the letter of the stage.
- CEC and the word stages of LOOK ask kinds of question that the workbook has: true or false, putting
  a word together from letters, and in CEC and two stages of LOOK a capital with its small letter.
- LOOK has twice as many pattern sentences, and four reading texts a unit instead of two. The extra
  book and the workbook have more questions in thirteen stages that had few.
- Every new sentence is spoken: 1 347 new recordings.

## 2026-12-26 — Two hands on the glass

- Two fingers on a question, a dialog or a start screen enlarged the whole page, up to three times.
  With the box closed only a corner of the world was left in sight, and nothing a child did there
  brought the game back. A pinch on a laptop's trackpad did the same. Both leave the page alone now;
  in a level two fingers still move the camera, and one finger scrolls what scrolls.
- A tap did nothing while another finger rested on the glass: a thumb that holds the tablet, a thumb
  on the walking stick. Answers, number keys and gates hear the other hand now, once per tap, also
  when a question has just scrolled on to its next step, and so do the things in a level's scene
  while the thumb lies on the question. A finger that scrolls or draws beside the thumb, or that
  comes down on a gliding list to stop it, still chooses nothing.
- A finger resting under a word while reading no longer marks it, nor brings up "Copy, Look up".
- The letters in the field for a save code are larger; an iPhone enlarged the page to it before.

## 2026-12-26 — The child who only learns English can move to another device; help with the step in hand

- "Enter save code" stood on the start screen only, which the grade 1 child never sees: that child's
  progress could be written down as a code but not read in again on a new tablet or from the
  home-screen icon. The button stands beside "Export save code" in that child's settings now, with
  the parents' PIN as before.
- The texts about save codes said that a code starts with "M3D1-"; today's codes start with M3D and
  a newer number, so a parent could take a good code for a wrong one.
- On phones the game's logo lay over "Chào …!" on the grade 1 child's home and over the title of the
  start menu, and once the page was scrolled a tap on "Luyện tập hôm nay" opened the settings or
  loaded the game again. Both screens stand clear of the top bar now, the home also on a tablet
  with several of its blocks open.
- A wrong pick stays marked until the step is done: the button turns red with a small cross, and a
  wrong number stands struck through until the next digit is typed. That holds wherever a step asks
  to choose one answer, right or wrong, or a number: in the levels, the practice box and the
  challenge rounds.
- The garden's hints for a product or a sum say how to work out this very step: what 9 x 4 means,
  one group of 9 less, the row 9, 18, 27, ?; tens for 3 x 20, two parts for 2 x 26, counting on for
  6 + 3, the next number for 9 + 1, the columns of 34 + 28. They used to repeat the sum or the step
  before. An open hint closes when the question is done.
- One wrong digit in a column sum gets a remark about its own column, and about the 1 that was
  carried or lent when the digit is off by just that. It used to say "set the whole sum out again".
- The line over the right-angle questions in the valley says what a tap does: it tests a corner,
  the letter cards choose.
- The number under a finished step is written like the numbers of its question: "8 000", not "8000".
- The forest's last question is "Câu đố của bác Gấu" whatever it shares out; in Vietnamese it was
  called a puzzle about sharing fruit, over stories about balls and cars.
- The number keys keep their place when the display above them fills: with the first digit, or a
  wrong number struck through, they moved down by 4 to 12 px in most levels.
- A notice ("you have played this part many times today…") and the "+2 XP" leave the question alone
  on phones and tablets held sideways and on computers, and in the English levels at every size.
  They lay across the heading, the picture, or on low screens across "8 x 2 = ?".
- Two windows open at once: a run that got its last answer in the other window just before that one
  closed is saved whole, with its day; and what a finished set is worth never goes to another child
  whom the other window brought in meanwhile, with a save code or a new start.

## 2026-12-26 — Laptops and Android tablets get the iPad's question panel

- In the garden, the number fort, the market, the workshop and the cave the question stood in one
  narrow column on every screen wider than an iPad's: a ten-inch Android tablet, the window of a
  laptop. Up to 445 px of it had to be scrolled to, and a hint pushed the answers away. Picture and
  hint stand beside the question there now, as on an iPad, nothing has to be scrolled to, and the
  answers stay under the finger or the pointer. That holds for windows from 1000 x 560 px on.
- On a computer screen of full height the panel stands on the bottom edge and grows upwards, so the
  answers no longer move down with every finished step.
- An 8.7 inch Android tablet held sideways (1007 px wide, 473-601 px high under the browser's bars)
  had to be scrolled in every level. It gets the side-by-side panel of a phone held sideways, and
  the iPad's one as soon as there is height for it. The English boards, the sticker book and the
  other dialogs fit there too. Notices and the "+2 XP" note stand clear of the question on these
  tablets; they used to lie on its first line for four seconds.
- The workshop's ladder of lengths fits the window of a small laptop again, so a notice no longer
  lies on it.

## 2026-12-26 — The practice box: answers clear of the close button, the picture in the middle

- On phones held sideways the close button lay on the end of long English answers: a child who
  tapped there closed the box. Every answer and every word stands clear of it now, and it takes no
  taps beyond its own edge.
- The picture of "Which letter does this word start with?" and of the sentences with a gap stood at
  the left edge of the box on iPads and phones. It stands in the middle, over its question.
- The coins of an answer ("+5 English coins") rose from the upper edge of the box, where nobody saw
  them. They rise from the button that leads on.
- Laptops and small tablets: a maths question stands in two columns, its picture beside the steps,
  and three English answers share one row, so nothing has to be scrolled to.

## 2026-12-26 — Fences whose longer side looks longer

- In the workshop's perimeter questions every triangle and every four-sided fence was one and the
  same drawing, so a side of 18 m could look shorter than one of 8 m. Each fence is drawn from its
  own numbers now: a larger number is a longer side, equal numbers are equal sides.
- A tap on the fence walks the side nearest to the finger. In a flat triangle two sides lie close
  together, and the tap often went to the one drawn on top.

## 2026-12-26 — Phones held sideways: the guide's sign, the sticker book and the sticker board

- VLM's sign, which a child taps to talk, lay half behind the quest card on most of a walk, so its
  words could not be read. It steps clear of the cards now, whole. It does not hop about while the
  child walks past the other signs, and makes room for them once the child stands still.
- The "!" over that sign, which tells the child that VLM has something for them, stays in sight too:
  the card above it used to cut it.
- The sticker book opens on a whole row of stickers, each with its picture at full size. Its title
  and tabs filled the screen before, and no sticker was in sight until the child scrolled.
- The workbook's sticker board has 12 px to spare on the smallest iPhone once it is solved, so a
  meaning that takes one line more still fits.

## 2026-12-26 — What a child has answered is kept when the iPad closes the game

- A run was written only when the child left it by its own button. A reload, a flat battery or an
  iPad short of memory took every answer of it, and as the stage already counted as played today,
  playing it again paid half. The answers are kept after each one now. The next start writes them
  for the child who gave them and says so once; a run that goes on in another tab is left to it.
- A stage played to its celebration counts as finished at once. A child who left that card by "Back
  to the world" instead of "Back to the gate" lost the stars, the bonus and the next stage.
- An English answer is recorded when it is given, as in maths, and not at the tap on "Next". Leaving
  between the two lost it, and the wait between them counted as thinking time.
- The daily set and the quick check count from their last answer on. A child who closed the box
  there, before the closing screen, kept the answers but lost the day: no streak, no coins. The same
  holds when the page itself goes away at that moment: the next start counts the day.
- Two windows of the game open side by side pay the ten coins of the daily set once. The second one
  did not know that the first had counted the day, and paid it again.

## 2026-12-26 — The first-sound board shows which pictures are right

- "Tap every picture that starts with this sound": a chosen picture stayed yellow whatever "Kiểm tra"
  said, also under "Đúng rồi! Giỏi lắm.". Now a picture that does not belong turns red, a right one
  that the child has already found keeps its look, and at the end the right pictures turn green,
  also when the game has to show the answer.
- A child who has found some of the right pictures and none of the others is told that pictures are
  still missing. The remark used to say that the first sound was wrong.

## 2026-12-26 — Small print that can be read, and a world that stays put

- On the smallest iPhone held upright the words over the columns of thousands, hundreds, tens and
  ones were 6 px high. The picture is lower now, its blocks lie flat like bricks, and the words are
  9 px high. The name of the thing beside a ruler stands next to a short bar instead of shrinking
  to fit into it, and the numbers of the close-up stand clear of its ticks.
- "Xong" and the tick key can be read before they can be pressed: white letters on a deeper green.
- A question that ends in "thay cho dấu ?" keeps its last two words together. The question mark
  used to stand alone on the last line.
- The signs of the world hang over the edge of the screen while the child walks past them, and the
  whole screen could slide up with them by 60 to 85 px, away from under the finger. It stays where
  it is now.

## 2026-12-26 — On an iPad the answers stay where they are

- In the five levels that ask on a card (garden, number fort, market, workshop, cave) opening a hint
  pushed the answers up by 40 to 100 px, a whole row of keys, just when a child was about to tap
  again. The hint opens above the question now, and the remark stands beside the hint button.
- On an 11 or 13 inch iPad held sideways the panel hung from the top, so every finished step pushed
  the answers down, by up to 170 px. It stands on the bottom now and grows upwards: from one step to
  the next the answers stay under the finger.
- Four remarks on a wrong sum are shorter in the English version. Three lines long, they pushed the
  keys down under the finger.
- A month's calendar keeps its size when a hint opens.

## 2026-12-26 — The daily practice fits the lowest phones

- With Safari's bars showing, a phone held sideways is 325 to 359 px high. A maths question answered
  wrong with a hint open pushed the last row of number keys under the remark there, and out of the
  dialog on the smallest iPhone held upright. Every key stays in sight now, and the close button no
  longer lies on the question.
- The English questions of the daily practice show the meaning, the remark and "Next" together on
  the same phones. They had to be scrolled once they were answered. On the lowest of them the words
  to put in order have the whole width, and the button that checks them stands at the end of their
  line.
- After the last miss of an English question the answer, its meaning and "Next" fit phones 640 to
  700 px wide held sideways, with the button that says the answer aloud beside them.

## 2026-12-26 — Notices and key hints in a level can be read

- On a phone held sideways a notice, such as the one that a stage gives no more coins today, lay
  across the guide's card, so neither could be read. For its few seconds the notice has the card's
  place to itself now. In the Valley it stands below the zoom buttons. The "+10 XP" of a right answer
  floats above it.
- The line about the number keys under the answers, shown on computers, has 13 px letters in the
  nine levels that have one. They were 11 px.

## 2026-12-26 — A double tap that opens or leaves a screen counts once

- A double tap on the cross that leaves a level loaded the whole game again: its second tap landed
  on the logo, a link to the start page, that comes up under the finger. The second tap counts for
  nothing now.
- The same goes for every button that opens another screen: a double tap on "Map" also dropped the
  place that was chosen there or picked another one, one on "Lessons" started a lesson, one on a
  child's card pressed the menu behind it, and one at the end of an English run opened or closed a
  group of stages.
- A second tap that slips just beside the button counts for nothing as well, and so does one that a
  busy iPad gets round to late.
- The same digit twice in a hurry is two digits of the parents' PIN. The second one was often lost.
- An English page says that it is English, so a screen reader reads it in an English voice.
- The pictures of "eleven" and "twelve" are one blue key each. They were two keys that broke into
  two rows in a small cell.
- After the third miss the meanings under a first-sound board stay in sight on the lowest phones.

## 2026-12-25 — Questions fit the lowest phones held sideways

- With Safari's bars showing, a phone held sideways is 320 to 352 px high. The questions of the
  cave, the market, the number fort, the workshop, the garden, the Valley and the field fit there
  without scrolling now, with hints and remarks open too, and what the child taps in the scene
  stays in sight beside them.
- On an iPhone with a notch the panels, the leave button, the zoom buttons and the guide's words
  stand clear of the notch, of the strip below and of each other. The English boards no longer
  lose the foot of the button that checks an answer.
- On a phone held sideways the button that checks a sentence or a word put in order stands beside
  the listen button. It lay below the tiles, out of sight for long ones.
- On the smallest iPhone held upright the workshop no longer scrolls with a hint open.
- In the last challenge of the field the zoom buttons lay on VLM's card on phones up to 331 px
  high, and the last keys of the number pad ran out of the panel on the smallest one. They stand
  apart now.
- Held sideways, an iPhone made the words of a question about half as large again as they should be.
  They keep their size now, and so do the buttons on iPhones that still run iOS 18.3 or older.

## 2026-12-25 — Answers fill their row and stay inside their buttons

- In the cave, the market and the number fort the answers share the width of the panel, four in a
  row or two and two, on upright phones and on computers. Only whole sentences have a line each,
  and so do the long answers of the garden on an upright phone.
- On an iPad held sideways a number read out in words ran up to 67 px past the panel of the number
  fort. It takes two lines there now, beside a short answer too.
- Long words stay whole: "firefighter" and "swimming" broke in the buttons of a small phone.

## 2026-12-25 — The Valley, the field and the city on small phones

- In the Valley the lengths written on the stone blocks stand clear of the letters, and the
  letters are placed again when the screen turns. The marks on the board show only once they stand
  where they belong.
- In the field the numbers of the rows keep clear of the screen's edge, and the sum stands above
  the panel, with the fourth hint open too.
- In the city a floor stays high enough to tap on a narrow phone.

## 2026-12-25 — A double tap on a wrong answer is one miss

- An eager finger often taps twice. On a wrong answer that counted as two misses, and after the
  third the game tells the answer: two double taps were enough. The second tap counts for nothing
  now on the English boards, on the question cards and on the stones and shapes of the Valley.
- The button that checks the pictures of a first sound rests after a wrong check until the child
  picks other pictures, as on the other boards.

## 2026-12-25 — Smaller corrections

- The challenge rounds lay their number keys six to a row on an upright iPad, and four short
  answers two and two on a phone held sideways.
- Every page of the English stickers fits an iPad held sideways under Safari's bars.
- Three skills have the same name on the parents' page as in the sticker book: the child picks the
  right result there, nobody looks for a mistake.
- Where a device asks for less motion, the "+10 XP" line on a button leaves after a moment. It
  stayed for good.

## 2026-12-25 — The forest, the tower and the city keep more of an iPad free

- On an iPad held upright, or sideways with Safari's bars, the question lay in a box of up to
  79 per cent of the screen's height, over the scene it asks about. It lies in a few full-width
  rows along the bottom now, at most 48 per cent high, and its sums are as large as before or
  larger. Only the challenge rounds keep their own panel.
- The remark on an answer stands beside the hint button, so the answers stay under the finger.

## 2026-12-25 — Questions fit 13-inch iPads too

- The questions that still scrolled on a 13-inch iPad fit their panel now, upright and sideways,
  with Safari's bars or without. Held upright the picture stands on the left and the question on
  the right, as on smaller iPads.
- Held sideways a number pad has six keys to a row, and the banknotes start beside the question
  instead of below an empty row.

## 2026-12-25 — Numbers and words in question pictures stay readable on phones

- A picture that shrinks to fit a phone took its numbers and words down with it, to 5 px in places.
  They keep at least 10 px now, or the largest size a crowded picture has room for, in the levels
  and in the practice dialog, on phones of 360 × 640 and up, held upright or sideways. None is cut
  by the edge, touches its neighbour or lies on a line of the drawing.
- On upright phones with the browser's bars showing, the clock and the calendar of the market grow
  into the free room and give it back when a hint opens.

## 2026-12-25 — The shop uses the width of the screen

- On iPads and computers the shop shows its items in three or four columns. On an 11-inch iPad the
  first page scrolls by 340 px instead of 962 held sideways, and by 93 instead of 588 upright.
- On a phone held sideways the coins stand beside the title and the two lines about what a shop is
  stay away, so the first two or three items are in sight at once. None was before the child
  scrolled.

## 2026-12-25 — English questions fit a phone while Safari shows its bars

- Safari's bars leave a phone a low page: 553 px on the smallest iPhone held upright, 331 px held
  sideways. The instruction, the button that says the sentence, the board and the answers of every
  kind of question stand clear of each other there now. So do the meanings that appear once it is
  solved. Held sideways, the word search and the sentence builder still scroll inside their board,
  and so does the word search on the smallest iPhone held upright.
- A reading of three lines with its question, and four sentences to put in the order of the
  pictures, fit a phone held sideways too, from 320 px of height on. They ran out of the panel by up
  to 62 px, and longer answers broke in their cells ("lunchbo/x"). On phones 360 px high the check
  button of the sticker and the colour boards was cut.
- Letters are as large as the room allows: letters to choose, single words and short sentences to
  match are 16 to 26 px high, the capital letter of a letter pair 36 to 44 px.

## 2026-12-25 — English questions use the room of an iPad

- Answers and lines to read are 24 to 26 px high, letters to choose 40 px, and pictures and buttons
  grow with them. A short question stands in the middle of the free room, not at its top.
- The meanings have a place of their own once a question is solved. They ran over the remark and
  the buttons in some kinds, and the question itself moved by up to 37 px when "Next" came in.
- Held sideways, the English home screen has two columns.

## 2026-12-25 — The toast and the points stay clear of the question

- In a level the note "you have played this part many times today" lay over the question and the
  number keys for a few seconds. It stands at the top left now, and "+2 XP" beside the panel. On a
  low phone held sideways the note still covers a corner of what VLM says.
- "+2 XP" stayed on the screen where the device asks for less motion. It leaves by itself now.

## 2026-12-25 — Two quick taps count as one when the button has changed

- A child who tapped "Next" twice answered the question that had just come in. A second tap within
  0.15 seconds counts for nothing now when the button under it is a new one or says something new,
  in the levels and in the dialogs. The same button pressed again counts, so 11 can be typed fast.

## 2026-12-25 — The Valley's stones answer every tap

- A hint or a remark makes the panel higher, and the board moves up to make room. Its buttons
  followed one picture later and then glided for 0.15 seconds, so a quick tap, or any tap on a slow
  tablet, landed where a stone had been and counted for nothing. They stand in their new places at
  once now.

## 2026-12-25 — English sentences heard once play without a network

- The game meant to keep every clip a child has heard, but a browser asks for sound in pieces, and
  pieces were never kept. The first time a clip plays it is fetched whole and stored now.

## 2026-12-24 — English asks something new before it repeats

- With a book unlocked, every round that had an item of the book played it, so the same few came
  back run after run and the game's own questions hardly ever showed: 13 of the 390 written for
  the extra exercises, 386 now. The book's items of a stage still come first. Once the child has
  met them, a round asks one of the game's own questions they have not met yet, then an earlier
  stage's book item, and repeats the one met longest ago only when nothing is new.
- The game remembers the last 72 questions of an English skill, 24 before. Maths keeps 24.
- Counted over 20 runs of each stage with the four books loaded: 16,918 different questions instead
  of 10,439, and 13 % of the questions had come within the five runs before instead of 36 %. No
  question was written for this; runs are as long as before and pay the same.

## 2026-12-24 — A second tap spares the next step

- In a question of several steps the answers of the next step often stand where the last ones did.
  A child who tapped the right answer twice in a row answered the next step without having read it.
  For 0.4 seconds another tap on the same place counts for nothing now, in the levels and in the
  practice dialog. Every other button answers at once, so a number typed without a pause is kept
  whole; only a first digit whose key stands exactly where the last button was can still be lost.

## 2026-12-24 — A screen reader says each hint once

- In the cave, the market, the number fort and the workshop a hint was read out twice: by the box it
  stands in and by the game's own announcement. Only the announcement is left.

## 2026-12-24 — The Valley's question stands beside the board on low iPads and laptops

- On an iPad held sideways in Safari, and on a laptop, the question lay across the bottom and left
  the stone board a low strip. It stands beside the board now, as on full-height iPads, so shapes
  and blocks are between 40 and 50 per cent larger, a circle about a quarter. A line with its
  midpoint is up to a third shorter than before; it is still easy to tap.
- A hint no longer moves or shrinks the board there.
- Answers of a letter or a number share the row. They stood as small squares at its left end.

## 2026-12-24 — Questions fit iPads without scrolling

- On iPads of up to 11 inches, upright and sideways, with Safari's bars or without, every question
  of the garden, cave, market, number fort and workshop fits its panel in every state: asked,
  answered wrong, with all hints open, solved. Some scrolled by up to 320 px. On 13-inch iPads a
  few still do. Where the panel lies along the bottom the picture stands on the left and the
  question on the right.
- A picture never grows when a hint or a remark appears; it gives height back only where that needs
  the room. In the garden an upright iPad shrank a column sum to a third of its size as soon as a
  hint opened; it keeps its size now.
- The remark on a wrong answer stands beside the hint button, so the answers stay where they are
  and a quick second tap cannot hit another one. In column sums, on the tiling board and with the
  banknotes they still move, by up to 70 px, and with all three hints open in three questions of
  the workshop, by up to 33 px, but no other answer comes under the finger.
- On an 11-inch iPad held sideways four times of day stand two to a row, so the clock above them
  keeps its size when a hint and a remark appear.
- Still small: on a full-height iPad held sideways, two pictures of the workshop have letters of 8 to
  9 px while a hint is open (two thermometers, the area of a square).
- Setting a clock: on low iPads the clock face stands beside its buttons.
- Without a picture the answers to choose from share the whole row. They stood as small buttons at
  its left end.
- The panels of the garden and the number fort no longer cover the cards of the level, and the
  tiling board and the banknotes no longer cover what VLM says.
- The banknotes stand beside the question about them, not below it.
- In the field the button to the next plot is in sight on low upright iPads, with a hint open, too.
- The sticker book uses the width of an iPad. Most of its pages no longer scroll, and the longest
  page scrolls between a third and two thirds less.
- In the sticker book, the settings, the world map, the choice of the child and the English home
  screen no word is smaller than 13 px, and every button is at least 44 px high.

## 2026-12-24 — The Valley's stone blocks can be read

- "Choose all the cubes" drew its four blocks to one scale, so a cube of 1 cm beside a box of 9 cm
  was a few pixels wide and lay under its own lengths. Now every block is large enough to see, and
  the lengths written beside it say how large it is.
- Each of the three lengths stands outside the block, beside the edge it belongs to, turned or not.
  On iPads, and on phones held upright from 360 × 640 up, none covers another or the letter of a
  block. On lower phones some still cover part of each other.
- The two turn buttons turn every block where it stands. They used to turn the whole board, which
  shrank it and pushed the blocks together.
- The blocks are of blue stone. They had nearly the colour of the board. The six faces of a lifted
  block and a block that was chosen show their colours, which had come out nearly white.
- The board takes its place as soon as a question, a hint or a remark is there. It used to jump a
  third of a second later.
- On an iPhone SE in Safari the question card covered two of the four blocks. The letters to choose
  from now share one row there, in the Market and the Number Fort as well.

## 2026-12-24 — The field's hints follow the plot

- A plot that is turned while a hint is open takes the hint with it. "There are 3 rows of 8" stood
  over eight rows of three, the numbers beside the rows went away with the turn, and over a missing
  number the hints counted the rows the plot had before.
- The numbers beside the rows stay on the screen when a child zooms in. On iPads held sideways one
  tap on + cut them off and two took them away.
- On phones held sideways the button to the next plot stands right under the answer, and the hint
  under it. On the smallest, 568 × 320, it lay below the edge of the panel after a solved round. On
  phones up to 700 px wide, those with a notch included, the four sums to choose from, the sum in a
  question and the hint beside them are whole now.
- The key R no longer turns the plot behind the puzzle that ends a run.

## 2026-12-24 — Every sticker has a name

- 121 of the 268 stickers showed the internal code of their exercise instead of a name. All have a
  Vietnamese and an English name now.
- The longest older names were shortened, so that each one fits its card on a phone.

## 2026-12-24 — Shop, sticker book, settings and map are readable on phones

- The small words of these screens, of the practice dialog and of the bridge quiz stood at 10 to 12 px
  on phones. They are 13 px now, and the dialogs are at most a few pixels higher for it.
- Held sideways, the settings, the sticker book and the choice of the child are more compact, so a
  child scrolls less, and nothing lies under a notch. The badge "Lần trước" stands clear of the face
  of the child who played last instead of on it.
- A switch in the settings no longer takes taps meant for the close button above it.

## 2026-12-24 — Sums stay whole wherever a level writes a sentence

- A sum, a number with its unit and a unit written with hyphens stand on one line in the remarks,
  hints, stories and questions of all levels, in the challenge rounds, in the practice dialog and in
  the hints of the bridge quiz. Only the question cards did so before. In a narrow column "2 849 −"
  stood over "2 217", which reads as two numbers, and "xăng-ti-" over "mét", which reads as metres.
- A sum longer than its line breaks at a sign and not between a number and its unit; only the lowest
  phones held sideways still break it where they must. "Vuông" stays with its unit as well: without
  it an area reads as a length.

## 2026-12-23 — The walking world on phones held sideways

- The joystick is free. The practice buttons and the quest card lay on it, so a finger that wanted
  to walk opened a lesson. This matters most in the installed app, which always runs sideways on
  Android phones. The player card now stands beside the crown, the practice buttons share a row,
  and the open quest card uses the width of the screen instead of its height, with the practice
  buttons beside it.
- On the world map the title no longer covers the market on small phones.
- Buttons, cards, title and map list stay beside a notch.

## 2026-12-23 — Lesson 7 reads kilograms off a scale

- New question in lesson 7, and in lessons 8 and 44, which ask again what lesson 7 asks: a cat, a
  watermelon or a suitcase stands on a scale and the child reads the needle. At first every number
  is printed. Later the needle stands between two printed numbers, or a second weight has to be
  taken away from the reading. This closes the follow-up of 2026-12-05.
- Lessons and daily practice ask it, the workshop does not. It does not count for a lesson's stars,
  so a child who has finished lesson 7, 8 or 44 keeps the stars.
- Machine-doable coverage of the maths book is 488 of 490 uses. Building numbers from digit cards
  in lesson 46 and one small ordering question in lesson 1 stay open.

## 2026-12-23 — Maths levels fit phones held sideways, Forest and City stay in sight

- On a phone held sideways the questions of the garden, cave, market, number fort, valley and
  workshop no longer scroll in Vietnamese on screens of 667 × 375 and more; the workshop used to
  scroll by up to 500 px. On the lowest screens, while Safari shows its bars, a few questions with
  a hint and a remark open still scroll by up to 24 px.
- The workshop's tile boards are a picture that fits the phone, with squares of about 15 px on the
  smallest phone held sideways and 20 px or more upright. iPads keep squares of 44 px.
- Held upright, the questions of all ten levels fit phones of 375 × 667 and more in Vietnamese. On
  an iPhone SE with Safari's bars (375 × 553) they never did: the workshop's picture lost its
  button and the forest scrolled by up to 81 px. Now a question that was just asked fits there too,
  and only the workshop still scrolls, by up to two lines while a hint is open.
- On low phones held upright the field's plot stays in sight above the number pad and above the four
  sums to choose from, turned or not, with every hint open and in the smaller view. On an iPhone SE
  with Safari's bars the pad lay over the whole plot, so there was nothing left to count. After the
  answer the sums and the button that turns the plot stay, because VLM asks to turn it. The forest's
  friends are drawn up to twice as large there.
- In the field VLM asks what the panel asks. Once the plot was planted the line on top still told how
  to plant, and over "4 × ? = 12" it asked how many plants there are, so a child who answered that
  was told it was wrong. The first round tells the story and asks its question in one breath.
- The numbers a hint writes beside the field's rows stand before the plants and no longer lie on each
  other. On phones held sideways a sum of the field no longer breaks over two lines.
- Turned round by half a turn, a phone has its notch on the other side, and the forest and the city
  move over at once.
- Column sums keep their picture on phones, and the number typed in the city is always seen.
- A number such as 10 000 no longer breaks over two lines in the garden and the number fort.
- In the forest the friends, the counts, the baskets and the fruit pile stand in the part of the
  screen the cards leave free, on phones, on iPads and in low laptop windows. Held sideways the
  panel used to cover all of it, and on iPads with Safari's bars the line on top hid the friends.
  On low or narrow screens six to ten baskets stand in one row, and the counts are as large as the
  distance to the next one allows, so no count covers another.
- In the city the house numbers, the parcels with their sums and the building whose windows are
  counted stand in the part of the screen the cards leave free, too. On a small iPad the line on
  top hid every house number, and on phones the parts of a floor and the totals lay on each other.
  Now no label covers another, and all of them follow the street when a child zooms.
- A house takes its parcel wherever it is tapped, on the door, the roof or the number. Only the
  ground before the door used to count. A parcel that slipped no longer answers by itself.
- On the smallest streets a door is nearer than a finger may slip. A parcel dragged at least 22 px to
  a door there counts all the same; a shorter way chooses the parcel, and a tap on the house sends it.
- A parcel held over a house waits at its door with a ring around it. It used to vanish behind the
  house.
- On a phone with a notch no house, window or friend stands under the notch.
- A tap that slips up to 32 px on the glass still counts in the field, the forest and the city.
  From 10 px on it used to do nothing, or to put a parcel back without choosing it.
- A fruit or a parcel moved by hand is no longer the chosen one. After a tap on it and a real drag
  the next tap moved a fruit nobody had chosen, or gave an answer in the city, and Enter went to
  the forest instead of the number pad.
- The tower, the city and the forest fit iPads held sideways while Safari shows its bars; they
  scrolled by up to 74 px. On small iPads held upright the tower's panel no longer covers its
  floor card.
- Sums in the forest and the tower stay on one line on the smallest phones, and the cards around
  a question no longer lie on each other. On phones over 900 px high the progress card hung in the
  middle of the screen, on the panel of a long question.
- Stars earned in a later stage before stage 1 are kept. The LOOK workbook and the extra book
  open their stages in the main book's order, and such stars used to be lost. The last card of
  such a run no longer promises the bonus that only the finished level pays.
- A lesson that waits for its first English question is no longer ended by the dialog closed
  just before it.

## 2026-12-23 — Even answers, lessons that close cleanly, hints that help

- Answers in the practice dialog stand in even rows as wide as the dialog. Three used to break
  into 2 + 1 and four into 3 + 1, each as wide as its own words.
- A lesson closed with its X no longer closes the next dialog the child opens, and its progress
  is saved once.
- The practice dialog keeps the right layout in Safari 18 to 26.4 too. A new CI job opens it in
  WebKit 26.0 on every pull request.
- The millimetre ruler numbers its centimetres and shows both ends of the object enlarged,
  instead of 90 tiny numbers.
- Clearer questions: "How many days is it from the 2nd to the 23rd?", savings "in two weeks",
  "How much is this banknote worth?". Hints about line diagrams take two lines instead of four.
- Hints of the cave no longer repeat the question (they were up to 173 letters long), and every
  question there has a third hint of its own.
- Counting full cars no longer gets the hint for the cars needed. The note after a wrong digit in
  a column sum fits every column, not only the ones. When one false sentence or one wrong parcel
  is left, the third hint no longer points at it, which left only the right answer.
- Trips go in cars of four seats or more and twelve cars at most ("100 children, 3 to a car"
  needed 34), and no evening is above 34 °C.

## 2026-12-23 — Daily practice and lessons fit iPads and iPhones in Safari

- In Safari the practice dialog kept the layout of an earlier moment, so from the second
  question on it scrolled, up to 263 px on an iPad. Its compact layouts now follow what is on
  screen.
- A question's picture takes all the room the dialog has left, in every state, instead of a
  fixed share of the screen. Nothing offers a hint that is already open.
- Questions asked in words fit iPads held sideways and low phones without scrolling, also
  after a wrong answer with every hint open.
- The tick of a finished step always stands beside its answer, and steps keep their numbers.
- Names of points, lengths of edges and thermometer names no longer lie on a line or outside
  the picture.
- Every lesson name is shown whole on phones: 6 of 81 were cut in Vietnamese, 30 in English.
- Questions about area, perimeter, solids, months and number-line jumps say exactly what is
  asked; a swapped "3 dm 40 cm" gets its own explanation.
- Hints and wrong-answer notes speak about the step being asked: no carry is blamed in a
  column without one, no other column is named than the one asked, the third hint adds
  something to the second, and the note about the hour hand is true at every minute.

## 2026-12-23 — Coloured answer buttons, complete questions, readable cards

- Answer buttons and number keys in daily practice, lessons and challenges look like the
  coloured pads of the maths levels instead of the browser's grey buttons. Their size is
  unchanged.
- A sum with a missing digit keeps every zero: "?0 993" was shown as "?993" and could not be
  solved. Sums and big numbers are never broken over two lines.
- The hardest two-step word problems say what to find before asking which calculation fits.
  Writing 109 cm as metres and centimetres no longer offers "0 m 109 cm" as a wrong answer.
  24-hour clock, two-week table and temperature questions say exactly what is asked, and
  English questions contain no Vietnamese words.
- In the practice dialog a question's number stands beside its question, answers keep the
  full width, and the first line stays clear of the close button.
- The cards in Hang Đố Vui are readable over the dark scene (at least 4.5 : 1), long row names
  stay inside their table cell, and the numbers on the balance weights no longer overlap.

## 2026-12-23 — Hints for measuring, geometry and time

- Measuring, geometry, expression, written-calculation, clock and calendar questions no longer
  share a neutral second and third hint. Each form of question has its own rule and next step,
  in Vietnamese and English, on two short lines.
- Thung Lũng Hình Học: when M is not the middle of AB, the round no longer calls it the middle.
  M is on the board from the start and the hint uses the two-part rule.
- English calendar questions say 2nd and 21st.

## 2026-12-23 — Levels stay clear of a notch and of iPad buttons

- On a phone with a notch held sideways, the guide, the zoom buttons, the progress card and the
  question panel of every maths level stay clear of the notch.
- On iPads held upright the guide cards no longer lie under buttons, and the zoom buttons no
  longer cover the progress dots.
- The square-counting question no longer scrolls on a 10.2-inch iPad.

## 2026-12-22 — Hints and explanations that fit the question on screen

- Hints: 92 maths skills had one hint for every kind of question. Number, calculation,
  fraction, money, chance, table, time and unknown-number questions now get the rule of the
  question on screen, in Vietnamese and English. The forest no longer asks to count fruit that
  is not in the picture.
- A hint leaves with the step it belongs to, and the next step gets its own.
- Wrong answers: the explanation uses the sign of the question, never shows a hidden digit or
  the answer, and fifteen sentences were rewritten in Vietnamese and English. Typing the whole
  sum where one digit is asked now says to write only the last digit and carry.
- Word problems about an unknown number end with the question the story asks ("Lúc đầu Trang có
  bao nhiêu cái kẹo?"), and the books table asks about groups at every level.
- Clock questions name the right part of the day: 1 to 6 giờ chiều, 7 to 11 giờ tối.

## 2026-12-22 — More exercises fit phones and iPads without scrolling

- The challenge that closes a level fits phones and tablets, and stays clear of a notch. On a
  phone held sideways it scrolled up to 338 px and its lower keys lay under the panel's edge.
- Setting a clock on phones and tablets held sideways: the hands no longer stick out of the
  face, and the buttons stay on screen.
- Letter tracing on phones and iPads held sideways; where two dots start at one point, only the
  dot to press shows its number.
- "Same first sound" pictures, English read-and-answer questions, the ten hint groups of the
  bridge quiz, and the hints and sums of a fact family in the tower and the forest.
- Long answers stay inside their buttons in daily practice and lessons. In English sentence
  order a long word such as "sunglasses" widens its own slot instead of covering the next one.
- Cánh Đồng and Xưởng Đo Đạc on short phones held upright. The zoom buttons no longer cover the
  progress badge there, in any of the nine levels that have one.
- On a phone held sideways the steps area moves to the step being worked on.
- World labels no longer peek out from behind the area card while it arrives.

## 2026-12-22 — Maths levels are playable on phones held sideways

- Cánh Đồng, round 1: the soil cells sat below the screen, so a child could not plant and
  the round could not go on. The panel now docks at 320 px, every cell is on screen and
  tappable, and the zoom buttons no longer cover the guide line.
- Thung Lũng Hình Học, round 1: the panel covered the set-square corners and the circle
  points, so taps did nothing. The panel is narrower, the guide line runs along the top,
  and the camera frames the board in the part of the screen that stays free.
- Khu Vườn, Hang Đố Vui, Lâu Đài Số, Rừng Nhân Chia and Tháp Toán Học: the whole number
  pad and the hint button stay on screen; the panels scrolled 27–140 px at 740x360.
- The bridge quiz (99 px of scrolling at 740x360) and the English island's word-order
  sentence now show the question, answers, hint and check or build button at once.

## 2026-12-22 — Heavy practice items fit upright phones once answered

- In "Luyện tập hôm nay" and "Ôn theo bài", the longest picture items (nine-step
  subtraction, five-step column sums, area, radius and polyline items) no longer scroll
  or cut the next button off after a wrong try or a full answer. They ran up to 80 px past
  short phones and 162 px past 412x839.
- Done steps read on one line there, and the number pad of a picture item goes six keys
  wide on short phones. While feedback shows, the picture is smaller; it keeps its size
  while the child is still answering.
- The picture layout test now pins its date and profile, so it measures the same four items
  on every run instead of a random draw.

## 2026-12-22 — Easier targets and whole headings on phones

- Fence sides in Xưởng Đo Đạc have a touch band of at least 44 px (24–30 px before); the
  drawing is unchanged. The dialog close button is 45 px on short phones, and the toolbar's
  "?" button keeps 44 px on narrow ones.
- The quest card's small heading wraps to two lines instead of losing its last words, and
  the lesson list opens with its last visible row whole.

## 2026-12-21 — Small text raised to 13 px

- Text a child reads at 9–11.5 px on the welcome card, the HUD, the world labels and the
  shop heading is now 13 px. Quest step names wrap onto a second row of cells instead of
  shrinking, and the left HUD column is tighter so it stays clear of the joystick and the
  VLM label.

## 2026-12-21 — A parent PIN before buying a real gift

- Buying a real gift with E coins now needs a parent PIN on the device. With no PIN set,
  the gift card shows "Nhờ bố mẹ đặt mã PIN" and a button that opens the PIN keypad (set
  twice); the child then asks to buy again, and no coins are spent before that. With a PIN
  set, buying works as before, with no PIN entry at purchase. A gift bought before a PIN
  existed, or left pending after "Quên mã PIN", still asks for a new PIN, set twice, at its
  first delivery step; a new test covers that path.

## 2026-12-21 — Quest card folds to one line on phones held sideways

- On phones held sideways the quest card now starts folded and shows only its heading
  line, so "Luyện tập hôm nay" and "Ôn theo bài" are on screen; before, the HUD column ran
  past the frame and both buttons were off screen. Tapping the card brings back the quest
  title, progress and the sticker book button.

## 2026-12-21 — Practice dialog fits the shortest upright phones

- At 375x667 and 390x664, English items once answered and picture items with the hint
  open no longer scroll the practice dialog (they ran 5–39 px past it). There the title
  drops to 20 px, the gaps tighten, the hint button keeps a 45 px floor and the picture
  caps at 17% of the screen height. The two practice dialog layout tests now measure both
  frames.

## 2026-12-21 — Practice dialog and maths panels fit smaller iPads

- On iPad 9.7 and 10.2 held upright (768x1024, 810x1080) practice items use the compact
  English layout and the picture caps to the room left, so nothing scrolls, including an
  area-counting item answered wrong with the hint open. On iPads held sideways with a
  short screen (1024x768, 1133x744) the small eyebrow and badge give way to the item.
- The workshop and market panels no longer scroll on compact iPad landscape and iPad mini
  upright, and the guide card and the tower progress no longer cover the panel.
- iPad Pro 11 keeps its layout. A new test measures the practice dialog on the four
  smaller iPads.

## 2026-12-21 — Welcome card fits phones held sideways

- At 740x360 the welcome card ran 8 px past the top and the bottom of the screen and the
  second play button was partly off screen. It now fits every phone landscape frame, with
  play buttons 56 px tall.

## 2026-12-21 — Maths done cards fit whole on phones

- The done cards of the maths levels (field, forest, city, tower, garden, valley,
  workshop, cave, market, numberfort) fit one phone screen with the back button in view
  and no scrolling. iPad keeps the roomy card.

## 2026-12-21 — Island done card fits whole on every phone

- The English island's done card now fits one screen with the back-to-gate button in
  view on every phone. It sat 98–236 px below the fold on every phone size, including
  412x839, so a child could only leave through the corner "back to the world" button.
  The medal, title and stars compact on narrow screens and harder in phone landscape;
  text stays at least 13 px and the button at least 44 px. iPads already fit and keep
  their layout.

## 2026-12-21 — Workshop and market panels fit the shortest upright phones

- At 375x667 and 390x664 the workshop ruler station (length ladder) and the market
  clock item no longer scroll inside their panel while asking, with the hint open or
  after a wrong answer, and the hint button is no longer covered. The unit-ladder
  picture keeps a 90 px cap so its unit labels stay readable (about 11 px).

## 2026-12-21 — Five English kinds fit the shortest upright phones

- At 375x667 and 390x664 trace-letter's hint button is back on screen, word-search no
  longer scrolls inside the item while asking, and number-pictures, listen-pick-picture
  and case-pair fit after a wrong try. The trace pad shrinks to about 240 px on these
  frames, and word-search hides its instruction line once the hint gloss shows. Taller
  phones and iPad are unchanged.

## 2026-12-21 — Number items fit short upright phones with the hint open

- On short phones held upright (360x740, iPhone SE, iPhone in Safari), a practice item
  with a wrong answer and the hint open now fits the dialog without scrolling (it ran
  59–112 px past the frame). The small "item n of 5" line and the badge give way there,
  and the number pad goes four keys wide; the dialog title still shows the item count.

## 2026-12-20 — Long word choices share a row in phone landscape

- In the practice dialog on phone landscape, long word choices (reading a number in
  words) sit two per row and wrap inside their button, so the item no longer scrolls
  (9 px while asking, 40 px with the hint at 740x360). Buttons stay at least 44 px and
  the text size is unchanged.

## 2026-12-20 — Workshop ruler ladder fits upright phones

- The workshop ruler station's length-ladder panel no longer scrolls inside on upright
  phones (360x740) once the hint and the wrong-answer feedback show.

## 2026-12-20 — Practice dialog scene picture on iPad portrait

- In the practice dialog on iPad portrait, a maths scene picture caps a little lower
  (38vh instead of 40vh), so the hint and the next button stay inside the frame.

## 2026-12-20 — Maths scene items fit upright phones and iPad landscape

- In the daily and lesson practice dialogs, maths items with a scene picture no longer
  scroll on upright phones and iPad landscape: the picture sits beside the answers on
  iPad landscape, the number pad is narrower on upright phones, and the sideways
  overflow on phone landscape is gone. iPad portrait keeps its layout.

## 2026-12-20 — Steadier test runs

- The LOOK Extra own-items guard test skips slots that never show a sentence line, with
  a one-item probe per slot, so coverage is unchanged and it drops from 18.6 s to 6.1 s
  in the full suite, well below its 30 s timeout.
- The practice-dialog no-scroll e2e spec pins the profile id, so the daily draw no
  longer fails at random about half the time.

## 2026-12-20 — Raise practice dialog buttons to a 45 px floor

- The leave button, the lesson rows in the lesson review box and the maths
  step answer buttons are now at least 45 px tall at every frame, so they
  clear the 44 px touch floor.

## 2026-12-20 — Math question panels fit low phone frames

- Workshop, numberfort and the other levels no longer scroll inside their
  panel on a phone turned sideways, the hint and next buttons stay in view,
  and the market panel stays on screen on narrow phones. iPad portrait is
  unchanged; on iPad landscape the market clock picture is capped at 300 px
  so the panel fits. The city panel is narrower on phone landscape so it
  does not cover the house number badges, and the key-help row hides only
  on phone landscape — desktop keeps it.

## 2026-12-20 — Fit daily and lesson dialog items on short frames

- Daily practice and lesson review dialogs now fit phone portrait, phone
  landscape and tablet landscape without scrolling inside the item frame; the
  English listen button keeps a 44 px touch target at every size.

## 2026-12-19 — Spelling, sentence-builder, sentence match and true/false fit low frames

- The four light-overflow kinds go compact on low frames (45 px tiles and
  blank slots, 64 px match cards, two-column gloss; phone landscape one
  column with the cue and listen rows given to the board), so asking and
  solved states fit the asking panel without inner scrolling at six
  frames, including the sentence-builder sideways overflow on long
  sentences. iPad portrait keeps the regular sizes. A new no-scroll spec
  measures all four kinds. CEC order-words shares this CSS and still
  scrolls inside its item by 80–110 px on phone landscape.

## 2026-12-19 — Value-check drawings load only when a lesson can play them

- The workbook value-check scene drawings moved behind a dynamic import: lessons
  without that kind no longer download or parse them, while the service worker still
  precaches the chunk for offline play. A lesson whose script holds a value-check slot
  preloads the drawings, and if they fail to load the slot plays its own
  sentence-builder fallback instead of a blank board.

## 2026-12-19 — Word-search and number-pictures fit low frames

- On low frames the word-search board goes compact (44 px letter cells,
  two-column gloss) and number-pictures puts its story lines beside a
  two-by-two picture grid, so both fit the asking panel without inner
  scrolling on phones in portrait, iPad landscape and, for
  number-pictures, phone landscape. Word-search in phone landscape still
  scrolls inside the item area: a 7x7 grid at the 44 px cell floor is
  taller than the row the panel leaves. iPad portrait keeps the regular
  sizes. A new no-scroll spec measures both boards at six frames.

## 2026-12-19 — Extra-book same-stage sentence fixes

- Twelve own-written extra-book questions that repeated another question in the same
  stage (stages 22, 25, 28, 40, 44, 48 and 54) now ask something different, and two
  stage 54 reading questions now name only their section's words, with recorded
  clips for the new sentences.

## 2026-12-19 — The repeat meter and the docs cover the extra book

- The English repeat meter now reports all four books, the extra book with all 57
  stages, and the standing docs describe the fourth book and its pack. No game
  behaviour changes.

## 2026-12-19 — Guard against own-written sentences the generator already draws

- A new test checks every own-written extra-book sentence against what its own
  stage generates (200 seeds per slot and tier), so extra practice stays new.
  Twin sentences are listed by a report tool instead of blocking the build.

## 2026-12-19 — Extra-book stages 3–10 sentence fixes

- Twenty-three own-written extra-book questions (stages 3–10) now use sentences the
  generator does not also draw, colours that match their pictures, and no repeats of
  sentences already in the game, with recorded clips for the new sentences.

## 2026-12-19 — Extra-book sentence fixes

- Nine own-written extra-book questions (stages 25, 29 and 54–57) now name only their
  section's words and use sentences the generator does not also draw, with recorded
  clips for the new sentences.

## 2026-12-19 — Four more own-written extra-book questions

- Stages 9, 14, 19 and 20 each gain one more own-written question with a recorded clip.

## 2026-12-18 — Own-written questions join the Look Extra book

- Extra-book rounds can now draw a question written for that stage and slot when no pack
  item fills the round, scored under the slot's skill as before; stages 21–24 (the body
  unit) carry the first 36, with recorded clips for their new sentences. The other books'
  questions are unchanged. Stages 25–38 (home, town and animals) add 99 more, again with
  recorded clips for their new sentences.
- Stages 39–57 (clothes, food, the beach, activities, the last reading extra and the
  bonus) carry 128 more own-written questions, each stage at least 30% on top of its
  section's pack count; with recorded clips for their new sentences.
- Stages 3–10 (school things and toys) carry 62 more, each at least 30% on top of its
  section's pack count, with recorded clips for their new sentences; the two Starter
  stages hold none, having no round that draws a sentence form.
- Stages 11–20 (the first review, people and jobs, family and the first reading
  extra) carry 61 more own-written questions with recorded clips; stage 16 carries
  none, as none of its true/false objects is both in its book section and already
  taught.

## 2026-12-17 — Save codes carry a slot for the Look Extra book

- Export writes `M3D10` only when the child has stars in the new `look-ex` book, so its
  progress is never silently dropped by an older app; without those stars the code is
  byte-identical to the `M3D8`/`M3D9` code from before, and every older code still
  imports exactly as shipped.

## 2026-12-17 — Choosing two jugs to pour an exact amount

- The millilitre calculation skill now sometimes shows four full measuring jugs (500 / 250 /
  200 / 100 / 50 ml) and asks the child to choose the two that pour exactly the amount named,
  from 150 to 750 ml. It mirrors the existing balance-weights question, with one care of its
  own: jug sizes can pair up two ways to the same amount, so the game keeps exactly one
  working pair on screen.

## 2026-12-17 — A fourth English book: the LOOK extra book

- A third gate stands on the Look islet, beside the workbook gate: the extra book
  (`look-ex`), 57 stages in book order — the Starter, four sections per unit, reviews,
  Reading Extra 1–3 and the Bonus. Lesson stages play 10 rounds, review and extra
  stages 8, each round following the exercise kinds of its book section. A stage opens
  once the LOOK stage that closes its unit has 2 stars. Without a pack every round
  plays from the LOOK content the unit has taught; the pack book code lands separately.
  Grade 3 only, and daily practice never takes it. The gate stands on the sand on the
  west side of the islet, and its rounds pay E coins like the other English books.
- The pack tools know the extra book too: `look-ex` is a pack book (57 stages, stage 58
  refused by the handler), with a dummy pack and the emitted function carrying its stage
  count.

## 2026-12-17 — Data tables can be about saving money

- The table-reading and table-adding questions now also come as a savings table: how
  much money each friend saved in a week, in thousands of đồng, with amounts a
  grade-3 child would really save. Reading one cell and adding a row, a column or
  the whole table work exactly as before, unit stated in the table's title.

## 2026-12-17 — Filtering expressions by a threshold

- At the top tier, the two expression skills also ask which of four expressions have a
  value greater (or less) than a round threshold, mixing × and : in one skill and
  brackets in the other. Exactly two of the four pass, and the threshold never equals
  a value, so "greater" and "less" are never in doubt.

## 2026-12-16 — Importing a save code asks for the parent PIN (owner decision)

- "Nhập mã lưu" used to import as soon as the code was pasted. Now the parent must pass
  the same device-wide PIN gate as real-reward delivery before anything is decoded or
  applied: with no PIN on the device yet, the parent sets one twice and the import goes
  on; a wrong PIN changes nothing; cancelling (or Escape / the x button) returns to the
  paste box with the code still there. The save-code format and exporting are unchanged.

## 2026-12-15 — The practice cell pays coins once a day (owner decision Q120)

- The guide-book "luyện thêm" cell used to pay 5 coins for every correct answer, endlessly.
  Now only the first coin-paying correct answer of the day pays coins, per child; later
  correct answers that day pay XP and praise only (no "+0" shown). A new day pays again.
  The bridge quiz reward is unchanged.

## 2026-12-10 — The game opens where the child last stood (owner decision Q58)

- After a reload or a language change the child no longer starts at the village: the game
  opens at the gate of the area they last stood in. Only the area is remembered, on this
  device and per child (never in a save code); a child who has not crossed the bridge, or a
  journey started over, still opens at the village. Coming back from the menu without a
  reload keeps the exact spot.

## 2026-12-09 — A new run avoids the questions of the previous run

- Playing a lesson, today's practice, a map stage, the Milo bridge or an English stage again
  shows different questions from the last time: only a stage whose question pool is too small
  for two runs (CEC letter stages, unit fractions, round-thousand mental maths) repeats, and
  then it repeats the questions seen longest ago. Plan `plans/261207-2230-no-repeat-from-last-run/`
  (#212, #214, #216, #218, #219, #221, #222); numbers in `reports/last-run-overlap-final.md`.

## 2026-12-07 — Longer practice runs (owner decision Q38)

- Daily practice: 15 questions instead of 10 — 9 due + 4 weakest + 2 mastered (focus days:
  9 focus + 4 review + 2 mastered); at most 3 English items instead of 2. A child with fewer
  learned facts still gets fewer questions (no top-up).
- "Ôn theo bài": 10 questions instead of 6; a single-skill lesson fills 10 with re-rolls, and
  a run still never shows the same item twice.
- Coins and XP per correct answer and the fixed per-run bonuses are unchanged, so a longer run
  pays more.
- 3 stars now allow one hint per 6 questions (at least 1) instead of exactly 1 — shared by
  practice and map levels; the ≥ 90 % first-try bar is unchanged. Map-level and English round
  counts, the bridge quiz and the save code are unchanged.

## 2026-12-07 — Math: a second situation for 70 thin skills

Plan: `plans/261206-1000-question-bank-plus-50-percent/` phases M0–M9; numbers in
`reports/math-remeasure-final.md`.

- New floor test `tools/practice/variety-floor.test.ts`: every math skill × tier needs ≥ 2
  situations and ≥ 60 distinct questions, except an allow-list with reasons (30 skills, 70 tiers:
  notes, Roman numerals, unit fractions, clock and calendar, small figures, round-number mental
  maths) and a shrinking list of skills still owed (M0, #179).
- Same operation and numbers, new story, setting or way to ask: reasoning — remainders, patterns,
  expressions, "choose all correct" (M1, #183, 8 skills); word problems, money, tally and tables,
  chance (M2, #184, 11); geometry, perimeter, area, temperature (M3, #198, 10); ruler, mm and
  the seven length skills (M4, #186, 9); clock minutes, digital times, calendar, fraction of a
  set (M5, #187, 5); numbers and rounding (M6, #207, 8); add/sub chains, number lines and
  table-fact checks (M7, #205, 8); large multiplication and division (M8, #204, 11).
- Measured (M9, 2026-12-09 on `a7d0cad9`): skills meeting the floor at all three tiers
  61 → 131 of 161, the other 30 on the allow-list; skills still owed 70 → 0. In-run repeats
  stay 0; lessons seeing > 10 % repeats over 5 replays are 20 of 81 with 10-question runs
  (15 of 81 with 6) — times-table facts and allow-listed skills only, none of the 70.

## 2026-12-07 — English: no repeated question in a run, more sentences, fairer replays

Plan: `plans/261206-1000-question-bank-plus-50-percent/` phases E1–E8; numbers in
`reports/english-repeat-final.md`.

- A run never asks the same English question twice unless the stage has too few questions for its
  rounds (CEC letter stages only), and it skips questions the child saw lately: the round re-rolls
  up to 64 times against the skill's last 24 questions plus the run's own (E2). Pack items rotate
  the same way: an item this child has not seen comes first (E3).
- More own sentences, every one with a Kokoro clip: LOOK pattern banks 6 → 9 per unit, both banks
  (E4); LOOK reading texts 12 → 24, two per unit (E5); workbook match sentences 62 → 93 and
  sentence-builder 41 → 77 (E6); CEC pattern sentences 6 → 9, review sentences 4 → 6 (E7).
- Measured over 10 replays per stage (E1 meter, E8): avoidable in-run repeats 0 in all 122 stages
  (before: 95 of 104 stages had in-run repeats); seen again within 5 replays CEC 43.8 → 42.5 %, LOOK 29.5 → 19.1 %, workbook
  7.1 % over 21 stages. The ≤ 10 % target is met in 38 stages; the rest are held by small
  book-bound pools (letter blocks, trace letters, LOOK listen sentences).
- LOOK workbook stages 1–21 are open (see 2026-12-06).
- Replays: entering a stage, lesson or daily set again before answering deals a new plan (the
  start count is kept in `localStorage` across app restarts), and the daily English item no longer
  repeats on a same-day replay (#189). A second run of the same stage, lesson or daily set on the
  same day pays half its coins, at least 1 per paying answer; XP unchanged (#192).

## 2026-12-06 — Vở bài tập LOOK mở đủ 21 chặng

- LOOK workbook: `LOOK_WB_READY_STAGES` = stages 1–21 (owner decision Q26 = A). Each stage still
  opens only at 2★ on its LOOK prerequisite stage (stage 4 needs LOOK 17 … stage 21 needs 52);
  no stage reads "Sắp ra mắt" any more.
- Content fixes from the stages 4–21 review: picture fill never asks for a word its picture does
  not show (head 🙂, kitchen 🍳, garden) and never offers "house" when the answer is a room;
  `pants`/`jeans`, `dress`/`skirt` and `hand`/`finger`/`thumb` never share a board; the zoo
  sentence is now "We go to the zoo." (new clip); "gay" joins the word-search filler blocklist.

## 2026-12-05 — Real rewards: parent PIN, gift card and gift history

Plan: `plans/261205-1310-real-reward-delivery-status/` phase 2.

- Rewards tab (both children): "Quà của bé" lists the 3 newest gifts not yet used up with a
  button for the next step ("Đã trao", then "Đã dùng xong"); "Lịch sử quà" shows every gift with
  its traded / given / used dates and every PIN reset of the device.
- Every step asks a 4-digit parent PIN on a keypad inside the shop panel (keys ≥56 px, works in
  phone landscape and on the iPad). The first step sets the PIN (typed twice); easy PINs
  (0000, 1234, 9876…) are refused. A wrong PIN changes nothing; 5 wrong tries lock the keypad for
  60 s, also across tabs and reloads. "Đổi mã PIN" asks the old PIN first.
- "Quên mã PIN" (hold 3 s, then confirm) resets the PIN even while locked and leaves a
  "Mã PIN đã được đặt lại lúc …" line in both children's history.
- A step another tab already made is reported and the list refreshes. Shop buttons are now at
  least 44 px tall.

## 2026-12-05 — Real rewards: delivery log and save code M3D9 (data layer)

Plan: `plans/261205-1310-real-reward-delivery-status/` phase 1. No new UI yet.

- Each real-reward purchase now adds a per-child log entry (meta `reward-log:<profileId>`, newest
  52) with a status pending → given → used; the store's `advanceRewardEntry` moves one step per
  transaction and refuses a step another tab already made. The weekly limit is unchanged.
- A purchase made before the log shows as pending (`legacy-{week}`), is kept when the next
  week's reward is bought, and travels in the save code.
- Save code **M3D9** = M3D8 plus the log; written when there is a log to carry, otherwise the
  byte-identical M3D8 code. Import and reset keep the device log (merged, never downgraded);
  importing the other child's code brings only that child's log.
- The 52-entry cap drops delivered gifts first; a pending gift is never cut before them.
- The "newer version" save-code error now tells the player to reload the page to update.

## 2026-12-05 — Vở bài tập LOOK mở chặng 1–3; B7 ôn đồng hồ/lịch lớp 2

- LOOK workbook: `LOOK_WB_READY_STAGES` = [1, 2, 3] (Starter, U1, U2). The workbook gate now shows
  for the grade-3 child in production; stages 1–3 open from LOOK progress as before (workbook
  stage 1 needs LOOK stage 10 at 2★, stage 2 needs 13, stage 3 needs 16); stages 4–21 read
  "Sắp ra mắt". Grade 1 still has CEC only. Rewards, stars and the M3D8 `look-wb` save slot are
  unchanged.
- B7 (owner-approved after the P12 audit): `clock-read-hour-half`, `clock-sang-chieu-24h` and
  `calendar-weekday` also link to B7 (still B66 too). Machine-doable coverage 481 → 484 / 490
  (98,8 %); six uses stay open, among them a grade-2 "read a kg scale" form for B7 (follow-up).
  B7 stars are derived from every linked skill, so a child who has not tried these three skills
  sees B7 drop below its earlier stars until they do.

## 2026-12-05 — English: every spoken text has a recorded clip; iPad speech fallback

- 508 new Kokoro clips (af_heart, 0.9) for the text the items build at play time: bare Look
  listen sentences and the LOOK workbook's true/false, built, match, picture-story and
  picture-fill sentences. Match-board word lists and joined stories play their parts' clips
  back to back; trace letters play the CEC letter-name clip in every book.
- Speaker: no silent prime utterance before a clip, voices re-read at tap time, `cancel()`
  only while speaking or queued, and speech after a refused clip reports "no audio" when it
  never starts within 3.5 s. Only a 🔊 tap can show that note: auto-play on mount and a trace
  finished by a drag never do, and an answer or the next item drops a pending one. A text whose
  clip a tap could not play is spoken inside the next tap. Mute, leaving the run and a new
  tap stop a clip list; a clip list and speech never overlap.
- Size: the Look sentence clips' map moved out of the preloaded `item-generators` chunk into
  the lazy English run chunk (`item-generators` 140.66 → 82.86 kB, 38.53 → 25.01 kB gzip).

## 2026-12-05 — Toán 3 KNTT: đủ dạng bài (Math plan P1–P12)

Plan: `plans/261130-1530-math3-full-exercise-types/`. Closes the exercise-type gaps of the SGK
coverage audit by adding question **forms** inside existing skills (M5), new ids only where a
topic had none. Re-audit (`reports/audit-math-sgk-coverage-after.md`): lessons 36 Đ / 44 P →
75 Đ / 5 P (0 K, 1 n/a); machine-doable exercise-type uses 82,7 % → 98,2 % (96,0 % counting
drawing and hand measuring). Nine uses stay open, each with a reason or a proposed follow-up.

- #127, #135 P1: column method to 10 000 / 100 000 for `add-4digit` … `sub-5digit` (from T1),
  and the form picker `pickForm` (`src/practice/item-form-picker.ts`, frozen after P1).
- #137 P2: mental-round, compare-results, pick-extreme, three-sum for the four large add/sub skills.
- #138 P3: find-unknown, missing-digit-column, filter-threshold, bracket-expr (5-digit).
- #140 P4: kg↔g, l↔ml (content rule M7), compare mixed units, unit expressions, pick weights,
  estimate a mass / volume / temperature.
- #149 P5: the 8 `meas-len-*` skills relinked from B7 to B30 (M4); unit-expr in mm/cm, choose the
  drawing, perimeter with mixed units, square area from its perimeter.
- #161 P6: "kém" reading and setting, end after / start before N minutes, `time-unit-convert`
  (content rule M8); B79 now reviews the clock and calendar.
- #148 P7: 4–5-digit neighbours, consecutive numbers, sequences, number line, compare with a sum,
  digit cards, missing digit in a comparison, digit riddle.
- #162 P8: `mul-div-zero-one` (×0, ×1, 0 :, : 1) and `table-facts-compare` (compare two facts,
  filter, factor pair, times-table grid).
- #163 P9: `times-more-vs-times` (gấp / giảm one step, thêm ↔ gấp, chains), `expr-choose-sign`,
  compare expressions, convenient computation, missing digit in 3–5-digit × and :.
- #150 P10: `point-path` scene kind; `geo-polyline-length` and `geo-collinear`.
- #165 P11: cylinder / sphere, vertex and side names, opposite sides of a rectangle, circle in a
  square, read / write and calculate with cm². The valley and workshop boards keep the legacy items.
- P12: re-audit; 4-digit mental-round uses round hundreds from T2 (B54/B55 "nhẩm tròn trăm");
  `lesson-coverage.test.ts` checks every skill the plan touched keeps ≥ 2 forms.

## 2026-12-03 — Two child profiles, phase 1

Plan: `plans/261203-1430-two-child-profiles/` (phase 1). Exactly two fixed profiles: the older
child (grade 3) and the younger child (grade 1). On the first open of this version the
device's existing progress (wallet, facts, levels, stickers, purchases, daily) becomes the
older child's, untouched; the younger child starts at 0. "Ai đang chơi?" opens every time the
game opens (two big cards, last child highlighted); settings gain "Đổi người chơi". Each
child's progress, reset and save code are separate. Save codes move to M3D8 (adds the
exporting child); M3D1–M3D7 still import, into the child playing now.

## 2026-12-01 — Box threshold per step (R213)

The 8 s box threshold and the 3 s fluent threshold are now per step
(`applyAttempt` takes the item's `playableSteps` count from the recorder):
a 5-step item advances under 40 s, a 9-step item under 72 s. Table facts
and 1-step items keep 8 s / 3 s. Re-measured: all 22 (skill, tier) rows
with median ≥ 3 steps advance at 2–4 s/step, up from 0–50% under the flat
8 s (numbers in `reports/repeat-after-box-threshold.json`).

## 2026-11-30 — Add/sub + length boost (PRs #87–#101, #122)

Plan: `plans/261126-2145-math-add-sub-length-boost/` (phases 0–5B, 7; 6B parent view still open).

- Contracts (#87): 12 new add/sub and length misconception ids; `FactStat.bugs` (last 5) and
  `recent` (last 10 first tries) stay on the device, never in a save code; `ladderTierOf`.
- Add/sub (B2: 6 → 13 skills): bug catalogue of 8 carry/borrow mistakes with a Vietnamese
  explanation each, 5 new formats — bug choice, true/false, estimate compare, number line with
  jumps, bar model (#93); `add-sub-column` step-by-step column scene with carry/borrow toggles
  (#96); add/sub rounds in the garden and numberfort stages 3/5, `add-sub-match` (#98).
- Length: 8 `meas-len-*` skills on the m/dm/cm/mm ladder (#88, author rule D1: whole numbers
  ≤ 1 000); `order` and `match` steps, the `length-ladder` scene, mm labels on the ruler (#89);
  length rounds at the workshop's ruler station, stage by stage (#92).
- Weak-spot weighting (#101): with ≥ 3 focus skills in the pool, daily practice plays the
  weakest add/sub and length skills first (6 focus + 3 due + 1 mastered at the time), and
  "Học tiếp" reviews a 3-star lesson whose focus skill is weak, at most one run in three.
- Quick check (#122): 12 adaptive questions (8 add/sub bugs + 4 length bugs) opened from
  daily practice; results go to the normal stats, no XP or coins.
- Parity recaptured after #89, #92, #93, #96, #98.

## 2026-11-30 — English two-modes + Look island (Phases 2–5, PRs #105, #110, #111, #114, #120, #121)

Plan: `plans/261126-2130-english-two-modes-look-island/` (phases 1–7). Builds on the
English Island batch (plan `plans/261126-0700-english-island/`, PRs #80, #81, #82, #83,
#84, #85, #86, #90, #91: island region, engine, CEC content, voice clips, pack
client; English in daily practice, PR #94).

### What merged

- #97 Phase 1 (muse-min): engine per-book split — one `EnglishBook` descriptor per
  book; CEC becomes book `cec`, no behaviour change.
- #105 Phase 2: mode select + English home — two welcome buttons, `playMode` in
  settings, lazily imported English home with 8 stage cards, exit target so island
  runs return to the home.
- #110 Phase 3: Look island shell — region, road, gate (requires the bridge), shared
  English level scene, empty-book guard; #111 gate shows "Sắp ra mắt" while the Look
  book has no words (it opens itself when content lands).
- #114 Phase 4 (muse-min): Look's own content — 29 `en-look-*` skills, 8 stages, own
  sticker page; the gate auto-opened.
- #120 Phase 5: Look audio clips — 206 own clips + 94 texts reusing the CEC clip by
  hash; separate generated map; the generator gains `--book look`; the CEC run stays
  byte-identical.
- #121 R180 follow-up: the daily speaker looks in both audio maps, so Look sentences
  in "Luyện tập hôm nay" play Look clips instead of the machine voice.

### Still open (reviewer)

- Phase 6: per-book pack function (`tools/english-pack` does not exist yet).
- Phase 7 parity: baselines re-shot by the reviewer after the `parity-change` PRs;
  the docs step is this PR.
- Parent plan Phase 4: book pack function + deploy.

## 2026-11-30 — T4 tie-break in planLessonRun (R174, PR #119)

Stacks on PR #118. `planLessonRun` now sorts by box ascending, then
`lastSeenAt` ascending inside one box (the rule mix runs already use);
a lower box always wins, the tie-break only orders inside a box. The
lesson sim stamps `lastSeenAt` per run when boxes advance. T4
re-measured for all 81 lessons (10 replays, fresh draw on): above 2%
13 → 11 (B8 and B41 drop to 0%; B4 55.0% → 48.3%); B16/B52 unchanged
(30.0% / 20.0% — not worse). The ×/÷ table lessons stay ~62%: each box
level holds only ~7 facts, so the weakest tier stays small. Numbers in
`reports/repeat-after-tiebreak.json`.

## 2026-11-30 — T4 re-measure with box advancement (R172, PR #118)

Follow-up of the Phase 9 after-report (T4 FAIL as measured): the lesson sim
now models one correct answer per played key (box +1, cap 5), and T4 was
re-measured for the 21 lessons above 2% (10 replays, fresh draw on).
Lessons above 2%: 21 → 13; 8 lessons go to 0% (B14, B17, B32, B44, B47,
B56, B69, B78). The ×/÷ table lessons stay high (B4 76.7% → 55.0%,
B5 71.7% → 65.0%): a run takes the 6 weakest-box keys and the 6 just
played are still the weakest group, so the next run re-picks them.
Numbers in `reports/repeat-after-box-advance.json`; proposal (least-
recently-seen tie-break inside each box level in `planLessonRun`) awaits
reviewer approval — the planner is NOT changed here.

## 2026-11-29 — Anti-repeat wave: after-report (Phase 9, PR #115)

Plan: `plans/261127-1620-question-variety-anti-repeat/` (phases 01–09).
After-report: `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md`
(before = frozen Phase 1 `repeat-baseline.json`, after = `repeat-after.json`,
fresh draw on, seed `20261113`).

- T1 (no repeat inside one run): 0 in-run repeats, all 81 lessons, daily, all
  levels + garden. Daily same-day replay is a new set (seen 1.7% → 0%).
- T2 (≥ 60 distinct per skill x tier): below-60 cells 40 → 33; the rest are
  curriculum-bound finite sets, allow-listed with reasons in the after-report.
- T3 (≥ 4 shapes where a story fits): add-sub word problems 3–5 → 7–9 shapes
  (Phase 5); bare-prompt skills (convert, ruler, choose-unit) have 1 shape
  by nature.
- T4 (≤ 2% seen in previous 5 over 10 replays): FAIL as measured — worst B4
  76.7%, unchanged, 21/81 lessons above 2%. Cause: the lesson planner sorts
  by Leitner box and the sim models no correctness, so replays re-pick the
  same lowest-box table facts, which have no generator for fresh draw to
  vary. Follow-up filed on #11: re-measure with box progression modeled.
- Phase 9 itself: the garden's one add/sub round per run draws fresh
  (`levelSkillItem`) and garden rounds now record `seen` (R170); the meter
  gains a garden row and a fresh-draw mode; `docs/code-standards.md` gains
  the "item variety" rule.

## 2026-11-23 — SGK KNTT full coverage: summary of the batch (PRs #31–#62)

Plan: `plans/261121-0920-sgk-kntt-full-coverage/` (phases 00–25). The game now
covers all 81 lessons of SGK Toán 3 Kết nối tri thức: an 81-row lesson table
drives practice, six new skill families (numbers, arithmetic, fractions,
time, money, data) sit beside the legacy ones, lesson mode ("Ôn theo bài")
runs 6 items per lesson, and two chapter-3 regions (market, numberfort) hold
two new levels. Save code went M3D5 (lenient) → M3D6 (multi-equip).

### What merged (#31–#62)

- #31 phase 00: daily dispatcher hotfix — geo/meas skills dispatch, scene
  items without a renderer are skipped, not thrown.
- #32 phase 01: structured lesson metadata + the 81-lesson table.
- #33 phase 02: six-family scaffolding + registries.
- #34 phase 04: dialog scene registry; geo/meas scenes in daily.
- #35 phase 03: save code M3D5, lenient decoder.
- #36 phase 05: lesson planner + progress (pure).
- #37 phase 12: unit fractions 1/2–1/9 (B14).
- #38 phase 13: clock + calendar (B66/B67), Roman clock (B47).
- #39 phase 07: place value, compare, order to 100 000.
- #40 phase 14: Vietnamese money notes (B68).
- #41 phase 15: data tables, tally, chance (B73/B74).
- #42 phase 17: dialog scenes — clock, calendar, money, data.
- #43 phase 06: lesson mode "Ôn theo bài" picker + 6-item runs.
- #44 phase 16: dialog scenes — numbers, fractions.
- #47 phase 25a: pinch/wheel/button zoom in the forest level.
- #48 phase 09: add/sub to 100 000.
- #49 phase 22: worn shop cosmetics stay visible (visibility test).
- #50 phase 23: wear many items at once + save code M3D6.
- #51 phase 10: mul/div ≤ 1 000.
- #52 phase 24: 10 new shop items (12 → 22).
- #53 hotfix P0: number pad accepts 6-digit answers.
- #54 phase 25b: zoom for the other 7 levels.
- #55 phase 08: rounding + Roman numerals (B47, B48, B61).
- #56 phase 18: chapter-3 regions — market + numberfort config, gates.
- #58 phase 11: mul/div ≤ 100 000 (B56, B57, B70, B71).
- #59 phase 19: market level Chợ Phiên Tí Hon (5 stages).
- #60 fix: level zoom buttons into the top bar (issue #57).
- #61 phase 20: numberfort level Lâu Đài Số.
- #62 phase 21 (part 1): lesson-coverage audit — 80/81 lessons playable,
  only B7 missing.

### Still open

- Phase 21 in progress (#65): B7 in lesson mode, 6 items per single-skill
  lesson; then docs, full e2e, parity, staging, author review.

## 2026-11-18 — More practice: summary of the batch (PRs #13–#26)

Plan: `plans/261113-1951-more-practice-content-for-muse/` (phases 01–14). The
chain is now the bridge plus 44 stages across 8 levels — field 6, forest 6,
city 6, tower 6, garden 5, valley 5, workshop 5, cave 5 — and the closing card
reads "Bạn đã qua cả chín thử thách!". Terminology settled in this batch:
"thử thách" is one of the 9 levels, "chặng" is a stage inside a level.

### What merged (#13–#26)

- #13 city 6 stages (phase 05), #14 forest 6 stages (phase 04), #15 tower 6
  stages (phase 06), #16 valley 5 stages (phase 08), #17 garden 5 stages
  (phase 07), #18 workshop 5 stages (phase 09), #20 cave 5 stages (phase 10).
  Every stage: numbers ≤ 100, no countdown, hints never show the answer,
  difficulty from the Leitner box, tap targets ≥ 44 px.
- #19 end card: "Bạn đã qua cả chín thử thách!" (en: "You finished all nine
  challenges!").
- #21 issue #7: bridge count translated in English mode; garden gate label
  lifted 56 px (the "Pattern Garden" / "Riverside Garden" overlap).
- #22 CityRun kept in one place (`city-stage-plan`).
- #23 phase 13: quest-card stage sub-line, map replay picker, HUD daily copy
  final, M3D3 migration, docs (see the phase-13 entry below).
- #24 garden stage 3 always plays brackets and stories.
- #25 CI uploads `test-results/` on e2e failure (trace + screenshot).
- #26 quest step aria-labels "Chặng n" → "Thử thách n" ("Stage n" →
  "Challenge n"); "Thử thách cuối đã mở!".

### Pools (final)

Re-measured on main ec63acd with the same counter and seed (phase 14):
every number is identical to the phase-02 "after" column — 117 skill × tier
rows, 4 fact pools (field 17, forest 36, city 30, tower 116) — because phases
03–13 added stage plans but changed no generator. See
`plans/261113-1951-more-practice-content-for-muse/reports/pool-counts.md`.

### Chain e2e (final)

`full-chain.spec.ts` now asserts, at every step of the bridge → cave walk:
gate status, the quest-card stage sub-line ("Chặng 1/m · 0/3m sao" for the
fresh current level), `stageStars` ([1] for each seeded completed level) and
chain advance; the closing card asserts "Chặng 2/5 · 1/15 sao" for the cave.
Field stage 2 and the replay path are covered by `field-level.spec.ts`
(stage 2 records only its own slot) and `quest-chain-stages.spec.ts`
(replay pays no bonus, merges by max); the M3D3 import path by
`stage-migration.spec.ts` and `save-migration-m3d3-to-m3d4.spec.ts`; the daily
loop across faked days by `daily-practice.spec.ts` (re-run, not re-written).

### Still open (author)

- Play time is measured by the author timing the child on the staging preview,
  not by any test: `reports/playtime-measured.md` (frame, 8 levels × time +
  daily sitting; target total ≥ 5 h). If the timed total is under 5 h, the
  city + tower 7th stage is built as a data change.
- Author playthrough on iPad (one full stage per level, one daily run, the
  sticker book): `reports/author-review.md` (frame; questions: later stages
  new practice vs grinding, daily findable via VLM and HUD, HUD button clear
  of the movement controls).
- Parity: intentional visible changes listed in
  `reports/parity-rebaseline-note.md`; baselines re-shot by the reviewer after
  #21, #23 and #26 (main ec63acd).

### Testing

- Unit 942/942 (143 files); typecheck 0; lint 0 errors (9 pre-existing CSS
  warnings); build 0; golden traces byte-identical.
- E2E local (one project at a time, `--workers=1`; mobile-pixel and
  tablet-landscape left to CI): full-chain, quest-chain-stages,
  stage-migration, save-migration-m3d3-to-m3d4 and daily-practice — 13/13 on
  desktop-chromium (20m) and 13/13 on tablet-portrait (33m), including the
  two new full-chain assertions (quest-card stage sub-line + `stageStars`).
- Preview of the merged main: https://mathgame-cflz178b0-vlm5.vercel.app
  (dpl_J77AaX3GSw451rNFLShGsR9JGPzE, READY, guest-only).

## 2026-11-18 — Phase 13: quest card stages, HUD copy, migration, docs

### Added
- Quest card stage sub-line ("Chặng n/m · s/3m sao"; "Đã qua hết các chặng!" once every stage of the level is done), from the migrated `stageStars`. The denominator is there because the celebration card already uses "Chặng n/m · {stars} sao" for one stage's stars.
- Gate pop-panel in the map detail panel: an unfinished multi-stage level shows its next stage plus "Vào chơi"; a finished level shows "Chơi lại chặng…" with one ≥44 px row per completed stage. Replaying never re-locks anything and never re-pays the first-completion bonus.
- E2E: `quest-chain-stages.spec.ts` (sub-line, pop-panel, replay) and `save-migration-m3d3-to-m3d4.spec.ts`.

### Changed
- HUD daily copy finalised: the button reads "Luyện tập hôm nay", matching the quest card's "Hôm nay: chưa luyện / đã luyện ✓" line (no new HUD element).
- `docs/code-standards.md`: the stage model, the daily planner + streak rules, and the sticker derivation rule; save-code export now documented as `M3D4` (was `M3D3`).

### Migration (for existing players)
- Importing a shipped `M3D3` code keeps every level's stage 1 complete with its old stars; stages 2+ open at 0. The quest card shows the closing card; the gate offers the next stage; daily practice unlocks with a pool drawn from the imported stats. A fresh profile still sees field stage 1 open and daily locked.

### Testing
- Unit 942/942 (143 files, incl. the new override and replay cases); typecheck 0; lint 0 errors (9 pre-existing CSS warnings); build 0; golden traces byte-identical. E2E local (one project at a time, `--workers=1`, per the machine rule; mobile-pixel and tablet-landscape left to CI): the 2 new specs 5/5 on desktop-chromium and 5/5 on tablet-portrait; the touched existing specs (quest-chain, level-gate, chapter2-gates-and-regions, stage-migration) 14 passed, 1 skipped on desktop; full-chain 1/1 on desktop after merging main 9e51635 (cave 5 stages).

## 2026-11-09 — Chapter 2 follow-ups from the author review (tag `chapter2`)

### Added
- Signposts (`config/expansion-signposts.ts`, `world/expansion-signpost-builder.ts`): five wooden posts at the bridge junctions and along the west-bank cave road; arrow boards name each chapter-2 place and point within 30° of it. A floating "Hang Đố Vui · Đi theo biển chỉ đường" label over the west junction (locked look until the bridge quest). +1 draw call (one merged text mesh).

### Changed
- Word problems rewritten in natural language for 7–9-year-olds; kept in practice mode too.
- Misses count per step in the garden, valley, cave, the shared reasoning round, the tower (family and true/false floors) and the forest fact-family card (`levels/shared/step-miss-budget.ts`). The city has only single-step rounds and is unchanged.
- Valley board uses a top-down camera so angles never look skewed.
- True/false "times"/"more than" statements now show the reasoning ("Vì 75 : 25 = 3 nên …") instead of "75 gấp 3 lần 25".
- HUD: logo and VLM label hit areas ≥44 px on phones; player name on one line on phones and tablet portrait (HUD column 300 px at 701–1100 px).

### Fixed
- A tab left open across a deploy could not enter a level ("Chưa mở được màn chơi"): its hashed level chunk was gone. A failed dynamic import now reloads onto the new build once per minute (`core/stale-build-reload.ts`, e2e `stale-build-reload.spec.ts`).

### Testing
- Parity re-baselined (attributed in `parity-rebaseline-chapter2.md`), 20/20; golden byte-identical; unit 720/720; e2e on 4 Playwright projects.
- Deployed to https://math3d-game.vercel.app (dpl_5pZwDPaCiBhFc8UwB8J1B5EV2eZX), smoke test on desktop, Pixel 7 and iPad Pro 11 with 0 errors.

## 2026-11-02 — Chapter 2: reasoning, geometry, measurement, map expansion (tag `chapter2-reviewed`)

Plan: `plans/261031-1933-reasoning-geometry-and-map-expansion/`. Content follows SGK Toán 3 Kết nối tri thức; every number a child sees is ≤100.

### Added
- Skill keys `sk:<id>` from an append-only catalog of 39 skills (`learning/skill-catalog.ts`); tiers from the Leitner box (1–2 → 1, 3–4 → 2, 5 → 3).
- Pure seeded generators: `reasoning/` (two-step word problems, remainders, unknowns, patterns, expressions with brackets, choose-all, true/false + fix), `geometry/` (right angles, midpoint, circle parts, shapes, solids) and `measurement/` (ruler, balance, jug, thermometer, perimeter, area in cm²; cm↔mm only).
- Save code `M3D3` (adds skill stats and the four chapter-2 levels); `M3D1`/`M3D2` decode unchanged.
- Step kit in `ui/kit/` (step card, multi-select, Đúng/Sai buttons; tap-only, ≥44 px).
- Map: three new regions (Thung Lũng Hình Học, Xưởng Đo Đạc, Hang Đố Vui) plus a garden gate, added after the scatter; quest card in two chapters with "Chương n · k/m".
- Levels: garden, valley, workshop, cave; the chain is now 9 stages ending on "Bạn đã qua cả chín chặng!".
- Reasoning rounds in the bridge quiz (word problem every 5th question once a table is mastered) and as the last round of field, forest, city and tower (only after mastery).
- Playwright projects `tablet-portrait` and `tablet-landscape`; the full-chain e2e walks all 9 stages on all four projects.

### Fixed
- Touch: no key hints on coarse pointers (map, book help, field, tower, quiz badges); 44 px leave button in every level; quest cell names no longer clipped on tablets.
- Review (`reports/reviewer-chapter2.md`, table in phase 09): H1 tier-1 reasoning hints no longer give the step answer; H2 the reasoning-round number pad is freed when a level closes; M3 cave hint resets per step; M4 KNTT "two radii" wording; M5 valley tier-3 midpoint not pre-solved; M6 workshop tile grid fits phones; M7 quiz word-problem rung 3 shows the operation with "?".

## 2026-10-26 — QA fixes (tag `qa-fixes`)

Fixes for the full QA playthrough (`plans/261024-1515-city-and-tower-levels/reports/qa-full-playthrough.md`),
merged from `fix/app-shell-qa` and `fix/level-qa-fixes`.

### Major
| ID | Fix | Commit |
|---|---|---|
| M-1 | Field: a plot turn still running when the next round starts is dropped, so the plot always matches its prompt. | a13768c |
| M-2 | Save codes: export writes `M3D2` (levels, owned/equipped cosmetics, full fact stats, session count); `M3D1` still decodes. | 431c475 |
| M-3 | Field: the sun's shadow map is disposed on exit (+2 textures per visit before). | 36e84c6 |
| M-4 | E2E: the mobile field leak failure was the world camera settling, not a leak; field/city/tower leak specs share a settled baseline (`tests/e2e/settled-renderer-memory.ts`) and check textures. | 36e84c6 |
| M-5 | Field on phones: the camera frames the plot in the free canvas area (Pixel 7 planting pitch 24 → 58 px). | 0c4032e |
| M-6 | City on phones: framing excludes VLM's line, so a 10-floor building's top floor stays visible. | 150437b |
| M-7 | City in short landscape: compact scrollable panel on the right, street on the left. | 150437b, 74e5b3c |

### Minor
- m-1 field tips no longer offer R while planting; m-2 the pad clears on reveal (a13768c).
- m-3 forest runs vary their facts; "Gần đúng rồi" only for answers one away (7110088).
- m-4 tower hint button is spent after the last rung (ed74e42).
- m-5 tower/city rung-4 hints start from ×2 or ×5; ×10 only near 10 (466084c).
- m-9 English title, subtitle, sound label translated; the division level is "Sharing Forest" (8f225f6).
- m-10 Tab out of the page no longer opens Settings (cd9dbfc).
- m-11 phone one-time growth: same cause as M-4 (36e84c6).
- m-12 celebrations show the first-clear bonus on all four levels, via `LevelContext.firstCompletion` (bb051b3, 85715ee, a13768c).

### Polish
- p-5 square plots get their own praise and hint (a13768c); p-6 44 px touch hit areas for the top bar and quest toggle (6710b03); p-7 the quest card names the E key only on fine pointers (fad772e); p-8 field exposes `data-max-draw-calls` (36e84c6).

### Not addressed
- m-6 (stuck at the river), m-7 (respawn at village start), m-8 (mid-level rewards, product decision), p-1–p-4, p-9.

### Parity
- Local baselines re-baselined for the English strings, the mobile quest card and the touch hit-area CSS; see `plans/261024-1515-city-and-tower-levels/reports/parity-rebaseline-qa-fixes.md`.
