# Phase 4: Khung sách `look-ex`, mở chặng theo bài LOOK

## Context links
- [plan.md](plan.md) · [phase 3](phase-03-save-code-look-ex-level-slot.md) · Tiền lệ:
  `plans/261203-2100-look-workbook-practice/phase-01-workbook-book-shell-unlock.md`
- Code mẫu (origin/main): `src/levels/look-wb/*` (`look-wb-stage-plan.ts`: 21 chặng, `LOOK_WB_PREREQ`, 2 sao),
  `src/english/english-books.ts`, `src/english/content/look-wb/look-wb-units.ts`, `look-wb-stage-scripts.ts`,
  `src/learning/content-access.ts`, `src/config/level-gate-config.ts`, `src/levels/shared/*` (gate, host strings,
  run result), `src/ui/map-stage-list.ts`, `tools/english-pack/{pack-handler.ts,local-pack-files.ts,build-pack.mjs,check-overlap.mjs,render-pack-function.ts,dummy-pack.ts}`,
  `tools/practice/english-repeat-*`

## Overview
- Ngày: 2026-12-17
- Mô tả: sách thứ tư `look-ex` (level `look-ex`, gói `look-ex`), 20 chặng theo đúng thứ tự sách, mỗi chặng
  có kịch bản vòng theo tiết; mở chặng khi bài LOOK tương ứng đủ 2 sao; cổng vào cạnh cổng vở bài tập.
  Không có gói thì chặng vẫn chơi được bằng nội dung LOOK tự viết đang có.
- Priority: P2 · Implementation status: pending · Review status: pending
- Owner: Muse PR (đề xuất muse-min), có thể chia 2 PR: (a) sách + level + cổng, (b) mã sách trong công cụ gói.
- Effort: 2.5d

## Key Insights

### Phương án chỗ chơi (câu hỏi 2)
| | (A) ★ sách mới `look-ex` | (B) nhét vào chặng LOOK/LOOK-WB cùng bài |
|---|---|---|
| Ưu | Giữ thứ tự sách; anh và bé thấy rõ "sách Extra"; số vòng mỗi lượt có thêm; làm theo đúng mẫu vở bài tập | Gần như không code; không đụng mã lưu |
| Nhược | Cần mã lưu M3D10, khung sách, cổng, e2e, ảnh parity mới | Không thấy thứ tự sách; mỗi lượt không dài thêm, bài gói chỉ xoay vòng vào ô cùng skill+kind; gói `look`/`look-wb` phình to |
| Công | 3.5d (phase 3 + 4) | 0.5d (gán phần → chặng trong phase 5) |

★ (A): anh muốn "làm bài theo sách" — chỉ (A) giữ được thứ tự và nhịp của sách.
Đổi sang (B): bỏ phase 3–4; phase 5 ghi bài vào `pack-look.json`/`pack-look-wb.json` theo chặng của cùng bài;
phase 6 thêm câu tự viết vào kho LOOK/LOOK-WB; phase 7 đo trên chặng LOOK/LOOK-WB.

### Điểm chính
- Số chặng (20) và lý do: mỗi phần sách là một chặng thì ~56 chặng, sát trần 64 và mỗi chặng chỉ 3 trang.
  Gom theo bài như vở bài tập (21 chặng): **Starter (1) + Unit 1–12 (12) + School Trip & Review 1–3 (3) +
  Reading Extra 1–3 (3) + Bonus School Trip & Bonus Reading Extra (1) = 20**, còn dư 44 chỗ.
- Mỗi chặng bài 10 vòng theo thứ tự tiết: L1&2 ×3, L3&4 ×3, L5&6 ×2, L7 ×2. Chặng ôn, Reading Extra, Bonus 8 vòng.
- Mở chặng: như `LOOK_WB_PREREQ`, chặng `look-ex` của Unit n mở khi chặng LOOK đóng Unit n có ≥ 2 sao;
  chặng đã có sao luôn mở; mọi màn đọc qua `stageProgressFor`.
- Dùng lại skill LOOK/`en-lwb-*` (Leitner chung), **không** thêm skill id mới nếu không cần; nếu cần thì chỉ
  nối thêm vào cuối catalog.
- `english-books.ts` `levelId` là union cứng; `content-access.ts` grade3 thêm `'look-ex'`; luyện tập hằng ngày
  loại `look-ex` (gói không vào daily; skill dùng chung nên không đổi gì thêm — có test).
- File sát 200 dòng không được dài thêm: `english-level-scene.ts`, `english-pack-contract.ts`,
  `english-repeat-report-table.ts` (190), `map-stage-list.ts` → tách trước nếu phải sửa.

