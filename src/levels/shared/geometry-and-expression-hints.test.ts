// The third hint of every geometry question used to be one sentence ("Chỉ tay vào từng điểm, từng
// cạnh…"), also when the child had to add lengths or halve a diameter, and "brackets first" was
// all the help for finding a missing sign or the expression that fits a story. Each form of the
// questions now names the next thing to do with what is on screen, in both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { skillEntry } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { renderPromptFor } from '../../practice/family-prompt-registry';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { ARITHMETIC_HINT_STRINGS } from './arithmetic-hint-strings';
import { EXPRESSION_HINT_STRINGS } from './expression-hint-strings';
import { GEOMETRY_HINT_STRINGS } from './geometry-hint-strings';
import { numberHintTable } from './number-hint-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const GEOMETRY = [
  'geo-midpoint',
  'geo-midpoint-length',
  'geo-radius-diameter',
  'geo-polyline-length',
  'geo-collinear',
  'geo-right-angle',
  'geo-count-right-angles',
  'geo-shape-classify',
  'geo-shape-count',
  'geo-solid-identify',
  'geo-solid-parts',
];
const EXPRESSIONS = ['expr-brackets', 'expr-order', 'expr-choose-sign', 'expr-from-story'];
const TIERS: readonly SkillTier[] = [1, 2, 3];

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 300 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

/** The hint without the step's own calculation, which may follow it: "… Bước này: 48 : 6 = ?". */
const sentence = (item: PracticeItem, rung: 2 | 3, index: number): string =>
  reasoningHint(item, rung, index).replace(/ (Bước này|This step):.*$/, '');

/** One line per form of question, "story/prompt"; the stories of one shape share a name. */
const formOf = (item: PracticeItem, index: number) =>
  `${item.story.key.replace(/^(chooseSignTwoStory|chooseSignStory|polyText).+/, '$1*')}/${
    playableSteps(item)[index]?.prompt.key
  }`;

/** Every hint each form shows at `rung`; a form with two different hints has two lines. */
function hintsByForm(ids: readonly string[], rung: 2 | 3): Record<string, string> {
  const seen: Record<string, Set<string>> = {};
  for (const id of ids)
    for (const item of items(id))
      for (const index of playableSteps(item).keys()) {
        const form = formOf(item, index);
        seen[form] ??= new Set();
        seen[form].add(sentence(item, rung, index));
      }
  return Object.fromEntries(
    Object.entries(seen).map(([form, texts]) => [form, [...texts].join(' | ')]),
  );
}

/** "sentence → its forms" turned into "form → its sentence", as hintsByForm gives it. */
const byForm = (table: Readonly<Record<string, readonly string[]>>): Record<string, string> =>
  Object.fromEntries(Object.entries(table).flatMap(([text, forms]) => forms.map((f) => [f, text])));

afterEach(() => setLanguage('vi'));

