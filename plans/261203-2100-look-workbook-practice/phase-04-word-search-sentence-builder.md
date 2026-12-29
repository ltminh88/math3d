# Phase 4: Tìm chữ (`word-search`) + ghép câu về mình (`sentence-builder`)

## Context links
- Parent: [plan.md](plan.md) (D6, D7) · Depends: Phase 2
- Research: [chạm](research/researcher-02-touch-workbook-ux-report.md)

## Overview
- Date: 2026-12-03
- Description: Hai kind lớn.
  - Tìm chữ trong lưới, dùng ở 6 chặng ôn.
  - Ghép câu về mình bằng thẻ, thay cho phần viết tự do trong vở (có ở 12 bài và chặng Starter).
- Priority: P2
- Implementation status: done (#167) · Review status: done
- Owner: lane A muse-88 · Effort: 2.5d

## Key Insights
- Lưới tìm chữ:
  - tạo bằng seed từ các từ của bài;
  - mặc định 6×6, tối đa 7×7;
  - chỉ có từ nằm ngang (trái sang phải) và dọc (trên xuống dưới), 4–5 từ, mỗi ô ≥ 56 px;
  - chữ lấp chỗ trống không được tình cờ tạo thêm một từ cần tìm.
- Cách chọn từ trong lưới: chạm chữ đầu rồi chạm chữ cuối. Kéo tay là cách phụ;
  `touch-action:none` chỉ đặt trên lưới.
- Ghép câu luôn "đúng" khi điền đủ chỗ trống, nên cần đường thưởng riêng: `reward: 'completion'`
  trong `english-kind-traits`.

## Requirements
- `word-search`:
  - Chọn sai thì rung nhẹ và tính vào `StepMissBudget`.
  - Tìm đủ hết từ là xong.
  - Hai dạng: danh sách từ hiện chữ, hoặc chỉ có hình kèm loa.
- `sentence-builder`:
  - Khung câu có 1–2 chỗ trống, mỗi chỗ có một khay lựa chọn kèm hình.
  - Điền đủ thì đọc to cả câu.
- Thưởng hoàn thành:
  - cố định bằng một câu đúng bậc 1, có tính vào sao chặng;
  - không ghi Leitner, không vào vòng ôn, không vào luyện tập hằng ngày;
  - tối đa 1 vòng mỗi chặng.
- Gói: nhận `word-search` (lưới của vở được phép nằm trong gói). `sentence-builder` không bao giờ vào gói.

## Architecture
```
items/word-search-item.ts + word-search-grid.ts (hàm thuần, có seed)
items/sentence-builder-item.ts
ui/english/{word-search-board,sentence-builder-card}.{ts,css}
english-kind-traits.reward → questionReward / level-run-tally
```

## Related code files
- Create:
  - `src/english/engine/items/{word-search,sentence-builder}-item.ts`
  - `src/english/engine/word-search-grid.ts` (+ test)
  - `src/ui/english/{word-search-board,sentence-builder-card}.{ts,css}`
- Modify:
  - 9 chỗ phải nối khi thêm kind (như Phase 2), `english-kind-traits.ts`
  - recorder Leitner của run, `repeat-report.test.ts`, `pack-leak-scan.ts`

## Implementation Steps
1. Viết test cho lưới trước:
   - từ nằm đúng hướng;
   - không tình cờ có thêm bản sao của từ cần tìm;
   - cùng seed cho ra cùng lưới.
2. Widget tìm chữ: chạm-chạm trước, rồi kéo (Pointer Events). E2E trên tablet dùng `tap()`.
3. Đường thưởng hoàn thành: test số xu cố định, Leitner không đổi, skill không lọt vào vòng ôn.
4. Widget ghép câu, kèm e2e.
5. Nối vào kịch bản: vòng 8 của mỗi bài và 2 vòng trong mỗi chặng ôn. Chạy cổng kiểm, mở PR (`parity-change`).

## Todo list
- [ ] Bộ dựng lưới + test
- [ ] Widget tìm chữ
- [ ] Thưởng hoàn thành + bỏ qua Leitner
- [ ] Widget ghép câu
- [ ] Nối kịch bản; e2e; PR

## Success Criteria
- Bé tìm đủ từ chỉ bằng chạm trên iPad, trang không bị cuộn.
- Ghép câu luôn được thưởng hoàn thành, không làm lệch Leitner.

## Risk Assessment
- Lưới khó với bé → mặc định 6×6 với 4 từ; lưới 7×7 chỉ dùng ở ôn 4–6.

## Security Considerations
- Khung câu không đọc nickname, câu bé ghép không gửi đi đâu.

## Next steps
- Đã hoãn có chủ đích: `color-by-text` và `place-sticker`. Xem lại sau buổi thử 20 phút với người chơi lớp 3.
  Mỗi kind ước khoảng 2–3 ngày.
