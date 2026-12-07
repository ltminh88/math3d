# Toán: độ lặp trước và sau M1–M5 (máy đo lặp, `REPEAT_REPORT=1`)

Đo ngày 2026-12-07. Cùng một máy đo, cùng tham số ở cả hai lần: hạt giống 20261113, cửa sổ 5 lượt trước,
10 lần chơi lại mỗi bài, 30 ngày "Luyện tập hôm nay", 50 vòng mỗi màn, luật không lặp bật, có vườn.

- **Trước** = `main` `aca28b02` (điểm bắt đầu của M0), chạy trên bản sao tạm, không commit.
- **Sau** = `main` `ab0e1858` (đã có M1–M5) → `repeat-after-variety.json` (đổi tên từ `repeat-after.json` mà
  bài kiểm ghi ra; đặt `REPEAT_REPORT_DIR` nên báo cáo của kế hoạch cũ không bị ghi đè).
- Lệnh: `REPEAT_REPORT=1 REPEAT_REPORT_DIR=plans/261206-1000-question-bank-plus-50-percent/reports npx vitest run tools/practice/repeat-report.test.ts`
  → 27/27 test xanh, mã thoát 0. Bài kiểm tự dựng bảng hai lần và so: hai lần giống hệt nhau.

## Tổng

| Chỉ số | Trước | Sau |
|---|---|---|
| Câu trùng trong một lượt (81 bài, hôm nay, 5 màn + vườn) | 0 | 0 |
| Bài có > 10% câu gặp lại trong 5 lượt trước | 15 / 81 | 15 / 81 |
| Bài có > 2% câu gặp lại | 16 / 81 | 16 / 81 |
| "Luyện tập hôm nay" 30 ngày, 300 câu | 0 gặp lại | 0 gặp lại |
| Màn field / forest / city / tower / garden, 50 vòng | 0 / 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 / 0 |
| Ô dạng × bậc dưới 60 câu (bảng A) | 35 | 33 |

## Bài đổi số đo

| Bài | Trước | Sau |
|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 58,3% (35/60) | **61,7% (37/60)** — tăng |
| B12 Bảng nhân 9, bảng chia 9 | 43,3% | 41,7% |
| B5 Bảng nhân 3, bảng chia 3 | 41,7% | 40,0% |
| B9 Bảng nhân 6, bảng chia 6 | 43,3% | 40,0% |
| B15 Luyện tập chung | 26,7% | **28,3%** — tăng |
| B8 Luyện tập chung | 16,7% | 15,0% |
| B16 Điểm ở giữa, trung điểm | 10,0% | 8,3% — xuống dưới 10% |

74 bài còn lại giữ nguyên.

B4 và B15 tăng vì trong bài có dạng vừa thêm tình huống (`pattern-skip-count` ở cả hai; B15 thêm
`unknown-mul-div-wp`, `fraction-of-set-number`): chọn tình huống tốn thêm một lần rút ngẫu nhiên, làm xáo thứ tự rút
của các phép trong bảng nhân chia (35/37 khoá của B4, 66/76 khoá của B15). Câu bị lặp là phép tính trong bảng (`mul:5x7`, `div:42/7`…),
không phải câu của dạng M1. Anh đã cho nới trần B4 thành ≤ 37/60 (Q40); bài kiểm T20 vẫn xanh.
