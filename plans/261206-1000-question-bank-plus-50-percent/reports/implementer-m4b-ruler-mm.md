# Implementer report — M4b thước kẻ và mm (branch `reviewer/m4b-ruler-mm`, từ 8c991e65)

Ngày 2026-12-06. Commit cục bộ, chưa push. Nối tiếp `implementer-m4-length.md` sau khi anh duyệt T29.

## Kết quả
- `meas-ruler-read` và `meas-mm-convert` có tình huống thứ hai; cả hai đạt ≥ 2 tình huống, ≥ 60 câu ở mọi bậc. `VARIETY_TODO.M4 = []`, `TODO_CEILING` 55 → 53.
- Tình huống mới chỉ ở lời thoại (`DIALOG_FORMS`, tệp mới `src/measurement/length-ruler-mm-story-forms.ts`); xưởng 3D giữ nguyên câu cũ (digest `BEFORE_P11` không đổi; test mới kiểm xưởng không bao giờ ra khoá mới).
- Số, đồ vật, hình thước, bước hỏi, đáp án lấy nguyên từ câu cũ; chỉ đổi lời kể:
  - ruler (mọi bậc, 1 cũ : 1 mới): "Bạn {who} muốn biết {đồ vật} của mình dài bao nhiêu nên đặt nó sát vạch 0 của thước kẻ." / bậc 3: "Bạn {who} đặt {đồ vật} lên thước kẻ nhưng không đặt ở vạch 0. Xem kĩ cả hai đầu." / chọn hình: "Bạn {who} đo {đồ vật} của mình bằng thước kẻ…".
  - mm-convert (bậc 2–3; bậc 1 đã có 2 tình huống, không thêm lần rút): "Bạn {p} đo {x} được {a} cm, bạn {q} đo {y} được {b} mm." (p ≠ q).
  - `meas-ruler-read` bậc 1: 29 → ≥ 60 câu (tên bạn nhỏ nhân số câu).
- Đồ vật giữ bảng cũ `OBJECTS` (đã ràng khoảng theo R295/R297), không dùng `LENGTH_OBJECTS`: câu mới dùng lại đúng đồ vật và số đo của câu cũ nên không đổi khoảng số; test realism vẫn kiểm bằng bảng `REAL_CM` độc lập.

## Digest đổi
| Tệp | Dạng | Cũ → mới |
|---|---|---|
| `src/practice/catalog-seed-pins.ts` (T24) | meas-ruler-read | 7541a2cb → 862f1c8e |
| | meas-mm-convert | 2faf3fb7 → a2b21d12 |
| `src/geometry/geometry-measurement-seed-equal.test.ts` `P11_DIALOG` (T29) | meas-ruler-read | (BEFORE_P11 7541a2cb) → 862f1c8e |
| | meas-mm-convert | (BEFORE_P11 2faf3fb7) → a2b21d12 |

`BEFORE_P11` (xưởng) không đổi. Không dạng nào khác đổi digest.

## Test
- Mới `src/measurement/m4-ruler-mm-realism.test.ts` (7 ca): 2 dạng × 3 bậc × 2000 seed qua lời thoại; `REAL_CM` riêng; độ dài vật trên thước (toMm − fromMm) và hai vật của mm-convert nằm trong khoảng thật; x ≠ y, p ≠ q; không chuỗi thô; tình huống mới ≥ 200/2000 ở bậc có nó, 0 ở mm bậc 1; xưởng không ra khoá mới.
  - Đỏ trước khi viết mã (5 ca "new = 0" + variety floor).
  - Đột biến bỏ cận trên ở `pickRulerObject` → 3 ca đỏ ("i:stamp 100 mm ≤ 4 cm"); bỏ cận trên ở `pickFittingNoun` → 2 ca đỏ ("i:coin 97 mm ≤ 3 cm"). Đã hoàn nguyên.
- T28: `measurement-generators.test.ts` `ORACLE` thêm 6 khoá mới trỏ về oracle cũ; `measurement-test-oracles.ts` `UNIT` thêm 6 khoá cùng đơn vị với khoá cũ. Phép kiểm đáp án giữ nguyên.

