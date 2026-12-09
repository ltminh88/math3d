# Phase 06 — Soát nội dung độc lập

## Context links
- `plan.md` · phase 03, 04, 05 · `.english-pack/work/` (tờ ghép, coverage cục bộ)

## Overview
- Ưu tiên: P2 · Trạng thái: done (0 lỗi chặn) · Công: 1 ngày · Phụ thuộc: 03, 04, 05
- Một subagent soát không thấy quá trình dựng, chỉ nhận gói + tờ ghép + luật. Kết luận ghi vào `reports/review-pack-content.md` chỉ bằng số và mã câu (chỉ số trong mảng), không chép chữ sách.

## Key Insights
- Cổng tự động chỉ kiểm hình dạng, trùng câu và rò rỉ; không kiểm đúng nghĩa, hợp lý, hình khớp từ.

## Requirements
1. Mỗi câu: đáp án đúng duy nhất; hình khớp từ; câu nhiễu hợp lý ngoài đời và khác đúng một từ; câu hỏi bài đọc trả lời được từ các dòng đưa ra.
2. Mỗi hình: không mép chữ, không nhân vật có bản quyền, không mặt trẻ thật, không dữ liệu cá nhân, đọc rõ ở 200×200.
3. Đối chiếu bảng phủ với sách theo từng đơn vị (bài học trước: nội dung theo sách cần bảng phủ từng đơn vị trước khi gọi là xong).
4. Lỗi chặn → sửa manifest, dựng lại, chạy lại cổng; soát lại chỉ phần đã sửa.

## Architecture
Gói + tờ ghép → subagent soát → danh sách lỗi theo (cuốn, chặng, chỉ số câu) → sửa → cổng.

## Related code files
Không.

## Implementation Steps
1. Tạo tờ ghép mỗi chặng (hình + nhãn từ) trong `.english-pack/work/review/`.
2. Gọi subagent soát theo từng cuốn; sửa lỗi chặn.
3. Ghi báo cáo chỉ có số.

## Todo list
- [ ] Tờ ghép
- [ ] Soát CEC / LOOK / LOOK-WB
- [ ] Sửa + dựng lại + cổng

## Success Criteria
- 0 lỗi chặn còn mở; bảng phủ đủ mọi đơn vị (hoặc ghi rõ đơn vị không có tư liệu).

## Risk Assessment
- Soát viên thiên theo người dựng: không gửi kết luận của người dựng, chỉ gửi gói + luật.

## Security Considerations
- Báo cáo soát không chứa chữ sách.

## Next steps
- Phase 07.
