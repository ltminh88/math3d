# Test có sẵn sẽ phải sửa — cần anh duyệt

Một lần duyệt (Q35) cho toàn bộ bảng này. Nguyên tắc:
- Chỗ nào đổi được "đúng N" thành luật vẫn đúng khi kho lớn lên mà **không làm yếu** phép kiểm thì đổi thành luật.
- Chỗ nào là dấu vân tay (digest) thì chỉ có cách ghim lại giá trị mới, trong cùng commit với nội dung.
- Không xoá assertion nào. Không bỏ qua test đỏ. Việc gì ngoài bảng: dừng, báo anh.

Số dòng đo trên `main` `aca28b02`.

## Luồng tiếng Anh

| # | Tệp:dòng | Đang ghim gì | Sửa thành | Phase |
|---|---|---|---|---|
| T1 | `src/english/content/look/look-content-schema.test.ts:189-191` | Câu mẫu LOOK đúng 6 câu mỗi bài (`toBe(6)`) | PR a: `≥ 6` cho mọi bài và `≥ 9` cho Starter–U6. PR b: `≥ 9` cho mọi bài. Tên test đổi theo. Các kiểm về số từ, câu hỏi giữ nguyên | E4 |
| T2 | cùng tệp `:203-211` | Kho câu dạng hỏi đúng 6 câu mỗi bài | Như T1 | E4 |
| T3 | cùng tệp `:273-275` | `LOOK_READING_TEXTS` đúng 12 bài, thứ tự `[1..12]` | "Mỗi bài 1–12 có đúng 2 bài đọc, xếp theo số bài" | E5 |
| T4 | `src/english/engine/item-generators.test.ts:579-656` (bảng ghi nhầm tệp lúc lập kế hoạch) | Đúng 24 câu hỏi và bảng `expected` 24 dòng | 48 câu hỏi; thêm 24 dòng `expected` cho câu hỏi mới | E5 |
| T5 | `src/english/engine/items/fill-pattern-golden.test.ts:37` | Digest `50119b9b` của mọi câu điền chỗ trống | Ghim lại digest mới (3 lần: E4 PR a, E4 PR b, E7). Hàm `fillPatternItem` không đổi | E4, E7 |
| T6 | `src/english/content/cec-1b-content.test.ts:157` | Câu ôn CEC đúng 4 câu mỗi khuôn | `≥ 6` | E7 |
| T7 | cùng tệp `:167-170` | 4 từ điền khác nhau mỗi khuôn | "Số từ điền khác nhau = số câu của khuôn" (mọi câu một từ điền riêng) | E7 |
| T8 | cùng tệp `:174-183` | Câu giờ đúng dùng 4 số `two, four, six, ten` | Danh sách số mở rộng theo câu mới; "số lượng số khác nhau = số câu" | E7 |
| T9 | `tools/english-audio/collect-items.test.ts:104` | Đúng `42 + 6 + 26 + 12` câu CEC có clip | Tính từ độ dài các kho (`ENGLISH_PATTERN_SENTENCES`, câu hỏi-đáp what-is, 26 chữ, `CEC_REVIEW_SENTENCES`) — vẫn kiểm đủ mọi câu đều được gom | E7 |
| T10 | Test e2e tiếng Anh chạy theo hạt giống (`tests/e2e/english-*.spec.ts`), `src/ui/english/english-run.test.ts` | Vòng nào ra câu nào với hạt giống cho trước | **Chỉ khi đỏ** sau E2/E3 vì lượt cũ từng có câu trùng: đổi sang câu mới của vòng đó, không nới điều kiện. Liệt kê từng chỗ trong PR | E2, E3 |
| T11 | `src/english/content/look-wb/look-wb-generated-items.test.ts` và test theo hạt giống của look-wb | Câu sinh ra ở chặng 2–3 với hạt giống cho trước | **Chỉ khi đỏ** vì kho chặng 2–3 lớn lên: cập nhật giá trị mong đợi | E4, E6 |

Không sửa: `src/practice/fresh-item-draw.test.ts` (phải xanh nguyên vẹn sau E2 — đó là bằng chứng toán không đổi), `item-generators.test.ts:326-327`, các test đếm số kỹ năng / số chặng.