## Lệnh và mã thoát
| Lệnh | Exit |
|---|---|
| `npx tsc --noEmit` | 0 |
| `npm run lint` | 0 (cảnh báo CSS cũ, không thuộc PR) |
| `npx vitest run --maxWorkers=4 src/measurement src/geometry tools/practice src/practice` | 0 (46 tệp, 478 pass, 4 skip) |
| `npx vitest run --maxWorkers=4 src/levels src/learning src/ui` | 0 (175 tệp, 1253 pass) |

Không có test nào timeout lần này (giới hạn 4 worker).

## Bảng mẫu
Sinh lại: chép probe dưới đây vào `tools/scratch/m4b-sample-probe.test.ts`, `OUT=/tmp/m4b.md npx vitest run tools/scratch/m4b-sample-probe.test.ts`, rồi xoá `tools/scratch`.

#### meas-ruler-read — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Đặt bút sáp lên thước kẻ. [hình: vật từ vạch 0 mm đến 100 mm] Hỏi bút sáp dài bao nhiêu xăng-ti-mét? → 10 |
| T2 | Đặt cúc áo lên thước kẻ. Nhìn kĩ cả hai đầu rồi chọn độ dài đúng. [hình: vật từ vạch 0 mm đến 22 mm] Độ dài đúng là: → 22 mm |
| T3 | Đặt chìa khóa lên thước kẻ. Xem kĩ cả hai đầu. [hình: vật từ vạch 30 mm đến 90 mm] Phần xăng-ti-mét là mấy? → 6 Phần mi-li-mét còn lại là mấy? → 0 |
| T1 | Đặt đồng xu lên thước kẻ. [hình: vật từ vạch 0 mm đến 20 mm] Hỏi đồng xu dài bao nhiêu xăng-ti-mét? → 2 |
| T3 | Đặt bút sáp lên thước kẻ. Xem kĩ cả hai đầu. [hình: vật từ vạch 20 mm đến 100 mm] Phần xăng-ti-mét là mấy? → 8 Phần mi-li-mét còn lại là mấy? → 0 |

#### meas-ruler-read — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Bình muốn biết kẹp giấy của mình dài bao nhiêu nên đặt nó sát vạch 0 của thước kẻ. [hình: vật từ vạch 0 mm đến 30 mm] Hỏi kẹp giấy dài bao nhiêu xăng-ti-mét? → 3 |
| T2 | Bạn Hoa muốn biết kẹp giấy của mình dài bao nhiêu nên đặt nó sát vạch 0 của thước kẻ. Mỗi vạch nhỏ là 1 mm. [hình: vật từ vạch 0 mm đến 43 mm] Hỏi kẹp giấy dài bao nhiêu mi-li-mét? → 43 |
| T3 | Bạn Ngọc đặt con tem lên thước kẻ nhưng không đặt ở vạch 0. Xem kĩ cả hai đầu. [hình: vật từ vạch 30 mm đến 69 mm] Phần xăng-ti-mét là mấy? → 3 Phần mi-li-mét còn lại là mấy? → 9 |
| T2 | Bạn Thu đo cục tẩy của mình bằng thước kẻ. Nhìn kĩ cả hai đầu rồi chọn độ dài đúng. [hình: vật từ vạch 0 mm đến 43 mm] Độ dài đúng là: → 43 mm |
| T3 | Bạn Mai đặt chìa khóa lên thước kẻ nhưng không đặt ở vạch 0. Xem kĩ cả hai đầu. [hình: vật từ vạch 40 mm đến 96 mm] Phần xăng-ti-mét là mấy? → 5 Phần mi-li-mét còn lại là mấy? → 6 |

#### meas-mm-convert — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Đo được: cục tẩy dài 5 cm. Điền số: 5 cm = ? mm [hình: vật từ vạch 0 mm đến 50 mm] Số cần điền là mấy? → 50 |
| T2 | Đo được: chiếc lá dài 9 cm, cúc áo dài 23 mm. [hình: vật từ vạch 0 mm đến 23 mm] Vật nào dài hơn? → chiếc lá |
| T3 | Đo được: chiếc lá dài 6 cm, con tem dài 37 mm. [hình: vật từ vạch 0 mm đến 37 mm] Đổi: 6 cm = ? mm → 60 Hỏi chiếc lá dài hơn con tem bao nhiêu mi-li-mét? → 23 mm |
| T1 | Đo được: bút sáp dài 80 mm. Điền số: 80 mm = ? cm [hình: vật từ vạch 0 mm đến 80 mm] Số cần điền là mấy? → 8 |
| T3 | Đo được: cục tẩy dài 3 cm, cúc áo dài 28 mm. [hình: vật từ vạch 0 mm đến 28 mm] Đổi: 3 cm = ? mm → 30 Hỏi cục tẩy dài hơn cúc áo bao nhiêu mi-li-mét? → 2 mm |

