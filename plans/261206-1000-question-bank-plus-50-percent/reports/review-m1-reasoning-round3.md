# Review vòng 3 — M1 suy luận (R322)

Ngày: 2026-12-06. PR #183 (`muse-min/m1-reasoning`, head `79bf2a63` lúc review).
Người review: reviewer (hộp thư #64, comment 7453255045). ACK M370 (comment
7453313299). Sửa xong: xem "Sửa theo review R322" trong thân PR #183.

## Đã đạt (NB1, NB3 bậc 2, NB4, từ vòng 2)

- NB1: cô giáo chia ở AddDiv, SubDiv không chia quá số có.
- NB3 bậc 2: 0/784 chuyện có > 40 đồ.
- NB4: chuyện ngoặc có tên, không còn 0.
- tsc/vitest xanh; gộp thử với M0 (T20 B4 ≤ 37/60, `M1: []`,
  `TODO_CEILING 62`) thì variety floor 10/10 xanh.

## 4 lỗi chặn vòng 3 và cách sửa

### B1 — DivMul vẫn đổi số bạn (100% khung này)

Ví dụ: "Chia đều 8 quả cam cho 4 bạn, bạn Tuấn được 2… Cả nhóm có 6 bạn, kể
cả bạn Tuấn… Tất cả có 12." — lần chia nói 4 bạn, câu sau nói cả nhóm 6 bạn.

- Câu thứ hai của `chooseSignTwoStoryDivMul` không đếm bạn nữa mà đếm hộp:
  "Chia đều {x} {item} cho {y} bạn, bạn {who} được {r} {item}. Bạn {who} có
  {z} hộp, mỗi hộp {r} {item}. Tất cả có {target} {item}." — {r} là lượng
  mỗi hộp (đã biết từ lần chia), {z} hộp thì tổng = {z}×{r}, khớp đáp án.
  Test mới: chuyện DivMul không chứa "Cả nhóm" và chỉ có đúng một lần nhắc
  số bạn.

### B2 — tự tặng mình: tên nhân vật rút ra "Bình", mẫu câu ghi cứng "cho Bình"

Ví dụ: "Bạn Bình có 12 cái kẹo. Bạn Bình cho em 3 cái, cho Bình 3 cái."
(5,1% StorySub, 5,8% MulSub). Người nhận phải khác người có.

- `exprBracketsStory` rút `who` tới khi khác "Bình" (danh sách tên
  `pickName` có 20 tên, Bình là 1/20). Chuyện Div dùng tên cố định An/Bình
  nên không va chạm; chuyện Mul không dùng tên. Test mới: `who` của mọi
  chuyện Sub/MulSub đều khác Bình (2000 lượt mỗi bậc).

### B3 — choose-sign bậc 3: 20,8% chuyện một bé có > 40 đồ (617/2969)

Ví dụ: "18 hộp, mỗi hộp 5 quả táo, được 90", "mua thêm 9 hộp, mỗi hộp 8 cái
kẹo… Tất cả có 85" (chủ yếu MulAdd, MulSub, AddMul).

- Bộ sinh `twoBlanks`: chuyện hai ô chỉ giữ khi lượng trung gian {r} ≤ 40
  và đáp án {target} ≤ 40 (dạng bare giữ nguyên khoảng số). Dấu hai ô rút
  một lần trước vòng lặp (như N1 ở dưới) nên 16 cặp dấu không lệch nhau.
  Test mới: mọi chuyện hai ô bậc 3 đều có {r}, {target} ≤ 40.

### B4 — brackets StoryDiv: một bé có tới 97 cái kẹo (49%)

Ví dụ: "Bạn An có 76 cái kẹo, bạn Bình có 18 cái kẹo". Lỗi này vòng 2
reviewer bỏ sót, không phải lỗi làm mới.

- `exprBracketsStory` rút lại biểu thức tới khi dạng Div có {a}, {b} ≤ 40
  và đáp án 1–40 (với {a}, {b} ≤ 40 và {c} ≥ 2 thì đáp án ≤ 40 đã suy ra,
  nhưng điều kiện ghi rõ cho dễ đọc). Test mới: chuyện Div có {a}, {b}
  ≤ 40, đáp án 1–40.

## Test chặn tự động (reviewer đề nghị, giúp cả M2–M5)

Tệp mới `src/reasoning/m1-story-realism.test.ts`: 8 dạng × 3 bậc × 2000
seed, sinh câu tiếng Việt rồi kiểm (a) đồ của một bé có tên ≤ 40; (b) người
cho ≠ người nhận; (c) số bạn/số nhóm trong một chuyện không đổi giữa chừng;
(d) không "còn lại 0". Phạm vi từng kiểm có ghi trong tệp: (a) chỉ áp cho
dạng có bé sở hữu đồ (choose-sign, brackets, pattern-add/sub); div-rem
không có chủ sở hữu tên ("Có … Mình xếp…"), pattern-skip là đếm chạy không
phải sở hữu, expr-order/choose-all không có chủ sở hữu tên; (c) kiểm theo
mẫu "Cả nhóm" (DivDiv chia hai lần khác nhau là hai nhóm khác nhau nên
không tính). 24 test, chạy ~4 giây.

## Sửa thêm (mục "Nên sửa cùng")

