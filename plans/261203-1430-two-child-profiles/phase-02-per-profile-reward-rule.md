# Phase 2: luật thưởng theo hồ sơ

## Context links
- Parent: [plan.md](plan.md) · Depends: Phase 1 (`learner`)
- Code: `src/learning/scoring.ts` (`questionReward`, `tieredReward`, `traceTier` — #146),
  `src/ui/english/english-run-round.ts`, `english-daily-item.ts`, `practice-run.ts`, sticker book

## Overview
- Priority: P1 · Status: done (#153) · Owner: reviewer · Effort: 0.5d
- người chơi lớp 3 (`grade3`): ở 2 dạng `letter-pick` và `trace-letter` của tiếng Anh → 0 xu, 0 XP, nhưng vẫn
  lời khen + pháo hoa + sticker sao. Mọi chỗ khác và người chơi lớp 1 giữ bậc thưởng #146.

## Key insights
- #146 đã gom thưởng về `questionReward` → thêm một tham số chính sách là đủ, không rải điều kiện.
- Ghi nhận học tập (Leitner, sao chặng) giữ nguyên cho cả hai bé.

## Requirements
- `rewardPolicyFor(learner, itemKind)` → `'full' | 'praise-only'`; `praise-only` ⇒ `{xp:0, coins:0}`.
- UI ở `praise-only`: không pop xu, vẫn lời khen + pháo hoa + sticker sao.
- Áp ở đảo tiếng Anh và luyện tập hằng ngày (item tiếng Anh).

## Related code files
- Modify: `scoring.ts`, `english-run-round.ts`, `english-daily-item.ts`, `practice-run.ts`
- Create: `src/learning/reward-policy.ts` (+ test)

## Implementation steps
1. Test bảng đỏ: (grade3, letter-pick) → 0/0; (grade3, trace-letter) → 0/0; (grade3, match-pairs) → đủ;
   (grade1, letter-pick) → đủ.
2. Nối chính sách vào `questionReward` và hai đường tiếng Anh; HUD = batch = màn kết thúc.
3. e2e tablet: người chơi lớp 3 tập viết đúng → ví không đổi, có pháo hoa; người chơi lớp 1 → ví +5 E.

## Todo
- [x] reward-policy + test
- [x] Nối vào đường đảo tiếng Anh + daily
- [x] e2e hai bé

## Success criteria
- Không chỗ nào khác của người chơi lớp 3 bị giảm thưởng (test hồi quy các đường thưởng #146).

## Risk assessment
- Lệch HUD/commit → một lối vào duy nhất như #146.

## Security considerations
- Không có.

## Next steps
- Sau 1–2 tuần chơi: xem lại giá shop theo tốc độ kiếm xu của từng bé.
