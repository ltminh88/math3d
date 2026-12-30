// Choosing the picture of a short passage has one right answer only while the text names
// both things of its own scene and never both things of another scene of the table: that
// scene could be dealt beside it as a wrong button, and would fit the text just as well.
import { describe, expect, it } from 'vitest';
import type { Passage } from './passage';
import { STAGE17_PASSAGES } from './passages-stage17';
import { STAGE19_PASSAGES } from './passages-stage19';
import { SCENE_PICTURES } from './scene-pictures';
import { PICTURE_NAMES } from './sentence-checks';
import { wordsUpTo } from './words';

/** What a child calls the picture first: its word in the tables, or its name in a scene. */
const wordsOf = (picture: string): string[] => [
  ...wordsUpTo(12)
    .filter((entry) => entry.picture === picture)
    .map((entry) => entry.word),
  ...(SCENE_PICTURES[picture] ? [SCENE_PICTURES[picture]] : []),
];

/** Every name the picture answers to; the sun also stands for sunny weather. */
const everyNameOf = (picture: string): string[] => [
  ...wordsOf(picture),
  ...(PICTURE_NAMES.get(picture) ?? []),
  ...(picture === '☀️' ? ['nắng'] : []),
];

/** The pictures a text names. The longer names are taken out first, so "mật ong" names
 * the honey and not the bee. */
function namedIn(text: string, pictures: ReadonlySet<string>): Set<string> {
  const byName = new Map<string, string[]>();
  for (const picture of pictures)
    for (const name of wordsOf(picture)) byName.set(name, [...(byName.get(name) ?? []), picture]);
  let left = ` ${text.toLowerCase().replace(/[.,?]/g, '')} `;
  const named = new Set<string>();
  for (const name of [...byName.keys()].sort((a, b) => b.length - a.length)) {
    if (!left.includes(` ${name} `)) continue;
    for (const picture of byName.get(name) ?? []) named.add(picture);
    left = left.replaceAll(` ${name} `, ' | ');
  }
  return named;
}

function faultsOf(passages: readonly Passage[]): string[] {
  const scenes = passages.filter((one) => one.pictures);
  const all = new Set(scenes.flatMap((one) => one.pictures ?? []));
  return scenes.flatMap((scene) => {
    const text = scene.sentences.join(' ');
    const words = ` ${text.toLowerCase().replace(/[.,?]/g, '')} `;
    const missing = (scene.pictures ?? []).filter(
      (picture) => !everyNameOf(picture).some((name) => words.includes(` ${name} `)),
    );
    const named = namedIn(text, all);
    const alsoFit = scenes.filter(
      (other) => other !== scene && (other.pictures ?? []).every((picture) => named.has(picture)),
    );
    return [
      ...missing.map((picture) => `${text} does not name ${picture}`),
      ...alsoFit.map((other) => `${text} also fits ${(other.pictures ?? []).join(' ')}`),
    ];
  });
}

describe('the scene of a short passage', () => {
  it('is named by its text, and no other scene is, at stage 17', () => {
    expect(faultsOf(STAGE17_PASSAGES)).toEqual([]);
  });

  it('is named by its text, and no other scene is, at stage 19', () => {
    expect(faultsOf(STAGE19_PASSAGES)).toEqual([]);
  });
});
