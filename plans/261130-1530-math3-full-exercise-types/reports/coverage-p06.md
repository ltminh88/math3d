# Coverage P06 — Time: "kém", end/start after N minutes, unit conversions (Math plan Phase 6)

Phase: 6 of "Toán 3 đủ dạng bài" (`plans/261130-1530-math3-full-exercise-types/`).
Branch: `reviewer/math3-p06-time`, from `muse-min/math3-p06-time` (steps 1–3 by
muse-min: clock split, "kém" reading/setting + explainer), merged with `main`.
Audit: `research/audit-math-sgk-coverage.md` §1 B66, B67, B69, B79; §3 item 6;
§4 gap 6. Counts and generic type names only, no book sentences, numbers or pictures.

## What this phase adds

- **kem-reading** (`clock-read-5min`, `clock-read-minute`, T2+) and **kem-set**
  (`time-set-clock`, T2+): read a clock at m ≥ 35 as "H giờ kém k", or set the clock
  from that phrase. The passed-hour trap is always offered and has its own explainer.
  (Steps 1–3, muse-min.)
- **end-after** / **start-before** (`clock-elapsed-minutes`, T1+, M5 new forms in the
  existing skill): one clock shows when an everyday activity starts (or ends); the
  child picks the end (or start) time. Eight activities with real windows: cartoon
  (tối, 20–30 phút), lesson (sáng, 35–40), homework (tối, 30–60), football (chiều,
  45–90), nap (trưa 11:30–12:30, 30–60), cooking (chiều, 30–60), car trip home (sáng,
  60–100), school lunch (trưa, 20–30). T1 stays inside the hour (n ≤ 60), T2 crosses
  the hour (n ≤ 60), T3 crosses it with n ≤ 100. Midday (11 → 12) and the face wrap
  (12 → 1) are covered both ways. Traps: wrong way (added instead of subtracting, or
  back) and hour not carried/borrowed (T2+). Form table: duration ×2, end ×1, start ×1.
- **time-unit-convert** (new id, append-only, `entry(..., [t2(66), t2(69)])`, M8):
  giờ↔phút, ngày↔giờ, tuần↔ngày, năm↔tháng; whole numbers, two units per item, every
  number ≤ 200. Forms: to the small unit (T1+), compound to the small unit (T2+, e.g.
  "a tuần b ngày = … ngày"), back to the big unit (T2+). Traps: forgot the small part,
  place-value concatenation ("1 giờ 15 phút = 115 phút"), wrong factor (100 / 10),
  added instead of multiplied.
- **B79 `mixOf` + 66**: the geometry/measurement review now reviews the clock and the
  calendar too.
- **Bug fix found by the new oracle:** the 12-hour near-miss options could show "0:35"
  after 12:30 (and "0:05" after 11:55) — `shiftFace` wrapped onto hour 0. Fixed; a
  regression test over the read skills fails on the old formula.

