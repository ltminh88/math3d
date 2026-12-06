// Arithmetic extra strings (M2, question variety): second situations for the
// mul/div word problems. Merged into the arithmetic strings table; the en mirror
// must carry exactly the same keys as vi.
export const arithmeticExtraStrings = {
  vi: {
    // R328 B2: "xếp các {item}" — the bare "xếp {item}" reads as one item.
    wpMulRows: '{name} xếp các {item} thành {n} hàng, mỗi hàng có {per} {item}.',
    wpDivPlates: '{name} có {a} {item}. {name} chia đều vào {b} đĩa.',
    askEachPlate: 'Hỏi mỗi đĩa có bao nhiêu {item}?',
    // R328 B1: the groups form packs into bags with a capacity — a round-up
    // into "groups" reads wrong (the last group holds only the remainder).
    // "Chia hết" also reads as "divisible by", so it is gone entirely.
    wpDivGroups: '{name} có {a} {item}. {name} xếp vào các túi, mỗi túi đựng được {b} {item}.',
    askGroups: 'Hỏi cần ít nhất bao nhiêu túi để đựng hết?',
    askFullGroups: 'Hỏi đựng đầy được bao nhiêu túi?',
  },
  en: {
    wpMulRows: '{name} lines up {item} in {n} rows, with {per} {item} in each row.',
    wpDivPlates: '{name} has {a} {item}. {name} shares them equally among {b} plates.',
    askEachPlate: 'How many {item} are on each plate?',
    wpDivGroups:
      '{name} has {a} {item}. {name} packs them into bags, with {b} {item} in each bag.',
    askGroups: 'How many bags are needed at least to hold them all?',
    askFullGroups: 'How many bags are filled completely?',
  },
};
