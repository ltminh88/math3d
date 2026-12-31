# Phase 1: Bảng ô chặng 1–12 và 17, nút dưới các khối Tiếng Việt, ôn lại mở chặng (PR duy nhất)

## Context links
[plan.md](plan.md) · [bảng ô và đề mẫu](slots-and-sample-tests.md) ·
`src/learning/term-test-plan.ts` · `src/ui/term-test-run.ts` · `src/ui/term-test-grade1.ts` ·
`src/ui/english/english-home.ts` · `src/viet1/viet1-readiness.ts`

## Overview
Ưu tiên cao. Trạng thái: pending, chờ chủ dự án duyệt kế hoạch. Một PR duy nhất, vì chế độ thi
trong hộp luyện tập, màn kết quả và luật không gợi ý/không xu đã có từ thi thử Toán
(`startTermTest`, `PracticeExamOptions`). Việc mới: bảng mười ô Tiếng Việt, file khởi động,
mười tên phần hai thứ tiếng, nút dưới các khối Tiếng Việt. Không dạng câu mới, không tranh mới.

## Key Insights
- Mỗi chặng Tiếng Việt là một kỹ năng (`viet1-stage1` … `viet1-stage12`, `viet1-stage17`),
  nên bảng ô rút chặng như bảng Toán lớp 1 rút kỹ năng. Mười ô phủ đủ chặng 1–12 và chặng
  17, không ô nào chồng chặng với ô khác, nên một đề không lặp kỹ năng và không ô nào hết
  chặng để rút. Ô 5 là câu đọc hiểu chặng 17 (`passage-question`, `passage-picture`).
- Một kỹ năng ra nhiều dạng câu, nên mỗi ô ghi thêm **dạng câu được nhận**. Móc đã có:
  `fits(item, index)` trong `PracticeExamOptions` (`src/ui/practice-run-types.ts`), câu không
  hợp bị rút lại nhiều nhất 20 lần (`src/ui/practice-run-skill-step.ts`), câu bị loại không
  ghi vào đâu. Dạng câu đọc ở `item.asks[0]` (mọi câu Tiếng Việt ghi dạng vào `asks`), không
  phải sửa kiểu dùng chung.
- Xác suất rút lại 20 lần vẫn không hợp của ô tệ nhất (ô 4 và ô 6, dạng được nhận chiếm 50%)
  là (1/2)^20 ≈ 1/1 000 000, dưới ngưỡng 1/10 000. Số từng ô ở file bảng ô; ô 1 và ô 5 là
  số của reviewer (3 000 đề mỗi trường hợp giọng, 0 câu sai dạng).
- Một từ chỉ hỏi một lần trong một đề: `fits` nhớ `item.word` của những câu đã nhận, từ
  trùng thì rút lại, xoá sổ nhớ khi `index === 0`. Reviewer đã thử: 0 đề trùng từ, nhiều
  nhất 18 lần rút, vẫn dưới 20.
- Câu nghe chỉ sinh khi game tiếng Việt và máy có giọng Việt (`viet-item-for-skill.ts`).
  Ô 1 nhận `listen-picture`, ô 2 nhận `listen-word`, cả hai đều nhận thêm dạng đọc nên
  không giọng đề vẫn đủ 10 câu; ô khác không nhận dạng nghe nào. Có giọng thì khoảng 44%
  số đề không có câu nghe, 51% có một câu, còn lại có hai câu (số của reviewer).
- `english-home.ts` đang 195/200 dòng và nút thi thử Toán đang nằm trong đó. Tách nút thi thử
  (cả Toán lẫn Tiếng Việt) sang file mới `src/ui/english/term-test-entry.ts`; trang nhà chỉ
  gọi một dòng, tổng dòng giảm thay vì tăng.
- Tên mười phần thêm vào `term-test-strings.ts` cạnh 20 tên Toán. Test cũ
  `term-test-strings.test.ts` ghi cứng 20 tên Toán và không đọc bảng ô mới, nên không đụng
  dòng nào; test mới kiểm mười tên Tiếng Việt.
