# Phase 6: Thêm 30% bài tự viết theo từng phần sách + clip âm thanh

## Context links
- [plan.md](plan.md) · [phase 5](phase-05-look-ex-local-pack-and-review.md) (N theo phần)
- Cách làm PR nội dung: `plans/261206-1000-question-bank-plus-50-percent/english-content-pr-recipe.md`
- Docs: `docs/code-standards.md` ("Adding an English sentence", "Item variety"); clip: `tools/english-audio/generate-clips.mjs`

## Overview
- Ngày: 2026-12-17
- Mô tả: với mỗi phần sách, viết thêm ceil(0,3 × N(phần)) bài **tự viết**, cùng dạng bài, dùng từ và mẫu câu
  của phần đó; mỗi câu mới có clip giọng của game.
- Priority: P2 · Implementation status: done (vòng sửa cuối #356) · Review status: done
- Owner: Muse PR, chia 3 làn theo khối, mỗi làn sở hữu file riêng: Starter–Unit 4 + School Trip 1 + Reading Extra 1;
  Unit 5–8 + School Trip 2 + Reading Extra 2; Unit 9–12 + School Trip 3 + Reading Extra 3 + Bonus.
  Muse không mở sách, không nhận chữ sách; chỉ nhận bảng số (từ đơn, mẫu câu dạng khung, dạng bài, số cần viết).
- Effort: 4d (3 làn song song ~1.5d mỗi làn + soát)

## Key Insights

### Cách đếm +30% (câu hỏi 3)
| | (1) ★ theo phần sách | (2) theo câu hỏi khác nhau mỗi chặng |
|---|---|---|
| Đếm gì | thêm = ceil(0,3 × N(phần)), N = số item gói làm từ phần đó | B(chặng) = số câu hỏi khác nhau (dấu vân tay) gồm cả gói; mục tiêu ceil(1,3 × B) |
| Đo | test đếm số bài tự viết mỗi phần ≥ mục tiêu (số ghim trong test), + báo cáo local đếm N | máy đo lặp thêm chế độ tính gói (file mới `tools/practice/english-repeat-*`), chạy local |
| Ưu | khớp ý anh "dựa trên các phần của sách"; đếm ngay; không cần công cụ mới | đo đúng cái bé thấy |
| Nhược | không đo trực tiếp lặp lại trong lượt | cần công cụ mới; ô có ít lựa chọn thì +30% không đạt được (lần trước +13%/+25%) |
| Công | 0 thêm | +1d |

★ (1): đếm được theo từng phần ngay, đúng ý "theo các phần của sách". Máy đo lặp hiện có vẫn chạy ở phase 7 để chắc không lặp thêm.

### Điểm chính
- Bài nghe của sách không có lời → bài nghe tự viết là nguồn duy nhất cho phần nghe; câu ngắn, clip Kokoro.
- Phần nào có N = 0 (chỉ có thể là trang bài nghe sau 167) thì chưa thêm gì.
- Câu tự viết không được trùng nguyên câu với sách; bài đọc tự viết không được kể lại bài đọc của sách;
  dùng chung mẫu câu của chặng thì được (Q152 = a, 18/12). `pack:check-overlap` chặn câu trùng lúc deploy;
  reviewer soát bài đọc trên máy.
- Bài tự viết đặt trong `src/english/content/look-ex/` theo khối (`look-ex-own-items-block-1..3.ts`), mỗi file < 200 dòng.
- Từ được dùng: `lookExKnownWords(stage)` (giống `lookWbKnownWords`): từ của bài đó và các bài trước.

## Requirements
- Mỗi phần đã quét: số bài tự viết ≥ ceil(0,3 × N), đúng dạng bài của phần, không dạng mới.
  Bài trùng câu máy sinh không tính vào số này, và không viết các dạng luôn trùng máy sinh
  (chọn chữ cái đầu, đánh vần, bảng từ, tìm chữ) (Q153 = a, 18/12).
- Mỗi PR chỉ sửa dòng tổng trong `collect-items.test.ts` và ghi chú cách cộng, tăng đúng bằng số câu mới
  (Q154 = a, 18/12).
- Bài đúng/sai tự viết chỉ khác câu máy sinh ở khung câu thì không tính vào số bài mới;
  viết dạng máy sinh không ra (câu "can", câu chỉ chỗ, câu số nhiều "These are …"),
  hoặc bù bằng bài xếp câu, bài đọc (Q155 = a, 18/12).
- Bài tự viết có từ nằm ngoài phần sách của chặng đó thì không tính vào +30%;
  viết lại bằng từ của phần, hoặc thay bằng bài xếp câu, bài đọc dùng từ của phần (Q157 = a, 18/12).
- Mọi câu mới có clip; `speakable-texts-coverage.test.ts` và `audio-coverage.test.ts` xanh.
- Chạm được trên điện thoại và máy tính bảng (không thêm widget mới thì không cần e2e mới).
- Ghim/golden chỉ tạo lại cho skill bị đổi; sửa dòng test cũ trên main phải có anh duyệt (thêm test mới thì được).
- Không id plan/task/PR/câu hỏi trong comment hay tên test.

## Architecture
```
bảng số phase 2+5 (từ đơn, khung câu, dạng, mục tiêu) ─▶ Muse viết câu ─▶ look-ex-own-items-block-N.ts
   ─▶ kịch bản chặng lấy bài tự viết khi ô chưa có item gói ─▶ generate-clips --book look ─▶ audio-map
```

## Related code files
- Create: `src/english/content/look-ex/look-ex-own-items-block-1.ts`, `-2.ts`, `-3.ts`, `look-ex-known-words.ts`,
  test đếm mục tiêu theo phần `look-ex-own-items-targets.test.ts`, test luật câu.
- Modify: `look-ex-stage-scripts.ts` (nối bài tự viết), clip mp3 + `clips*.json`/`items*.json`/`audio-map*.ts`,
  `tools/english-audio/collect-items.ts` nếu cần gom câu `look-ex`.

## Implementation Steps
1. Reviewer giao mỗi Muse bảng số của khối (không chữ sách) qua inbox.
2. Test đỏ: số bài tự viết mỗi phần ≥ mục tiêu (đỏ vì đang 0).
3. Viết câu theo luật recipe 1–5; test luật (từ đã học, khuôn câu) xanh.
4. Clip: `node tools/english-audio/generate-clips.mjs --book look --venv=/tmp/kk-venv` (venv dựng lại theo recipe).
5. Máy đo lặp cho các chặng `look-ex` trước/sau, ghi vào PR body cùng bảng câu mới.
6. Tác tử soát độc lập: câu tự nhiên, đúng từ đã học, không giống câu sách (người soát cũng không mở sách).

## Todo list
- [x] Giao bảng số cho 3 Muse
- [x] Test đỏ mục tiêu theo phần
- [x] Câu + test luật
- [x] Clip + 2 test phủ clip
- [x] Số đo trước/sau; soát độc lập

## Success Criteria
- Test mục tiêu xanh cho mọi phần đã quét; tổng bài tự viết ≥ ceil(0,3 × tổng N).
- `pack:check-overlap` sạch trên máy reviewer.

## Test plan
- Changed: kho câu `look-ex`, kịch bản chặng, clip. Impacted: chặng `look-ex`, bảng tra clip, `collect-items.test.ts` (ghim tổng số câu).
- Will verify: test mục tiêu, test luật câu, 2 test phủ clip, máy đo lặp cho chặng `look-ex`, e2e chơi hết `look-ex` một lần.
- Deliberately skipped: parity (không đổi màn hình); `pack:check-overlap` trên máy Muse (không có gói) — reviewer chạy.
- Lỗi có thể có: câu dùng từ chưa học → test từ; thiếu clip → test phủ; bài nằm sai phần → test mục tiêu theo phần;
  bài không bao giờ xuất hiện vì ô kịch bản sai kind → máy đo đếm câu hỏi khác nhau tăng.
- TDD: đỏ ở assertion số lượng. Final gate: `npm run typecheck && npm test && npm run lint`, `npx playwright test tests/e2e/english-look-ex`.

## Risk Assessment
- Câu tự viết vô tình trùng câu sách → overlap gate; sửa câu, không sửa gate.
- 3 Muse đụng cùng file kịch bản → mỗi làn chỉ thêm vào file khối của mình; `look-ex-stage-scripts.ts` chỉ một PR nối (PR đầu).

## Security Considerations
- Muse không nhận chữ sách; bảng giao chỉ có từ đơn, khung câu chung (chỉ tên mẫu, không câu đầy đủ), số.

## Next steps
- Phase 7 đo lại toàn sách và cập nhật tài liệu.
