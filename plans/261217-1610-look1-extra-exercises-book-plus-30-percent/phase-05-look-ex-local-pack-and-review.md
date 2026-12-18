# Phase 5: Gói sách Extra (`pack-look-ex.json`) + soát nội dung độc lập

## Context links
- [plan.md](plan.md) · [phase 2](phase-02-section-coverage-table.md) · [phase 4](phase-04-look-ex-book-shell-and-unlock.md)
- Tiền lệ: `plans/261207-2100-english-book-pack-build/phase-05-look-wb-pack.md`, `phase-06-independent-content-review.md`
- Công cụ trên máy: `.english-pack/work/scripts/` (`crop-lib.mjs`, `crop_lib.py`, `find_tiles.py`, `pack-dsl.mjs`,
  `look-wb-dsl.ts`, `check-look-wb-own-rules.ts`, `leak-detail*.ts`); repo: `tools/english-pack/*`

## Overview
- Ngày: 2026-12-17
- Mô tả: lấy bài của sách theo `look-ex-sections.json` thành item gói (đúng skill + kind với ô kịch bản của
  chặng), cắt hình cần thiết, dựng `.english-pack/pack-look-ex.json`, rồi một tác tử độc lập chỉ đọc soát lại.
  Chốt số N(phần) = số item gói làm từ mỗi phần — mốc để tính +30% ở phase 6.
- Priority: P2 · Implementation status: done (18/12) · Review status: done (soát độc lập 3 vòng)
- Owner: reviewer, máy local (anh chốt Q147 = a, 17/12). Soát: một tác tử chỉ đọc, mới tinh, không thấy lý lẽ của người dựng.
- Effort: 3d

## Key Insights
- Gói chỉ là chữ của sách + hình cắt khi bài bắt buộc cần cảnh gốc; còn lại dùng hình tự vẽ của game (như look-wb, R5).
- **Bài nghe: không làm vào gói.** Sách chỉ in câu hỏi, hình và mã QR; không có lời. Không quét QR, không tải
  âm thanh. Bài nghe chỉ làm ở phase 6 bằng câu tự viết + clip của game, hoặc bỏ. Item gói không có clip
  (đọc bằng giọng trình duyệt), nên item gói dạng nghe cũng không hợp.
- Trang có chữ viết tay của bé: lấy đề từ chữ in; hình cắt phải **không có** nét bút, nhãn tên, ngón tay.
  Không cắt được sạch → dùng hình tự vẽ hoặc bỏ bài.
- Ngân sách: items < 1 MB, hình mỗi chặng < 300 KB, function < 10 MB tổng cho cả 4 gói.
- Unit 4, Reading Extra 1 và Unit 5 L1–L6 lấy từ file thứ 8 (trang 40–59). Trang sau 167 (nếu có) là bài nghe: N = 0.

## Requirements
- Mọi item qua `isEnglishPack()`/`local-pack-validation.ts`; mỗi item khớp đúng một ô kịch bản (skill + kind).
- `npm run pack:check-overlap` (thêm `--book look-ex`) và leak scan sạch.
- Mỗi hình cắt được xem tận mắt; danh sách hình + kết quả soát nằm trên máy.
- Báo cáo commit `reports/reviewer-02-look-ex-pack-counts.md`: chỉ số (item theo chặng × kind, N theo phần, số hình, dung lượng).

## Architecture
```
look-ex-sections.json ─▶ look-ex-src.json (DSL, local) ─▶ crop (local) ─▶ npm run pack:build -- --book look-ex
      ─▶ .english-pack/pack-look-ex.json ─▶ local-pack-validation + check-overlap + leak scan
      ─▶ tác tử soát độc lập (chỉ đọc) ─▶ sửa ─▶ đếm N(phần) ─▶ reports/ (chỉ số)
```

## Related code files
- Không đổi code repo (công cụ gói nhận `look-ex` đã có từ phase 4). Tạo trên máy: `.english-pack/work/look-ex-src.json`,
  `.english-pack/work/look-ex/crops/*`, `.english-pack/pack-look-ex.json`, `.english-pack/work/look-ex-review.md`.