## Requirements
- `ENGLISH_BOOKS['look-ex']`, `EnglishBookId`, `PackBookId`, `BOOKS`, `PACK_BOOKS` có `look-ex`; handler
  chặn `stage > 20`.
- Cổng `look-ex` trong thế giới 3D cạnh cổng `look-wb`, chỉ hiện khi có ít nhất một chặng mở.
- Chạm được trên điện thoại và máy tính bảng (4 project Playwright, chỉ dùng `tap()`, nút ≥ 44 px).
- Nội dung sách nằm ở chunk tải sau, không vào chunk chính.

## Architecture
```
src/levels/look-ex/ (index, stage-plan, readiness, scene, strings, test-hook) ─┐
src/english/content/look-ex/ (units, stage-scripts, stage-table)               ├─▶ ENGLISH_BOOKS['look-ex'] ─▶ english-level-scene (dùng chung)
src/learning/content-access.ts (grade3)                                       ─┘
tools/english-pack/*: 'look-ex' ─▶ build-pack / check-overlap / emit / leak-scan ─▶ /api/english-pack?book=look-ex
```

## Related code files
- Create: `src/levels/look-ex/*` (theo mẫu `look-wb`), `src/english/content/look-ex/look-ex-units.ts`,
  `look-ex-stage-scripts.ts`, `look-ex-stage-table.ts` + test; e2e `tests/e2e/english-look-ex-*.spec.ts`.
- Modify: `english-books.ts`, `english-types.ts`/`english-core-types.ts`, `content-access.ts`,
  `level-gate-config.ts`, `level-host-strings.ts`, `level-gate-status.ts`, `level-run-result.ts`,
  `visible-level-gates.ts`, `map-stage-list.ts`, công cụ gói ở trên, `tools/practice/english-repeat-*`.

## Implementation Steps
1. Test đỏ: bảng chặng (20, block starts, prereq), `ENGLISH_BOOKS['look-ex'].stages === 20`, quyền grade3/grade1,
   handler từ chối `look-ex` stage 21, daily không lấy `look-ex`.
2. Nội dung khung: units + kịch bản vòng dùng skill và generator sẵn có (chơi được khi không có gói).
3. Level, cổng, chuỗi chữ; e2e: mở cổng bằng chạm, chơi hết chặng 1 trên 4 project.
4. Công cụ gói nhận `look-ex` (dummy pack cho test).
5. Ảnh thay đổi → nhãn `parity-change`, chụp lại ở máy local.

## Todo list
- [ ] Test đỏ bảng chặng, quyền, handler, daily
- [ ] units + kịch bản vòng
- [ ] Level + cổng + e2e chạm
- [ ] Công cụ gói nhận `look-ex`
- [ ] Parity

## Success Criteria
- Chơi hết chặng 1 và chặng Unit 1 không cần gói; chặng Unit 2 khoá khi LOOK chưa đủ 2 sao.
- `curl` tới handler local với `book=look-ex&stage=21` → từ chối.

## Test plan
- Changed: sách mới, level mới, công cụ gói. Impacted: registry level/cổng, quyền nội dung, endpoint gói
  (**vùng an toàn**: chạy cả nhóm `tools/english-pack/*.test.ts`, `src/english/english-pack-contract*.test.ts`,
  `pack-handler*.test.ts`), `english-books.test.ts`, `level-registry.test.ts`.
- Will verify: unit cho bảng chặng/quyền/handler; e2e chạm cổng + chặng 1 (lý do cần trình duyệt: cổng 3D và chạm).
- Deliberately skipped: e2e chơi hết 20 chặng (dùng test kịch bản ở mức unit thay thế).
- Lỗi có thể có: chặng mở sai bài (lệch prereq) → test bảng prereq; grade1 thấy sách → test quyền;
  handler cho stage ngoài biên → test handler; daily kéo skill `look-ex` → test daily.
- TDD: đỏ ở assertion. While coding: `npx vitest run src/levels/look-ex src/english tools/english-pack`.
  Final gate: `npm run typecheck && npm test && npm run lint && npm run build`,
  `npx playwright test tests/e2e/english-look-ex` (4 project).

## Risk Assessment
- Kind nối thiếu chỗ → `english-kind-traits` là `Record`, trình biên dịch báo.
- Thêm 20 chặng làm bé kiếm xu nhanh hơn → xem lại giá cửa hàng như lần vở bài tập (ghi vào phase 7).

## Security Considerations
- Endpoint gói: giữ so passphrase timing-safe, `no-store`; không log nội dung gói.

## Next steps
- Phase 5 dựng `pack-look-ex.json`. Đường lui: ẩn cổng `look-ex` (cờ trong `level-gate-config`) mà không xoá tiến độ.
