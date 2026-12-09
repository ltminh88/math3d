# Phase 4: nhân vật bé gái mới

## Context links
- Parent: [plan.md](plan.md) · Depends: Phase 1 (`avatarId` của hồ sơ)
- Code: `src/world/characters-milo-avatar.ts` (`applyAvatar`: hiện chỉ đổi áo + đuôi ngựa),
  `world.ts` (`setAvatar`), `src/shop/equipped-cosmetics.ts` (gắn đồ theo `CharacterAnchor`)

## Overview
- Priority: P2 · Status: partial (mới đổi màu + tóc đuôi ngựa; mô hình riêng còn mở) · Owner: muse-min (sau Toán P6) · Effort: 1.25d
- Mô hình bé gái riêng (low-poly như bé trai): tóc dài/buộc, váy, dáng nhỏ hơn một chút, khuôn mặt
  riêng; hồ sơ Linh My mặc định bé gái, Minh Vũ bé trai.

## Requirements
- Cùng bộ `CharacterAnchor` (đầu, lưng, tay…) để đồ shop gắn được lên cả hai mô hình.
- Chuyển động (đi, nhảy, vẫy) dùng chung khung xương / animation.
- Hiệu năng iPad: số tam giác và vật liệu không vượt bé trai quá 20%.

## Related code files
- Create: `src/world/characters-girl-model.ts` (+ test dựng mô hình, anchor đủ)
- Modify: `characters-milo-avatar.ts`, `world.ts`

## Implementation steps
1. Test: mô hình bé gái có đủ anchor như bé trai; đổi avatar không rò mesh cũ.
2. Dựng mô hình + vật liệu; gắn thử từng món đồ shop.
3. e2e: chọn Linh My → nhân vật bé gái; parity chụp lại.

## Todo
- [ ] Mô hình + anchor
- [ ] Đồ shop gắn được
- [ ] e2e + parity

## Success criteria
- Anh VLM xem trên iPad thấy rõ là bé gái, đồ shop đeo đúng chỗ.

## Risk assessment
- Đồ shop lệch chỗ trên mô hình mới → test vị trí anchor.

## Security considerations
- Không có.

## Next steps
- Không.
