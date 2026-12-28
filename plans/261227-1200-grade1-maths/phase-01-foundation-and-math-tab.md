# Phase 1: Nền (danh mục riêng, mục Toán, màn mới, nút loa, mã lưu)

## Context links
[plan.md](plan.md) · [bảng 29 chặng](stages-and-questions.md) · [khảo sát của muse-88](https://github.com/ltminh88/math3d/blob/muse-88/grade1-maths-survey/reports/grade1-maths-survey.md) · `docs/system-architecture.md`

## Overview
Ưu tiên cao nhất, làm trước mọi phase khác. Trạng thái: xong phần mã (28/12), còn chờ anh nghe thử giọng đọc trên iPad. Xong phase này bé **chưa thấy gì khác**: mục Toán còn ẩn cho tới khi có chặng
chơi được, nên có thể gộp và đưa lên trang thật mà không phải chờ nội dung.

## Key Insights
- Các test cũ đòi mỗi kỹ năng trong `SKILL_CATALOG` phải có bài học lớp 3, đúng một sticker và một hạt giống ghim; 29 tệp test đọc danh mục này.
  Đưa kỹ năng lớp 1 vào đó là phải sửa nhiều test cũ và làm CI dài thêm. Vì vậy: danh mục riêng, `BY_ID` tra cả hai.
- `level-registry.ts` ném lỗi khi thư mục màn không có cổng trong `LEVEL_GATES`. Màn `math1` không có cổng ngoài bản đồ, nên khai báo ở tệp khác tên
  (`math1-level.ts`) và nằm trong một danh sách "màn vào từ trang của bé".
- `contentAccessFor('grade1')` bị ghim đúng bằng `{ math: false, books: ['cec'] }`. Quyền của `math1` đi qua một bảng riêng.
- Kho hình của hộp thoại cũng bị ghim đủ 29 loại. Hình lớp 1 có kho riêng, `mountItemPicture` tra kho đó trước.
- `level-run-saving.test.ts` giữ danh sách các màn có tấm kết thúc. Thêm một màn là phải thêm tên nó vào đó: đây là dòng test cũ duy nhất cần sửa.
- `speech-narrator.ts` đã viết xong, có test; chưa chỗ nào dùng phần đọc tiếng Việt. Giọng tiếng Việt có trong hệ máy Apple từ iOS 16
  ([thông báo của Apple](https://www.apple.com/newsroom/2022/05/apple-previews-innovative-accessibility-features/)); trên máy Mac này cả hai trình duyệt đều gọi được giọng "Linh".

## Requirements
- Trang của bé lớp 1 có hai mục "Tiếng Anh" và "Toán"; mở lên vẫn ở Tiếng Anh, chơi xong một chặng toán thì về đúng mục Toán.
- Số chặng không bao giờ đổi nghĩa: sao lưu theo số thứ tự, nên khối mới chỉ nối vào cuối.
- Mã lưu mang được sao của toán lớp 1; mã cũ vẫn nhập được; máy chưa cập nhật gặp mã mới thì báo "phiên bản mới hơn" như từ trước tới nay.
- Loa: tự đọc khi câu hỏi hiện ra (theo cài đặt đọc thành tiếng), bấm để nghe lại, tắt tiếng thì im. Máy không có giọng tiếng Việt thì không hiện nút.
  iPad chỉ cho phát tiếng sau một lần chạm, nên lần chạm vào thẻ chặng mở khoá luôn giọng đọc.
- Thẻ chặng của mục Toán chỉ vẽ khi bé mở mục đó: test cũ đếm đúng 49 thẻ tiếng Anh.

## Architecture
- `src/grade1/`: danh mục (`g1-…`), bộ sinh câu, câu chữ vi + en, gợi ý ba bậc. Chỗ nối với phần chung, mỗi chỗ một dòng: `skill-catalog.ts` (`BY_ID`),
  `item-for-skill.ts`, `reasoning-round-hints.ts`, `daily-item-picture.ts`.
- Câu chữ theo kỹ năng: `src/practice/words-for-skill.ts` (mới), chín nơi đang gọi `renderPromptFor(familyOfSkill(id))` chuyển sang hàm này. Không đặt tên tệp nào
  kết thúc bằng `-prompt-renderer.ts`: kho câu chữ tự gom mọi tệp có đuôi đó, và test cũ ghim đúng tám loại.
- `src/levels/math1/`: màn mới theo khung Pháo Đài Số, dùng `step-card` và cảnh 3D có sẵn. `stagePrereq` cho chặng đầu của mọi khối mở sẵn.
- `src/levels/shared/home-levels.ts`: tên, quyền và lối vào của màn không có cổng. Phần "vào một màn" trong `level-gates.ts` (194 dòng) tách ra tệp riêng, không đổi hành vi.
- `src/ui/english/home-subject-tabs.ts` và CSS: hai mục, chỉ cho bé lớp 1. Dòng nhắn hiện nay ("Toán và sách LOOK sẽ mở sau") đổi khi mục Toán mở.
- Mã lưu `M3D11` = `M3D10` + `math1`, chỉ ghi khi `math1` có sao; mã tự nhận là 11 mà không có sao toán vẫn là "sai phiên bản", đúng như test cũ đòi.

## Related code files
- Tạo: `src/grade1/*`, `src/levels/math1/*`, `src/levels/shared/home-levels.ts`, `src/ui/english/home-subject-tabs.ts`, `src/ui/kit/question-speaker.ts`, `src/store/save-code-v11-payload.ts`, test đi kèm.
- Sửa: `src/learning/skill-catalog.ts`, `src/practice/item-for-skill.ts`, `src/levels/shared/level-gates.ts`, `level-types.ts`, `level-host-strings.ts`, `src/ui/english/english-home*.ts`, `src/store/save-code-version-pick.ts`.

## Implementation Steps
1. Test đỏ: `g1-…` là khoá hợp lệ, `SKILL_CATALOG` không đổi; bé lớp 3 không vào được `math1`; mã lưu đi một vòng giữ đủ sao.
2. Danh mục, lối vào, màn trống một chặng mẫu (chỉ trong bản thử), mã lưu.
3. Hai mục trên trang của bé, ẩn khi số chặng sẵn sàng là 0.
4. Nút loa, và một nút "Nghe thử giọng đọc" trong cài đặt của bé lớp 1 để anh bấm thử trên iPad thật.
5. Đo trang của bé ở mọi cỡ màn hình (thêm một hàng mục, cao khoảng 56 px), chạy các test cũ của trang này.

## Todo list
- [x] Test đỏ
- [x] Danh mục và chỗ nối
- [x] Màn `math1` và lối vào
- [x] Hai mục trên trang của bé
- [x] Nút loa
- [ ] Anh nghe thử giọng đọc trên iPad
- [x] Mã lưu M3D11
- [x] Soát độc lập, CI, gộp

## Success Criteria
Chỉ sửa đúng một dòng test cũ đã nêu trong plan. Bé lớp 1 và bé lớp 3 mở game thấy y như trước. Bản thử chơi được một chặng mẫu từ đầu tới cuối, có sao, có xu, lưu và nhập mã được.

## Risk Assessment
- iPad của bé không có hoặc không cho trang đã cài dùng giọng tiếng Việt: nút "Nghe thử" cho biết ngay. Khi đó đếm số câu cần đọc rồi
  thu sẵn bằng một giọng đọc mở, như đã làm với tiếng Anh, sau khi soát giấy phép của giọng.
- Thêm một hàng mục làm trang chật trên điện thoại cầm ngang: đo trước, khi thiếu chỗ thì hai mục nằm cùng hàng với lời chào.

## Security Considerations
Giọng đọc chạy trong máy, không gửi câu hỏi ra ngoài: chỉ dùng giọng `localService`. Không ghi tên bé vào mã nguồn, test hay ảnh.

## Next steps
Phase 2 bắt đầu khi giao diện của kho hình (bước 2) đã gộp.
