# Chuyển máy bằng mã lưu — thử thật hai trình duyệt sạch

Gốc: `origin/main` `64b4c164`. Kịch bản: `reports/move-by-save-code-scenario.mjs`
(dựng thử `npm run build:test`, phục vụ `npm run preview -- --port 4173`, rồi
`node reports/move-by-save-code-scenario.mjs`). Máy cũ: hai hồ sơ chơi/seed bằng
`window.__game` và chạm thật (mua đồ, đổi quà thật qua PIN, cài đặt tiếng, kiểm tra
nhanh, mở hộp luyện tập hằng ngày). Máy mới: trình duyệt sạch thứ hai, nhập mã,
so từng kho IndexedDB (`math3d`: profiles, factStats, levelProgress, wallet,
ownedCosmetics, meta, outbox) và từng khoá localStorage.

Giới hạn của lượt thử này: hộp ôn của anh seed bị từ chối toàn bộ (một khoá không
hợp lệ làm hỏng cả delta), nên anh chỉ còn 5 câu thật từ kiểm tra nhanh; độ dài mã
sau ba tháng vì vậy là ước lượng từ mã em đo thật (60 câu kỹ năng). Chuỗi ngày chưa
được chơi trọn một bộ nên chưa đo thật; mã có trường `d [lastDailyDay, dailyStreak]`
(`src/store/save-code-v4-payload.ts:50`).

## Bảng ba cột — hồ sơ anh (lớp 3)

| Dữ liệu | Có theo sang không | Bé/phụ huynh thấy gì nếu mất |
|---|---|---|
| Sao từng chặng (bridge, field, forest, city, look, look-ex) | Có, nguyên từng chặng | — |
| Hộp ôn Leitner (5 câu đo thật) | Có | — |
| Xu / xu tiếng Anh / XP | Có (eCoins 2000 nguyên) | — |
| Đồ đã mua + đang mặc | Có (`avatar-blue-cap`) | — |
| Quà thật đã trao (`given`) | Có, nguyên trạng thái và mốc giờ | — |
| Cài đặt tiếng (sound tắt, music bật) | Có | — |
| Cài đặt khác (ngôn ngữ, âm lượng, đọc to, giảm chuyển động, chất lượng, thu thẻ nhiệm vụ, chế độ chơi) | Không nằm trong mã (chỉ `s [sound, music]`) | Máy mới về mặc định; phụ huynh chỉnh lại |
| Mã PIN | Không nằm trong mã; máy mới bắt đặt PIN khi nhập (cùng số, muối/hash khác) | Phụ huynh phải nhớ/đặt lại PIN; quên thì dùng đường "Quên mã PIN" |
| Dấu kiểm tra nhanh (`quickCheckByProfile.at/pending`) | Không (ở `math3d.settings`, mã không mang) | Bé bị mời kiểm tra nhanh lại ngay, câu còn nợ mất thứ tự ưu tiên |
| Chuỗi ngày | Có trường trong mã, chưa đo thật lượt này | — |
| Sổ dán hình | Suy ra từ hộp ôn nên theo hộp ôn | — |
| Bài làm dở đang giữ (`math3d.runsInHand`) | Không; máy cũ lúc xuất là `{}` | Đóng trang giữa bộ câu rồi xoá dữ liệu máy cũ trước khi mở lại thì mất phần chưa ghi |
| `math3d.lastArea`, `math3d.lastRunItems`, `math3d.runStarts` | Không | Bé về làng, bộ câu rút lại như mới |
| Outbox IndexedDB | Không (máy mới 0, máy cũ 10) | Không thấy gì trên giao diện |
| Hồ sơ cũ trong IndexedDB | Mỗi lần nhập tạo thêm một bản ghi profile (2 → 3 → 4 → 5), bản cũ nằm lại | Không thấy gì; kho phình dần nếu nhập nhiều lần |

## Ba điểm R1151

1. **Mã đứa thứ hai có ghi đè gì không.** Dán mã em khi anh đang chơi: có cảnh báo
   ghi đè kèm tên chủ mã, nhưng bấm đồng ý thì mã rơi thẳng vào hồ sơ anh đang chơi:
   sao/xu/đồ của anh bị thay bằng của em (look còn lại, eCoins 2000 → 0), hồ sơ em
   trên máy mới vẫn trống. PIN không bị ghi đè (hash/muối nguyên), cài đặt tiếng
   không đổi. Nhật ký quà thì gộp: nhập lại mã anh sau đó cho cả quà `pending` của em
   lẫn quà `given` của anh trong cùng hồ sơ anh. Đây là chỗ nguy hiểm nhất cho phụ
   huynh: chọn sai hồ sơ trước khi dán là mất tiến trình của bé đang chơi, chỉ cứu
   được bằng mã xuất trước đó.
