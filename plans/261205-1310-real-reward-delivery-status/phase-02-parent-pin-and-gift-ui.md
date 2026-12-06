# Phase 02 — Mã PIN phụ huynh + giao diện quà của bé (PR2)

## Context links
- `plan.md` · `phase-01-reward-log-data-and-save-code.md` (API dùng lại)
- `research/researcher-02-pin-and-shop-ui.md` (settings, shop panel, e2e)
- `reports/brainstorm-01-reward-delivery-status.md` mục 2 (mô hình đe doạ), mục 4 (quên PIN, bàn phím)
- `docs/code-standards.md` mục Strings, Tests (chạm ≥44px, project máy tính bảng)

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công sức: ~4h · Phụ thuộc: PR1 đã merge
- Mã PIN 4 số dùng chung máy; thẻ "Quà của bé" + "Lịch sử quà" trong tab Quà thật; bàn phím số tự vẽ;
  nút "Quên mã PIN" để lại dấu vết trong lịch sử. Cả hai bé đều dùng, nhật ký riêng từng bé.

## Key Insights
- Đối tượng là trẻ 6–8 tuổi: bé không có lợi gì khi tự bấm tiến trạng thái; rủi ro thật là bấm nhầm, anh/em bấm phá, nhìn trộm, PIN quá dễ. Băm chỉ để số PIN không hiện rõ trong localStorage.
- `crypto.subtle` không có khi chạy qua `http://192.168.x.x` (`new-id.ts:1-3`) → băm đồng bộ tự viết.
- `sanitizeSettings` (`settings-store.ts:60-84`) xoá khoá lạ → trường mới phải được thêm vào đó, nếu không sẽ mất ở lần `update()` sau.
- Không có listener `storage` giữa các tab → hàm kiểm PIN phải đọc lại localStorage mỗi lần để khoá 60 giây không bị tab khác lách.
- `ui/kit/number-pad.ts` bỏ số 0 đứng đầu → không dùng được cho PIN (0582 hợp lệ); viết bộ đệm PIN riêng, có thể dùng lại `padKeyFromKeyboard` cho phím cứng.
- `<input inputmode="numeric">` bật bàn phím hệ thống che hộp thoại trên iPad / điện thoại ngang → tự vẽ bàn phím.
- `shop-panel.ts` 184 dòng, `shop-panel-markup.ts` 122, `shop-strings.ts` 214 → markup/luồng mới đặt ở file riêng; chuỗi mới đặt trong namespace riêng `shop-gift-strings.ts`.

## Requirements
Chức năng — PIN:
1. `Settings.parentPin?: { hash, salt, failedTries, lockedUntil, resets: number[] }`; `sanitizeParentPin` được gọi trong `sanitizeSettings`.
2. Băm: FNV-1a 32-bit lặp (ví dụ 2 000 vòng) trên `salt + ':' + pin`; salt 16 byte từ `getRandomValues` (dự phòng `Math.random` như `new-id.ts`). Không lưu số PIN thật.
3. Đặt PIN lần đầu: nhập 2 lần, phải khớp; từ chối PIN dễ đoán (4 số giống nhau, dãy tăng/giảm liên tiếp như 0123, 1234, 9876).
4. Kiểm PIN: đọc lại settings; đang khoá → từ chối kèm số giây còn lại; sai → `failedTries+1`, tới 5 → `lockedUntil = now + 60 000`, `failedTries = 0`; đúng → `failedTries = 0`. Mốc khoá lưu xuống settings (tải lại không phá được).
5. Đổi PIN: nhập PIN cũ (chịu khoá như trên) → PIN mới 2 lần.
6. Quên mã PIN: nút giữ 3 giây + bước xác nhận → xoá `hash/salt/failedTries/lockedUntil`, thêm `Date.now()` vào `resets` (giữ 10 mốc mới nhất), chuyển sang đặt PIN mới. Được phép cả khi đang khoá (lối thoát duy nhất).

