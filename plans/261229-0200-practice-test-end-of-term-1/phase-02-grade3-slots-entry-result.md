# Phase 2: Lớp 3 — bảng ô bài 1–44, nút trên hộp chọn bài (PR 2)

## Context links
[plan.md](plan.md) · [bảng ô và đề mẫu](slots-and-sample-tests.md) ·
[phase 1](phase-01-core-test-mode.md) · `src/ui/lesson-picker.ts` ·
`src/ui/lesson-practice.ts` · `src/learning/kntt-lesson-index.ts`

## Overview
Ưu tiên cao. Trạng thái: pending. Cần phase 1. Đưa đề lớp 3 vào hộp chọn bài: thẻ kiểm tra trên
cùng, đề 10 ô phủ bài 1–44, nút ôn lại mở đúng bài của vùng sai.

## Key Insights
- Hộp chọn bài (`lesson-picker.ts`, 97 dòng) vẽ nút "Học tiếp" rồi các chủ đề; thẻ kiểm tra đặt
  trên nút "Học tiếp" là chỗ bé lớp 3 nhìn thấy đầu tiên, không thêm màn mới. Hộp này vốn cuộn
  danh sách bài; luật không cuộn áp cho màn câu hỏi và màn kết quả.
- `lesson-picker.ts` không import module chạy bài (callback `onPick` truyền vào để tránh vòng
  import); thẻ kiểm tra theo đúng mẫu đó: `openLessonPicker(onPick, onTermTest)`.
- Mở bài ôn lại đã có sẵn: `startLessonRun(bài)` trong `lesson-practice.ts`. Nút ôn lại chỉ gọi
  nó sau khi đóng lượt kiểm tra (`destroyPracticeRun` như nút "Luyện lại bài này" vẫn làm).
- Bảng ô ở [slots-and-sample-tests.md](slots-and-sample-tests.md): mọi mã đều thuộc bài 1–44
  theo `skillsOfLesson`, bể hẹp đã loại bằng số đo, đề mẫu seed 20261229 đã đọc trọn câu.

## Requirements
- Thẻ trên cùng hộp chọn bài: "Kiểm tra cuối học kì 1" + dòng nhỏ "10 câu · đúng ngay lần đầu
  được 1 điểm · không gợi ý", nút bấm ≥ 56 px (iPad) / ≥ 44 px (điện thoại), hai thứ tiếng.
- Đề: 10 ô đúng bảng, bậc 5/3/2, không lặp kỹ năng, phạm vi không lặp câu
  `${profileId}:term-test-grade3`, seed mỗi lần bắt đầu một khác (`runStartSeeds`).
- Tiêu đề hộp khi làm đề: "Kiểm tra cuối học kì 1 · Câu n/10"; huy hiệu câu là tên vùng của ô.
- Màn kết quả của phase 1; nút ôn lại ghi "Ôn lại: {vùng} (Bài {n})" và mở `startLessonRun(n)`
  với bài đại diện của ô (bảng ô, cột "Ôn lại mở"). "Làm đề khác" rút đề mới ngay.
- Bé lớp 1 không thấy thẻ này (hộp chọn bài chỉ của lớp 3); bé lớp 3 không thấy gì khác đổi.

## Architecture
- `src/learning/term-test-grade3-slots.ts`: bảng 10 ô thuần dữ liệu (mã vùng, bậc, bể mã,
  bài ôn lại), không chữ hiển thị — chữ ở `term-test-strings.ts` của phase 1.
- `src/ui/term-test-grade3.ts`: `startGrade3TermTest()` lấy store, seed, phạm vi, gọi
  `startTermTest` của phase 1 với `onReview: (slot) => startLessonRun(slot.review)`.
- `lesson-practice.ts` truyền `startGrade3TermTest` vào `openLessonPicker` ở cả ba chỗ mở hộp
  (mở đầu, quay lại sau bài, bài chưa có câu).

