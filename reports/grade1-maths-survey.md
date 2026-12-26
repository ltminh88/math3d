# Khảo sát toán lớp 1 — dùng lại được gì, còn thiếu gì

Tóm tắt cho phụ huynh: phần lớn bộ sinh câu của trò chơi dùng lại được cho lớp 1
chỉ bằng cách hạ giới hạn số (số đến 10, 20 rồi 100; cộng trừ không nhớ),
vì các dạng câu số, so sánh, sắp xếp, hình phẳng, hình khối, đồng hồ giờ đúng
và ngày trong tuần đều đã có sẵn kèm hình vẽ. Cái thiếu thật sự là cách trình
bày cho bé đọc chậm: đếm vật bằng hình chạm được, khung mười ô, và câu hỏi
ngắn đọc thành tiếng. Nên làm trước số đến 10 và cộng trừ trong 10 bằng hình
đếm, vì đó là nền của cả năm lớp 1 và gần như không cần bộ sinh mới. Đo độ dài
bằng xăng-ti-mét và số đến 100 làm sau, khi bé đã quen mặt số hai chữ số.
Chưa ai chốt làm; bản này chỉ khảo sát.

Phạm vi: nội dung môn Toán lớp 1 theo chương trình GDPT 2018 (chỉ nêu đầu mục
nội dung, không chép câu nào từ sách). Mỗi mục ghi bộ sinh đang có, giới hạn
số phải đổi, bước trả lời đang có, hình đang có, và cái phải làm mới.
Bước trả lời dùng chung: `src/levels/shared/planned-steps.ts` — nhập số,
chọn một, chọn nhiều, đúng/sai, chỉnh đồng hồ, sắp xếp thẻ, nối cặp.
Đọc thành tiếng: đã có `src/core/audio/speech-narrator.ts` (giọng đúng ngôn
ngữ, theo cài đặt đọc thành tiếng) và nút loa ở màn tiếng Anh; màn toán
chưa gắn nút loa cho từng câu.

## 1. Số đến 10 (đếm, đọc, viết, so sánh trong 10)

- Dùng lại: `src/numbers/` — `num-read-write-1000`, `num-compare-1000`,
  `num-neighbors-1000`, `num-order-1000`, `num-sequence-1000`
  (`compare-generators.ts`, `neighbour-sequence-1000-generators.ts`,
  `order-generators.ts`, `place-value-read-generators.ts`,
  `number-words-vi.ts` đọc số thành chữ). Đổi giới hạn: trần 1 000 → 10,
  bỏ hàng chục/trăm, số liền trước/sau kẹp trong 0–10.
- Bước trả lời: chọn một, nhập số, sắp xếp thẻ — đều có.
- Hình: thẻ chữ số và dãy số đã có; hình đếm vật (chấm, quả) có rải rác ở
  màn vườn/chợ nhưng chưa có khung mười ô (ten-frame) hay hình đếm chạm
  từng vật một.
- Làm mới: hình đếm vật chạm được + khung mười ô; dạng "có mấy vật" đếm
  bằng hình thay chữ. Câu chữ ngắn, nên đọc thành tiếng.

## 2. Số đến 20, số đến 100 (đọc, viết, cấu tạo chục–đơn vị, so sánh, thứ tự)

- Dùng lại: cùng họ `src/numbers/` ở trên cộng `place-value-generators.ts`
  (hàng chục/đơn vị) và `digit-cards-riddle-generators.ts`. Đổi giới hạn:
  trần → 20 rồi 100, hai chữ số, bỏ hàng trăm; cấu tạo số chỉ chục + đơn vị.
- Bước trả lời: chọn một, nhập số, sắp xếp, nối cặp (số ↔ cách đọc).
- Hình: thẻ chữ số, bảng hàng chục/đơn vị đã có ở pháo đài số.
- Làm mới: bó chục que tính/bó hoa mười để thấy "1 chục"; dãy số 0–100
  chạm được. Đọc thành tiếng cho câu đọc số.

## 3. Cộng, trừ trong 10

- Dùng lại: `src/arithmetic/add-sub-generators.ts`,
  `add-sub-calc-generators.ts`, `add-sub-word-problems.ts`,
  `add-sub-number-line` (trục số), `add-sub-match-generator.ts`.
  Đổi giới hạn: tổng/hiệu trong 10, không số âm, bài toán lời văn một bước
  với vật đếm được (chủ sở hữu trẻ em ≤ 10 vật).
- Bước trả lời: chọn một, nhập số, nối cặp phép tính ↔ kết quả.
- Hình: trục số, hình vật đếm ở vườn; chưa có hình gộp/tách hai nhóm vật
  (thêm vào/bớt đi thấy bằng mắt).
- Làm mới: hình hai nhóm vật gộp–tách, khung mười ô cho phép tính trong 10.
  Lời văn phải đọc thành tiếng hoặc thay bằng hình, bé chưa đọc trôi.

## 4. Cộng, trừ trong 100 không nhớ (không đổi đơn vị chục)

- Dùng lại: `add-sub-1000`, `add-sub-column-generator.ts` (đặt tính),
  `add-sub-mental-round`, `add-sub-bar-model-word-problems.ts`.
  Đổi giới hạn: hai chữ số cộng/trừ một chữ số và hai chữ số tròn chục,
  cấm nhớ/mượn; đặt tính chỉ hai hàng chục–đơn vị.
- Bước trả lời: nhập số từng hàng (đặt tính), chọn một, nhập số.
- Hình: bảng đặt tính, sơ đồ đoạn thẳng đã có.
- Làm mới: gần như không; chỉ cần khóa điều kiện không nhớ trong bộ chọn số
  (`add-sub-pair-pickers.ts`) và câu chữ ngắn hơn. Đọc thành tiếng lời văn.

