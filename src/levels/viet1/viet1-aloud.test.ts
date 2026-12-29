// The speaker table, written by hand: every kind of question, both
// languages. The word to read and the word buttons are never read.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { vietQuestionAloud } from './viet1-aloud';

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
    'Nhìn tranh, chọn tiếng đúng.',
    'Look at the picture and choose the right word.',
  ],
  [
    'picture-word-tone',
    'pictureWordTone',
    'Nhìn tranh, chọn tiếng đúng dấu.',
    'Look at the picture and choose the word with the right tone.',
  ],
  [
    'word-picture',
    'wordPicture',
    'Đọc tiếng này, chọn tranh đúng.',
    'Read this word and choose the right picture.',
  ],
  [
    'build',
    'build',
    'Nhìn tranh, ghép tiếng đúng.',
    'Look at the picture and build the right word.',
  ],
  ['split', 'split', 'Tách tiếng này.', 'Split this word.'],
  [
    'fill-initial',
    'fillInitial',
    'Nhìn tranh, chọn âm đầu còn thiếu: …a',
    'Look at the picture and choose the missing first sound: …a',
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
    'Which word begins with the sound bờ?',
  ],
  ['find-rhyme', 'findRhyme', 'Tiếng nào có vần a?', 'Which word has the rhyme a?'],
  ['find-tone', 'findTone', 'Tiếng nào có dấu sắc?', 'Which word has the sắc tone?'],
  [
    'true-false',
    'trueFalse',
    'Nhìn tranh: tiếng này đúng hay sai?',
    'Look at the picture: is this word right or wrong?',
  ],
  [
    'order',
    'order',
    'Nhìn tranh, xếp các thẻ thành cụm từ đúng.',
    'Look at the picture and put the cards in the right order.',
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
    expect(vietQuestionAloud(listening)).toBe('Nghe tiếng được đọc, chọn tranh đúng. lá.');
    setLanguage('en');
    expect(vietQuestionAloud(listening)).toBe('Listen to the word and choose the right picture.');
    setLanguage('vi');
  });

  it('never reads the word buttons', () => {
    setLanguage('vi');
    for (const [kind, key] of TABLE) expect(vietQuestionAloud(item(kind, key))).not.toContain('ba');
  });
});
