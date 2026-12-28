// Look word banks, units 1–4 (two-modes Phase 4, self-written): core words +
// reading-extra words per unit, with Vietnamese glosses and pictures.
// American spelling (eraser, mom). Every word has a picture.
import type { EnglishWord } from '../../english-types';
import { SVG_FRIEND } from './look-friend-picture';
import {
  SVG_BAT,
  SVG_BOARD,
  SVG_DESK,
  SVG_ERASER,
  SVG_MARBLE,
  SVG_NURSE_CAP,
  SVG_PENCIL_CASE,
  SVG_POSTER,
  SVG_SHARPENER,
} from './look-svg-pictures';

/** Unit 1 — school things (8 core + 4 reading, + 4 in 2B). */
export const LOOK_U1_WORDS: readonly EnglishWord[] = [
  { word: 'pen', gloss: 'bút mực', picture: '🖊️' },
  { word: 'pencil', gloss: 'bút chì', picture: '✏️' },
  { word: 'book', gloss: 'quyển sách', picture: '📖' },
  { word: 'bag', gloss: 'cặp sách', picture: '🎒' },
  { word: 'ruler', gloss: 'thước kẻ', picture: '📏' },
  { word: 'eraser', gloss: 'cục tẩy', picture: SVG_ERASER },
  { word: 'crayon', gloss: 'bút sáp màu', picture: '🖍️' },
  { word: 'desk', gloss: 'bàn học', picture: SVG_DESK },
  { word: 'notebook', gloss: 'vở', picture: '📓' },
  { word: 'scissors', gloss: 'kéo', picture: '✂️' },
  { word: 'glue', gloss: 'keo dán', picture: '🧴' },
  { word: 'lunchbox', gloss: 'hộp cơm trưa', picture: '🍱' },
  // 2B: more school things (pencil case + sharpener are self-drawn SVGs).
  { word: 'pencil case', gloss: 'hộp bút', picture: SVG_PENCIL_CASE },
  { word: 'sharpener', gloss: 'cái gọt bút chì', picture: SVG_SHARPENER },
  { word: 'paper', gloss: 'giấy', picture: '📄' },
  { word: 'board', gloss: 'bảng', picture: SVG_BOARD },
  // R226 reading-extra (reviewer's name check): poster is a self-drawn
  // SVG — 🖼️ is the listen placeholder picture, so it cannot be a word
  // picture (schema test). Classroom reuses the school picture.
  { word: 'poster', gloss: 'áp phích', picture: SVG_POSTER },
  { word: 'classroom', gloss: 'lớp học', picture: '🏫' },
];

/** Unit 2 — toys (8 core + 3 reading, + 5 in 2B). */
export const LOOK_U2_WORDS: readonly EnglishWord[] = [
  { word: 'ball', gloss: 'quả bóng', picture: '⚽' },
  { word: 'doll', gloss: 'búp bê', picture: '🪆' },
  { word: 'kite', gloss: 'con diều', picture: '🪁' },
  { word: 'robot', gloss: 'rô-bốt', picture: '🤖' },
  { word: 'car', gloss: 'ô tô', picture: '🚗' },
  { word: 'train', gloss: 'tàu hỏa', picture: '🚂' },
  { word: 'teddy bear', gloss: 'gấu bông', picture: '🧸' },
  { word: 'blocks', gloss: 'khối xếp hình', picture: '🧱' },
  { word: 'yo-yo', gloss: 'con quay yo-yo', picture: '🪀' },
  { word: 'puzzle', gloss: 'trò xếp hình', picture: '🧩' },
  { word: 'balloon', gloss: 'quả bóng bay', picture: '🎈' },
  // 2B: more toys and games.
  { word: 'plane', gloss: 'máy bay', picture: '✈️' },
  { word: 'bike', gloss: 'xe đạp', picture: '🚲' },
  { word: 'drum', gloss: 'trống', picture: '🥁' },
  { word: 'guitar', gloss: 'đàn ghi-ta', picture: '🎸' },
  { word: 'computer', gloss: 'máy tính', picture: '💻' },
  // R226: bat (the toy bat — self-drawn SVG; the phonics `bat` is the
  // animal) and game are syllabus U2 key words (reviewer's name check).
  // Marble is a reading-extra word (self-drawn glass ball).
  { word: 'bat', gloss: 'gậy đánh bóng', picture: SVG_BAT },
  { word: 'game', gloss: 'trò chơi', picture: '🎲' },
  { word: 'marble', gloss: 'viên bi', picture: SVG_MARBLE },
];

