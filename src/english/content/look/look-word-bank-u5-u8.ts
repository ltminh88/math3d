// Look word banks, units 5–8 (two-modes Phase 4, self-written): core words +
// reading-extra words per unit, with Vietnamese glosses and pictures.
// Unit 8 adds the action verbs the farm pattern drills (can/can't).
import type { EnglishWord } from '../../english-types';
import {
  SVG_BANK,
  SVG_BED,
  SVG_FACE,
  SVG_MUSEUM,
  SVG_SHOWER,
  SVG_SKELETON,
  SVG_TABLE,
  SVG_THUMB,
} from './look-svg-pictures';

/** Unit 5 — body (8 core + 4 reading, + 3 in 2B). */
export const LOOK_U5_WORDS: readonly EnglishWord[] = [
  { word: 'hand', gloss: 'bàn tay', picture: '✋' },
  { word: 'foot', gloss: 'bàn chân', picture: '🦶' },
  { word: 'nose', gloss: 'mũi', picture: '👃' },
  { word: 'mouth', gloss: 'miệng', picture: '👄' },
  { word: 'ear', gloss: 'tai', picture: '👂' },
  { word: 'eye', gloss: 'mắt', picture: '👁️' },
  { word: 'hair', gloss: 'tóc', picture: '💇' },
  { word: 'arm', gloss: 'cánh tay', picture: '💪' },
  { word: 'leg', gloss: 'chân', picture: '🦵' },
  { word: 'head', gloss: 'đầu', picture: '🙂' },
  { word: 'tooth', gloss: 'răng', picture: '🦷' },
  { word: 'finger', gloss: 'ngón tay', picture: '👆' },
  // 2B: knee would reuse leg's picture, so the unit adds face/tongue/thumb.
  // face and thumb are self-drawn SVGs: the 😊/👍 emojis already picture the
  // Starter words happy/good.
  { word: 'face', gloss: 'khuôn mặt', picture: SVG_FACE },
  { word: 'tongue', gloss: 'lưỡi', picture: '👅' },
  { word: 'thumb', gloss: 'ngón tay cái', picture: SVG_THUMB },
  // R226 reading-extra (reviewer's name check): skeleton is a self-drawn
  // stick skeleton; body reuses the standing-person picture.
  { word: 'skeleton', gloss: 'bộ xương', picture: SVG_SKELETON },
  { word: 'body', gloss: 'cơ thể', picture: '🧍' },
];

/** Unit 6 — home rooms and furniture (8 core + 3 reading, + 4 in 2B). */
export const LOOK_U6_WORDS: readonly EnglishWord[] = [
  { word: 'kitchen', gloss: 'bếp', picture: '🍳' },
  { word: 'bedroom', gloss: 'phòng ngủ', picture: '🛏️' },
  { word: 'bathroom', gloss: 'phòng tắm', picture: '🚿' },
  { word: 'living room', gloss: 'phòng khách', picture: '🛋️' },
  { word: 'table', gloss: 'cái bàn', picture: SVG_TABLE },
  { word: 'chair', gloss: 'ghế', picture: '🪑' },
  { word: 'lamp', gloss: 'đèn', picture: '💡' },
  { word: 'TV', gloss: 'ti-vi', picture: '📺' },
  { word: 'door', gloss: 'cánh cửa', picture: '🚪' },
  { word: 'clock', gloss: 'đồng hồ', picture: '🕐' },
  { word: 'mirror', gloss: 'gương', picture: '🪞' },
  // 2B: more of the home.
  { word: 'house', gloss: 'ngôi nhà', picture: '🏠' },
  { word: 'window', gloss: 'cửa sổ', picture: '🪟' },
  { word: 'garden', gloss: 'khu vườn', picture: '🌻' },
  { word: 'bath', gloss: 'bồn tắm', picture: '🛁' },
  // R226: bed, cabinet and shower are syllabus U6 key words (reviewer's
  // name check). Bed and shower are self-drawn SVGs — 🛏️ is the bedroom
  // picture and 🚿 is the bathroom picture in this same pool.
  { word: 'bed', gloss: 'giường', picture: SVG_BED },
  { word: 'cabinet', gloss: 'tủ', picture: '🗄️' },
  { word: 'shower', gloss: 'vòi sen', picture: SVG_SHOWER },
];

