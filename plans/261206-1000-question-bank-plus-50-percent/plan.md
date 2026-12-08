---
title: "Bé ít gặp lại câu cũ: tiếng Anh không lặp + toán thêm tình huống"
description: "Hai luồng PR nhỏ chạy song song. Tiếng Anh: đo, thêm luật không lặp, xoay câu trong gói, rồi thêm câu. Toán: mỗi dạng chỉ có một kiểu bài được thêm tình huống thứ hai."
status: pending
priority: P2
effort: 23 ngày công (≈12–13 ngày lịch vì hai luồng chạy song song)
branch: main
tags: [question-variety, anti-repeat, english, math, content]
created: 2026-12-06
---

# Bé ít gặp lại câu cũ: tiếng Anh không lặp + toán thêm tình huống
Nguồn: `reports/brainstorm-01-question-bank-plus-50-percent.md`, `research/researcher-01-english-draw-and-content.md`, `research/researcher-02-math-thin-skills.md`.

## Đích (thay cho "+50% mọi dạng")
1. Trong một lượt chơi không có câu trùng.
2. Chơi lại một chặng 5 lần liền, số câu gặp lại không quá 10%.
3. Toán: mọi dạng × bậc ngoài danh sách miễn có ít nhất 2 tình huống và ít nhất 60 câu khác nhau.
4. Mong muốn chính của anh (Q31): **đa dạng tình huống** — cùng dạng bài như sách, khác câu chuyện, khác bối cảnh, khác cách hỏi. Không chép câu của sách.

## Phạm vi toán (đọc rộng theo Q31)
- 99 trên 161 dạng đang chỉ có một kiểu bài. Trừ 29 dạng trong danh sách miễn, còn **70 dạng** được thêm tình huống thứ hai.
- Danh sách miễn: 33 ô đã chấp nhận ở `plans/261127-1620-question-variety-anti-repeat/reports/repeat-after.md` và các dạng bị chương trình giới hạn (tờ tiền, số La Mã, đọc phân số, đồng hồ giờ đúng). Chi tiết ở `phase-m0-variety-floor-test.md`.
- **Vạch cắt**: M1–M5 là 41 dạng có câu chuyện hoặc bối cảnh đời thường (lợi nhiều nhất). M6–M8 là 29 dạng tính trần (số, cộng trừ nhân chia). Anh có thể dừng sau M5; M9 (đo lại) chạy ở bất kỳ điểm dừng nào.

## Quyết định đã chốt (không bàn lại)
- CEC của Linh My: có cả luật không lặp và câu mới. look-wb: chỉ thêm câu cho 3 chặng đang mở.
- Câu tiếng Anh mới chỉ dùng từ sách đã dạy; mỗi câu đọc thành tiếng cần một clip.
- Toán: số liệu hợp lý ngoài đời và tiếng Việt tự nhiên là điều kiện chặn PR. Mỗi PR toán kèm bảng mẫu 10 câu sinh ra cho mỗi dạng đã sửa. Không sửa `GENERIC_NOUNS` / `NAMES`. Chuỗi phải có cả vi và en.
- Mã lưu, id màn, id chặng không đổi. Tệp dưới 200 dòng. Không đụng Supabase. Deploy chỉ khi anh nói "deploy đi".
- Mỗi PR: viết test trước (đỏ ở assertion), có subagent độc lập soát trước khi merge.

## Quyết định kỹ thuật (planner tự chốt)
- Trí nhớ tiếng Anh giữ 24 câu mỗi kỹ năng như toán: dùng chung `rememberSeen`, không đổi cách lưu.
- Dấu vân tay câu tiếng Anh gồm cả dạng bài (`kind`); mỗi kỹ năng một danh sách `seen`.
- Kho nhỏ hơn số vòng (vài chặng look-wb, CEC chủ đề 4–5 từ): cho lặp câu cũ nhất; máy đo ghi rõ là ô miễn.
- Xoay câu trong gói dựa trên `seen` (một cơ chế cho cả hai việc), không dựa trên số thứ tự lượt.
- Bài đọc LOOK: mỗi bài sách 2 bài đọc; bộ sinh chọn theo bài, không theo vị trí trong mảng.
- "Tình huống" máy đếm bằng `shapeSignature` (khung chuyện + kiểu câu hỏi). Người soát kiểm thêm: dạng kể chuyện được thì tình huống mới phải là bối cảnh khác, không chỉ đổi câu hỏi.
- Parity: ảnh chuẩn chỉ chụp phần hỏi bảng nhân chia của Milo, không có tiếng Anh. Chỉ chụp lại khi `npm run test:parity` báo khác.
- Bài tiếng Anh trong "Luyện tập hôm nay" (tối đa 2 câu mỗi ngày) chưa thêm luật không lặp ở đợt này.

