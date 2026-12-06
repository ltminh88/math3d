# M5 — Thời gian và phân số: báo cáo người làm

Nhánh `reviewer/m5-time-fractions` (từ `origin/main` 1720bfd9). Chưa push, chưa mở PR.

## Dạng đã xong (rút khỏi `VARIETY_TODO.M5`, `TODO_CEILING` 62 → 57)

| Dạng | Tình huống mới | Tình huống/bậc (T1/T2/T3) | Câu khác nhau (T1/T2/T3, 2000 lần rút) |
|---|---|---|---|
| `clock-read-minute` | 9 việc trong ngày (thức dậy, ăn sáng, đến trường, ra chơi, ăn trưa, đi học về, ăn tối, học bài, đi ngủ): đọc giờ bắt đầu việc trên đồng hồ | 10 / 11 / 11 | 255 / 1058 / 1058 |
| `times-order-digital` | Giờ của ba việc Lan làm trong một ngày (13 việc, khung giờ không chồng nhau) | 2 / 2 / 2 | 1573 / 1999 / 1968 |
| `calendar-weekday` | Sinh nhật Mai; lớp 3A đi tham quan (chỉ thứ Hai–thứ Sáu, tháng 3–5 và 10–12, không 30/4, 1/5) | 3 / 3 / 3 | 761 / 1500 / 979 |
| `calendar-days-between` | Đếm ngược tới sinh nhật Nam; hạt đậu nảy mầm sau 3–10 ngày (T1: 3–7) | 3 / 3 / 3 | 1903 / 1929 / 1929 |
| `fraction-of-set-number` | Cô giáo chia đều kẹo, bút chì, vở, nhãn vở, bút màu cho n bạn (mỗi bạn 2–10; bút chì 2–5) | 2 / 2 / 2 | 111 / 467 / 1282 |

`fraction-pick-picture` đã đạt từ trước, không đụng. `time-unit-convert` T1 giữ trong danh sách miễn (Q34).
Phép tính, khoảng số, đáp án, id dạng không đổi; tình huống mới chỉ hẹp lại khoảng số (giờ trong khung việc, mỗi bạn ≤ 10 món).

## Tệp
- Tách (commit riêng, digest giữ nguyên): `src/time/clock-roman-generators.ts` ← `romanClockHour` từ `clock-read-generators.ts`.
- Mới: `src/time/day-activity-clock-generators.ts`, `src/time/calendar-story-generators.ts`, `src/time/time-strings-extra.ts`, `src/fractions/fraction-share-generators.ts`, `src/fractions/fraction-strings-extra.ts`.
- Sửa: `src/time/clock-read-generators.ts` (`MINUTE_FORMS`), `clock-elapsed-generators.ts` (`ORDER_FORMS`, dùng chung `orderSeqStep`), `calendar-generators.ts` (`WEEKDAY_FORMS`, `BETWEEN_FORMS`), `time-distractors.ts` (`swapped`, `fiveMinMisread` chuyển sang để dùng chung), `time-strings.ts`, `src/fractions/fraction-set-generators.ts` (`SET_NUMBER_FORMS`), `fraction-strings.ts`, `src/practice/wrong-answer-fraction.ts` (`askKFriends` giải thích như `askKParts`).
- Ghim lại digest đúng 5 dạng trong `src/practice/catalog-seed-pins.ts` (T24): `fraction-of-set-number` 2ec91d47, `clock-read-minute` ab62a170, `times-order-digital` 39f989ab, `calendar-weekday` b7a11ffd, `calendar-days-between` c51265f2. Không dạng nào khác đổi digest.
- `tools/practice/variety-floor-lists.ts`: chỉ dòng M5 (`M5: []`). `tools/practice/variety-floor.test.ts`: `TODO_CEILING = 57`.
- Test mới: `src/time/m5-time-realism.test.ts`, `src/time/m5-time-situations.test.ts`, `src/fractions/m5-fraction-realism.test.ts`, `src/fractions/m5-fraction-situations.test.ts`.
- Sửa test có sẵn (T28): `src/fractions/fraction-set-generators.test.ts` thêm một dòng `ORACLE` cho khoá `shareEqualStory` (bảng oracle tra theo khoá chuyện; dòng mới kiểm đáp án y như `setNumberStory`). Không assertion nào bị xoá hay nới.

