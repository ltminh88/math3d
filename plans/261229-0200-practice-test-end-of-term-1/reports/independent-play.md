# Thi thử cuối học kì 1 — chơi thử độc lập

Chơi trên bản dựng test (`npx vite build --mode test`) của main
`539d2decd82fdf96417b817498f76dca3d4dbb28`, chạm thật trên màn hình, đáp án
tính từ chữ nhìn thấy như một bé chưa biết trước đề. Không sửa mã game,
không mở PR. Ảnh chụp chỉ để ở máy, không đưa vào nhánh.

## Đã chơi

Mỗi lớp sáu đề, cả hai thứ tiếng (lớp 3: đúng hết, sai mọi câu, sai câu
cuối bằng tiếng Việt; sai câu đầu, sai ba lần liền một câu, hai đề liên
tiếp bằng tiếng Anh. Lớp 1: đúng hết, sai câu cuối, sai mọi câu bằng tiếng
Việt; sai câu đầu, sai ba lần liền, hai đề liên tiếp bằng tiếng Anh), cộng
thêm hai đề làm sai hết để chạm nút Ôn lại, và các lượt tương tác riêng.
Điểm người chơi tự tính (đúng lần đầu) đối chiếu với điểm màn kết quả:

| Đề | Điểm màn kết quả | Đúng lần đầu tự đếm |
| --- | --- | --- |
| Lớp 3, tiếng Việt, đúng hết (theo sức người chơi) | 4/10 | 4 |
| Lớp 3, tiếng Việt, sai mọi câu | 1/10 | 0 (một câu chọn "sai" hoá ra đúng) |
| Lớp 3, tiếng Việt, sai câu cuối | 2/10 | 2 |
| Lớp 3, tiếng Anh, sai câu đầu | 3/10 | 3 |
| Lớp 3, tiếng Anh, sai ba lần liền | 2/10 | 2 |
| Lớp 3, tiếng Anh, hai đề liên tiếp | 2/10 rồi 2/10 | 2 rồi 2 |
| Lớp 1, tiếng Việt, đúng hết (theo sức người chơi) | 2/10 | 2 |
| Lớp 1, tiếng Việt, sai câu cuối | 2/10 | 2 |
| Lớp 1, tiếng Việt, sai mọi câu | 3/10 | 0 (ba câu chọn "sai" hoá ra đúng) |
| Lớp 1, tiếng Anh, sai câu đầu | 2/10 | 1 (một câu chọn "sai" hoá ra đúng) |
| Lớp 1, tiếng Anh, sai ba lần liền | 2/10 | 2 |
| Lớp 1, tiếng Anh, hai đề liên tiếp | 3/10 rồi 4/10 | 3 rồi 4 |
| Lớp 3, tiếng Anh, sai hết để chạm Ôn lại | 0/10 | 0 |
| Lớp 1, tiếng Việt, sai hết để chạm Ôn lại | 1/10 | một câu chọn "sai" hoá ra đúng |

Điểm thấp ở các đề "đúng hết" là do người chơi tự tính sai ở câu tranh,
hình học và biểu đồ nhiệt độ, không phải lỗi game: mỗi lần như vậy game
nhắc "Chưa đúng rồi, bạn thử lại nhé." / "Not quite, try again.", không lộ
đáp án, làm lại đúng không cộng điểm.

## Đúng như luật đề

- Điểm bằng số câu đúng lần đầu ở mọi đề; làm lại không thêm điểm, kể cả
  câu nhiều bước (một bước sai là câu không điểm).
- Sai ba lần liền một bước: game điền đáp án, nói "Không sao đâu! Mình đã
  điền đáp án rồi, mình làm tiếp nhé." / "That's okay! The answer is filled
  in; let's keep going." rồi đi tiếp, không kẹt.
- Trong đề không thấy nút gợi ý ở bất kỳ câu nào; nhắc sai là câu chung,
  không giải thích, không lộ đáp án. Nút gợi ý chỉ hiện khi đã vào bài ôn.
- Xu giữ nguyên 0 trước và sau mọi đề; XP trong Cài đặt vẫn 0. Không thấy
  sao hay chuỗi ngày cộng thêm.
- Thống kê có ghi: sau mỗi đề, dữ liệu lưu trên trình duyệt thay đổi
  (danh sách câu đã gặp dài ra, dùng để tránh lặp câu ở đề sau).
- Màn kết quả: điểm /10, mười vùng đúng/sai, tối đa ba nút Ôn lại cho các
  vùng sai đầu tiên, nút Làm đề khác và Đóng. Đề sai hết lớp 3 cho đúng ba
  nút: Bài 1, Bài 3, Bài 13. Lớp 1, vùng có chặng đang khoá hiện nút với
  chặng đang mở gần nhất (Chặng 1) và nhãn ghi đúng số sẽ mở.
