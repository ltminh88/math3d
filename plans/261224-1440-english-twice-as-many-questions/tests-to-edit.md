# Test cũ phải sửa: cần anh duyệt

Duyệt kế hoạch là duyệt bảng này. Không xoá phép kiểm nào, không bỏ qua test đỏ. Ngoài bảng thì dừng lại hỏi.
Số dòng đo trên `main` `4666c0d3`.

| # | Tệp:dòng | Đang ghim | Sửa thành | Phase |
|---|---|---|---|---|
| 1 | `src/ui/english/english-run-seen.test.ts:131, 133, 136` | Mỗi kỹ năng tiếng Anh nhớ nhiều nhất 24 câu, thử bằng 25 lượt | 72 câu (hằng số mới của tiếng Anh), thử bằng 60 lượt vì 25 lượt mới gặp 41 câu. Toán vẫn 24, `recent-items.test.ts:21` không sửa | 1 |
| 2 | `tools/practice/english-repeat-report.test.ts:117–122` | Chặng 9 có đúng 4 câu chữ cái nên 7 vòng buộc lặp 3 | Số mới sau khi chặng 9 có thêm từ; phép kiểm giữ nguyên ý | 3 |
| 3 | `src/english/engine/items/fill-pattern-golden.test.ts:37` | Dấu vân tay `7250d190` của mọi câu điền từ | Dấu vân tay mới, mỗi PR nội dung một lần. Bộ sinh câu không đổi | 3, 4 |
| 4 | `src/english/content/look/look-content-schema.test.ts:273–277` | Đúng 2 bài đọc mỗi unit | Đúng 4 bài đọc mỗi unit | 4 |
| 5 | `src/english/engine/item-generators.test.ts:644, 645, 667` và bảng `expected` | Đúng 48 câu hỏi bài đọc | 96 câu hỏi, thêm 48 dòng vào bảng; 48 dòng cũ giữ nguyên | 4 |
| 6 | `tools/english-audio/collect-items.test.ts:68` | Tổng số câu có tiếng đọc | Tổng mới, mỗi PR nội dung sửa đúng dòng này | 4, 5 |
| 7 | `tools/english-audio/collect-items.test.ts:125` | Câu CEC có tiếng đọc = câu mẫu + câu chữ cái + câu ôn | Cộng thêm kho câu chữ cái mới (`cec-more-letter-sentences.ts`), vẫn so đủ từng câu | 3 |
| 8 | `src/english/engine/item-generators.test.ts:379–381, 395` | Ở chặng chữ cái, câu nghe luôn là đúng một câu của chữ đó | Là một trong ba câu của chữ đó; các phép kiểm khác trong test giữ nguyên | 3 |
| 9 | `src/english/content/cec-1b-content.test.ts:180` | Câu hỏi giờ chỉ dùng sáu số 2, 3, 4, 6, 8, 10 | Mười hai số từ 1 đến 12; vẫn mỗi số một câu | 3 |

Chỉ khi đỏ: test chạy theo hạt giống trong `english-run*.test.ts` và `tests/e2e/english-*.spec.ts`, `cec-*.spec.ts` có thể gặp câu
khác ở một vòng. Khi đó đổi sang câu mới của vòng đó, không nới điều kiện, và liệt kê từng chỗ trong PR.

Không sửa: `pack-item-pick*.test.ts`, `item-planner.test.ts`, phần còn lại của `cec-1b-content.test.ts` ("mỗi chữ đúng một câu"
vẫn đúng với kho cũ), các test đếm số kỹ năng và số chặng.

Đã thử: với luật mới và trí nhớ 72 câu, 1 480 test cũ của tiếng Anh, bộ học và máy đo xanh; chỉ dòng 1 của bảng đỏ (và
`recent-items.test.ts:21`, vì lúc thử em đổi luôn số của toán; bản thật để toán ở 24).
