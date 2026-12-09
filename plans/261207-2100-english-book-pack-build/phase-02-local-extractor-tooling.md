# Phase 02 — Bộ công cụ trích cục bộ (không vào git)

## Context links
- `plan.md` · `reports/pilot-01-cec-look-one-stage.md`
- Nguồn: `English /CEC-Student-Book-1.pdf`, `English /NAT-GEO-LOOK-1.pdf`, `English /LOOK-1-Workbook.pdf`, `English /syllabus.md`, `English /syllabus-look1.md` (đều bị git bỏ qua; tên thư mục có dấu cách ở cuối)

## Overview
- Ưu tiên: P2 · Trạng thái: done (cục bộ, ngoài git) · Công: 0,5 ngày
- Mọi script và tệp trung gian nằm trong `.english-pack/work/`. Không tạo tệp nào trong `tools/` hay `src/` cho việc trích.

## Key Insights
- PDF là ảnh quét: dùng `pdftoppm -r 50` để xem trang, `-r 150` để cắt hình; `magick` cắt + thu về 200×200 nền trắng, JPEG ~72, bỏ metadata (`-strip`).
- Ánh xạ trang: CEC trang PDF = trang sách + 3; LOOK trang PDF = trang sách − 2; sách bài tập là ảnh chụp trang đôi (2 trang sách/1 trang PDF).
- Thí điểm cho thấy cắt theo tọa độ đo ở bản 50–60 dpi rồi nhân hệ số là đủ nhanh; luôn xem lại tờ ghép (contact sheet) để bắt mép chữ thừa.

## Requirements
1. `.english-pack/work/<book>/manifest.json`: mỗi chặng → trang PDF, danh sách hình (khóa, trang, hộp cắt), danh sách câu (dạng, kỹ năng, trường).
2. `render-and-crop.mjs`: đọc manifest, render trang, cắt hình, ghi `crops/<stage>/<slug>.jpg` và tờ ghép mỗi chặng.
3. `build-src.mjs <book>`: manifest + hình → `.english-pack/work/<book>-src.json` đúng dạng `{version:1, book, stages:{"<n>":{items, images}}}`; khóa hình `<book>-<stage>-<slug>`, câu tham chiếu `img:<khóa>`.
4. `check-own-rules.mjs`: kiểm thêm những luật mà `isEnglishPack` không kiểm nhưng game cần — vần đầu (`isAnswerWord`/`isDistractorWord` của `initial-sound-item.ts`), tối đa một hình người trên lưới, chữ cái đáp án nằm trong khối chữ của kỹ năng, câu nhiễu khác đúng một từ, không trùng dấu vân tay (`englishItemFingerprint`) trong cùng ô, mỗi ô có ≥ 2 câu nếu được.
5. `coverage.md` (trong `.english-pack/work/`, chỉ cục bộ): bảng đơn vị sách → chặng → số câu theo ô; bản chỉ có số được chép vào báo cáo của phase.
6. Trước khi ghi bất kỳ tệp nào ngoài `.english-pack/`: chạy `git check-ignore`; nếu không bị bỏ qua thì không ghi.

## Architecture
script cục bộ → `<book>-src.json` → `npm run pack:build -- --book <b> --src …` → `.english-pack/pack-<b>.json` → `npm run pack:check-overlap` → `emit-pack-function.mjs`.

## Related code files
Không sửa tệp được theo dõi nào. Script thí điểm `build-cec-src.mjs`, `build-look-src.mjs` trong `.english-pack/work/` là điểm khởi đầu.

## Implementation Steps
1. Gom script thí điểm thành 3 script chung theo manifest.
2. Viết `check-own-rules.mjs` bằng cách import hàm thuần sẵn có (chạy bằng `npx tsx`).
3. Thử lại trên chặng thí điểm: kết quả phải giống hệt gói thí điểm.

## Todo list
- [ ] manifest + render/crop + tờ ghép
- [ ] build-src
- [ ] check-own-rules
- [ ] coverage
- [ ] Chạy lại thí điểm khớp

## Success Criteria
- Một lệnh dựng lại gói của một cuốn từ manifest; `git status` không đổi sau khi chạy.

## Risk Assessment
- Lỡ ghi ra ngoài `.english-pack/`: chặn bằng bước `git check-ignore` trong script.

## Security Considerations
- Script không in câu của sách ra màn hình (chỉ số lượng và khóa).

## Next steps
- Phase 03, 04, 05.