- **N1** — sau khi rút lại dấu ở bậc 2, × hoặc : đúng 74% (nên ~50%):
  dấu một ô rút MỘT lần trước vòng lặp (trước đây mỗi lần rút lại đều rút
  lại dấu nên +/− bị loại nhiều hơn). Đo lại: ×/: = 1013/2000 = 0,506.
  Dấu hai ô cũng rút một lần trước vòng lặp vì cùng lý do.
- **N2** — nhiều chuyện "6 viên bi vào 6 hộp, mỗi hộp 1 viên": mọi phép
  chia trong chuyện phải cho ít nhất 2 mỗi bạn/hộp (một ô: {c} ≥ 2; hai ô:
  kết quả mỗi phép chia ≥ 2).
- **N5** — "Số cam còn lại là: 36, …" (số đầu là lúc đầu):
  `patternSkipStoryDown` đổi thành "Số cam lúc đầu và sau mỗi ngày là:"
  (như pattern-sub ở R321).
- **N6** — SubMul cho đi hộp chưa từng nói là có: "Bạn {who} có {z}
  {item}. Bạn {who} xếp {r} {item} vào {x} hộp, mỗi hộp {y} {item}, rồi
  cho đi. Còn lại {target} {item}."
- **N7** — chuyện bậc 2 ×/: không chủ tới 50 hộp: chuyện một ô ×/: ở bậc 2
  giữ số hộp ≤ 20 (Mul: {a} ≤ 20; Div: {c} ≤ 20).
- **N8** — ghi trong PR việc sửa `wrong-answer-*`: vòng R322 không sửa
  thêm tệp `wrong-answer-*` nào (xem mục trong thân PR); 5 tệp của vòng
  R319 vẫn liệt kê ở đó.
- **(d)** — chuyện không bao giờ còn lại 0: chuyện một ô giữ {c} ≥ 1,
  chuyện hai ô giữ đáp án ≥ 1 (dạng bare giữ nguyên, có thể bằng 0).

## Kho câu sau khi giới hạn số (probe tạm, draws=2000)

Distinct mỗi bậc (cần ≥ 60/bậc cho M0); số hình (story key) trong ngoặc:

| Dạng | Bậc 1 | Bậc 2 | Bậc 3 |
|---|---|---|---|
| div-rem-floor | 1026 (3) | 1611 (3) | 1582 (3) |
| pattern-add | 366 (2) | 429 (2) | 468 (2) |
| pattern-sub | 369 (2) | 433 (2) | 470 (2) |
| pattern-skip-count | 433 (3) | 524 (3) | 409 (3) |
| expr-order | 1912 (2) | 1962 (3) | 1984 (3) |
| expr-brackets | 1903 (4) | 1761 (5) | 1771 (3) |
| choose-all-correct | 1881 (2) | 1924 (2) | 1924 (2) |
| expr-choose-sign | 964 (5) | 1657 (5) | 1866 (17) |

Giới hạn số không làm kho câu xuống dưới ngưỡng (bậc 3 choose-sign 1950 →
1866, vẫn gấp 30 lần ngưỡng). Variety floor thật chạy lại khi rebase lên
main có M0 (PR #179): `VARIETY_TODO.M1 = []`, `TODO_CEILING = 62`, T20
B4 ≤ 37/60.

## Digest ghim lại (R322)

| Dạng | Trước R322 | Sau R322 | Vì sao đổi |
|---|---|---|---|
| expr-brackets | fa20bf90 | 29ae7899 | rút lại chuyện Div + `who` khác Bình |
| choose-all-correct | bd6289fc | bd6289fc | không đổi |
| pattern-skip-count | 956d97f6 | 956d97f6 | chỉ đổi chữ trong chuỗi (không vào digest) |
| pattern-sub | 5ef10440 | 5ef10440 | không đổi |
| div-rem-floor | f181834d | f181834d | không đổi |
| pattern-add | c0442f69 | c0442f69 | không đổi |
| expr-order | 2017dfa3 | 2017dfa3 | không đổi |
| expr-choose-sign | (không ghim) | (không ghim) | NEW_IN_PHASE_9 |

## Gates (sau R322)

- `npm run typecheck`: 0.
- `src/reasoning` + `catalog-seed-equal`: 220/220 xanh (gồm test chặn tự
  động mới 24 test + 7 test mới/sửa cho B1/B2/B3/N1/N2/N6/N5/NB4).
- Full `npm test`: xem log `~/workspace/m1-r322-full-test.log` (chạy nền;
  vòng R321: 24 lỗi timeout 5000ms do máy yếu, solo chạy lại xanh — vòng
  này kiểm lại tương tự).
- `npm run lint`: 0 lỗi + 10 cảnh báo cũ (CSS/e2e không đụng tới).
- `npm run build`: 0. Golden check: 0 (byte-identical).
- Bảng mẫu 80 câu sinh lại sau R322 (`~/workspace/m1-samples.txt`, probe
  tạm `r322-sample-probe.test.ts`, đã xóa); chỉ đổi ở: pattern-skip MỚI
  (2 dòng, N5), choose-sign CŨ (1 dòng) + MỚI (4 dòng, do rút dấu một lần
  và các giới hạn mới) — các dạng còn lại giống hệt trước.