Chức năng — giao diện tab Quà thật (cả hai bé):
7. Thẻ "Quà của bé": tối đa 3 dòng mới nhất chưa "Đã dùng xong" của bé đang chơi (tên quà, ngày đổi, nhãn trạng thái); nút "Đã trao" (Chờ trao) / "Đã dùng xong" (Đã trao). Bấm → màn nhập PIN → đúng thì gọi `advanceRewardEntry(entryId, from)`; `stale` → thông báo nhẹ + làm mới.
8. "Lịch sử quà": toàn bộ nhật ký của bé (mới nhất trước, có mốc trao/dùng) + các dòng "Mã PIN đã được đặt lại lúc …" từ `parentPin.resets`, xếp chung theo thời gian. Có nút "Đổi mã PIN" và "Quên mã PIN".
9. Chuỗi vi + en (vi là gốc); thông báo qua `aria-live`.

Phi chức năng: mọi nút ≥44px, phím bàn phím số ≥56px; điện thoại ngang (chiều cao ~375px) không cuộn ngang, bàn phím chia 2 cột; chơi được hoàn toàn bằng chạm; phím cứng 0–9/Backspace/Enter dùng được trên máy tính.

## Architecture
- `src/store/parent-pin.ts` (thuần, node): `hashPin`, `isTrivialPin`, `sanitizeParentPin`, `setPin`, `verifyPin(state, pin, now)` → `{ state, result: 'ok'|'wrong'|'locked', retryInSec? }`, `resetPin(state, now)`. Không đụng DOM/localStorage.
- `src/store/parent-pin-settings.ts` (mỏng): đọc lại `appSettings` trước mỗi thao tác, gọi hàm thuần, ghi bằng `appSettings.update`.
- `src/shop/shop-pin-entry-flow.ts` (thuần): máy trạng thái màn PIN — `purpose: 'set'|'set-confirm'|'verify'|'change-old'`, bộ đệm 4 số (giữ số 0 đầu), kết quả hành động sau khi đúng (`advance` / `change`).
- `src/shop/shop-gifts-markup.ts`: thẻ quà + lịch sử; `src/shop/shop-pin-markup.ts`: 4 chấm + bàn phím 3×4 (`data-action="digit" data-item="pin" data-digit="7"`, xoá, OK).
- `src/shop/shop-panel.ts`: `ShopView` thêm `mode?: 'shop'|'gifts'|'pin-entry'`, `pin?` (trạng thái luồng); `onClick` (:148-171) chuyển action mới sang các hàm trong `shop-gift-actions.ts` (mới) để file chính không quá 200 dòng. Vẽ trong cùng panel, không mở hộp thoại lồng.
- `src/shop/shop-pin-keypad.css` (mới), nạp cạnh `shop-panel.css`.
- Luồng: bấm "Đã trao" → `mode='pin-entry'` (hoặc `set` nếu chưa có PIN) → đủ 4 số → `verifyPin` → đúng: `advanceRewardEntry` → `refresh()` → quay lại `mode='shop'` + thông báo.

## Related code files
Sửa:
- `src/store/settings-store.ts:9-28` (kiểu), `:60-84` (`sanitizeSettings` thêm 1 dòng)
- `src/shop/shop-panel.ts:34-51,68,148-171`
- `src/shop/shop-panel-markup.ts:20-28` (`ShopView`), `:92-122` (chèn thẻ quà vào tab rewards, thay dòng `lastRewardPurchase` :99-100)
- `src/shop/shop-panel.css:129-133` (`.shop-action` lên ≥44px), `:159` (khối ≤420px)
- `tests/e2e/phone-touch-hit-areas.spec.ts` (thêm kiểm bàn phím PIN), `tests/e2e/phone-landscape-no-scroll.spec.ts` (thêm màn PIN)
- `docs/code-standards.md` (mục shop: PIN, nhật ký quà), `docs/recovery-notes.md` (PIN nằm ở `math3d.settings`, cách xoá bằng devtools cho người lớn)
Tạo:
- `src/store/parent-pin.ts`, `parent-pin.test.ts`, `parent-pin-settings.ts`
- `src/shop/shop-pin-entry-flow.ts`, `shop-pin-entry-flow.test.ts`, `shop-pin-markup.ts`, `shop-gifts-markup.ts`, `shop-gifts-markup.test.ts`, `shop-gift-actions.ts`, `shop-gift-strings.ts`, `shop-pin-keypad.css`
- `tests/e2e/shop-reward-delivery.spec.ts`
Xoá: không.