## Phases
| Phase | Name | Status |
|-------|------|--------|
| E1 | [Đo độ lặp thật của tiếng Anh (không đổi hành vi)](phase-e1-english-repeat-meter.md) | completed |
| E2 | [Luật không lặp cho tiếng Anh](phase-e2-english-anti-repeat-draw.md) | completed |
| E3 | [Xoay câu trong gói mật khẩu](phase-e3-pack-rotation.md) | completed |
| E4 | [Câu mẫu LOOK 6 → 9 mỗi bài (2 PR)](phase-e4-look-pattern-banks.md) | completed |
| E5 | [Bài đọc LOOK 12 → 24](phase-e5-look-reading-texts.md) | completed |
| E6 | [look-wb: thêm câu cho chặng U1, U2](phase-e6-look-wb-open-stages.md) | completed |
| E7 | [CEC: thêm câu mẫu và câu ôn](phase-e7-cec-sentences.md) | completed |
| E8 | [Đo lại tiếng Anh + sửa tài liệu](phase-e8-english-remeasure-docs.md) | completed |
| M0 | [Bài kiểm "2 tình huống, 60 câu" + danh sách miễn](phase-m0-variety-floor-test.md) | completed |
| M1 | [Suy luận: 9 dạng](phase-m1-reasoning.md) | completed |
| M2 | [Bài toán có lời nhân chia, tiền, bảng số liệu: 8 dạng](phase-m2-word-problems-money-data.md) | completed |
| M3 | [Hình học và chu vi, diện tích: 10 dạng](phase-m3-geometry-perimeter-area.md) | completed |
| M4 | [Đo độ dài: 8 dạng](phase-m4-length.md) | completed |
| M5 | [Thời gian và phân số: 6 dạng — vạch cắt](phase-m5-time-fractions.md) | completed |
| M6 | [Số và làm tròn: 10 dạng](phase-m6-numbers.md) | pending |
| M7 | [Cộng trừ, bảng nhân chia: 9 dạng](phase-m7-arithmetic-a.md) | pending |
| M8 | [Nhân chia số lớn: 10 dạng](phase-m8-arithmetic-b.md) | pending |
| M9 | [Đo lại toán + tài liệu](phase-m9-math-remeasure-docs.md) | completed |

M9 completed cho phạm vi M1–M5 (2026-12-07): `reports/math-remeasure-final.md`. Còn nợ 27 dạng, giữ nguyên trong `VARIETY_TODO` (bài kiểm vẫn xanh): M6 8 dạng số và làm tròn, M7 8 dạng cộng trừ và bảng nhân chia, M8 11 dạng nhân chia số lớn. Làm tiếp M6–M8 thì chạy lại M9.

Cách làm chung: M1–M8 theo `math-wording-pr-recipe.md`, E4–E7 theo `english-content-pr-recipe.md`.

