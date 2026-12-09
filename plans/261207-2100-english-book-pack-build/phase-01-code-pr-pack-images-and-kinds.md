# Phase 01 — PR code: tải hình của gói, dạng còn thiếu, cổng look-wb (1 PR riêng, có test)

## Context links
- `plan.md` (phát hiện 1, 3, 4, 5; câu hỏi Q1, Q2)
- `reports/pilot-01-cec-look-one-stage.md`
- Code: `src/ui/english/english-run.ts:196-246`, `src/english/pack/pack-client.ts`, `src/english/pack/pack-storage.ts`, `src/english/pack/resolve-pack-images.ts`, `src/english/english-pack-contract.ts`, `src/english/engine/pack-item-pick.ts`, `tools/english-pack/check-overlap.mjs`, `tools/english-pack/sentence-overlap.ts`, `tools/english-pack/dummy-pack.ts`, `package.json` (`pack:check-overlap`), `docs/deployment-guide.md` (mục gói, ~dòng 140–195)

## Overview
- Ưu tiên: P2 · Trạng thái: done (#206, #195, #209, #213) · Công: 1 ngày · Không phụ thuộc phase khác
- PR này chỉ có code + test + docs, **không có chữ nào của sách**; test dùng câu giả tự viết (như `dummy-pack.ts`).

## Key Insights
- Client chỉ gọi `part: 'items'`; phần `images` (theo chặng) không bao giờ được tải → `img:<khóa>` luôn rơi về emoji. Đã chứng minh bằng harness ở thí điểm: không có phần images thì 0 hình của sách, có thì đủ.
- Handler trả `items` của mọi chặng gộp lại; `images` chỉ theo một chặng (bắt buộc có `stage`).
- `dummy-pack.ts` đặt `picture: 'dummy-…'` không có tiền tố `img:` nên preview với gói giả chưa từng thử đường hình.

## Requirements
1. (Theo Q1, mặc định (a)) Sau khi mở khóa thành công và khi nạp gói đã lưu mà có mật khẩu: tải `images` cho từng chặng 1..`book.stages`, gộp thành một map, lưu cùng gói (`EnglishPack.images`), rồi mới `resolvePackImages`. Một chặng lỗi/timeout thì bỏ qua chặng đó, không làm hỏng lượt chơi. Khóa hình phải duy nhất trong cả cuốn: `<book>-<stage>-<slug>`.
2. `isEnglishItem` nhận `sentence-builder` (cards ≥ 2, dấu chấm cuối như widget mong, `picture` không rỗng, `showPicture` boolean); `resolvePackImages` thay `img:` cho `picture` của nó.
3. `pickPackItem`: ô kịch bản có `trueFalseLayout` thì chỉ nhận câu true-false đúng bố cục (`single` ⇔ 1 hình).
4. `package.json`: `pack:check-overlap` chạy thêm `--book look-wb`; chuỗi hướng dẫn trong `build-pack.mjs`/`check-overlap.mjs` ghi `cec|look|look-wb`; docs nhắc `pack-look-wb.json`.
5. (Theo Q2, mặc định (a)) Cổng trùng câu bỏ qua trường `word` của thẻ hình (`choices[].word`, `pairs[].word`, `words[].word`) và `answers` khi đó là nhãn từ vựng ≤ 2 chữ; mọi trường câu khác giữ nguyên độ chặt.
6. `dummy-pack.ts` dùng `img:` để preview gói giả thử luôn đường hình.

## Architecture
- Hàm thuần mới `fetchAllPackImages(passphrase, book, stages, fetchFn)` trong `src/english/pack/` (< 200 dòng), gọi tuần tự, trả map gộp.
- `english-run.ts` chỉ nối: `unlock` → items → hình → lưu → resolve. Tải hình chạy nền; câu đã có vẫn chơi được với emoji cho tới khi hình về.

## Related code files
Sửa: các tệp ở Context links. Tạo: `src/english/pack/fetch-all-pack-images.ts` + test. Xoá: không.

## Implementation Steps
1. Test đỏ cho từng yêu cầu (unit; fake fetch; câu giả tự viết).
2. Sửa code; `npm run typecheck`, `npm test`, `npm run lint`.
3. e2e `tests/e2e/english-pack-unlock.spec.ts` (+ tablet) với gói giả: sau mở khóa, một thẻ hình hiện ảnh data từ gói.
4. Soát độc lập (subagent) vì đây là hợp đồng công khai giữa client và hàm.

## Todo list
- [ ] Test đỏ 1–6
- [ ] Tải + gộp + lưu hình
- [ ] `sentence-builder` trong hợp đồng và resolver
- [ ] Bố cục true-false trong `pickPackItem`
- [ ] Cổng look-wb + docs
- [ ] Cổng trùng câu bỏ qua nhãn từ (nếu Q2 = a)
- [ ] Dummy dùng `img:`
- [ ] e2e mở gói + soát độc lập

## Success Criteria
- Scope Contract — **Changed**: ~8 tệp. **Impacted**: mở khóa gói, lưu gói, lượt chơi có gói, cổng deploy. **Will verify**: unit (hợp đồng, resolver, pick, overlap, fetch-all), e2e mở gói phone + tablet. **Deliberately skipped**: gói thật (không vào CI).
- Đây là vùng an toàn cao (hợp đồng công khai, serialization, cổng deploy): chạy cả nhóm `src/english/pack/*`, `src/english/english-pack-contract*`, `tools/english-pack/*`.

## Risk Assessment
- ~50 request mỗi lần mở khóa: chạy tuần tự, timeout từng cái; nếu chậm trên iPad thì chuyển sang Q1 (b).
- IndexedDB treo trên WebKit: ghi nền như hiện nay, không chặn hộp thoại.

## Security Considerations
- Mật khẩu chỉ đi trong body POST. Chỉ nhận `data:image/`. Không log nội dung gói.

## Next steps
- Phase 05 cần mục 2–3; phase 07 cần cả PR.
