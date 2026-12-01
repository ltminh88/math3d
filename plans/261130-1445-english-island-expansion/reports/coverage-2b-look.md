# Đối chiếu từ vựng + mẫu câu + bài đọc Look — Phase 2B (stages 9–52)

Phạm vi: Starter + 12 unit (U1–U12) của sách Look 1, đối chiếu với game
sau PR 2B + fix R226 (nhánh `muse/look-per-unit-content`, head `933eafb`,
bank 264 từ).
Nguồn số liệu syllabus: researcher-02
`research/researcher-02-content-and-tracing-report.md` §A2 (§A4 cho khối
lượng) cho số đếm ban đầu; **đối chiếu theo TÊN do reviewer làm ngày
01/12 (R226)** — syllabus là file local-only, không có trong repo.
Đối chiếu bằng tên từ trong bank (`look-word-bank-*.ts`).

Quy tắc bản quyền: bảng chỉ ghi SỐ ĐẾM và TỪ ĐƠN. Không chép câu trong sách,
không chép chant/đoạn đọc/bài tập trong sách. Mẫu câu ghi ở đây là mẫu CỦA
GAME (template tự viết trong `look-patterns.ts` /
`look-patterns-questions.ts`), không phải câu trong sách. Bài đọc là cảnh
tự viết, không phải đoạn đọc trong sách.

## Tổng — đối chiếu theo tên (R226)

Reviewer đối chiếu tên từng từ với syllabus (R226): bank tại head bc25a5a
khớp **84/108 từ chính U1–U12 theo đúng unit** — KHÔNG phải 117/117 như
bản đếm theo số lượng trước đây (phần lớn 53 từ thêm ở 2B là từ cùng chủ
đề nhưng không có trong sách). 24 từ chính còn thiếu được nêu tên trong
R226 và đã thêm vào đúng unit trong đợt fix này → **108/108 từ chính
theo đúng unit**. Quy ước: "play games" = "play a game" tính khớp.

|  | Từ chính U1–U12 theo tên | Trong game |
|---|---|---|
| Trước R226 (bank 228 từ) | 108 | **84/108 theo đúng unit** |
| Sau R226 (bank 264 từ) | 108 | **108/108 theo đúng unit** |

Từ đọc thêm (không tính vào 108): 13 từ nêu tên trong R226, thêm đủ cả
13 (12 từ mới + museum đã có sẵn trong bank U7, thêm cả vào U3) — xem
bảng theo unit dưới đây.

**Tổng mọi mục (reviewer đối chiếu tên 01/12): 152/174 theo đúng unit
(159/174 có trong bank bất kỳ unit nào).** 22 từ đọc thêm chưa có trong
đúng unit, chủ yếu là tính từ/từ trừu tượng (favorite, fun, trip, middle,
real, tiny, terrible, breathe…) — không bắt buộc, để sau.

Lưu ý: từ ngoài sách hiện có trong bank KHÔNG bắt buộc xoá (reviewer
R226: bé học thêm không hại); chỉ ưu tiên thay khi bank một unit quá
đông làm nhiễu. Các từ nghĩa trùng hình đã nêu ở R224 (face/thumb)
đã đổi sang SVG tự vẽ ở fix R224 — không còn từ trùng hình nào trong
bank (test bắt mỗi từ một hình riêng trong pool của skill).

## Starter + 12 unit — theo tên (R226)

"Từ chính thêm ở R226" = từ chính còn thiếu theo kiểm tên của reviewer,
đã thêm vào đúng unit. "Từ đọc thêm (R226)" = từ đọc thêm nêu tên trong
R226, thêm đủ cả 13. Cột "Từ mới thêm ở 2B" giữ nguyên lịch sử (53 từ
ứng viên của 2B — phần lớn không có trong sách theo kiểm tên R226, nhưng
reviewer không bắt xoá).