| Lesson | SGK exercise types (generic, count ≈) | Game forms before | Game forms after |
|---|---|---|---|
| B66 (clock, months, years) | ≈8: read the clock (o'clock/half/5 min/minute), read with "kém", set the clock, 24-hour times, time after/before some minutes, duration between two times, unit conversions of time, calendar (month length, weekday, days between) | 11 time skills: reading (no "kém"), set clock (no "kém"), 24 h, duration only, order, Roman, calendar ×3 | + kem-reading, kem-set, end-after, start-before, time-unit-convert (3 forms) |
| B67 (practise clock + calendar) | ≈4: read and set clocks, time of daily activities, calendar | via mixOf(66) | + all B66 additions (same tier gates) |
| B69 (mixed practice) | ≈5: clock incl. "kém", activity times, unit conversions, money, data | via mixOf(66, 67, 68) | + all B66 additions; time-unit-convert also tagged to B69 |
| B79 (review geometry + measurement) | ≈5 incl. clock/calendar review | geometry + length/mass/volume via mixOf; no time | + mixOf(66): all time skills incl. the new forms |

## What stays open in these lessons

- Time word problems with two steps (activity chains across several durations) — Phase 9.
- Converting with three units in one item (e.g. giờ + phút + giây) — outside M8 on purpose.

## How the forms are gated

- `pickForm` untouched. end/start: T1+ (two rows of four), kem: T2+, convert: T1 one
  row (to-small), T2/T3 three rows.
- Fingerprints (M5): `clock-elapsed-forms.test.ts` — end/start never collide with
  duration items or each other, > 20 distinct per tier; `time-unit-convert-generators.test.ts`
  — the three forms never collide, > 8 distinct each at T2/T3; kem vs plain in
  `clock-generators.test.ts` (step 3).
- Meter (`repeat-report.test.ts`, 2000 draws): clock-elapsed-minutes 529/1123/1385 →
  719/1156/1328 (bars 650/1050/1200); time-set-clock 48/204/817 (bars 48/180/750);
  time-unit-convert 14/123/177 (bars 14/110/160; T1 is curriculum-bound: 14 facts).
  Lesson repeat (forms off): B69 drops to 0.000, so the >2% count goes 18 → 17.

## Seed drift (for the PR body)

`pickForm` now draws once per call at every tier, T1 included, for
`clock-read-5min`, `clock-read-minute`, `time-set-clock` (steps 1–3) and
`clock-elapsed-minutes` (this phase). That draw shifts every draw after it, so for
nearly every seed these four skills produce a different item than on `main`, even
when the legacy form is picked. Old seeds are not preserved on purpose (the Phase 1
picker contract: pinned seeds move in the PR that adds a form). Golden traces stay
byte-identical; no other skill moves.

## Review round (R: review-p06-time.md, all fixed)

- **B1:** a near-miss on the clock-reading skills always got the hour-hand hint, even
  when only the minutes were wrong (this was already on `main` for the plain reads). The hour-hand hint now
  shows only when the picked hour differs; a minutes-only miss gets a minute-hand hint
  (`clockNearMinute` for 5-minute steps, `clockNearMinuteOne` for 1-minute steps).
  Tests: 1:10 → 1:15 never names the hour hand, 1:10 → 2:10 does, and a sweep over
  generated read items (red on the old code).
- **S1:** the "kém" question reads "Đồng hồ chỉ mấy giờ kém mấy phút?".
- **Nit:** "kém" options never offer k ≥ 30 (the :35 reading no longer offers
  "kém 30 phút"); the oracle checks every option.
- **Nit:** football and cooking end by 18:00, so "Buổi chiều" stays true; the oracle
  checks each activity's latest end.
- **Nit:** no option repeats the time on the clock (n = 60 made the hour-slip trap and
  the ±60 near misses equal to the face). The hour-slip trap is skipped at n = 60 and
  the near misses are ±5/10/15; the oracle checks exactly one correct option and no
  option equal to the clock.

## Effect on stars

B66 gains a skill (and B67/B69/B79 reach it through mix), so a child who already had
stars there needs to attempt `time-unit-convert` (and, for B79, the time skills) before
the lesson shows its stars again — the same trade-off accepted in Math P5/P10.

## Samples (12 per form, vi, generated; ✓ = correct, (tag) = trap) — regenerated after the review round

### end-after
1. T1 [đồng hồ 12:10] Buổi trưa, em bé bắt đầu ngủ lúc đồng hồ chỉ như hình bên. Em bé ngủ 30 phút. Hỏi em bé thức dậy lúc mấy giờ? — Giờ kết thúc là: 12:40✓ | 12:35(near-miss) | 12:45(near-miss) | 11:40(wrong-inverse)
2. T1 [đồng hồ 8:05] Buổi sáng, tiết học bắt đầu lúc đồng hồ chỉ như hình bên. Tiết học kéo dài 40 phút. Hỏi tiết học kết thúc lúc mấy giờ? — Giờ kết thúc là: 7:25(wrong-inverse) | 8:45✓ | 8:40(near-miss) | 8:50(near-miss)
3. T1 [đồng hồ 4:00] Buổi chiều, các bạn bắt đầu đá bóng lúc đồng hồ chỉ như hình bên. Các bạn đá bóng trong 45 phút. Hỏi các bạn đá xong lúc mấy giờ? — Giờ kết thúc là: 3:15(wrong-inverse) | 4:45✓ | 4:40(near-miss) | 4:50(near-miss)
4. T1 [đồng hồ 4:00] Buổi chiều, các bạn bắt đầu đá bóng lúc đồng hồ chỉ như hình bên. Các bạn đá bóng trong 45 phút. Hỏi các bạn đá xong lúc mấy giờ? — Giờ kết thúc là: 4:40(near-miss) | 3:15(wrong-inverse) | 4:45✓ | 4:50(near-miss)
5. T2 [đồng hồ 5:00] Buổi chiều, mẹ bắt đầu nấu cơm lúc đồng hồ chỉ như hình bên. Mẹ nấu cơm hết 60 phút. Hỏi mẹ nấu xong lúc mấy giờ? — Giờ kết thúc là: 5:55(near-miss) | 6:05(near-miss) | 6:00✓ | 4:00(wrong-inverse)
6. T2 [đồng hồ 11:35] Buổi trưa, cả lớp bắt đầu ăn trưa lúc đồng hồ chỉ như hình bên. Bữa trưa kéo dài 30 phút. Hỏi cả lớp ăn xong lúc mấy giờ? — Giờ kết thúc là: 12:10(near-miss) | 12:00(near-miss) | 12:05✓ | 11:05(wrong-inverse)
7. T2 [đồng hồ 11:35] Buổi trưa, cả lớp bắt đầu ăn trưa lúc đồng hồ chỉ như hình bên. Bữa trưa kéo dài 30 phút. Hỏi cả lớp ăn xong lúc mấy giờ? — Giờ kết thúc là: 12:10(near-miss) | 12:00(near-miss) | 11:05(wrong-inverse) | 12:05✓
8. T2 [đồng hồ 12:30] Buổi trưa, em bé bắt đầu ngủ lúc đồng hồ chỉ như hình bên. Em bé ngủ 45 phút. Hỏi em bé thức dậy lúc mấy giờ? — Giờ kết thúc là: 11:45(wrong-inverse) | 1:20(near-miss) | 1:15✓ | 12:15(elapsed-hour)
9. T3 [đồng hồ 11:45] Buổi trưa, cả lớp bắt đầu ăn trưa lúc đồng hồ chỉ như hình bên. Bữa trưa kéo dài 30 phút. Hỏi cả lớp ăn xong lúc mấy giờ? — Giờ kết thúc là: 12:20(near-miss) | 12:15✓ | 12:10(near-miss) | 11:15(wrong-inverse)
10. T3 [đồng hồ 4:15] Buổi chiều, các bạn bắt đầu đá bóng lúc đồng hồ chỉ như hình bên. Các bạn đá bóng trong 75 phút. Hỏi các bạn đá xong lúc mấy giờ? — Giờ kết thúc là: 5:35(near-miss) | 4:30(elapsed-hour) | 5:30✓ | 3:00(wrong-inverse)
11. T3 [đồng hồ 7:35] Buổi tối, Nam bắt đầu làm bài tập lúc đồng hồ chỉ như hình bên. Nam làm bài hết 50 phút. Hỏi Nam làm xong lúc mấy giờ? — Giờ kết thúc là: 8:25✓ | 7:25(elapsed-hour) | 8:30(near-miss) | 6:45(wrong-inverse)
12. T3 [đồng hồ 4:55] Buổi chiều, mẹ bắt đầu nấu cơm lúc đồng hồ chỉ như hình bên. Mẹ nấu cơm hết 60 phút. Hỏi mẹ nấu xong lúc mấy giờ? — Giờ kết thúc là: 5:55✓ | 3:55(wrong-inverse) | 6:00(near-miss) | 5:50(near-miss)

### start-before
1. T1 [đồng hồ 5:50] Buổi chiều, mẹ nấu cơm xong lúc đồng hồ chỉ như hình bên. Mẹ đã nấu hết 30 phút. Hỏi mẹ bắt đầu nấu lúc mấy giờ? — Giờ bắt đầu là: 6:20(wrong-inverse) | 5:20✓ | 5:25(near-miss) | 5:15(near-miss)
2. T1 [đồng hồ 4:50] Buổi chiều, các bạn đá bóng xong lúc đồng hồ chỉ như hình bên. Các bạn đã đá bóng trong 45 phút. Hỏi các bạn bắt đầu đá lúc mấy giờ? — Giờ bắt đầu là: 4:00(near-miss) | 5:35(wrong-inverse) | 4:05✓ | 4:10(near-miss)
3. T1 [đồng hồ 5:45] Buổi chiều, mẹ nấu cơm xong lúc đồng hồ chỉ như hình bên. Mẹ đã nấu hết 45 phút. Hỏi mẹ bắt đầu nấu lúc mấy giờ? — Giờ bắt đầu là: 4:55(near-miss) | 5:05(near-miss) | 5:00✓ | 6:30(wrong-inverse)
4. T1 [đồng hồ 5:35] Buổi chiều, mẹ nấu cơm xong lúc đồng hồ chỉ như hình bên. Mẹ đã nấu hết 30 phút. Hỏi mẹ bắt đầu nấu lúc mấy giờ? — Giờ bắt đầu là: 6:05(wrong-inverse) | 5:10(near-miss) | 5:00(near-miss) | 5:05✓
5. T2 [đồng hồ 8:25] Buổi sáng, nhà Nam đi ô tô về đến quê lúc đồng hồ chỉ như hình bên. Đường về quê hết 60 phút. Hỏi nhà Nam xuất phát lúc mấy giờ? — Giờ bắt đầu là: 7:20(near-miss) | 9:25(wrong-inverse) | 7:25✓ | 7:30(near-miss)
6. T2 [đồng hồ 7:20] Buổi tối, Mai xem xong phim hoạt hình lúc đồng hồ chỉ như hình bên. Bộ phim dài 25 phút. Hỏi Mai bắt đầu xem phim lúc mấy giờ? — Giờ bắt đầu là: 7:00(near-miss) | 6:55✓ | 7:45(wrong-inverse) | 7:55(elapsed-hour)
7. T2 [đồng hồ 7:00] Buổi tối, Mai xem xong phim hoạt hình lúc đồng hồ chỉ như hình bên. Bộ phim dài 30 phút. Hỏi Mai bắt đầu xem phim lúc mấy giờ? — Giờ bắt đầu là: 6:30✓ | 6:35(near-miss) | 7:30(wrong-inverse) | 6:25(near-miss)
8. T2 [đồng hồ 8:20] Buổi sáng, nhà Nam đi ô tô về đến quê lúc đồng hồ chỉ như hình bên. Đường về quê hết 60 phút. Hỏi nhà Nam xuất phát lúc mấy giờ? — Giờ bắt đầu là: 7:15(near-miss) | 7:25(near-miss) | 9:20(wrong-inverse) | 7:20✓
9. T3 [đồng hồ 8:35] Buổi sáng, nhà Nam đi ô tô về đến quê lúc đồng hồ chỉ như hình bên. Đường về quê hết 80 phút. Hỏi nhà Nam xuất phát lúc mấy giờ? — Giờ bắt đầu là: 8:15(elapsed-hour) | 9:55(wrong-inverse) | 7:15✓ | 7:20(near-miss)
10. T3 [đồng hồ 8:20] Buổi tối, Nam làm xong bài tập lúc đồng hồ chỉ như hình bên. Nam đã làm bài hết 45 phút. Hỏi Nam bắt đầu làm bài lúc mấy giờ? — Giờ bắt đầu là: 7:40(near-miss) | 8:35(elapsed-hour) | 9:05(wrong-inverse) | 7:35✓
11. T3 [đồng hồ 12:00] Buổi trưa, cả lớp ăn trưa xong lúc đồng hồ chỉ như hình bên. Bữa trưa kéo dài 30 phút. Hỏi cả lớp bắt đầu ăn lúc mấy giờ? — Giờ bắt đầu là: 11:25(near-miss) | 12:30(wrong-inverse) | 11:30✓ | 11:35(near-miss)
12. T3 [đồng hồ 6:00] Buổi chiều, mẹ nấu cơm xong lúc đồng hồ chỉ như hình bên. Mẹ đã nấu hết 45 phút. Hỏi mẹ bắt đầu nấu lúc mấy giờ? — Giờ bắt đầu là: 6:45(wrong-inverse) | 5:20(near-miss) | 6:15(elapsed-hour) | 5:15✓

### ToSmall
1. T1 3 tuần = … ngày — Số thích hợp điền vào chỗ chấm là: 21✓ | 28(near-miss) | 10(add-instead-of-times) | 30(wrong-unit)
2. T1 3 ngày = … giờ — Số thích hợp điền vào chỗ chấm là: 30(wrong-unit) | 96(near-miss) | 27(add-instead-of-times) | 72✓
3. T1 1 ngày = … giờ — Số thích hợp điền vào chỗ chấm là: 10(wrong-unit) | 25(add-instead-of-times) | 48(near-miss) | 24✓
4. T1 2 ngày = … giờ — Số thích hợp điền vào chỗ chấm là: 72(near-miss) | 26(add-instead-of-times) | 48✓ | 20(wrong-unit)
5. T2 1 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 61(add-instead-of-times) | 60✓ | 120(near-miss) | 100(wrong-unit)
6. T2 1 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 60✓ | 120(near-miss) | 61(add-instead-of-times) | 100(wrong-unit)
7. T2 7 tuần = … ngày — Số thích hợp điền vào chỗ chấm là: 49✓ | 56(near-miss) | 14(add-instead-of-times) | 70(wrong-unit)
8. T2 1 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 60✓ | 120(near-miss) | 100(wrong-unit) | 61(add-instead-of-times)
9. T3 2 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 120✓ | 62(add-instead-of-times) | 200(wrong-unit) | 180(near-miss)
10. T3 2 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 180(near-miss) | 120✓ | 62(add-instead-of-times) | 200(wrong-unit)
11. T3 1 giờ = … phút — Số thích hợp điền vào chỗ chấm là: 100(wrong-unit) | 61(add-instead-of-times) | 120(near-miss) | 60✓
12. T3 2 năm = … tháng — Số thích hợp điền vào chỗ chấm là: 36(near-miss) | 24✓ | 20(wrong-unit) | 14(add-instead-of-times)

### Compound
1. T2 2 năm 2 tháng = … tháng — Số thích hợp điền vào chỗ chấm là: 24(one-step-only) | 4(add-instead-of-times) | 26✓ | 22(wrong-unit)
2. T2 4 tuần 2 ngày = … ngày — Số thích hợp điền vào chỗ chấm là: 6(add-instead-of-times) | 42(wrong-unit) | 28(one-step-only) | 30✓
3. T2 1 năm 5 tháng = … tháng — Số thích hợp điền vào chỗ chấm là: 12(one-step-only) | 6(add-instead-of-times) | 15(wrong-unit) | 17✓
4. T2 1 giờ 30 phút = … phút — Số thích hợp điền vào chỗ chấm là: 130(wrong-unit) | 60(one-step-only) | 90✓ | 31(add-instead-of-times)
5. T2 1 ngày 12 giờ = … giờ — Số thích hợp điền vào chỗ chấm là: 24(one-step-only) | 112(wrong-unit) | 13(add-instead-of-times) | 36✓
6. T2 2 giờ 20 phút = … phút — Số thích hợp điền vào chỗ chấm là: 140✓ | 141(near-miss) | 120(one-step-only) | 22(add-instead-of-times)
7. T3 3 năm 6 tháng = … tháng — Số thích hợp điền vào chỗ chấm là: 42✓ | 9(add-instead-of-times) | 43(near-miss) | 36(one-step-only)
8. T3 1 ngày 10 giờ = … giờ — Số thích hợp điền vào chỗ chấm là: 24(one-step-only) | 110(wrong-unit) | 11(add-instead-of-times) | 34✓
9. T3 3 năm 1 tháng = … tháng — Số thích hợp điền vào chỗ chấm là: 36(one-step-only) | 37✓ | 4(add-instead-of-times) | 31(wrong-unit)
10. T3 2 tuần 5 ngày = … ngày — Số thích hợp điền vào chỗ chấm là: 14(one-step-only) | 25(wrong-unit) | 7(add-instead-of-times) | 19✓
11. T3 3 ngày 19 giờ = … giờ — Số thích hợp điền vào chỗ chấm là: 91✓ | 92(near-miss) | 72(one-step-only) | 22(add-instead-of-times)
12. T3 3 tuần 5 ngày = … ngày — Số thích hợp điền vào chỗ chấm là: 8(add-instead-of-times) | 21(one-step-only) | 26✓ | 35(wrong-unit)

### ToBig
1. T2 36 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 5(near-miss) | 4(near-miss) | 3✓ | 2(near-miss)
2. T2 180 phút = … giờ — Số thích hợp điền vào chỗ chấm là: 2(near-miss) | 3✓ | 18(wrong-unit) | 4(near-miss)
3. T2 120 phút = … giờ — Số thích hợp điền vào chỗ chấm là: 2✓ | 3(near-miss) | 12(wrong-unit) | 1(near-miss)
4. T2 36 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 2(near-miss) | 5(near-miss) | 4(near-miss) | 3✓
5. T2 24 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 4(near-miss) | 1(near-miss) | 3(near-miss) | 2✓
6. T2 36 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 5(near-miss) | 3✓ | 4(near-miss) | 2(near-miss)
7. T3 24 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 1(near-miss) | 3(near-miss) | 2✓ | 4(near-miss)
8. T3 72 giờ = … ngày — Số thích hợp điền vào chỗ chấm là: 5(near-miss) | 2(near-miss) | 4(near-miss) | 3✓
9. T3 24 tháng = … năm — Số thích hợp điền vào chỗ chấm là: 4(near-miss) | 3(near-miss) | 2✓ | 1(near-miss)
10. T3 72 giờ = … ngày — Số thích hợp điền vào chỗ chấm là: 3✓ | 2(near-miss) | 5(near-miss) | 4(near-miss)
11. T3 49 ngày = … tuần — Số thích hợp điền vào chỗ chấm là: 7✓ | 8(near-miss) | 6(near-miss) | 9(near-miss)
12. T3 56 ngày = … tuần — Số thích hợp điền vào chỗ chấm là: 9(near-miss) | 10(near-miss) | 7(near-miss) | 8✓

### kem-reading
1. T2 [đồng hồ 11:40] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 12 giờ kém 15 phút(near-miss) | 11 giờ kém 20 phút(kem-wrong-hour) | 12 giờ kém 20 phút✓ | 12 giờ kém 25 phút(near-miss)
2. T2 [đồng hồ 9:55] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 11 giờ kém 5 phút(near-miss) | 10 giờ kém 10 phút(near-miss) | 10 giờ kém 5 phút✓ | 9 giờ kém 5 phút(kem-wrong-hour)
3. T2 [đồng hồ 1:55] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 3 giờ kém 5 phút(near-miss) | 2 giờ kém 5 phút✓ | 1 giờ kém 5 phút(kem-wrong-hour) | 2 giờ kém 10 phút(near-miss)
4. T2 [đồng hồ 12:40] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 1 giờ kém 25 phút(near-miss) | 1 giờ kém 15 phút(near-miss) | 1 giờ kém 20 phút✓ | 12 giờ kém 20 phút(kem-wrong-hour)
5. T2 [đồng hồ 2:35] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 3 giờ kém 25 phút✓ | 3 giờ kém 20 phút(near-miss) | 2 giờ kém 25 phút(kem-wrong-hour) | 4 giờ kém 25 phút(near-miss)
6. T2 [đồng hồ 11:40] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 12 giờ kém 25 phút(near-miss) | 12 giờ kém 15 phút(near-miss) | 11 giờ kém 20 phút(kem-wrong-hour) | 12 giờ kém 20 phút✓
7. T3 [đồng hồ 10:35] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 11 giờ kém 20 phút(near-miss) | 10 giờ kém 25 phút(kem-wrong-hour) | 11 giờ kém 25 phút✓ | 12 giờ kém 25 phút(near-miss)
8. T3 [đồng hồ 5:45] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 6 giờ kém 10 phút(near-miss) | 6 giờ kém 20 phút(near-miss) | 5 giờ kém 15 phút(kem-wrong-hour) | 6 giờ kém 15 phút✓
9. T3 [đồng hồ 11:35] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 1 giờ kém 25 phút(near-miss) | 11 giờ kém 25 phút(kem-wrong-hour) | 12 giờ kém 25 phút✓ | 12 giờ kém 20 phút(near-miss)
10. T3 [đồng hồ 12:55] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 1 giờ kém 10 phút(near-miss) | 1 giờ kém 5 phút✓ | 2 giờ kém 5 phút(near-miss) | 12 giờ kém 5 phút(kem-wrong-hour)
11. T3 [đồng hồ 6:40] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 7 giờ kém 15 phút(near-miss) | 7 giờ kém 25 phút(near-miss) | 7 giờ kém 20 phút✓ | 6 giờ kém 20 phút(kem-wrong-hour)
12. T3 [đồng hồ 4:45] Nhìn đồng hồ. — Đồng hồ chỉ mấy giờ kém mấy phút? 5 giờ kém 15 phút✓ | 5 giờ kém 20 phút(near-miss) | 5 giờ kém 10 phút(near-miss) | 4 giờ kém 15 phút(kem-wrong-hour)

### kem-set
1. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 12 giờ kém 20 phút. → 11:40
2. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 10 giờ kém 5 phút. → 9:55
3. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 2 giờ kém 5 phút. → 1:55
4. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 1 giờ kém 20 phút. → 12:40
5. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 3 giờ kém 25 phút. → 2:35
6. T2 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 12 giờ kém 20 phút. → 11:40
7. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 11 giờ kém 21 phút. → 10:39
8. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 6 giờ kém 13 phút. → 5:47
9. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 12 giờ kém 24 phút. → 11:36
10. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 1 giờ kém 2 phút. → 12:58
11. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 7 giờ kém 18 phút. → 6:42
12. T3 Đặt đồng hồ theo giờ cho trước. — Đặt đồng hồ chỉ 5 giờ kém 13 phút. → 4:47
