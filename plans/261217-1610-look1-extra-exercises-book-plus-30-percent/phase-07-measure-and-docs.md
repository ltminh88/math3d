# Phase 7: Đo lại và cập nhật tài liệu

## Context links
- [plan.md](plan.md) · [phase 5](phase-05-look-ex-local-pack-and-review.md) · [phase 6](phase-06-own-items-plus-30-percent-and-clips.md)
- Máy đo: `tools/practice/english-repeat-report.test.ts` (`REPEAT_REPORT=1`), `english-repeat-report-table.ts` (190 dòng)
- Docs: `docs/code-standards.md` (English), `docs/system-architecture.md` (English layer), `docs/deployment-guide.md`
  (clip, gói), `docs/project-roadmap.md`, changelog viết tay trong `docs/` nếu có

## Overview
- Ngày: 2026-12-17
- Mô tả: (a) reviewer đếm local N(phần) và bài tự viết theo phần, ghi bảng số "trước/sau" theo từng phần sách
  (luật đối chiếu sách); (b) Muse cập nhật máy đo lặp để có sách `look-ex` và chạy cho cả 4 sách;
  (c) tài liệu: sách thứ tư, M3D10, gói `look-ex`, cách đếm +30%.
- Priority: P2 · Implementation status: done (#359, #360) · Review status: done
- Owner: Muse PR (đề xuất muse-sun) cho máy đo + docs; reviewer làm bảng đếm gói local (Q147 = a). Effort: 1d

## Key Insights
- Máy đo hiện không tính gói, nên chỉ dùng để chắc "không lặp trong lượt" và "≤ 10% lặp so 5 lượt trước" trên `look-ex`.
- `english-repeat-report-table.ts` 190 dòng: thêm `look-ex` phải không làm file quá 200 → tách bảng sách ra file riêng trước.
- Thêm 57 chặng có thưởng → ghi một dòng vào roadmap: xem lại giá cửa hàng (như vở bài tập).

## Requirements
- `reports/reviewer-04-plus-30-percent-by-section.md`: phần | N | mục tiêu | bài tự viết | đạt? — chỉ số.
- Báo cáo máy đo `reports/english-repeat-after.*` có 4 sách; `look-ex`: 0 lặp tránh được trong lượt.
- Docs: "three books" → bốn sách; M3D10; `look-ex` trong danh sách gói và lệnh deploy; cách đếm +30% theo phần;
  luật bài nghe (không dùng âm thanh của nhà xuất bản).

## Architecture
```
pack-look-ex.json + src/english/content/look-ex/* ─▶ script đếm local ─▶ bảng số theo phần (reports/)
ENGLISH_BOOKS (4 sách) ─▶ english-repeat-report ─▶ reports/english-repeat-after.md|json
```

## Related code files
- Modify: `tools/practice/english-repeat-report-table.ts` (tách trước), `english-repeat-run-simulator.ts`,
  `last-run-overlap-table.ts` nếu liệt kê sách; docs ở trên.
- Create: file bảng sách cho máy đo (tách), báo cáo số trong plan.

## Implementation Steps
1. Commit tách bảng sách của máy đo (không đổi kết quả: chạy báo cáo, so JSON trước/sau).
2. Test đỏ: báo cáo có dòng `look-ex` cho 57 chặng. Thêm `look-ex`, chạy `REPEAT_REPORT=1 npx vitest run tools/practice/english-repeat-report.test.ts`.
3. Reviewer: đếm local, ghi bảng +30% theo phần.
4. Docs + roadmap + changelog.

## Todo list
- [x] Tách bảng sách máy đo
- [x] Máy đo có `look-ex`, báo cáo mới
- [x] Bảng +30% theo phần
- [x] Docs, roadmap, changelog

## Success Criteria
- Mọi phần có bài từ sách đều "đạt".
- Báo cáo máy đo CEC/LOOK/look-wb không đổi số so với trước (bảo đảm không làm hỏng sách cũ).

## Test plan
- Changed: công cụ đo, docs. Impacted: báo cáo đo của 3 sách cũ.
- Will verify: so JSON báo cáo trước/sau cho 3 sách cũ (phải giống hệt); test máy đo có `look-ex`.
- Deliberately skipped: e2e (không đổi game).
- Lỗi có thể có: tách bảng làm đổi seed → số sách cũ đổi → so JSON bắt được.
- Final gate: `npm run typecheck && npm test && npm run lint`.

## Risk Assessment
- Docs lọt câu sách → reviewer grep như phase 2 trước khi merge.

## Security Considerations
- Báo cáo commit chỉ có số. Không mô tả nội dung trang sách.

## Next steps
- Phase 8 deploy.
