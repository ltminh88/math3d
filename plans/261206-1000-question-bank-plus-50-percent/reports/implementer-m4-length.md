# Implementer report — M4 đo độ dài (branch `reviewer/m4-length`)

Ngày 2026-12-06. Commit cục bộ, chưa push, chưa mở PR.

## Kết quả
- **Xong 7/9 dạng**: `meas-len-ladder`, `meas-len-convert`, `meas-len-convert-far`, `meas-len-compare`, `meas-len-order`, `meas-len-choose-unit`, `meas-len-mixed`. Mỗi dạng ≥ 2 tình huống và ≥ 60 câu khác nhau ở cả 3 bậc (mixed bậc 2–3: 4 tình huống). Rút khỏi `VARIETY_TODO.M4`, `TODO_CEILING` 62 → 55.
- **Chưa làm 2 dạng — NEEDS_CONTEXT**: `meas-ruler-read`, `meas-mm-convert`. Hai dạng này ngoài `catalog-seed-pins.ts` còn bị ghim digest lời thoại trong `src/geometry/geometry-measurement-seed-equal.test.ts` (`BEFORE_P11` / `P11_DIALOG`). Thêm tình huống (kể cả chỉ ở `DIALOG_FORMS` để giữ nguyên xưởng 3D) bắt buộc phải thêm 2 dòng vào `P11_DIALOG` của tệp đó — tệp này không có trong `tests-to-edit.md` nên dừng lại. Cần anh duyệt thêm: "T29 — `geometry-measurement-seed-equal.test.ts` `P11_DIALOG`: ghim lại dialog digest của đúng các dạng PR sửa (M3, M4); `BEFORE_P11` của xưởng giữ nguyên". M3 (`meas-perimeter-*`, `meas-area-*`, `meas-wp-fence`, `meas-temperature-compare`) cũng sẽ vướng đúng tệp này. Hai dạng vẫn ở `VARIETY_TODO.M4` nên M0 vẫn xanh. `meas-ruler-read` bậc 1 hiện 29 câu.

## Tình huống mới (một dòng `story` trong `LENGTH_FORMS`, 1 legacy : 1 story)
Bảng đồ vật mới `src/measurement/length-objects.ts` (`LENGTH_OBJECTS`, 37 đồ vật): khoảng độ dài thật (mm), đơn vị tự nhiên để nói độ dài đó, có thuộc về một bạn nhỏ được không. Câu chuyện chỉ nêu một đồ vật khi số đo nằm trong khoảng **và** mọi đơn vị nêu ra là đơn vị tự nhiên của nó; không có đồ vật nào hợp thì giữ câu cũ. Phép tính, khoảng số, đáp án, id không đổi.
- ladder: "Bạn {who} đo {đồ vật} rồi viết số đo bằng các đơn vị khác nhau: …".
- convert / mixed (đổi ra một đơn vị): "Bạn {who} đo được {đồ vật} dài …" + bước hỏi mới `askLenHowLongIn` "Hỏi {đồ vật} dài bao nhiêu {đơn vị viết chữ}?".
- convert-far: "Cô giáo đo {đồ vật} được …" + `askLenHowLongIn`. **Câu cũ `lenConvertFar` cũng đổi danh từ**: trước đây rút bừa 4 danh từ (có thể ra "hàng rào dài 1 dm", "dải ruy băng 10 m"), nay lấy đồ vật hợp số đo (luôn có: sợi chỉ / sợi dây / thước mét phủ hết khoảng).
- compare: "Bạn {p} và bạn {q} đo {đồ vật} của mình: …" (p ≠ q, đồ vật thuộc về bé).
- order: "Bạn {who} đo ba đồ vật: …" (ba đồ vật khác nhau, mỗi cái hợp số đo của nó).
- choose-unit: "Bạn {who} đo {đồ vật} được khoảng {n} nhưng quên ghi đơn vị." (cùng đồ vật/số như cũ; bỏ qua cây, đường, cửa, hạt cát, đầu ghim).
- mixed (đổi ra hai đơn vị): "… Viết số đo đó thành ? m ? dm."