## Luồng toán

| # | Tệp:dòng | Đang ghim gì | Sửa thành | Phase |
|---|---|---|---|---|
| T20 | `tools/practice/repeat-report.test.ts:466-467` | B4 = 0,583; B5 = 0,417 (khi tắt nâng hộp) | `≤` giá trị hiện tại (độ lặp chỉ được giảm) | M0 |
| T21 | cùng tệp `:478`, `:480` | Đúng 16 bài và đúng 3 bài lặp trên 2% | `≤ 16`, `≤ 3` | M0 |
| T22 | cùng tệp `:488-490` | B16 = 0,117; B52 = 0,033; B68 = 0,05 | `≤` giá trị hiện tại | M0 |
| T23 | cùng tệp `:745` | Thư mục ghi báo cáo là của kế hoạch cũ | Đọc biến `REPEAT_REPORT_DIR`, mặc định giữ như cũ (để đo lại không ghi đè báo cáo cũ) | M0 |
| T24 | `src/practice/catalog-seed-pins.ts` | Digest của từng dạng ngoài nhóm cộng trừ nhân chia | Ghim lại **chỉ** digest của các dạng PR đó sửa (danh sách trong từng phase) | M1–M6 |
| T25 | `src/arithmetic/arithmetic-seed-equal.test.ts:23` (`PINS`) | Digest của từng dạng cộng trừ nhân chia | Như T24 | M2, M7, M8 |
| T26 | `tools/practice/repeat-report.test.ts:278-283` | Số khung chuyện theo bậc: `num-compare-10000` [1,2,2], `num-compare-100000` [1,1,2], `num-expand-100000` [1,1,2] | Số mới sau khi thêm tình huống (mỗi bậc ≥ 2) | M6 |
| T27 | cùng tệp `:727` | `meas-len-choose-unit` bậc 1 đúng 230 câu | `≥ 230` | M4 |
| T28 | Test riêng của dạng được sửa (trong thư mục dạng đó) | Câu luôn dùng một khoá lời cố định | "Một trong các khoá [cũ, mới]"; phép kiểm đáp án giữ nguyên. Liệt kê từng chỗ trong PR | M1–M8 |

Không sửa: `repeat-report.test.ts:265` và `pool-counter.test.ts:33-41` (nhiệt độ bậc 1 = 35, dạng này trong danh sách miễn), các ngưỡng `≥` có sẵn, các ô `toBe(0)`.

## Vì sao `≤` không làm yếu phép kiểm (T20–T22)
Các số này sinh ra để chặn độ lặp **tăng**. Kho lớn lên thì độ lặp chỉ giảm; ghim đúng từng số khiến mỗi PR toán phải sửa lại cùng một tệp. Đổi sang `≤` một lần ở M0 thì M1–M8 không đụng tệp này nữa, và M9 ghi số mới vào báo cáo.
| T29 | `src/geometry/geometry-measurement-seed-equal.test.ts` (`P11_DIALOG`, `BEFORE_P11`) | Digest hội thoại của các dạng đo lường/hình học | Ghim lại **chỉ** digest của các dạng PR đó sửa (anh duyệt trên Telegram 2026-12-06, "cho") | M3, M4 |
| T30 | `src/levels/valley/valley-set-square-fit.test.ts` (test "corner marks … match the item") | Đáp án bước đầu chỉ đọc được khi bước là number hoặc choice (dạng verdict mới của `geo-count-right-angles` đọc thành 0) | Thêm nhánh `verdict`: đọc số góc vuông thật từ `item.work[0]`; không nới assertion, ý test giữ nguyên (vạch ê-ke khớp số góc vuông thật) | M3 (anh duyệt 7/12, Telegram Q31) |
| T31 | `src/numbers/numbers-seed-equal.test.ts` (`PINS`) | Digest của các dạng số và làm tròn | Ghim lại **chỉ** digest của 8 dạng M6 trong PR (anh duyệt trên Telegram Q36 2026-12-07, "cho") | M6 |
