// Comparing numbers up to 1000, two-digit times one-digit, reading a fraction, reading one cell
// of a table and the shopping stories once showed the neutral hint sentences ("Xem kĩ lại từng
// chữ, từng số…"). Each form of their questions now gets a rule (rung 2) and a next step
// (rung 3) that fit the words and the numbers on screen, in both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { skillEntry } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { renderPromptFor } from '../../practice/family-prompt-registry';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const SKILLS = ['num-compare-1000', 'mul-2d-1d', 'fraction-read', 'money-wp', 'table-read'];
const TIERS: readonly SkillTier[] = [1, 2, 3];

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 200 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

const render = (item: PracticeItem) => renderPromptFor(skillEntry(item.skillId)?.family);

/** Every distinct pair of hints on the steps that `wanted` picks, so a stray form shows up. */
function pairsOf(id: string, wanted: (ask: string, story: string, expr: string) => boolean) {
  const seen = new Set<string>();
  for (const item of items(id))
    playableSteps(item).forEach((step, index) => {
      if (wanted(step.prompt.key, item.story.key, String(item.story.params?.expr ?? '')))
        seen.add([2, 3].map((rung) => reasoningHint(item, rung, index)).join(' | '));
    });
  return [...seen];
}

/** The answer as the child reads it: a number, or the words and signs of the right option. */
function answerTexts(item: PracticeItem, index: number): string[] {
  const step = playableSteps(item)[index];
  if (step?.kind === 'number') return [String(step.answer)];
  if (step?.kind !== 'choice') return [];
  return step.options.filter((o) => o.correct).map((o) => render(item)(o.label));
}

afterEach(() => setLanguage('vi'));

