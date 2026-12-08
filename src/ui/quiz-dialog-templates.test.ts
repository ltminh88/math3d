import { describe, expect, it } from 'vitest';
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { mulberry32 } from '../learning/seeded-rng';
import { createQuizPlanner } from '../quiz/learning-quiz-adapter';
import type { QuizMode } from '../quiz/question-types';
import { buildWordProblemQuestion } from '../quiz/quiz-word-problem-question';
import { quizBodyHtml } from './quiz-dialog-templates';

// The multiplication quiz body is in DOM parity: its markup must stay byte-identical (snapshot
// taken from the recovered template before the word-problem split).
function bodies(mode: QuizMode, seed: number, table: number): string[] {
  const planner = createQuizPlanner(mulberry32(seed));
  const out: string[] = [];
  for (let i = 0; i < 6; i++) {
    const view = { bridgeMode: mode === 'bridge', bridge: i, segments: BRIDGE_SEGMENTS };
    const q = planner.next({ mode, table, stats: {}, sessionNo: 1 });
    out.push(quizBodyHtml(q, view));
    out.push(quizBodyHtml({ ...q, review: true }, view));
  }
  return out;
}

describe('quiz dialog templates', () => {
  it('keeps the multiplication body byte-identical (bridge and practice, several seeds)', () => {
    const all = [1, 7, 42].flatMap((seed) => [
      ...bodies('bridge', seed, 0),
      ...bodies('practice', seed, 0),
      ...bodies('practice', seed, 7),
    ]);
    expect(all).toMatchSnapshot();
  });

  it('renders a word problem as story + question with the 3 numeric answers', () => {
    const q = buildWordProblemQuestion('wp-times-then-add', 6, {}, mulberry32(4));
    const view = { bridgeMode: true, bridge: 2, segments: BRIDGE_SEGMENTS };
    const html = quizBodyHtml(q, view);
    expect(html).toContain('ĐOẠN CẦU 3 / 6');
    expect(html).toContain(
      `Đội Mai chở được 6 viên đá. Đội Nam chở được nhiều gấp ${q.b} lần đội Mai.`,
    );
    expect(html).toContain('Hỏi cả hai đội chở được bao nhiêu viên đá?');
    expect(html.match(/class="answer"/g)).toHaveLength(3);
    for (const o of q.options) expect(html).toContain(`data-value="${o.value}"`);
    expect(html).not.toContain('class="equation"');
    const practice = quizBodyHtml(q, { ...view, bridgeMode: false });
    expect(practice).toContain('BÀI TOÁN CÓ LỜI VĂN');
  });

  it('renders each table form with the "?" in the right place (R188)', () => {
    const view = { bridgeMode: false, bridge: 0, segments: BRIDGE_SEGMENTS };
    const options = [
      { value: 3, label: '3' },
      { value: 4, label: '4' },
      { value: 12, label: '12' },
    ];
    const mul = (form: string, answer: number, nounIndex?: number) =>
      quizBodyHtml(
        {
          id: 'm3_4',
          factKey: 'mul:3x4',
          a: 3,
          b: 4,
          answer,
          c: 12,
          options,
          review: false,
          form: form as never,
          nounIndex,
        },
        view,
      );
    expect(mul('direct', 12)).toContain('3 <span>×</span> 4 <span>=</span> ?');
    expect(mul('find-factor-a', 3)).toContain('? <span>×</span> 4 <span>=</span> 12');
    expect(mul('find-factor-b', 4)).toContain('3 <span>×</span> ? <span>=</span> 12');
    expect(mul('div-link', 3)).toContain('12 <span>:</span> 4 <span>=</span> ?');
    expect(mul('count-on', 12)).toContain('3, 6, 9, ?');
    const whichFactMul = quizBodyHtml(
      {
        id: 'm3_8',
        factKey: 'mul:3x8',
        a: 3,
        b: 8,
        answer: 24,
        c: 24,
        options: [
          { value: 24, label: '3 × 8' },
          { value: 18, label: '3 × 6' },
          { value: 21, label: '3 × 7' },
        ],
        review: false,
        form: 'which-fact',
      },
      view,
    );
    expect(whichFactMul).toContain('Phép tính nào có kết quả bằng 24?');
    expect(whichFactMul).toContain('CHỌN PHÉP TÍNH');
    expect(whichFactMul).not.toContain('class="equation"');
    const compareSignMul = quizBodyHtml(
      {
        id: 'm6_4',
        factKey: 'mul:6x4',
        a: 6,
        b: 4,
        answer: 1,
        c: 24,
        options: [
          { value: 1, label: '<' },
          { value: 2, label: '=' },
          { value: 3, label: '>' },
        ],
        review: false,
        form: 'compare-sign',
        compareTo: 25,
      },
      view,
    );
    expect(compareSignMul).toContain('Điền dấu thích hợp: 6 × 4 ☐ 25');
    expect(compareSignMul).toContain('ĐIỀN DẤU');
    expect(compareSignMul).not.toContain('class="equation"');
    const groupsMul = mul('groups', 12, 0);
    expect(groupsMul).toContain('Có 4 nhóm, mỗi nhóm 3 🍎 quả táo.');
    expect(groupsMul).toContain('Có tất cả bao nhiêu?');
    expect(groupsMul).toContain('ĐẾM THEO NHÓM');
    expect(groupsMul).not.toContain('class="equation"');
    const div = (form: string, answer: number) =>
      quizBodyHtml(
        {
          id: 'd12_3',
          factKey: 'div:12/3',
          a: 12,
          b: 3,
          answer,
          c: 12,
          options,
          review: false,
          form: form as never,
        },
        view,
      );
    expect(div('direct', 4)).toContain('12 <span>:</span> 3 <span>=</span> ?');
    expect(div('find-factor-a', 4)).toContain('? <span>×</span> 3 <span>=</span> 12');
    expect(div('find-factor-b', 3)).toContain('4 <span>×</span> ? <span>=</span> 12');
    expect(div('div-link', 12)).toContain('? <span>:</span> 3 <span>=</span> 4');
    const groupsDiv = quizBodyHtml(
      {
        id: 'd12_3',
        factKey: 'div:12/3',
        a: 12,
        b: 3,
        answer: 4,
        c: 12,
        options,
        review: false,
        form: 'groups',
        nounIndex: 0,
      },
      view,
    );
    expect(groupsDiv).toContain('Có 12 🍎 quả táo, chia đều vào 3 nhóm.');
    expect(groupsDiv).toContain('Mỗi nhóm có bao nhiêu?');
  });
});