## Phụ thuộc và chia tệp giữa hai luồng
- Thứ tự: E1 → E2 → E3 → (E4, E5, E6, E7 lần lượt) → E8. M0 → M1 … M8 lần lượt → M9. Hai luồng không chờ nhau.
- Q32 đã xong: Kokoro không cài cố định trên máy; trước khi tạo clip ở E4–E7 thì dựng lại venv Kokoro tạm: `uv venv -p 3.12 /tmp/kk-venv`, `uv pip install --python /tmp/kk-venv/bin/python kokoro==0.9.4 soundfile ffmpeg-normalize pip`, rồi chạy `generate-clips.mjs --venv=/tmp/kk-venv` (đường dẫn phải ngắn vì espeak). Không phase nào bị chặn.
- Luồng tiếng Anh chỉ sửa: `src/english/`, `src/ui/english/`, `tools/english-audio/`, `public/english-audio/`, và tệp **mới** `tools/practice/english-repeat-*.ts`.
- Luồng toán chỉ sửa: các thư mục dạng toán, `src/practice/catalog-seed-pins.ts`, `src/arithmetic/arithmetic-seed-equal.test.ts`, và các tệp có sẵn trong `tools/practice/` (`repeat-report.test.ts`, `repeat-run-simulators.ts`, `repeat-metrics.ts`, `pool-count*.ts`). Luồng tiếng Anh chỉ **đọc** `recordRuns` từ `repeat-metrics.ts`.
- Ngoại lệ duy nhất: E2 tách hàm rút chung ra `src/learning/fresh-draw.ts` và sửa `src/practice/fresh-item-draw.ts`. Không phase toán nào đụng hai tệp này.
- `docs/code-standards.md` và `docs/project-changelog.md`: chỉ E8 và M9 sửa; hai PR này không mở cùng lúc.
- Vùng an toàn: E2 ghi vào `FactStat.seen` (dữ liệu học đã lưu) → chạy trọn nhóm test `session-recorder`, `recent-items`, `fresh-item-draw`, mã lưu.

## Test có sẵn sẽ phải sửa — cần anh duyệt
Bảng đầy đủ (tệp:dòng, đang ghim gì, giá trị hoặc luật mới): [`tests-to-edit.md`](tests-to-edit.md). Một lần duyệt cho cả kế hoạch (Q35). Việc gì ngoài bảng thì dừng lại hỏi.

## Ngoài phạm vi
Từ vựng mới; 18 chặng look-wb chưa mở; truyện tranh look-wb (xem Q33); câu theo chữ cái của CEC; dạng toán trong danh sách miễn; thêm câu vào gói mật khẩu; Supabase.