describe('the third hint of a geometry question', () => {
  it('names the next thing to do for that form of question', () => {
    expect(hintsByForm(GEOMETRY, 3)).toEqual(
      byForm({
        'Trung điểm chia AB thành hai phần bằng nhau, nên lấy AB chia đôi nhé.': [
          'midFind/askAM',
          'midHalf/askAM',
          'midCheck/fixMid',
        ],
        'AB gồm hai phần, phần nào cũng dài bằng AM, nên lấy AM gấp đôi lên nhé.': [
          'midDouble/askAB',
        ],
        'So sánh AM với MB: hai đoạn đó có dài bằng nhau không?': ['midCheck/isItTrue'],
        'Đoạn AB bớt đi đoạn AM thì còn đoạn MB, nên làm phép trừ nhé.': ['midPart/askMB'],
        'Đoạn AM nối với đoạn MB thành đoạn AB, nên làm phép cộng nhé.': ['midSum/askAB'],
        'Đường kính gồm hai bán kính, nên lấy đường kính chia đôi nhé.': [
          'circleD/askR',
          'circleInSquareS/askR',
        ],
        'Đường kính gồm hai bán kính, nên lấy bán kính gấp đôi lên nhé.': [
          'circleR/askD',
          'circleRow/askD',
        ],
        'Vẽ thử một đường kính nằm ngang, rồi so với cạnh dưới của hình vuông nhé.': [
          'circleInSquareS/askD',
        ],
        'Cạnh hình vuông dài bằng đường kính, mà đường kính gồm hai bán kính.': [
          'circleInSquareR/askSquareSide',
        ],
        'Lấy đường kính vừa tính nhân với số hình tròn trong hàng nhé.': ['circleRow/askRow'],
        'Cộng độ dài các đoạn lại, rồi đếm xem đã cộng đủ số đoạn chưa nhé.': [
          'polyText*/askPolyLen',
          'polyScene/askPolyLen',
        ],
        'Các đoạn dài bằng nhau, nên lấy độ dài một đoạn nhân với số đoạn nhé.': [
          'polyEqual/askPolyLen',
        ],
        'Đổi các đoạn xăng-ti-mét ra mi-li-mét trước, rồi mới cộng tất cả lại nhé.': [
          'polyMixed/askPolyLenMm',
        ],
        'Tính độ dài từng đường trước, rồi so sánh hai số vừa tính nhé.': [
          'polyCompare/askPolyLonger',
        ],
        'Đặt mép thước qua hai điểm, xem điểm còn lại có nằm trên mép thước không.': [
          'colCheckLook/isItTrue',
          'colGrassCheck/isItTrue',
        ],
        'Thử từng đáp án: đặt thước qua hai điểm, xem điểm thứ ba có nằm trên mép không.': [
          'colPickLook/askColPick',
          'colGrassPick/askColGrassPick',
        ],
        'Thử lần lượt từng bộ ba, ghi lại bộ nào thẳng hàng để không đếm lặp nhé.': [
          'colCountLook/askColCount',
          'colGrassCount/askColGrassCount',
        ],
        'Không có ê-ke thì dùng góc tờ giấy, đặt vào từng góc xem có khít không nhé.': [
          'rightAngle/pickRightAngle',
          'rightAngle/pickAllRightAngles',
          'rightAngleObjects/pickRightAngle',
          'rightAngleObjects/pickAllRightAngles',
        ],
        'Đi một vòng quanh hình, thử từng góc một, gặp góc vuông thì đếm nhé.': [
          'countRight/askRightCount',
          'countRightClaim/askRightCount',
        ],
        'Tự đếm các góc vuông trước, rồi so với số bạn ấy nói nhé.': ['countRightClaim/isItTrue'],
        'Đếm góc vuông của từng hình, ghi ra giấy, rồi chọn hình có nhiều nhất nhé.': [
          'mostRight/pickMostRight',
        ],
        'Đếm số cạnh của từng hình. Hình to hay nhỏ, thẳng hay nghiêng đều được.': [
          'classify/pickOne_triangle',
          'classify/pickAll_triangle',
          'classify/pickOne_quad',
          'classify/pickAll_quad',
        ],
        'Xem các góc trước. Có đủ bốn góc vuông rồi mới so độ dài các cạnh nhé.': [
          'classify/pickOne_rect',
          'classify/pickAll_rect',
          'classify/pickOne_square',
          'classify/pickAll_square',
        ],
        'Tìm cạnh nằm đối diện với cạnh đang hỏi: hai cạnh đó dài bằng nhau.': [
          'rectOpposite/askSideCD',
          'rectOpposite/askSideDA',
        ],
        'Chú kiến đi hết cả bốn cạnh, nên cộng độ dài bốn cạnh lại nhé.': [
          'rectOpposite/askAntWalk',
        ],
        'Nhìn hai đầu của từng đoạn: có phải là hai đỉnh liền nhau không?': ['sideLook/askSideOf'],
        'Tìm từng điểm trên hình, xem điểm nào nằm đúng ở góc của hình nhé.': [
          'vertexLook/askVertexOf',
        ],
        'Đánh số các hình nhỏ để đếm, rồi thử ghép những hình nhỏ cạnh nhau nhé.': [
          'countShapes/askCountRect',
          'countShapes/askCountTri',
        ],
        'Đếm số hình đã có trước, rồi lấy số hình bạn ấy muốn trừ đi số đó nhé.': [
          'countMoreRect/askMoreRect',
          'countMoreTri/askMoreTri',
        ],
        'Đọc số đo các cạnh của khối: tất cả bằng nhau hay có số khác?': ['solidName/askSolidName'],
        'Đọc số đo các cạnh của từng khối: chúng bằng nhau hết hay có số khác?': [
          'pickCubes/pickAllCubes',
          'roundSolids/pickSolid_cube',
          'roundSolids/pickSolid_box',
        ],
        'Khối nào đặt đứng thì vững, mà đặt nằm xuống thì lăn được?': [
          'roundSolids/pickSolid_cylinder',
          'roundSolids/pickAllSolid_cylinder',
        ],
        'Tưởng tượng đẩy nhẹ từng khối: khối nào lăn được về mọi phía?': [
          'roundSolids/pickSolid_sphere',
          'roundSolids/pickAllSolid_sphere',
        ],
        'Đếm theo cặp nhé: trên và dưới, trước và sau, bên trái và bên phải.': [
          'decor/askFaces',
          'partsBox/askFaces',
          'partsCube/askFaces',
        ],
        'Đếm các cạnh quanh mặt trên, quanh mặt dưới, rồi các cạnh đứng nhé.': [
          'decor/askEdges',
          'partsBox/askEdges',
          'partsCube/askEdges',
        ],
        'Đếm các đỉnh ở mặt trên trước, rồi đếm tiếp các đỉnh ở mặt dưới nhé.': [
          'decor/askVertices',
          'partsBox/askVertices',
          'partsCube/askVertices',
        ],
        'Lấy số hoa ở một chỗ nhân với số vừa đếm được ở bước trước nhé.': ['decor/askDecorTotal'],
      }),
    );
  });

  it('comes after a rule about what the step asks, also when that is no longer the picture', () => {
    const rules = hintsByForm(['geo-radius-diameter', 'geo-polyline-length', 'geo-solid-parts'], 2);
    expect(rules['circleRow/askRow']).toBe(
      'Các hình tròn xếp sát nhau, nên cả hàng dài bằng các đường kính nối lại.',
    );
    expect(rules['polyMixed/askPolyLenMm']).toBe(
      'Muốn cộng thì phải cùng đơn vị. Mỗi xăng-ti-mét bằng mười mi-li-mét.',
    );
    expect(rules['decor/askDecorTotal']).toBe(
      'Chỗ nào cũng gắn số hoa như nhau, có mấy chỗ thì gấp lên bấy nhiêu lần.',
    );
    // The first step of the same items keeps the definition it had.
    expect(rules['circleRow/askD']).toBe(rules['circleR/askD']);
    expect(rules['decor/askEdges']).toBe(rules['partsCube/askEdges']);
  });
});

