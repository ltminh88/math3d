# Phase E2 — Luật không lặp cho tiếng Anh (1 PR)

## Context links
- `plan.md` · `tests-to-edit.md` (T10) · `phase-e1-english-repeat-meter.md`
- `research/researcher-01-english-draw-and-content.md` mục 1
- Mẫu bên toán: `src/practice/fresh-item-draw.ts`, `src/learning/recent-items.ts`, `src/learning/session-recorder.ts:44-48,149-150`

## Overview
- Ưu tiên: P2 · Trạng thái: completed · Công: 2 ngày · Phụ thuộc: E1 · Không bị chặn
- Cho tiếng Anh cùng luật như toán: trong một lượt không ra lại câu đã hỏi, và tránh 24 câu gần nhất của kỹ năng đó. Áp dụng cho CEC, LOOK và các chặng look-wb chạy theo kịch bản.
- **Vùng an toàn**: ghi thêm vào `FactStat.seen` (dữ liệu học đã lưu trên máy).

## Key Insights
- Một lượt tiếng Anh rút câu ở đúng một chỗ: `english-run-round.ts:44-49`. Bộ xếp vòng (kể cả bộ theo kịch bản) nằm phía trên, không cần sửa.
- Bộ ghi kết quả đã nhận `seenFingerprint` (`session-recorder.ts:48,150`) → **không sửa bộ ghi, không đổi kiểu dữ liệu**.
- `drawFreshItem` gắn chặt với kiểu câu toán → tách phần lặp-thử ra hàm chung, toán gọi lại hàm chung, kết quả phải y nguyên từng bit.
- `seen` rỗng và `shown` rỗng thì câu rút ra phải giống hệt hôm nay (các test theo hạt giống dựa vào điều này). Vòng 2 trở đi chỉ khác khi lượt cũ có câu trùng.
- `english-run.ts` đã 334 dòng, `english-run-round.ts` 189 dòng → logic mới nằm ở tệp riêng.
- Kỹ năng dùng chung giữa các chặng (vòng ôn, look-wb mượn kỹ năng LOOK) dùng chung một danh sách `seen`: đúng ý.

## Requirements
1. `drawFresh<T>(draw, fingerprint, seen, maxTries = 8): T` — thử tối đa 8 lần, trả câu đầu tiên chưa có trong `seen`; hết lượt thử thì trả câu lâu nhất chưa gặp; không ném lỗi, kể cả kho 1 câu.
2. `drawFreshItem` (toán) gọi `drawFresh`; `src/practice/fresh-item-draw.test.ts` xanh **không sửa**.
3. Vòng tiếng Anh: `seen` = `[...stats['sk:'+skillId].seen, ...ctx.shown]`; rút bằng `drawFresh` quanh `generateItem`; đẩy dấu vân tay vào `ctx.shown`; gắn `seenFingerprint` vào kết quả.
4. Câu lấy từ gói mật khẩu cũng ghi dấu vân tay (để câu máy sinh giống hệt không ra lại ngay sau).
5. Dữ liệu cũ: `seen` có sẵn của toán không đổi; kỹ năng tiếng Anh chưa có `seen` thì coi là rỗng; giới hạn 24; `seen` không vào mã lưu.
6. Phi chức năng: tệp mới dưới 200 dòng; không đổi `fillPatternItem` hay bộ sinh nào (digest `50119b9b` giữ nguyên).

## Architecture
- `src/learning/fresh-draw.ts` (mới, thuần): `drawFresh`.
- `src/practice/fresh-item-draw.ts`: còn vài dòng gọi `drawFresh(() => itemForSkill(id, rng, tier), itemFingerprint, seen, maxTries)`.
- `src/english/engine/fresh-english-item.ts` (mới): `freshEnglishItem(skillId, kind, tier, unit, rng, variant, seen)` → `{ item, fingerprint }`.
- `english-run-round-types.ts`: thêm `readonly shown: number[]`. `english-run.ts`: tạo `shown` cạnh `usedPack` (1–2 dòng).
- `english-run-round.ts`: thay lệnh `generateItem` bằng `freshEnglishItem`; thêm `seenFingerprint` vào `outcome`.
- Luồng: vòng → `seen` + `shown` → `drawFresh` → câu → `shown.push` → kết quả mang `seenFingerprint` → bộ ghi → `rememberSeen` (giới hạn 24).

## Related code files
Sửa: `src/practice/fresh-item-draw.ts`, `src/ui/english/english-run-round.ts:38-49,157-172`, `english-run-round-types.ts`, `english-run.ts` (cạnh dòng tạo `usedPack`), `tools/practice/english-repeat-run-simulator.ts` + `english-repeat-report.test.ts` (cắm cách rút mới, đảo ca "U1 Câu hỏi có câu trùng").
Tạo: `src/learning/fresh-draw.ts`, `fresh-draw.test.ts`, `src/english/engine/fresh-english-item.ts`, `fresh-english-item.test.ts`.
Xoá: không.

