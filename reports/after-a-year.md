# Game sau một năm chơi — đo và chụp (không sửa mã)

Bản test của `d723a964f9fa4651fb276267a033c8d5bda8616d`, dựng `npx vite build --mode test`,
chạy trên máy muse-min (SwiftShader). Kịch bản: `reports/after-a-year-probe.mjs`
(lượt 834×1194 kiểm lại bằng `reports/recheck-834.mjs`, xem mục cuối).

## Cách dựng hai trạng thái

Gieo bằng `window.__game.seedProgress / seedStageProgress`; phần không có lệnh gieo
ghi thẳng IndexedDB `math3d` đúng dạng `src/store/` ghi.

- Bé lớp 3: cầu xong, nhiệm vụ xong, 12 màn mọi chặng 3 sao (10 màn toán 5–6 chặng,
  đảo tiếng Anh 49 chặng, đảo Look 52 chặng); ví 99 999 xu T + 99 999 xu E;
  250 000 XP; chuỗi 365 ngày tính tới hôm qua (hôm nay chưa luyện); nhật ký quà
  52 tuần (mới nhất chờ trao, còn lại đã dùng); mua hết 47 món, đang mặc/đặt đủ;
  262 fact/skill hộp 5, lần thấy cuối 40 ngày trước — mọi kỹ năng đến hạn ôn.
- Bé lớp 1: đảo tiếng Anh 49, Look 52, vở bài tập LOOK 21, sách Extra LOOK 57 chặng,
  tất cả 3 sao (gieo rộng hơn "sách không cần gói" để chắc chắn phủ); 99 999 xu T/E;
  150 000 XP (task không nêu, tự chọn); chuỗi 365 ngày; nhật ký quà 52 tuần.

Đi chạm thật ở 1194×834, 834×1194, 390×664 (vi + en), 844×390 (tai thỏ giả 47px):
chọn bé, màn đầu, thế giới + thẻ nhiệm vụ, bản đồ + chạm từng thẻ vùng (13 thẻ),
luyện tập hôm nay, ôn theo bài, kiểm tra nhanh (qua VLM), sổ dán hình hết 16 trang,
cửa hàng 4 thẻ cuộn tới đáy, nhật ký quà, cài đặt, xuất mã lưu. Bé lớp 1: màn tiếng
Anh cuộn trên→dưới, luyện tập hôm nay, cửa hàng 4 thẻ, cài đặt, xuất mã.
Không màn nào cuộn ngang.

## Ba số đo mỗi bé (máy này, SwiftShader)

| Số | Bé lớp 3 | Bé lớp 1 |
|---|---|---|
| Mở trang tới màn đầu | hồ sơ mới 5 253/5 145/5 264 ms; hồ sơ đầy 27 101/24 718/21 489 ms | cùng hồ sơ đầy như lớp 3 (đo chung) |
| Độ dài mã lưu | 26 204 ký tự | 24 019 ký tự |
| Nhập lại mã (từ lúc bấm xác nhận, gồm PIN + ghi đè) | 36 923 ms | 36 302 ms |

Hồ sơ đầy mở chậm gấp khoảng 4–5 lần hồ sơ mới trên máy này. Chưa rõ nguyên nhân
(không sửa mã nên không đào sâu); số tuyệt đối trên iPad thật sẽ khác.

## Lỗi và điểm đáng ghi

1. **Số lớn không tách hàng nghìn.** HUD "99999" xu T/E, "250000 XP · Cấp cao nhất";
   cài đặt "250000 XP tích lũy · 52400 Lượt trả lời · 95%"; cửa hàng "99999 xu T".
   Vừa khung ở mọi khung, không cắt/đè, nhưng khác quy ước tách số của sách.
   Ảnh: `after-a-year-grade3-world-1194x834.png`.
2. **Nút đóng bản đồ lòi khỏi mép phải ở 1194×834**: x=1 155, rộng 46 → mép phải
   1 201, lòi 7px. Vẫn chạm được. 834×1194/390×664/844×390 không bị.
   Ảnh: `after-a-year-grade3-map-1194x834.png`, `after-a-year-grade3-map-834x1194.png`.
