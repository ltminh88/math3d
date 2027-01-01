# Đợt 1 — Nền và khối 1 (chặng 1–4), mở cho trẻ chơi

[plan.md](plan.md) · [bảng chặng](stages-and-questions.md) · [đối chiếu](coverage.md)

Năm PR nhỏ, làm nối nhau. Môn còn đóng tới PR 1E: nút chưa hiện, màn hình đầu
chưa đổi, người chơi lớp 1 và lớp 3 thấy y như trước. Test cũ của phần chung,
Toán và tiếng Anh không sửa dòng nào nếu chưa hỏi.

## PR 1A — Nút vào môn, trang chặng, ô lưu

- File tạo: `src/viet3/viet3-stages.ts`, `src/viet3/viet3-access.ts`,
  `src/ui/english/home-viet3-page.ts`, `src/store/save-code-v13-payload.ts`,
  test đi kèm từng file.
- File sửa: `src/ui/learner-landing.ts`, `src/ui/menu-language-start.ts`,
  `src/ui/english/home-subject-tabs.ts`, `src/ui/english/home-subject-pages.ts`,
  `src/store/progress-repository-types.ts`, `src/store/save-code-version-pick.ts`.
- Các bước: khai 18 chặng/5 khối nhưng sẵn sàng 0 chặng; hàng nút đổi môn trong
  trang; trang chặng dùng khung khối/chặng/sao của Tiếng Việt lớp 1; ô lưu
  `viet3`, mã M3D13 chỉ ghi khi có sao, mã cũ đọc nguyên. Nút vào môn theo câu
  hỏi 1 của plan.md nhưng chưa hiện vì môn còn đóng.
- Test viết trước (đỏ): lớp 3 thấy hàng nút đổi môn khi mở thử, lớp 1 không
  thấy gì mới; hai nút chung một hàng ở 740×360, mỗi nút khoảng 162 px; mã lưu
  đi một vòng giữ sao `viet3`, mã cũ vẫn nhập được.
- Lệnh kiểm: `npx vitest run src/viet3 src/ui/english/home-subject-tabs.test.ts src/store/save-code-v13-payload.test.ts`;
  `npx tsc --noEmit`; `npx biome check . --diagnostic-level=error`.
- Xong khi: test trên xanh, màn hình đầu chưa đổi, tiến bộ và xu đang có không đổi.
- Rủi ro: thêm hàng nút làm trang chật ở cửa sổ thấp; đo 740×360 trước khi viết CSS.

## PR 1B — Thẻ bài dài và lượt đọc hai bài × bốn câu

- File tạo: `src/viet3/long-passage.ts`, `src/viet3/viet3-reading-run.ts`,
  `src/viet3/viet3-reading-time.ts`, `src/ui/kit/screen-wake-lock.ts`,
  `src/levels/viet3/viet3-passage.css`, test đi kèm.
- File sửa: `src/learning/hint-ladder.ts` (chỉ thêm mốc chờ đọc, không đổi
  `IDLE_OFFER_MS = 10_000`), chỗ nối thẻ chặng của PR 1A.
- Các bước: máy nằm ngang thẻ rộng cả cửa sổ, bài 58% bề ngang; máy đứng bài
  trên câu hỏi dưới; chữ bài không dưới 22 px trên máy bảng (cửa sổ thấp hơn
  760 px: 20 px), không dưới 18 px trên điện thoại; không vừa thì theo câu hỏi
  2 của plan.md. Lượt đọc hai bài × bốn câu, bài luôn trên màn hình; sao và ô
  nhớ tính theo từng câu (8 câu), sai câu 1 không mất ba câu sau; gợi ý bậc 2
  tô đoạn hai, ba câu chứa ý cần tìm, không nói ra đáp án. Thời gian đọc
  0,8 giây một tiếng: cả bài tính một lần vào câu đầu, ba câu sau chỉ tính câu
  hỏi và nút; nút gợi ý chỉ nhấp nháy sau khi hết thời gian đọc cộng 10 giây
  không chạm. Giữ màn hình sáng bằng Screen Wake Lock khi ở bài đọc, nhả khi
  rời bài; máy không có thì bỏ qua, không báo lỗi. Chạy thử với hai bài mẫu.
- Test viết trước (đỏ): lượt đủ 8 câu từ hai bài, không lặp bài lượt trước;
  thoát giữa bài không sao không xu phần dở; mốc nhấp nháy gợi ý sau thời gian
  đọc; wake lock được xin khi vào bài và nhả khi rời, máy không có không lỗi.
- Lệnh kiểm: `npx vitest run src/viet3 src/learning/hint-ladder.test.ts`;
  `npx playwright test tests/e2e/viet3-passage-fits.spec.ts` (file mới, đo các
  cửa sổ trong coverage.md); `npx tsc --noEmit`;
  `npx biome check . --diagnostic-level=error`.
- Xong khi: hai bài mẫu chơi trọn, số đo khớp bảng coverage.md, chưa kiểm trên
  iPad thật cho bản cài ra màn hình chính được ghi rõ trong PR.
