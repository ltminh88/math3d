# Phase 1: Chế độ thi thử trong hộp luyện tập (PR 1)

## Context links
[plan.md](plan.md) · [bảng ô và đề mẫu](slots-and-sample-tests.md) ·
`src/ui/practice-run.ts` · `src/ui/daily-skill-item.ts` · `src/ui/skill-item-plan.ts` ·
`src/learning/last-run-items.ts`

## Overview
Ưu tiên cao. Trạng thái: pending. Thêm một chế độ "kiểm tra" vào hộp luyện tập dùng chung
(`startPracticeRun`), để phase 2 và 3 chỉ còn bảng ô, nút vào và nút ôn lại. Chưa có nút vào nào
ở phase này; bé chưa thấy gì mới.

## Key Insights
- Hộp luyện hôm nay: bậc câu lấy từ hộp Leitner (`skillPlan` → `skillTierOf`), có nút gợi ý và
  lời giải thích khi sai (`mountSkillItem`), đúng được xu theo bậc thưởng, chơi lại trong ngày
  bị giảm xu (`replay-pay-gate`). Đề kiểm tra cần tắt cả bốn thứ đó, giữ nguyên thẻ bước, hình
  vẽ, nút loa lớp 1 và cách ghi thống kê.
- `practice-run.ts` đang đúng 200 dòng, `daily-skill-item.ts` 198 dòng: không thêm thẳng vào
  được. Tách trước, thêm sau, mỗi file code vẫn dưới 200 dòng.
- Điểm đã có sẵn: `firstTryCount` của lượt chạy là số câu đúng ngay lần đầu. Chỉ thiếu kết quả
  từng ô để vẽ màn kết quả và chọn nút ôn lại.
- Không lặp câu đề trước đã có sẵn: `lastRunItems.begin(phạm vi)` + rút câu tránh `seen`, đề
  trước và câu đã hiện trong đề (`drawRunItem`). Đề kiểm tra dùng phạm vi riêng từng bé, ví dụ
  `${profileId}:term-test-grade3`, không đụng phạm vi bài học/luyện hôm nay.
- "Kiểm tra nhanh" (`quick-check-plan.ts`, `quick-check-run.ts`) là việc khác (chẩn đoán lỗi,
  không điểm): **không sửa, không dùng lại**, chỉ chạy lại test của nó để chứng minh không đổi.

## Requirements
- Tuỳ chọn mới, vắng mặt thì hành vi cũ nguyên vẹn: `exam?: { tiers, onOutcome }` trong
  `StartPracticeRunOptions`; `playKey` thành không bắt buộc (vắng mặt = không luật chơi lại,
  không dòng "không xu", không ghi lượt chơi trong ngày — làm bao nhiêu đề cũng được).
- Bậc câu = bậc của ô (`tiers[index]`), truyền qua `renderSkillItemStep` → `skillPlan(skillId,
  box, rng, seen, shown, previous, tierOverride?)`. Không đổi cách rút câu tránh lặp.
- Không gợi ý: `skillItemHtml(..., { exam: true })` không vẽ nút gợi ý; `mountSkillItem(...,
  { exam: true })` khi sai chỉ hiện câu chung, không gọi `wrongAnswerFeedback`, không hiện
  "+xu". Kết quả câu đóng dấu `rewardPolicy: 'praise-only'` nên xu/XP bằng 0 ở mọi chỗ đọc
  (ví, màn kết thúc, pop) mà thống kê vẫn ghi như thường.
- Làm lại trong câu giữ luật thẻ bước hiện nay: sai 3 lần ở một bước thì hiện đáp án bước đó,
  câu tính là chưa đúng, 0 điểm. Đúng sau khi sai: qua câu, 0 điểm.
