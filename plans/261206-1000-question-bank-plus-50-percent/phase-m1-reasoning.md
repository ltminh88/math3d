# Phase M1 — Suy luận: 9 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M0 · Không bị chặn
- Chín dạng trong `src/reasoning/` đang chỉ có một kiểu bài: dãy số, biểu thức, đúng/sai, chia có dư.
- Nằm trước vạch cắt (dạng có câu chuyện hoặc bối cảnh).

### Dạng trong PR (9 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `div-rem-floor` | T1 B25 | Một khung chia có dư | Bối cảnh khác: xếp vào hộp / chia nhóm / cắt dây, hỏi "được nhiều nhất mấy…" |
| `pattern-add` | T1 B8 | Dãy số trần | Dãy trong chuyện: mỗi ngày thêm đều (tiết kiệm, xếp ghế theo hàng) |
| `pattern-sub` | T1 B8 | Dãy số trần | Dãy giảm trong chuyện: mỗi ngày dùng bớt đều |
| `pattern-skip-count` | T1 B4–B12 | Đếm cách trần | Đếm theo nhóm đồ vật (mỗi túi 5 quả…), hỏi số tiếp theo |
| `expr-order` | T1 B38 | Tính biểu thức | "Bạn … tính như sau, đúng hay sai?" hoặc chọn bước làm trước |
| `expr-brackets` | T1 B38 | Tính biểu thức có ngoặc | Chọn biểu thức đúng với một câu chuyện ngắn |
| `choose-all-correct` | T1 B25, B38, B39 | Chọn mọi câu đúng | Các câu phát biểu đặt trong lời của hai bạn nhỏ |
| `tf-explain` | T1 B25, B38, B39 | Đúng/sai | Đúng/sai về một kết luận trong tình huống đời thường |
| `expr-choose-sign` | T1 B42, T2 B78 | Điền dấu | Điền dấu để khớp một câu chuyện (thêm vào / bớt đi / gấp lên) |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- `word-problem-contexts.ts` đã 212 dòng, `reasoning-strings.ts` 191, `expr-compare-convenient-generators.ts` 195, `unknown-and-pattern-generators.ts` 184 → tách hoặc dùng tệp `reasoning-strings-extra.ts` trước khi thêm.
- `expr-order`, `expr-brackets` đã từng được ghim lại digest ở đợt trước (ghi chú đầu `catalog-seed-pins.ts`) → cập nhật ghi chú đó.
- `pattern-skip-count` bậc 3 có 149 câu: tình huống mới làm kho lớn thêm, không cần nới số.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 9 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- Khoá chuỗi mới ở `src/reasoning/reasoning-strings-extra.ts`, trải vào `vi`/`en`.
- Dãy số và biểu thức: thêm dòng `FormOption` cho `pickForm`; chia có dư: thêm dòng bối cảnh `WpContext` có danh từ riêng.

## Related code files
Sửa: `src/reasoning/unknown-and-pattern-generators.ts`, `logic-statement-generators.ts`, `expr-choose-sign-generators.ts`, tệp sinh `expr-order`/`expr-brackets` và `div-rem-floor` (tìm qua `reasoning-item-for-skill.ts`), `reasoning-strings.ts`, `src/practice/catalog-seed-pins.ts` (9 dòng), `tools/practice/variety-floor-lists.ts`.
Tạo: `src/reasoning/reasoning-strings-extra.ts`, test cho từng tình huống mới.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Tách `word-problem-contexts.ts` (212 dòng) nếu `div-rem-floor` cần thêm dòng bối cảnh ở đó.
2. Dãy số trong chuyện: số hạng nào cũng phải hợp lý (không âm, không quá số đồ vật một bạn nhỏ có).
3. `choose-all-correct`, `tf-explain`: giữ nguyên bộ kiểm "đúng một tập đáp án".

## Todo list
- [ ] Xác nhận tệp bằng grep; tách tệp nếu cần
- [ ] Test đỏ (rút khỏi `VARIETY_TODO` + test từng tình huống + test khoảng hợp lý)
- [ ] Viết tình huống mới (vi + en)
- [ ] Ghim lại digest của đúng các dạng trong PR
- [ ] `npm test`, lint, parity
- [ ] Bảng mẫu trong PR body
- [ ] Subagent soát độc lập; anh xem bảng mẫu

## Success Criteria
- Bài kiểm M0 xanh với 9 dạng đã rút khỏi danh sách nợ; digest chỉ đổi ở đúng 9 dạng này.
- PR body có bảng mẫu 90 câu tiếng Việt (9 dạng × 10) và lệnh sinh lại bảng.
- Người soát độc lập không còn ý kiến chặn về số liệu hoặc câu chữ.
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 9 digest trong `catalog-seed-pins.ts`. **Will verify** thêm: test riêng của `src/reasoning/`. **Deliberately skipped** thêm: các dạng suy luận đã có từ 2 tình huống trở lên.

## Risk Assessment
- Dãy số kể chuyện dài dòng, bé lớp 3 đọc mệt → mỗi câu chuyện tối đa 2 câu ngắn.
- Tệp `reasoning-strings.ts` vượt 200 dòng → dùng tệp extra ngay từ đầu.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M2.
