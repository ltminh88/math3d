// The generator of every skill of block 2.
import type { Grade1Generator } from '../grade1-item';
import { addWithinTen, takeWithinTen } from './add-and-take-within-ten';
import { compareSums, matchSums } from './compare-and-match-sums';
import { joinGroups, pictureStory, takeSomeAway } from './groups-and-stories';

export const WITHIN_TEN_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-join-groups': joinGroups,
  'g1-add-within-10': addWithinTen,
  'g1-take-some-away': takeSomeAway,
  'g1-take-within-10': takeWithinTen,
  'g1-compare-sums': compareSums,
  'g1-match-sums': matchSums,
  'g1-picture-story': pictureStory,
};
