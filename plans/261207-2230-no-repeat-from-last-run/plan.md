---
title: "Lần chơi mới khác lần gần nhất"
description: "Đo độ trùng với lượt trước, nhớ câu của lượt gần nhất theo từng chặng/bài/luyện tập hôm nay trên máy, rút câu tránh chúng; thêm cách hỏi mới cho bảng nhân chia."
status: completed
priority: P2
effort: 8 ngày công (≈6 ngày lịch nếu 03 và 04 chạy song song)
branch: main
tags: [anti-repeat, last-run, math, english, table-facts]
created: 2026-12-07
---

# Lần chơi mới khác lần gần nhất
Yêu cầu của anh (2026-12-07): "lần mới bé vào chơi thì các câu hỏi phải khác so với lần gần nhất bé chơi" — màn trên bản đồ toán, Luyện tập hôm nay, Ôn theo bài, lượt tiếng Anh.
Nguồn: `research/researcher-01-anti-repeat-machinery.md`, `research/researcher-02-small-banks-and-table-shapes.md`.

## Đích (đo được)
- **Trùng với lượt trước** = số câu khác nhau của lượt này đã có trong lượt liền trước cùng chặng / bài / luyện tập hôm nay, chia cho số câu của lượt.
- Ở mọi kỹ năng có kho ≥ 2 × số câu kỹ năng đó chiếm trong lượt: trùng = **0%**.
- Kho nhỏ hơn: trùng ≤ mức bắt buộc `max(0, 2 × phần − kho)` của kỹ năng đó, máy đo ghi rõ là ô miễn. Không bao giờ treo, không ném lỗi.
- Bảng nhân chia một bảng (B5, B6, B9–B12): danh tính câu = (phép bảng, cách hỏi); trùng (phép, cách hỏi) với lượt trước = 0% ở hộp ≥ 2.
- Trong một lượt vẫn không có câu trùng (đích cũ giữ nguyên).

## Quyết định đã chốt
- **(a) Anh đã chốt 2026-12-07:** 3 × 7 và 7 × 3 là **cùng một câu**. Danh tính câu bảng = khoá phép giao hoán (`mul:3x7`) + cách hỏi — đúng như `tableFormFingerprint` đang làm. Không tính "đảo thừa số" là câu mới.
- Bộ nhớ "lượt gần nhất" chỉ nằm trên máy (localStorage `math3d.lastRunItems`, như `math3d.runStarts`). **Mã lưu không đổi**, không vào outbox, không Supabase.
- Kho trống (máy mới, lượt đầu) → hành vi giống hệt hiện nay: parity và e2e theo hạt giống không đổi.
- Luật nội dung kế hoạch trước vẫn chặn PR: tiếng Việt tự nhiên, số hợp lý ngoài đời, chuỗi có cả vi và en, tệp < 200 dòng, chỉ ghim lại digest của dạng mình sửa, sửa test có sẵn chỉ theo [`tests-to-edit.md`](tests-to-edit.md).

