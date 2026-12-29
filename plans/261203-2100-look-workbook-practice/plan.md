---
title: "Vở bài tập LOOK 1: luyện tập theo từng bài"
description: "Sách riêng look-wb (21 chặng: Starter, 12 bài, 6 ôn, 2 Starters), mở theo bài LOOK đã qua, 4 dạng bài mới chạm được trên iPad, mã lưu M3D9, gói vở bài tập có mật khẩu"
status: completed
priority: P2
effort: 14.5d
branch: main
tags: [english, look, workbook, save-code, pack, item-kinds]
created: 2026-12-03
---

# Vở bài tập LOOK 1

người chơi lớp 3 đã có 52 chặng LOOK. Kế hoạch này thêm một sách luyện tập riêng, đi theo đúng nhịp 6 tiết
mỗi bài của vở: Words, Grammar, Reading, Grammar, Phonics, Value.
- Phần nào trong vở phải viết thì trong game đổi thành chạm.
- Câu và hình trong repo đều do mình tự viết. Bài nguyên văn của vở chỉ nằm trong gói có mật khẩu.
- Chỉ grade3 thấy vở này.
- Mọi PR phải qua đủ các cổng trong AGENTS.md: lint, typecheck, vitest, build, golden, Playwright
  trên 4 project, chỉ dùng `tap()`, nút bấm ≥ 44 px.

