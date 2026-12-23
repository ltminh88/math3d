# Phase M3 — Hình học và chu vi, diện tích: 10 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M2 · Không bị chặn
- Năm dạng hình học và năm dạng đo lường có hình: nhận biết hình tròn, góc vuông, đếm hình, ba điểm thẳng hàng, chu vi, hàng rào, nhiệt độ, diện tích.
- Nằm trước vạch cắt (dạng có câu chuyện hoặc bối cảnh).

### Dạng trong PR (10 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `geo-circle-parts` | T1 B17 | Chỉ tên tâm, bán kính, đường kính | Hình tròn trong đồ vật thật (mặt đồng hồ, bánh xe), hỏi "đoạn nào là…" |
| `geo-right-angle` | T1 B18 | Góc nào vuông | Góc trên đồ vật (góc bảng, góc vở, kim đồng hồ lúc 3 giờ) |
| `geo-count-right-angles` | T1 B18 | Đếm góc vuông trong hình | "Bạn … nói hình này có N góc vuông, đúng hay sai?" |
| `geo-shape-count` | T1 B7, B19 | Đếm hình | Hỏi ngược: hình nào có nhiều hơn / cần thêm mấy hình để đủ |
| `geo-collinear` | T1 B7, B16 | Ba điểm thẳng hàng | Cọc trên một hàng rào / cây trên một đường thẳng |
| `meas-perimeter-polygon` | T2 B50 | Tính chu vi hình cho sẵn cạnh | Viền quanh tấm thiệp / mảnh vườn nhiều cạnh |
| `meas-perimeter-rect` | T2 B50 | Chu vi hình chữ nhật | Dán viền khung ảnh, đi một vòng sân |
| `meas-wp-fence` | T2 B50, B53 | Một khung hàng rào | Viền bồn hoa, dây đèn quanh bảng, đường chạy quanh sân |
| `meas-temperature-compare` | T1 B33 | So nhiệt độ hai nơi | So hai buổi trong ngày, hai ngày trong tuần ở cùng một nơi |
| `meas-area-equal` | T2 B51 | Hai hình có diện tích bằng nhau | Hai mảnh giấy / hai tấm thảm ghép ô vuông |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Hình vẽ (scene) nằm trong dấu vân tay của câu: tình huống mới dùng lại hình đang có, chỉ đổi câu chuyện và câu hỏi → không phải vẽ hình mới.
- `geometry-strings.ts` 175 dòng, `measurement-strings.ts` 189, `perimeter-generators.ts` 185, `temperature-generators.ts` 186, `shape-parts-generators.ts` 171 → chuỗi mới vào tệp extra; tệp sinh thêm ít dòng hoặc tách.
- Kích thước đồ vật phải thật: khung ảnh vài chục cm, sân vài chục m; nhiệt độ theo đúng khoảng của từng nơi như bộ sinh hiện tại (R254).
- B16 (trung điểm) và B52 (diện tích) nằm trong danh sách miễn, PR này không đụng.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 10 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- `geometry-strings-extra.ts`, `measurement-strings-extra.ts` trải vào `vi`/`en` (đã có tiền lệ `POINT_PATH_VI`).
- Mỗi dạng thêm một dòng `FormOption`; các dạng chu vi dùng chung một bảng bối cảnh (đồ vật → đơn vị → khoảng kích thước).

## Related code files
Sửa: `src/geometry/shape-generators.ts`, `shape-parts-generators.ts`, các tệp sinh góc vuông / thẳng hàng (qua `geometry-item-for-skill.ts`), `src/measurement/perimeter-generators.ts`, `temperature-generators.ts`, `area-count-generators.ts`, hai tệp chuỗi, `catalog-seed-pins.ts` (10 dòng), `variety-floor-lists.ts`.
Tạo: hai tệp chuỗi extra, bảng bối cảnh chu vi, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Kiểm màn 3D thung lũng (`src/levels/valley/valley-hints.ts` có nhắc `geo-count-right-angles`): gợi ý ở đó vẫn khớp với tình huống mới.
2. Test khoảng: mọi cạnh và chu vi sinh ra nằm trong khoảng kích thước của đồ vật trong bảng bối cảnh, đúng đơn vị.
3. Chạy e2e của màn thung lũng một lần nếu test gợi ý của màn đó có đổi.

## Todo list
- [ ] Xác nhận tệp bằng grep; tách tệp nếu cần
- [ ] Test đỏ (rút khỏi `VARIETY_TODO` + test từng tình huống + test khoảng hợp lý)
- [ ] Viết tình huống mới (vi + en)
- [ ] Ghim lại digest của đúng các dạng trong PR
- [ ] `npm test`, lint, parity
- [ ] Bảng mẫu trong PR body
- [ ] Subagent soát độc lập; anh xem bảng mẫu

## Success Criteria
- Bài kiểm M0 xanh với 10 dạng đã rút khỏi danh sách nợ; digest chỉ đổi ở đúng 10 dạng này.
- PR body có bảng mẫu 100 câu tiếng Việt (10 dạng × 10) và lệnh sinh lại bảng.
- Người soát độc lập không còn ý kiến chặn về số liệu hoặc câu chữ.
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 10 digest trong `catalog-seed-pins.ts`. **Will verify** thêm: test riêng của `src/geometry/`, `src/measurement/`; test gợi ý màn thung lũng. **Deliberately skipped** thêm: các dạng hình nhỏ trong danh sách miễn.

## Risk Assessment
- Câu chuyện không khớp với hình đang vẽ (hình là đa giác trừu tượng, lời nói "khung ảnh") → chỉ gắn đồ vật có đúng hình dạng đó.
- 10 dạng là nhiều: nếu quá công thì tách M3a (hình học 5) và M3b (đo lường 5).

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M4.