## Test
- Mới `src/measurement/m4-length-realism.test.ts` (22 ca): 7 dạng × 3 bậc × 2000 seed; bảng `REAL_CM` viết độc lập với bảng sinh; kiểm khoảng thật, đơn vị tự nhiên, p ≠ q, ba đồ vật khác nhau, không "còn lại 0"/chuỗi thô, tình huống mới ≥ 200/2000 mỗi bậc; mọi đồ vật có tên vi + en.
  - Đỏ trước khi viết mã (0 tình huống mới; convert-far đỏ vì danh từ cũ sai khoảng).
  - Đột biến bỏ cận trên khoảng → 18/22 đỏ (ví dụ "i:book 900 mm ≤ 30 cm"). Đột biến bỏ kiểm đơn vị → 18/22 đỏ. Đã hoàn nguyên.
- Sửa test có sẵn (trong bảng đã duyệt):
  - T24 `src/practice/catalog-seed-pins.ts`: 7 digest (ladder 4ec99770, convert 6b94c1ca, convert-far dbfc8a89, compare 9c26c517, order 2d78c7d1, choose-unit 023bfe2f, mixed 60a3fbed). Không dạng nào khác đổi digest (`meas-len-add-sub` giữ nguyên).
  - T27 `tools/practice/repeat-report.test.ts:733` `toBe(230)` → `toBeGreaterThanOrEqual(230)`.
  - T28 `src/measurement/length-generators.test.ts`: `ORACLE` thêm 8 khoá mới trỏ về đúng oracle cũ (kiểm đáp án giữ nguyên); điều kiện bậc 1 của mixed nhận "một trong [lenMixedToSingle, lenMixedToSingleStory]".
- Đã kiểm `src/ui/quick-check-finish.ts`, `src/learning/focus-skills.ts`, `src/practice/wrong-answer-length.ts`: chỉ dựa vào id dạng / mã lỗi, không dựa vào khoá chuỗi. Gợi ý xưởng (`workshop-hints.ts`): cảnh `length-ladder` → h2Ladder / h3Look, khoá hỏi mới đi cùng nhánh với `askNumber`.

## Lệnh và mã thoát
| Lệnh | Exit |
|---|---|
| `npx tsc --noEmit` | 0 |
| `npm run lint` | 0 (10 cảnh báo cũ ở CSS, không thuộc PR) |
| `npx vitest run tools/practice/variety-floor.test.ts src/practice/catalog-seed-equal.test.ts` | 0 |
| `npx vitest run src/measurement` | 0 (85 test) |
| `npx vitest run tools/practice src/practice src/measurement src/levels src/learning src/ui` | 1 → chỉ do timeout (máy load ~65); chạy lại riêng các tệp lỗi: 0 |
| `npx vitest run` (toàn bộ) | 1 → 21 test, toàn timeout ở các nhóm không đụng (data, fractions, time, english…), không có AssertionError; chạy lại 15 tệp đó `--maxWorkers=2`: còn 2 timeout ở `table-generators.test.ts`, chạy `--maxWorkers=1`: 0 |
| `npm run test:parity` | không chạy (không đổi giao diện; recipe chỉ để xác nhận) |

Độ phủ: không đo bằng công cụ; mọi nhánh mới (story / fallback / exclude) đều đi qua trong 2000 seed của test realism + sweep 1000 seed.

## Bảng mẫu (dán vào PR body)
Sinh lại: chép probe dưới đây vào `tools/scratch/m4-sample-probe.test.ts`, chạy `OUT=/tmp/m4-samples.md npx vitest run tools/scratch/m4-sample-probe.test.ts`, rồi xoá thư mục `tools/scratch`.

#### meas-len-ladder — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Điền số còn thiếu: ? = 7 m Số còn thiếu là mấy? → 70 |
| T2 | Điền số còn thiếu: 6 dm = 60 cm = ? Số còn thiếu là mấy? → 600 |
| T3 | Điền số còn thiếu: ? = 100 cm = 1 000 mm Số còn thiếu là mấy? → 10 |
| T1 | Điền số còn thiếu: 40 dm = ? Số còn thiếu là mấy? → 400 |
| T3 | Điền số còn thiếu: ? = 50 cm = 5 dm Số còn thiếu là mấy? → 500 |

