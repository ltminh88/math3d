# Phase M2 — Bài toán có lời nhân chia, tiền, bảng số liệu: 8 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T25, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M1 · Không bị chặn
- Tám dạng có sẵn câu chuyện nhưng chỉ một khung: nhân chia có lời, trả tiền thừa, chọn tờ tiền, đếm vạch, điền bảng, túi bi.
- Nằm trước vạch cắt (dạng có câu chuyện hoặc bối cảnh).

### Dạng trong PR (8 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `mul-2d-1d-wp` | T1 B23 | Một khung nhân | Thêm 2–3 bối cảnh (xếp hàng ghế, thùng sữa, trang sách mỗi ngày) |
| `div-2d-1d-wp` | T1 B26 | Một khung chia | Chia đều vào đĩa / xếp vào hộp / chia nhóm |
| `money-change-back` | T2 B68 | Mua một món, trả lại tiền | Bối cảnh khác: căng-tin, hiệu sách, gửi xe; hỏi "cô bán hàng trả lại bao nhiêu" |
| `money-pick-notes` | T2 B68 | Chọn tờ tiền đủ trả | Hỏi ngược: "cách trả nào đúng?" trong một lần mua cụ thể |
| `money-wp` | T2 B68 | Một khung mua hàng | Tiết kiệm bỏ ống, góp tiền mua quà, so giá hai món |
| `tally-count` | T2 B73 | Đếm vạch một chủ đề | Chủ đề khác: phương tiện qua cổng trường, sách mượn thư viện, thời tiết trong tuần |
| `table-fill-missing` | T2 B73 | Điền ô trống một bảng | Bảng khác chủ đề (điểm thi đua, số cây trồng), hỏi ô khác vị trí |
| `chance-bag` | T2 B74 | Túi bi | Hộp bút màu, rổ bóng, lọ kẹo — cùng câu hỏi chắc chắn / có thể / không thể |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Giá tiền phải thật: món trong căng-tin, vở, bút theo giá Việt Nam hiện nay; tiền chỉ dùng tờ giấy, không có xu (`docs/code-standards.md:26`).
- `money-generators.ts` 201 dòng, `table-generators.ts` 239, `chance-generators.ts` 238 → đều phải tách trước khi thêm.
- B68 (tiền) hiện gặp lại 5%: kho lớn lên sẽ kéo số này xuống; T22 đã đổi sang `≤` ở M0 nên không phải sửa test.
- `mul-2d-1d-wp`, `div-2d-1d-wp` thuộc nhóm cộng trừ nhân chia → digest nằm ở `arithmetic-seed-equal.test.ts` (T25), sáu dạng còn lại ở `catalog-seed-pins.ts` (T24).
- `money-word-generators.ts:19` dùng `pickName`, `pickNoun`: không sửa hai danh sách chung; danh từ mới đặt trong dòng bối cảnh.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 8 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- Mỗi nhóm một tệp chuỗi extra (`money-strings-extra.ts`, `data-strings-extra.ts`); bối cảnh mới là một bảng dòng `{key, nouns, giá/khoảng}` ngay cạnh bộ sinh.
- Bảng giá hợp lý (món → khoảng giá) đặt ở một tệp dữ liệu riêng để test khoảng đọc chung.

## Related code files
Sửa: `src/arithmetic/mul-div-word-problems.ts`, `src/money/money-word-generators.ts`, `money-generators.ts`, `src/data/table-generators.ts`, `chance-generators.ts`, tệp sinh `tally-count`, các tệp chuỗi của ba nhóm, `catalog-seed-pins.ts` (6 dòng), `arithmetic-seed-equal.test.ts` (2 dòng), `variety-floor-lists.ts`.
Tạo: tệp chuỗi extra của `money` và `data`, tệp bảng giá hợp lý, các tệp tách từ ba tệp quá 200 dòng, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Ba commit tách tệp trước (`money-generators.ts`, `table-generators.ts`, `chance-generators.ts`), digest giữ nguyên.
2. Test khoảng hợp lý cho tiền: mọi giá sinh ra nằm trong bảng giá; tiền trả lại không âm và trả được bằng tờ có thật.
3. Kiểm `src/practice/wrong-answer-data.ts` và `wrong-answer-explanation.ts` (có nhánh theo `tally-count`, `table-fill-missing`, `chance-bag`) vẫn giải thích đúng cho tình huống mới.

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
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 8 digest (6 + 2). **Will verify** thêm: test riêng của `src/money/`, `src/data/`, `src/arithmetic/mul-div-word-problems*`; test của `wrong-answer-*`. **Deliberately skipped** thêm: ba dạng tiền trong danh sách miễn.

## Risk Assessment
- Giá cả lỗi thời hoặc phi thực tế → bảng giá do người soát và anh duyệt trong bảng mẫu.
- PR lớn nhất của luồng (3 lần tách tệp + 8 dạng). Nếu quá 1,5 ngày: tách thành M2a (nhân chia có lời + tiền) và M2b (bảng số liệu), mỗi cái một PR.

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M3.
