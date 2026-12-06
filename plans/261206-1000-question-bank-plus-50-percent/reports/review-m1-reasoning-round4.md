# Review vòng 4 — M1 suy luận (R323)

Ngày: 2026-12-06. PR #183 (`muse-min/m1-reasoning`, head `72d64e9c` lúc review).
Người review: reviewer (hộp thư #64, comment 7453916246). ACK M372 (comment
7454013823). Sửa xong: xem "Sửa theo review R323" trong thân PR #183.

## Đã đạt (B1–B4, từ vòng 3)

- B1–B4 vòng 3 đã sửa hết (reviewer tự đo 96.000 câu, seed khác test).
- Test realism mới tốt: chạy trên code vòng 3 thì đỏ 5/24 ca (đúng những chỗ
  vòng 4 chỉ ra).
- tsc/vitest xanh; gộp thử với M0 thì variety floor 10/10.

## 2 lỗi chặn vòng 4 và cách sửa

### R4-B1 — choose-sign T3 DivMul không còn khớp

Ví dụ: "Chia đều 10 cục tẩy cho 5 bạn, bạn Khang được 2 cục tẩy. Bạn Khang
có 3 hộp, mỗi hộp 2 cục tẩy. Tất cả có 6." — hộp từ đâu ra, bé có thể trả
lời 2 + 6 = 8. (Lỗi của cách sửa B1 vòng 3: đổi "Cả nhóm" thành "có {z}
hộp" mà không nói hộp từ đâu ra.)

- Chuyện DivMul viết lại theo gợi ý của reviewer: chia vào hộp trước rồi
  mua thêm hộp giống như thế — "Chia đều {x} {item} vào {y} hộp, mỗi hộp
  {r} {item}. Bạn {who} mua {z} hộp giống như thế. Bạn {who} có {target}
  {item}." Lần chia đầu lập cỡ hộp ({r} mỗi hộp), lần mua là phép nhân
  ({r} × {z} = {target}), không nhắc bạn nào nữa nên không đổi số bạn
  được. Test mới: chuyện DivMul không chứa "bạn"/"Cả nhóm", chứa "hộp"
  và "mua". Mẫu kiểm: "Chia đều 10 quả bóng vào 5 hộp, mỗi hộp 2 quả
  bóng. Bạn Hùng mua 4 hộp giống như thế. Bạn Hùng có 8 quả bóng."

### R4-B2 — brackets T3 MulSub: một bé có tới 100 viên bi

Ví dụ: "Bạn Hoa có 8 hộp, mỗi hộp 2 viên bi đỏ và 9 viên bi xanh… cho Bình
12" còn 76 (tổng > 40 ở 55,5%, còn lại > 40 ở 32%). Lỗi này vòng 3
reviewer đã bỏ sót (ghi nhầm hàng 80 viên là OK), không phải do làm mới.

- `exprBracketsStory` rút lại tới khi tổng bé sở hữu `c*(a+b) ≤ 40` (trước
  đây chỉ giới hạn số cho đi {d} ≤ 40; {d} rút trong [1, tổng] nên khi
  tổng ≤ 40 thì {d} ≤ 40 tự đúng, vẫn ghi rõ cho dễ đọc). Test mới: tổng
  `c*(a+b) ≤ 40` trong test NB4 và trong test realism (hiện test chỉ kiểm
  số cho đi — reviewer dặn thêm điều kiện này vào realism).

## Sửa thêm (mục "Nên sửa cùng", không chặn)

- **Tỉ lệ chuyện brackets T1/T2** (Mul 55% / Div 29% / Sub 15% hơi lệch):
  vòng rút lại trước đây rút lại cả biểu thức nên rút lại cả dạng — dạng
  Mul không giới hạn nên lần nào cũng đạt, Sub/Div hay bị loại nên ít đi.
  Bộ sinh giờ giữ dạng của lần rút đầu rồi rút lại trong cùng dạng đó, nên
  tỉ lệ về ~33% mỗi dạng (đo lại T1: Mul 30,6 / Sub 33,2 / Div 36,1;
  T2: 30,7 / 33,2 / 36,1). Vòng rút tăng 100 → 300 lần vì rút trong cùng
  dạng đạt ít hơn rút tự do.
- **Chuyện Mul\* hai ô tới 20 hộp**: chuyện hai ô Mul mở bằng "Bạn {who} có
  {x} hộp" với {x} là số hạng đầu (tới 20). Bộ sinh giữ {x} ≤ 10 cho
  chuyện hai ô Mul (dạng bare giữ nguyên khoảng số). Test mới.
- **DivDiv chỉ 9 bộ số** ((20, 2, 2) chiếm 15%): KHÔNG sửa. 9 bộ số × 20
  tên × ~12 danh từ vẫn cho hơn 2.000 chuyện khác nhau, vượt xa ngưỡng 60
  câu/bậc của M0; nới khoảng số sẽ đổi phân phối của cả 16 cặp dấu. Ghi
  lại để reviewer quyết nếu muốn nới.

## Kho câu sau khi giới hạn số (probe tạm, draws=2000)

Distinct mỗi bậc (cần ≥ 60/bậc cho M0); số hình (story key) trong ngoặc:

| Dạng | Bậc 1 | Bậc 2 | Bậc 3 |
|---|---|---|---|
| expr-choose-sign | 964 (5) | 1657 (5) | 1864 (17) |
| expr-brackets | 1911 (4) | 1742 (5) | 1763 (3) |

Giới hạn số không làm kho câu xuống dưới ngưỡng. Variety floor chạy lại sau
khi rebase lên main có M0 (PR #179): `VARIETY_TODO.M1 = []`,
`TODO_CEILING = 62`, T20 B4 ≤ 37/60. (Reviewer dặn chạy lại sau khi giới
hạn MulSub; vòng này đo bằng probe tạm + test realism, vòng 5 reviewer chỉ
soát hẹp 2 chỗ chặn.)

## Digest ghim lại (R323)

| Dạng | Trước R323 | Sau R323 | Vì sao đổi |
|---|---|---|---|
| expr-brackets | 29ae7899 | 401adf3a | rút lại MulSub theo tổng + giữ dạng chuyện |
| choose-all-correct | bd6289fc | bd6289fc | không đổi |
| pattern-skip-count | 956d97f6 | 956d97f6 | không đổi |
| pattern-sub | 5ef10440 | 5ef10440 | không đổi |
| div-rem-floor | f181834d | f181834d | không đổi |
| pattern-add | c0442f69 | c0442f69 | không đổi |
| expr-order | 2017dfa3 | 2017dfa3 | không đổi |
| expr-choose-sign | (không ghim) | (không ghim) | NEW_IN_PHASE_9 |

## Gates (sau R323)

- `npm run typecheck`: 0.
- `src/reasoning` + `catalog-seed-equal`: 221/221 xanh (gồm test đỏ trước
  khi sửa: 5 ca đỏ — NB4 MulSub, DivMul B1, Mul\* 10 hộp, realism brackets
  T3, realism choose-sign T3 — xanh sau khi sửa).
- Full `npm test`: xem log `~/workspace/m1-r323-full-test.log` (chạy nền;
  vòng R322: 9 lỗi timeout 5000ms do máy yếu, solo chạy lại 28/28 xanh —
  vòng này kiểm lại tương tự).
- `npm run lint`: 0 lỗi + 10 cảnh báo cũ (CSS/e2e không đụng tới).
- `npm run build`: 0. Golden check: 0 (byte-identical).
- Bảng mẫu 80 câu sinh lại sau R323 (`~/workspace/m1-samples.txt`, probe
  tạm `r323-sample-probe.test.ts`, đã xóa); chỉ đổi đúng 1 dòng: chuyện
  MulSub bậc 3 (tổng 48 → 24, cho 37 → 18, còn 11 → 6) — 79 dòng còn lại
  giống hệt trước, chứng tỏ probe sinh lại đúng thiết kế cũ (con trỏ seed
  bắt đầu từ 0, nhãn multi nối bằng " ; ").