## Test hợp lý (chặn)
- `m5-time-realism`: 4 dạng × 3 bậc × 2000 hạt giống. Bảng khung giờ riêng của test (không lấy từ mã sinh): giờ mỗi việc phải nằm trong khung thật; chữ "Buổi sáng/trưa/chiều/tối" phải khớp giờ; tham quan đúng ngày đi học, đúng tháng, tránh 30/4 và 1/5; đậu nảy mầm 3–10 ngày; mỗi khoá chuyện mới phải xuất hiện ≥ 30 lần/bậc.
- `m5-fraction-realism`: 3 bậc × 2000 hạt giống: chỉ đồ cô giáo phát (không con vật), n | số đồ, tổng ≤ 45, mỗi bạn ≥ 2 và ≤ trần từng món, câu mở đầu "Cô giáo" (người cho khác người nhận), không "còn lại 0".
- Bằng chứng đỏ khi bỏ trần (rồi khôi phục): bút chì trần 5 → 40, giờ đi ngủ tới 23:30, tháng tham quan cả năm, đậu 3–22 ngày → **14/15 ca đỏ** (ví dụ "Cô giáo có 22 cái bút chì, chia đều cho 2 bạn… expected 11 ≤ 5"; "Hôm nay Lan đi ngủ lúc 22:00…"). Khôi phục → xanh.

## Lệnh và mã thoát
- `npx tsc --noEmit` → 0
- `npm run lint` → 0 (10 cảnh báo có sẵn ở tệp khác; thư mục đã sửa sạch)
- `npx vitest run tools/practice src/practice src/time src/fractions` → 1 lần đầu (2 test hết giờ 5 s khi máy tải 170), các tệp đó chạy lại riêng → 0
- `npx vitest run` (toàn bộ) lần 1 → 1: 13 test hết giờ 5000 ms ở tệp không đụng tới (arithmetic, data, english, geometry, levels…), load average 172; chạy lại đúng 12 tệp đó `--maxWorkers=2` → 0 (49/49). Lần 2 `--maxWorkers=4` → 1: 3465 xanh, 20 hết giờ (cùng kiểu, 15 tệp, load ~70–100, có agent M4 chạy song song); chạy lại đúng 15 tệp đó `--maxWorkers=2` → 0 (70/70). Không có lỗi assertion nào; mọi test M5, variety floor, seed pin đều xanh trong cả hai lần chạy toàn bộ.
- Độ phủ: không đo được (thiếu `@vitest/coverage-v8`).
- Parity không chạy (không đổi giao diện).

## Bảng mẫu (10 câu tiếng Việt mỗi dạng; sinh bằng một test tạm gọi `timeItemForSkill`/`fractionItemForSkill` từ hạt giống 300 trở lên, đã xoá)

### clock-read-minute
| Bậc | Tình huống | Câu → đáp án |
|---|---|---|
| T1 | cũ | Nhìn đồng hồ. (đồng hồ chỉ 4:45) Đồng hồ chỉ mấy giờ? [4:45 / 3:45 / 5:45 / 6:45] → **4:45** |
| T2 | cũ | Nhìn đồng hồ. (10:35) Đồng hồ chỉ mấy giờ kém mấy phút? → **11 giờ kém 25 phút** |
| T3 | cũ | Nhìn đồng hồ. (9:43) Đồng hồ chỉ mấy giờ kém mấy phút? → **10 giờ kém 17 phút** |
| T1 | cũ | Nhìn đồng hồ. (1:10) Đồng hồ chỉ mấy giờ? [3:10 / 12:10 / 1:10 / 2:10] → **1:10** |
| T3 | cũ | Nhìn đồng hồ. (4:58) Đồng hồ chỉ mấy giờ kém mấy phút? → **5 giờ kém 2 phút** |
| T1 | mới | Buổi trưa, cả lớp bắt đầu ăn trưa lúc đồng hồ chỉ như hình bên. Hỏi cả lớp bắt đầu ăn trưa lúc mấy giờ? (11:30) Giờ đúng là: [12:30 / 11:30 / 10:30 / 1:30] → **11:30** |
| T2 | mới | (cùng chuyện ăn trưa, đồng hồ 11:31) [11:26 / 12:31 / 11:36 / 11:31] → **11:31** |
| T3 | mới | Ở trường, giờ ra chơi bắt đầu lúc đồng hồ chỉ như hình bên. Hỏi giờ ra chơi bắt đầu lúc mấy giờ? (9:26) → **9:26** |
| T2 | mới | Buổi sáng, Minh ngồi vào bàn ăn sáng lúc đồng hồ chỉ như hình bên. Hỏi Minh bắt đầu ăn sáng lúc mấy giờ? (6:25) [6:30 / 6:25 / 5:30 / 6:05] → **6:25** |
| T3 | mới | Buổi sáng, Hoa đến trường lúc đồng hồ chỉ như hình bên. Hỏi Hoa đến trường lúc mấy giờ? (7:04) → **7:04** |