## Phases
| Phase | Name | Status |
|-------|------|--------|
| 01 | [Đo "trùng với lượt trước" + số đo nền trên main](phase-01-measure-last-run-overlap.md) | completed (#212) |
| 02 | [Bộ nhớ lượt gần nhất + nối vào toán (màn, hôm nay, theo bài)](phase-02-last-run-store-and-math-plumbing.md) | completed (#214 hôm nay + theo bài, #216 màn; nối thêm #221 câu Milo qua cầu, #222 vườn, thung lũng, xưởng; #224 parity) |
| 03 | [Lượt tiếng Anh tránh câu lượt trước (cả gói)](phase-03-english-runs.md) | completed (#219) |
| 04 | [Cách hỏi mới cho phép bảng nhân chia](phase-04-table-fact-question-shapes.md) | completed (#218) |
| 05 | [Đo lại + tài liệu](phase-05-remeasure-and-docs.md) | completed (nhánh `reviewer/remeasure-no-repeat-and-variety`, đo trên `a7d0cad9`) |

Effort: 01 = 1 ngày, 02 = 2,5 ngày, 03 = 1 ngày, 04 = 2,5 ngày, 05 = 1 ngày.

## Phụ thuộc
- **Chờ merge trước khi code:** PR M6/M7 (#205)/M8 thêm tình huống; PR "hôm nay 15 câu, theo bài 10 câu" (Q38); PR #206 gói tiếng Anh (`pickPackItem`). Phase 01 đo nền **sau** khi các PR này vào main.
- Thứ tự: 01 → 02 → (03 ∥ 04) → 05. 04 có thể viết song song với 02 nhưng merge sau 02 (cùng đụng `daily-question.ts`, `learning-quiz-adapter.ts`).
- 03 chỉ sửa `src/english/`, `src/ui/english/`, `tools/practice/english-repeat-*`. 04 chỉ sửa `src/quiz/`, `src/ui/quiz-dialog-templates*`, chuỗi bảng. Không đụng nhau.
- `docs/` chỉ phase 05 sửa.

## Câu hỏi đã chốt (Telegram [Q39], 2026-12-08: "ok" — theo đề xuất)
1. **(b) Kho nhỏ** (số La Mã, tờ tiền, đọc phân số, chặng CEC theo chữ cái 4 từ): cho lặp câu **ít gặp gần đây nhất** và máy đo ghi số trùng bắt buộc? — *Đề xuất: đồng ý.* Không có cách khác ngoài bịa câu lạ, mà sách chỉ có chừng đó.
2. **(c) Ghi câu lúc hiện hay lúc xong lượt?** — *Đề xuất: lúc câu hiện ra.* Bé bỏ ngang thì lần sau vẫn tránh được những câu vừa thấy; lượt chưa hiện câu nào thì không xoá ghi nhớ cũ.
3. **(d) Gắn dạng `table-facts-compare` (so sánh hai phép, "phép nào bằng 24", bảng có ô trống) vào thêm B5, B6, B9, B11?** — *Đề xuất: có*, kèm một hàng sửa test `kntt-lesson-index.test.ts:138-144` (T45). Nếu anh không muốn, phase 04 vẫn đủ đích nhờ cách hỏi mới.
4. **(e) Cho cách hỏi "nhóm đồ vật" (`groups`) xuất hiện từ hộp 1?** Hiện hộp 1 chỉ có 2 cách hỏi nên bé mới học một bảng sẽ gặp lại phép cũ. — *Đề xuất: có* (câu chuyện nhóm là cách dễ nhất, sách lớp 3 dạy từ đầu bài).
5. Ghi nhớ chỉ trên máy: bé đổi sang máy khác thì lượt đầu ở máy đó có thể trùng. — *Đề xuất: chấp nhận* (giống `seen` hiện nay).

- Telegram [Q39] (2026-12-07 21:52): đã gửi anh 5 câu (b)–(f) + bảng sửa test T40–T46.
- 2026-12-08 anh trả lời "ok": duyệt cả 5 câu theo đề xuất và T40–T46. Phase 01 bắt đầu khi M6 (#207) vào main.

## Kết quả (phase 05, đo trên `a7d0cad9`)
Chi tiết: `reports/last-run-overlap-final.md`. 0/210 dòng (bài, hôm nay, màn, chặng tiếng Anh) và 0/54 chặng màn
có trùng lượt trước vượt mức bắt buộc (trước: 51/210). Toán 2,4% → 0,2%, tiếng Anh 14,0% → 12,2% — cả hai bằng đúng
mức bắt buộc của kho nhỏ. Test chốt `tools/practice/last-run-overlap-guard.test.ts` đỏ nếu dòng nào vượt.

## Quyết định của anh trong lúc làm (trích từ PR)
- Telegram [Q51] (2026-12-08): #219 được sửa fixture `src/ui/practice-run-english-step-seen.test.ts` — lượt giả
  mang `lastRun: NO_LAST_RUN` (1 dòng + 1 dòng import, không đổi phép kiểm nào).
- Telegram [Q52] (2026-12-08, "cho"): #218 được sửa đúng 3 kỳ vọng của 02a/02b theo tập cách hỏi mới:
  `table-question-forms-avoid.test.ts` (2 test: thêm `which-fact`; thêm `groups` vào `avoid` và `toContain`) và
  `practice-run-last-run.test.ts` (1 test: thêm `which-fact` vào `all`, `avoid` bỏ `groups`, không ghim lại seed).
- Không tìm thấy trong thân hay bình luận PR các câu Q45, Q46, Q48, Q49, Q53–Q56. Q47 (#215 công cụ đo độ phủ),
  Q50 (#217 e2e thung lũng) và Q57 (#225 dịch gợi ý) thuộc việc khác, không thuộc kế hoạch này.