#### meas-len-ladder — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Đức đo sợi chỉ rồi viết số đo bằng các đơn vị khác nhau: ? = 480 mm Số còn thiếu là mấy? → 48 |
| T2 | Bạn Hà đo tấm thảm rồi viết số đo bằng các đơn vị khác nhau: 3 m = 30 dm = ? Số còn thiếu là mấy? → 300 |
| T3 | Bạn Hà đo sợi chỉ rồi viết số đo bằng các đơn vị khác nhau: 800 mm = 80 cm = ? Số còn thiếu là mấy? → 8 |
| T2 | Bạn Hà đo sợi len rồi viết số đo bằng các đơn vị khác nhau: 3 m = 30 dm = ? Số còn thiếu là mấy? → 300 |
| T3 | Bạn Phong đo sợi chỉ rồi viết số đo bằng các đơn vị khác nhau: 800 mm = 80 cm = ? Số còn thiếu là mấy? → 8 |

#### meas-len-convert — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Điền số: 69 cm = ? mm Số cần điền là mấy? → 690 |
| T2 | Điền số: 480 dm = ? m Số cần điền là mấy? → 48 m |
| T3 | Điền số: 24 m = ? dm Số cần điền là mấy? → 240 dm |
| T1 | Điền số: 590 dm = ? m Số cần điền là mấy? → 59 |
| T3 | Điền số: 920 dm = ? m Số cần điền là mấy? → 92 m |

#### meas-len-convert — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Nam đo được sợi dây dài 820 cm. Hỏi sợi dây dài bao nhiêu đề-xi-mét? → 82 |
| T2 | Bạn Mai đo được sợi dây nhảy dài 26 dm. Hỏi sợi dây nhảy dài bao nhiêu xăng-ti-mét? → 260 cm |
| T3 | Bạn Linh đo được sợi dây dài 830 cm. Hỏi sợi dây dài bao nhiêu đề-xi-mét? → 83 dm |
| T2 | Bạn Bình đo được sợi dây dài 50 dm. Hỏi sợi dây dài bao nhiêu mét? → 5 m |
| T3 | Bạn Hùng đo được sợi dây dài 66 dm. Hỏi sợi dây dài bao nhiêu xăng-ti-mét? → 660 cm |

#### meas-len-convert-far — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Đo được: sợi chỉ dài 7 dm. Điền số: 7 dm = ? mm Số cần điền là mấy? → 700 |
| T2 | Đo được: sợi dây dài 600 cm. Điền số: 600 cm = ? m Số cần điền là mấy? → 6 m |
| T3 | Đo được: sợi dây dài 1000 cm. Điền số: 1000 cm = ? m Số cần điền là mấy? → 10 m |
| T1 | Đo được: sợi dây dài 9 m. Điền số: 9 m = ? cm Số cần điền là mấy? → 900 |
| T3 | Đo được: thước mét dài 1000 mm. Điền số: 1000 mm = ? m Số cần điền là mấy? → 1 m |

#### meas-len-convert-far — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Cô giáo đo sợi dây được 500 cm. Hỏi sợi dây dài bao nhiêu mét? → 5 |
| T2 | Cô giáo đo sợi dây nhảy được 3 m. Hỏi sợi dây nhảy dài bao nhiêu xăng-ti-mét? → 300 cm |
| T3 | Cô giáo đo sợi chỉ được 900 mm. Hỏi sợi chỉ dài bao nhiêu đề-xi-mét? → 9 dm |
| T2 | Cô giáo đo sợi chỉ được 3 dm. Hỏi sợi chỉ dài bao nhiêu mi-li-mét? → 300 mm |
| T3 | Cô giáo đo sợi chỉ được 900 mm. Hỏi sợi chỉ dài bao nhiêu đề-xi-mét? → 9 dm |

#### meas-len-compare — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | 20 cm ? 201 mm Chọn dấu đúng: → < |
| T2 | 915 mm ? 1 cm Chọn dấu đúng: → > |
| T3 | 943 mm ? 1 m Chọn dấu đúng: → < |
| T1 | 1 m ? 5 dm Chọn dấu đúng: → > |
| T3 | 179 mm ? 1 cm Chọn dấu đúng: → > |