## Phases
| # | Phase | Lane / owner | Depends | Effort | Status |
|---|---|---|---|---|---|
| 0 | [Chỗ cho level look-wb trong mã lưu](phase-00-save-code-m3d9-level-contract.md) | reviewer | — | 0.5d | done (#154: chỗ look-wb trong M3D8; M3D9 dùng cho nhật ký quà #173) |
| 0b | Bảng hoạt động theo từng bài (xem đủ 138 trang) | reviewer | — | 0.5d | done (`reports/reviewer-01-workbook-activity-inventory.md`) |
| 1 | [Khung sách look-wb, mở chặng theo bài LOOK](phase-01-workbook-book-shell-unlock.md) | reviewer | 0; hồ sơ P3 | 2d | done (#158; mở chặng #171, #190) |
| 2 | [Dạng bài rẻ: đúng/sai, xếp tranh, đánh vần, nối câu](phase-02-cheap-item-kinds.md) | reviewer | 1 | 2d | done (#159, #160, #164) |
| 3 | [Nội dung tự viết cho 21 chặng](phase-03-workbook-own-content.md) | B muse-min | ngân hàng câu ∥ 0; kịch bản sau 1 + 2 | 3d | done (#168, #191); hoãn: read-and-draw, colour-by-text, value check, cặp hoa/thường; bỏ 12 truyện xếp tranh (Q33) |
| 4 | [Tìm chữ + ghép câu về mình](phase-04-word-search-sentence-builder.md) | reviewer | 2 | 2.5d | done (#167) |
| 5 | [Gói vở bài tập](phase-05-workbook-pack.md) | reviewer | 1, 3; server gói | 3d | done (#206, #195; gói lên prod theo plan 261207-2100) |
| 6 | [Âm thanh, parity, tài liệu](phase-06-audio-parity-docs.md) | reviewer (muse-88 nếu đã có hạn mức) | 3, 4, 5 | 1d | done (#278: kịch bản parity `workbook`; thẻ trang chủ không tồn tại, ảnh từng widget bỏ có lý do ghi ở phase-06) |

Thứ tự từng làn:
- Lane A (7d): **1 → 2 → 4 → 6** (âm thanh).
- Lane B (3d): viết câu và truyện ngắn ngay từ ngày đầu; ghép kịch bản chặng khi 1 và 2 đã merge → **3**.
- Reviewer: **0** (song song với 1) → **5** → **6**.

## Cập nhật sau khi soát lại (2026-12-03, thay cho các mục bên dưới khi khác nhau)
- **R1 Ai làm.** Anh VLM chốt: reviewer làm phần khung và dạng bài mới (Phase 0, 0b, 1, 2, 4, 5, 6),
  muse-min viết nội dung (Phase 3). Khi muse-88 có lại hạn mức thì nhận việc còn lại.
- **R2 Mã lưu.** M3D8 mới ở trên main, chưa lên bản chính. Thêm level `look-wb` vào danh sách level
  riêng của M3D8 trước lần deploy hai hồ sơ, không cần M3D9. `M3D3_LEVELS` vẫn giữ nguyên.
  Nếu lần deploy đó diễn ra trước thì quay lại D2 (M3D9).
- **R3 Lối vào.** Màn đảo tiếng Anh không có thẻ LOOK; LOOK vào qua cổng trong thế giới 3D. Vở cũng
  chỉ vào qua một cổng cạnh cổng LOOK. Bỏ "thẻ sách thứ ba" của D10.
- **R4 Luyện tập hằng ngày.** Bộ xếp bài hằng ngày lấy mọi skill tiếng Anh bé đã chơi. Phase 1 phải
  loại trừ mọi skill `en-lwb-*`, có bài kiểm thử.
- **R5 Gói.** Gói chỉ lấy câu chữ của vở; hình dùng hình tự vẽ của game. Chỉ cắt ảnh khi bài bắt buộc
  cần cảnh gốc, và phải soát nét bút. Ước lại 3 ngày.
- **R6 Bài nghe.** Không có băng của sách. Bài nghe đọc bằng giọng của game (clip tự thu hoặc Web Speech).
- **R7 Bảng hoạt động.** Bảng hiện tại dựa trên khoảng 40/138 trang; các số đếm là ước lượng. Phase 0b
  lập bảng theo từng bài trước khi Phase 3 ghép kịch bản và trước Phase 5.
- **R8 Việc đi kèm.** Thêm 21 chặng làm bé kiếm xu nhanh hơn: xem lại giá cửa hàng. Nội dung vở nằm
  trong chunk tải sau, không vào chunk chính.

## Decisions (đề xuất ban đầu)
- **D1 Chọn phương án (B): sách riêng.**
  - Book `look-wb`, level `look-wb`, 21 chặng. Mỗi level tối đa 64 chặng, nên còn dư 43.
  - Phương án (A), gắn thêm vào LOOK, chỉ có 12 chỗ trống (52 → 64). Không đủ cho chặng ôn và
    Starters, và dùng hết chỗ trống của LOOK.
- **D2 Mã lưu M3D9.**
  - M3D9 giữ các trường của M3D8 và thêm một danh sách level riêng `M3D9_LEVELS`.
  - `M3D3_LEVELS` giữ nguyên, không sửa; M3D1–M3D8 giải mã y như bản đã phát hành.
  - Máy cũ gặp mã M3D9 thì báo "phiên bản mới hơn", không âm thầm bỏ tiến độ vở.
- **D3 Mở chặng theo bài LOOK.**
  - Chặng vở mở khi chặng cuối của bài LOOK tương ứng có ≥ 2 sao. Trong vở không bắt đi lần lượt.
  - Chặng đã có sao thì luôn mở.
  - Mọi màn đọc trạng thái chặng qua một hàm chung `stageProgressFor`.
- **D4 Chặng có kịch bản.**
  - Mỗi bài 8 vòng, theo thứ tự tiết: L1×2, L2, L3×2, L4, L5, L6.
  - Chặng ôn 10 vòng; Starter và Starters 8 vòng.
  - Không chèn vòng ôn tự động, vì cả vở đã là luyện tập.
- **D5 Skill.**
  - Dạng bài cũ dùng lại skill của LOOK, nên Leitner dùng chung.
  - Thêm 6 id `en-lwb-*`, chỉ nối thêm, không đổi thứ tự id cũ.
  - Luật khớp đúng id phải đứng trước luật khớp tiền tố.
- **D6 Dạng bài.**
  - Làm ngay: 4 kind mới `true-false`, `number-pictures`, `word-search`, `sentence-builder`; thêm
    biến thể nối câu dài, đánh vần bằng thẻ chữ, ô chọn có hình.
  - Hoãn: tô màu theo câu và dán hình, cho tới sau buổi thử 20 phút với bé.
- **D7 Thưởng.**
  - Vòng `letter-pick` (L5 của bài 1–6) theo luật chỉ khen của grade3: 0 xu, 0 XP.
  - Vở không có vòng `trace-letter`.
  - `sentence-builder` được thưởng cố định khi làm xong, không ghi Leitner, tối đa 1 vòng mỗi chặng.
- **D8 Quyền.** Chỉ grade3: `contentAccessFor` thêm sách `look-wb`. Vở không vào luyện tập hằng ngày.
- **D9 Gói.**
  - Key `'look-wb'`. Mỗi item trong gói khớp đúng một ô kịch bản: cùng skill và cùng kind.
  - Hình gọi bằng `img:<id>`.
  - Reviewer dựng gói trên máy của mình và không bao giờ commit.
- **D10 Lối vào.** Thêm thẻ sách thứ ba trên English home, và một cổng trên đảo Look (registry bắt
  buộc level nào cũng có cổng).

## Key risks
- **Mất tiến độ khi nhập mã:** Phase 0 viết test đỏ trước, dùng fixture thật của M3D2–M3D8.
- **Nối kind mới vào 9 chỗ:** `english-kind-traits` là `Record`, nên trình biên dịch báo chỗ nào còn
  sót. Mỗi kind một commit riêng.
- **Bản quyền và đời tư:**
  - Muse không mở `English /`. Chạy `check-overlap` cho cả `look` và `look-wb`.
  - Không cắt ảnh bìa vở, vì bìa có tên và số điện thoại của bé.
  - Nhiều trang có nét bút chấm của cô: phải soát từng hình cắt.

## Research
- [Danh mục hoạt động](reports/reviewer-01-workbook-activity-inventory.md)
- [Engine](research/researcher-01-english-engine-report.md)
- [Chạm trên iPad](research/researcher-02-touch-workbook-ux-report.md)

## Unresolved questions (cần duyệt; đáp án đề xuất in đậm)
1. Chọn (A) hay (B)? → **(B)**
2. Chặng vở mở khi bài LOOK có bao nhiêu sao? → **≥ 2 sao**
3. Vòng `letter-pick` trong vở trả 0 xu cho người chơi lớp 3? → **Giữ** (7/8 vòng còn lại vẫn có thưởng)
4. Hoãn tô màu và dán hình? → **Có**, làm sau buổi thử với bé
5. Thưởng cho ghép câu? → **Cố định bằng một câu đúng bậc 1, có tính sao, không ghi Leitner**
6. Hai chặng Starters mở khi nào? → **Khi chặng LOOK 52 có ≥ 2 sao**
7. Vở có vào luyện tập hằng ngày không? → **Không**
8. Có cổng trên đảo Look, cạnh cổng LOOK? → **Có**
9. Khung câu có chỗ điền tên không? → **Không**
