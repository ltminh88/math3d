# Phase 1: Gộp 8 file quét thành một PDF, kiểm thứ tự trang

## Context links
- [plan.md](plan.md) · Nghiên cứu: [researcher-01](research/researcher-01-cec-scans-page-map-report.md)
- Bảng trang chi tiết (chỉ trên máy, git bỏ qua): `.english-pack/work/scans-1217/page-map.md`, `page-map.json`

## Overview
- Ngày: 2026-12-17
- Mô tả: gộp 8 file quét (182 trang, ~1,3 GB) thành `English /LOOK-1-Extra-Exercises.pdf`, giữ nguyên
  file gốc, không nén lại ảnh. Bỏ các trang chụp đôi, sửa chỗ trang 120/121, xem tận mắt các trang nghi vấn,
  kiểm số trang in tăng dần và không trùng, làm ảnh tổng quan cho anh xem.
- Priority: P2 (mọi phase sau dựa vào thứ tự này)
- Implementation status: done (17/12) · Review status: tự kiểm (khớp ảnh từng trang + soát số trang ở các chỗ nối)
- Owner: reviewer, làm trên máy local (anh cho phép, Q144 = a). Không có PR.
- Effort: 0.5d

## Key Insights
- Thứ tự sách (anh xác nhận 17/12 trong chat, đủ 8 file là đủ sách): `CEC.pdf`, `CEC-1.pdf`, file thứ 8
  `Part 4 Write each word  phrase 5 times and practice spelling it out loud.pdf` (đang nằm ở `~/Downloads`,
  24 trang, quét 9:44 ngày 5/12 giữa CEC-1 và CEC EDU), `CEC EDU.pdf`, `CEC EDU-1.pdf`, `CEC EDU-2.pdf`,
  `3. There are two.pdf`, `Các tài liệu được quét.pdf`.
- File thứ 8 lấp đúng chỗ hở: trang đầu là trang in 40, cuối khoảng 58–59; 24 tờ cho 20 trang in nên có
  khoảng 4 trang chụp đôi (thấy trang 46 hai lần). Bản đồ trang chính xác làm ở bước 2.
- Công thức số trang (đã OCR chân trang từng tờ): CEC n−9 (n ≥ 10); CEC-1 n+15; CEC EDU n+59 (n ≤ 16),
  n+58 (n ≥ 18); EDU-1 n+82; EDU-2 n+106 (n ≤ 13), n+105 (n ≥ 15); There n+129; file cuối n+153.
- **CEC.pdf idx 9 phải giữ**: bên trái là trang mục lục thứ 3 (trang cuối, không có bản nào khác: Unit 12
  từ L3&4 tới Bonus Reading Extra), bên phải là nửa trang 1 bị cắt. Trang 1 đầy đủ ở idx 10. Mục lục 1–2 ở idx 7–8.
- `CEC EDU-2` idx 14 và idx 16 cùng là trang 121; idx 14 lại nằm trước trang 120 (idx 15) → giữ bản rõ hơn,
  đặt sau 120, bỏ bản kia.
- `CEC EDU` idx 17 không đọc được số trang, đầu trang ghi Unit 7 Lesson 3&4, nằm giữa 75 và 76: có thể là
  chụp lại trang 76/77. Phải xem tận mắt.
- CEC-1 hết ở trang 39, CEC EDU bắt đầu ở trang 60; file thứ 8 nằm giữa. Phần cuối Bonus Reading Extra
  bắt đầu ở 165; bản quét dừng ở 167, mặt sau 167 in hằn một bài nghe "Part 4" (nghe rồi tô màu, có mã QR)
  → sách có thể còn trang 168. Đó là bài nghe, không làm được từ sách (không có lời), nên thiếu cũng không
  ảnh hưởng bài; chỉ ghi lại, anh muốn PDF đủ hẳn thì quét thêm.
- Không trang nào cần xoay. Kích thước trang mỗi file khác nhau; **không chuẩn hoá** để giữ lossless.

## Requirements
- PDF gộp: đúng thứ tự in; trước trang 1 là phần đầu sách (bìa, trang tên, 4 trang hướng dẫn tiếng Việt,
  3 trang mục lục gồm idx 9); khoảng 176 trang (156–157 trang của 7 file + 20 trang của file thứ 8).
- File gốc không đổi (so `shasum` trước/sau). File thứ 8 được **sao chép** (không chuyển) vào `English /`.
- Không trang nào trùng số in; số in tăng dần, liền 1–167.
- Mọi sản phẩm nằm trong `English /` hoặc `.english-pack/work/scans-1217/` (git bỏ qua, đã kiểm:
  `.gitignore` dòng 28 và 31). Chạy lại `git check-ignore` trước khi ghi.

## Architecture
```
7 file gốc ──qpdf --empty --pages (chọn trang)──▶ /tmp ghi tạm ──kiểm──▶ English /LOOK-1-Extra-Exercises.pdf
      │                                                    │
      └─ pdftoppm 90 dpi dải chân trang → tesseract ──▶ merged-page-map.md (số in theo từng trang gộp)
                                                           └─ pdftoppm 20 dpi + montage ──▶ contact-sheet-*.png
```

## Related code files
- Không đụng code. Tạo (chỉ trên máy): `English /LOOK-1-Extra-Exercises.pdf`,
  `.english-pack/work/scans-1217/merged-page-map.md`, `contact-sheet-01..04.png`, `merge-command.txt`,
  `rescan-request.md`.

