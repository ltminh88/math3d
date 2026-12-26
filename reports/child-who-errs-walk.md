# Đi như một em lớp 3 hay làm sai — R1146

Nền `reviewer/unfinished-run-is-kept` (`aedbb9d5`), khung 1194×834, chạm, tiếng Việt.
Mỗi chặng: chặng con 1, 3, 6; mỗi lượt 4 câu; bấm Kiểm tra trống (khi có), sai, gợi ý 1–3,
sai tiếp tới khi trò chơi làm mẫu, chạm cảnh, thoát rồi vào lại. Ảnh + chữ trên màn lưu ngoài repo.

## Ba chặng đầu (vườn, hang, chợ) — tạm, chờ reviewer chỉnh cách làm

| Chặng · dạng câu | Lúc nào | Em thấy gì | Vì sao dễ rối | Mức | `tệp:dòng` | Cách sửa đề nghị |
|---|---|---|---|---|---|---|
| Cả ba · mọi dạng đã đi | Thoát giữa chừng (đã tới lượt/phòng/món 5) rồi vào lại | Vào lại từ Lượt/Phòng/Món 1/6–1/7 với câu mới, không lời nào nói lượt cũ bỏ hay giữ | Em tưởng mình mất hết công, hoặc tưởng câu mới là câu cũ; không biết có nên thoát nữa không | chặn | `src/levels/shared/level-gates.ts` (đường vào lại) | Giữ lượt dở khi vào lại, hoặc hỏi/xác nhận trước khi bỏ lượt |
| Vườn · quy luật 26,21,16,11,? | Sai lần 1 (chọn 11) | Chỉ "Chưa đúng, mình thử lại nhé!"; nút 11 không đổi màu, không bị khoá | Em không biết mình vừa chọn gì sai ở đâu, chạm lại đúng nút cũ vẫn được | rối | `src/levels/garden/garden-strings.ts:31` | Đánh dấu đáp án vừa chọn sai (màu/gạch) và giữ dấu đó |
| Vườn · mọi dạng | Mở gợi ý 1 | "Đọc lại thật chậm nhé. Bạn làm được mà!" ở mọi câu | Gợi ý đầu không chỉ chỗ nào cần nhìn; em đã đọc rồi mới bấm gợi ý | rối | `src/levels/garden/garden-strings.ts:33` | Gợi ý 1 chỉ đúng vật/số cần nhìn trước của dạng câu đó |
| Vườn · biểu thức 56−9×4, bước 2 | Mở gợi ý 2–3 ở bước "9 × 4 bằng bao nhiêu?" | Gợi ý 2 vẫn "Nhân, chia làm trước…", gợi ý 3 "Làm thử nhé: 9 × 4 = ?" | Quy tắc thứ tự không giúp tính 9×4; gợi ý 3 lặp lại nguyên câu hỏi | rối | `src/levels/garden/garden-hints.ts` (gợi ý theo bước) | Gợi ý theo bước đang làm, không theo bước đầu |
| Hang · nhập số bằng phím | Sai lần 1 (gõ 1, bấm ✓) | Ô số trống trơn, chỉ "Chưa đúng, mình thử lại nhé!" | Em không còn thấy số mình vừa gõ để so với đề | rối | `src/levels/cave/cave-strings.ts:32` | Giữ số vừa gõ (mờ/gạch) cạnh lời nhận xét |
| Chợ · lịch tháng 11 | Mở gợi ý 3 | "Tháng Một ở chỗ lồi đầu tiên. Đếm hết tay thì quay lại chỗ lồi đầu nhé." | Không có hình bàn tay/chỗ lồi trên màn; em chưa học mẹo này thì không hiểu "chỗ lồi" là gì | rối | `src/levels/market/market-hints.ts` (gợi ý lịch) | Vẽ bàn tay/chấm đếm ngay trong gợi ý, hoặc nói thẳng quy tắc tháng 30/31 ngày |
| Chợ · tiền 10 000 đồng | Sai + gợi ý 3 | "Đọc số in trên tờ tiền, chọn số tiền giống hệt nhé." | Đáp án đã in ngay trên tờ tiền trong tranh; câu hỏi không còn gì để nghĩ, em chỉ chép số | nhỏ | `src/levels/market/market-strings.ts:29` | Hỏi đổi tiền/gộp tiền thay vì đọc số in sẵn |
| Vườn · quy luật, sai lần 3 | Trò chơi làm mẫu | Ô ? thành 6, nút ✓🌱6, nhưng câu chuyện vẫn "…11, ?" và gợi ý "11 − 5 = ?" còn nguyên | Ba chỗ nói ba kiểu; em không biết đáp án nằm ở đâu để học | nhỏ | `src/levels/garden/garden-strings.ts:32` | Khi làm mẫu, điền luôn vào câu chuyện và bỏ gợi ý cũ |

