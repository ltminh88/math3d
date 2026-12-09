# Phase 04 — Gói LOOK (52 chặng)

## Context links
- `plan.md` · `phase-02-local-extractor-tooling.md` · `reports/pilot-01-cec-look-one-stage.md`
- Bảng chặng: `src/english/content/look/look-units*.ts`, `look-patterns*.ts`, `look-reading-texts*.ts`, `look-phonics.ts`

## Overview
- Ưu tiên: P2 · Trạng thái: done (APPROVE) · Công: 3 ngày · Phụ thuộc: 02
- Thí điểm đã làm chặng 11 (5 câu, 7 hình ảnh màu).

## Key Insights (ô mà gói lấp được)
- Chặng 9–52: mỗi bài có "Từ mới" (words → listen-pick-picture, match-pairs; `en-look-listen-sentence`), "Câu hỏi" (`-pattern-questions` → order-words, fill-pattern; listen-sentence), "Luyện từ" (6 vòng: words + `en-look-read-answer`), và 6 "Ôn tập" (pattern, pattern-questions, phonics letter-pick, initial-sound; trace bỏ). Chặng 1–8 (cũ) dùng chung kỹ năng, không làm câu riêng.
- Trang sách: Words (ảnh màu 8–10 từ — rất hợp để cắt), Grammar (hộp mẫu câu), Reading (bài đọc 2 trang), Phonics (4–5 từ + tranh tìm).
- Ngân hàng mẫu câu LOOK của mình là khung câu ngắn → nhiều câu ngữ pháp của sách sẽ trùng và bị cổng loại. Câu bị loại thì bỏ, không sửa nội dung của mình.
- read-and-answer: đoạn văn là các dòng ngắn (mỗi dòng một nút loa), 2–3 lựa chọn. Bài đọc của sách dài → chỉ lấy 2–4 câu liền nhau, câu hỏi tự viết bám nội dung đó.
- Từ vựng hai chữ bị cổng báo trùng giả (Q2) — tới khi PR 01 xử lý thì bỏ các từ đó.

## Requirements
1. "Từ mới": 2–3 listen-pick-picture + 1–2 match-pairs (ảnh màu của sách) + 1 listen-choose-sentence.
2. "Câu hỏi": 2 order-words + 2 fill-pattern + 1 listen-choose-sentence.
3. "Luyện từ": 2–3 read-and-answer + 1 listen-pick-picture.
4. "Ôn tập": 1 letter-pick phonics, 1 same-initial-sound (ảnh trang Phonics), 1–2 câu mẫu.
5. Tổng ước tính ≈ 230 câu, ≈ 200 hình, tệp gói ≈ 1,2 MB.
6. Không cắt ảnh có mặt trẻ thật ở trang video (trang L7) hay trang mở bài; chỉ cắt ô từ vựng và hình đồ vật.

## Architecture
manifest LOOK → build-src → `pack:build --book look` → cổng → emit nháp + harness.

## Related code files
Không sửa tệp được theo dõi.

## Implementation Steps
1. Làm theo cặp bài (Từ mới, Câu hỏi, Luyện từ) U1→U12, rồi Starter, rồi 6 Ôn tập.
2. Sau mỗi 2 bài: `check-own-rules`, `pack:build`, `pack:check-overlap`; xem tờ ghép.
3. Ghi `reports/look-pack-coverage.md` (chỉ số).

## Todo list
- [ ] Starter + U1–U12 (3 chặng/bài)
- [ ] 6 Ôn tập
- [ ] Cổng + harness xanh
- [ ] Báo cáo phủ (chỉ số)

## Success Criteria
- Như phase 03 (mã thoát 0, ngân sách kích thước); mỗi chặng 9–52 có câu của gói ở ≥ 2 ô.

## Risk Assessment
- Nhiều câu ngữ pháp bị cổng loại → "Câu hỏi" ít câu gói: ghi số, không cố.
- Câu hỏi tự viết cho bài đọc sai nội dung: phase 06 soát từng câu.

## Security Considerations
- Ảnh người thật: chỉ lấy ảnh đồ vật/con vật; không lấy mặt trẻ ở trang video.

## Next steps
- Phase 06.
