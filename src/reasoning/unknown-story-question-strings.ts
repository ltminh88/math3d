// The question that ends each "find the unknown" story, in the story's own words: who had how
// many at first, who gave how many, how many boxes. The bare equations keep askUnknown
// ("Số còn thiếu là mấy?"), which points at the ? they show; a story shows none. Spread into
// the reasoning namespace (reasoning-strings.ts) so the same renderer reads them.
export const STORY_QUESTION_VI = {
  askHadAtFirst: 'Lúc đầu {who1} có bao nhiêu {item}?',
  askGivenMore: '{who2} đã cho {who1} thêm bao nhiêu {item}?',
  askGivenAway: '{who1} đã cho {who2} bao nhiêu {item}?',
  askBoxesOwned: '{who1} có bao nhiêu hộp?',
  askInEachBox: 'Mỗi hộp đựng bao nhiêu {item}?',
  askBoxesFilled: 'Xếp được bao nhiêu hộp?',
};

export const STORY_QUESTION_EN: Record<keyof typeof STORY_QUESTION_VI, string> = {
  askHadAtFirst: 'How many {item} did {who1} have at first?',
  askGivenMore: 'How many {item} did {who2} give {who1}?',
  askGivenAway: 'How many {item} did {who1} give {who2}?',
  askBoxesOwned: 'How many boxes does {who1} have?',
  askInEachBox: 'How many {item} are in each box?',
  askBoxesFilled: 'How many boxes are filled?',
};
