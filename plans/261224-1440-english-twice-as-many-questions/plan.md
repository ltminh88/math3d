---
title: "Luyện tập tiếng Anh: gấp đôi số câu khác nhau"
description: "Bé chơi lại một chặng thì gặp câu mới gấp đôi hôm nay; mỗi lượt vẫn dài như cũ. Đổi luật chọn câu và cho game nhớ lâu hơn trước, rồi chỉ viết thêm ở chỗ còn thiếu."
status: done
priority: P1
effort: "2 PR mã + 4-5 PR nội dung"
branch: main
tags: [english, content, anti-repeat, cec, look, look-wb, look-ex]
created: 2026-12-24
updated: "2026-12-28T09:46:19.125Z"
closedAt: "2026-12-28T09:46:19.125Z"
---

# Luyện tập tiếng Anh: gấp đôi số câu khác nhau

Anh chốt (Q199 = 1, 24/12): gấp đôi số câu **khác nhau** ở mỗi chặng; lượt chơi và xu giữ nguyên.

## Đo được gì (bé chơi lại một chặng 20 lượt, có gói sách)
| Cuốn | Câu khác nhau hôm nay | Đổi luật + nhớ lâu (chưa viết câu nào) | Xong cả kế hoạch | Câu gặp lại trong 5 lượt |
|---|---|---|---|---|
| CEC | 2 786 | 3 063 (×1,10) | 4 986 (×1,79) | 39% → 12% |
| LOOK | 2 836 | 4 166 (×1,47) | 5 675 (×2,00) | 41% → 2% |
| Vở bài tập LOOK | 960 | 2 160 (×2,25) | 2 343 (×2,44) | 51% → 2% |
| LOOK Extra | 3 873 | 7 698 (×1,99) | 8 014 (×2,07) | 26% → 5% |
| **Cả bốn** | **10 455** | **17 087 (×1,63)** | **21 018 (×2,01)** | **36% → 6%** |

Từng chặng: [bảng đo](reports/measure-per-stage-2026-12-24.md); đo lại khi xong phase 1: [kết quả](reports/phase-01-measure-with-packs.md)
(cả bốn cuốn 16 918 thay vì 17 087); đo khi xong mọi phase: [kết quả](reports/phase-06-measure-with-packs.md)
(20 057 câu, ×1,92; gặp lại 4%). Hai lý do bé hay gặp lại câu cũ:
1. Có gói sách thì game luôn lấy câu của sách trước, kể cả câu đã gặp. Câu tự viết gần như không hiện ra;
   390 câu tự viết của Extra (đợt +30%) hiện 0%.
2. Game chỉ nhớ 24 câu gần nhất của mỗi kỹ năng, quá 24 câu là quay lại câu đầu.

## Phases
| Phase | Name | Status |
|---|---|---|
| 01 | [Luật chọn câu, nhớ 72 câu, máy đo có gói](phase-01-choosing-rule-and-longer-memory.md): reviewer | done (24/12) |
| 02 | [Ba dạng bài có sẵn cho CEC và LOOK](phase-02-existing-kinds-for-cec-and-look.md): muse-min, reviewer; cần: 1 | done (25/12) |
| 03 | [CEC: thêm từ và câu](phase-03-cec-words-and-sentences.md): muse-min; cần: 1 | done (25/12) |
| 04 | [LOOK: gấp đôi câu mẫu và bài đọc](phase-04-look-sentences-and-texts.md): muse-88; cần: 1 | done (25/12) |
| 05 | [Extra 6 chặng, Vở bài tập 4 chặng còn mỏng](phase-05-extra-thin-stages.md): muse-88; cần: 1 | done (25/12) |
| 06 | [Đo lại, tài liệu, bản thử, bản chính](phase-06-measure-docs-and-release.md): reviewer; cần: 2–5 | done (28/12) |

Phase 3, 4, 5 chạy song song: mỗi phase một nhóm tệp riêng. Cách viết câu theo
`plans/261206-1000-question-bank-plus-50-percent/english-content-pr-recipe.md`.

## Thế nào là đạt
Mỗi chặng đạt khi chơi 20 lượt liền mà **số câu khác nhau ≥ 2 lần hôm nay**, hoặc **câu gặp lại ≤ 10%** (đã gần
như không còn gì để tăng). Riêng 26 chặng một chữ cái và 2 chặng "Xếp chữ" của CEC: ≥ 1,4 lần và gặp lại ≤ 15%
(chữ cái) hoặc ≤ 30% (xếp chữ), vì sách chỉ cho học đúng một chữ hoặc đúng bảng chữ. Tô chữ không tính.

## Những điều đã chốt trước đây mà kế hoạch này đổi
- Q3 ngày 07/12 "câu sách đi trước": câu sách **của chặng đang chơi** vẫn đi trước khi bé chưa gặp; đã gặp rồi thì tới
  câu tự viết chưa gặp, không quay lại câu sách cũ nữa.
- Q38 ngày 07/12 "CEC mỗi chữ cái một câu": thành ba câu mỗi chữ.
- Đợt trước không thêm từ vựng: lần này CEC dùng thêm từ có sẵn trong kho và khoảng 30 từ mới, mỗi từ có hình,
  tiếng đọc và nghĩa tiếng Việt.

## Test cũ phải sửa
[tests-to-edit.md](tests-to-edit.md): 9 chỗ. Anh duyệt kế hoạch là duyệt bảng này; việc gì ngoài bảng thì dừng lại hỏi.

## Luật chung
Repo công khai: không câu, hình hay đoạn nào của sách, không tên bé. Muse chỉ nhận số đếm và từ đơn.
Lượt chơi, xu, sao, mã lưu, số chặng không đổi. Đưa lên trang thật chỉ khi anh viết "deploy đi".

## Anh đã duyệt (Q200 = a, 24/12 15:50)
Làm đúng như trên, khoảng 550 câu và 30 từ mới. Không chọn (b) viết gấp đôi cả kho câu tự viết của Extra và Vở bài tập:
thêm khoảng 500 câu mà bé hầu như không thấy khác (Extra ×1,99 → ×2,07).
