---
title: "Thi thử cuối học kì 1 cho hai bé (Term 1 practice test)"
description: "Mỗi bé một đề 10 câu, 1 điểm cho câu đúng ngay lần đầu, làm lại không điểm, không gợi ý. Lớp 3 phủ bài 1–44, lớp 1 phủ số, cộng trừ trong 10, hình và vị trí. Dùng lại hộp luyện tập, không xu, không XP, làm bao nhiêu lần cũng được."
status: pending
priority: P1
effort: "3 PR"
branch: muse-88/plan-practice-test-term-1
tags: [math, grade1, grade3, practice-test]
created: 2026-12-29
updated: "2026-12-29T02:00:00+07:00"
---

# Thi thử cuối học kì 1 cho hai bé (Term 1 practice test)

Chưa viết dòng code nào; bảng ô, mã kỹ năng thật và hai đề mẫu đầy đủ ở [slots-and-sample-tests.md](slots-and-sample-tests.md).

## Bé sẽ thấy gì
- **Lớp 3:** trên cùng hộp chọn bài ("Ôn theo bài"), trên nút "Học tiếp", có thẻ
  **"Thi thử cuối học kì 1"** (tiếng Anh: **"Term 1 practice test"**) kèm dòng nhỏ "10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý".
- **Lớp 1:** trang Toán, dưới các khối chặng, có nút cùng tên ("Thi thử cuối học kì 1" / "Term 1 practice test") và cùng dòng nhỏ. Nút loa đọc câu hỏi như mọi câu toán lớp 1.
- Mỗi đề **10 câu, mỗi câu 1 điểm**: chỉ câu đúng ngay lần đầu mới có điểm. Sai thì làm lại ngay
  trong câu đó, đúng sau thì qua câu nhưng **0 điểm** cho câu ấy. **Không có nút gợi ý**, lời nhắc
  khi sai chỉ là câu chung ("Chưa đúng, bé thử lại nhé"), không giải thích cách làm.
- Xong 10 câu: màn kết quả hiện **điểm trên 10**, mười vùng kiến thức với dấu đúng/sai từng vùng,
  và **tối đa 3 nút "Ôn lại"** cho các vùng sai — bấm vào là mở bài (lớp 3) hoặc chặng (lớp 1)
  **của đúng kỹ năng bé vừa làm sai**, không mở bài/chặng đại diện của ô. Chặng lớp 1 còn khoá thì
  mở chặng mở gần nhất phía trước **trong cùng khối**, và nhãn nút ghi số chặng thật sẽ mở. Có nút
  "Làm đề khác" và "Đóng".
- Làm bao nhiêu lần cũng được, mỗi lần một đề mới. **Không xu, không XP**, không sao, không chuỗi
  ngày. Câu đã làm vẫn ghi vào thống kê kỹ năng như câu luyện tập thường.

## Luật đề (cố định, không đổi theo bé)
| Điểm | Đã chốt trong kế hoạch |
|---|---|
| Phạm vi lớp 3 | Bài 1–44 (tập 1): số và cộng trừ đến 1 000, bảng nhân chia, một phần mấy, hình học, nhân chia trong 100 và 1 000, đo lường, biểu thức, bài toán hai bước |
| Phạm vi lớp 1 | Số đến 10, cộng trừ trong 10, hình phẳng, khối và vị trí. **Không** số đến 100, **không** độ dài, **không** thời gian |
| Cấu trúc | 10 ô cố định theo vùng kiến thức; mỗi ô rút 1 kỹ năng trong bể của ô; một đề không lặp kỹ năng |
| Độ khó | 5 câu bậc 1, 3 câu bậc 2, 2 câu bậc 3 — bậc của ô, không theo hộp Leitner của bé |
| Không lặp đề trước | Câu của đề trước không gặp lại ở đề sau (cơ chế `lastRunItems` sẵn có, phạm vi riêng từng bé) |
| Dùng lại | Hộp luyện tập và kỹ năng sẵn có; không dạng câu mới, không cách trả lời mới; "kiểm tra nhanh" (quick-check) không đụng tới |
| Ôn lại mở đâu | Bài/chặng của **kỹ năng thật đã rút và làm sai** (bảng ánh xạ + ngoại lệ ở [slots-and-sample-tests.md](slots-and-sample-tests.md)); nhãn nút ghi số bài/chặng thật sẽ mở |
| Chặng khoá (lớp 1) | Chặng đích còn khoá → chặng mở gần nhất phía trước trong cùng khối (chặng đầu khối luôn mở nên luôn có chỗ mở); nhãn ghi chặng đó, không ghi chặng đích |
| Câu nhiều bước | Trọn câu đúng ngay lần đầu mới 1 điểm, không tính điểm từng bước |
| Sai nhiều lần | Giữ luật hộp luyện: sai 3 lần ở một bước thì hiện đáp án bước đó rồi qua câu, câu ấy 0 điểm |
| Hơn 3 vùng sai | Nút ôn lại cho 3 vùng sai đầu tiên theo thứ tự ô; các vùng sai còn lại vẫn hiện dấu sai |
| Nút lớp 1 | Chỉ hiện khi khối 5 (hình và vị trí, chặng 22–25) đã sẵn sàng; không hiện đề thiếu hình/vị trí |
| Hộp Leitner | Sai ở đề vẫn hạ hộp Leitner và ghi thống kê như câu luyện thường; chỉ xu/XP bằng 0 |

