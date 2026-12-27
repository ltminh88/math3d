// What a grade-1 picture shows and its question names. The Vietnamese name carries its classifier
// ("quả táo"); the English one is the plural, and the shared renderer makes "1 apples" one apple.
// Only pictures a child names at a glance, each unlike the others.
import { defineStrings, getLanguage } from '../i18n/i18n';

export const COUNTABLE_THINGS = {
  apple: { picture: '🍎', vi: 'quả táo', en: 'apples' },
  orange: { picture: '🍊', vi: 'quả cam', en: 'oranges' },
  banana: { picture: '🍌', vi: 'quả chuối', en: 'bananas' },
  strawberry: { picture: '🍓', vi: 'quả dâu', en: 'strawberries' },
  carrot: { picture: '🥕', vi: 'củ cà rốt', en: 'carrots' },
  fish: { picture: '🐟', vi: 'con cá', en: 'fish' },
  cat: { picture: '🐱', vi: 'con mèo', en: 'cats' },
  dog: { picture: '🐶', vi: 'con chó', en: 'dogs' },
  rabbit: { picture: '🐰', vi: 'con thỏ', en: 'rabbits' },
  butterfly: { picture: '🦋', vi: 'con bướm', en: 'butterflies' },
  bird: { picture: '🐦', vi: 'con chim', en: 'birds' },
  bee: { picture: '🐝', vi: 'con ong', en: 'bees' },
  ball: { picture: '⚽', vi: 'quả bóng', en: 'balls' },
  balloon: { picture: '🎈', vi: 'quả bóng bay', en: 'balloons' },
  car: { picture: '🚗', vi: 'chiếc ô tô', en: 'cars' },
  flower: { picture: '🌸', vi: 'bông hoa', en: 'flowers' },
  star: { picture: '⭐', vi: 'ngôi sao', en: 'stars' },
} as const satisfies Record<string, { picture: string; vi: string; en: string }>;

export type CountableThingId = keyof typeof COUNTABLE_THINGS;

export const COUNTABLE_THING_IDS = Object.keys(COUNTABLE_THINGS) as readonly CountableThingId[];

const namesIn = (language: 'vi' | 'en') =>
  Object.fromEntries(
    COUNTABLE_THING_IDS.map((id) => [id, COUNTABLE_THINGS[id][language]]),
  ) as Record<CountableThingId, string>;

/** The thing's name in the child's language. */
export const thingName: (id: CountableThingId) => string = defineStrings('grade1Things', {
  vi: namesIn('vi'),
  en: namesIn('en'),
});

const MARK = 't:';

/** The thing as a prompt's parameter: the renderer puts its name there. */
export const thingParam = (id: CountableThingId): string => `${MARK}${id}`;

const COUNTER_MARK = 'c:';

/** The thing when it is spoken of again: "2 con", "mấy quả". English says its whole name. */
export const counterParam = (id: CountableThingId): string => `${COUNTER_MARK}${id}`;

/** What a parameter made by `thingParam` or `counterParam` stands for; null for any other value. */
export function thingNamedBy(value: string | number): string | null {
  if (typeof value !== 'string') return null;
  if (value.startsWith(MARK)) return thingName(value.slice(MARK.length) as CountableThingId);
  if (!value.startsWith(COUNTER_MARK)) return null;
  const name = thingName(value.slice(COUNTER_MARK.length) as CountableThingId);
  return getLanguage() === 'vi' ? (name.split(' ')[0] as string) : name;
}
