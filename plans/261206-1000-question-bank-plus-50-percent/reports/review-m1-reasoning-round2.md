# Review vòng 2 — M1 suy luận (R321)

Ngày: 2026-12-06. PR #183 (`muse-min/m1-reasoning`, head `4c8ba8b9` lúc review).
Người review: reviewer (hộp thư #64, comment 7452534413). ACK M368 (comment
7452628570). Sửa xong: xem "Sửa theo review R321" trong thân PR #183.

## Đã đạt (B1–B6, từ vòng 1)

- B1: chuyện có "Phép tính: …", thứ tự kể đúng thứ tự ô trống.
- B2 số học: 0/1486 câu sai.
- B3/B4: ghế/kẹo ≤ 30, bước ≤ 5.
- B5: tỉ lệ Đúng 0,499/0,507/0,493 theo bậc; ngưỡng legacy trả về 50.
- B6: danh từ nhóm (`GROUP_NOUNS`, không con vật).
- tsc/vitest xanh.

## 4 lỗi chặn vòng 2 và cách sửa

### NB1 — chuyện chia bậc 3 không thuộc về ai; SubDiv chia nhiều hơn số đang có

Ví dụ: "Bạn Bình có 17 quả cam. Bạn Bình cho đi 3 quả cam. Chia đều 9 quả cam
cho 3 bạn thì mỗi bạn được 3 quả cam. Còn lại 14 quả cam." — 9 quả đang chia
không thuộc về ai; ở dạng khác, số chia có lúc lớn hơn số bé đang có.

- **AddDiv** (`z + x÷y`): câu chia thành việc của cô giáo, bé là người nhận:
  "Bạn {who} có {z} {item}. Cô giáo chia đều {x} {item} cho {y} bạn, bạn
  {who} được {r} {item}. Bây giờ bạn {who} có {target} {item}."
- **SubDiv** (`z − x÷y`): bé xếp {x} quả của mình vào {y} hộp rồi cho em một
  hộp (cho đi {r} = {x}÷{y}): "Bạn {who} có {z} {item}. Bạn {who} xếp {x}
  {item} vào {y} hộp, mỗi hộp {r} {item}. Bạn {who} cho em một hộp. Còn lại
  {target} {item}." Bộ sinh rút lại tới khi {x} ≤ {z} (bộ sinh ở
  `expr-choose-sign-generators.ts`, điều kiện trong vòng lặp rút của
  `twoBlanks`). Test mới: chuyện SubDiv luôn có {x} ≤ {z}; chuyện AddDiv luôn
  nhắc "Cô giáo".

### NB2 — MulMul/DivMul: tổng thật (z+1)×r vì "Có {z} bạn" đọc thành z bạn KHÁC

Ví dụ: "Bạn Khang có 3 hộp, mỗi hộp 5 quả xoài… Có 6 bạn, mỗi bạn cũng có 15…
Tất cả có 90". DivMul còn đổi từ 4 bạn (chia) sang 6 bạn (nhóm) giữa chừng.

- Cả hai khóa đổi thành: "Cả nhóm có {z} bạn, kể cả bạn {who}, mỗi bạn có
  {r} {item}." — nhóm {z} bạn đã tính cả nhân vật nên tổng = {z}×{r}, khớp
  đáp án. Test mới: chuyện MulMul/DivMul luôn chứa "kể cả".

### NB3 — chuyện cộng/trừ đơn bậc 2: 63% bé có > 40 đồ vật

Ví dụ: "An có 88 cục tẩy… 97 cục tẩy", "An có 82 quả chuối" (923/1466 câu).

- Bộ sinh `singleBlank`: chuyện +/− ở bậc 2 chỉ giữ khi kho đồ {a} ≤ 40 và kết
  quả {c} ≤ 40 (dạng bare giữ nguyên khoảng số). Test mới: mọi số trong chuyện
  cộng/trừ đơn bậc 2 đều ≤ 40.

### NB4 — chuyện ngoặc Sub/MulSub: cho đi quá nhiều, có lúc còn 0, không tên