### times-order-digital
| Bậc | Tình huống | Câu → đáp án |
|---|---|---|
| T1 | cũ | Có ba giờ: 9:00, 13:00, 19:00. Xếp theo thứ tự từ sớm đến muộn. → **9:00, 13:00, 19:00** |
| T2 | cũ | Có ba giờ: 21:25, 19:50, 15:10. … → **15:10, 19:50, 21:25** |
| T3 | cũ | Có ba giờ: 6:30, 6:50, 6:10. … → **6:10, 6:30, 6:50** |
| T1 | cũ | Có ba giờ: 19:00, 17:00, 13:00. … → **13:00, 17:00, 19:00** |
| T3 | cũ | Có ba giờ: 14:05, 14:35, 14:15. … → **14:05, 14:15, 14:35** |
| T1 | mới | Hôm nay Lan ngủ trưa lúc 12:00, vào lớp lúc 7:00 và tắm lúc 18:00. Xếp các giờ đó theo thứ tự Lan làm từng việc, từ việc làm trước đến việc làm sau: → **7:00, 12:00, 18:00** |
| T2 | mới | Hôm nay Lan tắm lúc 18:00, ăn tối lúc 19:00 và vào lớp lúc 7:25. … → **7:25, 18:00, 19:00** |
| T3 | mới | Hôm nay Lan tan học lúc 16:10, đá bóng lúc 16:50 và vào học buổi chiều lúc 13:55. … → **13:55, 16:10, 16:50** |
| T2 | mới | Hôm nay Lan vào lớp lúc 7:30, ăn sáng lúc 6:25 và ăn trưa lúc 10:55. … → **6:25, 7:30, 10:55** |
| T3 | mới | Hôm nay Lan đi ngủ lúc 21:25, ăn tối lúc 19:00 và làm bài tập lúc 20:05. … → **19:00, 20:05, 21:25** |

### calendar-weekday
| Bậc | Tình huống | Câu → đáp án |
|---|---|---|
| T1 | cũ | Xem tờ lịch tháng 6 năm 2027. Ngày 4 là thứ mấy? → **thứ Sáu** |
| T2 | cũ | Xem tờ lịch tháng 3 năm 2024. Ngày 20 là thứ mấy? → **thứ Tư** |
| T3 | cũ | Xem tờ lịch tháng 3 năm 2024. Ngày 24 là thứ mấy? → **Chủ nhật** |
| T1 | cũ | Xem tờ lịch tháng 2 năm 2026. Ngày 5 là thứ mấy? → **thứ Năm** |
| T3 | cũ | Xem tờ lịch tháng 11 năm 2027. Ngày 29 là thứ mấy? → **thứ Hai** |
| T1 | mới | Lớp 3A đi tham quan vào ngày 5 tháng 5 năm 2025. Xem tờ lịch tháng đó. Hôm lớp 3A đi tham quan là thứ mấy? [thứ Ba / Chủ nhật / thứ Tư / thứ Hai] → **thứ Hai** |
| T2 | mới | Sinh nhật Mai là ngày 20 tháng 5 năm 2024. Xem tờ lịch tháng đó. Sinh nhật Mai là thứ mấy? → **thứ Hai** |
| T3 | mới | Lớp 3A đi tham quan vào ngày 25 tháng 5 năm 2026. … → **thứ Hai** |
| T2 | mới | Lớp 3A đi tham quan vào ngày 31 tháng 5 năm 2027. … → **thứ Hai** |
| T3 | mới | Sinh nhật Mai là ngày 24 tháng 6 năm 2025. … → **thứ Ba** |

### calendar-days-between
| Bậc | Tình huống | Câu → đáp án |
|---|---|---|
| T1 | cũ | Xem tờ lịch tháng 6 năm 2027. Ngày 16 và ngày 22 cách nhau bao nhiêu ngày? [6 / 7 / 8 / 5] → **6** |
| T2 | cũ | Xem tờ lịch tháng 3 năm 2024. Ngày 19 và ngày 27 cách nhau bao nhiêu ngày? → **8** |
| T3 | cũ | Xem tờ lịch tháng 3 năm 2024. Ngày 9 và ngày 14 cách nhau bao nhiêu ngày? → **5** |
| T1 | cũ | Xem tờ lịch tháng 2 năm 2026. Ngày 18 và ngày 20 cách nhau bao nhiêu ngày? → **2** |
| T3 | cũ | Xem tờ lịch tháng 11 năm 2027. Ngày 25 và ngày 29 cách nhau bao nhiêu ngày? → **4** |
| T1 | mới | Ngày 1 tháng 5 năm 2025, lớp em gieo hạt đậu vào chậu. Đến ngày 6 tháng 5, hạt đậu nảy mầm. Hạt đậu nảy mầm sau mấy ngày kể từ hôm gieo? [6 / 4 / 7 / 5] → **5** |
| T2 | mới | Hôm nay là ngày 19 tháng 5 năm 2024. Sinh nhật Nam là ngày 24 tháng 5. Xem tờ lịch tháng đó. Còn mấy ngày nữa là đến sinh nhật Nam? → **5** |
| T3 | mới | Ngày 2 tháng 6 năm 2026, lớp em gieo hạt đậu vào chậu. Đến ngày 8 tháng 6, hạt đậu nảy mầm. … → **6** |
| T2 | mới | Ngày 15 tháng 5 năm 2027, lớp em gieo hạt đậu vào chậu. Đến ngày 25 tháng 5, hạt đậu nảy mầm. … → **10** |
| T3 | mới | Hôm nay là ngày 12 tháng 6 năm 2025. Sinh nhật Nam là ngày 21 tháng 6. … Còn mấy ngày nữa là đến sinh nhật Nam? → **9** |

