// The few words the pictures themselves carry: the recount button, the cloth, and the label of a
// picture with two kinds of thing. They name the things and never say how many there are.
import { defineStrings } from '../../i18n/i18n';

export const grade1PictureWords = defineStrings('grade1Pictures', {
  vi: {
    recount: 'Đếm lại',
    clothOver: 'Khăn che {thing}',
    pictureOfTwo: 'Hình vẽ: {thing} và {other}',
  },
  en: {
    recount: 'Count again',
    clothOver: 'A cloth over the {thing}',
    pictureOfTwo: 'Picture: {thing} and {other}',
  },
});