| Unit | Chủ đề | Từ chính thêm ở R226 | Từ đọc thêm (R226) | Từ mới thêm ở 2B | Mẫu câu (của game) | Còn thiếu + lý do |
|---|---|---|---|---|---|---|
| Starter | numbers 1–10, colours, big/small, greet | brown | — | fine, good, great, happy, sad, tired | bank 1: greetings (không câu); bank 2 (mới): "I am ___" × 6, prompt "How are you?" | Brown là từ chính Starter duy nhất còn thiếu theo kiểm tên R226; bank Starter 33 → 34 từ. Mẫu name/age ("My name's ___", "I'm ___ (age)") chưa có — Starter chỉ thêm how-are-you; để phase sau quyết. |
| U1 | School | — | poster, classroom | pencil case, sharpener, paper, board | bank 1 "It's a ___"; bank 2 "Is it a ___?" | Từ chính U1 đã đủ trước R226. |
| U2 | Toys | bat, game | marble | plane, bike, drum, guitar, computer | bank 1 "This is my ___"; bank 2 "Is this your ___?" | — |
| U3 | People | classmate (friend đã ở U4, thêm cả vào U3) | museum, dinosaur | boy, girl, man, woman, child, nurse, worker | bank 1 "He's/She's a ___"; bank 2 "Is he/she a ___?" | Museum đã có sẵn trong bank U7 (cùng từ, cùng hình 🏛️) — thêm cả vào U3 theo R226; bank chỉ đếm 1 lần (dedup theo tên). |
| U4 | Family | me | — | parents, twins | bank 1 "I have a ___"; bank 2 "Is this his/her ___?" | son/daughter KHÔNG thêm: hình 👦/👧 trùng brother/sister trong cùng pool (test bắt mỗi từ một hình riêng) — reviewer quyết có đổi hình hay không. |
| U5 | Body | — | skeleton, body | face, tongue, thumb | bank 1 "This is my ___ / These are my ___s"; bank 2 "Does he/she have ___?" | Từ chính U5 đã đủ trước R226. knee KHÔNG thêm: hình 🦵 trùng leg — reviewer quyết. |
| U6 | Homes | bed, cabinet, shower | — | house, window, garden, bath | bank 1 "It's in/on/under the ___"; bank 2 "Where's the ___?" | — |
| U7 | Town | playground, street, town center | — | zoo, museum, market, police station, fire station, swimming pool | bank 1 "There's a ___ / There are ___s"; bank 2 "Is there a ___?" | — |
| U8 | Farm | bird, donkey, walk, talk | — ("pen" chuồng thú bỏ qua: dễ lẫn với bút) | cat, mouse, rabbit | bank 1 "A ___ can/can't ___"; bank 2 "Can a ___ ___?" | Donkey từng là ứng viên dự phòng ở 2B — nay là từ chính (R226). |
| U9 | Clothes | jeans, skirt | scarecrow | t-shirt, watch, umbrella | bank 1 "My ___ is/are ___"; bank 2 "Are these your ___?" | — |
| U10 | Eat/Drink | potato, tomato | lunch, tray | lemon, grapes, salad, soup | bank 1 "I (don't) like ___"; bank 2 "Do you like ___?" | orange (quả) KHÔNG thêm riêng: cùng từ với màu orange ở Starter — bank không thêm trùng tên; U10 thêm lemon thay thế. |
| U11 | Beach | beach ball, ocean | mask, snorkel, flippers | sun hat, swimsuit, bucket, sandcastle, island, coconut | bank 1 "There isn't/aren't ___"; bank 2 "Are there any ___?" | "sea" giữ nguyên; "ocean" là từ chính phải có (R226). |
| U12 | Free time | make a cake, paint a picture, write a story | — | (không thêm) | bank 1 "Let's ___! / We're at/in the ___"; bank 2 "Can you ___?" | 8 cụm cũ đã đủ theo đánh giá (token check không đếm được cụm); reviewer xác nhận 8 cụm khớp syllabus. |

## Mẫu câu (patterns)

Sách có 2–4 mẫu/unit, game trước 2B có 1 bank (6 câu/unit) → sau 2B có
2 bank (12 câu/unit: 6 câu trần thuật + 6 câu hỏi) + Starter bank 6 câu.
Tổng câu mới: 78 (spec đếm 72 cho U1–U12; Starter thêm 6 câu "I am ___").
Đáp án ngắn trong bank 2 khớp với bank 1 ở mọi chỗ cả hai cùng nói: U3
giữ đúng map he/she (he → teacher/farmer/driver, she → doctor/cook/
singer), U10 giữ like/don't-like (yes với apples/milk/bread/juice, no với
fish/eggs), U8 giữ can/can't (no với pig/fly và chicken/swim), U11 giữ
no sharks. Mẫu câu của game theo từng unit (template tự viết):

