---
title: "Sách LOOK 1 Extra Exercises: gộp bản quét, làm bài theo sách, thêm 30%"
description: "Gộp 8 file quét thành một PDF đúng thứ tự trang, đối chiếu từng phần sách với LOOK và LOOK-WB, đưa bài của sách vào game qua gói có mật khẩu, rồi thêm 30% bài tự viết theo từng phần"
status: done
priority: P2
effort: 13.5d
branch: main
tags: [english, look, look-ex, pack, save-code, content, audio]
created: 2026-12-17
updated: "2026-12-19T19:59:37+07:00"
---

# Sách LOOK 1 Extra Exercises

8 file quét là **một cuốn**: "Look 1 – Extra Exercises" (sách luyện thêm của CEC EDU cho LOOK 1),
không phải CEC Student Book 1. Vì vậy đối chiếu với nội dung LOOK đang có (gói `look`, gói `look-wb`,
nội dung tự viết của LOOK). Anh xác nhận đủ 8 file là đủ sách; file thứ 8 ("Part 4 Write each word…",
đang ở `~/Downloads`) lấp trang 40–59. Sau trang 167 có thể còn một trang bài nghe; bài nghe không làm
được từ sách nên không ảnh hưởng.

Luật chung: không chép câu, lời thoại, hình của sách vào repo; tên và nét chữ của bé không xuất hiện ở
đâu cả. Bài nghe trong sách chỉ có mã QR dẫn tới âm thanh của nhà xuất bản, không có lời: không mở QR,
không tải âm thanh đó; bài nghe chỉ làm bằng câu tự viết và clip giọng của game, hoặc bỏ.

