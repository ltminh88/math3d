# Phase 01 — Nhật ký quà, trạng thái, mã lưu M3D9, gộp khi nhập mã (PR1)

## Context links
- `plan.md` · `reports/brainstorm-01-reward-delivery-status.md` (phương án A)
- `research/researcher-01-save-code-m3d9.md` (codec, M3D9, gộp khi nhập mã)
- `docs/code-standards.md` mục Save codes, Two child profiles · `docs/recovery-notes.md`

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công sức: ~4h
- Chỉ tầng dữ liệu, không có giao diện mới: nhật ký quà theo từng hồ sơ, chuyển trạng thái tiến 1 bậc,
  dòng mua cũ hiện "Chờ trao", mã lưu M3D9 mang nhật ký, gộp nhật ký khi nhập mã / đặt lại hồ sơ.

## Key Insights
- Mua quà đã trừ E + ghi bản ghi tuần trong **một** transaction (`reward-purchase-transaction.ts:37-62`) → dòng nhật ký chen vào đúng chỗ đó.
- Bản ghi tuần chỉ giữ món mới nhất (`save-schema.ts:127-155`) → không thể dùng làm lịch sử.
- Bộ giải mã chặt: khoá lạ → null (`save-code-v2-payload.ts:217`) → trường mới bắt buộc là tiền tố mới M3D9.
- Nhập mã luôn tạo id hồ sơ mới (`profile-replacement.ts:127-140`, tiền lệ R221.1 cho bản ghi tuần) → phải chép/gộp nhật ký ở cùng chỗ.
- App cũ gặp `M3D9`: khớp `CODE_PATTERN` (`save-code-codec.ts:52`), trượt ở cổng phiên bản `/^[1-8]$/` (:163) → `SaveCodeError('version')`, hiện chữ `errorVersion` (`ui/save-code-strings.ts:27,60`), không đụng dữ liệu.
- Meta key mới không cần nâng version IndexedDB.

## Requirements
Chức năng:
1. Kiểu `RewardLogEntry = { entryId, rewardId, at, status: 'pending'|'given'|'used', givenAt?, usedAt? }`; bản ghi meta `reward-log:{profileId}` là mảng, tối đa 52 dòng mới nhất theo `at`.
2. Mua quà ghi 1 dòng `pending` cùng transaction với lần trừ E. Nếu bản ghi tuần cũ là mua kiểu cũ (có `rewardId`+`at`, chưa có dòng nào khớp) thì **chép nó vào nhật ký trước** khi ghi đè bản ghi tuần, để không mất.
3. `advanceRewardEntry(entryId, from)`: transaction riêng, đọc lại nhật ký trong tx, chỉ cho `pending→given` (đặt `givenAt`) hoặc `given→used` (đặt `usedAt`); `from` khác trạng thái hiện tại → trả `{ ok:false, reason:'stale' }`, không ghi gì. Dòng ảo `legacy-{week}` được ghi thật vào nhật ký ở lần bấm đầu.
4. `snapshot.rewardLog`: nhật ký đã lưu + dòng ảo `legacy-{week}` (nếu có), mới nhất trước. Giới hạn tuần không đổi.
5. Mã lưu: `encodeSaveCodeCurrent(snapshot, audio)` chọn V9 khi nhật ký **đã lưu** khác rỗng, ngược lại V8. Trường `rl` = mảng tuple `[entryId, rewardId, at, status 0|1|2, givenAt?, usedAt?]`.
6. Giải mã V9 kiểm chặt: `rl` không phải mảng / rỗng / >52 dòng; id sai `ID_PATTERN`; trùng `entryId`; thời gian không phải số nguyên trong [0, 4102444800000]; trạng thái không khớp mốc thời gian (0: không mốc; 1: chỉ `givenAt`; 2: có `usedAt`, `givenAt` tuỳ; `givenAt ≥ at`, `usedAt ≥ givenAt ?? at`) → loại cả mã (`payload`).
7. Nhập mã / thay hồ sơ: `mergeRewardLogs(device, code)` — khử trùng `entryId`, trạng thái cao hơn thắng (kèm mốc thời gian của bản đó), trùng id khác `rewardId` thì bản trên máy thắng, giữ 52 dòng mới nhất; ghi dưới id hồ sơ mới.
8. Hộp thoại mã lưu: các chỗ `version === 8` (`ui/save-code-dialog.ts:65,75`) nhận cả 9. Sửa chữ `errorVersion` (vi/en) thêm "hãy cập nhật ứng dụng (tải lại trang) rồi thử lại" — có ích cho M3D10 về sau.

Phi chức năng: file mới <200 dòng; `store/` thuần logic (chạy được trong node); không đổi định dạng M3D2–M3D8.

