// The generators of stages 1–4 over 2 000 seeds each stage and tier: every question can be
// answered from what the child sees or hears, nothing blocked or empty reaches the page,
// pictures in one question differ, hints fit the kind, and there are enough different
// questions counted by kind, word, what is asked and the word on the card. The hints of the
// later stages are compared with the same table.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { isSoundSyllable, joinSyllable, splitSyllable, TONE_NAMES, type Tone } from './syllable';
import type { VietItem } from './viet-generators';
import { renderVietPrompt } from './viet-strings';
import { choiceOf, items, questionKey, TIERS } from './viet-test-sweep';
import { VIET1_WRITTEN_STAGES } from './viet1-readiness';
import { wordsUpTo } from './words';

const LOOK_PICTURE = 'Nhìn tranh thật kĩ nhé!';
const LOOK_READ = 'Đọc chậm từng tiếng một nhé!';
const PLAN_SPELL = 'Đánh vần: âm đầu, rồi vần, rồi dấu nhé!';

/** The two hints of each kind, written by hand: where to look, then how to go about it. */
function expectedHints(item: VietItem): [string, string] {
  switch (item.kind) {
    case 'picture-word':
      return ['Gọi tên tranh thành tiếng, rồi đọc từng từ nhé!', PLAN_SPELL];
    case 'build':
      return ['Gọi tên tranh thành tiếng, rồi tìm từng thẻ nhé!', PLAN_SPELL];
    case 'picture-word-tone':
      return [LOOK_PICTURE, 'Các tiếng chỉ khác nhau ở dấu: đọc từng dấu nhé!'];
    case 'word-picture':
    case 'split':
      return [LOOK_READ, PLAN_SPELL];
    case 'fill-rhyme':
      return [LOOK_PICTURE, 'Gọi tên tranh, đọc phần sau âm đầu nhé!'];
    case 'fill-initial':
      return [LOOK_PICTURE, 'Gọi tên tranh, nghe xem tiếng ấy bắt đầu thế nào nhé!'];
    case 'listen-picture':
      return ['Bấm loa để nghe lại nhé!', 'Nghe xong, gọi tên từng tranh nhé!'];
    case 'listen-word':
      return ['Bấm loa để nghe lại nhé!', 'Nghe xong, đọc từng nút nhé!'];
    case 'fix-spelling': {
      const initial = splitSyllable(item.word)?.initial;
      return [
        LOOK_PICTURE,
        initial === 'gi' || initial === 'd'
          ? 'Đọc từng nút, xem cả âm đầu và dấu nhé!'
          : 'Trước e, ê, i viết k, gh, ngh; trước chữ khác viết c, g, ng nhé!',
      ];
    }
    case 'find-initial':
      return [LOOK_READ, 'Đọc to từng tiếng, nghe âm đầu nhé!'];
    case 'find-rhyme':
      return [
        LOOK_READ,
        item.story.key === 'findRhymeWord'
          ? 'Đọc từng tiếng, bỏ âm đầu rồi đọc phần còn lại nhé!'
          : 'Bỏ âm đầu đi, đọc phần còn lại nhé!',
      ];
    case 'find-tone':
      return [LOOK_READ, 'Nhìn dấu trên mỗi tiếng nhé!'];
    case 'true-false':
      return [LOOK_PICTURE, 'Đọc từ trên thẻ, rồi nhìn lại tranh nhé!'];
    case 'order-word':
      return [LOOK_PICTURE, 'Đọc hai tiếng, tiếng nào đứng trước nhé!'];
    case 'fill-last':
      return [LOOK_PICTURE, 'Đọc tiếng đầu, nghĩ xem từ nào hợp với tranh nhé!'];
    case 'fix-final':
      return [LOOK_PICTURE, 'Đọc kĩ âm cuối và dấu của tiếng cuối nhé!'];
    case 'order':
      return [item.scene ? LOOK_PICTURE : LOOK_READ, 'Ai đứng trước, làm gì đứng sau nhé!'];
    case 'sentence-picture':
      return [LOOK_READ, 'Xem câu nói về ai và về gì nhé!'];
    case 'fix-sentence':
      return [
        'Đọc chậm từng tiếng, rồi nhìn tranh nhé!',
        'Từ nào không hợp với tranh thì thay từ ấy nhé!',
      ];
    case 'listen-sentence':
      return ['Bấm loa để nghe lại nhé!', 'Nghe xem có ai và có gì, rồi tìm tranh nhé!'];
    case 'match-sentence':
      return ['Đọc từng câu, tìm tranh của nó nhé!', 'Xem trong câu có ai và có gì nhé!'];
    case 'fill-word':
      return [
        item.scene ? 'Đọc cả câu, nhìn tranh xem thiếu gì nhé!' : 'Đọc cả câu, xem từ nào hợp nhé!',
        'Thử từng nút vào chỗ trống, đọc lại cả câu nhé!',
      ];
    case 'sentence-true-false':
      return [LOOK_PICTURE, 'Xem câu nói về ai và về gì, rồi nhìn tranh nhé!'];
    case 'picture-sentence':
      return [LOOK_PICTURE, 'Xem câu nói về ai và về gì nhé!'];
    case 'match-halves':
      return [
        'Đọc nửa đầu rồi thử từng nửa sau nhé!',
        'Đọc lại cả câu, nghe xuôi tai là đúng nhé!',
      ];
    case 'right-deed':
    case 'deed-true-false':
      return [
        'Đọc thật kĩ, đừng bỏ sót tiếng nào nhé!',
        'Thử nghĩ xem: làm vậy thì chuyện gì xảy ra?',
      ];
    case 'passage-picture':
      return [
        'Đọc từng câu một, xem bài nói về ai, về gì nhé!',
        'Tìm tranh có đủ hai thứ trong bài nhé!',
      ];
    case 'passage-question':
      return [
        'Đọc câu hỏi, rồi tìm chỗ nói điều ấy trong bài nhé!',
        'Đọc lại từng câu, so với từng nút nhé!',
      ];
    case 'passage-idea':
      return ['Đọc cả bài, xem ai làm gì nhé!', 'Câu nào chỉ đúng một nửa thì bỏ đi nhé!'];
    case 'passage-true-false':
      return ['Tìm chỗ nói điều ấy trong bài nhé!', 'So từng từ của câu này với bài nhé!'];
    case 'passage-events':
      return [
        'Đọc từng thẻ, tìm chỗ của nó trong bài nhé!',
        'Việc nào kể trước thì xếp trước nhé!',
      ];
    case 'find-in-sentence':
      return [LOOK_READ, 'Bỏ âm đầu đi, đọc phần còn lại nhé!'];
    case 'match-job':
      return ['Nghĩ xem mỗi người làm việc gì nhé!', 'Nghĩ xem việc ấy làm ở đâu nhé!'];
    case 'proper-name':
      return [
        'Tên người, tên nơi chốn thì viết hoa nhé!',
        'Xem chữ đầu của từng tiếng trong tên nhé!',
      ];
    case 'passage-pair':
      return [
        'Đọc câu hỏi, rồi tìm chỗ nói điều ấy trong bài nhé!',
        'Đọc lại từng câu, so với từng nút nhé!',
      ];
    case 'find-in-passage':
      return [LOOK_READ, 'Đọc từng tiếng, bỏ âm đầu rồi đọc phần còn lại nhé!'];
    case 'passage-gap':
      return ['Đọc cả câu, xem từ nào hợp nhé!', 'Thử từng nút vào chỗ trống, đọc lại cả câu nhé!'];
    case 'passage-about':
      return [
        'Đọc cả bài, xem các câu cùng nói về gì nhé!',
        'Điều nào chỉ có trong một câu thì bỏ đi nhé!',
      ];
    case 'passage-ending':
      return ['Đọc lại bài, nghĩ xem sau đó thế nào nhé!', 'Câu nào trái với bài thì bỏ đi nhé!'];
    case 'match':
      return item.story.key === 'matchRhymePicture'
        ? ['Gọi tên từng tranh, nghe xem có vần nào nhé!', LOOK_PICTURE]
        : ['Đọc từng tiếng, tìm tranh của nó nhé!', LOOK_PICTURE];
  }
}

