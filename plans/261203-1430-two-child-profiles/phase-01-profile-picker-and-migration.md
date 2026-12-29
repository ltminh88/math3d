# Phase 1: hai hồ sơ + màn "Ai đang chơi?"

## Context links
- Parent: [plan.md](plan.md)
- Code: `src/store/save-schema.ts` (`Profile`, `newProfile`, `META_ACTIVE_PROFILE`),
  `profile-repository.ts` (`loadOrCreateActiveProfile`), `active-profile-guard.ts`,
  `profile-replacement.ts`, `save-code-codec.ts` (+ fixtures m3d2–m3d6), `legacy-save-import.ts`,
  `src/ui/menu-language-start.ts`, `bootstrap-game.ts`

## Overview
- Priority: P1 · Status: done (#152, #154) · Owner: reviewer · Effort: 1.5d
- Thêm trường `learner: 'grade3' | 'grade1'` vào `Profile`; tạo đúng 2 hồ sơ cố định
  (người chơi lớp 3 / người chơi lớp 1); màn chọn hồ sơ trước menu; đổi hồ sơ = đổi `META_ACTIVE_PROFILE` rồi nạp lại.

## Key insights
- CSDL đã khoá theo `profileId` (wallet, fact stats, level progress) → không cần đổi cấu trúc store.
- `active-profile-guard` đã chặn tab cũ ghi vào hồ sơ vừa bị đổi.
- Hồ sơ đầu tiên hiện là `kind: 'guest'` → nâng lên `child`, `nickname: 'Anh Thử'`, `learner: 'grade3'`.

## Requirements
- Mở game: nếu chưa có 2 hồ sơ → chuyển dữ liệu (hồ sơ đang có = người chơi lớp 3) và tạo người chơi lớp 1 trống
  (`learner: 'grade1'`, `avatarId: 'girl'`, ví 0).
- Màn "Ai đang chơi?": 2 thẻ to (tên + mặt nhân vật), chạm được trên iPad; nhớ lần chọn cuối
  nhưng luôn hiện màn chọn khi mở game; nút "Đổi người chơi" trong cài đặt.
- Đổi hồ sơ: lưu xong mọi ghi đang chờ (`flushProgress`) rồi mới đổi; HUD, ví, sticker, thế giới nạp lại.
- Mã lưu: mã mới gói `learner` + `nickname`; nhập mã cũ → vào hồ sơ đang chọn, `learner` giữ nguyên.
- Đặt lại tiến độ (reset) chỉ xoá hồ sơ đang chơi.

## Architecture
- `save-schema.ts`: `learner?: LearnerKind` (thiếu = 'grade3' khi đọc dữ liệu cũ).
- `profile-roster.ts` (mới): `ensureTwoProfiles(db)` idempotent, `switchActiveProfile(db, id)`.
- `ui/profile-picker.ts` (+ strings): dựng màn chọn, gọi switch, rồi bootstrap như cũ.

## Related code files
- Modify: `save-schema.ts`, `profile-repository.ts`, `save-code-codec.ts`, `bootstrap-game.ts`,
  `menu-language-start.ts`, `settings-dialog.ts`, `hud.ts` (tên lấy từ `nickname`)
- Create: `src/store/profile-roster.ts`, `src/ui/profile-picker.ts`, `profile-picker-strings.ts` (+ tests)

## Implementation steps
1. Test đỏ: dữ liệu cũ (fixture) → 2 hồ sơ, ví/fact/level của hồ sơ cũ thuộc người chơi lớp 3, người chơi lớp 1 trống.
2. `ensureTwoProfiles` + `switchActiveProfile` (idempotent, an toàn khi 2 tab cùng mở).
3. Mã lưu có `learner`; test nhập mã m3d2–m3d6 cũ và mã mới.
4. Màn chọn + nút đổi người chơi; e2e desktop + tablet-portrait: chọn người chơi lớp 1 → ví 0; quay lại
   người chơi lớp 3 → ví cũ còn nguyên.
5. Chụp lại parity (màn đầu đổi).

## Todo
- [ ] Trường `learner` + đọc dữ liệu cũ
- [ ] ensureTwoProfiles / switchActiveProfile + test chuyển dữ liệu
- [ ] Mã lưu theo hồ sơ
- [ ] Màn "Ai đang chơi?" + đổi người chơi
- [ ] e2e 2 hồ sơ tách bạch, parity

## Success criteria
- Mở bản mới trên iPad đang có tiến độ: chọn người chơi lớp 3 thấy đúng xu/XP/sticker cũ.
- người chơi lớp 1 chơi không làm thay đổi bất kỳ số liệu nào của người chơi lớp 3 (test + e2e).

## Risk assessment
- Mất dữ liệu khi chuyển → chuyển trong 1 transaction, không xoá gì, có test fixture thật.
- Tab cũ ghi nhầm → dựa trên `assertActiveProfile` có sẵn, thêm test đổi hồ sơ giữa chừng.

## Security considerations
- Tên bé chỉ ở IndexedDB trên máy; không gửi đi, không vào log, không vào ảnh parity công khai
  (ảnh parity dùng tên giả trong test).

## Next steps
- Phase 2, 3 đọc `learner`; phase 4 đọc `avatarId`.
