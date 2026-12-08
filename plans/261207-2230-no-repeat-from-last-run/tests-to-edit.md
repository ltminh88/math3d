# Test có sẵn sẽ phải sửa — cần anh duyệt

Nguyên tắc như kế hoạch trước: không xoá assertion, không nới điều kiện, không bỏ qua test đỏ. Việc gì ngoài bảng: dừng, báo anh. Dòng đo trên `origin/main` ngày 2026-12-07; người làm xác nhận lại dòng khi mở PR.

| # | Tệp:dòng | Đang ghim gì | Sửa thành | Phase |
|---|---|---|---|---|
| T40 | e2e chơi lại cùng bài / hôm nay / chặng toán hai lần trong một trình duyệt (`tests/e2e/lesson-practice.spec.ts`, e2e daily, e2e màn) | Câu ở lượt 2 với hạt giống cho trước | **Chỉ khi đỏ**: đổi sang câu mới của lượt 2 (vì lượt 2 giờ tránh câu lượt 1). Không nới điều kiện. Liệt kê từng chỗ trong PR | 02 |
| T41 | e2e tiếng Anh chơi lại cùng chặng (`tests/e2e/english-*.spec.ts`), `src/ui/english/english-run.test.ts` | Như T40 | Như T40 | 03 |
| T42 | `src/quiz/table-question-forms.test.ts:16-36` | Danh sách cách hỏi theo hộp: hộp 1 `[direct, div-link]`, hộp 2 đủ 6, hộp 5 chia | Danh sách mới: hộp ≥ 2 thêm `which-fact`, hộp ≥ 3 thêm `compare-sign`, hộp ≥ 4 không có `direct`; hộp 1 thêm `groups` nếu anh chọn (e) | 04 |
| T43 | `tests/e2e/lesson-practice.spec.ts:1042`, `:1079` | Nhận diện cách hỏi từ chữ trên màn; danh sách cách hỏi khó | Nhận thêm hai cách hỏi mới; danh sách khó thêm chúng | 04 |
| T44 | `src/quiz/daily-question.test.ts:73`, `src/ui/quiz-dialog-templates.test.ts` | Tập cách hỏi gặp được đủ 6 cái | Tập mới (thêm 2) | 04 |
| T45 | `src/learning/kntt-lesson-index.test.ts:138-144` | B5, B6, B9, B11 **không** có `table-facts-compare` | Chỉ khi anh chọn (d) = có: B5, B6, B9, B11 có nó; vẫn không có `mul-div-zero-one` | 04 |
| T46 | Ảnh parity Milo (`npm run test:parity`) | Câu Milo hỏi phép bảng | **Chỉ khi đỏ** sau 04: chụp lại trên `main` sau merge | 04 |

Không sửa: `src/practice/fresh-item-draw.test.ts`, `src/learning/run-start-seed*.test.ts`, `src/learning/recent-items*.test.ts` (phải xanh nguyên — bằng chứng kho trống không đổi hành vi); các assert có sẵn trong `tools/practice/repeat-report.test.ts` và `english-repeat-report.test.ts`.