- Ôn lại: chặng của kỹ năng sai đọc từ mã kỹ năng (`viet1-stage<n>`), khoá thì lùi trong cùng
  khối bằng `grade1StageOpen(stage, stageStars, vietStageReady, blockFrom)` như màn chặng đang
  dùng (`viet1-level.ts`), sao lấy từ `levelProgress[VIET1_LEVEL].stageStars`.

## Requirements
- Nút dưới các khối của mục Tiếng Việt: "Thi thử cuối học kì 1" + dòng nhỏ như Toán,
  ≥ 56 px (iPad) / ≥ 44 px (điện thoại), hai thứ tiếng; chỉ hiện khi `vietStageReady(12)`
  và `vietStageReady(17)`.
  Mục Toán giữ nguyên nút của nó, mục Tiếng Anh không có nút.
- Đề: 10 ô đúng bảng ở file bảng ô, bậc 5/3/2, không lặp kỹ năng, một từ chỉ hỏi một lần
  trong một đề, phạm vi không lặp câu
  `${profileId}:term-test-viet1`, seed mỗi lần một khác, làm bao nhiêu lần cũng được.
- Không gợi ý, không xu/XP, ghi thống kê, điểm câu đúng ngay — đúng chế độ thi sẵn có.
  Nút loa đọc lời lệnh, không đọc từ bé phải đọc, như câu Tiếng Việt thường.
- Màn kết quả dùng lại nguyên màn của Toán; nút ôn lại ghi "Ôn lại: {phần} (Chặng {n})", đóng
  hộp rồi mở chặng của kỹ năng thật đã sai qua callback của trang nhà. Chặng khoá lùi về chặng
  mở gần nhất phía trước trong cùng khối, nhãn ghi chặng thật sẽ mở.

## Architecture
- `src/learning/term-test-viet1-slots.ts` (~90 dòng): bảng 10 ô thuần dữ liệu
  (`area`, `tier`, `pool` mã kỹ năng, `kinds` dạng được nhận) +
  `reviewStageOfViet(skillId, stageStars)` thuần như `reviewStageOf` bên Toán lớp 1.
  Không sửa `term-test-plan.ts`: ô Tiếng Việt là `TermTestSlot` cộng trường `kinds` riêng,
  `planTermTest` đọc ba trường cũ như trước.
- `src/ui/term-test-viet1.ts` (~80 dòng): `startViet1TermTest(enterStage, onClose)` soi gương
  `term-test-grade1.ts` — kiểm tra chặng 12 và 17 sẵn sàng, mở loa trong cú chạm, seed/phạm
  vi riêng, `fits` theo `kinds` của ô và nhớ `item.word` đã nhận (xoá sổ khi `index === 0`),
  `resolveReview` theo sao Tiếng Việt.
- `src/ui/english/term-test-entry.ts` (~60 dòng): vẽ nút thi thử cho mục đang mở (Toán khi
  khối 5 sẵn sàng, Tiếng Việt khi chặng 12 và 17 sẵn sàng), bấm thì gọi đúng file khởi động
  của môn.
  `english-home.ts` bỏ đoạn nút cũ, còn một dòng gọi; không file nào vượt 200 dòng.
- `src/ui/term-test-strings.ts`: thêm mười tên phần VI + EN và mười mã vùng vào `AREA_KEYS`.

## Related code files
- Tạo: `src/learning/term-test-viet1-slots.ts`, `src/learning/term-test-viet1-slots.test.ts`,
  `src/ui/term-test-viet1.ts`, `src/ui/term-test-viet1.test.ts`,
  `src/ui/english/term-test-entry.ts`, `tests/e2e/term-test-viet1.spec.ts`.
- Sửa: `src/ui/term-test-strings.ts` (mười tên phần), `src/ui/english/english-home.ts`
  (195 dòng, tách nút ra nên ngắn đi). Không sửa test cũ nào.

