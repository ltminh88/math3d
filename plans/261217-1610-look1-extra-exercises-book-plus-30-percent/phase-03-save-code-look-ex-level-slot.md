# Phase 3: Chỗ cho level `look-ex` trong mã lưu (M3D10)

Anh đã chọn phương án (A) (Q144 = a).

## Context links
- [plan.md](plan.md) · Tiền lệ: `plans/261203-2100-look-workbook-practice/phase-00-save-code-m3d9-level-contract.md`
- Code (origin/main): `src/store/save-code-codec.ts` (213 dòng, đã quá 200), `save-code-v8-payload.ts`
  (`M3D8_LEVELS = [...M3D3_LEVELS, 'look-wb']`), `save-code-v9-payload.ts` (nhật ký quà),
  `save-code-pre-look-wb-slot-m3d7-m3d8-fixture.ts`, `delta-validation.ts`, `stage-limits.ts` (`MAX_STAGES = 64`)

## Overview
- Ngày: 2026-12-17
- Mô tả: thêm level `look-ex` vào mã lưu mà máy cũ không âm thầm mất tiến độ. M3D1–M3D9 vẫn nhập y như cũ.
- Priority: P1 trong plan (vùng an toàn dữ liệu, làm trước khung sách)
- Implementation status: done (PR #346) · Review status: done
- Owner: Muse PR (muse-min); reviewer soát. Effort: 1d

## Key Insights
- M3D8 và M3D9 đã lên bản chính. Bộ giải mã từ M3D5 gặp level id lạ thì lặng lẽ bỏ qua → thêm `look-ex`
  thẳng vào `M3D8_LEVELS` là máy cũ mất tiến độ `look-ex` mà không báo. Cần phiên bản mới M3D10.
- Hiện export chỉ ghi M3D9 khi có nhật ký quà, còn lại ghi đúng M3D8 (để máy cũ vẫn nhập được). Giữ cùng
  ý: **chỉ ghi M3D10 khi `look-ex` có sao**; không có thì ghi như hôm nay (M3D8/M3D9).
- 57 chặng `look-ex` (anh chốt Q146 = a) < `MAX_STAGES = 64`.
- `save-code-codec.ts` đã 213 dòng: không được dài thêm → bảng importer/chọn phiên bản tách ra file riêng
  trong commit riêng, không đổi hành vi, trước khi thêm v10.

## Requirements
- `M3D10_LEVELS = [...M3D8_LEVELS, 'look-ex']`; `M3D3_LEVELS`, `M3D8_LEVELS` không đổi.
- M3D10 = mọi trường của M3D9 (kể cả `rl` khi có) + level set mới.
- Máy cũ (regex phiên bản tới 9) gặp M3D10 → báo "phiên bản mới hơn", không nhập nửa vời.
- Mã M3D9 có `look-ex` (do ai đó sửa tay) → bỏ level đó như hành vi lenient hiện tại; có test ghi lại.
- Delta: `look-ex` 57 chặng nhận; 65 chặng từ chối.

## Architecture
```
save-code-version-pick.ts (tách từ codec): chọn 8 | 9 | 10 theo snapshot
save-code-v10-payload.ts: M3D10_LEVELS, snapshotToCompactV10, compactV10ToImport (dựa trên v9 + level set)
save-code-importers.ts (hoặc file đang giữ bảng): thêm 10 → compactV10ToImport
```

## Related code files
- Create: `src/store/save-code-v10-payload.ts`, `src/store/save-code-v10.test.ts`, file tách bảng chọn
  phiên bản, fixture thật M3D9 đã phát hành (đóng băng).
- Modify: `save-code-codec.ts` (chỉ ngắn đi), `save-code-v8-payload.ts` / `v9` nếu phải nhận level set làm
  tham số, `delta-validation.test.ts` (thêm test mới, không sửa dòng cũ).
- Không động: payload v2–v7, các fixture đã đóng băng.

## Implementation Steps
1. Commit tách (không đổi hành vi): đưa phần chọn phiên bản/bảng importer ra khỏi codec. Toàn bộ test mã lưu xanh.
2. Test đỏ trước: export có sao `look-ex` → mã `M3D10-`; round-trip giữ `levelProgress['look-ex'].stageStars`;
   export không có `look-ex` → y hệt mã hôm nay (so chuỗi); fixture M3D2/3/4/6/8/9 nhập ra snapshot y như trước;
   bộ giải mã giả lập cũ gặp M3D10 → lỗi `version`.
3. Thêm payload v10, nối vào bảng, nâng phiên bản tối đa.
4. Test delta cho `look-ex`. Chạy cả nhóm test mã lưu và lưu trữ (vùng an toàn).

## Todo list
- [x] Commit tách codec, không đổi hành vi
- [x] Test đỏ M3D10 + fixture M3D9 thật
- [x] Payload v10, bảng importer
- [x] Test delta; PR

## Success Criteria
- Mọi fixture cũ nhập ra giống hệt (so snapshot sâu); không có sao `look-ex` thì chuỗi export không đổi.
- `save-code-codec.ts` ≤ 213 dòng (không dài thêm); file mới < 200 dòng.

## Test plan
- Changed: mã lưu (thêm phiên bản 10), tách codec. Impacted: nhập/xuất mã lưu, delta đồng bộ.
  Rủi ro: **vùng an toàn** (serialization, dữ liệu lưu) → chạy cả nhóm `src/store/save-code*`,
  `delta-validation*`, `progress-repository*`.
- Will verify: unit test mới (v10) + nhóm test mã lưu hiện có; e2e `stage-migration.spec.ts` một lần.
- Deliberately skipped: parity (không đổi màn hình).

| AC | Test | Mức | Vì sao đủ |
|---|---|---|---|
| Có `look-ex` → M3D10, round-trip | mới `save-code-v10.test.ts` | unit | bắt mất trường hoặc mất level |
| Không có `look-ex` → mã như cũ | mới, so chuỗi | unit | bắt việc máy cũ bị ép nâng cấp |
| Fixture cũ nhập y nguyên | fixture đã có + M3D9 mới | unit | bắt lỗi tách codec |
| Máy cũ gặp M3D10 báo lỗi | mới, regex cũ | unit | bắt mất tiến độ âm thầm |
| 65 chặng bị từ chối | mới trong delta test | unit | biên `MAX_STAGES` |

- TDD: đỏ ở assertion (mã bắt đầu `M3D9-`/`M3D8-` thay vì `M3D10-`).
- While coding: `npx vitest run src/store`. Final gate: `npm run typecheck && npm test && npm run lint`,
  `npx playwright test tests/e2e/stage-migration.spec.ts`.

## Risk Assessment
- Tách codec làm rơi trường `rl`/`ec` (cao × thấp) → test round-trip đủ trường trước khi tách.
- Máy chưa cập nhật PWA không nhập được M3D10: chấp nhận như M3D7/M3D9, chỉ xảy ra khi đã chơi `look-ex`.

## Security Considerations
- Mã lưu không có bí mật; không thêm dữ liệu cá nhân. Không sửa dòng test cũ trên main nếu anh chưa duyệt.

## Next steps
- Phase 4 dùng level `'look-ex'`. Phase 7 cập nhật tài liệu M3D10. Đường lui: revert PR (chưa ai có mã M3D10).
