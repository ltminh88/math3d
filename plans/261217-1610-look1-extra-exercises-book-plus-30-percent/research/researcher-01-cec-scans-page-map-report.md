# Researcher 01: CEC scans page map

Date 2026-12-17. Method: pdftoppm 50 dpi + tesseract (local), bottom-strip 90 dpi footer OCR for printed page numbers, eyeball of ~35 thumbnails and the 2 TOC pages. Detail: `.english-pack/work/scans-1217/page-map.md` and `page-map.json` (git-ignored, local only). Skill note: `tkm:help` activated; no specific research/search-docs skill needed (local files only).

## 1. Identity of each file

All 7 files = ONE book, scanned in 7 consecutive chunks: **"Look 1 - Extra Exercises" (CEC EDU, "English Smart", revised 8/2025, Units 1-12)**. It is a CEC-published Vietnamese supplementary workbook for the National Geographic "Look 1" course. NOT the same book as CEC-Student-Book-1.pdf (that is the phonics A-Z student book). Pages are photo scans of a printed book (finger/shadow/page curl in frame, some pages filled in with a child's handwriting). Cover has a child's name label (privacy: local only, never publish a cover image).

Each page header names the original Look workbook page it supplements ("Workbook pages NN-NN") and an "Online practice" lesson; the bottom-centre printed number is the CEC-edition page number (used as the key below).

| file | scan idx | content | printed pages |
|---|---|---|---|
| CEC.pdf | 1-9 | cover, title page, 4 Vietnamese study-guide pages (parents/students), TOC (idx 7-8, idx 9 = TOC tail + part of page 1) | front matter |
| CEC.pdf | 10-24 | Look starter + Unit 1 (part) | 1-15 |
| CEC-1.pdf | 1-24 | Unit 1 (end) - Unit 4 start | 16-39 |
| (missing) | - | **not scanned** | **40-59** |
| CEC EDU.pdf | 1-24 | Unit 5 L7 - Unit 7 | 60-82 (+1 extra, see 3) |
| CEC EDU-1.pdf | 1-24 | Unit 7 end - Unit 9 | 83-106 |
| CEC EDU-2.pdf | 1-24 | Unit 9 end - Unit 11 start | 107-129 (+1 duplicate) |
| 3. There are two.pdf | 1-24 | Unit 11 - Unit 12 | 130-153 |
| Các tài liệu được quét.pdf | 1-14 | Unit 12 end / Reading Extra | 154-167 |

Level: Look 1 = Pre-A1/A1, Vietnamese grade-1/early-primary. Same course as the already-used LOOK-1-Workbook.pdf (138 p) and NAT-GEO-LOOK-1.pdf (133 p) in the book folder, but a DIFFERENT book (extra practice sheets, not the NGL workbook).

## 2. Proposed merged order (source pages -> printed pages)

| order | source file | idx range | printed | action |
|---|---|---|---|---|
| 1 | CEC.pdf | 1-8 | cover, title, guide, TOC | keep (optional; drop 3-6 if only exercises matter) |
| 2 | CEC.pdf | 9 | TOC tail | drop (duplicate-ish partial of page 1, spread photo) |
| 3 | CEC.pdf | 10-24 | 1-15 | keep |
| 4 | CEC-1.pdf | 1-24 | 16-39 | keep |
| 5 | CEC EDU.pdf | 1-16 | 60-75 | keep |
| 6 | CEC EDU.pdf | 17 | no number | hold: view before deciding (see 3) |
| 7 | CEC EDU.pdf | 18-24 | 76-82 | keep |
| 8 | CEC EDU-1.pdf | 1-24 | 83-106 | keep |
| 9 | CEC EDU-2.pdf | 1-13 | 107-119 | keep |
| 10 | CEC EDU-2.pdf | 15 | 120 | keep (it is physically before 14 and 16 in sequence) |
| 11 | CEC EDU-2.pdf | 16 | 121 | keep; drop idx 14 as duplicate of 121 (or the reverse; compare quality) |
| 12 | CEC EDU-2.pdf | 17-24 | 122-129 | keep |
| 13 | 3. There are two.pdf | 1-24 | 130-153 | keep |
| 14 | Các tài liệu được quét.pdf | 1-14 | 154-167 | keep |

Formula (verified by footer OCR on every page; idx -> printed): CEC n-9 (n>=10); CEC-1 n+15; CEC EDU n+59 (n<=16), n+58 (n>=18); EDU-1 n+82; EDU-2 n+106 (n<=13), n+105 (n>=15); There n+129; Scan14 n+153. No rotation action is needed anywhere.

Result: one PDF of 156-158 pages in printed order 1-167 with a hole at 40-59. File-name order (CEC, CEC-1, CEC EDU, CEC EDU-1, CEC EDU-2, 3. There are two, Các tài liệu) is already the book order; only the Scan14 file name hides that it is the last chunk (date 12-07, others 12-05).

## 3. Problems found

- **Gap**: printed 40-59 (20 pages) missing between CEC-1 (ends 39) and CEC EDU (starts 60). Per TOC: rest of Unit 4 (L3&4 at 41, L5&6 44, L7 46), Reading Extra 1 (49), Unit 5 L1-L6 (51, 54, 57). Unit 4 and 5 are therefore almost entirely absent from the scans. Highest-value fix: ask owner to scan 40-59 (could be one more 20-24 page file).
- **Tail**: book continues beyond 167 almost certainly (Unit 12 L3&4 .. L7, Reading Extra 3, "Bonus School Trip", "Bonus Reading Extra" appear in the TOC tail; its numbers were not legible). Scans stop at 167 = last scan is a Reading-Extra/Bonus page ("Online practice Bonus Reading Extra" on idx 12). Possible further missing pages 168+; unknown count.
- **Duplicate**: CEC EDU-2 idx 14 and idx 16 both show footer 121 (idx 14 is between 119 and 120 in file order = out of order). Need a side-by-side look to pick the better one.
- **Unnumbered extra**: CEC EDU idx 17 (between 75 and 76) has no readable page number; header says Unit 7 Lesson 3&4 (TOC puts L3&4 at 77). 24 scans cover 60-82 = 23 numbers, so it is either a re-take of 76/77 or a misread number. Needs a look.
- **TOC spread**: CEC idx 9 is a photo of two pages (TOC tail + start of page 1 exercise). Page 1 itself is idx 10.
- **Rotation**: none. Tesseract OSD flagged idx 17 (EDU), 14 (EDU-2), 18 (There), 9 (EDU-1) with 90/180 but confidence <4 and thumbnails show upright pages (low-text pages). Do not rotate.
- **Blank pages**: no truly blank page. Pages with 0-100 OCR chars (CEC idx 14, CEC-1 idx 19/22, CEC EDU 3) are near-empty write-in sheets ("write each word 5 times") or picture pages. CEC-1 idx 19 and 1/8 carry child handwriting.
- **Quality**: page curl, fingers in frame (There idx 12/18, Scan14 idx 6), perspective skew, very large page boxes of differing sizes per file (1846x2863 up to 2461x3168 pt). The merge step should normalise size (e.g. scale to common width) and could downsample (files are 36-209 MB each; total ~1.1 GB).
- **Header numbering**: header "Workbook pages NN" is the ORIGINAL Look workbook page, not the printed page. Do not use it for ordering.

## 4. Units in the new material (printed page ranges from the book's own TOC)

Structure per unit: L1&2 (words + grammar), L3&4 (reading + second pattern), L5&6 (song + phonics), L7 (video/function/game/review), 3 scan pages per lesson pair (~9-13 per unit). Counts below are rough (OCR page-level hits, not exact exercise counts).

| section | printed | scanned? | exercise types seen (generic) |
|---|---|---|---|
| Look starter L1-4 | 1-5 | yes | match, tick/cross, write-each-word-5x, colour-find |
| Unit 1 | 6-14 | yes | circle, read+answer, write-5x, colour, look&write |
| Unit 2 | 15-22 | yes | look&write, colour, fill from word box, answer questions |
| School Trip 1 / U1&2 Review | 23-25 | yes | fill, match, write-5x |
| Unit 3 | 26-37 | yes | tick/cross, order words, fill, circle, answer questions |
| Unit 4 | 38-50 | only 38-39 | (rest missing) |
| Reading Extra 1 | 49-50 | NO | - |
| Unit 5 | 51-62 | only 60-62 (L7+Review) | circle, colour, look&write |
| Unit 6 | 63-70 | yes | circle, match, order words, fill, write-5x |
| School Trip 2 / U5&6 Review | 71-73 | yes | fill, read |
| Unit 7 | 74-85 | yes | listen, tick/cross, circle, count, order words, match, read |
| Unit 8 | 86-97 | yes | listen, tick/cross, count, match, circle, read |
| Reading Extra 2 | 98-100 | yes | read, answer questions, look&write |
| Unit 9 | 101-112 | yes | listen, colour, tick/cross, match, circle, read, write-5x |
| Unit 10 | 113-124 | yes | listen, match, colour, fill, order words, read |
| School Trip 3 / U9&10 Review | 125-128 | yes | circle, tick/cross, read, fill, look&write |
| Unit 11 | 129-141 | yes | match, circle, tick/cross, listen, read, write-5x |
| Unit 12 | 142-153(+) | yes (start 142) | match, listen, tick/cross, read, look&write, answer questions |
| Reading Extra 3 / Bonus | 154-167 | yes (partial) | read, answer questions, listen+tick, circle |

Exercise vocabulary (generic names): listen and tick/colour/circle, match, circle the correct word, tick/cross (yes/no, true/false), count and write, look and write, write the words in order, fill the gap from a word box, read and answer, write each word/phrase 5 times, odd one out, find-the-words grid, colour by instruction. No tracing, no cut-out pages seen. About 1 "write each word 5 times" sheet per lesson pair (40+ in total).

Vocabulary counts: not extracted reliably (OCR too noisy at 50 dpi and the lists are inside word-box images). By construction the book supplements Look 1, so per unit ~8-10 picture words + 3-5 reading words + 2 sentence patterns (statement and question) per the existing `syllabus-look1.md`. Treat the new book as extra practice on those same words, not as new words. A word-level extract needs a second pass at 150 dpi on 'write each word' sheets.

## 5. Overlap with CEC Student Book 1

- Different book. Student Book 1 = phonics A-Z + 4 theme pages (86 p). This = Look 1 unit-based extra exercises (about 167 numbered pages).
- Weak overlap: CVC phonics items (e.g. words with letter i) and colour/number/shape/time words recur in both; Look 1 units (school objects, family, animals, rooms, clothes, food, body, toys) are broader than the existing CEC pack.
- Strong overlap with the Look 1 material already in the game (LOOK-1-Workbook 138 p / NAT-GEO-LOOK-1 133 p): same units, same words, same patterns. Net-new value is extra exercise formats and extra items per unit, not new vocabulary. I did not diff against the game's current banks.

## 6. Unresolved questions

1. Pick for EDU-2 idx 14 vs 16 (both footer 121) and what EDU idx 17 is (need a side-by-side look, ~2 images).
2. Can the owner scan printed 40-59 (Units 4-5) and 168+ (end of Unit 12, Reading Extra 3, bonus pages)? Without them Units 4, 5 and part of 12 have no extra coverage.
3. TOC tail (Unit 12 L3&4 onwards) numbers not legible at my resolution; end page of the book unknown.
4. Keep front matter (guide/TOC, pages in Vietnamese for parents) in the merged PDF, or only pages 1-167?
5. Is the new book to be used for new items beyond the Look 1 coverage (needs a diff against the existing banks) or only as exercise-format reference?
6. Copyright: this is a commercial CEC EDU supplement marked for internal use ("tai lieu chi luu hanh noi bo"); keep the same local-only treatment as the other books.

## Addendum (reviewer, 2026-12-17 ~16:50)
- Owner (chat): the book is complete with 8 files; order cec, cec-1, "Part 4: Write …", cec edu, cec edu-1, cec edu-2, there are two, các tài liệu được quét.
- 8th file found at `~/Downloads/Part 4 Write each word  phrase 5 times and practice spelling it out loud.pdf` (24 scan pages, iOS, born 12-05 09:44, between CEC-1 09:41 and CEC EDU 09:47). Footer check: first page printed 40, pages 46, 47, 50, 52, 57 seen; 24 scans for 20 printed pages → ~4 double scans (46 seen twice). It fills the 40–59 gap; exact map in phase 1.
- Contents page 3 (CEC idx 9, keep): last section Bonus Reading Extra starts p165. Scans end at p167; show-through on its back = a "Part 4" listen-and-colour task → a p168 may exist; listening only (no transcript), so no item impact.
