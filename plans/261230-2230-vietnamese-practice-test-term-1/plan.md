---
title: "Thi thử Tiếng Việt cuối học kì 1, lớp 1 (Vietnamese term 1 practice test)"
description: "Một đề 10 câu chặng 1–12 và một câu đọc hiểu chặng 17 dưới các khối Tiếng Việt: 1 điểm cho câu đúng ngay lần đầu, không gợi ý, không xu/XP. Dùng lại hộp luyện tập và chế độ thi của Toán; không dạng câu mới, không tranh mới. Game không kiểm được đọc thành tiếng và viết chính tả tay, nói thẳng trong kế hoạch."
status: done
priority: P1
effort: "1 PR"
branch: muse-min/plan-vietnamese-practice-test
tags: [vietnamese, grade1, practice-test]
created: 2026-12-30
updated: "2027-01-02T03:14:47+07:00"
---

# Thi thử Tiếng Việt cuối học kì 1, lớp 1

Chưa viết mã. Chủ dự án đọc và duyệt kế hoạch này xong mới làm. Bảng ô, xác suất, kho câu và hai đề mẫu ở [slots-and-sample-tests.md](slots-and-sample-tests.md).

## Bé sẽ thấy gì

- Trang lớp 1, mục **Tiếng Việt**, dưới ba khối chặng (Âm và dấu, Vần, Vần khó) có nút **"Thi thử cuối học kì 1"** kèm dòng nhỏ "10 câu · đúng ngay lần đầu được 1 điểm · không gợi ý", như nút bên Toán. Nút chỉ hiện khi chặng 12 và chặng 17 đã sẵn sàng (`vietStageReady(12)` và `vietStageReady(17)`), để đề không bao giờ thiếu vần khó, câu và truyện đọc hiểu.
- Mỗi đề **10 câu, mỗi câu 1 điểm**, chỉ câu đúng ngay lần đầu mới có điểm. Sai thì làm lại ngay trong câu đó, đúng sau thì qua câu nhưng 0 điểm. Sai ba lần ở một bước thì hiện đáp án bước đó rồi qua câu. **Không nút gợi ý**, lời nhắc khi sai chỉ là câu chung.
- Xong 10 câu: điểm trên 10, mười phần với dấu đúng/ôn lại từng phần, và **tối đa 3 nút "Ôn lại"** mở chặng của đúng kỹ năng bé vừa làm sai. Chặng đích còn khoá thì lùi về chặng mở gần nhất phía trước **trong cùng khối**, nhãn nút ghi số chặng thật sẽ mở.
- Làm bao nhiêu lần cũng được, mỗi lần một đề mới. **Không xu, không XP**, không sao, không chuỗi ngày. Câu đã làm vẫn ghi thống kê kỹ năng và hạ hộp Leitner như câu luyện thường.
- Nút loa đọc lời lệnh như câu Tiếng Việt thường, không đọc từ bé phải đọc. Câu nghe chỉ có khi game ở tiếng Việt và máy có giọng Việt; không giọng thì các ô nhận câu nghe đổi thành đọc từ, đề vẫn đủ 10 câu. Có giọng thì khoảng 44% số đề không có câu nghe, 51% có một câu, còn lại có hai câu (số của reviewer).

## Luật đề (giữ nguyên như thi thử Toán)

| Điểm | Đã chốt trong kế hoạch |
|---|---|
| Phạm vi | Chặng 1–12 (tập 1, học kì 1) và câu đọc hiểu chặng 17: âm và dấu, vần, vần khó, câu ngắn, truyện hai câu |
| Cấu trúc | 10 ô cố định; mỗi ô ghi vùng, bậc, chặng được rút và dạng câu được nhận |
| Độ khó | 5 câu bậc 1, 3 câu bậc 2, 2 câu bậc 3 — bậc của ô, không theo hộp Leitner |
| Không lặp | Một đề không lặp kỹ năng (mỗi chặng một kỹ năng); không lặp câu của đề ngay trước; một từ chỉ hỏi một lần trong một đề |
| Dùng lại | Hộp luyện tập, chế độ thi và màn kết quả của Toán; không dạng câu mới, không tranh mới |
| Ôn lại mở đâu | Chặng của kỹ năng thật đã rút và làm sai; khoá thì lùi trong cùng khối |
| Câu nhiều bước | Trọn câu đúng ngay lần đầu mới 1 điểm (nối câu, xếp câu, tách tiếng) |

