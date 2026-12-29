# Brainstorm — trạng thái trao quà thật + PIN phụ huynh

Ngày 2026-12-05 · đọc code chỉ để phân tích, chưa sửa gì.
Quyết định đã chốt (không bàn lại): PIN 4 số · Chờ trao → Đã trao → Đã dùng xong · mỗi tuần 1 món, không phụ thuộc trạng thái.

## 1. Những gì code đang có (ảnh hưởng trực tiếp đến thiết kế)

- Mua quà: `src/store/reward-purchase-transaction.ts:47-61` — trừ E, ghi outbox, ghi `meta reward-week:{id}` = `{week, rewardId, at}` trong **cùng một transaction**. Nhật ký mới phải chen vào đúng chỗ này.
- Bản ghi tuần chỉ giữ **món mới nhất** (`save-schema.ts:127-155`). Mua tuần sau là ghi đè món tuần trước.
- **Mã lưu chỉ mang số tuần** (`save-code-v7-payload.ts:36`, `rw`), không có rewardId/at. Khôi phục xong thì `profile-replacement.ts:136-139` chỉ còn `{ week }` → bản ghi cũ mất tên quà.
- **Bộ giải mã mã lưu rất chặt**: gặp khoá lạ là trả null (`save-code-v2-payload.ts:8,217`; v8 đi qua `compactV7FieldsToImport`). Nghĩa là: thêm trường mới vào M3D8 thì **bản app cũ trên iPad (PWA còn cache) sẽ báo "mã sai"** với mọi mã có nhật ký. Theo lệ của repo (ec/rw ra đời cùng M3D7, `p` cùng M3D8), trường mới = tiền tố mới **M3D9** + fixture mã đã phát hành.
- **Nhập mã luôn tạo profile id mới** (`profile-replacement.ts:127-131`). Nhật ký khoá theo `profileId` sẽ bị bỏ rơi y như bản ghi tuần, trừ khi chép sang giống cách R221.1 đang làm với tuần.
- `crypto.subtle` **chỉ có trong secure context** — đúng lý do `new-id.ts:1-3` phải tự dựng UUID khi chạy qua `http://192.168.x.x`. Kế hoạch nháp băm SHA-256 bằng `crypto.subtle` sẽ **gãy khi thử trên iPad qua LAN** (Vercel https thì chạy).
- PIN dùng chung máy hợp với `settings-store.ts` (localStorage + fallback bộ nhớ, "Device settings").
- Không thấy chặn theo khối lớp trong `src/shop/*` (`SHOP_TABS` giống nhau cho cả hai bé, `shop-panel-markup.ts:18`). người chơi lớp 1 hiện vẫn thấy tab Quà thật.
- Supabase: outbox chở `SessionDelta` cho RPC `sync_batch` (`learning-types.ts`, `save-schema.ts:158`). Muốn chở nhật ký phải đổi RPC + bảng phía server.

## 2. Mô hình đe doạ thực tế

Người "tấn công" là bé 6–8 tuổi, không phải hacker. Điểm quan trọng: **bé không có lợi gì khi tự bấm tiến trạng thái** — bấm "Đã trao" khi chưa nhận chỉ làm bé mất quyền đòi. Rủi ro thật là: bấm nhầm, anh/em bấm phá của nhau, bé nhìn trộm PIN, PIN quá dễ (1234, 0000).
→ Băm SHA-256 + salt cho PIN 4 số là trang trí: 10.000 tổ hợp, máy dò hết trong 1 ms. Băm chỉ có tác dụng **không để lộ số PIN dạng chữ** khi ai đó mở localStorage. Một hàm băm nhỏ đồng bộ (FNV-1a/xorshift + salt) là đủ, chạy mọi context, không async.
→ Khoá sau 5 lần sai: nên lưu `pinLockUntil` vào settings (tải lại trang không phá được khoá), không cần tăng dần.

## 3. Các phương án

### A. Nhật ký trong meta theo hồ sơ `reward-log:{profileId}` + PIN trong settings (gần kế hoạch nháp)
- Ý chính: mảng `{entryId, rewardId, at, status, givenAt?, usedAt?}` trong 1 bản ghi meta/hồ sơ, ghi cùng transaction ở `reward-purchase-transaction.ts:58`. Đọc kèm ở `progress-repository.ts:96-127` (thêm 1 `get` vào `Promise.all`). PIN băm trong `Settings`.
- Ưu: không đổi phiên bản IndexedDB, không migration; nguyên tử với lần trừ E; cùng mẫu với `daily:`/`reward-week:`.
- Nhược: mảng lớn dần → cần giới hạn (ví dụ giữ 52 dòng gần nhất; hơn 1 năm mua mỗi tuần). Phải mở rộng union `MetaRecord.value` (`save-schema.ts:114`).
- Đổi trạng thái: transaction riêng, **đọc lại dòng trong tx** và chỉ cho tiến 1 bậc → hai tab cùng bấm cũng không lùi/nhảy.
- Công sức ~4h (không mã lưu) / ~6h (có M3D9). Rủi ro thấp.