## Architecture
- `src/store/reward-log.ts` (mới, thuần): kiểu, `parseRewardLog`, `appendRewardEntry` (cắt 52), `nextStatus`, `legacyEntryFromWeek`, `rewardLogView`, `mergeRewardLogs`, `STATUS_RANK`.
- `src/store/reward-log-transaction.ts` (mới): `advanceRewardEntryInTransaction(tx, profileId, entryId, from, now)`.
- `reward-purchase-transaction.ts`: đọc nhật ký, chép dòng cũ nếu có, thêm dòng mới (entryId từ `newId`), ghi lại — cùng tx.
- `progress-repository.ts:96-127`: thêm 1 `get(metaRewardLogKey(id))` vào `Promise.all`, gán `rewardLog` + `storedRewardLog` (cho encoder).
- `save-code-v9-payload.ts` (mới): `snapshotToCompactV9 = { ...snapshotToCompactV8, rl }`; `compactV9ToImport` tách `rl`, gọi `compactV8ToImport(rest)`, kiểm `rl`.
- Codec: union thêm `version: 9`, regex `/^[1-9]$/`, nhánh giải mã, `encodeSaveCodeV9` + `encodeSaveCodeCurrent`.
- `profile-replacement.ts:131-140`: cạnh khối R221.1, đọc nhật ký của `activeId`, gộp với `records.rewardLog`, ghi dưới `profileId` mới.
- Luồng: mua → tx(trừ E, outbox, week, log) → refresh → snapshot.rewardLog → UI (phase 2) → advance → tx riêng → refresh.

## Related code files
Sửa:
- `src/store/save-schema.ts:107-115` (`MetaRecord.value` thêm `RewardLogEntry[]`; chỉ 1–2 dòng, logic để ở `reward-log.ts`)
- `src/store/reward-purchase-transaction.ts:37-62`
- `src/store/progress-repository.ts:46` (GameSnapshot), `:96-127` (loadSnapshot)
- `src/store/game-store.ts:192-210` (purchase giữ nguyên chữ ký) + 1 phương thức `advanceRewardEntry` gọi qua `write()` (:77); `src/store/game-store-api.ts:51`
- `src/store/save-code-codec.ts:16-18,69-77,117-142,163,171-175`
- `src/store/profile-replacement.ts:36-40` (`SaveCodeImport.records.rewardLog?`), `:127-140`
- `src/ui/save-code-dialog.ts:65,75,117` (gọi `encodeSaveCodeCurrent`)
- `src/ui/save-code-strings.ts:27,60` (`errorVersion`)
- `src/store/save-code-v8.test.ts:123` (ca "version 9 → lỗi" chuyển thành 10)
- `docs/code-standards.md` mục Save codes (M3D9), `docs/recovery-notes.md` (M3D9 + `reward-log:`)
Tạo:
- `src/store/reward-log.ts`, `reward-log.test.ts`, `reward-log-transaction.ts`, `reward-log-transaction.test.ts`
- `src/store/save-code-v9-payload.ts`, `save-code-v9.test.ts`
- `src/store/save-code-pre-reward-log-m3d8-fixture.ts` (mã M3D8 thật sinh từ main trước khi đổi, ghim từng byte)
Xoá: không.

## Implementation Steps
1. Trên main hiện tại, sinh 1 mã M3D8 có mua quà (week có `rewardId`) + 1 mã không mua; lưu vào fixture mới (ghim chuỗi).
2. Viết test RED (danh sách bên dưới) cho `reward-log.ts`, transaction, codec V9, gộp khi nhập mã. Chạy, thấy fail ở assertion.
3. Viết `reward-log.ts` (hàm thuần) → xanh các test thuần.
4. Sửa `reward-purchase-transaction.ts` (chép dòng cũ + thêm dòng mới, cắt 52).
5. Viết `reward-log-transaction.ts`; nối `advanceRewardEntry` vào game-store qua hàng đợi `write()` + `refresh()`.
6. `loadSnapshot` đọc nhật ký; thêm `rewardLog`, `storedRewardLog` vào `GameSnapshot`.
7. `save-code-v9-payload.ts` + sửa codec; `encodeSaveCodeCurrent`; dialog gọi hàm mới, nhận version 9.
8. `profile-replacement.ts`: gộp nhật ký ở cạnh khối R221.1 (áp dụng cho cả nhập mã lẫn đặt lại hồ sơ, giống giới hạn tuần).
9. Sửa chữ `errorVersion`; cập nhật docs.
10. `npm run typecheck`, `npm test` (nhóm store + shop), `npm run lint`.

## Todo list
- [x] Fixture M3D8 ghim từ main
- [x] Test RED
- [x] `reward-log.ts`
- [x] Ghi dòng khi mua + chép dòng cũ
- [x] `advanceRewardEntry` (tx riêng, đọc lại)
- [x] Snapshot có `rewardLog`
- [x] Codec V9 + chọn V8/V9
- [x] Gộp nhật ký khi nhập mã
- [x] Dialog nhận version 9, sửa `errorVersion`
- [x] Docs