## Phases
| Phase | Name | Status |
|---|---|---|
| 01 | [Chế độ kiểm tra trong hộp luyện tập](phase-01-core-test-mode.md): bậc cố định theo ô, tắt gợi ý, tắt xu/XP và luật chơi lại, màn kết quả dùng chung | pending |
| 02 | [Lớp 3: bảng ô bài 1–44, nút trên hộp chọn bài, nút ôn lại mở bài](phase-02-grade3-slots-entry-result.md); cần: 1 | pending |
| 03 | [Lớp 1: bảng ô số/cộng trừ 10/hình/vị trí, nút dưới các khối, nút ôn lại mở chặng](phase-03-grade1-slots-entry-result.md); cần: 1 và khối 5 (chặng 22–25) đã gộp | pending |

Ba PR, file không trùng nhau: PR 1 gộp trước, PR 2 và PR 3 làm song song trên nền PR 1.

## Thế nào là đạt
- Mọi đề đủ 10 câu, đúng 5/3/2 bậc, không lặp kỹ năng trong đề, không lặp câu của đề trước
  (đo bằng mô phỏng 200 đề liên tiếp mỗi lớp: 0 câu trùng với đề ngay trước).
- Điểm bằng số câu đúng ngay lần đầu; làm lại đúng không cộng điểm; không nút gợi ý ở mọi câu;
  ví xu/XP không đổi sau một đề trọn vẹn; thống kê kỹ năng có ghi.
- Màn câu hỏi: **không cuộn** ở mọi cỡ trong danh sách cỡ máy dưới đây, tiếng Việt và tiếng Anh;
  nút trả lời và nút bấm ≥ 56 px trên iPad, ≥ 44 px trên điện thoại.
- Màn kết quả: không cuộn ở cỡ iPad và điện thoại cao; ở khung thấp (ngang ≤ 393 px cao, dọc
  ≤ 568 px cao) chỉ **lưới 10 vùng cuộn trong khung của nó**, điểm và các nút hành động luôn đứng
  yên trong tầm nhìn, nút vẫn ≥ 44 px — không cuộn cả trang, không nút nào nằm ngoài màn.
- Nút ôn lại mở đúng bài/chặng của kỹ năng sai (kể cả ngoại lệ), chặng khoá lùi về chặng mở gần
  nhất cùng khối, nhãn khớp số thật sẽ mở — có test cho từng ngoại lệ và từng ca khoá.
- Đề mẫu trong [slots-and-sample-tests.md](slots-and-sample-tests.md) (hai seed 20261229 và
  20261230, mỗi lớp hai đề) sinh từ đúng mã kỹ năng và đúng bậc sẽ dùng, đọc được trọn câu kèm
  đáp án.

## Danh sách cỡ máy phải đo (cả ba phase dùng chung)
Điện thoại ngang thấp: 740×360, 667×375, 852×393, 667×331, 812×325, 874×352, 693×320, 640×360,
800×360. Điện thoại dọc: 360×640, 375×553, 320×568. iPad / cửa sổ chia: 748×670, 782×796,
795×760, 795×810, 981×950, 853×533, 962×601, 1250×800. Đo cả tiếng Việt và tiếng Anh.

## Test cũ phải sửa
Dự tính **không sửa dòng test cũ nào**: chế độ kiểm tra là tuỳ chọn mới, vắng mặt thì hộp luyện
chạy y như hôm nay. Test cũ phải chạy lại để chứng minh điều đó liệt kê ở từng phase. Vướng dòng
nào thì dừng lại hỏi anh.

## Luật chung
Repo công khai: không câu, hình hay đoạn nào của sách, không tên bé. Câu nào cũng phải có nghĩa
ngoài đời và đọc tự nhiên bằng tiếng Việt. Chỉ lên trang thật khi anh cho phép trong khung chat.

## Luật đã chốt (không còn câu hỏi chờ duyệt)
Năm điểm từng để hỏi nay là luật trong bảng "Luật đề" ở trên: trọn câu nhiều bước 1 điểm; sai
3 lần hiện đáp án như hộp luyện; hơn 3 vùng sai lấy 3 vùng đầu theo thứ tự ô; nút lớp 1 chờ khối
5; sai vẫn hạ hộp Leitner như luyện thường. Kế hoạch không còn mục câu hỏi.
