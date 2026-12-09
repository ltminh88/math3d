# Lần chơi mới khác lần gần nhất — đo lại sau phase 02–04 (phase 05)

**Tóm tắt cho anh:** bé chơi lại một bài, một chặng, Luyện tập hôm nay hay một chặng tiếng Anh thì không còn câu nào
lặp lại lượt liền trước mà lẽ ra tránh được. Trước: 51/210 dòng có câu lặp tránh được; nay: **0/210**. Chỗ còn
trùng đều là kho quá nhỏ (chữ cái CEC, đọc phân số, nhẩm tròn nghìn…): kho không đủ câu cho hai lượt liền nhau, nên
máy đo ghi là ô miễn, và số trùng bằng đúng mức bắt buộc.

- Trước = `last-run-overlap-before.md|json` (phase 01, #212, đo trên `ca41ddf7`).
- Sau = `last-run-overlap-after.md|json`, đo ngày 2026-12-09 trên `main` `a7d0cad9` (đã có #214, #216, #218, #219,
  #221, #222, #224), cùng máy đo, cùng hạt giống 20261113, rút mới ở mọi đường.
- Lệnh: `REPEAT_REPORT=1 REPEAT_REPORT_DIR=<thư mục nháp tương đối> npx vitest run tools/practice -t "last-run overlap report"`
  → 1 test xanh, mã thoát 0. Bài kiểm ghi ra tên `last-run-overlap-before.*` nên chạy vào thư mục nháp rồi đổi tên
  thành `-after`; trong `-after.md` chỉ sửa câu tiêu đề và hai câu mô tả đã cũ (ghi chú "chưa có M6", "thung lũng và
  xưởng không rút mới"), không đổi con số nào.

## Theo đích của kế hoạch

| Đích | Kết quả |
|---|---|
| Kho ≥ 2 × phần: trùng lượt trước = 0% ở bài, hôm nay, màn, chặng tiếng Anh | **đạt** — mọi dòng có mức bắt buộc 0% đều đo được 0% |
| Kho nhỏ: trùng ≤ mức bắt buộc, có tên ô miễn | **đạt** — 41 dòng có ô miễn, cả 41 dòng trùng = bắt buộc |
| Bảng nhân chia một bảng (B5, B6, B9–B12), hộp ≥ 2: (phép, cách hỏi) trùng = 0% | **đạt** — 0% ở cả 6 bài (trước 17,8–23,3%); test `last-run-avoid-sim.test.ts` (B5 hộp 2) xanh |
| Trong một lượt không có câu trùng | **đạt** — máy đo lặp cùng commit: 0 câu trùng trong lượt ở 81 bài, hôm nay, 5 màn |
| Chơi lại từng chặng màn (54 chặng, cả thung lũng và xưởng) | **đạt** — 0% ở cả 54 chặng |

## Tổng

| Nhóm | Trước | Sau | Bắt buộc |
|---|---|---|---|
| Toán (81 bài, 2 dòng hôm nay, 5 màn) | 2,4% | **0,2%** | 0,2% |
| Tiếng Anh (122 chặng) | 14,0% | **12,2%** | 12,2% |
| Dòng có trùng vượt mức bắt buộc | 51/210 | **0/210** | — |
| Dòng có ô kho nhỏ | 41 | 41 | — |

## Toán: từng dòng đổi

| Bài | Trước | Sau | Bắt buộc |
|---|---|---|---|
| B4 Bảng nhân 2, 5 và bảng chia 2, 5 | 36,7% | 0,0% | 0,0% |
| B5 Bảng nhân 3, bảng chia 3 | 23,3% | 0,0% | 0,0% |
| B6 Bảng nhân 4, bảng chia 4 | 17,8% | 0,0% | 0,0% |
| B8 Luyện tập chung | 8,9% | 0,0% | 0,0% |
| B9 Bảng nhân 6, bảng chia 6 | 18,9% | 0,0% | 0,0% |
| B10 Bảng nhân 7, bảng chia 7 | 17,8% | 0,0% | 0,0% |
| B11 Bảng nhân 8, bảng chia 8 | 20,0% | 0,0% | 0,0% |
| B12 Bảng nhân 9, bảng chia 9 | 18,9% | 0,0% | 0,0% |
| B15 Luyện tập chung | 20,0% | 0,0% | 0,0% |
| B41 Ôn tập nhân, chia phạm vi 100, 1 000 | 6,7% | 0,0% | 0,0% |
| B44 Ôn tập chung | 2,2% | 0,0% | 0,0% |
| B68 Tiền Việt Nam | 2,2% | 0,0% | 0,0% |
| B14 Một phần mấy (ô miễn) | 10,0% | 10,0% | 10,0% |
| B56 Nhân số bốn chữ số (ô miễn) | 10,0% | 10,0% | 10,0% |

Các bài còn lại, hai dòng hôm nay và 5 màn: 0% trước và sau. Kho phép bảng (`factPools` trong json) lớn hơn trước
nhờ cách hỏi mới (#218), ví dụ B4 nhân 12 → 15, chia 19 → 23; vì trùng phép bảng giờ là 0 ở mọi bài nên mức bắt buộc
tính bằng kho cũ hay kho mới đều không đổi kết luận.

## Tiếng Anh: từng dòng đổi hoặc có ô miễn

| Chặng | Trước | Sau | Bắt buộc |
|---|---|---|---|
| cec 1–7 (A–D … Y–Z) | 1,4–6,9% | 0,0% | 0,0% |
| cec 15, 21, 27, 33, 39, 45 (Ôn tập 1–6) | 3,3–14,4% | 0,0% | 0,0% |
| cec 9, 14, 20, 26, 32, 38 (nhận biết 4 chữ) | 40,0% | 40,0% | 40,0% |
| cec 48, 49 (A–Z · Xếp chữ 1, 2) | 40,0% | 40,0% | 40,0% |
| cec 10 A | 38,9% | 35,6% | 35,6% |
| cec 11 B | 32,2% | 30,0% | 30,0% |
| cec 12 C, 13 D | 38,9%, 37,8% | 34,4% | 34,4% |
| cec 16 E | 46,7% | 43,3% | 43,3% |
| cec 17 F | 38,9% | 31,1% | 31,1% |
| cec 18 G, 19 H | 42,2%, 41,1% | 34,4% | 34,4% |
| cec 22 I | 35,6% | 35,6% | 35,6% |
| cec 23 J | 34,4% | 31,1% | 31,1% |
| cec 24 K, 25 L | 42,2%, 41,1% | 34,4% | 34,4% |
| cec 28 M | 37,8% | 30,0% | 30,0% |
| cec 29 N, 30 O | 37,8%, 35,6% | 34,4% | 34,4% |
| cec 31 P | 33,3% | 30,0% | 30,0% |
| cec 34 Q | 37,8% | 34,4% | 34,4% |
| cec 35 R, 36 S, 37 T | 35,6%, 36,7%, 38,9% | 31,1% | 31,1% |
| cec 40 U | 42,2% | 35,6% | 35,6% |
| cec 41 V, 42 W | 38,9%, 37,8% | 34,4% | 34,4% |
| cec 43 X | 45,6% | 42,2% | 42,2% |
| cec 44 W–Z nhận biết | 26,7% | 24,4% | 24,4% |
| cec 46 Y | 37,8% | 34,4% | 34,4% |
| cec 47 Z | 35,6% | 31,1% | 31,1% |
| look 49 U12 Từ mới | 37,5% | 37,5% | 37,5% |
| look-wb 6 U4, 8 U5 | 12,5% | 12,5% | 12,5% |
| look-wb 7 Ôn tập 2 | 10,0% | 10,0% | 10,0% |

Các chặng LOOK, LOOK-WB và CEC còn lại: 0% trước và sau. `cec 44` có mức bắt buộc 21 → 22 câu vì kho tiếng Anh tính
từ 400 mẫu rút nên là số gần đúng; trùng đo được (22) vẫn bằng mức bắt buộc.

## Ô miễn (buộc phải trùng) và lý do

| Ô | Kho | Có ở | Vì sao không tránh được |
|---|---|---|---|
| `fraction-read` bậc 1 | 3 câu | B14 | Chỉ đọc 1/2, 1/3, 1/4 ở bậc 1 (danh sách miễn của kế hoạch đa dạng) |
| `mul-thousands-mental` bậc 1 | 5 câu | B56 | Khoảng nhẩm tròn nghìn có hạn (danh sách miễn) |
| `en-letters-*`, `en-sounds-*` chọn chữ | 4–5 câu | cec 9–49 (chặng chữ cái) | Mỗi nhóm chỉ có 4 chữ cái (A–D, E–H…); lượt có 10 câu |
| `en-listen-sentence` | 1 câu | cec 10–47 (chặng một chữ) | Ô nghe câu của chặng một chữ chỉ có 1 câu (anh đã chốt giữ câu theo chữ cái ở kế hoạch `261206`) |
| `en-trace-lower`, `en-trace-upper` | 1 câu | cec 10–47 | Chặng chỉ tô một chữ |
| `en-initial-sound-match` | 1–3 câu | cec 10, 16, 22, 40, 43 | Kho của ô chỉ có 1–3 câu |
| `en-words-y-z` nghe chọn hình | 4 câu | cec 44 | Kho của ô chỉ có 4 câu |
| `en-look-listen-sentence` | 3 câu | look 49 U12 | Kho của ô chỉ có 3 câu |
| `en-lwb-picture-order` | 1 câu | look-wb 6, 7, 8 | Mỗi chặng chỉ có một bài xếp tranh |

Với các ô này, máy rút lấy câu **lâu chưa gặp nhất** trước (quyết định (b), Q39 kế hoạch này); không treo, không báo
lỗi. Muốn bớt trùng ở đây thì phải thêm câu vào kho — việc nội dung riêng, anh quyết nếu muốn.

## Test chốt

`tools/practice/last-run-overlap-guard.test.ts` (tệp mới, không sửa test có sẵn): dựng lại báo cáo và đỏ nếu bất kỳ
bài, hôm nay, màn, chặng tiếng Anh hay chặng màn nào có trùng lượt trước vượt mức bắt buộc. Đã thấy đỏ đúng chỗ: cho
test đọc số đo cũ (`last-run-overlap-before.json`) thì đỏ ở phép kiểm, liệt kê 51 dòng vượt; trả lại số đo thật thì
5/5 xanh.