/** Unit 3 — people and roles (8 core + 3 reading, + 7 in 2B). */
export const LOOK_U3_WORDS: readonly EnglishWord[] = [
  { word: 'teacher', gloss: 'giáo viên', picture: '👩‍🏫' },
  { word: 'doctor', gloss: 'bác sĩ', picture: '🧑‍⚕️' },
  { word: 'farmer', gloss: 'nông dân', picture: '🧑‍🌾' },
  { word: 'cook', gloss: 'đầu bếp', picture: '🧑‍🍳' },
  { word: 'singer', gloss: 'ca sĩ', picture: '🧑‍🎤' },
  { word: 'police officer', gloss: 'cảnh sát', picture: '👮' },
  { word: 'firefighter', gloss: 'lính cứu hỏa', picture: '🧑‍🚒' },
  { word: 'driver', gloss: 'tài xế', picture: '🚗' },
  { word: 'student', gloss: 'học sinh', picture: '🧑‍🎓' },
  { word: 'pilot', gloss: 'phi công', picture: '👨‍✈️' },
  { word: 'artist', gloss: 'họa sĩ', picture: '👩‍🎨' },
  // 2B: people (the nurse wears a self-drawn cap, so a child can tell her
  // from the doctor at a glance in listen-pick-picture).
  { word: 'boy', gloss: 'bé trai', picture: '👦' },
  { word: 'girl', gloss: 'bé gái', picture: '👧' },
  { word: 'man', gloss: 'đàn ông', picture: '👨' },
  { word: 'woman', gloss: 'phụ nữ', picture: '👩' },
  { word: 'child', gloss: 'đứa trẻ', picture: '🧒' },
  { word: 'nurse', gloss: 'y tá', picture: SVG_NURSE_CAP },
  { word: 'worker', gloss: 'công nhân', picture: '👷' },
  // R226: classmate and friend are syllabus U3 key words (reviewer's name
  // check); friend stays in U4 too — the bank dedups by name and each
  // unit's pool filters by its own skill, so the shared word is fine.
  // Museum and dinosaur are reading-extra words (museum reuses the U7
  // entry — same word, same picture).
  { word: 'classmate', gloss: 'bạn cùng lớp', picture: '🧑‍🤝‍🧑' },
  { word: 'friend', gloss: 'bạn', picture: SVG_FRIEND },
  { word: 'museum', gloss: 'bảo tàng', picture: '🏛️' },
  { word: 'dinosaur', gloss: 'khủng long', picture: '🦕' },
];

/** Unit 4 — family (9 core + 3 reading, + 2 in 2B). */
export const LOOK_U4_WORDS: readonly EnglishWord[] = [
  { word: 'mom', gloss: 'mẹ', picture: '👩' },
  { word: 'dad', gloss: 'bố', picture: '👨' },
  { word: 'brother', gloss: 'anh trai', picture: '👦' },
  { word: 'sister', gloss: 'chị gái', picture: '👧' },
  { word: 'baby', gloss: 'em bé', picture: '👶' },
  { word: 'grandma', gloss: 'bà', picture: '👵' },
  { word: 'grandpa', gloss: 'ông', picture: '👴' },
  { word: 'family', gloss: 'gia đình', picture: '👨‍👩‍👧' },
  { word: 'cousin', gloss: 'anh/chị/em họ', picture: '🧒' },
  { word: 'aunt', gloss: 'dì, cô', picture: '👱‍♀️' },
  { word: 'uncle', gloss: 'chú, bác', picture: '👱' },
  { word: 'friend', gloss: 'bạn', picture: SVG_FRIEND },
  // 2B: son/daughter would reuse brother/sister's pictures, so the unit
  // adds parents + twins instead (each picture distinct in this pool).
  { word: 'parents', gloss: 'bố mẹ', picture: '👨‍👩' },
  { word: 'twins', gloss: 'cặp song sinh', picture: '👯' },
  // R226: me is a syllabus U4 key word (reviewer's name check).
  { word: 'me', gloss: 'tôi, mình', picture: '👤' },
];
