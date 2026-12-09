---
title: "Hai hồ sơ người chơi: Minh Vũ (lớp 3) và Linh My (lớp 1)"
description: "Màn 'Ai đang chơi?', tiến độ/ví/mã lưu riêng từng bé, luật thưởng và nội dung theo bé, nhân vật bé gái mới"
status: in-progress
priority: P1
effort: 4d
branch: main
tags: [profiles, rewards, english, avatar]
created: 2026-12-03
---

# Hai hồ sơ người chơi

Quyết định của anh VLM (2026-12-03):

| | 👦 Minh Vũ (anh, lớp 3) | 👧 Linh My (em, lớp 1) |
|---|---|---|
| Nhân vật | bé trai hiện tại | bé gái mới (tóc, váy, dáng riêng) |
| Được vào | tất cả: toán, các đảo, đảo tiếng Anh CEC + LOOK | tạm thời **chỉ đảo tiếng Anh, sách CEC** |
| Thưởng | bậc thưởng hiện tại (#146) | bậc thưởng hiện tại (#146) |
| Ngoại lệ | **nghe chữ cái chọn chữ** (letter-pick) và **tập viết chữ** (trace-letter): chỉ lời khen + pháo hoa + sticker sao, 0 xu, 0 XP | không |
| Tiến độ, ví, sticker, mã lưu | riêng | riêng |
| Tiến độ hiện có | giữ nguyên, thuộc Minh Vũ | bắt đầu mới |

Nền có sẵn: CSDL đã theo `profileId`; `Profile` có `kind: 'child'`, `nickname`, `avatarId`,
`picturePasswordHash`; `META_ACTIVE_PROFILE` chọn hồ sơ đang chơi; `active-profile-guard.ts` chặn ghi
nhầm hồ sơ khi đổi tab; `playMode: 'english'` đã có màn chỉ-tiếng-Anh.

## Phases

| # | Phase | Owner | Depends | Effort | Status |
|---|---|---|---|---|---|
| 1 | [Hai hồ sơ + màn "Ai đang chơi?"](phase-01-profile-picker-and-migration.md) | reviewer | — | 1.5d | done (#152; M3D8 #154) |
| 2 | [Luật thưởng theo hồ sơ](phase-02-per-profile-reward-rule.md) | reviewer | 1 | 0.5d | done (#153; sau đó #157, #192) |
| 3 | [Nội dung theo hồ sơ (Linh My chỉ CEC)](phase-03-per-profile-content-gate.md) | reviewer | 1 | 0.75d | done (#153) |
| 4 | [Nhân vật bé gái mới](phase-04-girl-character-model.md) | muse-min | 1 (chỉ cần `avatarId`) | 1.25d | partial: mới đổi màu áo + tóc đuôi ngựa (`characters-milo-avatar.ts`); mô hình riêng (tóc, váy, dáng, điểm gắn đồ) còn mở |

## Ràng buộc chung
- Phần lưu tiến độ là vùng bắt buộc kiểm thử kỹ: test mới phải đỏ trên main, có test chuyển dữ liệu cũ.
- Không mất tiến độ hiện có: dữ liệu cũ → hồ sơ Minh Vũ, kiểm bằng fixture save thật.
- Mã lưu cũ (m3d2…m3d6) vẫn nhập được; mã mới mang tên hồ sơ.
- Không có thông tin cá nhân gửi ra ngoài: tên bé chỉ lưu trên máy.
- Mọi bước chạm được trên iPad (tablet e2e).