Ổn đã thử: vườn — nút đáp án to, ? được viền nổi, lượt 1/6 rõ; hang — gợi ý 3 chỉ đúng phép tính
trước, nút "Sang phòng tiếp" rõ; chợ — lịch tháng có tờ lịch thật để tìm ngày, nhận xét riêng khi
sót tờ tiền ("Bạn sót một tờ tiền rồi…") nói đúng lỗi.

## Bảy chặng còn lại — đang đi (tạm đẩy theo R1152)

Đã đi: số, thung lũng, xưởng, ruộng (chặng con 6 trồng cây chưa qua được bằng chạm tự động),
rừng; đang ở phố, còn tháp và vòng thử thách cuối của ruộng/rừng/phố/tháp.

| Chặng · dạng câu (nguyên văn đề) | Lúc nào | Em thấy gì | Vì sao dễ rối | Mức | `tệp:dòng` | Cách sửa đề nghị |
|---|---|---|---|---|---|---|
| Thung lũng · "Chọn tất cả hình tam giác rồi bấm Xong" A–D | Chọn sai rồi bấm Xong, ba lần | Không lời nhận xét nào hiện ra, không làm mẫu sau lần 3 | Em không biết mình sai hay nút Xong chưa ăn | chặn | `src/levels/valley/` (chọn nhiều) | Nhận xét ngay sau Xong và làm mẫu sau 3 lần như dạng khác |
| Ruộng chặng 6 · "Trồng 2 hàng, mỗi hàng 3 cây" | Muốn mở gợi ý khi trồng | Nút 💡 Gợi ý và ⟳ Xoay ruộng đều mờ/khoá, không lời giải thích | Em kẹt ở bước trồng thì không có đường nhờ giúp | rối | `src/levels/field/` (pha trồng) | Cho gợi ý ở pha trồng, hoặc ghi vì sao khoá |
| Số · đặt tính 8 340 + 1 038, bước hàng đơn vị | Sai bước "0 + 8" | "Bạn đặt tính lại 8 340 + 1 038, tính từng hàng từ phải sang trái nhé." | Em đang ở đúng hàng đơn vị rồi; lời nhận xét nói về việc khác | rối | `src/levels/numberfort/` (nhận xét đặt tính) | Nhận xét theo hàng đang tính |
| Số · đặt tính, gợi ý 2 | Mở gợi ý ở hàng đơn vị 0 + 8 | "Nếu có ba số, số 1 ở cuối là 1 nhớ từ hàng bên phải." | Hàng đơn vị không có nhớ từ phải; câu này làm em tìm số 1 không có | rối | `src/levels/numberfort/` (gợi ý đặt tính) | Bỏ câu nhớ khi ở hàng đầu tiên |
| Xưởng · "? cm = 340 mm" và "400 mm = ? dm" | Mở gợi ý 3 | "Làm từng bước một: viết ra những số đã biết trước nhé." | Không nói bước đổi đơn vị nào, em vẫn đứng nguyên chỗ | rối | `src/levels/workshop/` (gợi ý đổi đơn vị) | Gợi ý 3 nói đúng nấc thang đơn vị đang đổi |
| Xưởng · hàng rào hình vuông cạnh 19 cm | Nhìn tranh | Hai cạnh ghi "19 cm", hai cạnh ghi "?" dù đề nói cạnh 19 cm | Em tưởng hai cạnh ? là số chưa biết phải tìm riêng | nhỏ | `src/levels/workshop/` (nhãn hàng rào) | Ghi 19 cm cả bốn cạnh, hoặc bỏ nhãn ? |
| Số · làm tròn 8 087 đến hàng nghìn, làm mẫu | Sai lần 3 | Đáp án hiện "✓ 8000" không nhóm số, đề viết "8 087" | Hai cách viết số khác nhau trong cùng câu | nhỏ | `src/levels/numberfort/` (đáp án mẫu) | Nhóm số ở đáp án như ở đề |