## Implementation Steps
1. Test RED cho `parent-pin.ts` và `shop-pin-entry-flow.ts`; chạy thấy fail ở assertion.
2. Viết `parent-pin.ts` → xanh; nối vào `sanitizeSettings` + test settings giữ nguyên `parentPin` qua `update()`.
3. `parent-pin-settings.ts` (đọc lại localStorage mỗi lần).
4. `shop-pin-entry-flow.ts` → xanh.
5. Chuỗi `shop-gift-strings.ts` (vi/en): Chờ trao, Đã trao, Đã dùng xong, Quà của bé, Lịch sử quà, Nhập mã PIN phụ huynh, Đặt mã PIN mới, Nhập lại, PIN quá dễ đoán, Sai mã PIN (còn n lần), Thử lại sau n giây, Đổi mã PIN, Quên mã PIN (giữ 3 giây), Mã PIN đã được đặt lại lúc …
6. Markup thẻ quà, lịch sử, bàn phím + test markup (nhãn trạng thái, nút đúng theo trạng thái, dòng đặt lại PIN có trong lịch sử, không có nút ở dòng "Đã dùng xong").
7. Nối vào `shop-panel.ts` qua `shop-gift-actions.ts`; giữ focus trong panel, thông báo `aria-live`.
8. CSS: phím ≥56px, nút ≥44px, `@media (orientation: landscape) and (max-height: 500px)` chia 2 cột.
9. E2E RED → xanh (danh sách bên dưới); thêm kiểm vùng chạm + không cuộn ở màn ngang.
10. `npm run typecheck`, `npm test`, `npm run lint`, e2e cửa hàng trên cả 4 project; chụp lại ảnh parity nếu tab Quà thật đổi.

## Todo list
- [x] Test RED PIN + luồng nhập
- [x] `parent-pin.ts` + nối settings
- [x] Luồng nhập PIN thuần
- [x] Chuỗi vi/en
- [x] Thẻ quà, lịch sử, bàn phím
- [x] Nối shop panel
- [x] CSS chạm / màn ngang
- [x] E2E
- [x] Docs

## Tests (viết trước, RED)
- `parent-pin.test.ts`: băm ổn định, khác salt → khác băm, không chứa số PIN; `isTrivialPin` chặn 0000/1111/1234/0123/9876/3210, vẫn nhận 0582, 2580; sai 4 lần chưa khoá, lần 5 khoá đúng 60 giây; đang khoá thì PIN đúng cũng bị từ chối; hết 60 giây thử lại được; đúng thì xoá số lần sai; `resetPin` xoá băm, giữ ≤10 mốc `resets`, chạy được cả khi đang khoá; `sanitizeParentPin` bỏ dữ liệu hỏng (băm sai dạng, số âm).
- `settings-store.test.ts` (thêm ca): `parentPin` sống sót qua `update({ sound })` và qua đọc lại từ storage.
- `shop-pin-entry-flow.test.ts`: giữ số 0 đầu; không nhận số thứ 5; xoá lùi; đặt PIN nhập lại không khớp → về bước đầu; PIN dễ đoán → báo lỗi, không lưu.
- `shop-gifts-markup.test.ts`: nút theo trạng thái; lịch sử xếp theo thời gian kèm dòng đặt lại PIN; nhật ký rỗng → câu "Chưa đổi quà nào".
- `tests/e2e/shop-reward-delivery.spec.ts` (4 project, chạm bằng `tap()`): mua quà → đặt PIN → Đã trao → Đã dùng xong → tải lại vẫn đúng; sai PIN → trạng thái không đổi; sai 5 lần → khoá, tải lại vẫn khoá; Quên mã PIN → lịch sử có dòng đặt lại; đổi sang bé kia (`pin-profile-uuid.ts`) → không thấy quà của anh/em, dùng chung PIN.

