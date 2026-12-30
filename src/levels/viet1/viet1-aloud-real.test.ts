// Real questions through the speaker: every line it reads matches a
// hand-written pattern, and only an initial sound, a rhyme or a tone name
// may stand in the changing place. Listening adds its spoken word.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { vietItemForStage } from '../../viet1/viet-generators';
import { INITIAL_ALOUD, vietQuestionAloud } from './viet1-aloud';

const INITIALS = Object.values(INITIAL_ALOUD);
const TONES = ['ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng'];
const RHYMES = [
  'ach',
  'êch',
  'ich',
  'och',
  'uch',
  'anh',
  'ênh',
  'inh',
  'ong',
  'ưu',
  'ươu',
  'a',
  'ă',
  'â',
  'e',
  'ê',
  'i',
  'o',
  'ô',
  'ơ',
  'u',
  'ư',
  'y',
  'ai',
  'ao',
  'au',
  'ay',
  'eo',
  'ia',
  'iê',
  'io',
  'iu',
  'oa',
  'oe',
  'oi',
  'ôi',
  'ơi',
  'ua',
  'ưa',
  'uê',
  'ui',
  'uy',
  'uô',
  'ươ',
  'ưa',
  'yê',
  'an',
  'ăn',
  'ân',
  'en',
  'ên',
  'in',
  'on',
  'ôn',
  'ơn',
  'un',
  'am',
  'ăm',
  'âm',
  'em',
  'êm',
  'im',
  'om',
  'ôm',
  'ơm',
  'um',
  'ang',
  'ăng',
  'âng',
  'eng',
  'ênh',
  'inh',
  'ong',
  'ông',
  'ơng',
  'ung',
  'ưng',
  'ac',
  'ăc',
  'âc',
  'ec',
  'êch',
  'ich',
  'oc',
  'ôc',
  'uc',
  'ưc',
  'at',
  'ăt',
  'ât',
  'et',
  'êt',
  'it',
  'ot',
  'ôt',
  'ơt',
  'ut',
  'ưt',
  'ap',
  'ăp',
  'âp',
  'ep',
  'êp',
  'ip',
  'op',
  'ôp',
  'ơp',
  'up',
  'ai',
  'âu',
  'ây',
  'êu',
  'iu',
  'oai',
  'oay',
  'uây',
  'uôi',
  'ươi',
  'iêu',
  'yêu',
  'oao',
  'oeo',
  'uau',
  'uêu',
  'uya',
  'uyê',
  'uân',
  'uât',
  'uân',
  'oan',
  'oăn',
  'oang',
  'oăng',
  'oanh',
  'oach',
  'uynh',
  'uich',
  'oet',
  'uêt',
  'uêch',
  'uê',
  'uya',
  'uy',
];

const FIXED = new Set([
  'Nhìn tranh, chọn từ đúng.',
  'Nhìn tranh, chọn từ đúng dấu.',
  'Đọc từ này, chọn tranh đúng.',
  'Nhìn tranh, ghép tiếng đúng.',
  'Tách tiếng này.',
  'Nhìn tranh, chọn âm đầu còn thiếu.',
  'Nghe từ được đọc, chọn tranh đúng.',
  'Nhìn tranh, chọn cách viết đúng.',
  'Tiếng nào không có dấu thanh?',
  'Từ này có đúng với tranh không?',
  'Nhìn tranh, xếp các thẻ thành câu đúng.',
  'Nối tiếng với tranh đúng.',
  'Look at the picture and choose the right word.',
  'Look at the picture and choose the word with the right tone.',
  'Read this word and choose the right picture.',
  'Look at the picture and build the right syllable.',
  'Split this syllable.',
  'Look at the picture and choose the missing first sound.',
  'Listen to the word and choose the right picture.',
  'Look at the picture and choose the right spelling.',
  'Which syllable begins with this sound?',
  'Which syllable has this rhyme?',
  'Which syllable has this tone?',
  'Which syllable has no tone mark?',
  'Does this word match the picture?',
  'Look at the picture and put the cards into the right sentence.',
  'Match each word to its picture.',
  'Nối vần với tranh đúng.',
  'Nghe từ được đọc, chọn tiếng đúng.',
  'Nhìn tranh, chọn vần còn thiếu.',
  'Nhìn tranh, xếp hai tiếng thành từ đúng.',
  'Nhìn tranh, chọn tiếng cuối còn thiếu.',
  'Nhìn tranh, chọn từ viết đúng.',
  'Match each rhyme to its picture.',
  'Listen to the word and choose the right syllable.',
  'Look at the picture and choose the missing rhyme.',
  'Look at the picture and put the two syllables in order.',
  'Look at the picture and choose the missing last syllable.',
  'Look at the picture and choose the word written right.',
]);

function fits(line: string): boolean {
  if (FIXED.has(line)) return true;
  const initial = /^Tiếng nào bắt đầu bằng âm (.+)\?$/.exec(line);
  if (initial) return INITIALS.includes(initial[1] as string);
  const rhyme = /^Tiếng nào có vần (.+)\?$/.exec(line);
  if (rhyme) return RHYMES.includes(rhyme[1] as string);
  const tone = /^Tiếng nào có dấu (.+)\?$/.exec(line);
  if (tone) return TONES.includes(tone[1] as string);
  return false;
}

describe('the speaker on real questions', () => {
  it('8 stages, 3 tiers, 300 seeds, both languages', { timeout: 120_000 }, () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (let stage = 1; stage <= 8; stage++)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 1; seed <= 300; seed++) {
            const item = vietItemForStage(stage, mulberry32(seed * 31 + stage), tier, {
              voice: language === 'vi',
            });
            const line = vietQuestionAloud(item);
            const spoken = language === 'vi' && item.spoken ? ` ${item.spoken}.` : '';
            const command = spoken && line.endsWith(spoken) ? line.slice(0, -spoken.length) : line;
            expect(
              fits(command),
              `${language} stage ${stage} tier ${tier} seed ${seed}: ${line}`,
            ).toBe(true);
          }
    }
    setLanguage('vi');
  });
});
