import type { defineStrings } from '../../i18n/i18n';
import type { LookStrings } from '../look/look-strings';

/**
 * Extra-book strings (vi source, en mirror): the same keys as the Look strings, so the Look
 * panel and celebration show them unchanged.
 */
const define = (defineFn: typeof defineStrings): LookStrings =>
  defineFn('look-ex', {
    vi: {
      title: 'Sách Extra LOOK',
      intro:
        'Mở sách Extra LOOK nào! Mỗi câu đúng là một tia sáng cho ngọn hải đăng — đủ {count} câu là xong bài.',
      stageName: 'Sách Extra · Chặng {n}/{total} · {block}',
      doneTitle: 'Xong một bài trong sách Extra!',
      doneLine: 'Bạn đã luyện thêm các từ trong sách Look. Giỏi quá!',
      doneScore: 'Đúng {correct}/{total} câu',
      emptyLine: 'Bài này trong sách Extra đang được chuẩn bị, bạn quay lại sau nhé!',
      bonusLine: 'Thưởng lần đầu hoàn thành: +{xp} XP · +{coins} xu',
      stars: '{n}/3 sao',
      stageLine: 'Chặng {n}/{m} · {stars} sao',
      zoomIn: 'Phóng to',
      zoomOut: 'Thu nhỏ',
      backToGate: 'Về cổng',
    },
    en: {
      title: 'LOOK Extra Book',
      intro:
        'Open the LOOK extra book! Every right answer is a beam for the lighthouse — {count} answers and the lesson is done.',
      stageName: 'Extra Book · Stage {n}/{total} · {block}',
      doneTitle: 'One extra-book lesson done!',
      doneLine: 'You practised the words from the Look book some more. Well done!',
      doneScore: '{correct} of {total} right',
      emptyLine: 'This extra-book lesson is being prepared — come back soon!',
      bonusLine: 'First clear bonus: +{xp} XP · +{coins} coins',
      stars: '{n}/3 stars',
      stageLine: 'Stage {n}/{m} · {stars} stars',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      backToGate: 'Back to the gate',
    },
  });

let cached: LookStrings | undefined;

export function lookExStrings(defineFn: typeof defineStrings): LookStrings {
  cached ??= define(defineFn);
  return cached;
}
