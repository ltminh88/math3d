# Phase 1: Khung sách `look-wb`, mở chặng theo bài LOOK

## Context links
- Parent: [plan.md](plan.md) (D1, D3, D4, D8, D10) · Depends: Phase 0; hồ sơ P3 (`contentAccessFor`, #153)
- Code: `src/english/english-books.ts`, `english-types.ts`, `src/levels/look/*`,
  `src/levels/shared/level-stages.ts`, `level-registry.ts`, `level-gates.ts`, `level-run-result.ts`,
  `src/config/level-gate-config.ts`, `src/ui/english/english-home*.ts`, `src/ui/map-stage-list.ts`

## Overview
- Date: 2026-12-03
- Description: Thêm book và level `look-wb`, dùng lại scene và panel của Look. Gồm:
  - kế hoạch 21 chặng;
  - luật mở chặng theo bài LOOK;
  - chặng chạy theo kịch bản vòng;
  - thẻ sách trên English home và cổng trên đảo Look;
  - gói nhận book `look-wb` và thay `img:<id>` bằng hình thật.
- Priority: P2
- Implementation status: done (#158, #171, #190) · Review status: done
- Owner: lane A muse-88 · Effort: 2.5d

## Key Insights
- Registry bắt mỗi level phải có cổng: thêm cổng thứ hai trong region `look`, `requires: 'bridge'`.
- Có 7 nơi tự dựng `StageProgress`: map-overlay, map-stage-list, quest-chain-stage,
  english-home-stage-cards, level-gates, level-host-ports, stage-blocks.
  - Gom tất cả về `stageProgressFor(definition, levels)`.
  - Nếu không gom, luật mở chặng sẽ lệch giữa các màn.
- `english-run.ts` (314 dòng) và `item-planner.ts` (218 dòng) đã quá 200 dòng: chỉ thêm module mới.
- Vòng ôn tự động đang chạy khi `stage > legacyStages`. Chặng chạy theo kịch bản phải tắt nó.
- Client chưa dùng map `images` của gói.

## Requirements
- `EnglishBookId` thêm `'look-wb'`. `ENGLISH_BOOKS['look-wb']` có:
  - `levelId` và `packKey` đều là `'look-wb'`;
  - `spelling: 'en-US'`;
  - `skillIds` gồm skill của LOOK và 6 id `en-lwb-*`.
- `look-wb-stage-plan.ts`:
  - `LOOK_WB_STAGES = 21`, `LOOK_WB_BLOCK_STARTS = [1,2,5,8,11,14,17,20]`.
  - `LOOK_WB_PREREQ` ghi tường minh, chặng vở nào cần chặng LOOK nào đạt ≥ 2 sao:

    | Chặng vở | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
    |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
    | Chặng LOOK cần ≥ 2★ | 10 | 13 | 16 | 17 | 20 | 23 | 24 | 27 | 30 | 31 | 34 | 37 | 38 | 41 | 44 | 45 | 48 | 51 | 52 | 52 | 52 |

  - Có test đối chiếu bảng này với bảng unit LOOK.
- `StageProgress.prereqMet?(stage)`:
  - khi có thì thay luật đi lần lượt;
  - chặng đã có sao vẫn tính là `completed`;
  - `nextStage` là chặng đang mở đầu tiên chưa có sao.
- `EnglishUnit.script?: readonly {skillId, kind}[]`, độ dài bằng số vòng.
  - `engine/scripted-planner.ts` trả từng ô theo đúng thứ tự, không chèn vòng ôn.
  - Gói thay item khớp từng ô.
- `src/levels/look-wb/`:
  - `index.ts`: `legacyStages: 21`, `stagePrereq`;
  - scene dựng bằng `createEnglishLevelScene`;
  - chữ hiển thị "Vở bài tập LOOK".
  - `level-run-result` coi `look-wb` là đảo tiếng Anh (thưởng xu E).
- English home:
  - thẻ "Vở bài tập" chỉ hiện khi quyền của bé có `look-wb`;
  - chặng còn khoá ghi "Qua bài N của LOOK để mở".
- Gói:
  - `isEnglishPack` nhận `book: 'look-wb'`;
  - `resolvePackImages` thay `img:<id>` bằng data URI; id không có thì dùng hình trong ngân hàng từ.

## Architecture
```
look-wb-stage-plan.ts → levels/look-wb/index.ts (stagePrereq) → stageProgressFor → 7 nơi gọi
content/look-wb/look-wb-units.ts → ENGLISH_BOOKS['look-wb'] → createEnglishLevelScene
unit.script → engine/scripted-planner.ts → english-run (chọn planner, 1 dòng)
pack-storage → resolvePackImages → packItems
```

## Related code files
- Create:
  - `src/levels/look-wb/*` (+ test)
  - `src/levels/shared/stage-progress-for.ts` (+ test)
  - `src/english/engine/scripted-planner.ts` (+ test)
  - `src/english/content/look-wb/look-wb-units.ts`
  - `src/english/pack/resolve-pack-images.ts` (+ test)
  - `tests/e2e/english-look-wb.spec.ts`
- Modify:
  - `english-types.ts`, `english-books.ts`, `english-pack-contract.ts`
  - `level-stages.ts`, `level-types.ts`, `level-gates.ts`, `level-run-result.ts`, `level-gate-config.ts`
  - 7 nơi gọi `StageProgress`, `english-home*.ts`, `english-speaker.ts`
  - `src/learning/content-access.ts`
  - `tools/english-pack/{local-pack-files,pack-handler}.ts`
- Không động vào: `English /`, nội dung LOOK, payload mã lưu

## Implementation Steps
1. Tạo nhánh `muse-88/look-wb-shell` sau khi Phase 0 và #153 đã merge.
2. Viết test đỏ:
   - `prereqMet` hoạt động; chặng đã có sao vẫn mở;
   - bảng `LOOK_WB_PREREQ` khớp bảng unit LOOK;
   - scripted planner trả đúng thứ tự và không có vòng ôn.
3. Viết `stageProgressFor` và đổi cả 7 nơi gọi. Test cũ của island và look phải xanh nguyên.
4. Thêm book, level, cổng, scene, chữ, contract và tool gói.
5. Thêm thẻ trên home theo quyền, kèm e2e trên tablet chỉ dùng `tap()`:
   - LOOK chặng 13 có 2★ thì chặng 2 của vở mở, chặng 3 vẫn khoá;
   - grade1 không thấy thẻ vở.
6. Chạy cổng kiểm, mở PR (`parity-change`).

## Todo list
- [ ] `stageProgressFor` + 7 nơi gọi
- [ ] Stage plan 21 + bảng mở chặng + test
- [ ] Scripted planner
- [ ] Book, level, cổng, scene
- [ ] Contract gói + `resolvePackImages`
- [ ] Thẻ home theo quyền + e2e

## Success Criteria
- Chặng vở mở đúng theo bảng ở map, home và cổng, tất cả lấy từ một nguồn.
- Island và look không đổi hành vi.
- Grade1 không vào được `look-wb` bằng bất kỳ đường nào.

## Risk Assessment
- English home chưa có chỗ chuyển giữa các sách (thẻ sách) → thêm bộ chuyển đơn giản, cộng 0.5d.
- Không có chỗ trống cho cổng → đặt cạnh cổng LOOK, kiểm vị trí bằng e2e.

## Security Considerations
- `img:<id>` chỉ thay bằng hình trong map của chính gói, không tải URL bên ngoài.

## Next steps
- Phase 2 và 4 nối các kind mới; Phase 3 điền bảng unit và kịch bản.