#### meas-len-compare — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Thu và bạn Đức đo dải ruy băng của mình: bạn Thu đo được 1 m, bạn Đức đo được 9 dm. So sánh: 1 m ? 9 dm Chọn dấu đúng: → > |
| T2 | Bạn Mai và bạn Nam đo dải ruy băng của mình: bạn Mai đo được 94 cm, bạn Nam đo được 1 m. So sánh: 94 cm ? 1 m Chọn dấu đúng: → < |
| T3 | Bạn Linh và bạn Minh đo tấm vải của mình: bạn Linh đo được 1 m, bạn Minh đo được 10 dm. So sánh: 1 m ? 10 dm Chọn dấu đúng: → = |
| T2 | Bạn Vy và bạn Quân đo dải ruy băng của mình: bạn Vy đo được 1 m, bạn Quân đo được 5 dm. So sánh: 1 m ? 5 dm Chọn dấu đúng: → > |
| T3 | Bạn Vy và bạn Quân đo sợi chỉ của mình: bạn Vy đo được 881 mm, bạn Quân đo được 1 dm. So sánh: 881 mm ? 1 dm Chọn dấu đúng: → > |

#### meas-len-order — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Xếp từ bé đến lớn: 7 dm, 69 cm, 190 mm. Thứ tự đúng là: → 190 mm, 69 cm, 7 dm |
| T2 | Xếp từ bé đến lớn: 480 mm, 860 mm, 3 cm. Thứ tự đúng là: → 3 cm, 480 mm, 860 mm |
| T3 | Xếp từ bé đến lớn: 39 cm, 240 mm, 290 mm. Thứ tự đúng là: → 240 mm, 290 mm, 39 cm |
| T1 | Xếp từ bé đến lớn: 820 mm, 95 cm, 610 mm. Thứ tự đúng là: → 610 mm, 820 mm, 95 cm |
| T3 | Xếp từ bé đến lớn: 520 mm, 830 mm, 75 cm. Thứ tự đúng là: → 520 mm, 75 cm, 830 mm |

#### meas-len-order — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Phong đo ba đồ vật: sợi chỉ dài 500 mm, viên phấn dài 8 cm, thước kẻ dài 260 mm. Xếp các số đo từ bé đến lớn. Thứ tự đúng là: → 8 cm, 260 mm, 500 mm |
| T2 | Bạn Nam đo ba đồ vật: dải ruy băng dài 76 cm, cục tẩy dài 5 cm, sợi chỉ dài 320 mm. Xếp các số đo từ bé đến lớn. Thứ tự đúng là: → 5 cm, 320 mm, 76 cm |
| T3 | Bạn Hà đo ba đồ vật: cái ô dài 85 cm, thước kẻ dài 250 mm, sợi len dài 65 cm. Xếp các số đo từ bé đến lớn. Thứ tự đúng là: → 250 mm, 65 cm, 85 cm |
| T2 | Bạn Hà đo ba đồ vật: sợi len dài 92 cm, chiếc khăn quàng dài 88 cm, sợi chỉ dài 560 mm. Xếp các số đo từ bé đến lớn. Thứ tự đúng là: → 560 mm, 88 cm, 92 cm |
| T3 | Bạn Ngọc đo ba đồ vật: sợi len dài 80 cm, sợi chỉ dài 5 dm, thước kẻ dài 190 mm. Xếp các số đo từ bé đến lớn. Thứ tự đúng là: → 190 mm, 5 dm, 80 cm |

#### meas-len-choose-unit — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | cái gối dài khoảng 4. Đơn vị đúng là: → dm |
| T2 | cái đĩa dài khoảng 25. Đơn vị đúng là: → cm |
| T3 | bút sáp dài khoảng 11. Đơn vị đúng là: → cm |
| T1 | chiếc giày dài khoảng 22. Đơn vị đúng là: → cm |
| T3 | cái cây dài khoảng 10. Đơn vị đúng là: → m |

