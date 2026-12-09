---
title: "Gói sách tiếng Anh thật (mở bằng mật khẩu): CEC, LOOK, LOOK-WB"
description: "Dựng gói thật từ ba cuốn sách, giữ toàn bộ chữ và hình của sách ngoài repo, qua cổng trùng câu + quét rò rỉ, thử trên bản preview rồi mới lên prod khi anh nói deploy đi."
status: completed
priority: P2
effort: ≈10,5 ngày công
branch: main
tags: [english, book-pack, passphrase, deploy]
created: 2026-12-07
---

# Gói sách tiếng Anh thật (mở bằng mật khẩu)
Anh đã duyệt (Telegram Q35 = A, 2026-12-07). Prod chưa từng có gói thật: mọi lần deploy đều ra `api/english-pack.mjs` "packs: none — 503 only", nên nhập đúng mật khẩu vẫn báo "gói không tải được".

## Luật cứng (mọi phase)
- Repo công khai: không có chữ, câu, hình nào của sách trong tệp được theo dõi (plan, báo cáo, code, test, commit, PR, issue). Plan và báo cáo chỉ ghi số lượng và cấu trúc.
- Mọi thứ trích từ sách nằm dưới `.english-pack/` (đã bị git bỏ qua; kiểm bằng `git check-ignore` trước khi ghi chỗ khác). Không bao giờ `git add` thư mục này.
- Không cắt hay đưa vào gói trang nào có tên, số điện thoại hay dữ liệu riêng của bé (bìa sách bài tập có những thứ này) — bỏ cả trang bìa; trang có chữ viết tay của bé cũng bỏ cả trang.
- Không đọc `.env*`, không in hay hỏi mật khẩu thật; chỉ dùng giá trị thử trong env của một tiến trình cục bộ.
- Câu sinh ra phải hợp lý ngoài đời; câu nhiễu khác câu sách đúng một từ (giống luật sinh câu nghe hiện có).
- Deploy prod chỉ khi anh nói "deploy đi".