- Chạm Ôn lại lớp 3 mở đúng bài của vùng sai (Bài 1, "Ôn lại số đến
  1 000"). Chạm Ôn lại lớp 1 (Đếm, Chặng 1) đóng hộp thi thử và đưa về khu chặng; tên chặng trên màn hình 3D không ghi lại được trong lượt này.
- Hai đề liên tiếp bằng nút Làm đề khác: đề hai mở ngay, không gặp lại
  nguyên văn câu nào của đề một trong các lượt đã chơi (chỉ trùng dạng
  nút chọn chung như "> | < | ="). Trong một đề, mười vùng khác nhau,
  không hai câu cùng vùng.

## Tương tác

- Dừng lại giữa đề: hộp đóng, vào lại đề được từ đầu. Nút đóng (×) cũng
  đóng hộp, không kẹt.
- Tải lại giữa chừng: quay về màn hình chính, không kẹt, không cộng điểm
  hay xu cho đề dở.
- Xoay máy ngang → dọc giữa đề: vẫn câu đang làm, không cuộn.
- Đổi người chơi qua Cài đặt → Đổi người chơi, rồi đổi lại: cả hai lần đều
  về đúng người, xu/XP không đổi.
- Chạm nhanh hai lần vào nút câu tiếp: chỉ sang câu kế tiếp (câu 2, không
  nhảy câu 3), không cộng hai lần.
- Không lỗi trang (pageerror) nào trong mọi lượt.

## Cỡ màn hình

Mở đề ở 1194×834, 834×1194, 795×834, 412×839, 375×667, 740×360 và
667×375 (luân phiên lớp 3 tiếng Việt / lớp 1 tiếng Anh): vùng câu hỏi
không cuộn, trang không cuộn ở mọi cỡ. Nút nhỏ nhất đo được cao 44–45px
ở mọi cỡ, kể cả iPad — nếu luật đòi nút ≥56px trên iPad thì nút nhỏ nhất
này (nút phụ như Dừng lại/bàn phím số) chưa đạt; nút đáp án chính không
đo riêng trong lượt này.

## Đọc câu như bé

- Nghĩa rõ, đáp án đúng duy nhất ở các câu đã gặp; lớp 1 chỉ số trong 10,
  cộng trừ trong 10, hình phẳng/khối/vị trí, không số đến 100, độ dài hay
  thời gian. Lớp 3 đúng tầm bài 1–44.
- Tiếng Anh tự nhiên, ví dụ "Work it out in your head", "How many marbles
  do they have altogether?", "Stop for now". Hai chỗ hơi cứng nhưng hiểu
  được: "Make 252 ml 7 times smaller" và "Nam has Mai's number of flowers
  divided by 5". Bản này còn viết dấu chia ":" trong tiếng Anh (ví dụ
  "49 : 7 + 38"); việc đổi sang "÷" nằm ở nhánh khác, chưa có trên main
  này.

## Lỗi tìm thấy

Không tìm thấy lỗi game nào phải báo. Các lần tưởng lỗi đều là người chơi
tự tính sai hoặc đọc màn hình quá sớm; làm lại đúng bước cho kết quả đúng
luật đề.

## Đã thử / chưa thử

Đã thử: sáu kịch bản mỗi lớp cả hai thứ tiếng tới màn kết quả; điểm khớp
đúng-lần-đầu; sai ba lần hiện đáp án đi tiếp; không gợi ý, nhắc sai không
lộ đáp án; xu/XP không đổi; thống kê có ghi; Ôn lại mở đúng bài/chặng,
chặng khoá lùi chặng mở gần nhất; Dừng lại, nút đóng, tải lại, xoay máy,
đổi người chơi quay lại, chạm nhanh hai lần; bảy cỡ màn hình ở câu đầu;
đọc câu và tiếng Anh trong các đề đã chơi.

Chưa thử: chạm nhanh hai lần vào nút đáp án (câu đầu các lượt tương tác là
bàn phím số, không phải nút chọn); mọi cỡ màn hình ở mọi câu và ở màn kết
quả (chỉ câu đầu, cộng màn kết quả ở 1194×834 không cuộn); nút đáp án
chính cao bao nhiêu px trên iPad; sao/chuỗi ngày khi người chơi đã có sẵn
tiến trình (mọi lượt bắt đầu từ 0); đề lớp 1 khi khối 5 chưa sẵn sàng
(nút thi thử vẫn hiện và chơi được ở bản dựng test này).
