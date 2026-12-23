# Phase 01 — Đo "trùng với lượt trước" + số đo nền

## Context links
- `research/researcher-01-anti-repeat-machinery.md` §3 (máy đo)
- `tools/practice/repeat-metrics.ts` (`recordRuns`, `RunRecord`), `tools/practice/repeat-run-simulators.ts` (`createFreshDraw`, `endRun`)
- `tools/practice/repeat-report.test.ts`, `tools/practice/english-repeat-report.test.ts`, `english-repeat-report-table.ts`, `english-repeat-run-simulator.ts`
- Kế hoạch trước: `plans/261206-1000-question-bank-plus-50-percent/reports/math-remeasure-final.md` (Đích 2)

## Overview
- Priority: P2 · Status: completed (#212) · Effort: 1 ngày
- Thêm một con số mới vào máy đo: **trùng với lượt trước** (cửa sổ 1 lượt). Không đổi hành vi game. Ghi số nền trên main hiện tại.

## Key Insights
- `recordRuns(runs, k)` đã tính `seenInPreviousRuns` cho cửa sổ K; với k = 1 đó chính là số câu trùng với lượt liền trước. Chỉ cần thêm trường và tỉ lệ.
- Máy đo giả lập lượt chơi lại cùng chặng / bài / hôm nay; `createFreshDraw` mô phỏng `seen` theo kỹ năng và `shown` trong lượt — chưa có "lượt gần nhất theo phạm vi". Phase 02 thêm phần đó; phase này chỉ đo.
- Bảng nhân chia: chữ ký câu = `khoá phép + cách hỏi` (`tableFormFingerprint`), nên 3 × 7 và 7 × 3 cùng một chữ ký — khớp quyết định (a).
- Cần cả "mức trùng bắt buộc" theo từng kỹ năng: `max(0, 2 × phần − kho)` với `kho` = số câu khác nhau đếm bằng `countSkill`/pool-count, `phần` = số câu kỹ năng đó chiếm trong lượt.

## Requirements
- Chức năng: `RunRecord.overlapWithLastRun` (số câu khác nhau có trong lượt liền trước) và `forcedOverlap` (mức bắt buộc). Bảng báo cáo toán (bài, hôm nay, màn) và tiếng Anh (chặng) thêm cột "Trùng lượt trước" và "Bắt buộc".
- Báo cáo nền: `reports/last-run-overlap-before.md` (+ `.json`) trong thư mục kế hoạch này, đo trên main sau khi các PR đang bay đã merge. Ghi sha.
- Không phi chức năng: chạy deterministic với `REPEAT_SEED`; chỉ chạy khi `REPEAT_REPORT=1`; thư mục ghi qua `REPEAT_REPORT_DIR` (đã có từ T23).

## Architecture
```
repeat-run-simulators (lượt 1..N cùng phạm vi) ─► recordRuns(runs, k=5)
                                                   ├─ seenInPreviousRuns (cũ)
                                                   └─ overlapWithLastRun (mới, cửa sổ 1)
pool-count (kho / kỹ năng / bậc) + phần trong lượt ─► forcedOverlap
                                                   ─► bảng md + json
```

## Related code files
- Sửa: `tools/practice/repeat-metrics.ts`, `tools/practice/repeat-report.test.ts` (chỉ thêm cột + test mới; tệp đã > 200 dòng → phần bảng mới đặt ở tệp mới), `tools/practice/english-repeat-report-table.ts`
- Tạo: `tools/practice/last-run-overlap-table.ts` (dựng cột và mức bắt buộc), `tools/practice/last-run-overlap.test.ts`
- Không xoá gì.

## Implementation Steps
1. Test đỏ trong `last-run-overlap.test.ts`: ba lượt tay `[a,b]`, `[b,c]`, `[c,d]` → `overlapWithLastRun` = 0, 1, 1; lượt đầu luôn 0; lượt trùng nội bộ không tính hai lần.
2. Thêm trường vào `recordRuns` (một vòng lặp thêm trên lượt trước, không đổi `seenInPreviousRuns`).
3. Hàm `forcedOverlap(pool, share)` + test biên: kho 0, kho = phần, kho = 2 × phần, kho lớn.
4. Cột mới trong bảng toán và tiếng Anh; tỉ lệ = trùng / số câu của lượt, làm tròn 1 chữ số.
5. Chạy `REPEAT_REPORT=1 REPEAT_REPORT_DIR=plans/261207-2230-no-repeat-from-last-run/reports npx vitest run tools/practice` → ghi `last-run-overlap-before.md|json`. Đầu báo cáo: tóm tắt 3 dòng bằng tiếng Việt, top 15 bài/chặng trùng nhiều nhất, các ô kho nhỏ.
6. `npm run typecheck`, `npx vitest run tools/practice`.

## Todo list
- [ ] Test đỏ cho `overlapWithLastRun`
- [ ] Trường mới trong `recordRuns`
- [ ] `forcedOverlap` + test biên
- [ ] Cột mới bảng toán + tiếng Anh
- [ ] Báo cáo nền `last-run-overlap-before.md|json` (ghi sha main)

## Success Criteria
- Test mới xanh; các assert có sẵn của máy đo không đổi (không chạm hàng nào trong `tests-to-edit.md`).
- Báo cáo nền có đủ: mọi bài SGK, Luyện tập hôm nay, mọi chặng màn toán, mọi chặng tiếng Anh; mỗi dòng có trùng %, bắt buộc %.
- **Scope Contract**
  - Changed: `tools/practice/repeat-metrics.ts`, bảng báo cáo, 2 tệp mới.
  - Impacted: mọi test trong `tools/practice/` dùng `recordRuns`.
  - Will verify: unit cho trường mới và `forcedOverlap` (rẻ nhất, bắt được lỗi đếm); `npx vitest run tools/practice` một lần.
  - Deliberately skipped: e2e, parity (không đổi mã game).
- Đích đo được: có số nền cho phase 05 so sánh.

## Risk Assessment
- `repeat-report.test.ts` đã 760 dòng → chỉ thêm import + gọi hàm; logic nằm ở tệp mới.
- Giả lập không khớp game thật (ví dụ hôm nay 15 câu) → đo sau khi PR Q38 merge, ghi sha.

## Security Considerations
- Chỉ là công cụ đo, không chạm dữ liệu của bé, không mạng.

## Next steps
- Phase 02 dùng cột này làm test đỏ ("trùng > bắt buộc" phải về ≤ bắt buộc).