## Phases
| Phase | Name | Status |
|-------|------|--------|
| 01 | [PR code: tải hình của gói + dạng còn thiếu + cổng look-wb](phase-01-code-pr-pack-images-and-kinds.md) — 1 ngày, cần: — | done (#206, #195, #209, #213) |
| 02 | [Bộ công cụ trích cục bộ (không vào git)](phase-02-local-extractor-tooling.md) — 0,5 ngày, cần: — | done (công cụ cục bộ trong `.english-pack/`, ngoài git) |
| 03 | [Gói CEC (49 chặng)](phase-03-cec-pack.md) — 2 ngày, cần: 02 | done (soát APPROVE; còn ghi chú: cắt lại hình chữ V nét mảnh khi tiện) |
| 04 | [Gói LOOK (52 chặng)](phase-04-look-pack.md) — 3 ngày, cần: 02 | done (soát APPROVE; chặng 25 giữ số nhiều theo Telegram Q42) |
| 05 | [Gói LOOK-WB (21 chặng)](phase-05-look-wb-pack.md) — 2 ngày, cần: 01, 02 | done (soát APPROVE) |
| 06 | [Soát nội dung độc lập](phase-06-independent-content-review.md) — 1 ngày, cần: 03, 04, 05 | done (0 lỗi chặn; báo cáo cục bộ `reports/content-review-*.md`) |
| 07 | [Deploy preview có gói + anh thử](phase-07-preview-deploy-owner-check.md) — 0,5 ngày, cần: 01, 06 | done (anh duyệt lên prod, Telegram Q43 2026-12-08; bé chơi thử, chưa ghi nhận xét) |
| 08 | [Deploy prod (chỉ khi "deploy đi")](phase-08-prod-deploy.md) — 0,25 ngày, cần: 07 | done (gói cec, look, look-wb lên prod; còn: sao lưu `.english-pack/` ra ngoài máy) |

03 và 04 chạy song song được; 05 cần PR 01 cho dạng `sentence-builder`. Gói CEC/LOOK dựng được trước khi PR 01 vào, nhưng hình của sách chỉ hiện trong game sau PR 01.

## Phát hiện chính (từ đọc code + chạy thử, xem `reports/pilot-01-cec-look-one-stage.md`)
1. **Game chưa bao giờ tải phần `images` của gói.** Client chỉ gọi `part: 'items'`; `resolvePackImages` không thấy hình nên mọi `img:<khóa>` rơi về hình của ngân hàng từ (emoji) hoặc 🖼️. Muốn hình của sách hiện ra phải sửa client (phase 01).
2. Phần `items` trả **mọi câu của cả cuốn** (mọi chặng gộp lại); một câu của gói lấp một vòng bất kỳ khi khớp kỹ năng + dạng (+ có hình hay không), ở bất kỳ chặng nào dùng kỹ năng đó. "Chặng" trong gói chỉ để nhóm hình.
3. `isEnglishItem` chưa nhận dạng `sentence-builder` → gói LOOK-WB không thể chứa vòng xếp câu (8 chặng mỗi chặng 1 vòng).
4. `npm run pack:check-overlap` chỉ chạy cec và look, bỏ sót look-wb.
5. Cổng trùng câu coi một từ vựng hai chữ (danh từ ghép) là "câu" → báo trùng giả với ngân hàng từ của mình. Thí điểm né bằng cách bỏ từ hai chữ.
6. `pickPackItem` luôn ưu tiên câu của gói khi khớp ô (kể cả câu đã gặp) → gói lấn hẳn câu tự sinh ở những ô đó.
7. Câu của gói không có clip đọc sẵn (clip là tệp tĩnh công khai → sẽ rò rỉ); loa dùng giọng đọc của trình duyệt.

## Ngân sách kích thước
- Hình: 200×200 JPEG chất lượng ~72, 2–6 KB/hình (thí điểm: CEC 3,9 KB, LOOK 2,7 KB trung bình).
- Phần `items` cả cuốn: mục tiêu < 1 MB (trần 4,5 MB). Phần `images` một chặng: mục tiêu < 300 KB (trần 4,5 MB). Tệp hàm: mục tiêu < 10 MB (trần 45 MB). Ước tính đủ ba cuốn: ~4–6 MB.

## Câu hỏi mở cho anh
- **Q1 — Tải hình thế nào?** (a) Lúc mở khóa và lúc tải lại, client gọi `images` cho mọi chặng của cuốn rồi gộp, lưu cùng gói trong máy (Khuyên dùng: câu của chặng nào cũng có hình đúng, ~1–2 MB/cuốn); (b) chỉ tải hình của chặng đang chơi (nhẹ hơn, câu chặng khác hiện emoji); (c) nhét hình thẳng vào câu (đơn giản nhất nhưng phần `items` có thể vượt 4,5 MB).
- **Q2 — Từ vựng hai chữ:** (a) sửa cổng trùng câu để bỏ qua nhãn từ của thẻ hình (Khuyên dùng); (b) giữ cổng, gói không có từ hai chữ.
- **Q3 — Gói lấn câu tự sinh:** (a) giữ như nay — sách đi trước, mỗi ô ≥ 2–3 câu để xoay vòng (Khuyên dùng cho đợt này, đo lại bằng đồng hồ lặp E1 sau); (b) thêm PR giới hạn gói chỉ lấp ~một nửa số vòng.
- **Q4 — LOOK-WB:** ảnh sách bài tập là ảnh chụp trang đôi, hình nét đen trắng để tô. Lấy hình cho vòng LOOK-WB từ (a) ảnh chụp sách bài tập đã cắt + làm phẳng; (b) ảnh màu cùng từ trong sách LOOK (Khuyên dùng khi có cùng từ); (c) ngân hàng từ của mình.

## Trả lời của anh (2026-12-07)
- Q1 = (a): tải hình mọi chặng một lần khi mở gói, lưu cùng gói trên máy.
- Q2 = (a): cổng trùng câu bỏ qua nhãn từ ≤ 2 chữ dưới thẻ hình; câu thật vẫn kiểm chặt như cũ.
- Q3 = (a): chấp nhận câu sách đi trước, mỗi ô 2–3 câu, đo lại độ lặp sau.
- Q4 = (b) ảnh màu cùng từ trong sách LOOK, **cắt và chỉnh cho đẹp, giữ đúng tỉ lệ, không méo** (thêm nền/viền cho vuông, không kéo giãn).
