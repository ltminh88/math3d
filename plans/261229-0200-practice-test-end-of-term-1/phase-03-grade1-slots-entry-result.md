# Phase 3: Lớp 1 — bảng ô số/cộng trừ 10/hình/vị trí, nút dưới các khối (PR 3)

## Context links
[plan.md](plan.md) · [bảng ô và đề mẫu](slots-and-sample-tests.md) ·
[phase 1](phase-01-core-test-mode.md) · `src/ui/english/english-home.ts` ·
`src/grade1/grade1-stages.ts` · `src/grade1/grade1-readiness.ts`

## Overview
Ưu tiên cao. Trạng thái: pending. Cần phase 1 và khối 5 hình/vị trí (chặng 22–25) đã gộp vào
`main`. Đưa đề lớp 1 vào trang Toán, dưới các khối chặng; nút ôn lại mở đúng chặng của vùng sai.

## Key Insights
- Trên `main` 29/12, chặng sẵn sàng mới tới 17; bốn mã khối 5 (`g1-flat-shapes`,
  `g1-count-shapes`, `g1-box-and-cube`, `g1-where-is-it`) đang ở nhánh
  `muse-sun/grade1-shapes-and-places`. Bảng ô và đề mẫu đã đo trên nhánh đó; PR này chỉ bắt đầu
  khi khối 5 gộp, và nút vào chỉ hiện khi `grade1StageReady(25)` để không bao giờ mở đề thiếu
  hình/vị trí.
- Trang của bé (`english-home.ts`, 181 dòng) vẽ các khối chặng của mục Toán; nút kiểm tra đặt
  dưới danh sách khối, chỉ ở mục Toán. Trang này vốn cuộn; luật không cuộn áp cho màn câu hỏi
  và màn kết quả.
- Câu toán lớp 1 trong hộp luyện đã có hình chạm đếm và nút loa (`mountSkillItem` tự gắn loa cho
  mã `g1-…`); bấm nút vào phải `unlockQuestionVoice()` ngay trong cú chạm như nút luyện hôm nay.
- Mở chặng ôn lại đi qua `enterStage(page, stage)` của trang nhà (ẩn trang, vào màn chặng);
  callback này truyền vào `startGrade1TermTest(enterStage)` để module đề không import trang nhà
  thành vòng.

## Requirements
- Nút dưới các khối của mục Toán: "Kiểm tra cuối học kì 1" + dòng nhỏ "10 câu · đúng ngay lần
  đầu được 1 điểm · không gợi ý", ≥ 56 px (iPad) / ≥ 44 px (điện thoại), hai thứ tiếng; chỉ
  hiện khi khối 5 sẵn sàng. Mục Tiếng Anh và trang bé lớp 3 không đổi.
- Đề: 10 ô đúng bảng (số đến 10, cộng trừ trong 10, hình phẳng, khối và vị trí; không số đến
  100, không độ dài, không thời gian), bậc 5/3/2, không lặp kỹ năng, phạm vi không lặp câu
  `${profileId}:term-test-grade1`, seed mỗi lần một khác, làm bao nhiêu lần cũng được.
- Không gợi ý, không xu/XP, ghi thống kê, điểm câu đúng ngay — đúng chế độ phase 1. Nút loa đọc
  câu hỏi và lời nhắc khi sai như câu toán lớp 1 thường.
- Màn kết quả của phase 1; nút ôn lại ghi "Ôn lại: {vùng} (Chặng {n})", đóng hộp rồi mở chặng
  đại diện của ô (bảng ô, cột "Ôn lại mở") qua callback của trang nhà.

## Architecture
- `src/learning/term-test-grade1-slots.ts`: bảng 10 ô thuần dữ liệu như phase 2.
- `src/ui/term-test-grade1.ts`: `startGrade1TermTest(enterStage)` — kiểm tra khối 5 sẵn sàng,
  mở loa, lấy store/seed/phạm vi, gọi `startTermTest` của phase 1 với
  `onReview: (slot) => enterStage(slot.review)`.
- `english-home.ts` thêm nút dưới `.english-home-cards` khi mục đang mở là Toán; nút dùng lại
  hàng nút công cụ sẵn có của trang (`english-home-tool`) cộng class riêng trong `term-test.css`
  của phase 1. File đang 181 dòng: phần thêm giữ dưới 15 dòng, tổng dưới 200.

