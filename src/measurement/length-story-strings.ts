// Texts of the second length situation (question-variety M4): a child or the
// teacher measures a real object (length-objects.ts) instead of a bare
// "Điền số". Spread into LENGTH_VI / LENGTH_EN (length-strings.ts).
export const LENGTH_STORY_VI = {
  lenLadderStory: 'Bạn {who} đo {item} rồi viết số đo bằng các đơn vị khác nhau: {chain}',
  lenConvertStory: 'Bạn {who} đo được {item} dài {n} {from}.',
  lenConvertFarStory: 'Cô giáo đo {item} được {n} {from}.',
  lenCompareStory:
    'Bạn {p} và bạn {q} đo {item} của mình: bạn {p} đo được {a} {ua}, bạn {q} đo được {b} {ub}. So sánh: {a} {ua} ? {b} {ub}',
  lenOrderStory:
    'Bạn {who} đo ba đồ vật: {x} dài {a}, {y} dài {b}, {z} dài {c}. Xếp các số đo từ bé đến lớn.',
  lenChooseStory: 'Bạn {who} đo {item} được khoảng {n} nhưng quên ghi đơn vị.',
  lenMixedToSingleStory: 'Bạn {who} đo được {item} dài {a} {ua} {b} {ub}.',
  askLenHowLongIn: 'Hỏi {item} dài bao nhiêu {toWord}?',
  lenMixedFromSingleStory:
    'Bạn {who} đo được {item} dài {n} {from}. Viết số đo đó thành ? {to} ? {to2}.',
  rulerOwnCm: 'Bạn {who} muốn biết {item} dài bao nhiêu nên đặt nó sát vạch 0 của thước kẻ.',
  rulerOwnMm:
    'Bạn {who} muốn biết {item} dài bao nhiêu nên đặt nó sát vạch 0 của thước kẻ. Mỗi vạch nhỏ là 1 mm.',
  rulerOwnShift: 'Bạn {who} đặt {item} lên thước kẻ nhưng không đặt ở vạch 0. Xem kĩ cả hai đầu.',
  rulerOwnChoose: 'Bạn {who} đo {item} bằng thước kẻ. Nhìn kĩ cả hai đầu rồi chọn độ dài đúng.',
  compareCmMmKids: 'Bạn {p} đo {x} được {a} cm, bạn {q} đo {y} được {b} mm.',
  diffCmMmKids: 'Bạn {p} đo {x} được {a} cm, bạn {q} đo {y} được {b} mm.',
  item_chalk: 'viên phấn',
  item_paperStrip: 'băng giấy',
  item_clothesline: 'dây phơi quần áo',
  item_wall: 'bức tường lớp học',
  item_woodStick: 'thanh gỗ',
  item_metreStick: 'thước mét',
  item_scarf: 'chiếc khăn quàng',
  item_umbrella: 'cái ô',
  item_towel: 'chiếc khăn mặt',
  item_yarn: 'sợi len',
  item_curtain: 'tấm rèm',
  item_carpet: 'tấm thảm',
  item_schoolbagLen: 'cặp sách',
  item_jumpRope: 'sợi dây nhảy',
  item_blackboard: 'bảng lớp',
  item_corridor: 'hành lang',
  item_swimPool: 'bể bơi',
  item_schoolyard: 'sân trường',
  item_uw_m: 'mét',
  item_uw_dm: 'đề-xi-mét',
  item_uw_cm: 'xăng-ti-mét',
  item_uw_mm: 'mi-li-mét',
};

export const LENGTH_STORY_EN: Record<keyof typeof LENGTH_STORY_VI, string> = {
  lenLadderStory: '{who} measures the {item} and writes its length in different units: {chain}',
  lenConvertStory: '{who} measures the {item}: it is {n} {from} long.',
  lenConvertFarStory: 'The teacher measures the {item}: {n} {from}.',
  lenCompareStory:
    '{p} and {q} each measure their own {item}: {p} gets {a} {ua}, {q} gets {b} {ub}. Compare: {a} {ua} ? {b} {ub}',
  lenOrderStory:
    '{who} measures three things: the {x} is {a}, the {y} is {b}, the {z} is {c}. Put the lengths in order, smallest first.',
  lenChooseStory: '{who} measures the {item}: about {n}, but forgets to write the unit.',
  lenMixedToSingleStory: '{who} measures the {item}: {a} {ua} {b} {ub}.',
  askLenHowLongIn: 'How many {toWord} long is the {item}?',
  lenMixedFromSingleStory:
    '{who} measures the {item}: {n} {from}. Write that length as ? {to} ? {to2}.',
  rulerOwnCm:
    '{who} wants to know how long the {item} is, so they put it at the 0 mark of the ruler.',
  rulerOwnMm:
    '{who} wants to know how long the {item} is, so they put it at the 0 mark of the ruler. Each small mark is 1 mm.',
  rulerOwnShift: '{who} puts the {item} on the ruler, but not at the 0 mark. Look at both ends.',
  rulerOwnChoose:
    '{who} measures the {item} with a ruler. Look at both ends, then pick the right length.',
  compareCmMmKids: '{p} measures the {x}: {a} cm. {q} measures the {y}: {b} mm.',
  diffCmMmKids: '{p} measures the {x}: {a} cm. {q} measures the {y}: {b} mm.',
  item_chalk: 'piece of chalk',
  item_paperStrip: 'paper strip',
  item_clothesline: 'washing line',
  item_wall: 'classroom wall',
  item_woodStick: 'wooden stick',
  item_metreStick: 'metre stick',
  item_scarf: 'scarf',
  item_umbrella: 'umbrella',
  item_towel: 'face towel',
  item_yarn: 'piece of yarn',
  item_curtain: 'curtain',
  item_carpet: 'carpet',
  item_schoolbagLen: 'school bag',
  item_jumpRope: 'skipping rope',
  item_blackboard: 'classroom board',
  item_corridor: 'corridor',
  item_swimPool: 'swimming pool',
  item_schoolyard: 'schoolyard',
  item_uw_m: 'metres',
  item_uw_dm: 'decimetres',
  item_uw_cm: 'centimetres',
  item_uw_mm: 'millimetres',
};
