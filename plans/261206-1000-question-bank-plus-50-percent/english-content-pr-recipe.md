# Cách làm chung cho các PR thêm câu tiếng Anh (E4–E7)

Bốn phase E4–E7 đều theo đúng các bước này; mỗi phase chỉ ghi phần riêng.

## Điều kiện trước khi bắt đầu
- **Clip**: dựng lại venv Kokoro tạm: `uv venv -p 3.12 /tmp/kk-venv`, `uv pip install --python /tmp/kk-venv/bin/python kokoro==0.9.4 soundfile ffmpeg-normalize pip`, rồi chạy `generate-clips.mjs --venv=/tmp/kk-venv` (đường dẫn phải ngắn vì espeak). Cần `ffmpeg` trong PATH. Xoá venv khi xong.
- Chưa có thì: viết câu và test trên nhánh, **không merge** (test `speakable-texts-coverage.test.ts` sẽ đỏ vì thiếu clip — đỏ đúng, không được tắt).

## Luật viết câu
1. Chỉ dùng từ sách đã dạy: từ của bài đó và các bài trước, từ ngữ âm, và danh sách từ chức năng mà test nội dung đã cho phép. look-wb: `lookWbKnownWords(stage)`, `minStage` đúng.
2. Tự nghĩ câu. Không mở thư mục sách, không mở PDF. Không chép câu, bài hát, bài tập của sách.
3. Cùng dạng câu với bài (cùng mẫu ngữ pháp), khác **tình huống**: đổi người, đồ vật, nơi chốn, cách hỏi (Q31).
4. Giữ đúng khuôn của kho đang có (số từ, từ điền ở cuối, chính tả Mỹ cho LOOK, các từ trong câu khác nhau).
5. Câu phải đúng với hình: không dùng từ chỉ màu nếu hình emoji có thể mâu thuẫn.

## Các bước
1. Test đỏ trước: sửa hoặc thêm phép kiểm số lượng theo `tests-to-edit.md` (ví dụ `≥ 9`), chạy, thấy đỏ ở assertion.
2. Thêm câu vào tệp nội dung. Tệp nào sắp chạm 200 dòng thì tách trước, trong commit riêng không đổi nội dung.
3. Chạy test nội dung (từ vựng, khuôn câu). Sửa câu cho tới khi xanh — sửa câu, không sửa luật.
4. Tạo clip: `node tools/english-audio/generate-clips.mjs --book cec|look [--venv=<đường dẫn>]`. Commit tệp mp3, bảng kê (`clips*.json`, `items*.json`) và bảng tra (`audio-map*.ts`). Câu của look-wb đi theo `--book look`.
5. `speakable-texts-coverage.test.ts` và `audio-coverage.test.ts` xanh.
6. Ghim lại digest nếu phase có ghi (T5).
7. Chạy máy đo E1 cho các chặng liên quan; ghi số trước/sau vào PR.
8. `npm run typecheck`, `npm test`, `npm run lint`; e2e của sách đó.
9. PR body có: bảng mọi câu mới (bài, câu, từ điền), số clip, dung lượng thêm, số đo trước/sau.
10. Subagent độc lập soát: từng câu có tự nhiên không, có đúng từ đã học không, có giống câu sách không (người soát cũng không mở sách — chỉ soát theo luật 1–5).

## Chung cho mọi phase nội dung
- Scope Contract — **Impacted**: các chặng dùng kho đó, bảng tra clip, bộ nhớ đệm âm thanh lúc chạy. **Will verify**: test nội dung của sách, hai test phủ clip, e2e chơi hết của sách (một lần). **Deliberately skipped**: parity (không có cảnh tiếng Anh); `pack:check-overlap` nếu máy không có gói (Q37).
- Rủi ro bản quyền: câu tự viết vô tình trùng 3 từ liền nhau với câu trong gói → `npm run pack:emit` chặn lúc deploy. Khi đó sửa câu, không sửa bộ kiểm.
- Dung lượng: mỗi clip khoảng 7 KB; không ảnh hưởng bộ nhớ đệm cài sẵn (`vite.config.ts` đã loại `english-audio/**`).
