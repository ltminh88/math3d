# Phase 03 — Gói CEC (49 chặng)

## Context links
- `plan.md` · `phase-02-local-extractor-tooling.md` · `reports/pilot-01-cec-look-one-stage.md`
- Bảng chặng: `src/english/content/units.ts`, `cec-units-block-*.ts`, `new-kind-stage-skills.ts`, `trace-stage-skills.ts`

## Overview
- Ưu tiên: P2 · Trạng thái: done (APPROVE; còn cắt lại hình chữ V nét mảnh) · Công: 2 ngày · Phụ thuộc: 02
- Thí điểm đã làm chặng 10 (7 câu, 7 hình). Phase này phủ các chặng còn lại có tư liệu sách.

## Key Insights (ô mà gói lấp được)
- Chặng 9–49 khớp 1–1 với 35 đơn vị + 6 phần ôn từ vựng của sách (41 chặng). Chặng 1–8 (cũ) dùng chung kỹ năng nên tự nhận câu của 9–49; không làm câu riêng cho 1–8.
- Chặng chữ đơn (26 chặng, 10 vòng): `en-letters-*`/`en-sounds-*` → letter-pick; `en-words-*` → listen-pick-picture, match-pairs; `en-initial-sound-match` → same-initial-sound; `en-listen-sentence` → listen-choose-sentence. `en-trace-*` không có gì riêng của sách → bỏ.
- Chặng nhận biết 4 chữ (7 chặng): letters/sounds/words.
- Ôn tập (6 chặng): từ theo chủ đề (`en-topic-*`) + listen-choose-sentence từ mẫu câu của phần ôn.
- `en-pattern-*` (chặng 1–7) và `en-alphabet-order`: sách không có câu tương ứng → để máy tự sinh.

## Requirements
1. Mỗi chặng chữ đơn: 1–2 same-initial-sound (6 thẻ, 1–3 đáp án theo luật âm), 1 listen-choose-sentence (câu sách + 2 câu nhiễu khác đúng một từ, hợp lý), 1 letter-pick cho sounds, 1 cho letters, 2 listen-pick-picture, 1 match-pairs. ≈ 7–8 câu, 6–8 hình.
2. Chặng nhận biết: ≈ 4–5 câu; ôn tập: ≈ 4–6 câu.
3. Tổng ước tính ≈ 280 câu, ≈ 260 hình, tệp gói ≈ 1,5 MB.
4. Câu nào trùng câu của mình (cổng báo) → bỏ câu đó khỏi gói, không sửa nội dung của mình để nhường chỗ.
5. Không cắt hình nhân vật hoạt hình có bản quyền xuất hiện trong tranh tô; chỉ cắt các ô hình đơn.

## Architecture
manifest CEC → build-src → `pack:build --book cec` → `pack:check-overlap` → emit thử vào thư mục nháp trong `.english-pack/work/`.

## Related code files
Không sửa tệp được theo dõi.

## Implementation Steps
1. Điền manifest theo khối 4 chữ (8 khối), mỗi khối dựng + kiểm + xem tờ ghép rồi mới sang khối sau.
2. `check-own-rules`, `pack:build`, `pack:check-overlap`, emit nháp + harness gọi hàm (items, images từng chặng, 401, 405).
3. Ghi `reports/cec-pack-coverage.md`: chỉ số lượng theo chặng × ô, kích thước, mã thoát.

## Todo list
- [ ] 8 khối chữ + 6 ôn tập
- [ ] Cổng + harness xanh
- [ ] Báo cáo phủ (chỉ số)

## Success Criteria
- `pack:build` 0, `pack:check-overlap` 0, emit + quét rò rỉ 0; phần items < 1 MB, mọi phần images < 300 KB.
- Mỗi chặng 9–49 có ≥ 1 câu của gói ở ≥ 3 ô khác nhau (trừ chỗ sách không có tư liệu, ghi rõ trong báo cáo).

## Risk Assessment
- Câu sách quá ngắn trùng câu của mình → bị loại, chặng còn ít câu: chấp nhận, ghi số.
- Âm đầu sai luật (nguyên âm dài, chữ ghép): `check-own-rules` chặn.

## Security Considerations
- Không đưa chữ sách vào báo cáo; tên khóa hình không in ra báo cáo.

## Next steps
- Phase 06 soát.
