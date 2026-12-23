# Phase 03 — Lượt tiếng Anh tránh câu lượt trước

## Context links
- `research/researcher-01-anti-repeat-machinery.md` §1 (English E2/E3), §4
- `research/researcher-02-small-banks-and-table-shapes.md` §4 (CEC chặng chữ cái)
- `src/ui/english/english-run-round.ts:41-52`, `src/ui/english/english-run.ts:181-186`
- `src/english/engine/fresh-english-item.ts`, `src/english/engine/pack-item-pick.ts` (sau PR #206)
- `src/learning/last-run-items.ts` (phase 02)

## Overview
- Priority: P2 · Status: completed (#219) · Effort: 1 ngày
- Lượt tiếng Anh (CEC, LOOK, look-wb, cả câu trong gói) nối câu lượt trước của cùng chặng vào `seen`.

## Key Insights
- Một vòng tiếng Anh đã rút với `seen = [...stat.seen, ...ctx.shown]` (cả `freshPlannedItem` lẫn `pickPackItem`, cùng luật "chưa thấy, không thì ít gần đây nhất"). Chỉ cần chèn `previous` vào giữa bằng `mergeAvoid`.
- Lượt tiếng Anh chạy qua level host nên phạm vi `${profile}:level:${levelId}:${stage}` của phase 02b dùng lại được — một khoá, không phạm vi riêng.
- Chặng chữ cái CEC (4 từ) và chặng `trace-letter` có kho tí hon → rơi về ít gặp gần đây nhất, máy đo ghi bắt buộc (câu hỏi mở b).
- Chặng look-wb có kịch bản (`scripted-planner`) chơi ô theo thứ tự; vẫn chỉ đổi câu trong ô, không đổi thứ tự ô.
- Bài tiếng Anh trong Luyện tập hôm nay (≤ 2 câu) đi qua `english-daily-item-draw.ts` → được phạm vi `daily` của phase 02a nếu nối thêm `previous` ở đó (một dòng).

## Requirements
- Chức năng: `english-run-round.ts` và `english-daily-item-draw.ts` dùng `mergeAvoid(stat.seen, previous, shown)`; mỗi câu hiện ra (cả câu gói, qua `seenFingerprint`) được `record`.
- Không phi chức năng: kho trống → giống hệt hôm nay; tệp < 200 dòng (`english-run-round.ts` đang 188 → đưa phần ghép `seen` ra hàm nhỏ nếu vượt; `english-run.ts` 336 dòng không thêm gì ngoài việc truyền phiên).

## Architecture
```
english-run start ─► learning.lastRun (phase 02b) ─► previous[]
round: seen' = mergeAvoid(stat.seen, previous, ctx.shown)
       ├─ pickPackItem(slot, seen')     (gói)
       └─ freshPlannedItem(..., seen')  (bộ sinh)
       on show: ctx.shown.push(fp); lastRun.record(fp)
```

## Related code files
- Sửa: `src/ui/english/english-run-round.ts`, `src/ui/english/english-run.ts` (truyền phiên), `src/ui/english/english-daily-item-draw.ts`, `tools/practice/english-repeat-run-simulator.ts`, `tools/practice/english-repeat-report.test.ts` (test mới, không sửa assert cũ)
- Không tạo tệp mới trong `src/` (dùng `last-run-items.ts`).

## Implementation Steps
1. Test đỏ ở giả lập tiếng Anh: chơi lại một chặng LOOK hai lần → trùng lượt trước > 0 hôm nay, phải = 0 khi kho ≥ 2 × phần; chặng chữ cái CEC → ≤ bắt buộc.
2. Test đơn vị cho vòng: `previous` chứa câu gói A, còn câu gói B chưa thấy → chọn B; `previous` rỗng → chọn như cũ.
3. Nối `mergeAvoid` + `record`; truyền phiên từ `english-run.ts`.
4. Nối ở `english-daily-item-draw.ts`.
5. `npm run typecheck`, `npx vitest run src/english src/ui/english tools/practice`, e2e `tests/e2e/english-*.spec.ts` (cả tablet).

## Todo list
- [ ] Test đỏ giả lập + test vòng
- [ ] Nối vòng và gói
- [ ] Nối câu tiếng Anh trong Luyện tập hôm nay
- [ ] e2e tiếng Anh xanh (desktop + tablet)

## Success Criteria
- Máy đo tiếng Anh: mọi chặng trùng lượt trước = 0% khi kho ô ≥ 2 × phần, còn lại ≤ bắt buộc; trong lượt vẫn 0 câu trùng.
- **Scope Contract**
  - Changed: ghép `seen` ở vòng tiếng Anh và câu tiếng Anh hằng ngày; ghi câu đã hiện.
  - Impacted: `pickPackItem`, `freshPlannedItem` (chỉ đổi đầu vào), giả lập tiếng Anh.
  - Will verify: unit vòng; giả lập máy đo (đích); e2e tiếng Anh vì đường rút trong lượt thật đổi.
  - Deliberately skipped: nội dung gói (không mở `.english-pack/`), audio, parity (không có tiếng Anh trong ảnh chuẩn).

## Risk Assessment
- e2e tiếng Anh chơi lại cùng chặng → câu lượt 2 đổi: chỉ sửa theo T41 trong `tests-to-edit.md`.
- `ENGLISH_FRESH_TRIES = 64` đủ cho kho vừa; kho nhỏ thì dùng ít gần đây nhất, không treo.

## Security Considerations
- Không đọc nội dung gói; dấu vân tay gói đã nằm trong `seen` sẵn. Không mạng, không mã lưu.

## Next steps
- Phase 05 đo lại tiếng Anh.