## Game không kiểm được gì (nói thẳng)

Đề thật cuối học kì 1 có hai phần lớn game không làm được: **đọc thành tiếng** trước giáo viên (6–7 điểm phần Đọc) và **viết chính tả bằng tay** (6–7 điểm phần Viết), kèm viết một câu tự do. Đọc hiểu game làm được một phần: câu 5 đọc truyện hai câu rồi trả lời, chưa có đoạn văn dài như đề thật. Game chỉ kiểm được phần còn lại: nhận ra âm, vần, từ, câu đúng; điền âm/vần còn thiếu; nối, xếp câu; nghe rồi chọn. Vì vậy điểm trong game **không phải** điểm thi thật và không hứa bé sẽ được điểm cao ở trường. Bảng so với đề thật ở file bảng ô.

## Phases

| Phase | Name | Status |
|---|---|---|
| 01 | [Bảng ô chặng 1–12 và 17, nút dưới các khối Tiếng Việt, ôn lại mở chặng](phase-01-vietnamese-slots-entry-result.md) | done |

Một PR là đủ: chế độ thi, hộp luyện và màn kết quả đã có từ thi thử Toán, việc mới chỉ là bảng ô Tiếng Việt, một file khởi động, mười tên phần và nút trên trang nhà.

## Thế nào là đạt

- Mọi đề đủ 10 câu, đúng 5/3/2 bậc, không lặp kỹ năng, không lặp câu của đề trước (mô phỏng 200 đề liên tiếp: 0 câu trùng đề ngay trước), không từ nào bị hỏi hai lần trong một đề, cả khi có giọng và không giọng.
- Từng ô: câu rút ra luôn thuộc dạng ô nhận; xác suất rút lại 20 lần vẫn không hợp dưới 1/10 000 ở mọi ô (số tính ở file bảng ô).
- Điểm bằng số câu đúng ngay lần đầu; không nút gợi ý; ví xu/XP không đổi; thống kê có ghi.
- Màn câu hỏi và màn kết quả không cuộn ở các cỡ máy của thi thử Toán, hai thứ tiếng; nút ≥ 56 px trên iPad, ≥ 44 px trên điện thoại. Câu dài nhất của chặng 9–12 đã đo trong hộp luyện tập; không chữ nào đè lên chữ hay lên nút, ở cả lúc mới hỏi, lúc sai và lúc xong từng bước; màn kết quả dùng lại nguyên màn của Toán.
- Nút ôn lại mở đúng chặng của kỹ năng sai, chặng khoá lùi trong cùng khối, nhãn khớp số thật.

## Câu hỏi cho chủ dự án

1. Đề có một câu đọc hiểu không? a) (em khuyên) Có: câu 5 đọc truyện hai câu rồi trả lời, vì đề thật có 3–4 điểm đọc hiểu; nút thi thử hiện khi chặng 17 mở. b) Không: đề chỉ lấy chặng 1–12 như bảng cũ, nút hiện ngay khi chặng 12 mở.

## Đã chọn sẵn

- Ô 8 "Xếp câu" giữ nguyên dù chỉ có 32 câu khác nhau: xếp câu là dạng gần nhất với nối/xếp câu trong đề thật, gặp lại sau khoảng 32 đề là đủ xa.
- Câu nghe như bảng ô: ô 1 nhận `listen-picture`, ô 2 nhận `listen-word`, chỉ khi có giọng Việt; không giọng thì hai ô là đọc từ, mọi máy đều làm được đề đủ 10 câu.
- Tên nút giữ nguyên "Thi thử cuối học kì 1" như Toán, đứng dưới khối Tiếng Việt nên bé biết là môn nào: hai môn một tên, một luật.

## Test cũ và luật chung

Dự tính **không sửa dòng test cũ nào**. Tên mười phần thêm vào `term-test-strings.ts`: `term-test-strings.test.ts` chỉ kiểm 20 tên Toán ghi cứng trong test, thêm tên mới không đụng dòng nào. `english-home.ts` đang 195/200 dòng: phần nút thi thử tách sang file mới, trang nhà chỉ còn một dòng gọi. Vướng dòng test cũ nào thì dừng lại hỏi anh. Repo công khai: không từ, câu, đoạn nào của đề thi hay sách; chỉ dạng bài, số điểm và link nguồn. Chỉ lên trang thật khi anh cho phép trong khung chat.