- Màn kết quả dùng chung `term-test-run.ts`: điểm trên 10, 10 vùng với dấu đúng/sai, tối đa
  3 nút "Ôn lại: {vùng} (Bài/Chặng {n})" cho vùng sai đầu tiên, nút "Làm đề khác", nút "Đóng".
  `{n}` là số thật sẽ mở: phase 2/3 truyền hàm `resolveReview(skillId)` nhận **kỹ năng thật bé
  làm sai** và trả số bài/chặng sẽ mở (lớp 1 đã lùi qua chặng khoá trong cùng khối); nhãn nút và
  hành động bấm dùng cùng một số đó. Phase này không biết bài hay chặng nào, chỉ biết kỹ năng sai.
- Chữ tiếng Việt và tiếng Anh trong một namespace mới `term-test-strings.ts` (tên đề
  "Thi thử cuối học kì 1" / "Term 1 practice test", dòng luật,
  "Câu n/10", điểm, ôn lại, làm đề khác, lời khen theo điểm). Tên vùng cũng ở đây, khoá theo
  mã vùng của bảng ô.
- Đóng hộp giữa đề: câu đã làm ghi thống kê như hộp luyện vẫn làm, không hiện điểm. Đóng sau
  câu 10 mà không bấm xem kết quả: như bài học hiện nay, không hiện màn kết quả.

## Architecture
- `src/learning/term-test-plan.ts` (thuần, chạy node): kiểu `TermTestSlot { area, tier, pool }`
  (không còn bài/chặng đại diện của ô), `planTermTest(slots, rng)` rút 1 kỹ năng mỗi ô, loại kỹ
  năng đã rút, trả `{ keys, tiers }`; `scoreOf(outcomes)` và
  `reviewAreas(slots, outcomes, max = 3)` thuần, mỗi mục mang `skillId` thật đã sai để phase 2/3
  ánh xạ sang bài/chặng.
- `src/ui/term-test-run.ts`: `startTermTest({ slots, seed, scope, onReview, onClose, kind })`
  gọi `startPracticeRun` với `exam`, gom `onOutcome` từng câu, xong thì vẽ màn kết quả trong
  cùng hộp; "Làm đề khác" gọi lại chính nó với seed mới (`runStartSeeds.seedFor(scope, seed)`).
- Tách file trước khi thêm: `renderItem` của `practice-run.ts` sang `practice-run-render.ts`;
  `skillItemHtml` của `daily-skill-item.ts` sang `daily-skill-item-html.ts`. Hai lần tách này
  không đổi hành vi, test cũ phải xanh nguyên.
- CSS màn kết quả và thẻ vào: `src/ui/term-test.css`, nút min-height 56 px, trong khung điện
  thoại 44 px; lưới vùng 2 cột × 5 hàng (điện thoại dọc) / 5 cột × 2 hàng (ngang, iPad).
  Luật cuộn màn kết quả: khung ngang cao ≥ 360 px (740×360, 667×375, 852×393…) không cuộn gì
  cả, lưới 10 vùng cũng không; chỉ khung ngang thấp hơn 360 px và khung dọc ≤ 568 px cao mới cho
  lưới vùng cuộn trong khung của nó (`overflow-y: auto` trên lưới), điểm + nút hành động đứng yên
  trong tầm nhìn. Màn câu hỏi không cuộn ở mọi cỡ.

## Related code files
- Tạo: `src/learning/term-test-plan.ts` (~110 dòng), `src/learning/term-test-plan.test.ts`
  (~150), `src/ui/term-test-run.ts` (~170), `src/ui/term-test-run.test.ts` (~120),
  `src/ui/term-test-strings.ts` (~80), `src/ui/term-test.css` (~90),
  `src/ui/practice-run-render.ts` (~50, tách ra), `src/ui/daily-skill-item-html.ts` (~25,
  tách ra), `src/ui/practice-run-term-test.test.ts` (~150).
