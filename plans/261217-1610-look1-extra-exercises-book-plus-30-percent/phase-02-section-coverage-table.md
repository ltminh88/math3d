# Phase 2: Bảng đối chiếu từng phần sách Extra với LOOK + LOOK-WB

## Context links
- [plan.md](plan.md) · [phase 1](phase-01-merge-pdf-and-verify-page-order.md)
- Nghiên cứu: [researcher-02](research/researcher-02-english-content-baseline-report.md) · [scout-01](scout/scout-01-english-code-report.md)
- Trên máy: `.english-pack/work/coverage-look.md` (mẫu bảng), `.english-pack/pack-look.json`,
  `.english-pack/pack-look-wb.json`, `.english-pack/work/look-wb-src.json`, `English /syllabus-look1.md`

## Overview
- Ngày: 2026-12-17
- Mô tả: đây là bước "kiểm theo sách". Với từng phần sách (Starter, Unit 1–12 × L1&2, L3&4, L5&6,
  L7 & Review/Function/Game; School Trip 1–3 + Review; Reading Extra 1–3; Bonus School Trip, Bonus
  Reading Extra) đếm: số bài, số câu hỏi, từ vựng có mặt trong game, mẫu câu có mặt trong game, dạng bài
  game đã có. Chỉ số đếm.
- Priority: P2 (luật đối chiếu sách: chưa có bảng số thì chưa được gọi là xong)
- Implementation status: done (17/12) · Review status: tự kiểm (đếm tay 3 trang khớp; báo cáo không chung cụm 3 từ nào với sách)
- Owner: reviewer, máy local. Effort: 1d

## Key Insights
- Sách Extra luyện lại đúng từ và mẫu câu của LOOK 1, nên phần mới chủ yếu là **thêm bài và thêm dạng**,
  không phải từ mới. Bảng phải cho thấy điều này bằng số.
- Cách đổi dạng bài của sách sang dạng của game:
  listen and tick/colour/circle → `listen-pick-picture`; match → `match-pairs`; tick/cross, Yes/No →
  `true-false`; count and write → `number-pictures`; order words → `order-words`; fill from a word box
  → `fill-pattern`; read and answer → `read-and-answer`; colour by instruction → `color-by-text`;
  write each word 5 times → `spell-letters` / `letter-pick`; circle the word → `listen-pick-picture`
  hoặc `fill-pattern`; find-the-words → `word-search`. Odd one out: chưa có dạng (câu hỏi 7).
- Bài nghe chỉ có câu hỏi + hình + mã QR, không có lời → không làm được thành bài trong gói. Bảng ghi
  riêng cột "bài nghe: chỉ làm bằng câu tự viết".

## Requirements
- Bảng chi tiết (có từ đơn lẻ, không có câu) nằm trên máy: `.english-pack/work/coverage-look-ex.md`.
- Bảng tóm tắt được commit: `reports/reviewer-01-section-coverage-counts.md` — **chỉ** tên phần, số trang,
  số đếm, tên dạng bài. Cột: phần sách | trang in | số bài | số câu hỏi | từ: có/tổng | mẫu câu: có/tổng |
  dạng có sẵn/tổng | bài nghe | bài không đổi được | đã quét?
- Trang 40–59 lấy từ file thứ 8. Trang nào sau 167 chưa có thì ghi "chưa quét", không đoán.

## Architecture
```
merged-page-map.md + English /LOOK-1-Extra-Exercises.pdf (xem từng trang, 150 dpi)
   → danh sách bài theo phần (local, có chữ sách)          → coverage-look-ex.md (local, từ đơn)
   + pack-look.json, pack-look-wb.json, src/english/content/look*/ (từ, mẫu câu đang có)
   → script đếm local (.english-pack/work/scripts/count-look-ex-coverage.mjs) → bảng số → reports/
```

## Related code files
- Không đổi code repo. Tạo trên máy: `.english-pack/work/look-ex-sections.json` (phần → trang → bài → dạng),
  `.english-pack/work/scripts/count-look-ex-coverage.py`, `.english-pack/work/coverage-look-ex.md`.
- Tạo trong plan: `reports/reviewer-01-section-coverage-counts.md`.

## Implementation Steps
1. Đọc từng trang theo `merged-page-map.md`, ghi mỗi bài: phần, trang, dạng sách, dạng game, số câu hỏi,
   có phải bài nghe, có chữ viết tay che mất đề không.
2. Từ vựng/mẫu câu của phần: so với từ và mẫu câu LOOK đang có (gói `look`, `look-wb` và nội dung tự viết
   trong `src/english/content/look/`, `look-wb/`).
3. Script đếm sinh bảng chi tiết (local) và bảng tóm tắt (chỉ số).
4. Soát bảng tóm tắt: không câu, không cụm 3 từ liền nhau của sách, không tên bé.

## Todo list
- [x] Danh sách bài theo phần (local)
- [x] So từ/mẫu câu với LOOK + LOOK-WB
- [x] Script đếm, bảng local
- [x] Bảng số trong `reports/`, tự soát bản quyền

## Success Criteria
- Mọi phần đã quét có một dòng với đủ số; tổng số bài khớp tổng đếm tay trên 3 trang chọn ngẫu nhiên.
- Bảng `reports/` không có câu sách (grep tay 10 câu mẫu của sách: 0 kết quả).

## Test plan
- Changed: file local + một báo cáo số. Không code.
- Will verify: đếm tay 3 trang ngẫu nhiên so với script; grep bản quyền trên báo cáo.
- Deliberately skipped: test tự động (script dùng một lần, local).
- Lỗi có thể có: đếm trùng bài nằm vắt hai trang → đếm tay bắt được; lọt câu sách vào báo cáo → grep bắt.

## Risk Assessment
- Chữ viết tay của bé che đề → ghi "không đọc được", không đoán; bài đó không vào gói.
- Odd one out, bài viết tự do (viết câu về mình) không đổi được → ghi số bài bỏ, không làm dạng mới (YAGNI).

## Security Considerations
- Báo cáo commit chỉ có số và từ đơn lẻ. Bảng có từ nằm trên máy.

## Next steps
- Phase 5 lấy bài theo `look-ex-sections.json`. Phase 4 lấy bảng 57 chặng (anh chốt Q146 = a).

## Kết quả (17/12)
- Năm trợ lý đọc song song từng trang (mỗi trợ lý một đoạn), ghi ra `.english-pack/work/scans-1217/sections/*.json`
  (chỉ trên máy); script gộp thành `.english-pack/work/look-ex-sections.json` và bảng chi tiết
  `.english-pack/work/coverage-look-ex.md`.
- Bảng số: [reports/reviewer-01-section-coverage-counts.md](reports/reviewer-01-section-coverage-counts.md).
  61 phần sách, 292 bài, 1 558 câu; 1 164 câu đưa trọn vào gói được + 173 câu đưa một phần; +30% = 427 câu
  tự viết; 57 phần có bài chơi được.
- Số chặng của `look-ex` hỏi lại anh vì số câu lớn hơn dự kiến (Telegram).
