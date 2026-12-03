import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from '../store/game-store';
import { importLegacySave } from '../store/legacy-save-import';
import { createMemoryGameDb } from '../store/memory-database';
import { adventureProgressFromSnapshot } from './adventure-progress';

describe('read_adventure_progress payload', () => {
  it('reports store values under store field names, nothing personal', async () => {
    const store = await openGameStore({ db: createMemoryGameDb() });
    await importLegacySave(
      store,
      '{"version":1,"xp":260,"coins":40,"bridge":4,"questAccepted":true,"avatar":"girl"}',
    );
    const progress = adventureProgressFromSnapshot(store.getSnapshot());
    expect(progress).toEqual({
      app: 'math3d',
      xp: 260,
      coins: 40,
      level: 3,
      bridgeProgress: 4,
      // The legacy save lands in the older child's profile, whose character is the boy.
      avatarId: 'boy',
    });
    expect(Object.keys(progress)).not.toContain('profileId');
    // The child's name stays on the device: never in what the page exposes to agents.
    expect(store.getSnapshot().profile.nickname).not.toBe('');
    expect(JSON.stringify(progress)).not.toContain(store.getSnapshot().profile.nickname);
    store.close();
  });
});
