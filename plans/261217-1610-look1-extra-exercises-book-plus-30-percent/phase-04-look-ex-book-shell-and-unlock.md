# Phase 4: Khung sách `look-ex`, mở chặng theo bài LOOK

## Context links
- [plan.md](plan.md) · [phase 3](phase-03-save-code-look-ex-level-slot.md) · Tiền lệ:
  `plans/261203-2100-look-workbook-practice/phase-01-workbook-book-shell-unlock.md`
- Code mẫu (origin/main): `src/levels/look-wb/*` (`look-wb-stage-plan.ts`: 21 chặng, `LOOK_WB_PREREQ`, 2 sao),
  `src/english/english-books.ts`, `src/english/content/look-wb/look-wb-units.ts`, `look-wb-stage-scripts.ts`,
  `src/learning/content-access.ts`, `src/config/level-gate-config.ts`, `src/levels/shared/*` (gate, host strings,
  run result), `src/ui/map-stage-list.ts`, `tools/english-pack/{pack-handler.ts,local-pack-files.ts,build-pack.mjs,check-overlap.mjs,render-pack-function.ts,dummy-pack.ts}`,
  `tools/practice/english-repeat-*`

## Overview
- Ngày: 2026-12-17
- Mô tả: sách thứ tư `look-ex` (level `look-ex`, gói `look-ex`), 57 chặng theo đúng thứ tự sách, mỗi chặng
  đúng một phần của sách (anh chốt Q146 = a); mở chặng khi bài LOOK tương ứng đủ 2 sao; cổng vào cạnh cổng vở bài tập.
  Không có gói thì chặng vẫn chơi được bằng nội dung LOOK tự viết đang có.
