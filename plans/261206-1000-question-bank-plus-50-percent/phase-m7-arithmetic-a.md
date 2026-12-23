# Phase M7 — Cộng trừ, bảng nhân chia: 9 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T25, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M6 · Không bị chặn
- Chín dạng tính: nhẩm tròn, tính dãy, chữ số còn thiếu, tia số, đặt tính, nối, dãy phép tính, nhân chia với 0 và 1, so sánh bảng nhân chia.
- Nằm **sau vạch cắt** (dạng tính trần): chỉ làm nếu anh chọn làm hết 70 dạng (Q36).

### Dạng trong PR (9 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `add-sub-mental-round` | T1 B2 | Nhẩm số tròn | "Bạn … nhẩm như sau, đúng hay sai?" (bậc 1 có 90 câu) |
| `add-sub-1000-chain` | T1 B2 | Tính dãy cộng trừ | Chuyện lên xuống xe buýt / thêm bớt sách trên giá |
| `add-missing-digit` | T1 B2 và các bài cộng trừ | Điền chữ số còn thiếu | Hỏi theo lời: "chữ số bị che là số nào?" trên phép tính của một bạn |
| `add-sub-number-line` | T1 B2 | Nhảy trên tia số | Con ếch / bạn nhỏ bước trên vạch sân: đang ở đâu sau khi nhảy |
| `add-sub-column` | T1 B2 | Đặt tính rồi tính | Hỏi theo bước: "hàng chục viết mấy, nhớ mấy?" |
| `add-sub-match` | T1 B2 | Nối phép tính với kết quả | Nối theo chuyện: mỗi bạn cầm một phép tính, tìm nhà có số đúng |
| `mul-chain-operators` | T2 B56–B71 | Dãy nhân chia | Máy biến đổi số: vào máy × rồi ÷, ra số nào |
| `mul-div-zero-one` | T1 B8 | Nhân chia với 0 và 1 | Phát biểu đúng/sai về quy tắc; chuyện "0 đĩa, mỗi đĩa 5 quả" (bậc 1 có 54 câu) |
| `table-facts-compare` | T1 B4, B10, B12 | So sánh hai phép tính trong bảng | So hai túi / hai hàng đồ vật xếp theo nhóm |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- `arithmetic-strings.ts` đã 284 dòng (quá hạn mức) → **tách trước** thành các tệp theo nhóm, commit riêng; đã có tiền lệ `add-sub-format-strings.ts`, `table-extra-strings.ts`.
- `add-sub-format-generators.ts` 196 dòng, `table-facts-compare-generators.ts` 178, `add-sub-large-filter-generators.ts` 183.
- `table-facts-compare` nằm trong các bài bảng nhân chia (B4, B10, B12): thêm tình huống làm đổi tỉ lệ lặp của các bài này; T20–T21 đã là `≤` từ M0.
- `mul-div-zero-one` bậc 1 (54 câu) phải vượt 60 sau PR này.
- Dạng tính trần: tình huống mới là cách hỏi khác, không ép thành bài toán có lời (đã có dạng `-wp` riêng).

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 9 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- Tách `arithmetic-strings.ts`; chuỗi mới vào `arithmetic-strings-extra.ts`.
- Mỗi dạng thêm một dòng `FormOption`.

## Related code files
Sửa: `src/arithmetic/arithmetic-strings.ts`, `add-sub-format-generators.ts`, `add-sub-error-generators.ts`, `add-sub-column-generator.ts`, `table-zero-one-generators.ts`, `table-facts-compare-generators.ts`, `mul-div-large-word-problems.ts` (dạng `mul-chain-operators`), tệp sinh nhẩm / dãy / tia số / nối (tìm qua `arithmetic-ranges.ts`), `arithmetic-seed-equal.test.ts` (9 dòng), `variety-floor-lists.ts`.
Tạo: tệp tách từ `arithmetic-strings.ts`, `arithmetic-strings-extra.ts`, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Commit tách `arithmetic-strings.ts` trước; `arithmetic-strings.test.ts` và digest giữ nguyên.
2. Kiểm `src/learning/focus-skills.ts` (nhắc nhiều dạng ở đây) không dựa vào khoá chuỗi cũ.
3. Xác nhận `mul-div-zero-one` bậc 1 và `add-sub-mental-round` bậc 1 đạt ≥ 60.
4. Chạy khối bảng nhân chia của `repeat-report.test.ts`; nếu B4/B5 **tăng** thì dừng, tìm nguyên nhân.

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
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 9 digest trong `arithmetic-seed-equal.test.ts`; tách tệp chuỗi. **Will verify** thêm: test riêng của `src/arithmetic/`; `repeat-report.test.ts`. **Deliberately skipped** thêm: sáu dạng nhẩm tròn chục/trăm/nghìn và `div-reduce-times` (danh sách miễn).

## Risk Assessment
- Tách tệp chuỗi 284 dòng dễ sót khoá → TypeScript bắt (kiểu `Record<keyof typeof vi, string>`); chạy typecheck ngay sau khi tách.
- Cách hỏi mới của `add-sub-column` cần giao diện đặt tính → chỉ dùng cách hỏi chạy được trên giao diện hiện có.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M8.
