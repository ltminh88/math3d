# Phase 6: Âm thanh, parity, tài liệu

## Context links
- Parent: [plan.md](plan.md) · Depends: Phase 3, 4, 5
- Tool: `tools/english-audio/generate-clips.mjs`; tài liệu: `docs/code-standards.md`, `docs/system-architecture.md`

## Overview
- Date: 2026-12-03
- Description:
  - Thu âm clip cho các câu mới tự viết.
  - Chụp lại parity.
  - Cập nhật tài liệu: sách thứ ba, M3D9, luật mở chặng, các kind mới, thưởng hoàn thành.
- Priority: P2
- Implementation status: partial (clip #172, tài liệu; còn kiểm parity widget vở bài tập) · Review status: pending
- Owner: lane A muse-88 (clip) + reviewer (parity, tài liệu) · Effort: 1d

## Key Insights
- Câu nào giống hệt câu đã có thì dùng lại clip cũ theo hash.
- Book `look-wb` dùng map âm thanh của Look.
- Câu trong gói đọc bằng Web Speech.

## Requirements
- Clip dùng giọng `af_heart`, tốc độ 0.9, không đưa vào precache.
- Chụp parity cho home (có thêm thẻ thứ ba) và 4 widget mới.
- Tài liệu khớp với code.

## Architecture
- Không đổi kiến trúc.

## Related code files
- Modify:
  - `generate-clips.mjs`, `audio-map-look.ts`
  - `public/english-audio/look/*.mp3`, `AUDIO-CREDITS.md`
  - `docs/*`, ảnh parity

## Implementation Steps
1. Sinh clip, kèm test kiểm mọi câu tự viết đều có clip.
2. Chụp lại parity (`parity-change`).
3. Cập nhật tài liệu.

## Todo list
- [ ] Clip + test
- [ ] Parity
- [ ] Docs

## Success Criteria
- Không câu tự viết nào phải đọc bằng giọng máy. Tài liệu khớp với code.

## Risk Assessment
- Repo nặng thêm vì mp3 → dùng lại clip theo hash; ước khoảng 250 clip nhỏ.

## Security Considerations
- Tài liệu không chép câu của vở, không ghi mật khẩu.

## Next steps
- Buổi thử 20 phút với Minh Vũ, rồi quyết định có làm tô màu và dán hình hay không.
