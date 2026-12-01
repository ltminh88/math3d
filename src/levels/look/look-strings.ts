import type { defineStrings } from '../../i18n/i18n';

/**
 * Look strings (vi source, en mirror) for 7-9 year olds: short sentences, VLM named
 * through `tc('guideName')`. The run's own strings live in Phase 1B's `english-strings`.
 */
const define = (defineFn: typeof defineStrings) =>
  defineFn('look', {
    vi: {
      title: 'Đảo Look',
      intro:
        'Đảo Look mở rồi! Ngọn hải đăng đang chờ bạn thắp sáng. Mỗi câu đúng là một tia sáng — đủ {count} câu thì hải đăng sáng rực cả đảo.',
      stageName: 'Chặng {n}/{total} · {block}',
      doneTitle: 'Ngọn hải đăng đã sáng rực!',
      doneLine: 'Bạn đã nghe, nhìn và chọn đúng các từ trong sách Look. Giỏi quá!',
      doneScore: 'Đúng {correct}/{total} câu',
      emptyLine: 'Bài tập tiếng Anh đang được chuẩn bị, bạn quay lại sau nhé!',
      bonusLine: 'Thưởng lần đầu hoàn thành: +{xp} XP · +{coins} xu',
      stars: '{n}/3 sao',
      stageLine: 'Chặng {n}/{m} · {stars} sao',
      zoomIn: 'Phóng to',
      zoomOut: 'Thu nhỏ',
      backToGate: 'Về cổng',
    },
    en: {
      title: 'Look Island',
      intro:
        'Look Island is open! The lighthouse is waiting for you to light it. Every right answer is a beam of light — {count} answers and the lighthouse shines over the whole island.',
      stageName: 'Stage {n}/{total} · {block}',
      doneTitle: 'The lighthouse is shining bright!',
      doneLine: 'You listened, looked and picked the right words from the Look book. Well done!',
      doneScore: '{correct} of {total} right',
      emptyLine: 'The English exercises are being prepared — come back soon!',
      bonusLine: 'First clear bonus: +{xp} XP · +{coins} coins',
      stars: '{n}/3 stars',
      stageLine: 'Stage {n}/{m} · {stars} stars',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      backToGate: 'Back to the gate',
    },
  });

export type LookStrings = ReturnType<typeof define>;
let cached: LookStrings | undefined;

export function lookStrings(defineFn: typeof defineStrings): LookStrings {
  cached ??= define(defineFn);
  return cached;
}
