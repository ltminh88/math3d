import type { defineStrings } from '../../i18n/i18n';
import type { LookStrings } from '../look/look-strings';

/**
 * LOOK workbook strings (vi source, en mirror): the same keys as the Look strings, so the
 * Look panel and celebration show them unchanged.
 */
const define = (defineFn: typeof defineStrings): LookStrings =>
  defineFn('look-wb', {
    vi: {
      title: 'Vở bài tập LOOK',
      intro:
        'Mở vở bài tập LOOK nào! Mỗi câu đúng là một tia sáng cho ngọn hải đăng — đủ {count} câu là xong bài.',
      stageName: 'Vở bài tập · Chặng {n}/{total} · {block}',
      doneTitle: 'Xong một bài trong vở!',
      doneLine: 'Bạn đã luyện lại các từ trong sách Look. Giỏi quá!',
      doneScore: 'Đúng {correct}/{total} câu',
      emptyLine: 'Bài này trong vở đang được chuẩn bị, bạn quay lại sau nhé!',
      bonusLine: 'Thưởng lần đầu hoàn thành: +{xp} XP · +{coins} xu',
      stars: '{n}/3 sao',
      stageLine: 'Chặng {n}/{m} · {stars} sao',
      zoomIn: 'Phóng to',
      zoomOut: 'Thu nhỏ',
      backToGate: 'Về cổng',
    },
    en: {
      title: 'LOOK Workbook',
      intro:
        'Open the LOOK workbook! Every right answer is a beam for the lighthouse — {count} answers and the lesson is done.',
      stageName: 'Workbook · Stage {n}/{total} · {block}',
      doneTitle: 'One workbook lesson done!',
      doneLine: 'You practised the words from the Look book again. Well done!',
      doneScore: '{correct} of {total} right',
      emptyLine: 'This workbook lesson is being prepared — come back soon!',
      bonusLine: 'First clear bonus: +{xp} XP · +{coins} coins',
      stars: '{n}/3 stars',
      stageLine: 'Stage {n}/{m} · {stars} stars',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      backToGate: 'Back to the gate',
    },
  });

let cached: LookStrings | undefined;

export function lookWbStrings(defineFn: typeof defineStrings): LookStrings {
  cached ??= define(defineFn);
  return cached;
}