## Phases
| Phase | Name | Status |
|-------|------|--------|
| 01 | [Gộp PDF, kiểm thứ tự trang](phase-01-merge-pdf-and-verify-page-order.md) — reviewer, máy local; cần: —; 0.5d | done (176 trang: 9 trang đầu sách + trang in 1–167; bỏ 6 tờ chụp đôi/mờ) |
| 02 | [Bảng đối chiếu từng phần sách với LOOK + LOOK-WB](phase-02-section-coverage-table.md) — reviewer, máy local; cần: 1; 1d | done (292 bài, 1 558 câu; 57 phần chơi được; chờ anh chốt số chặng) |
| 03 | [Chỗ cho level `look-ex` trong mã lưu (M3D10)](phase-03-save-code-look-ex-level-slot.md) — Muse PR (muse-min); cần: —; 1d | done (#346) |
| 04 | [Khung sách `look-ex`, mở chặng theo bài LOOK](phase-04-look-ex-book-shell-and-unlock.md) — Muse PR (muse-sun); cần: 3; 2.5d | done (#344, #345) |
| 05 | [Gói sách Extra + soát nội dung độc lập](phase-05-look-ex-local-pack-and-review.md) — reviewer, máy local (Q147 = a); cần: 2, 4; 3d | done (1 101 bài trong gói, soát độc lập xong) |
| 06 | [Thêm 30% bài tự viết theo từng phần + clip](phase-06-own-items-plus-30-percent-and-clips.md) — Muse PR (3 Muse chia khối bài); cần: 4, 5; 4d | done (3 khối đã gộp, vòng sửa cuối #356 ngày 19/12; 390/395 bài được tính, xem [bảng theo phần](reports/reviewer-04-plus-30-percent-by-section.md)) |
| 07 | [Đo lại, tài liệu](phase-07-measure-and-docs.md) — Muse PR (muse-sun) + reviewer đếm gói (Q147 = a); cần: 5, 6; 1d | done (PR #359 gộp 19/12 19:52: máy đo có `look-ex` 57 chặng, docs; bảng +30%: [reviewer-04](reports/reviewer-04-plus-30-percent-by-section.md), PR #360) |
| 08 | [Bản thử preview, rồi bản chính khi anh viết "deploy đi"](phase-08-preview-then-prod-deploy.md) — reviewer, máy local (Q147 = a), chỉ khi anh viết "deploy đi"; cần: 7; 0.5d | done (preview 19/12 19:5x; anh "deploy đi" Q166 → bản chính 19:58, 4 gói, gói LOOK Extra 1 100 bài; kiểm 401 cả 4 sách, chặng 58 → 400) |

## Phương án đề xuất (chi tiết ở phase 2–6)
- **Chỗ chơi:** ★ (A) sách mới `look-ex` 57 chặng (Q146 = a), mỗi chặng một phần sách, đi đúng thứ tự sách. (B) nhét vào chặng LOOK/LOOK-WB
  cùng bài: ít code hơn nhưng mất thứ tự sách, mỗi lượt chơi không dài thêm. Phase 3–4 chỉ chạy khi
  chọn (A); chọn (B) thì thay bằng bước "gán phần sách vào chặng LOOK/LOOK-WB" 0.5d trong phase 5.
- **Cách đếm +30%:** ★ (1) mỗi phần sách: số bài tự viết thêm = ceil(0,3 × số bài gói làm từ phần đó).
  (2) +30% số câu hỏi khác nhau mỗi chặng, đo bằng máy đo lặp có thêm chế độ tính cả gói.
- **Ai làm:** phase 1–2 reviewer đã làm xong; phase 3–8 do 3 Muse làm, reviewer chỉ soát (anh chốt 17/12 18:12).
  Riêng phần cần file sách (dựng gói ở phase 5, đếm gói ở phase 7, deploy kèm gói ở phase 8) do reviewer làm trên
  máy (Q147 = a), vì Muse không bao giờ nhận chữ sách.

## Phụ thuộc chính
- 1 → 2 → 5 → 6 → 7 → 8. Phase 3 → 4 chạy song song với 1–2.
- Phase 5 cần mã sách `look-ex` trong công cụ gói (phase 4). Phase 6 cần số bài gói theo từng phần (phase 5).
- Nếu anh quét thêm trang sau 167 thì chạy lại phase 1 → 2 → 5 → 6 cho phần đó.

## Đã chốt (anh, 17/12)
- Đủ 8 file là đủ sách; file thứ 8 lấp trang 40–59 (chat).
- Q144 = a (chat): (A) sách riêng `look-ex`; đếm +30% kiểu (1) theo từng phần sách; reviewer làm riêng
  phần việc dùng sách trên máy (phase 1, 2, 5, 8), phần mã giao Muse (phase 5, 8: xem dòng 18:12 bên dưới).
- Mặc định đi kèm Q144: giữ bìa trong PDF gộp (chỉ trên máy, không cắt hình phần nhãn tên); `look-ex` chỉ
  mở cho hồ sơ lớp 3 như LOOK và vở bài tập; dạng "chọn từ khác loại" chưa làm mới (đổi sang dạng gần nhất
  hoặc bỏ, ghi số bài bỏ ở phase 2); chặng `look-ex` mở khi chặng LOOK cuối của bài đó có ≥ 2 sao.
- Người làm: muse-min làm phase 3; muse-sun làm phase 4 (chuyển từ muse-min để chạy song song); phase 6 chia
  cho 3 Muse khi tới.
- Q146 = a (chat 17/12): 57 chặng, mỗi chặng đúng một phần sách (bảng chặng ở phase 4); 3 trang School Trip
  và Bonus Reading Extra không thành chặng.
- Chat 17/12 18:12: phase 3–8 do 3 Muse làm, reviewer chỉ soát; reviewer chỉ làm cùng khi anh bảo. Phần cần file
  sách ở phase 5, 7, 8 chờ Q147: (a) reviewer làm trên máy, (b) Muse làm và được đọc file sách, (c) bỏ gói sách.
- Q147 = a (chat 17/12 18:37): reviewer làm phần cần file sách ở phase 5, 7, 8; mọi phần mã vẫn do Muse làm.
- Chat 17/12 18:40: reviewer là người duy nhất xem sách; việc gì cần làm thêm thì giao Muse (chỉ đưa số, từ đơn,
  tên mẫu câu, skill/kind; không đưa câu hay hình của sách).
- Q149 = a (chat 17/12): cổng `look-ex` hiện ngay từ đầu cho bé lớp 3, như cổng vở bài tập (phase 4).
- Q156 = a (18/12): bỏ khỏi gói 129 bài trùng câu tự viết đã có; mục tiêu +30% giữ như đã giao (phase 5).
