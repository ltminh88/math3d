# Phase 5: Luyện tập hôm nay, đo, soát câu, lên trang thật (chuyến 1)

## Context links
[plan.md](plan.md) · [phase 3](phase-03-numbers-to-ten.md) · [phase 4](phase-04-add-and-subtract-within-ten.md) · `src/learning/daily-planner.ts` · `src/learning/leitner-box.ts`

## Overview
Ưu tiên cao. Trạng thái: in-progress. Đưa câu toán vào "Luyện tập hôm nay" của bé, đo mọi màn hình, đọc từng câu, rồi xin phép lên trang thật.

## Key Insights
- Bé lớp 1 đang được luyện cả lượt bằng tiếng Anh (15 câu); trần 3 câu tiếng Anh chỉ dành cho bé có học toán lớp 3. Toán lớp 1 cần một trần riêng.
- Luật ôn tập tính "nhanh" theo giây: đúng ngay trong 8 giây thì lên một bậc, trong 3 giây thì coi là thuộc. Đếm mười vật bằng ngón tay mất lâu hơn 8 giây,
  nên giữ nguyên luật cũ thì câu đếm **không bao giờ** lên bậc, bé gặp mãi câu dễ.

## Requirements
- Luyện tập hôm nay của bé: nhiều nhất 7 trên 15 câu là toán, chỉ lấy kỹ năng bé đã chơi trong màn.
- **Thời gian cho câu đếm (điểm cần anh duyệt cùng kế hoạch):** câu có vật để chạm được cộng 1,5 giây cho mỗi vật, áp dụng cho cả hai mốc 8 giây và 3 giây.
  Câu không có vật để chạm giữ nguyên luật cũ. Bé lớp 3 không bị ảnh hưởng.
- Quà theo tuần, chuỗi ngày, xu cuối buổi giữ nguyên.

## Architecture
- `daily-planner.ts`: thêm trần cho khoá `sk:g1-…`, chỉ khi bé có màn `math1`.
- `leitner-box.ts`: thêm một trường không bắt buộc `countingMs`, cộng vào cả hai mốc; không có trường này thì kết quả y như cũ.
- `session-recorder.ts` tính `countingMs` từ hình của câu hỏi (số vật để chạm × 1 500), nên màn chơi và buổi luyện dùng chung một chỗ.

## Related code files
- Tạo: `src/grade1/counting-time.ts`, `tests/e2e/grade1-math-screens.spec.ts`, `tests/e2e/grade1-math-run.spec.ts`.
- Sửa: `src/learning/daily-planner.ts`, `src/learning/leitner-box.ts`, `src/learning/session-recorder.ts`, `docs/project-changelog.md`, `docs/system-architecture.md`.

## Implementation Steps
1. Test đỏ: buổi luyện có tối đa 7 câu toán; câu đếm 9 vật xong trong 20 giây thì lên bậc; câu 4 + 3 xong trong 9 giây thì không.
2. Đo cả 12 chặng ở mọi cỡ màn hình của game, hai thứ tiếng, mọi trạng thái (đang hỏi, gợi ý, sai, xong).
3. In 20 câu mỗi chặng mỗi bậc; người soát độc lập đọc hết, sửa câu gượng.
4. Chạy các test cũ của những màn bị chạm, gộp, dựng bản thử, xin anh cho phép.
5. Sau khi lên trang thật: kiểm tra với hồ sơ thử, không đụng dữ liệu của bé.

## Todo list
- [x] Trần câu toán trong buổi luyện
- [x] Thời gian cho câu đếm
- [x] Đo mọi màn hình
- [x] Đọc từng câu
- [x] Soát độc lập
- [x] Anh cho phép lên trang thật (29/12, cả sáu khối)

## Success Criteria
Bé tự làm một lượt từ đầu tới cuối trên iPad thật mà không cần người lớn đọc hộ (anh quan sát một buổi). Không test cũ nào phải sửa ở phase này.

## Risk Assessment
- Bé quen chỉ có tiếng Anh, thấy thêm toán có thể bỏ dở buổi luyện: câu toán xen giữa câu tiếng Anh, không dồn một đoạn.
- Mã lưu mới xuất từ máy đã cập nhật không nhập được ở máy chưa cập nhật: máy đó báo "phiên bản mới hơn", tải lại trang là được.

## Security Considerations
Không gửi gì ra ngoài. Hồ sơ thử dùng tên chung.

## Next steps
Phase 6 bắt đầu ngay khi chuyến 1 đã gộp, không phải chờ lên trang thật.
