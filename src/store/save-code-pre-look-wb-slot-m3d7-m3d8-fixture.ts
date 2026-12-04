// An M3D7 code and an M3D8 code written by the exporters as they were before M3D8 gained
// the `look-wb` level slot, and what both import. Frozen: decoding either must keep
// returning exactly this (the M3D8 code also names its owner).
export const PRE_SLOT_M3D7_CODE = [
  'M3D7-eyJ4IjoxMjAsImMiOjQ1LCJnIjpbNCwzLDFdLCJzIjpbMSwwXSwibiI6MTIsImwiOnsiYnJ',
  'pZGdlIjpbMiwyMDAsMTc5NjI4NjYxNSwyLDE3OTYyODY2MTVdLCJtYXJrZXQiOlszLDIwMCwxNzk',
  '2Mjg2NjE1LDIsMTc5NjI4NjYxNV0sImlzbGFuZCI6WzEsMjAwLDE3OTYyODY2MTUsMiwxNzk2Mjg',
  '2NjE1XSwibG9vayI6WzIsMjAwLDE3OTYyODY2MTUsMiwxNzk2Mjg2NjE1XX0sIm8iOlsidmxtLXJ',
  'lZC1zY2FyZiIsImF2YXRhci1ibHVlLWNhcCIsImRlY29yLWZvdW50YWluIl0sImUiOnsidmxtIjp',
  '7Im5lY2siOiJ2bG0tcmVkLXNjYXJmIn0sImF2YXRhciI6eyJoZWFkIjoiYXZhdGFyLWJsdWUtY2F',
  'wIn0sImRlY29yIjpbImRlY29yLWZvdW50YWluIl19LCJmIjpbWyIzeDciLDksNyw0MTAwMCwzLDA',
  'sMTc5NjI4NjYxNV1dLCJrIjpbWyJkaXYtcmVtLWNlaWwiLDQsMyw1MjAwMCw0LDAsMTc5NjI4NjY',
  'xNV1dLCJ0Ijp7Im1hcmtldCI6WzMsMiwxXSwiaXNsYW5kIjpbMSwwLDMsMl0sImxvb2siOlsyLDM',
  'sMCwwLDFdfSwiZCI6WzIwNDI1LDVdLCJlYyI6NiwicnciOjIwNDIwfQ-f4711708',
].join('');

export const PRE_SLOT_M3D8_CODE = [
  'M3D8-eyJ4IjoxMjAsImMiOjQ1LCJnIjpbNCwzLDFdLCJzIjpbMSwwXSwibiI6MTIsImwiOnsiYnJ',
  'pZGdlIjpbMiwyMDAsMTc5NjI4NjYxNSwyLDE3OTYyODY2MTVdLCJtYXJrZXQiOlszLDIwMCwxNzk',
  '2Mjg2NjE1LDIsMTc5NjI4NjYxNV0sImlzbGFuZCI6WzEsMjAwLDE3OTYyODY2MTUsMiwxNzk2Mjg',
  '2NjE1XSwibG9vayI6WzIsMjAwLDE3OTYyODY2MTUsMiwxNzk2Mjg2NjE1XX0sIm8iOlsidmxtLXJ',
  'lZC1zY2FyZiIsImF2YXRhci1ibHVlLWNhcCIsImRlY29yLWZvdW50YWluIl0sImUiOnsidmxtIjp',
  '7Im5lY2siOiJ2bG0tcmVkLXNjYXJmIn0sImF2YXRhciI6eyJoZWFkIjoiYXZhdGFyLWJsdWUtY2F',
  'wIn0sImRlY29yIjpbImRlY29yLWZvdW50YWluIl19LCJmIjpbWyIzeDciLDksNyw0MTAwMCwzLDA',
  'sMTc5NjI4NjYxNV1dLCJrIjpbWyJkaXYtcmVtLWNlaWwiLDQsMyw1MjAwMCw0LDAsMTc5NjI4NjY',
  'xNV1dLCJ0Ijp7Im1hcmtldCI6WzMsMiwxXSwiaXNsYW5kIjpbMSwwLDMsMl0sImxvb2siOlsyLDM',
  'sMCwwLDFdfSwiZCI6WzIwNDI1LDVdLCJlYyI6NiwicnciOjIwNDIwLCJwIjpbImdyYWRlMyIsIkF',
  'uaCBWXHUwMTY5IFRoXHUxZWVkIl19-68ec5a8e',
].join('');

export const PRE_SLOT_M3D8_OWNER = { learner: 'grade3', nickname: 'Anh Vũ Thử' };

export const PRE_SLOT_IMPORT = {
  records: {
    avatarId: 'default',
    wallet: {
      xp: 120,
      coins: 45,
      eCoins: 6,
    },
    levels: {
      bridge: {
        stars: 2,
        bestScore: 200,
        completedAt: 1796286615000,
        progress: 2,
        acceptedAt: 1796286615000,
        stageStars: [2],
      },
      market: {
        stars: 3,
        bestScore: 200,
        completedAt: 1796286615000,
        progress: 2,
        acceptedAt: 1796286615000,
        stageStars: [3, 2, 1],
      },
      island: {
        stars: 1,
        bestScore: 200,
        completedAt: 1796286615000,
        progress: 2,
        acceptedAt: 1796286615000,
        stageStars: [1, 0, 3, 2],
      },
      look: {
        stars: 2,
        bestScore: 200,
        completedAt: 1796286615000,
        progress: 2,
        acceptedAt: 1796286615000,
        stageStars: [2, 3, 0, 0, 1],
      },
    },
    facts: {
      'mul:3x7': {
        attempts: 9,
        correct: 7,
        totalMs: 41000,
        box: 3,
        lastSeenSession: 0,
        lastSeenAt: 1796286615000,
        streak: 0,
        fluent: false,
        errs: [],
      },
      'sk:div-rem-ceil': {
        attempts: 4,
        correct: 3,
        totalMs: 52000,
        box: 4,
        lastSeenSession: 0,
        lastSeenAt: 1796286615000,
        streak: 0,
        fluent: false,
        errs: [],
      },
    },
    gameMeta: {
      table: 4,
      combo: 3,
      started: true,
    },
    cosmetics: {
      owned: ['vlm-red-scarf', 'avatar-blue-cap', 'decor-fountain'],
      equipped: {
        vlm: {
          neck: 'vlm-red-scarf',
        },
        avatar: {
          head: 'avatar-blue-cap',
        },
        decor: ['decor-fountain'],
      },
    },
    sessionCount: 12,
    daily: {
      lastDailyDay: 20425,
      dailyStreak: 5,
    },
    rewardWeekStart: 20420,
  },
  audio: {
    sound: true,
    music: false,
  },
};
