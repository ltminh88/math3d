---
title: "Trạng thái trao quà thật + mã PIN phụ huynh"
description: "Mỗi lần đổi quà thật có nhật ký riêng từng bé với 3 trạng thái Chờ trao → Đã trao → Đã dùng xong; phụ huynh xác nhận từng bước bằng mã PIN 4 số; nhật ký đi theo mã lưu M3D9."
status: completed
priority: P2
effort: 8h
branch: main
tags: [shop, real-rewards, parent-pin, save-code]
created: 2026-12-05
---

# Trạng thái trao quà thật + mã PIN phụ huynh

Theo phương án A của `reports/brainstorm-01-reward-delivery-status.md`, cộng thêm 3 quyết định của anh:
mã lưu mang nhật ký (Q20), nút "Quên mã PIN" trong app có để dấu vết (Q21), cả hai bé đều dùng (Q22).

## Quyết định đã chốt (không bàn lại)
- **Mã PIN 4 số** dùng chung cho cả máy, lưu dạng băm (FNV-1a lặp nhiều vòng + salt, không dùng `crypto.subtle` vì phải chạy được qua http trong mạng LAN). Không nhận PIN dễ đoán (0000, 1234, 4 số giống nhau, dãy liên tiếp).
- Sai 5 lần liền → khoá 60 giây, mốc khoá lưu xuống settings (tải lại trang vẫn bị khoá). Đổi PIN phải nhập PIN cũ.
- **3 trạng thái**: Chờ trao → Đã trao → Đã dùng xong. Mỗi lần chỉ tiến 1 bậc, bước nào cũng hỏi PIN; đổi trạng thái chạy transaction riêng và đọc lại dòng trong transaction.
- Giới hạn **1 món mỗi tuần** giữ nguyên, không phụ thuộc trạng thái.
- Nhật ký `reward-log:{profileId}` trong meta, tối đa 52 dòng mới nhất. Lần mua cũ (bản ghi tuần có `rewardId` + `at`, chưa có nhật ký) hiện là "Chờ trao".
- Mã lưu: nhật ký rỗng → vẫn ghi **M3D8** (giữ nguyên từng byte); có nhật ký → **M3D9**. Mã cũ vẫn nhập được; app cũ gặp M3D9 báo lỗi phiên bản, không hỏng dữ liệu.
- Nhập mã tạo id hồ sơ mới → gộp nhật ký cũ trên máy với nhật ký trong mã (khử trùng theo `entryId`, trạng thái cao hơn thắng, giữ 52 dòng mới nhất).
- Không đồng bộ Supabase.

## Phases
| Phase | Name | Status |
|-------|------|--------|
| 1 | [PR1 — Nhật ký quà, trạng thái, mã lưu M3D9, gộp khi nhập mã (tầng dữ liệu + unit test)](phase-01-reward-log-data-and-save-code.md) | completed |
| 2 | [PR2 — Mã PIN phụ huynh, thẻ quà, lịch sử, bàn phím số, e2e](phase-02-parent-pin-and-gift-ui.md) | completed |

Không cần phase 3: tài liệu (`docs/code-standards.md`, `docs/recovery-notes.md`) cập nhật ngay trong PR tương ứng.

## Phụ thuộc chính
- Phase 2 cần API store của phase 1 (`advanceRewardEntry`, `snapshot.rewardLog`) → PR1 merge trước.
- PR1 chạm vùng an toàn: **định dạng mã lưu (serialization)** và **ghi/gộp dữ liệu khi nhập mã** → chạy trọn nhóm test save-code + store.
- PR2 chạm vùng an toàn: **mã PIN (bí mật, khoá sai)** → chạy trọn nhóm test PIN + e2e cửa hàng.
- File gần chạm 200 dòng (`save-schema.ts` 199, `save-code-codec.ts` 199, `game-store.ts` 302, `progress-repository.ts` 209, `shop-panel.ts` 184): logic mới đặt ở file riêng, file cũ chỉ thêm vài dòng nối.

## Ngoài phạm vi
- Đồng bộ nhật ký lên Supabase; đổi luật mỗi tuần 1 món; luật quà riêng cho bé lớp 1.

## Câu hỏi còn mở
Xem cuối từng phase (mục "Câu hỏi còn mở").
