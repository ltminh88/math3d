# Phase E3 — Xoay câu trong gói mật khẩu (1 PR)

## Context links
- `plan.md` · `phase-e2-english-anti-repeat-draw.md`
- `research/researcher-01-english-draw-and-content.md` mục 2

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 0,5 ngày · Phụ thuộc: E2 · Không bị chặn
- Hiện nay câu trong gói được lấy theo thứ tự, lượt nào cũng bắt đầu lại từ câu đầu, nên câu dư không bao giờ hiện ra. Sửa để lượt sau ưu tiên câu bé chưa gặp.

## Key Insights
- Chỗ chọn: `english-run-round.ts:38-47` (`findIndex` câu đầu tiên khớp kỹ năng + dạng + có hình hay không). `usedPack` tạo mới mỗi lượt.
- E2 đã ghi dấu vân tay của câu trong gói vào `seen` → chỉ cần đổi cách chọn, không cần chỗ lưu mới.
- Máy này không có `.english-pack/` nên không đo được gói thật dư bao nhiêu câu; test dùng câu giả tự viết.

## Requirements
1. Trong các câu của gói chưa dùng ở lượt này và khớp ô: chọn câu có dấu vân tay chưa nằm trong `seen` + `shown`; nếu câu nào cũng gặp rồi thì chọn câu lâu nhất chưa gặp.
2. Gói chỉ có đúng một câu khớp → hành vi như cũ.
3. Không có gói → không đổi gì so với E2.
4. Không đưa chữ của gói vào repo, log hay báo cáo.

## Architecture
- `src/english/engine/pack-item-pick.ts` (mới, thuần): `pickPackItem(packItems, usedPack, slot, seen): number` trả vị trí hoặc -1; dùng `englishItemFingerprint`.
- `english-run-round.ts`: thay `findIndex` bằng `pickPackItem`.

## Related code files
Sửa: `src/ui/english/english-run-round.ts:38-47`.
Tạo: `src/english/engine/pack-item-pick.ts`, `pack-item-pick.test.ts`.
Xoá: không.

## Implementation Steps
1. Test đỏ (câu giả tự viết): 3 câu khớp một ô, chơi 3 lượt → mỗi lượt một câu khác; lượt 4 quay về câu lâu nhất; hai ô cùng loại trong một lượt → hai câu khác nhau; câu không khớp kỹ năng hoặc dạng không bao giờ được chọn; gói rỗng → -1.
2. Viết `pickPackItem`, nối vào vòng chơi.
3. Chạy `english-pack-contract*.test.ts`, `tools/english-pack/*.test.ts`, `tests/e2e/english-pack-unlock.spec.ts`.
4. `npm run typecheck`, `npm test`, `npm run lint`.

## Todo list
- [ ] Test đỏ
- [ ] `pickPackItem` + nối
- [ ] Test gói và e2e mở gói
- [ ] Subagent soát độc lập

## Success Criteria
- Với gói giả có 3 câu cho một ô: 3 lượt liền thấy đủ 3 câu.
- Scope Contract — **Changed**: 1 tệp mới, 1 tệp sửa. **Impacted**: lượt chơi tiếng Anh trên máy đã nhập mật khẩu. **Will verify**: unit; test hợp đồng gói; e2e mở gói một lần. **Deliberately skipped**: đo trên gói thật (máy này không có); parity.

## Risk Assessment
- e2e mở gói mong câu đầu tiên của gói ở vòng đầu: với `seen` rỗng vẫn chọn câu đầu tiên → không đổi. Nếu đỏ thì theo T10.

## Security Considerations
- Chỉ so số băm. Test không dùng câu của sách. Không in câu của gói ra log.

## Next steps
- Khi anh thêm câu vào gói (ngoài phạm vi đợt này), câu dư sẽ tự xoay vòng.