### B. Object store mới `rewardLog` (khoá `[profileId, entryId]`)
- Ưu: mỗi dòng một bản ghi, không phải viết lại mảng; truy vấn theo hồ sơ gọn.
- Nhược: tăng version DB, sửa `idb-database.ts` + `memory-database.ts` + `open-game-db-with-memory-fallback.ts`, mọi `tx` liệt kê store phải thêm tên; test nâng cấp DB. Dữ liệu chỉ vài chục dòng/năm — **quá tay**. Bác bỏ.

### C. Gắn trạng thái vào bản ghi tuần `reward-week`
- Ưu: sửa ít nhất, mã lưu đã chở `rw`.
- Nhược chí mạng: bản ghi tuần chỉ giữ món mới nhất. Quà tuần 1 còn "Chờ trao" mà bé mua tiếp tuần 2 → **dòng tuần 1 biến mất**. Mà luật đã chốt là được mua dù quà trước chưa trao. Trộn "giới hạn tuần" với "lịch sử" còn làm rối `mergeRewardWeekRecords`. Bác bỏ.

### D. Như A nhưng PIN để trong IndexedDB meta (`parent-pin`, dùng chung máy)
- Ưu: PIN nằm cùng chỗ với dữ liệu; đọc/ghi trong cùng tx với đổi trạng thái; tab khác thấy ngay khi snapshot làm mới.
- Nhược: PIN không phải tiến độ của bé mà lại vào meta; mọi luồng xoá/thay hồ sơ phải nhớ không đụng vào. Localstorage vs IDB đều mất khi "xoá dữ liệu trang", fallback bộ nhớ như nhau → không lợi gì đáng kể. Settings đơn giản hơn. Chọn A.

### E. Biến thể mã lưu: có chở nhật ký hay không
- E1 — **không chở** (đề xuất cho bản đầu): nhật ký chỉ trên máy. Nhập lại mã trên cùng máy thì chép nhật ký của hồ sơ bị thay sang id mới trong `profile-replacement.ts` (lấy `slot.previous.id`, như dòng 131), gộp theo `entryId`, trạng thái cao hơn thắng. Mất nhật ký chỉ khi cài lại/đổi máy — lúc đó phụ huynh nhớ được, và giới hạn tuần vẫn đi theo `rw`.
- E2 — chở bằng **M3D9**: trường `rr` tuỳ chọn, bỏ hẳn khi rỗng (mã không quà giữ nguyên từng byte — đúng, vì encoder không thêm khoá). Nhưng: bản app cũ từ chối mã M3D9; mã dài thêm (bé/phụ huynh dán tay); thêm codec, fixture, test khứ hồi. Nên chỉ chở **dòng chưa xong** (Chờ trao/Đã trao), tối đa ~8 dòng, để mã không phình. Thêm ~2h + rủi ro tương thích ngược.
- Kế hoạch nháp mục 4 viết "trường tuỳ chọn" trên M3D8 là **sai với bộ giải mã chặt** — nếu làm phải là M3D9.

## 4. Các điểm cạnh