2. **Độ dài mã.** Đo thật: anh (5 câu) 1.074 ký tự; em (60 câu kỹ năng) 4.177 ký tự,
   tức khoảng 65 ký tự/câu. Bé chơi ba tháng với khoảng 290 câu (163 kỹ năng +
   bảng nhân/chia) ước lượng khoảng 19.000 ký tự. Trần mã là 65.536 ký tự
   (`MAX_SAVE_CODE_CHARS`), mã đầy nhất theo chú thích trong codec khoảng 52 KB.
   Dán có dấu cách/xuống dòng ở đầu, giữa, cuối: nhập được nguyên vẹn (decoder bỏ
   mọi khoảng trắng). Cắt mất 30 ký tự cuối: báo "Mã lưu chưa đúng định dạng. Hãy
   dán lại toàn bộ mã, bắt đầu bằng M3D1-." — câu này nhắc M3D1 trong khi mã hiện
   tại là M3D9/M3D10, dễ làm phụ huynh tưởng dán nhầm loại mã.
3. **Máy cũ vẫn chơi tiếp.** Không có gộp: hai máy là hai bản độc lập, mã xuất sau
   chỉ chứa trạng thái của máy xuất; nhập mã máy này vào máy kia ghi đè tiến trình
   của hồ sơ đang chơi (trừ nhật ký quà được gộp như trên). Phụ huynh thấy hai máy
   lệch sao/xu dần và không có dấu hiệu nào trong game cho biết bản nào mới hơn,
   ngoài ngày chuỗi và mốc quà.

## Hồ sơ em (lớp 1) trên `64b4c164`

Không nhập được bằng giao diện: nút "Nhập mã lưu" chỉ ở màn chào
(`src/ui/dom-template.ts:33`), em vào thẳng nhà tiếng Anh, cài đặt chỉ có xuất mã,
"Về màn hình chính" quay lại nhà tiếng Anh (`src/ui/menu-language-start.ts:59`).
Reviewer tự sửa ở nhánh `reviewer/save-code-for-every-child`; phần em chạy lại trên
nhánh đó và bổ sung vào bảng này.

## Hồ sơ em trên `reviewer/save-code-for-every-child` `457511c7`

Kịch bản: `reports/move-by-save-code-em-scenario.mjs` (máy cũ em có sao cec/look/
look-ex, 36 câu hộp ôn, 2000 xu tiếng Anh sau khi đổi quà `pending`, đồ đang mặc;
mã em dài 2.194 ký tự). Máy mới chọn em → cài đặt → nút `#settings-enter-save-code`
"Nhập mã lưu" cạnh nút xuất → dán mã → đặt PIN → nhập xong, không cảnh báo ghi đè
(máy mới chưa có tiến trình). Ảnh trước/sau:
`move-by-save-code-em-before.png`, `move-by-save-code-em-after.png`.

| Dữ liệu | Có theo sang không | Bé/phụ huynh thấy gì nếu mất |
|---|---|---|
| Sao look, look-ex từng chặng | Có nguyên | — |
| Sao cec từng chặng | **Mất**: máy cũ `cec [3,2,3,3]`, máy mới không có bản ghi `cec` (thử hai lượt đều vậy). Mã có sao chặng trong trường `t` nhưng bản ghi mức `cec` không nằm trong tập mức của mã (`src/store/save-code-v3-payload.ts:22` M3D3_LEVELS không có `cec`; `src/store/save-code-v10-payload.ts:23` chỉ thêm `look-ex`) nên khi nhập không dựng lại được | Bé mở sách CEC thấy như chưa chơi, sao chặng mất; xu và hộp ôn vẫn còn |
| Xu tiếng Anh, hộp ôn 36 câu, sổ dán hình (suy từ hộp ôn), đồ đang mặc | Có nguyên | — |
| Quà thật `pending` | Có nguyên | — |
| PIN | Không trong mã; máy mới đặt PIN lúc nhập | Phụ huynh đặt lại |
| Cài đặt ngoài sound/music | Không | Về mặc định |

Bốn trường hợp thêm:

- Dán mã anh khi em đang chơi: cảnh báo rõ "Tiến trình sẽ được nhập vào hồ sơ của
  Em Thử. Mã này được xuất từ hồ sơ của Anh Thử." Đồng ý thì mã rơi vào hồ sơ em,
  `learner` vẫn `grade1`, nhưng avatar thành `boy` và tiến trình em bị thay bằng
  của anh (bridge/field, 900 xu tiếng Anh, mất quà pending trong snapshot).
- Mã sai một ký tự: báo "Mã lưu bị thiếu hoặc sai vài ký tự. Hãy sao chép lại
  nguyên mã.", tiến trình nguyên vẹn.
- Mã có xuống dòng ở giữa: nhập được nguyên vẹn.
- Hủy ở bước PIN: quay lại hộp nhập, mã còn nguyên trong ô dán, tiến trình nguyên vẹn.

Bốn khung 834×1194, 1133×670, 390×664, 667×331: hộp nhập mã, ô dán và nút xác nhận
nằm trọn trong khung, không cuộn ngang (`scrollWidth == clientWidth` cả hộp lẫn
trang). Ảnh từng khung: `move-by-save-code-em-<khung>.png`.
