// Questions that ask about one part of a syllable: its tone, its first sound, its rhyme.
import { firstSyllable, type VietQuestion, WORDS } from './questions';
import { splitSyllable, TONE_NAMES, TONES, withTone } from './syllable';
import type { VietWord } from './words';

export function toneName(stage: number, target: VietWord): VietQuestion {
  const syllable = firstSyllable(target.word);
  const split = splitSyllable(syllable) as NonNullable<ReturnType<typeof splitSyllable>>;
  const tones = TONES.filter((tone) => tone !== split.tone).slice(0, 2);
  const options = [syllable, ...tones.map((tone) => withTone(syllable, tone))];
  return {
    id: `viet${stage}-tone-name-${target.word}`,
    stage,
    tier: 2,
    kind: 'tone-name',
    prompt: `Tiếng nào có dấu ${TONE_NAMES[split.tone]}?`,
    word: syllable,
    options,
    answer: 0,
  };
}

export function soundName(
  stage: number,
  target: VietWord,
  part: 'initial' | 'rhyme',
): VietQuestion {
  const split = splitSyllable(firstSyllable(target.word)) as NonNullable<
    ReturnType<typeof splitSyllable>
  >;
  const wanted = split[part];
  const pool = (WORDS[stage] ?? []).filter((other) => {
    const otherSplit = splitSyllable(firstSyllable(other.word));
    return otherSplit && otherSplit[part] !== wanted;
  });
  const options = [target.word, pool[0]?.word as string, pool[7 % pool.length]?.word as string];
  return {
    id: `viet${stage}-${part}-name-${target.word}`,
    stage,
    tier: 3,
    kind: part === 'initial' ? 'initial-name' : 'rhyme-name',
    prompt:
      part === 'initial' ? `Tiếng nào bắt đầu bằng ${wanted}?` : `Tiếng nào có vần ${wanted}?`,
    word: target.word,
    options,
    answer: 0,
  };
}
