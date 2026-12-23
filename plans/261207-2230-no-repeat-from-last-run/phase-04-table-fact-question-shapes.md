# Phase 04 — Cách hỏi mới cho phép bảng nhân chia

## Context links
- `research/researcher-02-small-banks-and-table-shapes.md` §1, §3 (lưu ý: §1 nói "hộp cao chỉ ra `numeric`" là theo `src/learning/question-generator.ts` — đường này **không còn ai gọi** trong `src/`; bài, hôm nay và Milo đều dùng `src/quiz/table-question-forms.ts`)
- `src/quiz/table-question-forms.ts` (`eligibleTableForms`, `pickTableForm`, `expectedTableAnswer`), `src/quiz/learning-quiz-adapter.ts` (nhân), `src/quiz/daily-question.ts` (chia), `src/ui/quiz-dialog-templates.ts` (vẽ câu)
- `src/arithmetic/arithmetic-skill-entries.ts:69` (`table-facts-compare` chỉ ở B4, B10, B12), `src/learning/kntt-lesson-index.test.ts:138-144`
- Báo cáo nền phase 01; Đích 2 của `plans/261206-.../reports/math-remeasure-final.md` (B4–B12 gặp lại 38–62%)

## Overview
- Priority: P2 · Status: completed (#218) · Effort: 2,5 ngày
- Anh muốn có cách hỏi mới cho phép trong bảng. Thêm 2 cách hỏi, đổi cách trộn theo hộp, và (nếu anh đồng ý câu d) gắn `table-facts-compare` vào mọi bài một bảng. Áp cho B4–B12 và các bài trộn B8, B15, B41 (dùng lại pool bảng).

## Key Insights
- Hiện có 6 cách hỏi: `direct` (3 × 7 = ?), `find-factor-a/b` (? × 7 = 21), `div-link` (21 : 7 = ? vì ? × 7 = 21), `groups` (câu chuyện nhóm đồ vật, 4 danh từ), `count-on` (3, 6, 9, ?). Hộp 1 chỉ có `direct` + `div-link`.
- Bài một bảng: 18 phép. Hộp 1: 18 × 2 = 36 cặp (phép, cách hỏi); lượt 10 cần 20 → phase 02 đã đủ đạt đích theo danh tính. Phase này là để **câu trông mới hơn** (bé gặp lại phép nhưng hỏi kiểu khác) và đúng yêu cầu "cách hỏi mới".
- 3 × 7 và 7 × 3 là cùng câu (quyết định a): cách hỏi mới không được dựa vào "đảo thừa số" để tính là mới.
- Hộp dialog là 3 lựa chọn; `options: {value, label}` đã có (chế độ `bridge`) → hai cách hỏi mới dùng lại, không cần widget mới.
- Đổi `eligibleTableForms` làm đổi lần rút → đổi câu của phép bảng ở mọi nơi (bài, hôm nay, Milo) → parity ảnh Milo có thể đổi, phải chụp lại trên main sau merge.

## Requirements
- Chức năng:
  - Cách hỏi `which-fact` (hộp ≥ 2): "Phép tính nào có kết quả bằng 24?" / "Which one equals 24?" — 3 lựa chọn là phép trong bảng đang học; **chỉ đúng một** lựa chọn bằng kết quả (24 = 3 × 8 = 4 × 6 → lựa chọn sai phải có kết quả khác 24). Với phép chia: "Phép chia nào có kết quả bằng 4?" — lựa chọn sai có thương khác.
  - Cách hỏi `compare-sign` (hộp ≥ 3): "Điền dấu thích hợp: 6 × 4 ☐ 25" / "Pick the sign: 6 × 4 ☐ 25", lựa chọn `>`, `<`, `=`. Số so sánh lấy quanh kết quả (±1..±3 hoặc bằng), ba dấu xuất hiện đều nhau qua 300 lần rút. Mọi số ≤ 100.
  - Trộn theo hộp: hộp ≥ 4 bỏ `direct` khỏi danh sách (bé đã thuộc phép thì hỏi kiểu khác). Câu hỏi mở (e): `groups` từ hộp 1.
  - Gợi ý (hint) cho hai cách hỏi mới; bậc 2 trở lên không lộ đáp án. `expectedTableAnswer` biết hai cách hỏi mới (oracle của walkthrough).
  - (Nếu câu d = có) thêm B5, B6, B9, B11 vào `entry('table-facts-compare', ...)`.
- Không phi chức năng: chuỗi vi + en, tiếng Việt như cô giáo ra đề, nút ≥ 44 px chạm được trên điện thoại và máy tính bảng, tệp < 200 dòng (`learning-quiz-adapter.ts` 159, `table-question-forms.ts` 168 → phần dựng hai cách hỏi mới đặt ở tệp mới `src/quiz/table-question-new-forms.ts`).

## Architecture
```
pickTableForm(op, box, count, key, seen, rng, avoid)
  eligibleTableForms(op, box, count)
     hộp 1: direct, div-link (+ groups nếu e = có)
     hộp ≥2: + find-factor-a/b, groups, count-on, which-fact
     hộp ≥3: + compare-sign
     hộp ≥4: − direct
  └─ buildQuizQuestion / buildDailyQuestion
        which-fact / compare-sign ─► table-question-new-forms.ts ─► options{value,label}
        quiz-dialog-templates.ts vẽ prompt; fingerprint = tableFormFingerprint(key, form)
```

## Related code files
- Tạo: `src/quiz/table-question-new-forms.ts`, `src/quiz/table-question-new-forms.test.ts`, chuỗi mới trong `src/quiz/table-form-strings*.ts` (hoặc tệp `-extra` nếu sắp quá 200 dòng)
- Sửa: `src/quiz/table-question-forms.ts`, `src/quiz/learning-quiz-adapter.ts`, `src/quiz/daily-question.ts`, `src/ui/quiz-dialog-templates.ts`, (d) `src/arithmetic/arithmetic-skill-entries.ts:69`
- Test có sẵn phải sửa: T42–T45 trong `tests-to-edit.md`.

## Implementation Steps
1. Test đỏ `table-question-new-forms.test.ts`: `which-fact` — đúng một lựa chọn bằng kết quả, cả 3 là phép khác nhau, mọi số ≤ 100, mọi bảng 2–9 × hộp; `compare-sign` — dấu đúng khớp phép so sánh, ba dấu đều xuất hiện, số ≤ 100; câu tiếng Việt ghép đủ (đọc lại nguyên câu).
2. Test đỏ `eligibleTableForms` theo hộp mới (sửa T42 theo bảng đã duyệt).
3. Viết hai cách hỏi, nối vào hai bộ dựng câu và `quiz-dialog-templates.ts`; cập nhật `expectedTableAnswer`.
4. (d) Thêm thẻ bài; sửa T45; kiểm `lesson-coverage.test.ts` vẫn xanh.
5. `npm run typecheck`, `npx vitest run src/quiz src/ui src/learning tools/practice`, e2e `lesson-practice.spec.ts` (sửa nhận diện cách hỏi T43) + daily, dự án tablet, `npm run test:parity` → nếu khác, chụp lại trên main sau merge (anh duyệt).
6. **Bảng mẫu trong PR body**: mỗi cách hỏi mới 10 câu (bảng 2, 3, 5, 7, 9; nhân và chia) bằng tiếng Việt kèm đáp án, sinh bằng một lệnh ghi trong PR. Subagent độc lập soát tiếng Việt + đáp án duy nhất trước khi anh xem.

## Todo list
- [ ] Test đỏ hai cách hỏi mới
- [ ] `eligibleTableForms` theo hộp (T42)
- [ ] Dựng + vẽ + oracle walkthrough
- [ ] (d) gắn `table-facts-compare` vào B5, B6, B9, B11 (T45)
- [ ] e2e lesson/daily tablet (T43), parity
- [ ] Bảng mẫu 10 câu / cách hỏi trong PR

## Success Criteria
- Mỗi phép một bảng có ≥ 4 cách hỏi ở hộp 2, ≥ 6 ở hộp 3 (đếm bằng `eligibleTableForms`).
- Máy đo: bài một bảng hộp ≥ 2 trùng (phép, cách hỏi) với lượt trước = 0%; "gặp lại 5 lượt" của B4–B12 giảm so với báo cáo nền (ghi số).
- **Scope Contract**
  - Changed: danh sách cách hỏi theo hộp, hai cách hỏi mới, vẽ câu, (d) thẻ bài.
  - Impacted: mọi câu phép bảng (bài, hôm nay, Milo trong màn), walkthrough oracle, parity Milo, e2e nhận diện cách hỏi.
  - Will verify: unit cho từng cách hỏi (đáp án duy nhất, số ≤ 100, câu ghép đủ); test danh sách theo hộp; e2e lesson + daily ở tablet vì có prompt mới phải chạm được; parity.
  - Deliberately skipped: bộ sinh `learning/question-generator.ts` (không ai gọi); bài không phải bảng.
  - Độ phủ 90% dòng / 80% nhánh trên `table-question-new-forms.ts`.

## Risk Assessment
- `which-fact` có hai lựa chọn cùng kết quả → bé chọn đúng mà bị chấm sai. Chặn bằng test 500 lần rút mỗi bảng.
- `compare-sign` với "=" quá hiếm → test phân bố.
- Bỏ `direct` ở hộp ≥ 4 làm bé thấy lạ → giữ gợi ý bậc 1 là phép trực tiếp.
- Đổi câu Milo → parity đỏ: chụp lại trên main sau merge, ghi trong PR.
- `kntt-lesson-index.test.ts` đếm đúng 37 khoá ở B4 → (d) không đổi B4; B5/B6/B9/B11 thêm một khoá kỹ năng.

## Security Considerations
- Không có dữ liệu cá nhân; không đụng mã lưu; khoá phép và khoá thống kê (`m{table}_{factor}`) không đổi.

## Next steps
- Phase 05 đo lại.