## Implementation Steps
1. `git check-ignore -q "English /x" && git check-ignore -q .english-pack/x`; ghi `shasum -a 256` của 8 file gốc;
   sao chép file thứ 8 từ `~/Downloads` vào `English /` (giữ nguyên tên), so băm bản sao với bản gốc.
2. Xem tận mắt (ảnh 100 dpi, mở bằng Read): EDU-2 idx 14 với idx 16 (chọn bản rõ hơn: ít ngón tay, ít cong,
   chữ đọc được); EDU idx 17 so với idx 18–19 (trang 76–77); CEC idx 9 xác nhận là mục lục 3;
   file thứ 8: số in từng tờ, chọn bản rõ hơn ở mỗi trang chụp đôi.
3. Gộp, không nén lại (ví dụ khi bỏ EDU idx 17 và giữ EDU-2 idx 16):
   `qpdf --empty --pages "CEC.pdf" 1-24 "CEC-1.pdf" 1-24 "Part 4 Write each word  phrase 5 times and practice spelling it out loud.pdf" <dải đã chọn> "CEC EDU.pdf" 1-16,18-24 "CEC EDU-1.pdf" 1-24 "CEC EDU-2.pdf" 1-13,15-24 "3. There are two.pdf" 1-24 "Các tài liệu được quét.pdf" 1-14 -- <tạm>.pdf`
   Lưu đúng lệnh đã chạy vào `merge-command.txt` để chạy lại khi có bản quét bổ sung.
4. `qpdf --check` và `pdfinfo` (số trang). OCR chân trang từng trang của file gộp → `merged-page-map.md`
   (trang gộp, số in, tên phần). Kiểm tự động: dãy số in tăng ngặt, không trùng, liền 1–167.
5. Ảnh tổng quan 5 tờ (mỗi tờ ~36 trang, có số trang gộp dưới mỗi ô) để anh lướt thứ tự.
6. Chuyển file tạm vào `English /LOOK-1-Extra-Exercises.pdf`.
7. Ghi vào `merged-page-map.md`: sách có thể còn trang 168 (bài nghe). Nếu anh quét thêm thì chèn vào lệnh
   ở bước 3, chạy lại bước 4–6.

## Todo list
- [x] Kiểm git bỏ qua + băm file gốc
- [x] Xem tận mắt EDU-2 idx 14/16, EDU idx 17, CEC idx 9
- [x] Gộp bằng qpdf, lưu lệnh
- [x] Bảng trang gộp + kiểm tăng dần, không trùng
- [x] Ảnh tổng quan cho anh → thay bằng: anh mở PDF gộp trong Preview, xem thanh hình nhỏ
- [x] Sao chép file thứ 8 vào `English /`, chọn dải trang, bỏ trang chụp đôi

## Success Criteria
- `qpdf --check` sạch; số trang khớp với số đã tính ở bước 2.
- `merged-page-map.md`: số in liền 1–167, không trùng, không lùi.
- Băm 8 file gốc không đổi. `git status` không có file mới nào ngoài thư mục plan.

## Test plan
- Changed: chỉ file trên máy, không code. Impacted: phase 2, 5. Rủi ro thấp, đảo ngược được (xoá file gộp).
- Will verify: kiểm dãy số in bằng script nhỏ trên `merged-page-map.md`; xem tận mắt 3 chỗ nghi vấn.
- Deliberately skipped: test code (không có code đổi).

| AC | Kiểm tra | Mức | Vì sao đủ |
|---|---|---|---|
| Thứ tự đúng, không trùng | OCR chân trang + kiểm tăng ngặt | script local | bắt đúng lỗi 120/121 và trang lạ |
| Không mất trang | `pdfinfo` = tổng đã tính ở bước 2 | lệnh | so với tổng đã tính |
| Gốc nguyên vẹn | `shasum` trước/sau | lệnh | băm khác là biết |

- Lỗi có thể có: chọn nhầm dải trang của qpdf (trang 121 còn hai lần) → kiểm "không trùng" bắt được;
  bỏ nhầm idx 9 → kiểm phần đầu phải có 9 trang.

## Risk Assessment
- OCR đọc sai số ở trang ít chữ → trang nào OCR không ra số thì xem tận mắt, ghi tay vào bảng.
- File gộp ~1,3 GB nặng → chấp nhận (lossless); chỉ dùng trên máy.

## Security Considerations
- Bìa có nhãn tên bé, nhiều trang có chữ viết tay và ngón tay của bé: chỉ nằm trên máy; ảnh tổng quan
  không gửi đi đâu, không dán vào báo cáo, issue, Telegram.
- Không quét mã QR, không mở link âm thanh của nhà xuất bản.

## Next steps
- Phase 2 dùng `merged-page-map.md`.

## Kết quả (17/12)
- `English /LOOK-1-Extra-Exercises.pdf`: 176 trang (9 trang đầu sách + trang in 1–167), gộp bằng qpdf, không nén lại.
- Bỏ 6 tờ: file thứ 8 tờ 8, 9 (chụp đôi trang 46–47, giữ bản nét hơn), tờ 13 và 20 (chụp lại bị cong mờ của
  trang 51, 57); `CEC EDU` tờ 17 (bản mờ của trang 77); `CEC EDU-2` tờ 14 (trang 121 chụp đôi).
- Kiểm: 176/176 trang gộp khớp kích thước ảnh với tờ gốc đã chọn; số trang in đúng ở mọi chỗ nối; băm 8 file
  gốc không đổi; file thứ 8 đã sao chép vào `English /` (bản trong Downloads giữ nguyên). Lệnh gộp và bản đồ
  trang: `.english-pack/work/scans-1217/merge-command.txt`, `merged-page-map.md`.