Ổn đã thử: số — gợi ý làm tròn chỉ đúng chữ số cần nhìn; thung lũng — chạm góc đặt ê-ke,
sai có "Chưa phải chỗ này"; xưởng — gợi ý lát gạch "Mỗi hàng có 3 ô… tính 3 × 2";
ruộng — Kiểm tra khi chọn thiếu nói "Bạn chọn đủ 2 phép tính nhé", gợi ý đếm hàng;
rừng — "Chia mỗi bạn một quả" bấm được để chia thật, sai nói "Gần đúng rồi".

## Phố, tháp, vòng thử thách — xong bảy chặng

| Chặng · dạng câu (nguyên văn đề) | Lúc nào | Em thấy gì | Vì sao dễ rối | Mức | `tệp:dòng` | Cách sửa đề nghị |
|---|---|---|---|---|---|---|
| Thử thách (rừng/phố) · "Có 13 quả bóng. Chia thành các nhóm, mỗi nhóm 5 quả" | Nhìn tiêu đề | Tiêu đề "Câu đố chia quả của bác Gấu", đề nói quả bóng, không có bác Gấu | Tranh/chữ không khớp, em tìm quả và bác Gấu không thấy | rối | `src/levels/shared/reasoning-round-strings.ts:9` | Tiêu đề theo vật trong đề |
| Phố · "Gói hàng 6 × 7 giao đến nhà số mấy?" | Nhìn đáp án | 42 / 49 / 1 / 48 — đáp án 1 không phải lỗi nào của 6 × 7 | Đáp án nhiễu vô lý làm câu hỏi dễ hơn thật, không bắt lỗi | nhỏ | `src/levels/city/` (đáp án nhiễu) | Nhiễu từ lỗi thật: 6+7, 6×6, 7×7 |
| Tháp · "Đố vui: 18 : 9 = 3 đúng hay sai?" rồi "Vậy kết quả đúng là bao nhiêu?" | Sai ở bước sửa | Nhận xét chỉ "Chưa đúng, mình thử lại nhé!", gợi ý đếm thêm 9 | Bước hai không nhắc lại mình vừa phán đoán sai chỗ nào | nhỏ | `src/levels/tower/` (đố vui) | Nhắc lại: "18 : 9 không phải 3 vì…" |

Ổn đã thử: phố — gợi ý 3 chỉ đúng gói vừa chọn sai ("6 + 4 = 10, không phải 24"),
"Bật đèn một tầng" đếm được; tháp — sai vẫn "Viên đá vẫn bay lên tầng", nút Lên tầng tiếp rõ;
thử thách — nhận xét nhắc số dư bé hơn số chia, làm mẫu từng bước rồi mới hỏi tiếp.
Ruộng chặng 6 pha trồng chưa đi qua bằng chạm tự động; vòng thử thách của ruộng/tháp
cùng họ câu với rừng/phố đã đi.