## Implementation Steps
1. Test đỏ `fresh-draw.test.ts`: `seen` rỗng → đúng câu rút đầu, đúng số lần gọi rng; câu trong `seen` bị bỏ qua; kho 1 câu → trả câu đó; hết lượt thử → câu lâu nhất chưa gặp; `seen` có phần tử trùng.
2. Viết `drawFresh`; đổi `drawFreshItem` sang gọi nó; chạy `fresh-item-draw.test.ts` + test seed pin của toán: phải xanh nguyên.
3. Test đỏ `fresh-english-item.test.ts`: 8 vòng liên tiếp trên kỹ năng 12 câu → không trùng; kho 4 câu, 10 vòng → mỗi câu ra trước khi câu nào ra lần ba; `seen` rỗng → bằng `generateItem` với cùng hạt giống.
4. Viết `freshEnglishItem`; nối vào `english-run-round.ts`; thêm `shown`.
5. Test đỏ ở `english-run.test.ts` (thêm ca mới, không sửa ca cũ): sau một lượt, `stats['sk:…'].seen` có dấu vân tay của các câu đã hỏi; lượt 2 tránh câu lượt 1.
6. Test dữ liệu lưu: `seen` của kỹ năng toán trước và sau một lượt tiếng Anh bằng nhau; kiểu vẫn là `number[]` dài ≤ 24; mã lưu sinh ra trước và sau bằng nhau từng ký tự.
7. Cắm `freshEnglishItem` vào máy đo E1; thêm assertion: mọi chặng có kho ≥ số vòng → 0 câu trùng trong lượt.
8. Chạy toàn bộ e2e tiếng Anh. Ca nào đỏ vì lượt cũ từng trùng câu: ghi vào PR theo T10, không nới điều kiện.
9. `npm run typecheck`, `npm test`, `npm run lint`, `npm run test:parity` (chỉ để xác nhận không đổi).

## Todo list
- [ ] Test đỏ + `drawFresh`
- [ ] Toán gọi `drawFresh`, test toán xanh nguyên
- [ ] Test đỏ + `freshEnglishItem`
- [ ] Nối vào vòng chơi, `shown`, `seenFingerprint`
- [ ] Test dữ liệu lưu (`seen` cũ, mã lưu)
- [ ] Máy đo: 0 câu trùng trong lượt
- [ ] e2e tiếng Anh
- [ ] Subagent soát độc lập

## Success Criteria
- Máy đo: 0 câu trùng trong lượt ở mọi chặng có kho ≥ số vòng (trước: chặng "U1 Câu hỏi" có trùng).
- `fresh-item-draw.test.ts`, `catalog-seed-equal.test.ts`, `arithmetic-seed-equal.test.ts`, `fill-pattern-golden.test.ts` xanh, không sửa.
- Scope Contract — **Changed**: 4 tệp mới, 4 tệp sửa ở trên. **Impacted**: mọi lượt chơi tiếng Anh (3 sách), lượt chơi toán qua `drawFreshItem`, dữ liệu `FactStat.seen`. **Will verify**: unit cho hàm thuần; **trọn nhóm** `src/learning/session-recorder*.test.ts`, `recent-items*.test.ts`, `src/practice/fresh-item-draw.test.ts`, seed pin toán, `src/store/save-code-*.test.ts` (vùng an toàn: dữ liệu đã lưu); e2e tiếng Anh một lần ở cổng cuối; độ phủ 90% dòng / 80% nhánh trên tệp mới. **Deliberately skipped**: bài tiếng Anh trong Luyện tập hôm nay (ngoài phạm vi); parity chụp lại (không có cảnh tiếng Anh).

## Risk Assessment
- Tách hàm chung làm lệch thứ tự rng của toán → mọi seed pin toán đỏ. Giảm: bước 2 chạy pin trước khi làm tiếp.
- e2e theo hạt giống đỏ → theo T10; nếu nhiều hơn 5 chỗ thì dừng, báo anh trước.
- Dấu vân tay 32 bit có thể trùng ngẫu nhiên (rất hiếm): hệ quả chỉ là bỏ qua một câu chưa gặp. Chấp nhận, giống toán.

## Security Considerations
- `seen` chỉ là số băm, lưu trên máy, không vào mã lưu, không lên Supabase.
- Không ghi log dấu vân tay kèm câu của gói mật khẩu.

## Next steps
- E3 dùng cùng `seen` để xoay câu trong gói. Về sau: áp dụng cho bài tiếng Anh trong Luyện tập hôm nay.