describe('stages 1 to 4 generators', () => {
  it.each([1, 2, 3, 4])('stage %i: answerable, near distractors, learned sounds', (stage) => {
    const known = learnedBy(stage);
    const table = new Set(wordsUpTo(stage).map((word) => word.word));
    const byWord = new Map(wordsUpTo(stage).map((word) => [word.word, word]));
    for (const tier of TIERS)
      for (const item of items(stage, tier, true)) {
        expect(item.skillId).toBe(`viet1-stage${stage}`);
        expect(item.tier).toBe(tier);
        expect(Boolean(item.scene || item.word || item.needsVoice), `${item.kind}`).toBe(true);
        expect(item.hints).toHaveLength(1);
        expect(item.hints[0]).toHaveLength(2);
        expect(item.hints[0]?.map((hint) => renderVietPrompt(hint))).toEqual(expectedHints(item));
        // Listening and matching show their pictures as buttons, so hints may name them.
        if (!item.scene && item.kind !== 'listen-picture' && item.kind !== 'match')
          for (const hint of item.hints.flat())
            expect(renderVietPrompt(hint).toLowerCase()).not.toContain('tranh');
        // Nothing empty is asked: every word put into the story stands there, and the
        // rendered story names its sound, rhyme or tone.
        for (const value of Object.values(item.story.params ?? {}))
          expect(String(value).trim(), `${item.kind} ${item.word}`).not.toBe('');
        const story = renderVietPrompt(item.story);
        expect(story, item.kind).not.toMatch(/âm \?|vần \?|dấu \?|undefined|\{/);
        if (item.kind === 'true-false') expect(story).toBe('Từ này có đúng với tranh không?');
        if (item.kind === 'word-picture')
          expect(story).toBe(`Đọc từ này, chọn tranh đúng: ${item.word}`);
        if (item.kind === 'picture-word') expect(story).toBe('Nhìn tranh, chọn từ đúng.');
        if (item.kind === 'order') expect(story).toBe('Nhìn tranh, xếp các thẻ thành câu đúng.');
        // Every picture in the question differs from every other.
        if (item.scene?.kind === 'g1-word-picture')
          expect(new Set(item.scene.pictures).size).toBe(item.scene.pictures.length);
        const choice = choiceOf(item);
        const drawings = (choice?.options ?? []).map((option) => option.drawing).filter(Boolean);
        expect(new Set(drawings).size, item.kind).toBe(drawings.length);
        // Every syllable shown is learned, sound and unblocked. A spelling slip is shown
        // on purpose, so it is checked for blocking only, never skipped.
        const shown: { syllable: string; slip: boolean }[] = [
          ...(item.word ? item.word.split(' ') : []).map((syllable) => ({
            syllable,
            slip: false,
          })),
          ...(choice?.options.flatMap((option) =>
            String(option.label.params?.word ?? '')
              .split(' ')
              .filter(Boolean)
              .map((syllable) => ({
                syllable,
                slip: item.kind === 'fix-spelling' && !option.correct,
              })),
          ) ?? []),
        ];
        for (const { syllable, slip } of shown) {
          expect(isBlockedSyllable(syllable), `${item.kind}: ${syllable}`).toBe(false);
          if (slip) continue;
          const split = splitSyllable(syllable);
          expect(split, `${item.kind}: ${syllable}`).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), `${item.kind}: ${syllable}`).toBe(true);
          expect(known.rhymes.has(split.rhyme), `${item.kind}: ${syllable}`).toBe(true);
          expect(isSoundSyllable(syllable), `${item.kind}: ${syllable}`).toBe(true);
        }
        if (choice) {
          expect(choice.options.filter((option) => option.correct)).toHaveLength(1);
          const target = splitSyllable((item.word ?? '').split(' ')[0] as string);
          for (const option of choice.options) {
            if (option.correct) continue;
            const word = String(option.label.params?.word ?? option.id);
            const split = splitSyllable(word.split(' ')[0] as string);
            const near =
              split && target && (split.initial === target.initial || split.rhyme === target.rhyme);
            if (item.kind === 'fill-initial') {
              expect(word).not.toBe(target?.initial);
              continue;
            }
            // A spelling slip stands near by construction, even when it splits oddly.
            if (item.kind === 'fix-spelling') continue;
            expect(near, `${item.kind}: ${item.word} vs ${word}`).toBeTruthy();
            if (item.kind !== 'picture-word-tone')
              expect(table.has(word), `${item.kind}: ${word}`).toBe(true);
          }
        }
        for (const step of item.steps)
          if (step.kind === 'order' && step.rows) {
            const { initials, rhymes, tones } = step.rows;
            expect(initials).not.toContain('');
            expect([initials.length, rhymes.length, tones.length]).toEqual([3, 3, 3]);
            const toneOf = (name: string) =>
              (Object.keys(TONE_NAMES) as Tone[]).find((tone) => TONE_NAMES[tone] === name) as Tone;
            const alsoCalled = new Set(
              (byWord.get(item.word)?.alsoCalled ?? []).filter((name) => name !== item.word),
            );
            for (const initial of initials)
              for (const rhyme of rhymes)
                for (const tone of tones) {
                  const joined = joinSyllable(initial, rhyme, toneOf(tone));
                  expect(isBlockedSyllable(joined), joined).toBe(false);
                  // The cards never join to another right name of the picture.
                  if (item.kind === 'build') expect(alsoCalled.has(joined), joined).toBe(false);
                }
          }
      }
  });

  it.each([1, 2, 3, 4])('stage %i: at least 48 different questions each tier', (stage) => {
    for (const tier of TIERS)
      for (const voice of [true, false]) {
        const seen = new Set(items(stage, tier, voice).map(questionKey));
        expect(seen.size, `stage ${stage} tier ${tier} voice ${voice}`).toBeGreaterThanOrEqual(48);
      }
  });
});

describe('the hints of the later stages', () => {
  it.each(VIET1_WRITTEN_STAGES.filter((stage) => stage > 4))(
    'stage %i: every step carries the two hints written for its kind',
    (stage) => {
      for (const tier of TIERS)
        for (const item of items(stage, tier, true, 400)) {
          expect(item.hints).toHaveLength(item.steps.length);
          for (const pair of item.hints)
            expect(
              pair.map((hint) => renderVietPrompt(hint)),
              `${item.kind} tier ${tier}`,
            ).toEqual(expectedHints(item));
        }
    },
  );
});