- Sửa: `src/ui/practice-run.ts` (200 → tách còn ~165, thêm chế độ kiểm tra ~15 → ~180),
  `src/ui/practice-run-types.ts` (124 → ~145), `src/ui/practice-run-skill-step.ts` (45 → ~60),
  `src/ui/skill-item-plan.ts` (~35 → ~50), `src/ui/daily-skill-item.ts` (198 → tách còn ~183,
  thêm exam ~12 → ~195), `src/ui/replay-pay-gate.ts` (71 → ~83, cổng rỗng cho lượt không
  `playKey`).
- Không sửa: `src/ui/quick-check-*.ts`, `src/learning/quick-check-plan.ts`,
  `src/learning/session-recorder.ts`, `src/quiz/quiz-answer-batch.ts`.

## Implementation Steps
1. Test đỏ: `planTermTest` đủ 10 ô, đúng bậc 5/3/2, không lặp kỹ năng kể cả bể chồng nhau;
   `reviewAreas` tối đa 3, đúng thứ tự ô; điểm = số câu `firstTry`.
2. Tách hai file, chạy test hộp luyện cũ, rồi mới thêm `exam`/`playKey` tuỳ chọn.
3. Test đỏ chế độ kiểm tra: không nút gợi ý trong HTML câu, sai không hiện giải thích, đúng
   không pop xu, kết quả `praise-only`, bậc câu bằng bậc ô dù hộp Leitner là 1 hay 5, ba đề
   liên tiếp không dòng "không xu" và không ghi lượt chơi.
4. Màn kết quả: test HTML với 0, 3 và 10 vùng sai (điểm, dấu vùng, đúng số nút ôn lại), hai
   thứ tiếng.
5. Đo màn kết quả ở mọi cỡ máy (danh sách cỡ chung ở plan.md), tiếng Việt/Anh, 0/3/10 vùng sai:
   đúng luật cuộn ở trên (ngang ≥ 360 px không cuộn, lưới cũng không), nút ≥ 56/44 px;
   test nhãn nút ôn lại ghi đúng số `resolveReview` trả cho kỹ năng sai, không ghi số của ô.
6. Chạy test cũ: `src/ui/practice-run-*.test.ts`, `src/ui/daily-practice-*.test.ts`,
   `src/ui/quick-check-*.test.ts`, `src/learning/quick-check-plan.test.ts`,
   `src/ui/lesson-picker.test.ts`; lint, typecheck, unit, build; e2e spec bị chạm trên desktop.

## Todo list
- [ ] Planner thuần + test
- [ ] Tách `practice-run-render.ts`, `daily-skill-item-html.ts`
- [ ] Chế độ `exam`: bậc ô, không gợi ý, không xu/XP, không luật chơi lại
- [ ] Màn kết quả dùng chung + chữ hai thứ tiếng + CSS
- [ ] Đo mọi cỡ máy, chạy test cũ

## Success Criteria
Một lượt kiểm tra chạy trọn trong hộp luyện bằng test: 10 câu đúng bậc, điểm đúng số câu đúng
ngay, ví không đổi, thống kê có ghi, không gợi ý ở bất cứ câu nào. Không test cũ nào phải sửa.

## Risk Assessment
- Tách file hộp luyện chạm đường đi của luyện hôm nay và ôn theo bài: tách thuần di chuyển,
  test cũ xanh trước khi thêm chế độ mới, hai commit riêng.
- `rewardPolicy: 'praise-only'` vốn của tiếng Anh lớp 3: dùng lại cho đề kiểm tra phải có test
  chứng minh ví, pop và màn kết thúc cùng bằng 0, hộp Leitner vẫn dời.
- Bậc cố định 3 cho bé yếu: câu khó, sai 3 lần hiện đáp án; đó là đề cuối kì, nút ôn lại dẫn
  về bài/chặng của vùng đó.

## Security Considerations
Không gửi gì ra ngoài. Phạm vi đề trước lưu trên máy như `lastRunItems` sẵn có, không vào mã lưu.

## Next steps
Phase 2 và 3 làm song song trên nền phase này, file không trùng nhau.