## 5. So sánh số, dấu < > =, sắp xếp thứ tự

- Dùng lại: `num-compare-1000`, `num-order-1000`,
  `add-sub-compare-estimate`, `expr-choose-sign` (chọn dấu).
  Đổi giới hạn: trong 10 → 20 → 100 theo chặng.
- Bước trả lời: chọn một (dấu), sắp xếp thẻ.
- Hình: thẻ số, trục số.
- Làm mới: so sánh bằng hình hai hàng vật (hàng nào nhiều hơn) cho số
  trong 10 trước khi dùng dấu. Không cần đọc nhiều nếu dùng hình.

## 6. Hình phẳng: vuông, tròn, tam giác, chữ nhật; ghép hình

- Dùng lại: `geo-shape-classify`, `geo-shape-count`
  (`src/geometry/shape-generators.ts`, `geometry-item-for-skill.ts`).
  Đổi giới hạn: chỉ bốn hình cơ bản, bỏ góc vuông/trung điểm/đường tròn
  phần tử; đếm hình trong tranh ít vật.
- Bước trả lời: chọn một, chọn nhiều, nhập số (đếm).
- Hình: hình vẽ SVG các hình phẳng đã có, đổi màu/kích thước được.
- Làm mới: ghép hình từ mảnh (tangram đơn giản) chưa có; nhận diện hình
  trong vật thật (bánh xe tròn, cửa chữ nhật) cần tranh mới. Ít chữ, hợp
  với bé đọc chậm; tên hình nên đọc thành tiếng.

## 7. Hình khối: hộp chữ nhật, lập phương, trụ, cầu

- Dùng lại: `geo-solid-identify`, `geo-solid-parts`
  (`src/geometry/solid-generators.ts`). Đổi giới hạn: chỉ nhận diện khối,
  bỏ đếm mặt/cạnh/đỉnh.
- Bước trả lời: chọn một, chọn nhiều.
- Hình: khối vẽ 3D/SVG đã có trong xưởng và hang.
- Làm mới: khối lăn được/không lăn được (thử bằng hình động) chưa có;
  vật thật quanh nhà cần tranh. Ít chữ.

## 8. Đo độ dài: so sánh dài–ngắn, xăng-ti-mét, thước kẻ

- Dùng lại: `meas-ruler-read` (`src/measurement/length-ruler-read-generators.ts`,
  hình thước có sẵn), `meas-len-compare`, `meas-len-order`,
  `geo-polyline-length`. Đổi giới hạn: chỉ cm nguyên, đoạn thẳng ngắn
  (≤ 15 cm), bỏ mm/m/km và đổi đơn vị.
- Bước trả lời: chọn một, nhập số, sắp xếp.
- Hình: thước kẻ, đoạn thẳng có vạch đã có.
- Làm mới: so sánh dài–ngắn không số (hai băng giấy, hai cây bút) bằng hình;
  đo bằng gang tay/bước chân chưa có. Câu chữ ngắn, đọc thành tiếng khi
  hỏi số đo.

## 9. Giờ đúng trên đồng hồ; buổi trong ngày

- Dùng lại: `clock-read-hour-half` (`src/time/clock-read-generators.ts`),
  `time-set-clock` (`clock-set-generators.ts`, bước chỉnh đồng hồ),
  `day-activity-clock-generators.ts`. Đổi giới hạn: chỉ giờ đúng
  (kim phút chỉ 12), bỏ giờ rưỡi/phút lẻ; buổi sáng–trưa–chiều–tối gắn
  hoạt động quen thuộc.
- Bước trả lời: chọn một, chỉnh đồng hồ.
- Hình: mặt đồng hồ kim đã có.
- Làm mới: tranh hoạt động theo buổi cho bé lớp 1. Ít chữ.

## 10. Ngày trong tuần; hôm qua, hôm nay, ngày mai; lịch tháng đơn giản

- Dùng lại: `calendar-weekday`, `calendar-days-between`, `months-days-count`
  (`src/time/calendar-generators.ts`, `calendar-math.ts`).
  Đổi giới hạn: chỉ thứ trong tuần và hôm qua/hôm nay/ngày mai; lịch tháng
  chỉ đọc ngày, bỏ tính khoảng cách dài.
- Bước trả lời: chọn một, sắp xếp thẻ thứ.
- Hình: tờ lịch đã có ở chợ.
- Làm mới: dải bảy ngày chạm được có hình nắng/mưa. Tên thứ nên đọc
  thành tiếng.

## Việc chung phải làm mới, xếp theo thứ tự nên làm

1. Hình đếm vật chạm được + khung mười ô + hình gộp/tách hai nhóm
   (mở được mục 1, 3, 5 — nền cả năm).
2. Gắn nút loa đọc câu hỏi toán (đã có máy đọc) và rút câu hỏi lớp 1
   xuống một câu ngắn; lời văn thay bằng hình ở số trong 10.
3. Hạ giới hạn số cho họ `src/numbers/` và `src/arithmetic/` theo trần
   10 → 20 → 100, khóa không nhớ; thêm kỹ năng mới vào danh mục
   (`src/learning/skill-catalog.ts`, chỉ thêm, không đổi mã cũ).
4. Bó chục que tính, dải bảy ngày, tranh buổi trong ngày, so sánh
   dài–ngắn bằng hình.
5. Ghép hình mảnh và khối lăn/không lăn — làm sau cùng, tốn hình nhất.