- **Dòng cũ trước khi có nhật ký**: chỉ dựng được khi `reward-week` có `rewardId`+`at` (mua sau R221.3, chưa khôi phục mã). Dựng dòng ảo với `entryId` cố định `legacy-{week}` để không nhân đôi; lần đầu phụ huynh bấm thì ghi thật vào nhật ký. Bản ghi chỉ có số tuần (cũ, hoặc vừa khôi phục) → không hiện gì, không đoán tên quà.
- **Hai bé chung iPad**: PIN chung máy (cùng phụ huynh), nhật ký riêng từng hồ sơ. Thẻ "Quà của bé" chỉ hiện quà của bé đang chơi. Bấm phá của anh/em → bị PIN chặn, đúng mục đích.
- **Quên PIN**: kế hoạch nháp để `docs/recovery-notes.md` (xoá bằng devtools) — **trên iPad không làm được nếu không có Mac + Safari Web Inspector**. Đề xuất: nút "Quên mã PIN" → giữ 3 giây + xác nhận → xoá PIN, đặt lại PIN mới, và ghi một dòng **"Mã PIN đã được đặt lại lúc …"** hiện trong Lịch sử quà. Bé vẫn có thể làm, nhưng để lại dấu vết; mà như mục 2, bé cũng chẳng được lợi gì. Không dùng câu đố toán làm "khoá phụ huynh" — bé lớp 3 giải được.
- **PIN dễ đoán**: khi đặt, từ chối `0000`, `1234`, 4 số giống nhau/liên tiếp (rẻ, chặn được kiểu đoán phổ biến nhất của trẻ).
- **Đa tab**: đổi trạng thái đi qua hàng đợi ghi của `game-store.ts:76` + `refresh()`; kiểm tra tiến 1 bậc nằm **trong** tx. PIN/khoá ở localStorage: tab khác đọc lại khi mở hộp nhập PIN (không cache).
- **Giao diện chạm**: không dùng `<input inputmode="numeric">` — iPad bật bàn phím to che hộp thoại, điện thoại ngang chỉ còn ~375px chiều cao. Tự vẽ bàn phím 3×4 nút ≥48px, 4 chấm hiển thị; ở màn ngang chia 2 cột (chấm + tiêu đề bên trái, bàn phím bên phải). Thêm project test máy tính bảng như quy ước sẵn có.
- **Supabase**: không chở. Phải đổi RPC + bảng server mà chỉ để phụ huynh xem trên chính máy đó — không đáng. Đồng ý với kế hoạch nháp.
- **Bé lớp 1**: shop không phân biệt khối lớp. Có định đổi luật quà cho người chơi lớp 1 không thì nằm ngoài việc này, nhưng nếu sắp đổi thì nên biết trước (xem câu hỏi 3).

## 5. Góp ý cho kế hoạch nháp

1. SHA-256 qua `crypto.subtle` → gãy trên http LAN; thay bằng hàm băm đồng bộ nhỏ + salt (hoặc giữ subtle nhưng phải có nhánh dự phòng — vậy thì bỏ luôn cho gọn).
2. "Mã lưu: trường tuỳ chọn" → bộ giải mã chặt, phải là M3D9; đề xuất hoãn (E1).
3. "Khôi phục/gộp không mất dòng" → đúng hướng, nhưng phải chép nhật ký từ `slot.previous` trong `profile-replacement.ts`, nếu không thì mất ngay lần nhập mã đầu tiên trên cùng máy.
4. Quên PIN bằng tài liệu → iPad không làm được; cần nút đặt lại trong app có dấu vết.
5. Khoá 60 giây phải lưu xuống settings, không để trong bộ nhớ.
6. Cần giới hạn độ dài nhật ký.
7. 1 phase cho tất cả là được, nhưng nên tách 2 PR: (a) nhật ký + chuyển trạng thái + dòng cũ + chép khi nhập mã; (b) PIN + giao diện. PR (a) không có UI mới nên duyệt nhanh.

## 6. Đề xuất

**A + E1**: nhật ký `reward-log:{profileId}` trong meta (giới hạn 52 dòng), ghi cùng tx mua quà; đổi trạng thái bằng tx riêng, chỉ tiến 1 bậc, đọc lại trong tx; PIN băm đồng bộ + salt trong `settings-store`, khoá 5 lần sai/60 giây lưu xuống settings, chặn PIN dễ đoán; "Quên PIN" đặt lại trong app và để dấu vết trong lịch sử; bàn phím số tự vẽ; không đổi mã lưu, không đồng bộ Supabase.
Lý do: không đổi version DB, không đổi định dạng mã lưu (không rủi ro app cũ báo "mã sai"), chạy cả trên LAN http, mức bảo vệ khớp đúng đối tượng là trẻ con. Công sức ~4h, rủi ro thấp. M3D9 để sau nếu thật sự có nhu cầu chuyển máy giữa lúc quà đang chờ.

## Câu hỏi cho anh (chỉ những gì cần anh quyết)

1. Mã lưu có cần mang nhật ký quà không? Đề xuất: **không** ở bản đầu (đổi máy/cài lại thì mất lịch sử, giới hạn tuần vẫn giữ). Nếu cần → làm M3D9, chỉ mang quà chưa dùng xong.
2. Quên PIN: chấp nhận nút "Quên mã PIN" trong app (giữ 3 giây, đặt lại, để dấu vết trong lịch sử) thay cho hướng dẫn devtools?
3. người chơi lớp 1 có dùng tab Quà thật như người chơi lớp 3 không, hay sắp có luật riêng? (Chỉ ảnh hưởng nếu luật riêng làm trước.)
