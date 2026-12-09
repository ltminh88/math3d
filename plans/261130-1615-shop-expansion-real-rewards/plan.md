---
title: "Shop expansion + real-life rewards"
description: "20 new pricier cosmetics (150–1 000 coins) and a 'Phần thưởng thật' shelf (1 per week) without changing old prices."
status: in-progress
priority: P1
effort: 4d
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
| 1 | 20 new cosmetics, 150–1 000 coins | muse-min | — | 2d | done (#129) |
| 2 | Two coins (T toán / E tiếng Anh) + "Phần thưởng thật" shelf paid in E, 1 per week | muse-min | — (stack on 1) | 2d | done (#133; delivery log #173, parent PIN + gift card #174) |
| S8 | Price review after 1–2 weeks of E earning | reviewer | 2 + play data | — | pending (waits for real play data; E rate also changed by #146, #157, #192) |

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

## Decision update 2026-11-30 (author): two coins
- S5 **Two currencies.** Coin **T** (Toán) = today's coins: everything earned in math (quizzes, levels,
  daily math items, lessons, quick check). Coin **E** (English) = everything earned in English
  (island + Look levels incl. first-clear bonus, English daily items, English mode). Each shown as a
  round coin icon with the letter **T** or **E** inside (own SVG, two colours), both in the HUD/shop.
- S6 **Real rewards are paid in E coins only** (prices from S2, in E). Cosmetics stay in T (old and
  new). So English study is the only path to a real reward.
- S7 Migration: the existing balance becomes T (history cannot be split); E starts at 0. Store schema
  gains an `eCoins` field (default 0); save code M3D7 carries it as an OPTIONAL field — M3D7 has not
  shipped to prod yet, so no new version is needed; old codes import with E = 0. delta validation
  caps E like T. Full test suite (safety-critical: store, save code).
- S8 After 1–2 weeks of play, the reviewer checks the real E earning rate and proposes price tweaks
  if 3 000–5 000 E is out of reach or too easy (prices stay in one config file).
