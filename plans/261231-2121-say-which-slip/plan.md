---
title: "Bé nhầm kiểu gì, máy nói đúng kiểu đó (Toán lớp 3)"
description: "Bấm sai nút nào thì nghe lời đúng với chỗ nhầm đó, thay cho câu chung \"Chưa đúng rồi\""
status: done
priority: P2
branch: reviewer/say-the-slip
tags: [math3, wrong-answers]
created: 2026-12-31
updated: "2027-01-02T03:14:47+07:00"
---
# Bé nhầm kiểu gì, máy nói đúng kiểu đó

## Vì sao

Mỗi nút sai trong game vốn là một kiểu nhầm trẻ hay mắc. Nhưng nhiều nút bấm vào chỉ nghe câu
chung "Chưa đúng rồi, bạn thử lại nhé", bé không biết mình nhầm ở đâu.

Đo trên 162 dạng Toán lớp 3, ba bậc khó, 60 câu mỗi bậc (41 259 nút sai):

| | Có lời riêng | Còn câu chung |
|---|---|---|
| Bây giờ | 34% | 66% |
| Sau thay đổi này | 70% | 30% |

30% còn lại gần như toàn là nút "gần đúng" (ví dụ đúng là 48, nút ghi 47). Với nút đó máy không biết bé
nhầm thế nào, nên giữ câu chung thay vì đoán.

## Bé sẽ nghe gì

| Câu hỏi | Bé bấm | Máy nói |
|---|---|---|
| 2 × 6 − 2 = ? (10) | 8 | Có cả nhân, chia lẫn cộng, trừ thì làm nhân, chia trước nhé. |
| 1/7 đọc thế nào? | một phần chín | Bạn xem lại số nằm dưới dấu gạch: đó là số phần bằng nhau đấy. |
| Phim bắt đầu 7 giờ, dài 20 phút (7:20) | 6:40 | Kết thúc thì phải muộn hơn lúc bắt đầu. Bạn đếm tới, đừng đếm lùi nhé. |
| Đường kính 4 cm, bán kính? (2 cm) | 8 cm | Bạn nhân đôi rồi. Bán kính ngắn hơn đường kính, hay dài hơn nhỉ? |
| Vườn dài 5 m, rộng 4 m, chừa cổng 3 m, hàng rào? (15 m) | 21 m | Chỗ chừa ra thì không phải rào hay viền. Vậy phải thêm hay bớt nhỉ? |
| Khối lập phương, mỗi cạnh 5 bông hoa (60) | 5 | Đó mới là số bông ở một cạnh. Khối lập phương có mấy cạnh nhỉ? |
| Bình 100 ml có 4 vạch, nước tới vạch 3 (75 ml) | 3 ml | Bạn đếm số vạch rồi. Mỗi vạch ứng với bao nhiêu mi-li-lít nhỉ? |
| Làm 8 cái bánh, bạn kia giảm đi 2 lần | 8 − 2 + 8 | "Giảm đi 2 lần" khác với bớt đi 2. Bạn đọc lại đề nhé. |

Tất cả 173 lời, có bản tiếng Anh. Lời dùng ở các màn Toán lớp 3 có nút chọn,
trong hộp luyện tập và luyện hằng ngày.

## Luật cho mỗi lời

- Đúng với chính câu hỏi và nút bé vừa bấm: máy tính lại từ số và hình của câu đó.
- Không nói ra đáp án.
- Không quá 96 chữ cái, giọng nhẹ nhàng, chỉ cho bé chỗ cần nhìn lại.
- Không chắc thì giữ câu chung.
- Lời cũ đang có trong game giữ nguyên và được ưu tiên.

## Test cũ cần sửa (đã duyệt ngày 01/01/2027)

Chạy cả bộ test đơn vị: sáu test cũ đỏ, vì chúng bắt máy phải nói câu chung ở đúng những nút nay có lời
riêng. Nội dung sửa từng dòng ở [old-test-changes.md](old-test-changes.md).

| Test cũ | Đang bắt | Sửa thành |
|---|---|---|
| Đếm ô vuông (cm²) | chỉ nhầm đơn vị có lời riêng | thêm ba kiểu nhầm có lời riêng, "gần đúng" vẫn câu chung |
| So sánh hai phép tính | nhầm dấu: câu chung | phải là lời "tính hai bên trước" |
| Gấp lên, thêm, giảm đi, bớt đi | các nút khác: câu chung | câu chung, hoặc đúng hai lời mới |
| Nhận biết tờ tiền | câu chung | phải có lời riêng |
| Màn chợ: vẫn nói được câu chung | thử bằng câu tờ tiền | thử bằng câu quay kim đồng hồ |
| Màn thung lũng: vẫn nói được câu chung | thử bằng câu phân loại hình | thử bằng câu trung điểm |

Không hạ ngưỡng, không bỏ kiểm tra nào.

## Các bước

| Bước | Tình trạng |
|---|---|
| 1. Viết 173 lời và bảng chọn lời | xong |
| 2. Test tính lại từng lời trên câu hỏi thật; 19 lần cố ý làm sai đều bị bắt | xong |
| 3. Người khác đọc như người lạ, sửa chỗ khó hiểu | xong |
| 4. Duyệt, sửa sáu chỗ test cũ | xong |
| 5. Người khác soát code; đo thẻ ở cửa sổ nhỏ, vì lời dài hơn câu chung có thể làm thẻ phải cuộn | xong |
| 6. Mở PR, chạy đủ test trên GitHub, đưa vào nhánh chính | xong |

Chưa làm trong lần này: câu bé phải gõ số (không có nút để biết bé nhầm kiểu gì), Toán lớp 1.