#### meas-len-choose-unit — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Tuấn đo bút chì được khoảng 17 nhưng quên ghi đơn vị. Đơn vị đúng là: → cm |
| T2 | Bạn Lan đo cái cốc được khoảng 9 nhưng quên ghi đơn vị. Đơn vị đúng là: → cm |
| T3 | Bạn Trang đo cái gối được khoảng 6 nhưng quên ghi đơn vị. Đơn vị đúng là: → dm |
| T2 | Bạn Hùng đo cây nến được khoảng 10 nhưng quên ghi đơn vị. Đơn vị đúng là: → cm |
| T3 | Bạn Trang đo đồng xu được khoảng 3 nhưng quên ghi đơn vị. Đơn vị đúng là: → cm |

#### meas-len-mixed — tình huống cũ

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Đổi: 2 cm 7 mm = ? mm Số cần điền là mấy? → 27 |
| T2 | Đổi: 16 dm = ? m ? dm Dạng hỗn hợp đúng là: → 1 m 6 dm |
| T3 | Đổi: 1 m 9 cm = ? cm Số cần điền là mấy? → 109 cm |
| T1 | Đổi: 4 dm 8 cm = ? cm Số cần điền là mấy? → 48 |
| T3 | Đổi: 9 cm 5 mm = ? mm Số cần điền là mấy? → 95 mm |

#### meas-len-mixed — tình huống mới

| Bậc | Câu (đề + bước → đáp án) |
|---|---|
| T1 | Bạn Ngọc đo được sợi chỉ dài 8 dm 5 cm. Hỏi sợi chỉ dài bao nhiêu xăng-ti-mét? → 85 |
| T2 | Bạn Hoa đo được sợi dây dài 13 dm. Viết số đo đó thành ? m ? dm. Dạng hỗn hợp đúng là: → 1 m 3 dm |
| T3 | Bạn Nam đo được dải ruy băng dài 98 cm. Viết số đo đó thành ? dm ? cm. Dạng hỗn hợp đúng là: → 9 dm 8 cm |
| T2 | Bạn Mai đo được sợi dây dài 13 dm. Viết số đo đó thành ? m ? dm. Dạng hỗn hợp đúng là: → 1 m 3 dm |
| T3 | Bạn Linh đo được sợi len dài 78 cm. Viết số đo đó thành ? dm ? cm. Dạng hỗn hợp đúng là: → 7 dm 8 cm |

### Probe

```ts
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { lengthItemForSkill } from '../../src/measurement/length-item-for-skill';
import { renderMeasurementPrompt as r } from '../../src/measurement/measurement-strings';
import type { ReasoningItem } from '../../src/reasoning/reasoning-types';

const SKILLS = [
  'meas-len-ladder',
  'meas-len-convert',
  'meas-len-convert-far',
  'meas-len-compare',
  'meas-len-order',
  'meas-len-choose-unit',
  'meas-len-mixed',
];
const OLD_T: SkillTier[] = [1, 2, 3, 1, 3];
const NEW_T: SkillTier[] = [1, 2, 3, 2, 3];
const isNew = (i: ReasoningItem) => i.story.key.endsWith('Story');

function line(i: ReasoningItem): string {
  const steps = i.steps.map((s) => {
    let ans = '';
    if (s.kind === 'number') ans = String(s.answer);
    if (s.kind === 'choice') ans = r(s.options.find((o) => o.correct)?.label ?? s.prompt);
    if (s.kind === 'order') ans = s.answer.map((k) => r(s.tiles[k] ?? s.prompt)).join(', ');
    return `${r(s.prompt)} → ${ans}`;
  });
  return `| T${i.tier} | ${r(i.story)} ${steps.join(' ')} |`;
}

it('samples', () => {
  setLanguage('vi');
  const out: string[] = [];
  for (const id of SKILLS) {
    for (const [label, tiers, want] of [
      ['cũ', OLD_T, false],
      ['mới', NEW_T, true],
    ] as const) {
      out.push(
        `\n#### ${id} — tình huống ${label}\n\n| Bậc | Câu (đề + bước → đáp án) |\n|---|---|`,
      );
      let seed = 500;
      for (const tier of tiers) {
        for (;;) {
          seed += 37;
          const item = lengthItemForSkill(id, mulberry32(seed), tier);
          if (isNew(item) === want) {
            out.push(line(item));
            break;
          }
        }
      }
    }
  }
  writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
});
```
