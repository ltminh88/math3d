# Phase 0: Mã lưu M3D9 + hợp đồng level `look-wb`

## Context links
- Parent: [plan.md](plan.md) (D1, D2) · Depends: — · Tiền lệ: M3D7 (mở rộng đảo), M3D8 (hồ sơ P1)
- Code: `src/store/save-code-codec.ts`, `save-code-v3-payload.ts` (`M3D3_LEVELS`),
  `save-code-v7-payload.ts`, `save-code-v8-payload.ts`, `delta-validation.ts`

## Overview
- Date: 2026-12-03
- Description: M3D9 mang thêm level `look-wb`. M3D1–M3D8 vẫn nhập y như cũ. Thêm test kiểm delta
  của store cho level mới.
- Priority: P2 (vùng an toàn dữ liệu, làm trước nhất)
- Implementation status: done (#154) · Review status: done
- Owner: reviewer · Effort: 1d

## Key Insights
- Từ M3D5, bộ giải mã gặp level id lạ (nhưng đúng định dạng) thì lặng lẽ bỏ qua. `island` và `look`
  từng được thêm thẳng vào `M3D3_LEVELS`. Làm lại kiểu đó với vở thì máy cũ âm thầm mất tiến độ vở.
- `compactV7ToImport` gắn cứng `LEVEL_SET`: phải tách hàm nhận level set làm tham số, không đổi
  hành vi của v7 và v8.
- `delta-validation.ts` chỉ kiểm `stageStars ≤ 64`. 21 chặng nằm trong giới hạn này.

## Requirements
- `M3D9_LEVELS = [...M3D3_LEVELS, 'look-wb']`. `M3D3_LEVELS` không được sửa: có test so đúng 13 id.
- M3D9 có đủ trường của M3D8 cộng level set mới.
  - Export ghi M3D9: `SAVE_CODE_VERSION = 9`, regex phiên bản `[1-9]`.
  - `DecodedSaveCode` thêm `{ version: 9 }`.
- Mã M3D8 có `look-wb`: bỏ level đó, nhập như cũ (lenient), có test ghi lại hành vi này.
- Delta: `look-wb` có 21 chặng sao thì được nhận; 65 chặng thì bị từ chối.
- File dưới 200 dòng. `save-code-codec.ts` đang 199 dòng, nên tách bảng importer ra file riêng.

## Architecture
```
save-code-v7-payload.ts: compactV7FieldsToImport(raw, levelSet)   (tách, hành vi v7 giữ nguyên)
save-code-v9-payload.ts: M3D9_LEVELS, snapshotToCompactV9, compactV9ToImport
save-code-importers.ts:  bảng version → importer
```

## Related code files
- Create: `src/store/save-code-v9-payload.ts`, `save-code-v9.test.ts`, `save-code-importers.ts`,
  fixture M3D8 thật
- Modify: `save-code-codec.ts`, `save-code-v7-payload.ts`, `save-code-v8-payload.ts`,
  `save-code-v3-payload.ts` (chỉ thêm ghi chú "không sửa"), `delta-validation.test.ts`,
  hộp thoại mã lưu (nếu có chữ "M3D8" viết cứng)
- Không động vào: payload v2–v6

## Implementation Steps
1. Viết test đỏ trước:
   - export ra mã bắt đầu bằng `M3D9-`;
   - mã M3D9 có `look-wb` round-trip đúng;
   - fixture thật M3D2/3/4/6/8 cho ra snapshot y như trước;
   - giả lập bộ giải mã cũ (regex `[1-8]`) nhận M3D9 thì báo lỗi `version`.
2. Tách `compactV7FieldsToImport`. Toàn bộ test v7 và v8 cũ vẫn xanh.
3. Thêm payload v9 và bảng importer, nâng phiên bản.
4. Test delta cho `look-wb`. Chạy đủ cổng kiểm, mở PR.

## Todo list
- [ ] Test đỏ + fixture M3D8 thật
- [ ] Tách hàm v7, thêm v9
- [ ] Bảng importer, codec bản 9
- [ ] Test delta; PR

## Success Criteria
- Mọi fixture cũ nhập ra giống hệt trước (so snapshot sâu).
- Round-trip M3D9 giữ nguyên `levelProgress['look-wb'].stageStars`.
- `M3D3_LEVELS` không đổi.

## Risk Assessment
- iPad chưa cập nhật PWA thì không nhập được M3D9. Chấp nhận như lần M3D7: máy báo "phiên bản mới hơn",
  cập nhật xong là nhập được.
- Tách hàm v7 sai thì mất trường `ec` hoặc `rw`. Test round-trip đủ trường sẽ bắt lỗi này.

## Security Considerations
- Mã lưu không chứa bí mật. Tên bé vẫn nằm ở trường `p` như M3D8, không thêm dữ liệu cá nhân mới.

## Next steps
- Phase 1 dùng `'look-wb'`. Phase 6 cập nhật tài liệu M3D9.