## Tests (viết trước, RED)
- `reward-log.test.ts`: `nextStatus` chỉ tiến 1 bậc, `used` là cuối; `appendRewardEntry` cắt còn 52 mới nhất; `legacyEntryFromWeek` chỉ sinh khi có `rewardId`+`at` và chưa có dòng khớp; bản ghi tuần chỉ có số tuần → không sinh; `mergeRewardLogs` không bao giờ hạ trạng thái, trùng id khác `rewardId` giữ bản máy, cắt 52; `parseRewardLog` bỏ dòng hỏng.
- `reward-log-transaction.test.ts` (memory DB): mua ghi đúng 1 dòng `pending` cùng tx với trừ E; mua bị từ chối (đã mua tuần này / thiếu E) → không thêm dòng; mua tuần sau khi tuần trước còn dòng cũ → dòng cũ được chép, không mất; advance `pending→given→used` đặt mốc thời gian; `from` cũ (hai tab) → `stale`, không ghi; advance `used` → từ chối; advance `legacy-{week}` ghi thật vào nhật ký; giới hạn tuần không đổi theo trạng thái.
- `save-code-v9.test.ts`: khứ hồi V9 giữ nguyên nhật ký; nhật ký rỗng → chuỗi **bằng đúng** fixture M3D8; fixture M3D7/M3D8 cũ vẫn nhập được; các ca loại mã (53 dòng, trùng id, status 3, `givenAt < at`, status 0 mà có `givenAt`, khoá lạ trong V9); owner `p` vẫn đọc được ở V9; mã `M3D10` → `version`.
- Gộp khi nhập mã (đặt cạnh test R221.1 trong `shop-purchase-flow.test.ts` nếu còn chỗ, không thì file mới `reward-log-import-merge.test.ts`): nhập mã cũ không có `rl` trên máy có nhật ký → nhật ký chuyển sang id mới; nhập mã có `rl` → gộp, trạng thái cao thắng.

## Scope Contract
- **Changed**: `reward-log*.ts`, `reward-purchase-transaction.ts`, `progress-repository.ts`, `game-store*.ts`, `save-code-codec.ts`, `save-code-v9-payload.ts`, `profile-replacement.ts`, `save-code-dialog.ts`, `save-code-strings.ts`, `save-schema.ts`.
- **Impacted**: mọi luồng nhập/xuất mã lưu (M3D2–M3D8), mua quà thật, đặt lại / nhập vào hồ sơ của bé kia, snapshot của game store.
- **Will verify**: unit (node, memory DB) cho logic + transaction; **trọn nhóm** `src/store/save-code-*.test.ts`, `save-schema.test.ts`, `src/shop/shop-purchase-flow.test.ts` (vùng an toàn: serialization + ghi dữ liệu); e2e có sẵn chạm mã lưu (`tests/e2e/*save-code*`) 1 lần ở cổng cuối vì dialog đổi hàm encode.
- **Deliberately skipped**: e2e cửa hàng (chưa đổi giao diện); parity ảnh (không đổi UI); Supabase (không chở nhật ký).
- Độ phủ trên logic mới: 90% dòng / 80% nhánh.

## Success Criteria
- Mua quà → snapshot có 1 dòng `pending`; tải lại vẫn còn.
- Mã của hồ sơ chưa mua gì sau PR vẫn là M3D8 và bằng đúng từng byte fixture.
- Nhập mã M3D9 trên máy khác → nhật ký giống hệt; nhập lại mã cũ trên cùng máy → không mất dòng nào.
- Toàn bộ test save-code cũ xanh, không sửa assertion nào trừ ca "version 9".

## Risk Assessment
- App cũ (PWA còn cache) gặp M3D9 → báo "mã từ phiên bản mới hơn"; chấp nhận, đã ghi docs. Giảm thiểu: chỉ ghi M3D9 khi có nhật ký.
- Mã dài thêm ~2–3 KB với 52 dòng; dưới `MAX_SAVE_CODE_CHARS` 65536.
- Quên chép dòng cũ khi mua tuần mới → mất quà đang chờ; có test riêng.
- `game-store.ts` đã 302 dòng: chỉ thêm ~10 dòng nối, logic ở file riêng; ghi nhận nợ kỹ thuật.

## Security Considerations
- Kiểm chặt `rl` khi giải mã (độ dài, id, thời gian, thứ tự) → mã sửa tay không đưa được dữ liệu rác vào store.
- Không đưa nhật ký vào outbox/Supabase; không có tên thật trong nhật ký (chỉ `rewardId`).

## Next steps
- Phase 2 dùng `snapshot.rewardLog` + `advanceRewardEntry`.

## Câu hỏi còn mở
1. Dòng ảo `legacy-{week}` không đi theo mã lưu cho tới khi phụ huynh bấm lần đầu (để mã của người đã mua kiểu cũ vẫn là M3D8). Đề xuất giữ vậy.
2. Đặt lại hồ sơ (không phải nhập mã) cũng giữ nhật ký quà, giống giới hạn tuần. Đề xuất giữ vậy — quà chưa trao không nên mất.
