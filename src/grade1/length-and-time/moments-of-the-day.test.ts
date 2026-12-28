// The hours at which each thing in a child's day really happens, written out by hand here so
// a slip in the table (school at three in the morning) cannot pass unnoticed.
import { describe, expect, it } from 'vitest';
import { MOMENTS } from './moments-of-the-day';

describe('the hours of a child’s day', () => {
  it('keeps every moment at hours when it really happens', () => {
    expect(MOMENTS).toEqual([
      { doing: 'wakeUp', hours: [6] },
      { doing: 'brushTeeth', hours: [6, 7, 9] },
      { doing: 'eatBreakfast', hours: [6, 7] },
      { doing: 'goToSchool', hours: [7] },
      { doing: 'playAtBreak', hours: [9] },
      { doing: 'eatLunch', hours: [11, 12] },
      { doing: 'takeNap', hours: [12, 1] },
      { doing: 'leaveSchool', hours: [4, 5] },
      { doing: 'rideBike', hours: [4, 5] },
      { doing: 'goToPark', hours: [4, 5] },
      { doing: 'haveBath', hours: [5, 6] },
      { doing: 'eatDinner', hours: [6, 7] },
      { doing: 'drawPicture', hours: [2, 3, 8, 10] },
      { doing: 'hearStory', hours: [8, 9] },
      { doing: 'goToBed', hours: [9] },
      { doing: 'waterPlants', hours: [5, 6, 7] },
      { doing: 'helpInKitchen', hours: [10, 11, 5] },
      { doing: 'goToMarket', hours: [8, 9, 10] },
      { doing: 'visitGrandma', hours: [8, 9, 2, 3] },
      { doing: 'goSwimming', hours: [8, 9, 3, 4] },
      { doing: 'feedCat', hours: [6, 11, 5] },
      { doing: 'watchCartoon', hours: [5, 7, 10] },
      { doing: 'callGrandpa', hours: [7, 8] },
    ]);
  });
});