## Related code files
- Tạo: `src/learning/term-test-grade1-slots.ts` (~60 dòng),
  `src/learning/term-test-grade1-slots.test.ts` (~110), `src/ui/term-test-grade1.ts` (~80),
  `tests/e2e/term-test-grade1.spec.ts` (~180).
- Sửa: `src/ui/english/english-home.ts` (181 → ~195, nút dưới các khối mục Toán).
- Không sửa: `src/grade1/**` (bảng ô chỉ đọc mã), `src/ui/english/home-subject-pages.ts`,
  generator và hình vẽ lớp 1.

## Implementation Steps
1. Chờ khối 5 gộp; sinh lại đề mẫu seed 20261229 trên `main` mới, cập nhật
   [slots-and-sample-tests.md](slots-and-sample-tests.md) nếu câu đổi, báo reviewer chỗ đổi.
2. Test đỏ bảng ô: 10 ô, bậc 5/3/2; mọi mã thuộc khối 1, 2 hoặc 5 (chặng 1–12, 22–25), không
   mã khối 3, 4, 6; sinh được câu vẽ được ở bậc của ô; mỗi mã × bậc ≥ 60 câu khác nhau trong
   2 000 lần rút; `g1-signs` chỉ ở bậc 1.
3. Mô phỏng 200 đề liên tiếp: 0 câu trùng đề ngay trước, 0 đề lặp kỹ năng (bể ô 9–10 chồng
   nhau vẫn không lặp).
4. Nút vào + chạy đề + nút ôn lại mở chặng; test nút chỉ hiện ở mục Toán khi khối 5 sẵn sàng.
5. E2E desktop + tablet-portrait: vào mục Toán, bấm nút dưới các khối, câu đếm chạm hình, nút
   loa có mặt, sai rồi đúng 0 điểm câu đó, không nút gợi ý, trọn 10 câu, điểm đúng, ôn lại mở
   đúng chặng, ví không đổi. Đo màn câu hỏi (đếm hình, chọn hình, nối phép tính, sai, đúng) và
   màn kết quả (0/3/10 vùng sai) ở cùng danh sách cỡ máy của phase 2, tiếng Việt và tiếng Anh:
   không cuộn, nút và vật chạm ≥ 56/44 px.
6. Chạy test cũ: `tests/e2e/grade1-maths-daily.spec.ts`, `tests/e2e/grade1-maths-beside-english.spec.ts`,
   `src/ui/english/english-home-stage-cards.test.ts` (spec bị chạm, desktop); lint, typecheck,
   unit, build. PR đổi giao diện: nhãn `parity-change` khi mở, liệt kê ảnh parity đổi.

## Todo list
- [ ] Khối 5 đã gộp; sinh lại đề mẫu, cập nhật bảng mẫu nếu đổi
- [ ] Bảng ô lớp 1 + test phạm vi/bể hẹp/mô phỏng 200 đề
- [ ] Nút dưới các khối mục Toán, chạy đề, nút ôn lại mở chặng
- [ ] E2E trọn đề + đo mọi cỡ máy hai thứ tiếng
- [ ] Test cũ xanh, nhãn parity-change

## Success Criteria
Bé lớp 1 tự mở đề từ trang Toán, nghe loa đọc, làm trọn 10 câu, thấy điểm và bấm ôn lại vào
đúng chặng. Không test cũ nào phải sửa; không câu nào ngoài số/cộng trừ 10/hình/vị trí.

## Risk Assessment
- Khối 5 gộp muộn hoặc đổi mã kỹ năng: bảng ô sửa một file, đề mẫu sinh lại ở bước 1; nút vào
  tự ẩn tới khi chặng 25 sẵn sàng nên gộp sớm cũng không lộ đề thiếu.
- Câu đếm bằng chạm hình lâu hơn câu chọn: điểm chỉ tính đúng ngay, không tính giờ, nên bé đếm
  chậm không thiệt điểm.
- Nút dưới các khối nằm cuối trang cuộn: đúng chỗ đã chốt; dòng nhỏ dưới nút nói rõ luật đề
  trước khi bấm.

## Security Considerations
Không gửi gì ra ngoài, không tên bé. Hồ sơ thử dùng tên chung khi đo và chụp kiểm tra.

## Next steps
Xong phase này là đủ hai đề; lên trang thật chờ anh cho phép trong khung chat.