- `exprBracketsStorySub`: 48% cho đi > 30, 11% còn 0 ("Bạn có 93 cái kẹo.
  Bạn cho em 47 cái, cho Bình 44 cái"), mở bằng "Bạn có" không tên.
- `exprBracketsStoryMulSub`: 27% cho đi > 40 ("đã cho Bình 91 viên" trên 96),
  không nói ai có hộp.
- Sửa: chuyện Sub có tên nhân vật, kho kẹo {a} ≤ 40, mỗi lần cho {b}, {c}
  ≤ 30, còn lại ≥ 1. Chuyện MulSub có tên chủ hộp, cho đi {d} ≤ 40, còn lại
  ≥ 1. Bộ sinh `exprBracketsStory` rút lại biểu thức tới khi đạt giới hạn
  (tối đa 100 lần). Test mới: giới hạn số + còn lại ≥ 1 + chuyện mở bằng tên.

## Sửa thêm (mục "Nên sửa luôn")

- `patternSubStory`: "Số kẹo còn lại là:" → "Số kẹo lúc đầu và sau mỗi ngày
  là:" (số đầu dãy là số lúc đầu, chưa phải số còn lại).
- `chooseSignTwoStoryAddMul`/`SubMul`: bỏ "Số {item} đó đựng trong…" (nặng):
  "Bạn {who} mua thêm {x} hộp, mỗi hộp {y} {item}, được {r} {item}." /
  "Bạn {who} cho đi {x} hộp, mỗi hộp {y} {item}, tất cả {r} {item}."
- `chooseSignTwoStoryDivAdd` (và AddDiv, cùng mạch): "Tất cả có" →
  "Bây giờ bạn {who} có {target} {item}."
- Hoa và sách không bỏ vào rổ/hộp: thêm `BOX_NOUNS` (= `GROUP_NOUNS` trừ
  hoa, sách) trong `div-rem-contexts.ts`; chuyện ×/: một ô, mọi chuyện hai ô
  và câu worded của choose-all-correct đều dùng `BOX_NOUNS`. (Nhóm chia
  `divRemFloorGroups` vẫn dùng `GROUP_NOUNS` — hoa/sách chia nhóm là tự nhiên.)

## Kho câu sau khi giới hạn số (probe tạm, draws=2000)

Distinct mỗi bậc (cần ≥ 60/bậc cho M0):

| Dạng | Bậc 1 | Bậc 2 | Bậc 3 |
|---|---|---|---|
| expr-choose-sign | 954 | 1573 | 1950 |
| expr-brackets | 1920 | 1743 | 1778 |
| pattern-sub | 369 | 433 | 470 |
| choose-all-correct | 1881 | 1924 | 1924 |

Giới hạn số không làm kho câu xuống dưới ngưỡng. Variety floor chạy lại sau
khi rebase lên main có M0 (PR #179): `VARIETY_TODO.M1 = []`,
`TODO_CEILING = 62`, T20 B4 ≤ 37/60.

## Digest ghim lại (R321)

| Dạng | Trước R321 | Sau R321 | Vì sao đổi |
|---|---|---|---|
| expr-brackets | a1ebbaae | fa20bf90 | rút lại chuyện Sub/MulSub + thêm param `who` |
| choose-all-correct | 4c9118ae | bd6289fc | câu worded dùng `BOX_NOUNS` |
| pattern-sub | 5ef10440 | 5ef10440 | chỉ đổi chữ trong chuỗi (không vào digest) |
| div-rem-floor | f181834d | f181834d | không đổi |
| pattern-add | c0442f69 | c0442f69 | không đổi |
| expr-order | 2017dfa3 | 2017dfa3 | không đổi |
| pattern-skip-count | 956d97f6 | 956d97f6 | không đổi |

## Gates (sau R321)

- `npm run typecheck`: 0.
- `src/reasoning` + `catalog-seed-equal`: 190/190 xanh (gồm 5 test mới R321:
  NB1, NB2, NB3, NB4, BOX_NOUNS).
- Full `npm test`: xem log `~/workspace/m1-r321-full-test.log` (chạy nền sau
  khi sửa; 10 lỗi timeout 5000ms do máy yếu ở vòng R319 đã chạy lại solo
  33/33 xanh — vòng này kiểm lại tương tự).
- `npm run lint`: 0 lỗi + 10 cảnh báo cũ (CSS/e2e không đụng tới).
- `npm run build`: 0. Golden check: 0 (byte-identical).
- Bảng mẫu 80 câu sinh lại sau R321 (`~/workspace/m1-samples.txt`, probe tạm
  `r321-sample-probe.test.ts`, đã xóa); 7 chuyện hai-ô viết lại đã đọc kiểm
  bằng probe tạm (`r321-spot-probe.test.ts`, đã xóa).

## Nhắc chung cho M2 trở đi (reviewer dặn)

Trước khi mở PR, tự sinh 15 câu mỗi dạng × bậc và đọc như phụ huynh: số có
hợp với đồ vật và một bé lớp 3 không, chuyện có liền mạch không, tổng có khớp
không.
