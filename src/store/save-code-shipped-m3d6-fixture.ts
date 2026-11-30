// A shipped M3D6 code (written by the M3D6 exporter) and what it imports.
// Frozen: M3D6 decoding must keep returning exactly this, whatever later
// versions add. (The M3D7 exporter writes the same fields, so the same
// snapshot encodes to the same payload with only the version prefix changed.)
export const SHIPPED_M3D6_CODE = [
  'M3D6-eyJ4IjoxMCwiYyI6NSwiZyI6WzAsMCwxXSwicyI6WzEsMF0sIm4iOjMsImwiOnsiYnJpZGd',
  'lIjpbMiwyMDAsMTc5MzQzNTQxNSwwLDE3OTM0MzU0MTVdLCJmaWVsZCI6WzMsMjAwLDE3OTM0MzU',
  '0MTUsMCwxNzkzNDM1NDE1XSwidG93ZXIiOlsxLDIwMCwxNzkzNDM1NDE1LDAsMTc5MzQzNTQxNV0',
  'sImdhcmRlbiI6WzIsMjAwLDE3OTM0MzU0MTUsMCwxNzkzNDM1NDE1XX0sIm8iOlsidmxtLXN0YXI',
  'tYmFuZCIsInZsbS1yZWQtc2NhcmYiLCJ2bG0tc3RhcnJ5LWNhcGUiLCJhdmF0YXItYmx1ZS1jYXA',
  'iLCJkZWNvci1mbG93ZXItcG90cyIsImRlY29yLWZvdW50YWluIl0sImUiOnsidmxtIjp7ImhlYWQ',
  'iOiJ2bG0tc3Rhci1iYW5kIiwibmVjayI6InZsbS1yZWQtc2NhcmYiLCJiYWNrIjoidmxtLXN0YXJ',
  'yeS1jYXBlIn0sImF2YXRhciI6eyJoZWFkIjoiYXZhdGFyLWJsdWUtY2FwIn0sImRlY29yIjpbImR',
  'lY29yLWZsb3dlci1wb3RzIiwiZGVjb3ItZm91bnRhaW4iXX0sImYiOltbIjN4NyIsOSw3LDQxMDA',
  'wLDMsMCwxNzkzNDM1NDE1LDAsMCxbMjAsMjRdXV0sImsiOltbImRpdi1yZW0tY2VpbCIsNCwzLDU',
  'yMDAwLDQsMCwxNzkzNDM1NDE1LDJdLFsiZXhwci1icmFja2V0cyIsMSwxLDkwMDAsMiwwLDE3OTM',
  '0MzU0MTUsMCwxXV0sInQiOnsiZmllbGQiOlszLDIsMV0sImdhcmRlbiI6WzIsMCwzXX0sImQiOls',
  'yMDM0NSw3XX0-a1da50ae',
].join('');

export const SHIPPED_M3D6_IMPORT = {
  records: {
    avatarId: 'default',
    wallet: {
      xp: 10,
      coins: 5,
    },
    levels: {
      bridge: {
        stars: 2,
        bestScore: 200,
        completedAt: 1793435415000,
        progress: 0,
        acceptedAt: 1793435415000,
        stageStars: [2],
      },
      field: {
        stars: 3,
        bestScore: 200,
        completedAt: 1793435415000,
        progress: 0,
        acceptedAt: 1793435415000,
        stageStars: [3, 2, 1],
      },
      tower: {
        stars: 1,
        bestScore: 200,
        completedAt: 1793435415000,
        progress: 0,
        acceptedAt: 1793435415000,
        stageStars: [1],
      },
      garden: {
        stars: 2,
        bestScore: 200,
        completedAt: 1793435415000,
        progress: 0,
        acceptedAt: 1793435415000,
        stageStars: [2, 0, 3],
      },
    },
    facts: {
      'mul:3x7': {
        attempts: 9,
        correct: 7,
        totalMs: 41000,
        box: 3,
        lastSeenSession: 0,
        lastSeenAt: 1793435415000,
        streak: 0,
        fluent: false,
        errs: [20, 24],
      },
      'sk:div-rem-ceil': {
        attempts: 4,
        correct: 3,
        totalMs: 52000,
        box: 4,
        lastSeenSession: 0,
        lastSeenAt: 1793435415000,
        streak: 2,
        fluent: false,
        errs: [],
      },
      'sk:expr-brackets': {
        attempts: 1,
        correct: 1,
        totalMs: 9000,
        box: 2,
        lastSeenSession: 0,
        lastSeenAt: 1793435415000,
        streak: 0,
        fluent: true,
        errs: [],
      },
    },
    gameMeta: {
      table: 0,
      combo: 0,
      started: true,
    },
    cosmetics: {
      owned: [
        'vlm-star-band',
        'vlm-red-scarf',
        'vlm-starry-cape',
        'avatar-blue-cap',
        'decor-flower-pots',
        'decor-fountain',
      ],
      equipped: {
        vlm: { head: 'vlm-star-band', neck: 'vlm-red-scarf', back: 'vlm-starry-cape' },
        avatar: { head: 'avatar-blue-cap' },
        decor: ['decor-flower-pots', 'decor-fountain'],
      },
    },
    sessionCount: 3,
    daily: {
      lastDailyDay: 20345,
      dailyStreak: 7,
    },
  },
  audio: {
    sound: true,
    music: false,
  },
} as const;
