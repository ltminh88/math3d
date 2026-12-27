// The texts of one block of grade-1 maths: a string table that also knows its own keys, so
// grade1-words.ts can find the table a question's key belongs to.
import { defineStrings, type Params, type StringTable } from '../i18n/i18n';

export interface Grade1BlockWords {
  readonly keys: readonly string[];
  has(key: string): boolean;
  text(key: string, params?: Params): string;
}

export function defineBlockWords<const V extends Record<string, string>>(
  namespace: string,
  table: StringTable<V>,
): Grade1BlockWords {
  const translate = defineStrings(namespace, table);
  return {
    keys: Object.keys(table.vi),
    has: (key) => Object.hasOwn(table.vi, key),
    text: (key, params) => translate(key as keyof V & string, params),
  };
}
