# Phase M5 — Thời gian và phân số: 6 dạng — vạch cắt (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1 ngày · Phụ thuộc: M4 · Không bị chặn
- Bốn dạng thời gian và hai dạng phân số. Xong phase này là hết 41 dạng có bối cảnh.
- **Vạch cắt nằm sau phase này**: anh có thể dừng luồng toán ở đây và chạy M9 để đo lại (Q36).

### Dạng trong PR (6 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `clock-read-minute` | T2 B66 | Đọc giờ trên đồng hồ | Gắn với việc trong ngày: "Lan bắt đầu ăn sáng lúc mấy giờ?" (giờ phải khớp việc) |
| `times-order-digital` | T2 B66 | Sắp xếp các giờ | Sắp xếp các việc trong một buổi theo giờ |
| `calendar-weekday` | T1 B7, T2 B66 | Ngày này là thứ mấy | Sinh nhật, ngày đi dã ngoại: "hôm đó là thứ mấy?" |
| `calendar-days-between` | T2 B66 | Đếm số ngày giữa hai ngày | Kỳ nghỉ, đợt trồng cây: "kéo dài bao nhiêu ngày?" |
| `fraction-pick-picture` | T1 B14 | Chọn hình tô đúng phân số | Bánh, thanh sô-cô-la chia phần: "hình nào cho thấy đã ăn 1/4?" |
| `fraction-of-set-number` | T1 B14 | Tìm 1/n của một số | Chia đều đồ vật cho n bạn: "mỗi bạn được mấy?" |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Giờ phải khớp việc: ăn sáng 6–7 giờ, tan học buổi chiều, đi ngủ buổi tối. Đợt trước từng bị nhắc ở `plans/261130-1530-math3-full-exercise-types/reports/review-p06-time.md:33,51` (khung giờ hoạt động và câu "kém" không tự nhiên) → dùng làm bảng kiểm.
- `clock-read-generators.ts` 197 dòng, `fraction-generators.ts` 190, `time-distractors.ts` 173 → tách hoặc đặt tình huống mới ở tệp riêng.
- `clock-elapsed-minutes` đã có 15 khung việc trong ngày: xem có dùng lại được bảng hoạt động đó không trước khi viết bảng mới (DRY).
- Phân số: chỉ 1/2 đến 1/9, số đồ vật chia hết.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 6 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- Dùng lại bảng hoạt động – khung giờ của `clock-elapsed-generators.ts` nếu có; nếu không, một bảng mới `DAY_ACTIVITIES` trong `src/time/`.
- `time-strings-extra.ts`, `fraction-strings-extra.ts`; mỗi dạng thêm một dòng `FormOption`.

## Related code files
Sửa: `src/time/clock-read-generators.ts`, `clock-elapsed-generators.ts` (dạng `times-order-digital`), `calendar-generators.ts`, `src/fractions/fraction-generators.ts`, `fraction-set-generators.ts`, tệp chuỗi hai nhóm, `catalog-seed-pins.ts` (6 dòng), `variety-floor-lists.ts`.
Tạo: hai tệp chuỗi extra, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Commit tách `clock-read-generators.ts` trước.
2. Test khoảng: mỗi hoạt động chỉ ra giờ trong khung của nó; số ngày giữa hai mốc ≤ độ dài hợp lý của sự kiện.
3. Kiểm cách đọc giờ tiếng Việt trong tình huống mới ("giờ kém", "rưỡi") theo bảng kiểm của review-p06.

## Todo list
- [ ] Xác nhận tệp bằng grep; tách tệp nếu cần
- [ ] Test đỏ (rút khỏi `VARIETY_TODO` + test từng tình huống + test khoảng hợp lý)
- [ ] Viết tình huống mới (vi + en)
- [ ] Ghim lại digest của đúng các dạng trong PR
- [ ] `npm test`, lint, parity
- [ ] Bảng mẫu trong PR body
- [ ] Subagent soát độc lập; anh xem bảng mẫu

## Success Criteria
- Bài kiểm M0 xanh với 6 dạng đã rút khỏi danh sách nợ; digest chỉ đổi ở đúng 6 dạng này.
- PR body có bảng mẫu 60 câu tiếng Việt (6 dạng × 10) và lệnh sinh lại bảng.
- Người soát độc lập không còn ý kiến chặn về số liệu hoặc câu chữ.
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 6 digest. **Will verify** thêm: test riêng của `src/time/`, `src/fractions/`. **Deliberately skipped** thêm: `time-unit-convert` (đã có 4 tình huống; bậc 1 chờ Q34) và các dạng đồng hồ, phân số trong danh sách miễn.

## Risk Assessment
- Tình huống đồng hồ làm đổi hình mặt đồng hồ → không: chỉ đổi lời, hình giữ nguyên.
- `calendar-weekday` phụ thuộc lịch thật: tình huống mới không được nêu năm cụ thể sai thứ.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M9 nếu dừng ở vạch cắt; M6 nếu làm tiếp.
