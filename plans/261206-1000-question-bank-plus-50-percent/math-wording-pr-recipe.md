# Cách làm chung cho các PR toán thêm tình huống (M1–M8)

Tám phase M1–M8 đều theo đúng các bước này; mỗi phase chỉ ghi danh sách dạng, tệp và điểm riêng.

## "Tình huống thứ hai" nghĩa là gì (Q31)
- Cùng dạng bài, cùng phép tính, cùng khoảng số như hiện nay. Khác **câu chuyện, bối cảnh, cách hỏi**.
- Dạng kể chuyện được (bài toán có lời, tiền, đo lường, thời gian, bảng số liệu): tình huống mới phải là bối cảnh khác (ở chợ → ở lớp học, mua hàng → chia quà…), không chỉ đổi câu hỏi cuối.
- Dạng tính trần (đặt tính, so sánh số, làm tròn): tình huống mới là một cách hỏi khác hẳn (ví dụ "bạn Nam tính … đúng hay sai?", "số nào điền vào ô trống?", đặt vào một câu chuyện một dòng) — vẫn kiểm đúng kỹ năng đó.
- Không lấy câu, số, hình của SGK. Không dạng nào đổi id.

## Luật nội dung (chặn PR nếu sai)
1. **Hợp lý ngoài đời**: liệt kê mọi bộ (đồ vật, giá trị, đơn vị) có thể sinh ra, so với khoảng thật. Ví dụ đã từng sai: "quả cam nặng 3 g". Số đồ vật của một bạn nhỏ, giá tiền, cân nặng, thời lượng hoạt động đều phải tin được.
2. **Tiếng Việt tự nhiên**: đọc to lên nghe như cô giáo ra đề. Đúng lượng từ (cái, chiếc, quả, quyển…), không văn dịch.
3. Giữ luật số của `docs/code-standards.md:26` (đa số dạng ≤ 100; các ngoại lệ đã ghi ở đó). Tình huống mới không được nới khoảng số.
4. Chuỗi mới có cả `vi` và `en` (TypeScript bắt buộc).
5. **Không sửa** `GENERIC_NOUNS`, `NAMES` (`src/reasoning/reasoning-distractors.ts:103-137`): sửa là mọi dạng dùng chúng đổi digest. Danh từ mới đặt ngay trong dòng bối cảnh mới.

## Cách thêm (ít đụng nhất)
- Phần tính số giữ nguyên. Thêm khoá chuỗi mới và một dòng bối cảnh (`WpContext`) hoặc một dòng dạng hỏi (`FormOption` cho `pickForm`, `src/practice/item-form-picker.ts`).
- Dạng nào đang viết cứng một khoá: chuyển sang `pickForm` với 2 dòng. Việc này thêm một lần rút số ngẫu nhiên nên **digest của dạng đó đổi** — ghim lại trong cùng commit (T24/T25). Digest tính riêng từng dạng, dạng khác không bị ảnh hưởng.
- Chuỗi mới đặt ở tệp `<nhóm>-strings-extra.ts` rồi trải vào `vi` và `en`, như `POINT_PATH_VI` trong `geometry-strings.ts:6-7,26-27`. Tệp sinh câu sắp chạm 200 dòng: tách trước, trong commit riêng không đổi hành vi (digest giữ nguyên là bằng chứng).

## Các bước của mỗi PR
1. `grep` id từng dạng để xác nhận tệp sinh câu và test riêng của nó; ghi vào PR.
2. Commit tách tệp nếu cần; chạy seed pin → xanh nguyên.
3. **Test đỏ**: xoá các dạng của PR khỏi danh sách `VARIETY_TODO` trong `tools/practice/variety-floor.test.ts` (M0) → đỏ ở assertion "chưa đủ 2 tình huống". Thêm test riêng cho từng tình huống mới: đáp án đúng, các lựa chọn sai khác đáp án, số nằm trong khoảng cho phép, có gợi ý.
4. Thêm test khoảng hợp lý cho bối cảnh mới: bảng (danh từ → khoảng giá trị thật) và 500 lần rút không ra ngoài khoảng.
5. Viết tình huống mới; `npm run typecheck`.
6. Ghim lại digest **chỉ** của các dạng trong PR. Dạng nào khác đổi digest → có lỗi, dừng lại tìm.
7. Sửa test riêng của dạng nếu nó ghim "luôn một khoá" (T28), liệt kê trong PR.
8. `npm test` (cả `tools/practice/`), `npm run lint`, `npm run test:parity` (chỉ để xác nhận không đổi; nếu khác thì chụp lại trên `main` sau khi merge).
9. **Bảng mẫu trong PR body**: mỗi dạng 10 câu sinh ra bằng tiếng Việt (5 câu tình huống cũ, 5 câu tình huống mới, đủ 3 bậc), kèm đáp án. Sinh bằng một lệnh ghi trong PR để người soát chạy lại được.
10. Subagent độc lập soát theo luật 1–5, đọc từng câu trong bảng mẫu. Anh xem bảng mẫu trước khi merge.

## Scope Contract chung
- **Changed**: tệp sinh câu và tệp chuỗi của các dạng trong PR; `VARIETY_TODO`; digest của đúng các dạng đó.
- **Impacted**: bài SGK, Luyện tập hôm nay và các màn 3D có dùng các dạng đó; `seen` cũ vẫn hợp lệ (câu cũ giữ dấu vân tay cũ, tự trôi dần).
- **Will verify**: unit cho từng tình huống mới; bài kiểm M0; seed pin của cả hai nhóm; `tools/practice/*.test.ts`; `npm test` một lần ở cổng cuối; độ phủ 90% dòng / 80% nhánh trên mã mới.
- **Deliberately skipped**: e2e trình duyệt (không đổi giao diện, chỉ đổi chữ); đo lại toàn bộ bằng `REPEAT_REPORT=1` (để M9); dạng ngoài danh sách của PR.

## Rủi ro chung
- Tình huống mới làm bé hiểu sai đề → mỗi tình huống có ít nhất một ca test đọc lại nguyên câu tiếng Việt đã ghép.
- Gợi ý (hint) viết cho tình huống cũ không khớp tình huống mới → kiểm cả các bậc gợi ý trong bảng mẫu; bậc 2 trở lên không lộ đáp án.
- Bảng "sai ở đâu" (`src/practice/wrong-answer-*.ts`) có nhánh theo khoá chuỗi → grep khoá cũ trước khi thêm khoá mới.

## An toàn
- Không có dữ liệu cá nhân. Tên trong câu lấy từ `NAMES` có sẵn. Không đụng mã lưu, không đụng Supabase.
