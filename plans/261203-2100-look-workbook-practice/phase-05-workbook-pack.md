# Phase 5: Gói vở bài tập (`look-wb`)

## Context links
- Parent: [plan.md](plan.md) (D9) · Depends: Phase 1, Phase 3; server gói (#151)
- Tool: `tools/english-pack/{build-pack.mjs,check-overlap.mjs,pack-leak-scan.ts,local-pack-files.ts}`

## Overview
- Date: 2026-12-03
- Description: Reviewer dựng gói `look-wb` trên máy mình từ bản scan PDF.
  - Xếp item theo đúng ô kịch bản của 21 chặng.
  - Kiểm trùng nội dung và kiểm rò rỉ.
  - Không bao giờ commit gói.
- Priority: P2
- Implementation status: done (#206, #195; gói lên prod theo plan 261207-2100) · Review status: n/a (reviewer làm)
- Owner: reviewer · Effort: 1.5d

## Key Insights
- Gói chỉ **thay** item cùng skill và kind trong từng vòng, không thêm vòng mới. Gói đầy đủ là gói
  có một item cho mỗi ô kịch bản.
- Bìa vở có tên và số điện thoại của bé, không bao giờ cắt.
- Bản scan có nét bút chấm (✓, khoanh tròn, chữ viết tay) trên nhiều trang. Phải soát từng hình cắt;
  nếu cần thì vẽ lại hình sạch, hoặc chỉ dùng phần chữ.
- `sentence-builder` không vào gói.

## Requirements
- File `.english-pack/pack-look-wb.json` có dạng:
  `{version:1, book:'look-wb', stages:{"1".."21":{items, images}}}`.
- Mỗi item có `source:'pack'`, kind khớp với ô kịch bản, hình ghi dạng `img:<id>`.
- Hình là webp, cạnh dài ≤ 480 px, mỗi hình ≤ 60 KB. Mỗi phản hồi ≤ 4.5 MB.
- `.gitignore` thêm `.english-pack-src/` và `.english-pack-crops/`.
- Chạy `check-overlap` hai lần, với `--book look-wb` và `--book look`.

## Architecture
```
English /LOOK-1-Workbook.pdf (chỉ trên máy reviewer)
  → .english-pack-crops/*.webp → .english-pack-src/look-wb.json
  → build-pack.mjs --book look-wb → .english-pack/pack-look-wb.json → hàm gói
```

## Related code files
- Modify: `tools/english-pack/local-pack-files.ts`, `pack-handler.ts`, `check-overlap.mjs`,
  `dummy-pack.ts`, `.gitignore`, kèm test của các tool này
- Không commit: `.english-pack*`, `English /`

## Implementation Steps
1. Cho tool nhận book `look-wb`. Làm gói giả đủ 21 chặng, kiểm thử bằng curl trên bản preview.
2. Cắt hình theo kịch bản (danh sách cắt chỉ ghi số trang, không ghi chữ). Bỏ bìa, soát nét bút.
3. Soạn `look-wb.json`, chạy `build-pack.mjs`.
4. Chạy `check-overlap` hai lần và leak scan trên `dist/`, cả ba phải trả exit 0.
5. Kiểm `git status` sạch. Chỉ deploy khi anh VLM nói "deploy đi"; sau đó chơi thử bằng mật khẩu.

## Todo list
- [ ] Tool + gói giả
- [ ] Cắt hình đã soát
- [ ] JSON 21 chặng
- [ ] Overlap + leak scan
- [ ] Deploy (theo lệnh) + chơi thử

## Success Criteria
- Chạy gói hết 21 chặng không có lỗi contract. Leak scan và overlap đều 0. Repo không có file gói.

## Risk Assessment
- Phản hồi vượt 4.5 MB → giảm chất lượng webp, hoặc tách phần `images` ra phản hồi riêng.

## Security Considerations
- Mật khẩu chỉ nằm trong biến môi trường. Không ảnh bìa, không thông tin cá nhân của bé, không chép
  câu của vở vào repo.

## Next steps
- Phase 6 ghi quy trình vào `docs/` (chỉ mô tả các bước).
