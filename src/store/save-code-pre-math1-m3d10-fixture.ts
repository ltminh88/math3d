// An M3D10 code written by the exporter as it was before the math1 slot (M3D11) existed, and
// the snapshot it was written from: a child with look-wb and look-ex stars and a stored reward
// log, but no grade-1 maths. Frozen: that snapshot must keep encoding to exactly this code,
// byte for byte.
import type { GameSnapshot } from './progress-repository';
import { PRE_LOOK_EX_SNAPSHOT } from './save-code-pre-look-ex-m3d9-fixture';

const AT = Date.UTC(2026, 11, 3, 8);

export const PRE_MATH1_SNAPSHOT: GameSnapshot = {
  ...PRE_LOOK_EX_SNAPSHOT,
  profile: { ...PRE_LOOK_EX_SNAPSHOT.profile, nickname: 'Bé' },
  levelProgress: {
    ...PRE_LOOK_EX_SNAPSHOT.levelProgress,
    'look-ex': {
      profileId: 'p1',
      levelId: 'look-ex',
      stars: 3,
      bestScore: 400,
      completedAt: AT,
      progress: 4,
      acceptedAt: AT,
      stageStars: [3, 0, 2],
    },
  },
};

export const PRE_MATH1_M3D10_CODE = [
  'M3D10-eyJ4IjoxMjAsImMiOjQ1LCJhIjoiYm95IiwiZyI6WzQsMywxXSwicyI6WzEsMF0sIm4iOjEyLCJmIjpbWyIzeDci',
  'LDksNyw0MTAwMCwzLDAsMTc5NjAyOTIwMF1dLCJ0Ijp7Imxvb2std2IiOlsyLDMsMV0sImxvb2stZXgiOlszLDAsMl19LCJk',
  'IjpbMjA3ODcsNV0sImVjIjo1MDAwLCJsIjp7Imxvb2std2IiOlsyLDMwMCwxNzk2MTk4NDAwLDMsMTc5NjE5ODQwMF0sImxv',
  'b2stZXgiOlszLDQwMCwxNzk2Mjg0ODAwLDQsMTc5NjI4NDgwMF19LCJwIjpbImdyYWRlMyIsIkJcdTAwZTkiXSwicmwiOltb',
  'ImUtMSIsInJld2FyZC1naWZ0LTIwayIsMTc5NjExNTYwMDAwMCwwXV19-01339713',
].join('');
