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
