// Money extra strings (M2, question variety): second situations for the three
// money word skills. Merged into the money strings table; the en mirror must
// carry exactly the same keys as vi.
export const moneyExtraStrings = {
  vi: {
    changeStoryCanteen:
      '{name} mua {count} {item} ở căng-tin. Mỗi {item} giá {price} đồng. {name} trả 1 tờ {paid} đồng.',
    pickStoryBuy: '{name} mua một món đồ giá {target} đồng.',
    wpSaveStory: 'Mỗi ngày {name} bỏ vào ống heo {price} đồng.',
    askSaveTotal: 'Hỏi sau {count} ngày, {name} tiết kiệm được bao nhiêu đồng?',
    wpGiftStory:
      '{name} mua {count1} {item1}, mỗi {item1} giá {price1} đồng, và {count2} {item2}, mỗi {item2} giá {price2} đồng để tặng bạn.',
    wpClassStory:
      '{name} có {have} đồng. {name} mua {count} {item} tặng các bạn trong tổ. Mỗi {item} giá {price} đồng.',
  },
  en: {
    changeStoryCanteen:
      '{name} buys {count} {item} at the school canteen. Each one costs {price} dong. {name} pays with a {paid} dong note.',
    pickStoryBuy: '{name} buys something that costs {target} dong.',
    wpSaveStory: 'Every day {name} puts {price} dong into a piggy bank.',
    askSaveTotal: 'After {count} days, how much has {name} saved?',
    wpGiftStory:
      '{name} buys {count1} {item1} at {price1} dong each and {count2} {item2} at {price2} dong each as a gift for a friend.',
    wpClassStory:
      '{name} has {have} dong. {name} buys {count} {item} as gifts for friends in the study group. Each one costs {price} dong.',
  },
};