## Related code files
- Tạo: `src/learning/term-test-grade3-slots.ts` (~70 dòng),
  `src/learning/term-test-grade3-slots.test.ts` (~120), `src/ui/term-test-grade3.ts` (~70),
  `tests/e2e/term-test-grade3.spec.ts` (~180).
- Sửa: `src/ui/lesson-picker.ts` (97 → ~115, thẻ trên cùng + callback),
  `src/ui/lesson-practice.ts` (146 → ~155, truyền callback).
- Không sửa: `src/learning/kntt-lesson-index.ts`, danh mục kỹ năng, generator nào.

## Implementation Steps
1. Test đỏ bảng ô: 10 ô, bậc 5/3/2; mọi mã có trong danh mục, thuộc ít nhất một bài 1–44
   (`skillsOfLesson`), sinh được câu vẽ được trong hộp ở bậc của ô; mỗi mã × bậc ≥ 60 câu
   khác nhau trong 2 000 lần rút; không mã nào ngoài bảng loại trừ lọt vào.
2. Mô phỏng 200 đề liên tiếp (seed nối nhau, phạm vi đề trước thật): 0 câu trùng đề ngay
   trước, 0 đề lặp kỹ năng. In đề mẫu seed 20261229, so với bảng mẫu trong kế hoạch.
3. Thẻ vào hộp chọn bài + `startGrade3TermTest`; test hộp chọn bài cũ vẫn xanh, thêm test thẻ
   đứng trên nút "Học tiếp".
4. E2E desktop + tablet-portrait: mở hộp chọn bài, vào đề, trả lời sai rồi đúng (0 điểm câu
   đó), không thấy nút gợi ý, làm trọn 10 câu, điểm đúng, bấm nút ôn lại mở đúng bài, ví xu
   không đổi. Đo màn câu hỏi (chọn, gõ số, hình vẽ, sai, đúng) và màn kết quả (0/3/10 vùng
   sai) ở 667×331, 812×325, 874×352, 693×320, 640×360, 800×360, 360×640, 375×553, 320×568,
   748×670, 782×796, 795×760, 795×810, 981×950, 853×533, 962×601, 1250×800, tiếng Việt và
   tiếng Anh: không cuộn, nút ≥ 56/44 px, chữ không vỡ, không đè nhau.
5. Chạy test cũ: `src/ui/lesson-picker.test.ts`, `src/ui/lesson-practice.test.ts`,
   `tests/e2e/lesson-practice.spec.ts` (spec bị chạm, desktop); lint, typecheck, unit, build.
   PR đổi giao diện: gắn nhãn `parity-change` khi mở, liệt kê ảnh parity đổi trong thân PR.

## Todo list
- [ ] Bảng ô lớp 3 + test mã/bể hẹp/mô phỏng 200 đề
- [ ] Thẻ trên hộp chọn bài, chạy đề, nút ôn lại mở bài
- [ ] E2E trọn đề + đo mọi cỡ máy hai thứ tiếng
- [ ] Test cũ xanh, nhãn parity-change

## Success Criteria
Bé lớp 3 tự mở đề từ hộp chọn bài, làm trọn 10 câu, thấy điểm và bấm ôn lại vào đúng bài.
Không test cũ nào phải sửa; đề mẫu sinh lại khớp bảng mẫu.

## Risk Assessment
- Ô 7 đo lường bể rộng nhất (11 mã): đề này hỏi đổi đơn vị, đề sau hỏi nhiệt độ — đúng ý phủ
  vùng, nút ôn lại vẫn mở Bài 30.
- Câu hình học/đo lường có hình vẽ lớn: đo ở khung thấp nhất với trạng thái sai và đúng, như
  luật đo của hộp luyện.
- Thẻ trên hộp chọn bài đẩy danh sách bài xuống: hộp vốn cuộn, nút "Học tiếp" vẫn ngay dưới thẻ.

## Security Considerations
Không gửi gì ra ngoài, không tên bé, không chữ của sách — tên vùng là chữ tự viết.

## Next steps
Phase 3 làm song song; hai PR gộp độc lập sau phase 1.