3. **Tên vùng bị cắt dọc 3px**: `#area-name` hộp cao 19px, nội dung 22px, mọi khung
   ("Làng Khởi Đầu" / "Starting Village"). Nhìn ảnh thì chữ vẫn đọc được.
4. **Nhãn cổng trong thế giới đè nhau** khi mọi cổng đã xong (góc trên phải ảnh
   thế giới: các nhãn "Cổng … Đã hoàn thành ★★★" chồng lên nhau, mờ). Không chặn
   chạm; chỉ khó đọc.
5. Nhỏ: nhãn VLM ở 390×664 bị thứ khác che ở tâm; vài dòng bài trong "Ôn theo bài"
   và tiêu đề khối ở màn tiếng Anh 390×664 bị tiêu đề dính che ở tâm khi đang cuộn
   (cuộn tiếp thì chạm được); chi tiết bản đồ đảo tiếng Anh/Look: danh sách
   "Chơi lại chặng…" 49/52 dòng, một phần nút bị danh sách vùng/bản đồ che ở tâm
   khi chưa cuộn trong khung chi tiết.

## Chỗ không lỗi (đã kiểm)

- Thẻ nhiệm vụ khi xong hết: "CHÚC MỪNG BẠN — Bạn đã qua cả mười một thử thách!
  Hôm nay: chưa luyện. Bạn có thể luyện thêm cùng VLM, hoặc ghé Cửa hàng trong
  làng để tiêu xu." Lời mời còn chỗ làm thật: luyện tập hôm nay mở 15 câu,
  kiểm tra nhanh mở 12 câu, ôn theo bài mở danh sách bài.
- Bé lớp 1 xong hết: màn tiếng Anh hiện đủ 8 khối "8/8 chặng · 24 sao" …, lời mời
  "Chọn một chặng để chơi" + luyện tập hôm nay + cửa hàng đều dùng được.
  Ảnh: `after-a-year-grade1-home-390x664.png`.
- Danh sách dài đều cuộn được, không che nút đóng: ôn theo bài (1 382/744px ở
  1194×834), cửa hàng từng thẻ (972–1 195/744), nhật ký quà 52 tuần trong thẻ
  phần thưởng, sổ dán hình 16 trang lật hết bằng "Trang sau", màn tiếng Anh
  bé lớp 1 (1 061/582px ở 390×664).
- Không màn trống, không lời mời dẫn tới chỗ không còn gì để làm.
- Nhật ký quà hiện trùng món mới nhất trong lượt gieo này là do cách gieo:
  mốc thời gian của tuần quà và của dòng nhật ký lệch nhau nên dòng ảo "legacy"
  được thêm vào. Lúc mua thật hai mốc bằng nhau (`legacyEntryFromWeek` kiểm
  `e.at === at`) nên không trùng. Không phải lỗi game.

## Chưa kiểm / lưu ý đo

- Safari thật chưa kiểm; tai thỏ 844×390 là giả lập CSS 47px.
- Lượt 834×1194 đầu tiên của kịch bản chính cho bố cục 1194 (đổi khung bằng
  `setViewportSize` không có `isMobile`); đã kiểm lại riêng bằng
  `reports/recheck-834.mjs` (nhập mã lưu vào ngữ cảnh `isMobile` 834×1194 rồi đi
  lại các màn chính): bản đồ, thẻ vùng, luyện tập, ôn bài, sổ dán hình, cửa hàng,
  cài đặt, xuất mã đều sạch, không cuộn ngang. Riêng cài đặt/xuất mã của bé lớp 1
  ở 834×1194 chưa chạm lại được trong lượt kiểm lại (hộp thoại còn mở); các khung
  còn lại và bé lớp 3 ở 834×1194 đều sạch.
- "Học tiếp: Bài 8" và vài bài chưa 3 sao trong "Ôn theo bài" là do danh sách
  kỹ năng gieo (162 mã đọc từ catalog) chưa phủ hết kỹ năng của bài; không kết
  luận là lỗi game.
- Thời gian nhập mã gồm cả chờ PIN/ghi đè trong kịch bản; phần máy xử lý thuần
  ngắn hơn.