describe('hints for reading, comparing and buying', () => {
  it('two numbers are compared place by place, a sum is worked out first', () => {
    expect(pairsOf('num-compare-1000', (_, story) => !story.endsWith('Expr'))).toEqual([
      'Số nhiều chữ số hơn thì lớn hơn. Bằng nhau thì so từ hàng cao nhất. | ' +
        'Gặp hàng đầu tiên khác nhau: chữ số nào lớn hơn thì số đó lớn hơn.',
    ]);
    expect(pairsOf('num-compare-1000', (_, story) => story.endsWith('Expr'))).toEqual([
      'Tính tổng ở một bên thành một số trước đã nhé. | ' +
        'Gặp hàng đầu tiên khác nhau: chữ số nào lớn hơn thì số đó lớn hơn.',
    ]);
  });

  it('a product is set out from the ones; a missing number is divided, a missing digit tried', () => {
    expect(pairsOf('mul-2d-1d', (ask) => ask === 'askProduct')).toEqual([
      'Đặt tính nhân: nhân lần lượt từ hàng đơn vị, có nhớ thì nhớ sang trái. | ' +
        'Nhân chữ số hàng đơn vị trước. Nhớ bao nhiêu cộng vào hàng sau nhé.',
    ]);
    // "□ × 2 = 66" is 66 : 2, which the child can do.
    expect(pairsOf('mul-2d-1d', (_, __, expr) => expr.startsWith('□'))).toEqual([
      'Muốn tìm thừa số, lấy tích chia cho thừa số kia. | ' +
        'Thử lại nhé: điền số vừa tìm vào ô trống, xem hai bên có bằng nhau không.',
    ]);
    // "22 × □ = 88" would be 88 : 22: dividing by a two-digit number is not taught yet.
    expect(pairsOf('mul-2d-1d', (_, __, expr) => expr.includes('× □'))).toEqual([
      'Ô trống chỉ là một chữ số. Số đã cho nhân với mấy thì ra tích? | ' +
        'Thử lần lượt từng chữ số từ bé đến lớn, nhân xong thì so với tích nhé.',
    ]);
  });

  it('a fraction is read before and after its slash, as it stands on screen', () => {
    const symbol = items('fraction-read').find(
      (item) => playableSteps(item)[0]?.prompt.key === 'frac',
    ) as PracticeItem;
    expect(render(symbol)(playableSteps(symbol)[0]?.prompt as never)).toMatch(/^1\/\d$/);
    expect(pairsOf('fraction-read', (ask) => ask === 'frac')).toEqual([
      'Đọc số trước dấu gạch, rồi đọc “phần”, rồi đọc số sau dấu gạch. | ' +
        'Số sau dấu gạch cho biết chia thành mấy phần. Câu nào nói đúng số phần đó?',
    ]);
    expect(pairsOf('fraction-read', (ask) => ask.startsWith('word_'))).toEqual([
      '“Một phần mấy” là chia đều thành mấy phần, rồi lấy ra một phần. | ' +
        'Số phần lấy ra đứng trước dấu gạch, số phần chia đều đứng sau nhé.',
    ]);
  });

  it('a table with one row of numbers asks for the column, two rows for the row first', () => {
    expect(pairsOf('table-read', (ask) => ask === 'askTableCell')).toEqual([
      'Tên các cột nằm ở hàng trên cùng. Tìm đúng tên có trong câu hỏi nhé. | ' +
        'Đặt ngón tay vào tên cột đó, kéo thẳng xuống rồi đọc số.',
    ]);
    expect(pairsOf('table-read', (ask) => ask === 'askTableCellRow')).toEqual([
      'Bảng có hai hàng số. Tìm đúng hàng trước, rồi tìm đúng cột nhé. | ' +
        'Một ngón ở tên hàng, một ngón ở tên cột. Đọc số ở chỗ hai ngón gặp nhau.',
    ]);
  });

  it('one kind of thing is price times how many, two kinds are added at the end', () => {
    const total = (kinds: 'one' | 'two') =>
      pairsOf(
        'money-wp',
        (ask, story) => ask === 'askWpTotal' && /Two|Gift/.test(story) === (kinds === 'two'),
      );
    expect(total('one')).toEqual([
      'Mua mấy món giống nhau thì tiền gấp bấy nhiêu lần giá một món. | ' +
        'Lấy giá một món nhân với số món nhé.',
    ]);
    expect(total('two')).toEqual([
      'Có hai loại đồ. Tính tiền loại thứ nhất, rồi tính tiền loại thứ hai. | ' +
        'Mỗi loại: lấy giá một món nhân với số món. Rồi cộng hai số tiền lại nhé.',
    ]);
  });

  it('saving speaks of days, and the money left starts from the money at first', () => {
    expect(pairsOf('money-wp', (ask) => ask === 'askSaveTotal')).toEqual([
      'Ngày nào cũng bỏ vào số tiền như nhau. Mấy ngày thì gấp lên bấy nhiêu lần. | ' +
        'Lấy số tiền bỏ vào một ngày nhân với số ngày nhé.',
    ]);
    expect(pairsOf('money-wp', (ask) => ask === 'askWpLeft')).toEqual([
      'Tiền còn lại là tiền lúc đầu bớt đi tiền phải trả. | ' +
        'Lấy số tiền lúc đầu trừ đi số tiền vừa tính ở bước trước nhé.',
    ]);
  });

  it('no question shows a neutral sentence, a raw key, its answer or a line too long', () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const neutral = [trr('lookAny'), trr('planAny')];
      for (const id of SKILLS)
        for (const item of items(id))
          for (const index of playableSteps(item).keys())
            for (const rung of [2, 3]) {
              checked++;
              const text = reasoningHint(item, rung, index);
              const where = `${lang} ${id} ${item.story.key} rung ${rung}: ${text}`;
              if (neutral.includes(text)) wrong.push(`neutral, ${where}`);
              if (!text.includes(' ')) wrong.push(`raw key, ${where}`);
              if (text.length > 79) wrong.push(`${text.length} letters, ${where}`);
              for (const answer of answerTexts(item, index))
                if (` ${text.toLowerCase()} `.includes(` ${answer.toLowerCase()} `))
                  wrong.push(`says ${answer}, ${where}`);
            }
    }
    expect(checked).toBeGreaterThan(10_000);
    expect([...new Set(wrong)].slice(0, 8)).toEqual([]);
  });
});
