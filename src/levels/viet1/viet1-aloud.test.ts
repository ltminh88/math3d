// The speaker table, written by hand: every kind of question, both
// languages. The word to read and the word buttons are never read.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { vietItemForStage } from '../../viet1/viet-generators';
import { renderVietPrompt } from '../../viet1/viet-strings';
import { vietQuestionAloud, vietStepAloud } from './viet1-aloud';

const item = (kind: string, key: string, extra: object = {}): ReasoningItem =>
  ({
    skillId: 'viet1-stage1',
    tier: 1,
    kind,
    word: 'lá',
    story: { key, params: { word: 'lá', initial: 'b', rhyme: 'a', tone: 'sắc', blank: '…a' } },
    steps: [
      {
        kind: 'choice',
        prompt: { key: '' },
        options: [
          { id: 'lá', label: { key: 'word', params: { word: 'lá' } }, correct: true },
          { id: 'ba', label: { key: 'word', params: { word: 'ba' } }, correct: false },
        ],
      },
    ],
    work: [],
    ...extra,
  }) as ReasoningItem;

const TABLE: readonly [string, string, string, string][] = [
  [
    'picture-word',
    'pictureWord',
    'Nhìn tranh, chọn từ đúng.',
    'Look at the picture and choose the right word.',
  ],
  [
    'picture-word-tone',
    'pictureWordTone',
    'Nhìn tranh, chọn từ đúng dấu.',
    'Look at the picture and choose the word with the right tone.',
  ],
  [
    'word-picture',
    'wordPicture',
    'Đọc từ này, chọn tranh đúng.',
    'Read this word and choose the right picture.',
  ],
  [
    'build',
    'build',
    'Nhìn tranh, ghép tiếng đúng.',
    'Look at the picture and build the right syllable.',
  ],
  ['split', 'split', 'Tách tiếng này.', 'Split this syllable.'],
  [
    'fill-initial',
    'fillInitial',
    'Nhìn tranh, chọn âm đầu còn thiếu.',
    'Look at the picture and choose the missing first sound.',
  ],
  [
    'fix-spelling',
    'fixSpelling',
    'Nhìn tranh, chọn cách viết đúng.',
    'Look at the picture and choose the right spelling.',
  ],
  [
    'find-initial',
    'findInitial',
    'Tiếng nào bắt đầu bằng âm bờ?',
    'Which syllable begins with this sound?',
  ],
  ['find-rhyme', 'findRhyme', 'Tiếng nào có vần a?', 'Which syllable has this rhyme?'],
  ['find-tone', 'findTone', 'Tiếng nào có dấu sắc?', 'Which syllable has this tone?'],
  [
    'true-false',
    'trueFalse',
    'Từ này có đúng với tranh không?',
    'Does this word match the picture?',
  ],
  ['match', 'matchWordPicture', 'Nối tiếng với tranh đúng.', 'Match each word to its picture.'],
  [
    'order',
    'order',
    'Nhìn tranh, xếp các thẻ thành câu đúng.',
    'Look at the picture and put the cards into the right sentence.',
  ],
  [
    'listen-word',
    'listenWord',
    'Nghe từ được đọc, chọn tiếng đúng.',
    'Listen to the word and choose the right syllable.',
  ],
  [
    'fill-rhyme',
    'fillRhyme',
    'Nhìn tranh, chọn vần còn thiếu.',
    'Look at the picture and choose the missing rhyme.',
  ],
  [
    'order-word',
    'orderWord',
    'Nhìn tranh, xếp hai tiếng thành từ đúng.',
    'Look at the picture and put the two syllables in order.',
  ],
  ['match', 'matchRhymePicture', 'Nối vần với tranh đúng.', 'Match each rhyme to its picture.'],
  [
    'fill-last',
    'fillLast',
    'Nhìn tranh, chọn tiếng cuối còn thiếu.',
    'Look at the picture and choose the missing last syllable.',
  ],
  [
    'fix-final',
    'fixFinal',
    'Nhìn tranh, chọn từ viết đúng.',
    'Look at the picture and choose the word written right.',
  ],
  [
    'fill-word',
    'fillWord',
    'Nhìn tranh, chọn từ còn thiếu.',
    'Look at the picture and choose the missing word.',
  ],
  [
    'match-sentence',
    'matchSentence',
    'Nối câu với tranh đúng.',
    'Match each sentence to its picture.',
  ],
  [
    'listen-sentence',
    'listenSentence',
    'Nghe câu được đọc, chọn tranh đúng.',
    'Listen to the sentence and choose the right picture.',
  ],
  [
    'fix-sentence',
    'fixSentence',
    'Câu này sai một từ, chọn từ đúng.',
    'One word in this sentence is wrong. Choose the right one.',
  ],
  [
    'sentence-picture',
    'sentencePicture',
    'Đọc câu này, chọn tranh đúng.',
    'Read this sentence and choose the right picture.',
  ],
  [
    'picture-sentence',
    'pictureSentence',
    'Nhìn tranh, chọn câu đúng.',
    'Look at the picture and choose the right sentence.',
  ],
  [
    'sentence-true-false',
    'sentenceTrueFalse',
    'Câu này có đúng với tranh không?',
    'Does this sentence match the picture?',
  ],
  ['fill-word', 'fillWordNoPicture', 'Chọn từ còn thiếu.', 'Choose the missing word.'],
  [
    'order',
    'orderNoPicture',
    'Xếp các thẻ thành câu đúng.',
    'Put the cards into the right sentence.',
  ],
];

