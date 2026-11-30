---
title: "Shop expansion + real-life rewards"
description: "20 new pricier cosmetics (150–1 000 coins) and a 'Phần thưởng thật' shelf (1 per week) without changing old prices."
status: pending
priority: P1
effort: 3d
branch: main
tags: [shop, rewards, motivation]
created: 2026-11-30
---

# Shop expansion + real-life rewards

Author request 2026-11-30: the child bought every item quickly (31 items, 20–120 coins). Raising
old prices would upset the child, so keep them and add **more, pricier items**, plus **real-life
rewards** the parent honours.

## Phases
| # | Phase | Owner | Depends | Effort | Status |
|---|---|---|---|---|---|
| 1 | 20 new cosmetics, 150–1 000 coins | muse-min | — | 2d | pending |
| 2 | "Phần thưởng thật" shelf, 1 per week | muse-min | — (stack on 1) | 1d | pending |

## Decisions (author, 2026-11-30)
- S1 Old 31 items keep their prices. New items: **20**, priced **150–1 000** in two tiers
  (hiếm 150–400, huyền thoại 500–1 000). Own procedural meshes like the existing builders
  (`src/shop/cosmetic-mesh-builders*.ts`), mix of avatar slots, VLM slots and village décor;
  update the catalog price test (cap 120 → 1 000). Append-only ids; save codes must keep importing.
- S2 Real rewards are **hard-coded** (names + prices in the source, author's choice):
  | id | label (vi) | price |
  |---|---|---|
  | reward-mario-1h | Chơi game Mario 1 giờ | 3 000 |
  | reward-pokemon-game-1h | Chơi game Pokémon 1 giờ | 3 000 |
  | reward-pokemon-coin | Mua 1 xu Pokémon | 4 000 |
  | reward-gift-20k | Một món quà 20 000đ | 3 000 |
  | reward-gift-50k | Một món quà 50 000đ | 4 000 |
  | reward-gift-100k | Một món quà 100 000đ | 5 000 |
  Prices live in ONE config file so the reviewer changes them in a one-line PR when the parent asks
  ("bố mẹ sửa được" = parent tells the reviewer).
- S3 **At most 1 real reward per calendar week** (Mon–Sun, device local time), any of the six;
  no parent code. Buying shows a big "Cho bố mẹ xem nhé!" card with the reward and the date; the
  week's slot then shows "Tuần sau mới đổi tiếp được (còn N ngày)". Purchases are recorded with
  their date (store + save code) so a reinstall/restore cannot reset the weekly limit.
- S4 Coins are spent as today; real rewards are not cosmetics (no equip, no mesh).

## Success criteria
- Old prices unchanged (test pins all 31). 20 new items render on tablet + phone, tests for price
  tiers and append-only ids. Weekly limit unit-tested across week boundaries and time zones of the
  device; e2e on desktop + tablet-portrait for buying an item and a reward. Parity-change label if
  shop shots change.