### fraction-of-set-number
| Bậc | Tình huống | Câu → đáp án |
|---|---|---|
| T1 | cũ | Chia 12 quả xoài thành 3 phần bằng nhau. Mỗi phần có mấy quả xoài? → **4** |
| T2 | cũ | Chia 24 viên bi thành 6 phần bằng nhau. Mỗi phần có mấy viên bi? [24 / 4 / 6 / 5] → **4** |
| T3 | cũ | Chia 42 con cá thành 6 phần bằng nhau. Mỗi phần có mấy con cá? → **7**; 4 phần có tất cả mấy con cá? → **28** |
| T1 | cũ | Chia 4 quả táo thành 2 phần bằng nhau. Mỗi phần có mấy quả táo? → **2** |
| T3 | cũ | Chia 42 quả xoài thành 7 phần bằng nhau. … → **6**; 2 phần … → **12** |
| T1 | mới | Cô giáo có 8 cái kẹo, chia đều cho 2 bạn. Mỗi bạn được 1/2 số đó. Mỗi bạn được mấy cái kẹo? → **4** |
| T2 | mới | Cô giáo có 16 quyển vở, chia đều cho 4 bạn. Mỗi bạn được 1/4 số đó. Mỗi bạn được mấy quyển vở? [3 / 5 / 4 / 16] → **4** |
| T3 | mới | Cô giáo có 14 cái bút chì, chia đều cho 7 bạn. … → **2**; 2 bạn được tất cả mấy cái bút chì? → **4** |
| T2 | mới | Cô giáo có 20 cái bút chì, chia đều cho 5 bạn. … [4 / 3 / 20 / 5] → **4** |
| T3 | mới | Cô giáo có 45 cái nhãn vở, chia đều cho 9 bạn. … → **5**; 7 bạn được tất cả mấy cái nhãn vở? → **35** |

## Điểm cần người soát xem
- `times-order-digital` tình huống mới vẫn trả lời bằng dãy giờ (không phải dãy tên việc): oracle có sẵn `correctSequence` đọc nhãn `seq` là giờ, đổi sang tên việc thì phải sửa test ngoài bảng. Bối cảnh khác (một ngày của Lan), cách hỏi khác ("theo thứ tự Lan làm từng việc").
- Câu cũ `setNumberStory` vẫn có "Chia 42 con cá…" (ngoài phạm vi, không đổi lời cũ).
- `ORACLE` của `fraction-set-generators.test.ts` thêm một dòng theo T28 (xem trên).

## Sửa theo review (review-m5-time-fractions.md)
- B1: hôm "lớp em gieo hạt đậu" giờ là ngày đi học: tháng 3–5, 10–12, thứ Hai–thứ Sáu, không ngày nghỉ lễ (dùng chung `isSchoolDay` với chuyến tham quan). Test hợp lý kiểm cùng luật cho ngày gieo.
- B2: ngày nghỉ theo năm: 30/4, 1/5 hằng năm và Giỗ Tổ Hùng Vương 18/4/2024, 7/4/2025, 26/4/2026, 16/4/2027; test thêm `DATED_DAYS_OFF`.
- N1: gợi ý sai riêng cho câu hỏi "{k} bạn": `fracKFriendsOnePart`, `fracKFriendsWhole`, `fracKFriendsK` (vi + en). N3 không làm (đổi "cái kẹo" là đổi lời câu cũ).
- Ghim lại: `calendar-weekday` 6dbbc441, `calendar-days-between` c74d5870. `fraction-of-set-number` không đổi (gợi ý không vào digest).
- Đột biến: ép tháng gieo = 7 → 3/3 bậc days-between đỏ ("Ngày 15 tháng 7 năm 2025, lớp em gieo hạt đậu…"); bỏ ngày Giỗ Tổ → 5 ca đỏ (tham quan 7/4/2025); cho phép thứ Bảy/Chủ nhật → 6 ca đỏ; khôi phục → xanh.
- `npx tsc --noEmit` 0; `npm run lint` 0; `npx vitest run tools/practice src/practice src/time src/fractions --maxWorkers=3` 0 (425 xanh, 4 bỏ qua có sẵn).
