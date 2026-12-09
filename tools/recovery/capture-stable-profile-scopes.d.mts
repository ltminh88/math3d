export type StorageWrite = ['set', string, string] | ['remove', string] | ['clear'];

export function stableStoredValue(key: string, value: string): string;
export function stableStorage(storage: Record<string, string>): Record<string, string>;
export function stableStorageWrites(writes: StorageWrite[]): StorageWrite[];