describe('what the speaker reads', () => {
  it('the command alone, every kind, both languages', () => {
    for (const [kind, key, vi, en] of TABLE) {
      setLanguage('vi');
      expect(vietQuestionAloud(item(kind, key)), kind).toBe(vi);
      setLanguage('en');
      expect(vietQuestionAloud(item(kind, key)), kind).toBe(en);
    }
    setLanguage('vi');
  });

  it('a listening question reads its word after the command, in Vietnamese only', () => {
    const listening = item('listen-picture', 'listenPicture', { spoken: 'lá' });
    setLanguage('vi');
    expect(vietQuestionAloud(listening)).toBe('Nghe từ được đọc, chọn tranh đúng. lá.');
    setLanguage('en');
    expect(vietQuestionAloud(listening)).toBe('Listen to the word and choose the right picture.');
    const word = item('listen-word', 'listenWord', { spoken: 'lá' });
    setLanguage('vi');
    expect(vietQuestionAloud(word)).toBe('Nghe từ được đọc, chọn tiếng đúng. lá.');
    setLanguage('en');
    expect(vietQuestionAloud(word)).toBe('Listen to the word and choose the right syllable.');
    setLanguage('vi');
  });

  it('a passage is never read: the command, then the step question', () => {
    const passage = {
      ...item('passage-question', 'pictureSentence'),
      story: {
        key: 'pictureSentence',
        params: { passage: 'Bé đi học sớm.', question: 'Bé đi đâu?' },
      },
      steps: [
        {
          kind: 'choice',
          prompt: { key: 'word', params: { word: 'Bé đi đâu?' } },
          options: [],
        },
      ],
    } as unknown as ReasoningItem;
    setLanguage('vi');
    expect(vietQuestionAloud(passage)).toBe('Nhìn tranh, chọn câu đúng. Bé đi đâu?');
    expect(vietStepAloud(passage, 0)).toBe('Bé đi đâu?');
    setLanguage('en');
    expect(vietQuestionAloud(passage)).toBe('Look at the picture and choose the right sentence.');
    expect(vietStepAloud(passage, 0)).toBe('');
    const idea = {
      ...passage,
      kind: 'passage-idea',
      steps: [{ kind: 'choice', prompt: { key: 'passageIdeaPrompt' }, options: [] }],
    } as unknown as ReasoningItem;
    expect(vietStepAloud(idea, 0)).toBe('Which sentence tells the whole story?');
    setLanguage('vi');
  });

  it('real passage questions: the open step is read, the passage never is', () => {
    for (const stage of [17, 19, 21, 22, 23]) {
      for (const tier of [1, 2, 3] as const) {
        for (let seed = 1; seed <= 200; seed++) {
          const one = vietItemForStage(stage, mulberry32(seed * 31 + stage), tier, {
            voice: true,
          });
          if (!one.kind?.startsWith('passage-') && one.kind !== 'find-in-passage') continue;
          const passageText = String(one.story.params?.passage ?? '');
          for (const language of ['vi', 'en'] as const) {
            setLanguage(language);
            one.steps.forEach((step, at) => {
              const aloud = vietQuestionAloud(one as ReasoningItem, at);
              const where = `stage ${stage} tier ${tier} seed ${seed} ${language} step ${at}`;
              const prompt = step.prompt;
              if (prompt?.key && !(language === 'en' && prompt.key === 'word')) {
                expect(aloud, where).toContain(renderVietPrompt(prompt).trim());
              }
              for (const sentence of passageText.split(/(?<=[.!?])\s+/)) {
                if (sentence.length > 12) expect(aloud, where).not.toContain(sentence);
              }
              const statement = (step as { statement?: { params?: { word?: string } } }).statement
                ?.params?.word;
              if (statement) expect(aloud, where).not.toContain(statement);
              const right = (
                step as { options?: { correct?: boolean; label: never }[] }
              ).options?.find((option) => option.correct);
              if (right) {
                const label = renderVietPrompt(right.label);
                if (label.length > 3 && !aloud.includes(renderVietPrompt(prompt ?? { key: '' }))) {
                  expect(aloud, where).not.toContain(label);
                } else if (label.length > 3) {
                  const asked = renderVietPrompt(prompt ?? { key: '' });
                  if (!asked.includes(label)) expect(aloud, where).not.toContain(label);
                }
              }
            });
          }
        }
      }
    }
    setLanguage('vi');
  });

  it('never reads the word buttons', () => {
    setLanguage('vi');
    for (const [kind, key] of TABLE) expect(vietQuestionAloud(item(kind, key))).not.toContain('ba');
  });
});