## Scope Contract
- **Changed**: `parent-pin*.ts`, `settings-store.ts`, `src/shop/shop-panel*.ts`, các file `shop-gift*`/`shop-pin*` mới, CSS, e2e mới + 2 spec màn ngang.
- **Impacted**: mọi chỗ đọc/ghi settings (âm thanh, ngôn ngữ, quick check), cửa hàng mỹ phẩm (cùng panel), tab Quà thật của cả hai bé.
- **Will verify**: unit (node) cho PIN, luồng nhập, markup; **trọn nhóm** `settings-store*.test.ts` + `parent-pin*.test.ts` (vùng an toàn: bí mật/khoá); e2e `shop-*.spec.ts` trên 4 project (giao diện chạm, chỉ phần trình duyệt mới bắt được); `phone-touch-hit-areas` + `phone-landscape-no-scroll`.
- **Deliberately skipped**: test save-code (PR2 không đụng codec); level/quiz (không liên quan); kiểm thử bảo mật nâng cao (băm chỉ để che số, không chống dò 10 000 tổ hợp — đã chấp nhận).
- Độ phủ trên logic mới: 90% dòng / 80% nhánh.

## Success Criteria
- Phụ huynh đưa quà từ Chờ trao → Đã trao → Đã dùng xong bằng PIN, chỉ bằng chạm, trên iPad dọc/ngang và điện thoại ngang.
- Sai PIN không đổi gì; 5 lần sai khoá 60 giây kể cả sau khi tải lại.
- Quên PIN → đặt lại được trong app, lịch sử của cả hai bé hiện dòng "Mã PIN đã được đặt lại lúc …".
- Không tìm thấy số PIN dạng chữ trong localStorage.

## Risk Assessment
- Panel mỹ phẩm hỏng do đổi `onClick` → e2e `shop-phase1/2`, `shop-purchase` phải xanh.
- Tab khác ghi đè settings cũ (ghi sau thắng) làm mất `lockedUntil` → đọc lại ngay trước khi ghi; rủi ro còn lại nhỏ, chấp nhận.
- Bé tự bấm "Quên mã PIN" → vẫn để dấu vết; đúng thoả thuận Q21.
- Ảnh parity tab Quà thật đổi → chụp lại theo lệ.

## Security Considerations
- Vùng an toàn (bí mật, khoá): không log số PIN, không đưa vào `window.__game`, WebMCP, mã lưu hay outbox.
- Băm có salt → số PIN không đọc thẳng được từ localStorage; giới hạn thật nằm ở khoá 5 lần/60 giây.
- Bàn phím không dùng `<input>` → không bị trình duyệt gợi ý/lưu tự động.

## Next steps
- Sau merge: anh thử trên iPad qua LAN (http) để xác nhận không dùng `crypto.subtle`.
- Nếu sau này cần: đồng bộ nhật ký lên Supabase, luật quà riêng cho bé lớp 1.

## Câu hỏi còn mở
1. Dấu vết đặt lại PIN để ở mức máy (`parentPin.resets` trong settings) và hiện trong lịch sử của cả hai bé — không ghi vào nhật ký từng bé (để không đổi định dạng nhật ký/mã lưu). Dấu vết mất nếu xoá dữ liệu trang, nhưng khi đó PIN cũng mất. Đề xuất giữ vậy.
2. Thẻ "Quà của bé" hiện 3 dòng chưa xong gần nhất; muốn hiện nhiều hơn thì anh nói.