## Implementation steps
1. Test đỏ trước cho bảng ô: mười ô, bậc 5/3/2, phủ đủ chặng 1–12 và 17 không chồng nhau, mỗi ô
   dạng được nhận chiếm đủ tỉ lệ để (1 − p)^20 < 1/10 000 cả có giọng và không giọng (tỉ lệ
   lấy từ bảng đếm của reviewer, ghi trong test), ô nhận câu nghe vẫn đủ dạng khi không giọng.
2. Bảng ô + `reviewStageOfViet`; test ôn lại: từng chặng đích, ca khoá lùi trong khối
   (không sao: đích 4 → 1, đích 8 → 5, đích 12 → 9), nhãn là chặng thật sẽ mở.
3. Test đỏ cho mười tên phần hai thứ tiếng, rồi thêm tên vào `term-test-strings.ts`;
   chạy lại `term-test-strings.test.ts` nguyên trạng để chứng minh không đụng test cũ.
4. `term-test-viet1.ts` + test: không bắt đầu khi chặng 12 hoặc 17 chưa sẵn sàng, `fits` loại
   đúng dạng ngoài ô và loại từ đã hỏi trong đề (xoá sổ khi `index === 0`), seed/phạm vi
   riêng, ôn lại đóng hộp rồi mở chặng.
5. Tách nút sang `term-test-entry.ts`, trang nhà gọi một dòng; nút Toán chạy y như trước
   (e2e thi thử Toán lớp 1 xanh nguyên).
6. E2E `term-test-viet1.spec.ts` soi gương `term-test-grade1.spec.ts`: nút chỉ ở mục Tiếng
   Việt và chỉ khi chặng 12 và 17 sẵn sàng, làm trọn một đề (đúng 9, sai 1), điểm 9/10, mười phần,
   một nút ôn lại mở đúng chặng, không nút gợi ý, ví không đổi.
7. Mô phỏng 200 đề liên tiếp mỗi trường hợp giọng/không giọng trong test đơn vị: đủ 10 câu,
   đúng bậc, không lặp kỹ năng, không từ nào hỏi hai lần trong một đề, 0 câu trùng đề ngay
   trước, mọi câu thuộc dạng ô nhận.

## Success criteria
- Gate: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` xanh; e2e spec mới
  xanh trên desktop và tablet-portrait, spec thi thử Toán và spec Tiếng Việt cũ xanh nguyên.
- Cỡ màn hình phải đo (vi + en): như thi thử Toán — điện thoại ngang thấp 740×360, 667×375,
  852×393, 667×331, 812×325, 874×352, 693×320, 640×360, 800×360, 844×390; điện thoại dọc
  360×640, 375×553, 320×568, 412×839; iPad/cửa sổ chia 748×670, 782×796, 795×760, 795×810,
  981×950, 853×533, 962×601, 1250×800, 1194×834, 834×1194, 1024×694. Màn câu hỏi không cuộn,
  màn kết quả như luật Toán; câu dài nhất chặng 9–12 đã có spec hộp luyện tập giữ luật;
  không chữ nào đè lên chữ hay lên nút, ở cả lúc mới hỏi, lúc sai và lúc xong từng bước.
- Thân PR ghi mục "Changelog" một dòng, không sửa `docs/project-changelog.md`; không gắn
  nhãn `parity-change` (không cảnh parity nào chụp mục Tiếng Việt), để máy kiểm parity chạy
  thật.

## Risks
- Câu ở ô 4/6 bị rút lại trung bình một lần mỗi đề (dạng được nhận 50%): mỗi lần rút lại là
  một câu sinh ra rồi bỏ, không ghi thống kê, không hiện lên màn hình; sinh câu chặng 9 đo
  dưới 100 ms nên bé không thấy chậm.
- Ô 8 chỉ 32 câu: bé làm thi thử rất nhiều lần sẽ gặp lại câu xếp câu cũ sau khoảng 32 đề.
  Đã chọn sẵn giữ nguyên trong plan.md.
- Điểm game không phải điểm thi thật (không đọc thành tiếng, không viết tay): plan.md nói
  thẳng, nút và màn kết quả không hứa gì hơn "thi thử".
