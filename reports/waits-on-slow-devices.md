# Bé phải chờ bao lâu trên máy chậm (R1158)

Nền `reviewer/save-code-for-every-child` đầu `d723a964`, khung 1194×834, chạm,
CPU chậm 4 lần (`Emulation.setCPUThrottlingRate` rate 4), mỗi chỗ 5 lần.
Thời gian tính trong trang từ `pointerdown` tới lúc đáp án chạm được / màn hình
đổi (MutationObserver), kèm tổng longtask (>50 ms) chồng lên khoảng chờ.
Kịch bản: `waits-on-slow-devices.mjs`, `waits-profile.mjs`; số thô `waits-*.json`.

Lưu ý máy ảo vẽ 3D bằng phần mềm: thời gian tường gồm cả biên dịch shader trên
CPU. Trên iPad thật GPU biên dịch nhanh hơn nhiều, nhưng vẫn là lúc luồng chính
bị chiếm và chạm không ăn. Số longtask là phần chắc chắn thuộc luồng chính.

## Bảng xếp từ chậm nhất (trung vị / tệ nhất, ms)

| Chỗ | Trung vị | Tệ nhất | Longtask trung vị |
| --- | ---: | ---: | ---: |
| 1a mở trang → thẻ chọn bé chạm được | 12 503 | 14 144 | 6 695 |
| 1a bấm chơi → vào thế giới | 1 114 | 1 199 | 1 400 |
| 1b cổng đảo tiếng Anh (island) → đáp án | 674 | 1 358 | 896 |
| 1b cổng LOOK → đáp án | 619 | 794 | 625 |
| 1b cổng vườn → đáp án | 423 | 595 | 502 |
| 1b cổng tháp → đáp án | 377 | 873 | 413 |
| 1b cổng xưởng → đáp án | 330 | 806 | 601 |
| 1b cổng phố → đáp án | 324 | 780 | 2 181* |
| 1b cổng rừng → đáp án | 322 | 887 | 380 |
| 1b cổng hang → đáp án | 309 | 948 | 697 |
| 1b cổng ruộng → đáp án | 305 | 664 | 274 |
| 1b cổng thung lũng → đáp án | 295 | 789 | 310 |
| 1d rời vườn → về thế giới | 286 | 404 | 2 308* |
| 1b cổng pháo đài số → đáp án | 283 | 394 | 386 |
| 1b cổng chợ → đáp án | 280 | 497 | 381 |
| 1c tiếng Anh order-words chạm đầu | 206 | 351 | 245 |
| 1c tiếng Anh read-and-answer | 183 | 202 | 70 |
| 1c tiếng Anh trace-letter | 183 | 191 | 150 |
| 1c toán gõ số sai | 161 | 288 | 76 |
| 1c tiếng Anh number-pictures | 142 | 176 | 72 |
| 1e mở cửa hàng | 132 | 204 | 96 |
| 1c toán chọn nhiều chạm đầu | 110 | 207 | 254 |
| 1c tiếng Anh word-search | 109 | 197 | 134 |
| 1c toán Đúng/Sai sai / đúng | 102 / 100 | 205 / 509 | 150 / 86 |
| 1a chọn bé → nút chơi | 95 | 220 | 78 |
| 1e mở cài đặt / sổ dán hình / luyện tập | 95 / 92 / 89 | 106 / 271 / 204 | 69 / 92 / 275 |
| 1c tiếng Anh color-by-text / place-sticker / same-initial | 91 / 44 / 71 | 522 / 138 / 114 | 255 / 149 / 162 |
| 1c toán chọn một sai / đúng | 87 / 81 | 347 / 314 | 77 / 0 |
| 1d câu tiếp theo → đáp án chạm được | 86 | 96 | 71 |
| 1c tiếng Anh sentence-builder | 51 | 87 | 76 |
| 1e mở bản đồ | 32 | 207 | 176 |
| 1c toán nối cặp / xếp thứ tự chạm đầu | 19 / 14 | 91 / 77 | 183 / 76 |
| 1c tiếng Anh còn lại (letter-pick, fill-pattern, match-pairs, true-false, case-pair, listen-*) | 12–32 | ≤95 | 0–175 |
| 1c toán đồng hồ sai / đúng | 25 / 80 | 165 / 94 | 86 / 78 |

\* Longtask cửa sổ tường gồm cả việc sau khi màn đã đổi (đo bằng đồng hồ ngoài),
nên có chỗ lớn hơn thời gian chờ trong trang; coi là dấu hiệu luồng chính còn
bận tiếp sau đó, không phải thời gian bé chờ.

## CPU profile mười chỗ chậm nhất (một lượt mỗi chỗ, CPU×4)

Số thô `waits-profile.json`. Hàm chiếm thời gian nhất:

- Mở trang (tường 14 647 ms, mẫu 6 222 ms): `(program)` 2 418 ms (39%),
  `(idle)` 411, rồi các hàm đã nén tên trong bundle chính 301/256/177/163 ms.
  Phần lớn là chạy mã khởi tạo + dựng thế giới 3D trước khi thẻ chọn bé hiện.
- Bấm chơi (707 ms): `unlock` trong item-planner 84 ms (48% mẫu).
- Vào đảo / LOOK / vườn / tháp / xưởng / phố / rừng / hang: `getProgramInfoLog`
  và `getShaderInfoLog` chiếm 43–89% mẫu (vd xưởng 1 971+96 ms, vườn 1 152 ms,
  đảo 936+411 ms, rừng 909+409 ms). Đây là three.js biên dịch chương trình
  shader cho cảnh của màn khi vào màn lần đầu; trên máy ảo là CPU, trên iPad
  vẫn chặn luồng chính trong lúc biên dịch.

## Chạm lúc luồng chính bận quá 300 ms

- Lúc mở trang: chạm vào chỗ thẻ chọn bé sẽ hiện, các cú chạm bị xếp hàng và
  **được tính** khi thẻ hiện (thẻ bị chọn mà không cần chạm lại). Bé chạm sớm
  không mất, nhưng cũng không có phản hồi gì trong nhiều giây.
- Vào màn tiếng Anh: chạm đáp án trong lúc màn đang mở không ghi nhận được
  câu trả lời nào trước khi bảng câu hỏi hiện; cú chạm rơi vào cảnh/HUD.
  Chưa chứng minh được cú chạm đáp án sớm được tính sau.

## Đề xuất chữa năm chỗ đáng nhất (chưa viết mã)

1. Mở trang: hiện thẻ chọn bé trước, dựng thế giới 3D sau khi chọn bé (hoặc
   chia nhỏ việc dựng theo khung hình). Đây là chỗ chờ dài nhất và bé chưa
   được chạm gì.
2. Vào màn: biên dịch shader trước lúc bé còn ở thế giới (precompile khi tới
   gần cổng), hoặc dùng chung vật liệu/chương trình giữa các màn để vào màn
   sau không biên dịch lại.
3. Hai màn tiếng Anh vào chậm nhất: xem phần riêng của chúng ngoài shader
   (nạp câu hỏi/clip) — longtask trung vị 896/625 ms cao hơn mọi màn toán.
4. Bấm chơi: `unlock` của item-planner chạy đồng bộ; hoãn tới sau khi HUD hiện
   hoặc tính dần.
5. order-words/read-and-answer/trace-letter chạm đầu 183–206 ms: kiểm tra việc
   dựng lại bảng câu hỏi sau chạm đầu; các dạng tiếng Anh khác chỉ 12–51 ms.

Chưa đo: chạm đáp án đúng/sai riêng cho từng dạng tiếng Anh (chỉ chạm đầu),
và thời gian trên iPad thật.