| Unit | Bank 1 (có sẵn) | Bank 2 (mới, dạng câu hỏi) |
|---|---|---|
| Starter | — (chỉ greetings) | "I am ___" (prompt "How are you?") |
| U1 | "It's a ___" | "Is it a ___?" |
| U2 | "This is my ___" | "Is this your ___?" |
| U3 | "He's/She's a ___" | "Is he/she a ___?" |
| U4 | "I have a ___" | "Is this his/her ___?" |
| U5 | "This is my ___ / These are my ___s" | "Does he/she have ___?" |
| U6 | "It's in/on/under the ___" | "Where's the ___?" |
| U7 | "There's a ___ / There are ___s" | "Is there a ___?" |
| U8 | "A ___ can/can't ___" | "Can a ___ ___?" |
| U9 | "My ___ is/are ___" | "Are these your ___?" |
| U10 | "I (don't) like ___" | "Do you like ___?" |
| U11 | "There isn't/aren't ___" | "Are there any ___?" |
| U12 | "Let's ___! / We're at/in the ___" | "Can you ___?" |

Loại bài tập theo mẫu (§A3): câu trần thuật + câu hỏi → order-words /
fill-pattern; từ mới → listen-pick-picture / match-pairs; phonics →
letter-pick; bài đọc → read-and-answer (3B wiring).

## Bài đọc (reading)

12 bài (1/unit), mỗi bài 2–3 dòng (≤ 6 từ/dòng, thì hiện tại) + 2 câu hỏi
(2–3 lựa chọn, đúng 1 đáp án). Cảnh tự viết về chủ đề unit; từ chỉ trong
unit + bank trước đó + từ phonics + từ chức năng (test kiểm tra theo
từng unit). Không dòng nào trùng câu trong bất kỳ bank nào — test kiểm
tra với CEC patterns/letters/reviews + Look bank 1, bank 2, Starter, và
không dòng nào lặp lại giữa các bài.

## Phonics

Không thêm từ mới: 56 từ phonics (26 initial A–Z + 30 CVC) đã phủ đủ
strand của sách. 2B chỉ mở rộng map theo chặng cho các chặng ôn:
initial 17 (a–h), 24 (i–p), 31 (q–z); short vowels 38 (a/e), 45 (i/o),
52 (đủ 5 nguyên âm).

## Chặng (stages 9–52)

Starter block (9–10) + 6 block, mỗi block 7 chặng: Ua Từ mới, Ua Câu hỏi,
Ua Luyện từ (6 vòng), Ub Từ mới, Ub Câu hỏi, Ub Luyện từ, Ôn tập
(10 vòng). Chặng luyện từ mang skill `en-look-uN-words` (3B wiring
`en-look-read-answer` sau); chặng ôn mang words + cả hai bank pattern +
phonics của block. Tổng skill Look 33 → 46 (thêm `en-look-starter-pattern`
+ 12 `en-look-uN-pattern-questions`).

Lưu ý đánh số: spec bước 5 ghi playthrough "chặng 9, 11 (reading), 15
(review)" — cách đếm đó giả định block bắt đầu ở chặng 9; với Starter
block 2 chặng đi trước, các chặng tương ứng là 9 (Starter Từ mới), 13
(U1 Luyện từ), 17 (Ôn tập 1). Spec e2e chơi 9/13/17.

## Cần reviewer quyết

- **Tên 53 từ mới:** ĐÃ XONG theo R226 (reviewer đối chiếu tên với
  syllabus ngày 01/12): bank khớp 84/108 từ chính theo đúng unit; 24 từ
  chính còn thiếu đã thêm vào đúng unit trong đợt fix này (brown; bat,
  game; classmate; me; bed, cabinet, shower; playground, street, town
  center; bird, donkey, walk, talk; jeans, skirt; potato, tomato; beach
  ball, ocean; make a cake, paint a picture, write a story) → 108/108.
  13 từ đọc thêm nêu tên trong R226 cũng đã thêm đủ. Ứng viên dự phòng
  còn lại chưa thêm: "toilet" (U6), "tea/coffee/carrot" (U10), "cafe"
  (U7); "donkey" đã thành từ chính (U8).
- **son/daughter (U4), knee (U5):** không thêm vì trùng hình trong pool.
  Quyết: đổi hình khác hay bỏ hẳn.
- **orange quả (U10):** cùng từ với màu orange ở Starter — đã thay bằng
  lemon. Quyết: giữ lemon hay đổi cách khác.
- **Mẫu name/age ở Starter:** chưa có (chỉ thêm how-are-you).
- **U12:** 8 cụm được coi là đủ theo đánh giá — xác nhận 8 cụm khớp
  syllabus.
- **Từ Z thứ 5 (của 1B, R218):** vẫn chờ reviewer đặt tên — không thuộc 2B.
- **Audio (Phase 4):** từ mới chưa có clip, giọng đọc dự phòng TTS; bộ
  thu clip (`tools/english-audio/collect-items.ts`) hiện chỉ liệt kê 72
  câu bank 1 — bank 2 (72 câu) + Starter (6 câu) cần clip ở Phase 4.
