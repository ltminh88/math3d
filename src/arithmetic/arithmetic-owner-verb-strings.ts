// Story frames whose words depend on the collective that owns them. A shop, a
// supermarket, a warehouse or a fruit depot gets its goods in ("nhập thêm"),
// it does not buy them like a customer. A collective that needs more "cần có
// đủ" a number and is asked what it must buy or get in; a named child keeps
// "muốn có tất cả". Merged into the arithmetic strings table; the en mirror
// must carry exactly the same keys as vi.
export const arithmeticOwnerVerbStrings = {
  vi: {
    wpAddHaveRestock: '{name} có {a} {item}. {name} nhập thêm {b} {item}.',
    wpTwoStepAddRestock:
      '{name} có {a} {item}. {name} nhập thêm {b} {item}, rồi nhập thêm {c} {item}.',
    wpTwoStepLeftRestockSell:
      '{name} có {a} {item}. {name} nhập thêm {b} {item}, rồi bán đi {c} {item}.',
    wpTwoStepLeftRestockOut:
      '{name} có {a} {item}. {name} nhập thêm {b} {item}, rồi xuất đi {c} {item}.',
    wpStartUnknownAddRestock: '{name} nhập thêm {b} {item}, bây giờ có {c} {item}.',
    askAfterRestock: 'Sau khi nhập thêm, {name} có tất cả bao nhiêu {item}?',
    askAfterFirstRestock: 'Sau lần nhập thứ nhất, {name} có tất cả bao nhiêu {item}?',
    wpMissingAddendNeed: '{name} có {a} {item}. {name} cần có đủ {c} {item}.',
    askNeedBuy: 'Hỏi {name} cần mua thêm bao nhiêu {item}?',
    askNeedRestock: 'Hỏi {name} cần nhập thêm bao nhiêu {item}?',
    barModelPartRestock:
      '{name} có {a} {item}. Sau khi nhập thêm, {nameMid} có tất cả {total} {item}.',
    barModelTotalRestock: '{name} có {a} {item}. {name} nhập thêm {b} {item}.',
    barPartRestocked: 'Phần nhập thêm',
  },
  en: {
    wpAddHaveRestock: '{name} has {a} {item}. {name} gets {b} more {item}.',
    wpTwoStepAddRestock:
      '{name} has {a} {item}. {name} gets {b} more {item}, then gets {c} more {item}.',
    wpTwoStepLeftRestockSell:
      '{name} has {a} {item}. {name} gets {b} more {item}, then sells {c} {item}.',
    wpTwoStepLeftRestockOut:
      '{name} has {a} {item}. {name} gets {b} more {item}, then ships out {c} {item}.',
    wpStartUnknownAddRestock: '{name} got {b} more {item} and now has {c} {item}.',
    askAfterRestock: 'After new stock comes in, how many {item} does {name} have in all?',
    askAfterFirstRestock:
      'After the first stock comes in, how many {item} does {name} have in all?',
    wpMissingAddendNeed: '{name} has {a} {item}. {name} needs {c} {item} in all.',
    askNeedBuy: 'How many more {item} does {name} need to buy?',
    askNeedRestock: 'How many more {item} does {name} need to get?',
    barModelPartRestock:
      '{name} has {a} {item}. After new stock comes in, {nameMid} has {total} {item} in all.',
    barModelTotalRestock: '{name} has {a} {item}. {name} gets {b} more {item}.',
    barPartRestocked: 'The part brought in',
  },
} as const;
