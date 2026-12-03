# Touch UX for workbook-style English activities (VN kids 6-8, iPad Safari)

Status: research done with 5 web calls. Evidence for ages 6-8 on touch is THIN; many rules below are
design judgment on top of the few hard numbers. Grade of each claim marked [S] sourced, [J] judgment.

## Sources
- NN/g, children UX physical development: https://www.nngroup.com/articles/children-ux-physical-development/  (young kids: >=2 cm x 2 cm targets; swipe, tap on big targets, drag were easy; dragging small objects far is hard) [S]
- NN/g, touch target size: https://www.nngroup.com/articles/touch-target-size/ (1 cm adult baseline) [S]
- Anthony et al., IJHCS 2019 (children touch/drag-drop, finger vs stylus; kids miss more with finger): https://init.cise.ufl.edu/wp-content/uploads/sites/378/2019/03/anthony-et-al-IJHCS2019-MTAGIC-final-preprint.pdf [S, numbers not read]
- Woodward et al., CHI 2016 (ages 5-10 touch difficulty): https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf [S, not read in full]
- Apple HIG: min 44x44 pt tap target (fetch returned title only; value is from Apple's well-known guidance, verify at https://developer.apple.com/design/human-interface-guidelines/accessibility) [partly S]
- Word-search apps (Sporcle, Mevabi plugin): drag + tap-first/tap-last both offered; double-tap to submit; `touch-action:none` on the grid to stop scroll during drag [S, weak: product pages]
- Duolingo ABC / Khan Academy Kids: tap, drag-drop, trace, audio-led, offline [S, store/review pages; "no typing" is my inference]: https://apps.apple.com/au/app/id1378467217 , https://www.khanacademy.org/kids/ela
- Lingokids: only marketing copy found; no design detail. Do not cite as evidence.

## Cross-cutting rules (apply to all activities)
1. Target size: 44 pt is the floor, not the goal. NN/g says ~2 cm (~76 CSS px at 96dpi; iPad ~ 132 ppi so 2 cm ~ 104 CSS px at 1x... use 64-72 px min for primary targets on iPad) [J from S]. Spacing between targets >= 12 px.
2. Offer tap as the primary path; drag as an optional enhancement. NN/g notes kids' apps often allow both drag-object or tap-destination. Never make drag the only way [S+J].
3. Make drop/hit zones generous (bigger than the art); mouse study cited by NN/g: most errors from destination size [S].
4. Audio: every instruction and every word has a speaker button (tap = speak). Auto-play instruction once on enter. Pre-readers of English: kids 6-8 VN read English slowly, so audio is the instruction channel, text is reinforcement [J].
5. Feedback: wrong answer = gentle shake + audio "try again", item returns; never red-X only. After 2 wrong tries show the answer (no dead ends) [J].
6. iOS Safari: `touch-action:none` only on drag surfaces; `user-select:none`; `-webkit-touch-callout:none`; use Pointer Events; no hover states; avoid double-tap-zoom conflicts (use `touch-action:manipulation` on buttons) [J].
7. Grading is always client-side deterministic: compare against an answer key; no fuzzy/AI grading.

## Per activity

### 1. Look-and-read true/false (check or X)
- Best: picture + sentence (audio button) + two big buttons (tick green / cross red, each >=80 px, icon + colour + shape so colour is not the only cue). One item per screen or a vertical list of items each with two toggles.
- Avoid: tiny checkboxes; swipe left/right (Tinder-style) - discoverability and accidental swipe.
- Grade: item correct iff chosen value === key (bool). Unanswered = wrong. Score = correct/total. Lock after answer if immediate-feedback mode.

### 2. Read-and-match (draw a line)
- Best: tap-pairs. Tap left item (highlights), tap right item -> a line animates between them, both lock. Re-tap a matched item to unlink. Optional drag from left to right as bonus using same state machine.
- Avoid: free-hand line drawing as the only input (finger occludes, long-distance drag is hard per NN/g [S]); crossing lines in tight layouts.
- Grade: pairs map {leftId:rightId}; correct iff every leftId maps to its key rightId (1:1). On wrong pair: instant shake and unlink; count mistakes; partial credit = correct pairs first-try / n.
- Draw-a-line vs tap-pairs verdict: tap-pairs wins for 6-8 (lower motor demand, no occlusion, works with VoiceOver, same data model). Drag-line is a polish option; ship tap first.

### 3. Word search grid (find, circle, number)
- Grid limits: 8x8 hard max for this age, 6x6 to 7x7 default; cell >= 56 px (iPad landscape grid ~ 480 px wide OK). Words only horizontal L-to-R and vertical top-down for 6-7; add diagonals only for 8 and later levels. No backwards words. 4-6 target words, each with picture + audio. Show the word list as tappable chips with checkmarks [J].
- Gesture: support BOTH. (a) Drag from first to last letter, snapped to the 8 straight directions, committed on finger-up; (b) tap first letter (highlight pulses) then tap last letter -> select. Tap mode is the fallback and the default hint; drag needs `touch-action:none` on the grid [S weak]. If last tap is not in line with first, cancel the first and treat as new start.
- Avoid: free-form pinch/scroll grid; requiring "circle" drawing; double-tap to submit (kids miss it).
- "Number" part of the workbook: drop it; auto-number by the order found, shown as a badge on the chip.
- Grade: selection (start, end) normalised; correct iff the letter run (either direction) equals a not-yet-found target word. Found words lock with colour. Done when all found. No penalty for wrong tries (only a soft wobble).

### 4. Unscramble letters to spell a word
- Best: letter tiles (>=64 px) in a scrambled tray + empty slots (one per letter). Tap a tile -> it flies to the first empty slot; tap a placed tile -> returns. Drag optional. Picture + audio of the word shown.
- Avoid: system keyboard (Safari keyboard covers half the screen; kids type slowly); duplicate-letter confusion (tiles carry unique ids).
- Grade: join slot letters; correct iff string.toLowerCase() === target. Accept alternate anagrams only if they are in an allowed-words list (e.g. "tea"/"eat" - decide per item). Auto-check when all slots filled; hint = auto-place first letter after 2 fails.

### 5. Write the first letter
- Best: picture + word with the first letter missing "_at" + a tray of 3-4 letters (answer + 2-3 distractors, include a visually confusable letter only at later levels). Tap the letter -> fills the gap with audio of the word. Alphabet strip (26 letters) as hard mode.
- Avoid: free typing and handwriting recognition (accuracy poor for kids; out of scope).
- Grade: chosen letter === key (case-insensitive). Distractors never form another valid word with the stem (check at content-build time: _at with c/b/h all valid -> reject set).

### 6. Read-and-colour / read-and-draw from short text
- Best: SVG picture split into named regions; instruction audio+text ("Colour the hat red"). Palette of 6 colours max, big swatches (>=64 px, with colour NAME label and audio on tap); tap a swatch then tap a region to fill. One instruction per step, steps shown as a checklist.
- Palette: 6 (red, blue, yellow, green, orange, purple) + maybe pink/brown only if the text uses them. More than 8 colours = choice overload and name-vocabulary overload [J]. Avoid similar-hue pairs (blue/purple) unless text needs it; add colour name text for colour-vision deficiency.
- SVG tap-to-fill: each region a `<path id="hat" data-region="hat">` with `fill` on the path, `pointer-events:all`, stroke 2-3 px dark outline; tiny regions (<44 px) must be enlarged or merged, or provide a transparent bigger hit path. Use event delegation on the svg: `e.target.closest('[data-region]')`. Fill with a short animation.
- Avoid: free-hand brush painting, flood-fill on raster (leaks, Safari canvas cost), "draw a picture" (not gradeable): replace "read-and-draw" with "place stickers": drag/tap sticker from tray onto scene slots (tap sticker then tap slot).
- Grade: state map {region: colour}; correct iff every region named in the key has the key colour; regions not in the key are ignored (free). Allow recolouring. Check on button "Done".

### 7. Listen-and-circle the right word
- Best: big audio button auto-plays; 2-3 word cards (>=80 px high) as tap targets; tap = select + soft highlight; "check" optional (auto-check on tap for 6-7). Replay unlimited. Words with picture on the card at easier level.
- Avoid: timed answers, tiny circled-text selection, autoplay that cannot be replayed.
- Grade: selected id === key id. Distractors from minimal pairs (ship/sheep) only in higher levels.

### 8. Open "write about you" sentences
- Best: sentence builder with tiles, no keyboard. Frame "I like ___ / My name is ___ / I am ___ years old": a template with 1-2 slots, each slot opens a tray of picture+word choices (animals, colours, foods, numbers, names list for the profile). Tap to fill, audio reads the finished sentence. Name slot: prefilled from the child profile.
- Avoid: free text (typing speed, spelling, moderation, no grading); long word-order puzzles for open answers.
- Grade (no right answer): complete iff all slots filled and sentence matches the grammar frame (guaranteed by construction). Reward by completion + "I read it aloud" tap (honour system), full stars for completion; no penalty and no correctness stars. Optional: saved to a "My book" page the child can replay [J].
- Reward rule: open answers give a fixed completion reward (e.g. 1 star) independent of choice; never gate progress on a "correct" personal answer.

### 9. Number pictures in story order
- Best: 3-4 pictures as cards; tap in the order of the story (tap 1st, 2nd, 3rd; number badges 1-2-3 appear on cards). Tap a numbered card to remove its number and the later ones shift. Story text audio button on top (play whole story, then per sentence highlighted).
- Avoid: drag-to-reorder lists as the only way (long-distance drag, accidental scroll); more than 4 cards at 6-8.
- Grade: sequence of ids === key sequence. Exact order only; on a wrong final check, highlight which positions are wrong (not just red all). Partial = positions correct / n.

## Draw-a-line vs tap-pairs (summary)
Tap-pairs: lower motor cost, no finger occlusion, deterministic, accessible. Draw-line: closer to paper, but NN/g notes long drags are hard for kids [S] and Anthony et al. find kids miss more with finger input [S]. Decision: tap-pairs default, optional drag layered on same state machine.

## Accessibility targets
- >=44 pt (Apple HIG) hard floor; use 64-72 px for primary targets, 56 px grid cells; NN/g 2 cm guidance for young kids [S].
- Audio on every prompt and on every word; replay button; captions as text; do not rely on colour alone (icon/shape/label).
- Respect `prefers-reduced-motion`; no timers.
- Portrait + landscape iPad; no pinch needed; safe-area insets.

## Ranking: learning value per build cost (best first)
1. Listen-and-circle (tap cards + audio) - high value (listening/word recog), tiny cost; reuses a generic "choose one" component.
2. Look-and-read true/false - high value, tiny cost, same component with two options.
3. Write the first letter (letter tray) - high (phonics/spelling), low cost; shares the tile tray.
4. Unscramble letters (tile tray + slots) - high, low-medium; same tile component as 3.
5. Read-and-match (tap-pairs) - high, low-medium; one shared state machine.
6. Number pictures in story order (tap-to-number) - medium-high (reading comprehension), low.
7. Word search (tap-start/tap-end first, drag later) - medium (letter scanning, spelling), medium cost.
8. Open "about you" sentence builder - medium (production, motivation), medium; needs content trays + profile hook.
9. Read-and-colour (SVG regions + palette) - medium (reading comprehension), highest cost because each picture needs hand-prepared SVG regions; do last, 2-3 hand-made scenes only.
Reuse plan (DRY): 3 components cover 1,2,3,4,7: ChoiceCards, TileTray+Slots, Pair/Order tap-state. Colouring and word search each need their own.

## Limits / unresolved
- No direct tap-vs-drag study for ages 6-8 on touch found; Anthony 2019 and Woodward 2016 numbers not read in detail - read them before fixing exact px sizes.
- Apple HIG page fetch returned only a title; 44 pt is from well-known guidance, verify.
- Lingokids design practice not documented; Duolingo ABC/Khan Kids evidence is store/review pages only.
- The 64-72 px recommendation and the 8x8 grid cap are judgment; validate with a 20-minute test with the two kids.
- Whether the "listening" audio will be recorded or TTS (en-US Web Speech on iPad Safari is available but voice quality varies) is not researched.