- Priority: P2 · Implementation status: done (PR #344 sách + level + cổng, PR #345 công cụ gói) · Review status: done
- Owner: Muse PR (muse-sun, chuyển từ muse-min 17/12), có thể chia 2 PR: (a) sách + level + cổng, (b) mã sách trong công cụ gói.
- Effort: 2.5d

## Key Insights

### Phương án chỗ chơi (câu hỏi 2)
| | (A) ★ sách mới `look-ex` | (B) nhét vào chặng LOOK/LOOK-WB cùng bài |
|---|---|---|
| Ưu | Giữ thứ tự sách; anh và bé thấy rõ "sách Extra"; số vòng mỗi lượt có thêm; làm theo đúng mẫu vở bài tập | Gần như không code; không đụng mã lưu |
| Nhược | Cần mã lưu M3D10, khung sách, cổng, e2e, ảnh parity mới | Không thấy thứ tự sách; mỗi lượt không dài thêm, bài gói chỉ xoay vòng vào ô cùng skill+kind; gói `look`/`look-wb` phình to |
| Công | 3.5d (phase 3 + 4) | 0.5d (gán phần → chặng trong phase 5) |

★ (A): anh muốn "làm bài theo sách" — chỉ (A) giữ được thứ tự và nhịp của sách.
Đổi sang (B): bỏ phase 3–4; phase 5 ghi bài vào `pack-look.json`/`pack-look-wb.json` theo chặng của cùng bài;
phase 6 thêm câu tự viết vào kho LOOK/LOOK-WB; phase 7 đo trên chặng LOOK/LOOK-WB.

### Điểm chính
- **Số chặng: 57** (anh chốt Q146 = a, 17/12). Mỗi phần sách có bài chơi được là một chặng, mỗi chặng khoảng
  20 câu sách (20 chặng thì mỗi chặng khoảng 60 câu, trong khi chặng LOOK chỉ có 6–7 câu sách). Không thành chặng:
  3 trang School Trip (chỉ là danh sách việc khi đi tham quan) và Bonus Reading Extra (toàn bài nghe).
  Trần `MAX_STAGES = 64`, còn dư 7 chỗ.
- Mỗi chặng 10 vòng (chặng ôn, Reading Extra, Bonus: 8 vòng). Các vòng lấy theo dạng bài của đúng phần đó
  (cột cuối bảng dưới); không có gói thì vòng dùng nội dung LOOK tự viết của cùng unit.
- Mở chặng: như `LOOK_WB_PREREQ`, cả 4 chặng `look-ex` của Unit n mở khi chặng LOOK đóng Unit n có ≥ 2 sao
  (chặng ôn, Reading Extra, Bonus theo cột "Mở khi" của bảng);
  chặng đã có sao luôn mở; mọi màn đọc qua `stageProgressFor`.
- Dùng lại skill LOOK/`en-lwb-*` (Leitner chung), **không** thêm skill id mới nếu không cần; nếu cần thì chỉ
  nối thêm vào cuối catalog.
- `english-books.ts` `levelId` là union cứng; `content-access.ts` grade3 thêm `'look-ex'`; luyện tập hằng ngày
  loại `look-ex` (gói không vào daily; skill dùng chung nên không đổi gì thêm — có test).
- File sát 200 dòng không được dài thêm: `english-level-scene.ts`, `english-pack-contract.ts`,
  `english-repeat-report-table.ts` (190), `map-stage-list.ts` → tách trước nếu phải sửa.

## Bảng 57 chặng (anh chốt Q146 = a, 17/12)
Số câu sách lấy từ bảng đối chiếu ([reports/reviewer-01-section-coverage-counts.md](reports/reviewer-01-section-coverage-counts.md)).
Có 6 bài đổi được nhưng chưa có dạng hợp; phase 5 quyết từng bài, không thêm dạng mới.

| Chặng | Phần sách | Trang in | Mở khi chặng cuối LOOK của | Dạng bài (số câu sách) |
|---|---|---|---|---|
| 1 | Starter · bài 1&2 | 1–2 | Starter có ≥ 2 sao | match-pairs 14, spell-letters 8, true-false 5, fill-pattern 4 |
| 2 | Starter · bài 3&4 | 3–5 | Starter có ≥ 2 sao | word-search 10, spell-letters 9, match-pairs 5, fill-pattern 3 |
| 3 | Unit 1 · bài 1&2 | 6–7 | Unit 1 có ≥ 2 sao | letter-pick 17, spell-letters 8 |
| 4 | Unit 1 · bài 3&4 | 8–9 | Unit 1 có ≥ 2 sao | read-and-answer 13, true-false 6, fill-pattern 5, spell-letters 3 |
| 5 | Unit 1 · bài 5&6 | 10–11 | Unit 1 có ≥ 2 sao | spell-letters 6, letter-pick 5, fill-pattern 5 |
| 6 | Unit 1 · bài 7 & ôn | 12–14 | Unit 1 có ≥ 2 sao | letter-pick 11, fill-pattern 11, color-by-text 7, spell-letters 3 |
| 7 | Unit 2 · bài 1&2 | 15–16 | Unit 2 có ≥ 2 sao | spell-letters 11, fill-pattern 3, sentence-builder 3 |
| 8 | Unit 2 · bài 3&4 | 17–18 | Unit 2 có ≥ 2 sao | order-words 5, letter-pick 4, spell-letters 3 |
| 9 | Unit 2 · bài 5&6 | 19–20 | Unit 2 có ≥ 2 sao | fill-pattern 5, spell-letters 3 |
| 10 | Unit 2 · bài 7 & ôn | 21–22 | Unit 2 có ≥ 2 sao | fill-pattern 13, order-words 4, spell-letters 3 |
| 11 | Ôn Unit 1&2 | 24–25 | Unit 2 có ≥ 2 sao | fill-pattern 10, spell-letters 6 |
| 12 | Unit 3 · bài 1&2 | 26–28 | Unit 3 có ≥ 2 sao | letter-pick 10, fill-pattern 10, order-words 8, spell-letters 3 |
| 13 | Unit 3 · bài 3&4 | 29–31 | Unit 3 có ≥ 2 sao | order-words 8, fill-pattern 5, true-false 4, spell-letters 3 |
| 14 | Unit 3 · bài 5&6 | 32–34 | Unit 3 có ≥ 2 sao | fill-pattern 15, spell-letters 6 |
| 15 | Unit 3 · bài 7 & ôn | 35–37 | Unit 3 có ≥ 2 sao | letter-pick 12, fill-pattern 11, read-and-answer 4, spell-letters 3 |
| 16 | Unit 4 · bài 1&2 | 38–40 | Unit 4 có ≥ 2 sao | spell-letters 11, number-pictures 4, true-false 4 |
| 17 | Unit 4 · bài 3&4 | 41–43 | Unit 4 có ≥ 2 sao | letter-pick 10, read-and-answer 10, match-pairs 4, spell-letters 3 |
| 18 | Unit 4 · bài 5&6 | 44–45 | Unit 4 có ≥ 2 sao | order-words 6, spell-letters 6, true-false 5 |
| 19 | Unit 4 · bài 7 & ôn | 46–48 | Unit 4 có ≥ 2 sao | letter-pick 13 |
| 20 | Reading Extra 1 | 49–50 | Unit 4 có ≥ 2 sao | sentence-builder 9, letter-pick 6 |
| 21 | Unit 5 · bài 1&2 | 51–53 | Unit 5 có ≥ 2 sao | letter-pick 21, spell-letters 3 |
| 22 | Unit 5 · bài 3&4 | 54–56 | Unit 5 có ≥ 2 sao | letter-pick 14, read-and-answer 7, spell-letters 3 |
| 23 | Unit 5 · bài 5&6 | 57–59 | Unit 5 có ≥ 2 sao | spell-letters 16, letter-pick 13 |
| 24 | Unit 5 · bài 7 & ôn | 60–62 | Unit 5 có ≥ 2 sao | color-by-text 8, letter-pick 6, spell-letters 3 |
| 25 | Unit 6 · bài 1&2 | 63–64 | Unit 6 có ≥ 2 sao | letter-pick 6, fill-pattern 4, match-pairs 4, spell-letters 3 |
| 26 | Unit 6 · bài 3&4 | 65–66 | Unit 6 có ≥ 2 sao | letter-pick 11, order-words 5, spell-letters 3 |
| 27 | Unit 6 · bài 5&6 | 67–68 | Unit 6 có ≥ 2 sao | letter-pick 8, spell-letters 6, match-pairs 5 |
| 28 | Unit 6 · bài 7 & ôn | 69–70 | Unit 6 có ≥ 2 sao | letter-pick 8, fill-pattern 5, read-and-answer 3 |
| 29 | Ôn Unit 5&6 | 72–73 | Unit 6 có ≥ 2 sao | word-search 11, letter-pick 5, sentence-builder 5, match-pairs 4 |
| 30 | Unit 7 · bài 1&2 | 74–76 | Unit 7 có ≥ 2 sao | sentence-builder 14, true-false 8, spell-letters 3 |
| 31 | Unit 7 · bài 3&4 | 77–79 | Unit 7 có ≥ 2 sao | true-false 19, letter-pick 8, read-and-answer 5, spell-letters 3, sentence-builder 2 |
| 32 | Unit 7 · bài 5&6 | 80–82 | Unit 7 có ≥ 2 sao | spell-letters 14, letter-pick 6, sentence-builder 6, order-words 6 |
| 33 | Unit 7 · bài 7 & ôn | 83–85 | Unit 7 có ≥ 2 sao | match-pairs 12, true-false 9, spell-letters 6, fill-pattern 6 |
| 34 | Unit 8 · bài 1&2 | 86–88 | Unit 8 có ≥ 2 sao | listen-pick-picture 8, true-false 8, order-words 5, spell-letters 3 |
| 35 | Unit 8 · bài 3&4 | 89–91 | Unit 8 có ≥ 2 sao | spell-letters 8, match-pairs 6, read-and-answer 5 |
| 36 | Unit 8 · bài 5&6 | 92–94 | Unit 8 có ≥ 2 sao | word-search 10, true-false 6, spell-letters 6, sentence-builder 4 |
| 37 | Unit 8 · bài 7 & ôn | 95–97 | Unit 8 có ≥ 2 sao | sentence-builder 8, true-false 5, read-and-answer 5, spell-letters 3 |
| 38 | Reading Extra 2 | 98–100 | Unit 8 có ≥ 2 sao | fill-pattern 14, read-and-answer 5 |
| 39 | Unit 9 · bài 1&2 | 101–103 | Unit 9 có ≥ 2 sao | spell-letters 24, letter-pick 6, fill-pattern 6, sentence-builder 4 |
| 40 | Unit 9 · bài 3&4 | 104–106 | Unit 9 có ≥ 2 sao | read-and-answer 10, fill-pattern 5, true-false 5, spell-letters 3 |
| 41 | Unit 9 · bài 5&6 | 107–109 | Unit 9 có ≥ 2 sao | spell-letters 22, true-false 6, match-pairs 6 |
| 42 | Unit 9 · bài 7 & ôn | 110–112 | Unit 9 có ≥ 2 sao | fill-pattern 13, true-false 9, spell-letters 3 |
| 43 | Unit 10 · bài 1&2 | 113–115 | Unit 10 có ≥ 2 sao | true-false 6, fill-pattern 5, sentence-builder 3, spell-letters 3 |
| 44 | Unit 10 · bài 3&4 | 116–118 | Unit 10 có ≥ 2 sao | spell-letters 17, read-and-answer 6, fill-pattern 5, order-words 5 |
| 45 | Unit 10 · bài 5&6 | 119–121 | Unit 10 có ≥ 2 sao | spell-letters 16, letter-pick 6, fill-pattern 3, sentence-builder 3 |
| 46 | Unit 10 · bài 7 & ôn | 122–124 | Unit 10 có ≥ 2 sao | order-words 6, spell-letters 5, read-and-answer 5, sentence-builder 4 |
| 47 | Ôn Unit 9&10 | 126–128 | Unit 10 có ≥ 2 sao | true-false 10, read-and-answer 10, fill-pattern 8, word-search 6, match-pairs 4 |
| 48 | Unit 11 · bài 1&2 | 129–131 | Unit 11 có ≥ 2 sao | fill-pattern 12, number-pictures 5, read-and-answer 3, spell-letters 3 |
| 49 | Unit 11 · bài 3&4 | 132–134 | Unit 11 có ≥ 2 sao | fill-pattern 15, match-pairs 5, read-and-answer 5, true-false 5, spell-letters 3 |
| 50 | Unit 11 · bài 5&6 | 135–137 | Unit 11 có ≥ 2 sao | match-pairs 24, spell-letters 7 |
| 51 | Unit 11 · bài 7 & ôn | 138–141 | Unit 11 có ≥ 2 sao | fill-pattern 9, match-pairs 8, true-false 5 |
| 52 | Unit 12 · bài 1&2 | 142–144 | Unit 12 có ≥ 2 sao | match-pairs 5, sentence-builder 3, spell-letters 3 |
| 53 | Unit 12 · bài 3&4 | 145–147 | Unit 12 có ≥ 2 sao | spell-letters 8, sentence-builder 5 |
| 54 | Unit 12 · bài 5&6 | 148–150 | Unit 12 có ≥ 2 sao | letter-pick 12, read-and-answer 8, spell-letters 6, sentence-builder 3 |
| 55 | Unit 12 · bài 7 & ôn | 151–153 | Unit 12 có ≥ 2 sao | sentence-builder 7, read-and-answer 5, spell-letters 3 |
| 56 | Reading Extra 3 | 154–156 | Unit 12 có ≥ 2 sao | read-and-answer 5, spell-letters 4 |
| 57 | Bonus School Trip | 157–164 | Unit 12 có ≥ 2 sao | true-false 10, read-and-answer 10, spell-letters 5 |

## Requirements
- `ENGLISH_BOOKS['look-ex']`, `EnglishBookId`, `PackBookId`, `BOOKS`, `PACK_BOOKS` có `look-ex`; handler
  chặn `stage > 57`.
- Cổng `look-ex` trong thế giới 3D cạnh cổng `look-wb`. Q149 = a (anh, chat 17/12): bé lớp 3 thấy cổng ngay từ đầu, như cổng
  vở bài tập; cổng ghi cần qua chặng nào của LOOK để mở, chặng chưa mở thì chưa vào được.
- Chạm được trên điện thoại và máy tính bảng (4 project Playwright, chỉ dùng `tap()`, nút ≥ 44 px).
- Nội dung sách nằm ở chunk tải sau, không vào chunk chính.

## Architecture
```
src/levels/look-ex/ (index, stage-plan, readiness, scene, strings, test-hook) ─┐
src/english/content/look-ex/ (units, stage-scripts, stage-table)               ├─▶ ENGLISH_BOOKS['look-ex'] ─▶ english-level-scene (dùng chung)
src/learning/content-access.ts (grade3)                                       ─┘
tools/english-pack/*: 'look-ex' ─▶ build-pack / check-overlap / emit / leak-scan ─▶ /api/english-pack?book=look-ex
```

## Related code files
- Create: `src/levels/look-ex/*` (theo mẫu `look-wb`), `src/english/content/look-ex/look-ex-units.ts`,
  `look-ex-stage-scripts.ts`, `look-ex-stage-table.ts` + test; e2e `tests/e2e/english-look-ex-*.spec.ts`.
- Modify: `english-books.ts`, `english-types.ts`/`english-core-types.ts`, `content-access.ts`,
  `level-gate-config.ts`, `level-host-strings.ts`, `level-gate-status.ts`, `level-run-result.ts`,
  `visible-level-gates.ts`, `map-stage-list.ts`, công cụ gói ở trên, `tools/practice/english-repeat-*`.

## Implementation Steps
1. Test đỏ: bảng chặng (57, block starts, prereq), `ENGLISH_BOOKS['look-ex'].stages === 57`, quyền grade3/grade1,
   handler từ chối `look-ex` stage 58, daily không lấy `look-ex`.
2. Nội dung khung: units + kịch bản vòng dùng skill và generator sẵn có (chơi được khi không có gói).
3. Level, cổng, chuỗi chữ; e2e: mở cổng bằng chạm, chơi hết chặng 1 trên 4 project.
4. Công cụ gói nhận `look-ex` (dummy pack cho test).
5. Ảnh thay đổi → nhãn `parity-change`, chụp lại ở máy local.

## Todo list
- [x] Test đỏ bảng chặng, quyền, handler, daily
- [x] units + kịch bản vòng
- [x] Level + cổng + e2e chạm
- [x] Công cụ gói nhận `look-ex`
- [x] Parity

## Success Criteria
- Chơi hết chặng 1 và chặng Unit 1 không cần gói; chặng Unit 2 khoá khi LOOK chưa đủ 2 sao.
- `curl` tới handler local với `book=look-ex&stage=58` → từ chối.

## Test plan
- Changed: sách mới, level mới, công cụ gói. Impacted: registry level/cổng, quyền nội dung, endpoint gói
  (**vùng an toàn**: chạy cả nhóm `tools/english-pack/*.test.ts`, `src/english/english-pack-contract*.test.ts`,
  `pack-handler*.test.ts`), `english-books.test.ts`, `level-registry.test.ts`.
- Will verify: unit cho bảng chặng/quyền/handler; e2e chạm cổng + chặng 1 (lý do cần trình duyệt: cổng 3D và chạm).
- Deliberately skipped: e2e chơi hết 57 chặng (dùng test kịch bản ở mức unit thay thế).
- Lỗi có thể có: chặng mở sai bài (lệch prereq) → test bảng prereq; grade1 thấy sách → test quyền;
  handler cho stage ngoài biên → test handler; daily kéo skill `look-ex` → test daily.
- TDD: đỏ ở assertion. While coding: `npx vitest run src/levels/look-ex src/english tools/english-pack`.
  Final gate: `npm run typecheck && npm test && npm run lint && npm run build`,
  `npx playwright test tests/e2e/english-look-ex` (4 project).

## Risk Assessment
- Kind nối thiếu chỗ → `english-kind-traits` là `Record`, trình biên dịch báo.
- Thêm 57 chặng làm bé kiếm xu nhanh hơn → xem lại giá cửa hàng như lần vở bài tập (ghi vào phase 7).

## Security Considerations
- Endpoint gói: giữ so passphrase timing-safe, `no-store`; không log nội dung gói.

## Next steps
- Phase 5 dựng `pack-look-ex.json`. Đường lui: ẩn cổng `look-ex` (cờ trong `level-gate-config`) mà không xoá tiến độ.