/** Unit 7 — town places (8 core + 4 reading, + 6 in 2B). */
export const LOOK_U7_WORDS: readonly EnglishWord[] = [
  { word: 'school', gloss: 'trường học', picture: '🏫' },
  { word: 'park', gloss: 'công viên', picture: '🌳' },
  { word: 'hospital', gloss: 'bệnh viện', picture: '🏥' },
  { word: 'shop', gloss: 'cửa hàng', picture: '🏪' },
  { word: 'bank', gloss: 'ngân hàng', picture: SVG_BANK },
  { word: 'store', gloss: 'cửa hiệu', picture: '🏬' },
  { word: 'library', gloss: 'thư viện', picture: '📚' },
  { word: 'cinema', gloss: 'rạp chiếu phim', picture: '🎬' },
  { word: 'post office', gloss: 'bưu điện', picture: '📮' },
  { word: 'restaurant', gloss: 'nhà hàng', picture: '🍽️' },
  { word: 'bus stop', gloss: 'trạm xe buýt', picture: '🚏' },
  { word: 'bridge', gloss: 'cây cầu', picture: '🌉' },
  // 2B: more town places.
  { word: 'zoo', gloss: 'sở thú', picture: '🦒' },
  { word: 'museum', gloss: 'bảo tàng', picture: SVG_MUSEUM },
  { word: 'market', gloss: 'chợ', picture: '🛒' },
  { word: 'police station', gloss: 'đồn cảnh sát', picture: '🚔' },
  { word: 'fire station', gloss: 'trạm cứu hỏa', picture: '🚒' },
  { word: 'swimming pool', gloss: 'bể bơi', picture: '🏊' },
  // R226: playground, street and town center are syllabus U7 key words
  // (reviewer's name check).
  { word: 'playground', gloss: 'sân chơi', picture: '🛝' },
  { word: 'street', gloss: 'đường phố', picture: '🛣️' },
  { word: 'town center', gloss: 'trung tâm thành phố', picture: '🏙️' },
];

/** Unit 8 — farm animals (8 core) + action verbs (7) + reading (3), + 3 in 2B. */
export const LOOK_U8_WORDS: readonly EnglishWord[] = [
  { word: 'cow', gloss: 'con bò', picture: '🐄' },
  { word: 'pig', gloss: 'con lợn', picture: '🐷' },
  { word: 'duck', gloss: 'con vịt', picture: '🦆' },
  { word: 'horse', gloss: 'con ngựa', picture: '🐴' },
  { word: 'sheep', gloss: 'con cừu', picture: '🐑' },
  { word: 'goat', gloss: 'con dê', picture: '🐐' },
  { word: 'chicken', gloss: 'con gà', picture: '🐔' },
  { word: 'dog', gloss: 'con chó', picture: '🐶' },
  { word: 'swim', gloss: 'bơi', picture: '🏊' },
  { word: 'run', gloss: 'chạy', picture: '🏃' },
  { word: 'jump', gloss: 'nhảy', picture: '🤸' },
  { word: 'fly', gloss: 'bay', picture: '🕊️' },
  { word: 'climb', gloss: 'leo', picture: '🧗' },
  { word: 'sing', gloss: 'hát', picture: '🎤' },
  { word: 'eat', gloss: 'ăn', picture: '🍽️' },
  { word: 'frog', gloss: 'con ếch', picture: '🐸' },
  { word: 'bee', gloss: 'con ong', picture: '🐝' },
  { word: 'butterfly', gloss: 'con bướm', picture: '🦋' },
  // 2B: more animals.
  { word: 'cat', gloss: 'con mèo', picture: '🐱' },
  { word: 'mouse', gloss: 'con chuột', picture: '🐭' },
  { word: 'rabbit', gloss: 'con thỏ', picture: '🐰' },
  // R226: bird, donkey, walk and talk are syllabus U8 key words
  // (reviewer's name check).
  { word: 'bird', gloss: 'con chim', picture: '🐦' },
  { word: 'donkey', gloss: 'con lừa', picture: '🫏' },
  { word: 'walk', gloss: 'đi bộ', picture: '🚶' },
  { word: 'talk', gloss: 'nói chuyện', picture: '💬' },
];
