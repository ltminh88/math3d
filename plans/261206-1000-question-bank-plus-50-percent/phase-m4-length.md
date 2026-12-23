# Phase M4 — Đo độ dài: 8 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T27, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M3 · Không bị chặn
- Tám dạng đo độ dài (bài 30): đọc thước, bậc thang đơn vị, đổi đơn vị, so sánh, sắp xếp, chọn đơn vị, số đo hai đơn vị.
- Nằm trước vạch cắt (dạng có câu chuyện hoặc bối cảnh).

### Dạng trong PR (8 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `meas-ruler-read` | T1 B7, B30 | Đọc số đo trên thước | Đo một đồ vật thật (bút chì, cục tẩy) đặt lệch vạch 0; bậc 1 hiện chỉ 29 câu |
| `meas-len-ladder` | T1 B30 | Bậc thang đơn vị | "Đơn vị nào đứng ngay sau…" trong lời hai bạn tranh luận |
| `meas-len-convert` | T1 B30 | Đổi đơn vị trần | Đổi trong chuyện: sợi dây dài 3 m là bao nhiêu dm |
| `meas-len-convert-far` | T1 B30 | Đổi cách hai bậc | Chiều cao cái bàn / chiều dài bảng lớp |
| `meas-len-compare` | T1 B30 | So hai số đo | Hai bạn nhảy xa, hai sợi ruy băng: ai / cái nào dài hơn |
| `meas-len-order` | T1 B30 | Sắp xếp số đo | Xếp ba cái cây / ba bạn theo chiều cao |
| `meas-len-choose-unit` | T1 B30 | Chọn đơn vị hợp lý | Hỏi ngược: "số đo nào hợp lý cho…" (đã có 230 câu bậc 1) |
| `meas-len-mixed` | T1 B30 | Số đo hai đơn vị | Chiều cao của bạn nhỏ 1 m 25 cm đổi ra cm |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Luật riêng của nhóm này (`docs/code-standards.md:26`, quyết định D1): chỉ m/dm/cm/mm, số nguyên ≤ 1 000, không số thập phân.
- `length-and-unit-generators.ts` 234 dòng, `length-add-sub-generators.ts` 345, `length-bug-catalogue.ts` 184, `measurement-strings.ts` 189 → tách trước; M3 đã tạo `measurement-strings-extra.ts`, dùng tiếp.
- Đây là nhóm dễ sai "hợp lý ngoài đời" nhất: cái bút dài 15 cm chứ không phải 15 dm. Mỗi đồ vật một khoảng độ dài và một đơn vị tự nhiên.
- `meas-len-choose-unit` bậc 1 đang ghim đúng 230 trong khối báo cáo (T27) → đổi thành `≥ 230`.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 8 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- Một bảng `LENGTH_OBJECTS` (đồ vật → đơn vị tự nhiên → khoảng) dùng chung cho 8 dạng, đặt ở tệp riêng trong `src/measurement/`.
- Mỗi dạng thêm một dòng `FormOption` đọc bảng đó.

## Related code files
Sửa: `src/measurement/length-and-unit-generators.ts`, `length-forms.ts`, `length-ladder-generators.ts`, `length-compare-order-generators.ts`, `length-mixed-unit-generators.ts`, `measurement-strings-extra.ts`, `catalog-seed-pins.ts` (8 dòng), `tools/practice/repeat-report.test.ts:727`, `variety-floor-lists.ts`.
Tạo: `src/measurement/length-objects.ts`, tệp tách từ `length-and-unit-generators.ts`, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Commit tách `length-and-unit-generators.ts` trước, digest giữ nguyên.
2. Test khoảng: mọi số đo sinh ra cho một đồ vật nằm trong khoảng của nó, sau khi đổi về cùng một đơn vị.
3. Kiểm `src/ui/quick-check-finish.ts` và `src/learning/focus-skills.ts` (có nhắc các dạng này) không dựa vào khoá chuỗi cũ.
4. Xác nhận `meas-ruler-read` bậc 1 vượt 60 câu sau khi thêm; chưa đủ thì báo, không nới số.

## Todo list
- [ ] Xác nhận tệp bằng grep; tách tệp nếu cần
- [ ] Test đỏ (rút khỏi `VARIETY_TODO` + test từng tình huống + test khoảng hợp lý)
- [ ] Viết tình huống mới (vi + en)
- [ ] Ghim lại digest của đúng các dạng trong PR
- [ ] `npm test`, lint, parity
- [ ] Bảng mẫu trong PR body
- [ ] Subagent soát độc lập; anh xem bảng mẫu

## Success Criteria
- Bài kiểm M0 xanh với 8 dạng đã rút khỏi danh sách nợ; digest chỉ đổi ở đúng 8 dạng này.
- PR body có bảng mẫu 80 câu tiếng Việt (8 dạng × 10) và lệnh sinh lại bảng.
- Người soát độc lập không còn ý kiến chặn về số liệu hoặc câu chữ.
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 8 digest; `LENGTH_OBJECTS`. **Will verify** thêm: test riêng của `src/measurement/length-*`. **Deliberately skipped** thêm: `meas-len-add-sub` (đã có 2 tình huống).

## Risk Assessment
- Hình thước trong `meas-ruler-read` là hình vẽ: tình huống "đặt lệch vạch 0" có thể cần sửa hình → nếu phải sửa giao diện thì đổi hướng sang cách hỏi khác trên cùng hình.
- Bảng đồ vật quá ít khiến câu na ná nhau → ít nhất 8 đồ vật cho mỗi đơn vị.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M5.