describe('the hints of a written calculation', () => {
  const rule = 'Có ngoặc thì tính trong ngoặc trước. Nhân, chia trước; cộng, trừ sau.';
  const work = 'Tính phần làm trước rồi viết kết quả vào. Sau đó tính tiếp từ trái sang phải.';

  it('the second hint fits what is asked; working a value out keeps the order rule', () => {
    expect(hintsByForm(EXPRESSIONS, 2)).toEqual(
      byForm({
        'Hai số nào cộng lại được số tròn chục thì tính trước cho nhanh. | Hai số nào nhân lại được số tròn chục thì tính trước cho nhanh.':
          ['convenientCalc/askConvenientWay'],
        'Việc nào phải làm trước? Nếu đó là cộng hay trừ thì nằm trong ngoặc.': [
          'exprBracketsStoryMul/pickExpr',
          'exprBracketsStoryDiv/pickExpr',
          'exprBracketsStorySub/pickExpr',
          'exprBracketsStoryMulSub/pickExpr',
          'exprStoryShare/pickExpr',
          'exprStoryShareFriends/pickExpr',
        ],
        'Đọc lại đề theo thứ tự: mua về bao nhiêu, rồi ăn mất bao nhiêu.': [
          'exprStoryBox/pickExpr',
          'exprStoryEat/pickExpr',
        ],
        'Còn lại là số mua về bớt đi số đã ăn.': [
          'exprStoryBox/askLeftOver',
          'exprStoryEat/askLeftOver',
        ],
        'Gộp lại rồi mới chia đều, nên phải cộng trước, chia sau.': [
          'exprStoryShare/askEach',
          'exprStoryShareFriends/askEachFriend',
        ],
        'Kết quả lớn hơn số đầu thì thử cộng, nhân. Bé hơn thì thử trừ, chia.': [
          'chooseSign/askSign',
        ],
        'Đọc lại đề xem chuyện gì xảy ra: thêm vào, bớt đi, gấp lên hay chia đều?': [
          'chooseSignStory*/askSign',
        ],
        'Nhớ nhé: nhân, chia tính trước; cộng, trừ tính sau, dù đứng ở chỗ nào.': [
          'chooseSignTwo/askSignFirst',
          'chooseSignTwo/askSignSecond',
        ],
        'Tìm trong đề hai số ở hai bên dấu ? này, xem chuyện gì xảy ra với chúng.': [
          'chooseSignTwoStory*/askSignFirst',
          'chooseSignTwoStory*/askSignSecond',
        ],
        [rule]: [
          'convenientCalc/askValue',
          'exprBracketsStoryMul/askValue',
          'exprBracketsStoryDiv/askValue',
          'exprBracketsStorySub/askValue',
          'exprBracketsStoryMulSub/askValue',
          'exprValue/askPart',
          'exprValue/askValue',
          'exprCheck/askRightWrong',
          'exprCheck/fixEq',
          'compareExpr/askCompareExpr',
          'exprFilterStory/exprFilterGreater',
          'exprFilterStory/exprFilterSmaller',
          'exprStoryBox/askPart',
          'exprStoryEat/askPart',
        ],
      }),
    );
  });

  it('the third hint names the next step of that question', () => {
    expect(hintsByForm(EXPRESSIONS, 3)).toEqual(
      byForm({
        'Thử cộng từng cặp số: cặp nào ra số tròn chục thì nằm trong ngoặc nhé. | Thử nhân từng cặp số: cặp nào ra số tròn chục thì nằm trong ngoặc nhé.':
          ['convenientCalc/askConvenientWay'],
        'Tính số bi trong một hộp trước, rồi nhân với số hộp. Tìm phép tính như thế.': [
          'exprBracketsStoryMul/pickExpr',
        ],
        'Gộp số kẹo của hai bạn trước, rồi mới chia đều. Tìm phép tính như thế.': [
          'exprBracketsStoryDiv/pickExpr',
        ],
        'Tính số kẹo đã cho hai người trước, rồi lấy số kẹo lúc đầu trừ đi số đó.': [
          'exprBracketsStorySub/pickExpr',
        ],
        'Tính số bi một hộp, nhân với số hộp, rồi bớt số đã cho. Tìm phép tính đó.': [
          'exprBracketsStoryMulSub/pickExpr',
        ],
        'Tính tất cả số mua về trước, rồi bớt số đã ăn. Tìm phép tính như thế.': [
          'exprStoryBox/pickExpr',
          'exprStoryEat/pickExpr',
        ],
        'Chưa nhớ thì đếm thêm từng nhóm bằng nhau, đủ số nhóm thì dừng nhé.': [
          'exprStoryBox/askPart',
          'exprStoryEat/askPart',
        ],
        'Tính tất cả số mua về trước, rồi lấy số đó trừ đi số đã ăn nhé.': [
          'exprStoryBox/askLeftOver',
          'exprStoryEat/askLeftOver',
        ],
        'Gộp cả hai lại trước, rồi mới chia đều. Tìm phép tính như thế.': [
          'exprStoryShare/pickExpr',
          'exprStoryShareFriends/pickExpr',
        ],
        'Cộng hai số lại trước, rồi lấy tổng vừa tính đem chia đều nhé.': [
          'exprStoryShare/askEach',
          'exprStoryShareFriends/askEachFriend',
        ],
        'Thử từng dấu vào chỗ dấu ?, tính xem dấu nào cho đúng kết quả nhé.': [
          'chooseSign/askSign',
          'chooseSignStory*/askSign',
        ],
        'Thử một cặp dấu rồi tính lại từ đầu. Chưa đúng thì đổi từng dấu một nhé.': [
          'chooseSignTwo/askSignFirst',
          'chooseSignTwo/askSignSecond',
        ],
        'Thêm là cộng, cho đi là trừ, gộp phần bằng nhau là nhân, chia đều là chia.': [
          'chooseSignTwoStory*/askSignFirst',
          'chooseSignTwoStory*/askSignSecond',
        ],
        'Tính từng bên ra một số trước, rồi so sánh hai số đó nhé.': ['compareExpr/askCompareExpr'],
        'Tự tính lại theo đúng thứ tự, rồi so với kết quả của bạn ấy nhé.': [
          'exprCheck/askRightWrong',
        ],
        'Tính từng biểu thức, ghi kết quả ra giấy, rồi so từng số với số đề cho.': [
          'exprFilterStory/exprFilterGreater',
          'exprFilterStory/exprFilterSmaller',
        ],
        [work]: [
          'convenientCalc/askValue',
          'exprBracketsStoryMul/askValue',
          'exprBracketsStoryDiv/askValue',
          'exprBracketsStorySub/askValue',
          'exprBracketsStoryMulSub/askValue',
          'exprValue/askPart',
          'exprValue/askValue',
          'exprCheck/fixEq',
        ],
      }),
    );
  });

  it('adding or multiplying: the quick way speaks of the sign on screen', () => {
    for (const item of items('expr-brackets')) {
      if (item.story.key !== 'convenientCalc') continue;
      const sum = String(item.story.params?.text).includes('+');
      expect(reasoningHint(item, 2, 0)).toContain(sum ? 'cộng lại' : 'nhân lại');
      expect(reasoningHint(item, 3, 0)).toContain(sum ? 'Thử cộng' : 'Thử nhân');
    }
  });
});

