# Phase M8 — Nhân chia số lớn: 11 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T25, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M7 · Không bị chặn
- Mười dạng đặt tính nhân chia: nhân số có 3, 4, 5 chữ số với số có một chữ số; chia hết và chia có dư từ 2 đến 5 chữ số. Thêm `div-reduce-times` (giảm đi một số lần), có trong danh sách `VARIETY_TODO.M8`.
- Nằm **sau vạch cắt** (dạng tính trần): chỉ làm nếu anh chọn làm hết 70 dạng (Q36).

### Dạng trong PR (11 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `mul-3d-1d` | T1 B36 | Đặt tính nhân | "Tìm chỗ sai trong bài làm của bạn …" / điền chữ số còn thiếu |
| `mul-4d-1d` | T2 B56 | Đặt tính nhân | Như trên |
| `mul-5d-1d` | T2 B70 | Đặt tính nhân | Như trên |
| `div-3d-1d` | T1 B37 | Đặt tính chia | "Thương có mấy chữ số?" / kiểm tra lại bằng phép nhân |
| `div-4d-1d` | T2 B57 | Đặt tính chia | Như trên |
| `div-5d-1d` | T2 B71 | Đặt tính chia | Như trên |
| `div-2d-1d-remainder` | T1 B26 | Chia có dư | "Số dư có thể là số nào?" / thử lại: thương × số chia + dư |
| `div-3d-1d-remainder` | T1 B37 | Chia có dư | Như trên |
| `div-4d-1d-remainder` | T2 B57 | Chia có dư | Như trên |
| `div-5d-1d-remainder` | T2 B71 | Chia có dư | Như trên |
| `div-reduce-times` | T1 B37 | "Giảm … đi n lần thì được bao nhiêu …?" | Chọn phép tính (: hay − × +) rồi tính |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Mười dạng là ba họ giống nhau (nhân, chia hết, chia có dư) ở các cỡ số khác nhau → viết **ba** cách hỏi mới, mỗi cách dùng cho cả họ (DRY). Công chủ yếu là test và bảng mẫu.
- Các dạng này đã rất rộng về số câu; việc cần là tình huống thứ hai.
- Đã có `mul-div-find-error` là một dạng riêng: cách hỏi mới của nhóm này không được trùng hẳn với dạng đó → ưu tiên "thử lại bằng phép tính ngược" và "ước lượng số chữ số của thương".
- `mul-generators.ts` 193 dòng, `mul-div-large-generators.ts` 191 → cách hỏi mới đặt ở tệp riêng.
- Khoảng số theo bài (đến 100 000); không cần kiểm "đồ vật hợp lý" vì không có đồ vật, nhưng tiếng Việt của câu hỏi vẫn phải tự nhiên.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 11 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- `src/arithmetic/mul-div-check-forms.ts` (mới): ba hàm cách hỏi dùng chung, nhận phép tính đã sinh từ bộ sinh hiện có.
- Mỗi dạng thêm một dòng `FormOption` trỏ tới hàm chung.

## Related code files
Sửa: `src/arithmetic/mul-generators.ts`, `div-calc-generators.ts`, `mul-div-large-generators.ts`, `arithmetic-strings-extra.ts`, `arithmetic-seed-equal.test.ts` (11 dòng), `variety-floor-lists.ts`.
Tạo: `src/arithmetic/mul-div-check-forms.ts`, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Viết ba cách hỏi chung trước, test trên một dạng của mỗi họ, rồi mới bật cho cả họ.
2. Test: cách hỏi "thử lại" luôn có đúng một đáp án; lựa chọn sai là lỗi thường gặp (quên nhớ, dư ≥ số chia).
3. Sau PR này `VARIETY_TODO` phải rỗng.

## Todo list
- [ ] Xác nhận tệp bằng grep; tách tệp nếu cần
- [ ] Test đỏ (rút khỏi `VARIETY_TODO` + test từng tình huống + test khoảng hợp lý)
- [ ] Viết tình huống mới (vi + en)
- [ ] Ghim lại digest của đúng các dạng trong PR
- [ ] `npm test`, lint, parity
- [ ] Bảng mẫu trong PR body
- [ ] Subagent soát độc lập; anh xem bảng mẫu

## Success Criteria
- Bài kiểm M0 xanh với 11 dạng đã rút khỏi danh sách nợ; digest chỉ đổi ở đúng 11 dạng này.
- PR body có bảng mẫu tiếng Việt và lệnh sinh lại bảng; bảng đầy đủ 11 dạng × 3 bậc ở `reports/m8-arithmetic-b-samples.md`.
- Người soát độc lập không còn ý kiến chặn về số liệu hoặc câu chữ.
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 11 digest; `mul-div-check-forms.ts`. **Will verify** thêm: test riêng của `src/arithmetic/mul-*`, `div-*`; `VARIETY_TODO` rỗng. **Deliberately skipped** thêm: `mul-div-find-error`, `mul-div-large-wp` (đã đủ tình huống).

## Risk Assessment
- Cách hỏi mới trùng ý với `mul-div-find-error` → người soát so bảng mẫu của hai dạng.
- Digest của cả 11 dạng đổi một lúc: nếu một dạng ngoài danh sách đổi theo thì hàm chung đã làm lệch rng ở chỗ khác → dừng, tìm.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M9.