## Câu trả lời của anh (2026-12-06: "ok theo đề xuất")
- Q33 bỏ truyện tranh look-wb khỏi đợt này. Q34 `time-unit-convert` bậc 1 vào danh sách miễn.
- Q35 duyệt một lần bảng `tests-to-edit.md`; sửa test ngoài bảng thì dừng lại hỏi.
- Q36 toán làm tới M5, đo lại rồi anh quyết làm tiếp M6–M8.
- Q37 kiểm trùng câu sách trước khi deploy như hiện nay. Q38 CEC giữ câu theo chữ cái, chỉ thêm câu mẫu 6→9, câu ôn 4→6.
- Kế hoạch đã duyệt. Bắt đầu cùng lúc E1 và M0.
- Q39 (2026-12-06, "cho sửa"): `tools/english-audio/collect-items.test.ts:57` đếm tổng câu cần tiếng đọc được đổi theo số câu mới (E4).
- Q40 (2026-12-06, "cho nới"): trần T20 bài B4 thành ≤ 37/60 trong PR M1 (rng xáo do câu mới, kho câu tăng gấp đôi).
- Q41 (2026-12-06, "ok"): LOOK Starter thêm 3 câu hỏi tuổi "How old are you?" → "I am seven/eight/nine." để lên 9 câu.
- 2026-12-06 anh "ok": khi muse-min chạm 98%, reviewer làm nốt #184 (M2); muse-88 nhận M3–M5 song song với E4b–E7.
- Q42 (2026-12-06, "ok cho cả 2"): PR M2 được sửa `wrong-answer-data.test.ts` (sửa lỗi "data.i:swim") và `table-generators` T3 chấp nhận bảng 3 hoặc 5 dòng.
- Q43 = Telegram [Q24] (2026-12-06, "cho"): E5 được sửa 2 test trong `item-generators.test.ts` (tra bài đọc theo bài) và `collect-items.test.ts:57` (số câu). Từ đây đánh số câu hỏi theo số trên Telegram.
- Telegram [Q25] (2026-12-06, "sửa"): sửa luôn các câu CEC i-can cũ ở chặng 3 dùng động từ chưa học ("I can swim / run / sing / write") trong PR E7.
- Telegram [Q26] (2026-12-06, "A"): mở hết 21 chặng vở bài tập LOOK (vẫn cần 2 sao ở chặng LOOK tương ứng), sau khi người duyệt đọc nội dung chặng 4–21.
- Telegram [Q27] (2026-12-06): "số lượng lặp lại ít thôi; lặp lại vẫn thưởng nhưng chỉ 1/2 nếu trong ngày — lần 1 trong ngày full, lặp lại 1/2". Hiểu: mỗi chặng (và mỗi bài luyện) lần chơi đầu trong ngày trả đủ xu; chơi lại cùng chặng trong ngày đó trả 1/2. Không trần xu/ngày, không về 0. Thoát giữa chừng vẫn giữ xu đã làm.
- Telegram [Q28] (2026-12-07, "cho"): sửa 3 spec e2e (daily-practice, lesson-practice) theo luật 1/2 xu khi chơi lại trong ngày.
- Telegram [Q29] (2026-12-07, "cho"): E4b được sửa test `item-generators.test.ts` "U12 Từ mới" thành 3 câu nghe-chọn với đúng cặp lựa chọn.
- Telegram [Q30] (2026-12-07, "cho"): sửa lỗi U8 "A bird can ___" có 2 lựa chọn đều đúng, PR riêng có test.
- Telegram [Q31] (2026-12-07, "cho"): M3 được sửa 3 dòng `valley-set-square-fit.test.ts` (đọc đáp án từ `item.work[0]`, không nới assertion) — T30.
- Telegram [Q32] (2026-12-07, "B"): LOOK U12 "Can you ___? Yes, I can." — thêm hình bạn nhỏ đang làm hành động để chỉ 1 đáp án đúng (không chỉ giữ "fly").
- Telegram [Q33] (2026-12-07, "làm"): làm luôn M6–M8, chia muse-88 + muse-min + reviewer song song, soát độc lập từng PR, dừng ở 98%.
- Telegram [Q35] (2026-12-07, "ok phương án A"): tạo gói sách thật (CEC/LOOK/LOOK-WB) từ thư mục sách trên máy, chỉ lưu local, không commit, có người duyệt, rồi xin deploy.
- Telegram [Q36] (2026-12-07, "cho"): M6 được ghim lại digest `src/numbers/numbers-seed-equal.test.ts` (PINS), chỉ 8 dạng M6 — T31.
- Telegram [Q38] (2026-12-07, "A, a, có"): lượt dài hơn — luyện tập hằng ngày 15 câu, ôn theo bài 10 câu, xu mỗi câu giữ nguyên, 3 sao khi gợi ý ≤ max(1, floor(số câu/6)).
- Telegram [Q39] (2026-12-08, "ok"): duyệt kế hoạch "lượt mới không trùng lượt trước" (`plans/261207-2230-no-repeat-from-last-run/`), cả 5 câu (b)–(f) theo đề xuất và bảng sửa test T40–T46.
- Telegram [Q40] (2026-12-08, "ok"): M7 #205 được sửa 2 test e2e cũ nêu trong câu hỏi. Ở `add-sub-column` chỉ B55 được nâng lên 40 lượt; B2 và B63 giữ 8 lượt (lỡ nâng cả hai trong #205, đã trả lại trong #210).
- Telegram [Q41] (2026-12-08, "ok"): đẩy PR lượt dài hơn (#210), sửa các test đếm số câu theo 15/10 câu, và (a) đo lại trần lặp t4 cho lượt 10 câu.
- Telegram [Q42] (2026-12-08, "a"): gói LOOK chặng 25 giữ số nhiều cho chữ khớp hình trong sách.
- Telegram [Q43] (2026-12-08, "cho, cứ deploy luôn lên prod"): duyệt sửa test của #209 (chặn câu theo chặng trong gói) và deploy bản chính cho đợt này; bé sẽ chơi thử.
- Telegram [Q44] (2026-12-08, "ok"): M6 #207 được ghim lại digest của đúng dạng `num-order-100000` (T31 và T24) để viết chữ số cách nhau bằng dấu phẩy "4, 9, 7, 5, 6".
