# Phase 8: Bản thử preview có gói, bản chính khi anh viết "deploy đi"

## Context links
- [plan.md](plan.md) · Tiền lệ: `plans/261207-2100-english-book-pack-build/phase-07-preview-deploy-owner-check.md`,
  `phase-08-prod-deploy.md` · `docs/deployment-guide.md` (gói, clip)

## Overview
- Ngày: 2026-12-17
- Mô tả: dựng bản từ main, emit function gói với 4 gói, deploy preview cho anh chơi thử trên iPad/điện thoại;
  chỉ lên bản chính khi anh viết đúng "deploy đi".
- Priority: P2 · Implementation status: done (preview và bản chính 19/12) · Review status: done
- Owner: reviewer, máy local có `.english-pack/` (anh chốt Q147 = a, 17/12); chỉ deploy khi anh viết "deploy đi". Effort: 0.5d

## Key Insights
- Máy không có `.english-pack/` → "packs: none" → endpoint trả 503. Chỉ deploy từ máy này.
- Passphrase là biến `ENGLISH_PACK_PASSPHRASE` trên Vercel; tác tử không đọc, không in.
- Lỗi alias của vercel đã ghi trong memory deploy: kiểm URL sau khi deploy.

## Requirements
- Dòng log emit phải là "packs: cec, look, look-wb, look-ex"; overlap + leak scan sạch.
- Preview: passphrase sai → 401; `look-ex` stage 58 → từ chối; chặng `look-ex` có item gói xuất hiện.
- Bản chính chỉ sau câu "deploy đi" của anh (trên Telegram hoặc trong phiên).

## Architecture
```
main ─▶ npx vite build --outDir .preview/deploy --emptyOutDir ─▶ npm run pack:emit (4 gói)
     ─▶ npx vercel@65.9.0 deploy .preview/deploy --yes --project mathgame   (preview)
     ─▶ anh thử ─▶ "deploy đi" ─▶ cùng lệnh thêm --prod
```

## Related code files
- Không đổi code. `.preview/deploy` không commit.

## Implementation Steps
1. Kéo main mới nhất vào worktree sạch; build; `npm run pack:emit`; xem dòng "packs:".
2. Deploy preview; `curl` kiểm 401 với passphrase sai và từ chối stage 58 (không in passphrase thật).
3. Gửi anh link preview + câu hỏi qua Telegram: chơi thử Unit 1 `look-ex` trên iPad (chạm), kiểm chặng khoá.
4. Chờ "deploy đi" → deploy `--prod`, kiểm lại 401 và cổng `look-ex` trên bản chính.

## Todo list
- [x] Build + emit 4 gói
- [x] Preview + kiểm 401/biên
- [x] Chờ "deploy đi" (Q166, 19/12 19:57; anh nhắn ngay, chưa báo kết quả thử preview)
- [x] Prod + kiểm lại

## Success Criteria
- Preview chạy, anh xác nhận chơi được bằng chạm; prod chỉ sau "deploy đi"; prod trả 401 khi sai passphrase.

## Test plan
- Changed: không code; cấu hình deploy giữ nguyên. Impacted: endpoint gói (**vùng an toàn**).
- Will verify: `curl` 401 + biên stage trên preview và prod; anh chơi thử trên thiết bị thật.
- Deliberately skipped: chạy lại cả bộ test (đã chạy ở cổng cuối của từng PR, cùng commit).
- Lỗi có thể có: emit thiếu `look-ex` → đọc dòng "packs:"; function quá cỡ → emit báo; alias trỏ bản cũ → mở URL kiểm phiên bản.

## Risk Assessment
- Prod lỗi → `vercel rollback` về bản trước (ghi id bản trước khi deploy).

## Security Considerations
- Không in passphrase; không commit `.preview/`; không gửi nội dung gói đi đâu.

## Next steps
- Nếu anh quét thêm trang sau 167: chạy lại phase 1 → 2 → 5 → 6 → 7 → 8 cho phần đó.