- Tạo trong plan: `reports/reviewer-02-look-ex-pack-counts.md`, `reports/reviewer-03-look-ex-independent-review.md` (chỉ số và mã lỗi, không câu).

## Implementation Steps
1. Viết `look-ex-src.json` theo từng chặng, dùng DSL sẵn có (chép mẫu `look-wb-dsl.ts` nếu cần, file local).
2. Cắt hình bắt buộc; xem từng hình: không nét bút, không tên, không ngón tay.
3. `npm run pack:build -- --book look-ex`; validation; `pack:check-overlap`; leak scan. Giữ đủ ngân sách.
4. Soát độc lập (chỉ đọc): đúng đề với trang sách, đúng đáp án, item khớp ô, hình sạch. Sửa đến khi hết lỗi chặn.
5. Đếm N(phần) và ghi báo cáo số. Chọn (B): bước 1 ghi vào stage của `pack-look.json`/`pack-look-wb.json` theo bài.

## Todo list
- [x] look-ex-src.json theo 57 chặng (mỗi chặng một phần sách)
- [x] Cắt hình, xem từng hình
- [x] Build + validation + overlap + leak scan
- [x] Soát độc lập, sửa
- [x] Báo cáo số N(phần)

## Success Criteria
- Validation, overlap, leak scan đều sạch; mỗi phần đã quét có ≥ 1 item hoặc ghi rõ lý do 0.
- Soát độc lập: 0 lỗi chặn (sai đáp án, hình bẩn, lộ tên).

## Test plan
- Changed: file gói local. Impacted: endpoint gói khi deploy (**vùng an toàn**, kiểm ở phase 8).
- Will verify: `npx vitest run tools/english-pack` với gói thật trên máy; `npm run pack:check-overlap`; xem hình tận mắt.
- Deliberately skipped: e2e với gói thật (để phase 8 chơi thử trên preview).
- Lỗi có thể có: item sai kind/skill nên không bao giờ xuất hiện → validation + đếm item theo ô; đáp án sai → soát độc lập;
  hình còn nét bút → xem tận mắt; câu tự viết trùng nguyên câu với gói → `pack:check-overlap`;
  bài đọc kể lại bài đọc của gói → reviewer soát.

## Risk Assessment
- Chữ viết tay che đề (vừa × cao) → bỏ bài đó, không đoán.
- Gói 4 sách vượt ngân sách function → đo sau build, nén hình.
- Mất `.english-pack/` (chưa có bản sao ngoài máy) → nhắc anh việc sao lưu đang mở trong roadmap.

## Security Considerations
- Không `git add` gì trong `.english-pack/` (`git check-ignore` trước). Passphrase chỉ là biến môi trường trên Vercel, tác tử không đọc.
- Báo cáo commit không có câu, hình, tên bé.

## Kết quả (18/12)
- Gói dựng từ sách 1 240 bài / 57 chặng; trong gói 1 101 bài, 404 hình, 2,74 MB (cả 4 gói 6,37 MB). Số theo chặng:
  [reports/reviewer-02-look-ex-pack-counts.md](reports/reviewer-02-look-ex-pack-counts.md).
- Q156 = a (anh, 18/12): bỏ khỏi gói 129 bài trùng câu tự viết đã có của LOOK; mục tiêu +30% ở phase 6 giữ như đã
  giao (395 bài, tính trên N gốc 1 229). Thêm 10 bài có cụm chữ đã nằm sẵn trong mã game cũng bỏ, để leak scan sạch.
- Soát độc lập 3 vòng, 0 lỗi chặn còn lại: [reports/reviewer-03-look-ex-independent-review.md](reports/reviewer-03-look-ex-independent-review.md).
- Gói Extra để ngoài `.english-pack/` (ở `.english-pack/work/look-ex/`) tới phase 8; lọc lại bằng hai bộ chặn sau khi
  gộp hết bài tự viết của phase 6, rồi mới deploy.

## Next steps
- Phase 6 nhận N(phần).
