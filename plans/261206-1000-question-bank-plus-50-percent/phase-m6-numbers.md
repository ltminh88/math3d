# Phase M6 — Số và làm tròn: 10 dạng (1 PR)

## Context links
- `plan.md` · `math-wording-pr-recipe.md` (các bước chung, luật nội dung, Scope Contract chung) · `tests-to-edit.md` (T24, T26, T28)
- `phase-m0-variety-floor-test.md` (danh sách nợ) · `research/researcher-02-math-thin-skills.md` mục 2, 4, 5

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1,5 ngày · Phụ thuộc: M5 · Không bị chặn
- Mười dạng về số: so sánh, dãy số, viết thành tổng, làm tròn.
- Nằm **sau vạch cắt** (dạng tính trần): chỉ làm nếu anh chọn làm hết 70 dạng (Q36).

### Dạng trong PR (10 dạng)
| Dạng | Bài SGK | Tình huống hiện có | Hướng cho tình huống thứ hai |
|---|---|---|---|
| `num-compare-1000` | T1 B1 | Điền dấu > < = | So số trong chuyện: hai lớp quyên góp sách, ai nhiều hơn |
| `num-compare-10000` | T2 B46 | Điền dấu (bậc 2, 3 đã có 2 khung) | Thêm khung thứ hai cho bậc 1 |
| `num-compare-100000` | T2 B60 | Điền dấu (bậc 3 đã có 2 khung) | Thêm khung thứ hai cho bậc 1, 2: so số dân hai xã, số ghế hai sân |
| `num-sequence-1000` | T1 B1 | Điền số còn thiếu trong dãy | Số nhà trên một dãy phố, số trang sách |
| `num-expand-100000` | T2 B59 | Viết số thành tổng | Hỏi ngược: tổng này là số nào / chữ số 5 có giá trị bao nhiêu |
| `round-tens` | T2 B48 | Làm tròn đến hàng chục | "Khoảng bao nhiêu" trong chuyện: lớp có 38 bạn, khoảng mấy chục bạn |
| `round-hundreds` | T2 B48 | Làm tròn đến hàng trăm | Quãng đường, số trang, số khán giả |
| `round-thousands` | T2 B61 | Làm tròn đến hàng nghìn | Số dân, số sách thư viện |
| `round-ten-thousands` | T2 B61 | Làm tròn đến hàng chục nghìn | Số khán giả sân vận động, số dân huyện |
| `round-which-place` | T2 B61 | Đã làm tròn đến hàng nào | "Bạn … làm tròn 4 736 thành 4 700, bạn đã làm tròn đến hàng nào?" |

Cột cuối là gợi ý để bắt đầu; người làm được đổi nếu có bối cảnh tự nhiên hơn, miễn đúng luật ở recipe.

## Key Insights
- Nhóm này dùng khoảng số của bài (1 000 / 10 000 / 100 000), không phải ≤ 100.
- Số lớn trong chuyện phải tin được: số dân một xã vài nghìn đến vài chục nghìn, sân vận động vài chục nghìn chỗ — không gán số lớn cho đồ vật của một bạn nhỏ.
- `repeat-report.test.ts:278-283` ghim số khung chuyện của `num-compare-10000`, `num-compare-100000`, `num-expand-100000` → sửa theo T26.
- `numbers-strings.ts` 176 dòng, `rounding-generators.ts` 172, `order-generators.ts` 180, `numbers-distractors.ts` 213 → tệp extra và tách.

## Requirements
1. Mỗi dạng ở trên có ít nhất 2 tình huống ở cả ba bậc (`countShapes ≥ 2`) và ít nhất 60 câu khác nhau mỗi bậc; bài kiểm M0 xanh sau khi rút 10 dạng khỏi `VARIETY_TODO`.
2. Phép tính, khoảng số, đáp án, id dạng không đổi. Tình huống mới có đủ gợi ý các bậc và lựa chọn sai hợp lý.
3. Số liệu hợp lý ngoài đời, tiếng Việt tự nhiên, chuỗi có cả vi và en.

## Architecture
- `numbers-strings-extra.ts`; bảng `NUMBER_CONTEXTS` (sự vật → khoảng số hợp lý theo từng bậc số) dùng chung cho so sánh và làm tròn.
- Mỗi dạng thêm một dòng `FormOption`.

## Related code files
Sửa: `src/numbers/compare-generators.ts`, `neighbour-sequence-1000-generators.ts`, `large-number-forms.ts`, `rounding-generators.ts`, `numbers-strings.ts`, `catalog-seed-pins.ts` (10 dòng), `tools/practice/repeat-report.test.ts:278-283`, `variety-floor-lists.ts`.
Tạo: `src/numbers/numbers-strings-extra.ts`, `number-contexts.ts`, test.
Xoá: không.
(Xác nhận lại danh sách bằng `grep` id dạng ở bước 1 của recipe.)

## Implementation Steps
Theo 10 bước của `math-wording-pr-recipe.md`. Điểm riêng của phase này:
1. Tách `rounding-generators.ts` nếu năm dạng làm tròn thêm quá 25 dòng.
2. Test khoảng: số sinh ra cho mỗi sự vật nằm trong khoảng của nó ở đúng bậc số.
3. T26: cập nhật ba dòng số khung theo số đo mới, giữ phép kiểm "kho vẫn rộng" bên cạnh.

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
- Scope Contract — theo Scope Contract chung của recipe. **Changed** thêm: 10 digest; 3 dòng số khung (T26). **Will verify** thêm: test riêng của `src/numbers/`. **Deliberately skipped** thêm: `num-neighbors-1000` và ba dạng số La Mã (danh sách miễn).

## Risk Assessment
- Câu chuyện làm tròn gây hiểu nhầm "khoảng" với "chính xác" → câu hỏi luôn ghi rõ "làm tròn đến hàng …".

## Security Considerations
- Không có dữ liệu cá nhân, không đụng mã lưu. Không lấy câu, số, hình của SGK.

## Next steps
- M7.
