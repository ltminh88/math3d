// Hint sentences for the written calculations of the practice dialog and the challenge round (vi
// source, en mirror), merged into the mixed hint table in mixed-hint-strings.ts. "Brackets first,
// then × and :" stays the rule for working a value out; these sentences serve the questions that
// ask for something else: a quick way, the right expression, a missing sign, a comparison.

export const EXPRESSION_HINT_STRINGS = {
  vi: {
    lookRoundSum: 'Hai số nào cộng lại được số tròn chục thì tính trước cho nhanh.',
    planRoundSum: 'Thử cộng từng cặp số: cặp nào ra số tròn chục thì nằm trong ngoặc nhé.',
    lookRoundProduct: 'Hai số nào nhân lại được số tròn chục thì tính trước cho nhanh.',
    planRoundProduct: 'Thử nhân từng cặp số: cặp nào ra số tròn chục thì nằm trong ngoặc nhé.',
    lookWhatFirst: 'Việc nào phải làm trước? Nếu đó là cộng hay trừ thì nằm trong ngoặc.',
    planPickOneBox: 'Tính số bi trong một hộp trước, rồi nhân với số hộp. Tìm phép tính như thế.',
    planPickSweetsShared: 'Gộp số kẹo của hai bạn trước, rồi mới chia đều. Tìm phép tính như thế.',
    planPickSweetsGiven: 'Tính số kẹo đã cho hai người trước, rồi lấy số kẹo lúc đầu trừ đi số đó.',
    planPickBoxesGiven: 'Tính số bi một hộp, nhân với số hộp, rồi bớt số đã cho. Tìm phép tính đó.',
    lookBoughtEaten: 'Đọc lại đề theo thứ tự: mua về bao nhiêu, rồi ăn mất bao nhiêu.',
    planPickBoughtEaten: 'Tính tất cả số mua về trước, rồi bớt số đã ăn. Tìm phép tính như thế.',
    planCountGroups: 'Chưa nhớ thì đếm thêm từng nhóm bằng nhau, đủ số nhóm thì dừng nhé.',
    lookLeftOver: 'Còn lại là số mua về bớt đi số đã ăn.',
    planLeftOver: 'Tính tất cả số mua về trước, rồi lấy số đó trừ đi số đã ăn nhé.',
    planPickJoinShare: 'Gộp cả hai lại trước, rồi mới chia đều. Tìm phép tính như thế.',
    lookJoinShare: 'Gộp lại rồi mới chia đều, nên phải cộng trước, chia sau.',
    planJoinShare: 'Cộng hai số lại trước, rồi lấy tổng vừa tính đem chia đều nhé.',
    lookSignBySize: 'Kết quả lớn hơn số đầu thì thử cộng, nhân. Bé hơn thì thử trừ, chia.',
    planTrySigns: 'Thử từng dấu vào chỗ dấu ?, tính xem dấu nào cho đúng kết quả nhé.',
    lookSignStory: 'Đọc lại đề xem chuyện gì xảy ra: thêm vào, bớt đi, gấp lên hay chia đều?',
    lookTwoSigns: 'Nhớ nhé: nhân, chia tính trước; cộng, trừ tính sau, dù đứng ở chỗ nào.',
    planTwoSigns: 'Thử một cặp dấu rồi tính lại từ đầu. Chưa đúng thì đổi từng dấu một nhé.',
    lookTwoSignsStory: 'Tìm trong đề hai số ở hai bên dấu ? này, xem chuyện gì xảy ra với chúng.',
    planTwoSignsStory: 'Thêm là cộng, cho đi là trừ, gộp phần bằng nhau là nhân, chia đều là chia.',
    planCompareSides: 'Tính từng bên ra một số trước, rồi so sánh hai số đó nhé.',
    planCheckYourself: 'Tự tính lại theo đúng thứ tự, rồi so với kết quả của bạn ấy nhé.',
    planFilterEach: 'Tính từng biểu thức, ghi kết quả ra giấy, rồi so từng số với số đề cho.',
  },
  en: {
    lookRoundSum: 'Look for two numbers that add up to a round ten: start with those.',
    planRoundSum: 'Try adding each pair: the pair that makes a round ten goes in brackets.',
    lookRoundProduct: 'Look for two numbers that multiply to a round ten: start with those.',
    planRoundProduct: 'Try multiplying each pair: the one that makes a round ten goes in brackets.',
    lookWhatFirst: 'What has to come first? If it is adding or subtracting, it goes in brackets.',
    planPickOneBox: 'Find the marbles in one box first, then multiply by the number of boxes.',
    planPickSweetsShared:
      'Put the sweets of both children together first, then share them equally.',
    planPickSweetsGiven:
      'Add up the sweets given away first, then take that from the starting number.',
    planPickBoxesGiven:
      'Work out one box, multiply by the number of boxes, then take away those given.',
    lookBoughtEaten: 'Read the story in order: how many were bought, then how many were eaten.',
    planPickBoughtEaten: 'Find how many were bought in all first, then take away what was eaten.',
    planCountGroups: 'Not sure? Count up in equal groups and stop at the last group.',
    lookLeftOver: 'What is left is what was bought minus what was eaten.',
    planLeftOver: 'Find how many were bought in all, then subtract what was eaten.',
    planPickJoinShare: 'Put the two amounts together first, then share them equally.',
    lookJoinShare: 'They are put together before sharing, so add first and divide after.',
    planJoinShare: 'Add the two amounts first, then share that total equally.',
    lookSignBySize: 'A result bigger than the first number: try + or ×. Smaller: try − or :.',
    planTrySigns: 'Put each sign in place of the ? and see which one gives the right result.',
    lookSignStory: 'Read the story again: is it adding, taking away, times as many or sharing?',
    lookTwoSigns: 'Remember: × and : come first, + and − come after, wherever they stand.',
    planTwoSigns: 'Try a pair of signs and work it all out. If it is wrong, change one sign.',
    lookTwoSignsStory: 'Find the two numbers next to this ? in the story. What happens to them?',
    planTwoSignsStory:
      'More is +, giving away is −, joining equal groups is ×, sharing equally is :.',
    planCompareSides: 'Work out each side to one number first, then compare the two numbers.',
    planCheckYourself: 'Work it out yourself in the right order, then compare with that answer.',
    planFilterEach: 'Work out each expression, note the result, then compare it with the number.',
  },
} as const;

export type ExpressionHintKey = keyof typeof EXPRESSION_HINT_STRINGS.vi;
