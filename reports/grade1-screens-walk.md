# Đi hết các màn của bé lớp 1 (nhánh reviewer/save-code-for-every-child, đầu 63196cf1)

Kịch bản: `reports/r1157-walk.mjs` + `reports/r1157-walk2.mjs` (bản dựng xem trước của nhánh
đó trên cổng 4174, chạm thật bằng touchscreen, hồ sơ mới mỗi khung).
Khung: 834×1194, 1194×834, 390×664 (tiếng Việt + tiếng Anh), 844×390 (tai thỏ giả lập
bằng biến `--notch-left/right: 47px`; `env(safe-area-inset-*)` trong Chromium giả lập = 0).

Đường đi thật khác mô tả một chút: chọn bé lớp 1 là vào thẳng màn "Tiếng Anh lớp 1";
màn này không có thẻ sách/bản đồ chặng riêng — các khối và thẻ chặng nằm ngay trên màn,
cuộn dọc ở 390×664 (nội dung 1265 px, khung 582 px) và 844×390 (523/364), iPad hai
chiều vừa trọn không cuộn. Chặng 1 trả lời sai rồi đúng, "Câu tiếp theo" sang câu 2,
thoát bằng "Về thế giới", "Luyện tập hôm nay" (khoá tới khi xong chặng 1, hộp thoại
nói rõ), cửa hàng, cài đặt, về màn đầu bằng logo — trừ khung 844×390 dưới đây.

## Hai chỗ đáng ghi (đều đã chạm lại bằng chạm thật)

1. **Đổi ngôn ngữ bắt chọn lại bé.** Đang ở màn Tiếng Anh lớp 1, chạm nút EN là trang
   nạp lại và hộp "Ai đang chơi?" hiện lại trên màn chào; phải chạm tên bé lần nữa mới
   vào màn tiếng Anh. Lặp lại hai lần đều vậy. Ảnh: `r1157-en-picker-returns.png`.
   Sau khi chọn lại, đường tiếng Anh ở 390×664 sạch: cuộn hết màn (1242/582), chặng 1,
   trả lời đúng, thoát, luyện tập, cửa hàng, cài đặt, về màn đầu — không nút nào bị
   che, không cuộn ngang.
2. **844×390 không có đường về màn đầu.** Logo `.brand` bị ẩn (`display:none`) ở khung
   ngang thấp này và màn Tiếng Anh lớp 1 không còn nút quay lại/đổi bé nào khác (cài đặt
   cũng không có), nên bé không về được màn chào hay đổi người chơi nếu không nạp lại
   trang. Ba khung còn lại chạm logo là về màn chào. Ảnh: `r1157-844-home-no-brand.png`.

Ngoài hai chỗ trên: mọi màn đã đi (chọn bé, chào, Tiếng Anh lớp 1 trên/dưới, chặng 1
trước/sau trả lời, sau thoát, luyện tập, cửa hàng, cài đặt, về màn đầu) ở cả bốn khung
không có nút/chữ nào bị thứ khác che ở tâm nút, không tràn ngang. Đầu khối chặng ló ở
mép dưới 390×664 và 844×390 là phần cuộn tiếp, chạm cuộn lên là thấy trọn.

## Bản ghi profile cũ sau khi nhập mã lưu

Mỗi lần nhập ghi một profile id mới và gắn id đó vào ô của bé trong roster; bản ghi cũ
không bị xoá (`src/store/profile-replacement.ts:77-112`, chú thích "The previous
profile's rows stay untouched (no delete needed...)"). Chỗ chọn bé chỉ đọc hai id trong
roster (`src/store/profile-roster.ts:124-133`, `readRosterProfiles`) nên bản cũ không
hiện ở đó. Sau lần nhập, bản cũ chỉ còn được đọc đúng một lần trong chính lần nhập đó
để mang theo tuần quà/nhật ký quà của máy (`profile-replacement.ts:144-163`); ngoài ra
không chỗ nào đọc và không có lệnh xoá profile nào trong `src/store/` — các bản cũ nằm
lại trong IndexedDB vô hạn, mỗi lần nhập thêm một bộ hàng (profile, ví, tiến trình,
thống kê, meta) không ai dọn.

## Sao CEC

Chưa gieo lại được trong lượt này: bản dựng xem trước không có `window.__game` nên
không gọi được lệnh gieo; chỉ xác nhận bằng mã: sách CEC dùng `levelId: 'island'`
(`src/english/english-books.ts:69-71`).