- Rủi ro: wake lock bị hệ điều hành thu hồi khi chuyển ứng dụng; xin lại khi
  trang hiện lại, không báo lỗi cho trẻ.

## PR 1C — Hai cách trả lời mới

- File tạo: `src/ui/kit/inline-word-choice.ts`, test đi kèm.
- File sửa: `src/reasoning/reasoning-types.ts` (chỉ thêm trường tuỳ chọn),
  `src/ui/kit/choice-buttons.ts`, `src/ui/kit/tap-match-step.ts`.
- Các bước: không thêm loại bước mới vào `ReasoningStep` — thêm một loại làm đỏ
  11 file test cũ của phần chung. Chạm từ trong câu là `choice`/`multi` có cờ
  tuỳ chọn hiện nút ngay trong dòng chữ; chia nhóm là `match` cho nhiều thẻ
  trái về một thẻ phải. Ô chạm ít nhất 44 px, chữ không dưới 13 px.
- Test viết trước (đỏ): chạm đúng từ trong câu tính một câu; chạm hai từ cùng
  loại; chia sáu từ vào ba nhóm, thẻ trái nào cũng về đúng một nhóm; bước cũ
  không cờ chạy y như trước.
- Lệnh kiểm: `npx vitest run src/ui/kit src/reasoning/reasoning-step-answers.test.ts`;
  `npx tsc --noEmit`; `npx biome check . --diagnostic-level=error`.
- Xong khi: hai cách chạy trong thẻ thật, test cũ phần chung xanh nguyên.
- Rủi ro: nút từ trong dòng chữ làm dòng cao lên và thẻ cuộn; đo ở 412×839 và
  844×390 trước khi chốt khoảng cách.

## PR 1D — Bảng và câu hỏi chặng 2, 3, 4

- File tạo: `src/viet3/words-stage2.ts`, `src/viet3/sentences-stage3.ts`,
  `src/viet3/spelling-stage4.ts`, bộ sinh câu và test bảng đi kèm.
- Các bước: chặng 2 bảng 64 từ chỉ sự vật, hoạt động, đặc điểm; bậc 2–3 chạm
  hai từ cùng loại trong một câu hoặc từ nào không cùng nhóm (không hỏi từ
  nhiều nghĩa). Chặng 3 bảng 48 câu giới thiệu, nêu hoạt động, nêu đặc điểm,
  dấu chấm, chấm hỏi, chấm than. Chặng 4 bảng 64 từ chính tả c/k, g/gh, ng/ngh,
  tr/ch, s/x, chỉ hỏi bằng chữ nhìn thấy. Mỗi chặng ít nhất 48 câu khác nhau ở
  bậc 1 và 48 ở bậc 2–3, một lượt 8 câu không trùng.
- Test viết trước (đỏ): đếm bảng, không trùng mục, mỗi câu đúng một đáp án,
  nút sai không đúng theo giọng Bắc lẫn Nam, gợi ý không nói ra đáp án.
- Lệnh kiểm: `npx vitest run src/viet3`; `npx tsc --noEmit`;
  `npx biome check . --diagnostic-level=error`.
- Xong khi: ba chặng chơi trọn bằng chạm thật ở 1194×810 và 412×839, vi và en.
- Rủi ro: từ sai nghe giống từ đúng ở một vùng; đọc soát như người ngoài trước khi mở.

## PR 1E — Truyện chặng 1, hằng ngày, phụ huynh, mở khối 1

- File tạo: `src/viet3/stories-stage1.ts` (18 truyện 120–150 chữ tự viết, mỗi
  bài 6 câu hỏi), `src/ui/viet3-progress.ts`, test đi kèm.
- File sửa: `src/learning/daily-planner-types.ts`, `src/learning/daily-planner.ts`,
  `src/ui/progress-view.ts`, `src/ui/render-progress.ts`, chỗ mở môn của PR 1A.
- Các bước: luyện hằng ngày lấy câu ngắn từ chặng 2, 3, 4 theo trần câu hỏi 3
  của plan.md, chặng đọc không góp câu; mục tiến bộ phụ huynh thêm Tiếng Việt
  lớp 3; mở khối 1, nút mới hiện ở màn hình đầu nên PR cần nhãn `parity-change`.
- Test viết trước (đỏ): 18 truyện đủ độ dài, mỗi bài 6 câu hỏi một đáp án;
  lượt hằng ngày 15 câu không có câu đọc hiểu, trần Tiếng Việt đúng số đã chọn;
  lớp 1 không thấy nút mới.
- Lệnh kiểm: `npx vitest run src/viet3 src/learning/daily-planner.test.ts src/ui/progress-view.test.ts`;
  `npx playwright test tests/e2e/viet3-block1.spec.ts` (file mới);
  `npx tsc --noEmit`; `npx biome check . --diagnostic-level=error`.
- Xong khi: khối 1 mở cho trẻ chơi, sao/xu/lưu mã đúng, ảnh parity được duyệt
  theo nhãn `parity-change`.
- Rủi ro: nút mới đổi màn hình đầu của lớp 3; chụp và đo 740×360 trước khi mở.