#### meas-mm-convert — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T2 | Bạn Linh đo kẹp giấy được 4 cm, bạn Minh đo con tem được 21 mm. [hình: vật từ vạch 0 mm đến 21 mm] Vật nào dài hơn? → kẹp giấy |
| T3 | Bạn Hà đo cục tẩy được 6 cm, bạn Long đo chìa khóa được 53 mm. [hình: vật từ vạch 0 mm đến 53 mm] Đổi: 6 cm = ? mm → 60 Hỏi cục tẩy dài hơn chìa khóa bao nhiêu mi-li-mét? → 7 mm |
| T2 | Bạn Ngọc đo chiếc lá được 6 cm, bạn Khang đo chìa khóa được 56 mm. [hình: vật từ vạch 0 mm đến 56 mm] Vật nào dài hơn? → chiếc lá |
| T3 | Bạn Lan đo chiếc lá được 8 cm, bạn Hùng đo cúc áo được 16 mm. [hình: vật từ vạch 0 mm đến 16 mm] Đổi: 8 cm = ? mm → 80 Hỏi chiếc lá dài hơn cúc áo bao nhiêu mi-li-mét? → 64 mm |
| T2 | Bạn Hoa đo cục tẩy được 6 cm, bạn Tuấn đo con tem được 39 mm. [hình: vật từ vạch 0 mm đến 39 mm] Vật nào dài hơn? → cục tẩy |

### Probe

```ts
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { measurementItemForSkill } from '../../src/measurement/measurement-item-for-skill';
import { renderMeasurementPrompt as r } from '../../src/measurement/measurement-strings';
import type { ReasoningItem } from '../../src/reasoning/reasoning-types';

const NEW = [
  'rulerOwnCm',
  'rulerOwnMm',
  'rulerOwnShift',
  'rulerOwnChoose',
  'compareCmMmKids',
  'diffCmMmKids',
];
const PLAN: Record<string, [SkillTier[], SkillTier[]]> = {
  'meas-ruler-read': [
    [1, 2, 3, 1, 3],
    [1, 2, 3, 2, 3],
  ],
  'meas-mm-convert': [
    [1, 2, 3, 1, 3],
    [2, 3, 2, 3, 2],
  ],
};

function line(i: ReasoningItem, extra: string): string {
  const steps = i.steps.map((s) => {
    let ans = '';
    if (s.kind === 'number') ans = String(s.answer);
    if (s.kind === 'choice') ans = r(s.options.find((o) => o.correct)?.label ?? s.prompt);
    return `${r(s.prompt)} → ${ans}`;
  });
  return `| T${i.tier} | ${r(i.story)}${extra} ${steps.join(' ')} |`;
}

it('samples', () => {
  setLanguage('vi');
  const out: string[] = [];
  for (const [id, [oldT, newT]] of Object.entries(PLAN))
    for (const [label, tiers, want] of [
      ['cũ', oldT, false],
      ['mới', newT, true],
    ] as const) {
      out.push(`\n#### ${id} — tình huống ${label}\n\n| Bậc | Câu (đề + bước → đáp án) |\n|---|---|`);
      let seed = 700;
      for (const tier of tiers)
        for (;;) {
          seed += 41;
          const item = measurementItemForSkill(id, mulberry32(seed), tier);
          if (NEW.includes(item.story.key) !== want) continue;
          const sc = item.scene;
          const extra =
            sc.kind === 'ruler' ? ` [hình: vật từ vạch ${sc.fromMm} mm đến ${sc.toMm} mm]` : '';
          out.push(line(item, extra));
          break;
        }
    }
  writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
});
```