describe('the new hint sentences', () => {
  const tables = [GEOMETRY_HINT_STRINGS, EXPRESSION_HINT_STRINGS];

  it('stay short, use no digit of their own and name one sign only with the other three', () => {
    const wrong: string[] = [];
    for (const table of tables)
      for (const text of [...Object.values(table.vi), ...Object.values(table.en)]) {
        if (text.length > 79) wrong.push(`${text.length} letters: ${text}`);
        if (/\d/.test(text)) wrong.push(`digit: ${text}`);
        const signs = ['+', '−', '×', ':'].filter((s) =>
          new RegExp(`(^| )\\${s}( |[.,]|$)`).test(text),
        );
        if (signs.length % 4 !== 0) wrong.push(`only ${signs.join(' ')}: ${text}`);
      }
    expect(wrong).toEqual([]);
  });

  it('live in one table only', () => {
    const keys = tables.flatMap((table) => Object.keys(table.vi));
    expect(new Set(keys).size).toBe(keys.length);
    const elsewhere = (key: string) =>
      key in ARITHMETIC_HINT_STRINGS.vi ||
      key in numberHintTable.vi ||
      trr(key as never) !== `reasoningRound.${key}`;
    expect(keys.filter(elsewhere)).toEqual([]);
  });

  it('are all met by some question, and never state the answer of the step they stand under', () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const fresh = new Set<string>(tables.flatMap((table) => Object.values(table[lang])));
      const met = new Set<string>();
      for (const id of [...GEOMETRY, ...EXPRESSIONS]) {
        const render = renderPromptFor(skillEntry(id)?.family);
        for (const item of items(id))
          playableSteps(item).forEach((step, index) => {
            const texts = ([2, 3] as const).map((rung) => sentence(item, rung, index));
            const own = texts.filter((text) => fresh.has(text));
            for (const text of own) met.add(text);
            const answers =
              step.kind === 'number'
                ? [String(step.answer)]
                : step.kind === 'choice'
                  ? step.options.filter((o) => o.correct).map((o) => render(o.label))
                  : [];
            for (const answer of answers) {
              // A shape's letter card ("A") or a sign cannot be told from the words of a sentence.
              if (!/\d/.test(answer) && answer.length < 2) continue;
              checked++;
              for (const text of own)
                if (` ${text} `.includes(` ${answer} `))
                  wrong.push(`${lang} ${id} says ${answer}: ${text}`);
            }
          });
      }
      for (const text of fresh) if (!met.has(text)) wrong.push(`${lang} never shown: ${text}`);
    }
    expect(checked).toBeGreaterThan(10_000);
    expect([...new Set(wrong)].slice(0, 8)).toEqual([]);
  });
});
