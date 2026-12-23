# Phase E1 — Đo độ lặp thật của tiếng Anh (1 PR, không đổi hành vi)

## Context links
- `plan.md` · `research/researcher-01-english-draw-and-content.md` mục 1 và 6
- Máy đo toán: `tools/practice/repeat-metrics.ts` (`recordRuns`, `REPEAT_SEED`, `REPEAT_WINDOW = 5`)

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 1 ngày · Không bị chặn
- Viết máy đo chạy đúng như một lượt chơi thật (bộ xếp vòng + cách rút câu), cho từng chặng của CEC, LOOK và 3 chặng look-wb đang mở. Ghi số "trước" để E2, E8 so sánh. Game không đổi gì.

## Key Insights
- Máy đo hiện có trong `repeat-report.test.ts:510-700` chỉ đếm kho có bao nhiêu câu khác nhau, chưa mô phỏng một lượt chơi.
- Máy đo và game phải dùng **cùng một dấu vân tay**, nên `englishItemFingerprint` được viết ngay ở phase này (hàm thuần, chưa ai trong game gọi).
- Dấu vân tay = dạng bài + phần bé nhìn thấy + đáp án đúng. Không tính thứ tự các lựa chọn. Bảng chi tiết từng dạng: researcher-01 mục 1.
- Luồng tiếng Anh không sửa `repeat-report.test.ts` / `repeat-run-simulators.ts` (thuộc luồng toán) → dùng tệp mới.

## Requirements
1. `englishItemFingerprint(item): number` — FNV-1a 32 bit trên chữ ký theo dạng, đủ 13 dạng bài tiếng Anh; thiếu dạng nào thì TypeScript báo lỗi (switch đủ nhánh).
2. `simulateEnglishStageRuns(book, stage, runs, draw)`: mỗi lượt tạo bộ xếp vòng như `english-run.ts` (`plannerForUnit` + `createItemPlanner`, `seed = sessionNo`), rút câu bằng hàm `draw` truyền vào, trả danh sách dấu vân tay từng lượt. Tham số `draw` để E2 cắm cách rút mới vào cùng máy đo.
3. Báo cáo cho mỗi chặng: số vòng, số câu trùng trong lượt, tỉ lệ gặp lại so với 5 lượt trước (10 lượt liên tiếp), kho có nhỏ hơn số vòng không.
4. `REPEAT_REPORT=1` thì ghi `reports/english-repeat-before.md` + `.json` vào thư mục kế hoạch này; hai lần chạy cho kết quả giống hệt.
5. Phi chức năng: tệp mới dưới 200 dòng; không sửa tệp nào của game ngoài việc thêm tệp dấu vân tay.

## Architecture
- `src/english/engine/english-item-fingerprint.ts`: `englishItemSignature(item): string` (xuất ra để test đọc được) + `englishItemFingerprint`.
- `tools/practice/english-repeat-run-simulator.ts`: mô phỏng lượt; thống kê giả giống `syntheticStats` (đọc, không sửa).
- `tools/practice/english-repeat-report.test.ts`: test thường + khối ghi báo cáo (bỏ qua nếu không có `REPEAT_REPORT=1`).
- Luồng: chặng → bộ xếp vòng → `draw` → dấu vân tay → `recordRuns` → bảng.

## Related code files
Tạo: `src/english/engine/english-item-fingerprint.ts`, `english-item-fingerprint.test.ts`, `tools/practice/english-repeat-run-simulator.ts`, `tools/practice/english-repeat-report.test.ts`, `reports/english-repeat-before.md|.json` (sinh ra).
Sửa: không. Xoá: không.
Đọc: `src/ui/english/english-run.ts:170-200`, `english-run-round.ts:27-55`, `src/english/english-types.ts`, `src/practice/item-fingerprint.ts:50-58`.

## Implementation Steps
1. Test đỏ cho dấu vân tay: hai câu cùng nội dung khác thứ tự lựa chọn → cùng dấu; khác dạng bài cùng câu → khác dấu; nối cặp cùng bộ từ khác thứ tự → cùng dấu; mỗi dạng có ít nhất một ca.
2. Viết `english-item-fingerprint.ts`.
3. Test đỏ cho máy mô phỏng: cùng hạt giống → cùng kết quả; số vòng mỗi lượt = `unit.rounds`; chặng look-wb chạy theo kịch bản.
4. Viết máy mô phỏng với `draw` mặc định = `generateItem` như hôm nay.
5. Thêm ca kiểm chặng "U1 Câu hỏi" của LOOK hiện có câu trùng trong lượt (ghi lại hiện trạng, E2 sẽ đảo ca này).
6. Chạy `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts`, commit báo cáo.
7. `npm run typecheck`, `npm test`, `npm run lint`.

## Todo list
- [ ] Test đỏ dấu vân tay
- [ ] `english-item-fingerprint.ts`
- [ ] Test đỏ máy mô phỏng
- [ ] Máy mô phỏng + test báo cáo
- [ ] Ghi `english-repeat-before.md`
- [ ] Subagent soát độc lập

## Success Criteria
- Báo cáo có đủ 49 chặng CEC, 52 chặng LOOK, 3 chặng look-wb, chạy hai lần giống hệt.
- Bộ test cũ không đổi một dòng.
- Scope Contract — **Changed**: 4 tệp mới. **Impacted**: không có (chưa ai gọi). **Will verify**: unit cho dấu vân tay và máy mô phỏng; `npm test` một lần ở cổng cuối. **Deliberately skipped**: e2e, parity (game không đổi).

## Risk Assessment
- Máy mô phỏng lệch với game thật → số đo sai. Giảm: gọi đúng `plannerForUnit`, `createItemPlanner`, `generateItem` của game, không viết lại.
- Chạy 104 chặng × 10 lượt chậm → đặt timeout riêng cho khối báo cáo, test thường chỉ chạy vài chặng mẫu.

## Security Considerations
- Báo cáo chỉ chứa số và id chặng. Không đưa câu trong gói mật khẩu vào máy đo (máy đo chạy không có gói).

## Next steps
- E2 dùng `englishItemFingerprint` và cắm cách rút mới vào tham số `draw`.
