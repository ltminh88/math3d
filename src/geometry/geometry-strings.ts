// Texts of geometry items for 7-9 year olds (vi source, KNTT terms; en mirror), plus the labels
// measurement shares (numbers with units, unit names, letters). Generators only name keys.
import { defineStrings } from '../i18n/i18n';
import type { PromptRef } from '../reasoning/reasoning-types';
import { POINT_PATH_EN, POINT_PATH_VI } from './geometry-point-path-strings';
import { SOLID_SHAPE_EN, SOLID_SHAPE_VI } from './geometry-solid-shape-strings';
import { GEOMETRY_EXTRA_EN, GEOMETRY_EXTRA_VI } from './geometry-strings-extra';

const vi = {
  midFind: 'Đoạn thẳng AB dài {len} cm. M là trung điểm của đoạn thẳng AB.',
  midDouble: 'M là trung điểm của đoạn thẳng AB. Đoạn thẳng AM dài {half} cm.',
  midCheck: 'Điểm M nằm giữa hai điểm A và B. AM = {am} cm, MB = {mb} cm.',
  midPart: 'Đoạn thẳng AB dài {len} cm. Điểm M nằm giữa hai điểm A và B, AM = {am} cm.',
  midSum: 'Điểm M nằm giữa hai điểm A và B. AM = {am} cm, MB = {mb} cm.',
  midHalf: 'M là trung điểm của đoạn thẳng AB, AB dài {len} cm.',
  askAM: 'Đoạn thẳng AM dài bao nhiêu xăng-ti-mét?',
  askAB: 'Đoạn thẳng AB dài bao nhiêu xăng-ti-mét?',
  askMB: 'Đoạn thẳng MB dài bao nhiêu xăng-ti-mét?',
  isItTrue: 'Câu này đúng hay sai?',
  stmtMid: 'M là trung điểm của đoạn thẳng AB.',
  fixMid: 'Đoạn thẳng AB dài {len} cm. Vậy trung điểm cách A bao nhiêu xăng-ti-mét?',
  circleParts: 'Quan sát hình tròn tâm O.',
  pickRadius: 'Đoạn thẳng nào là bán kính?',
  pickDiameter: 'Đoạn thẳng nào là đường kính?',
  pickAllRadius: 'Chọn tất cả các bán kính rồi bấm Xong.',
  circleR: 'Hình tròn tâm O có bán kính {r} cm.',
  circleD: 'Hình tròn tâm O có đường kính {d} cm.',
  circleRow:
    '{count} hình tròn bằng nhau xếp sát nhau thành một hàng. Mỗi hình có bán kính {r} cm.',
  askD: 'Đường kính dài bao nhiêu xăng-ti-mét?',
  askR: 'Bán kính dài bao nhiêu xăng-ti-mét?',
  askRow: 'Hàng {count} hình tròn dài bao nhiêu xăng-ti-mét?',
  rightAngle: 'Dùng ê-ke để kiểm tra các góc.',
  pickRightAngle: 'Góc nào là góc vuông?',
  pickAllRightAngles: 'Chọn tất cả các góc vuông rồi bấm Xong.',
  countRight: 'Dùng ê-ke kiểm tra từng góc của hình.',
  askRightCount: 'Hình này có mấy góc vuông?',
  mostRight: 'Dùng ê-ke kiểm tra các góc của từng hình.',
  pickMostRight: 'Hình nào có nhiều góc vuông nhất?',
  classify: 'Quan sát các hình dưới đây.',
  pickOne_triangle: 'Hình nào là hình tam giác?',
  pickOne_quad: 'Hình nào là hình tứ giác?',
  pickOne_rect: 'Hình nào là hình chữ nhật?',
  pickOne_square: 'Hình nào là hình vuông?',
  pickAll_triangle: 'Chọn tất cả hình tam giác rồi bấm Xong.',
  pickAll_quad: 'Chọn tất cả hình tứ giác rồi bấm Xong.',
  pickAll_rect: 'Chọn tất cả hình chữ nhật rồi bấm Xong.',
  pickAll_square: 'Chọn tất cả hình vuông rồi bấm Xong.',
  countShapes: 'Quan sát hình vẽ.',
  askCountRect: 'Trong hình có tất cả bao nhiêu hình chữ nhật?',
  askCountTri: 'Trong hình có tất cả bao nhiêu hình tam giác?',
  solidName: 'Quan sát khối hình và độ dài các cạnh.',
  askSolidName: 'Đây là khối gì?',
  nameCube: 'Khối lập phương',
  nameBox: 'Khối hộp chữ nhật',
  nameSquare: 'Hình vuông',
  nameRect: 'Hình chữ nhật',
  pickCubes: 'Quan sát các khối và độ dài các cạnh.',
  pickAllCubes: 'Chọn tất cả khối lập phương rồi bấm Xong.',
  partsCube: 'Quan sát khối lập phương.',
  partsBox: 'Quan sát khối hộp chữ nhật.',
  askFaces: 'Khối này có mấy mặt?',
  askEdges: 'Khối này có mấy cạnh?',
  askVertices: 'Khối này có mấy đỉnh?',
  decor: 'Bác Hà có một khối lập phương. Bác gắn {per} bông hoa ở mỗi {part}.',
  decorEdge:
    'Bác Hà có một khối lập phương. Bác gắn {per} bông hoa ở mỗi cạnh, không bông nào ở đỉnh.',
  decorFace:
    'Bác Hà có một khối lập phương. Bác dán {per} bông hoa trên mỗi mặt, không bông nào ở mép.',
  askDecorTotal: 'Bác Hà đã gắn tất cả bao nhiêu bông hoa?',
  item_face: 'mặt',
  item_edge: 'cạnh',
  item_vertex: 'đỉnh',
  pickUnit: 'Diện tích của hình tính bằng đơn vị nào?',
  num: '{n}',
  letter: '{l}',
  seg: '{a}{b}',
  q_cm: '{n} cm',
  q_cm2: '{n} cm²',
  q_mm: '{n} mm',
  q_m: '{n} m',
  q_g: '{n} g',
  q_kg: '{n} kg',
  q_ml: '{n} ml',
  q_l: '{n} l',
  q_degC: '{n}°C',
  u_cm: 'cm',
  u_cm2: 'cm²',
  u_mm: 'mm',
  u_m: 'm',
  u_g: 'g',
  u_kg: 'kg',
  u_ml: 'ml',
  u_l: 'l',
  u_degC: '°C',
  ...POINT_PATH_VI,
  ...SOLID_SHAPE_VI,
  ...GEOMETRY_EXTRA_VI,
};

const en: Record<keyof typeof vi, string> = {
  ...vi,
  midFind: 'Segment AB is {len} cm long. M is the midpoint of AB.',
  midDouble: 'M is the midpoint of segment AB. AM is {half} cm long.',
  midCheck: 'M is between A and B. AM = {am} cm, MB = {mb} cm.',
  midPart: 'Segment AB is {len} cm long. M is between A and B, and AM is {am} cm.',
  midSum: 'M is between A and B. AM = {am} cm, MB = {mb} cm.',
  midHalf: 'M is the midpoint of segment AB, and AB is {len} cm long.',
  askAM: 'How many centimetres long is AM?',
  askAB: 'How many centimetres long is AB?',
  askMB: 'How many centimetres long is MB?',
  isItTrue: 'Is it true or false?',
  stmtMid: 'M is the midpoint of segment AB.',
  fixMid: 'AB is {len} cm long. How far from A is the midpoint, in centimetres?',
  circleParts: 'Look at the circle with centre O.',
  pickRadius: 'Which segment is a radius?',
  pickDiameter: 'Which segment is a diameter?',
  pickAllRadius: 'Tap every radius, then Done.',
  circleR: 'A circle with centre O has a radius of {r} cm.',
  circleD: 'A circle with centre O has a diameter of {d} cm.',
  circleRow: '{count} equal circles touch in a row. Each has a radius of {r} cm.',
  askD: 'How many centimetres long is the diameter?',
  askR: 'How many centimetres long is the radius?',
  askRow: 'How many centimetres long is the row of {count} circles?',
  rightAngle: 'Check the angles with a set square.',
  pickRightAngle: 'Which angle is a right angle?',
  pickAllRightAngles: 'Tap every right angle, then Done.',
  countRight: 'Check the corners of the shape with a set square.',
  askRightCount: 'How many right angles does this shape have?',
  mostRight: 'Check the corners of each shape with a set square.',
  pickMostRight: 'Which shape has the most right angles?',
  classify: 'Look at the shapes below.',
  pickOne_triangle: 'Which shape is a triangle?',
  pickOne_quad: 'Which shape is a quadrilateral?',
  pickOne_rect: 'Which shape is a rectangle?',
  pickOne_square: 'Which shape is a square?',
  pickAll_triangle: 'Tap every triangle, then Done.',
  pickAll_quad: 'Tap every quadrilateral, then Done.',
  pickAll_rect: 'Tap every rectangle, then Done.',
  pickAll_square: 'Tap every square, then Done.',
  countShapes: 'Look at the drawing.',
  askCountRect: 'How many rectangles are there in all?',
  askCountTri: 'How many triangles are there in all?',
  solidName: 'Look at the solid and its edge lengths.',
  askSolidName: 'What solid is it?',
  nameCube: 'Cube',
  nameBox: 'Cuboid',
  nameSquare: 'Square',
  nameRect: 'Rectangle',
  pickCubes: 'Look at the solids and their edge lengths.',
  pickAllCubes: 'Tap every cube, then Done.',
  partsCube: 'Look at the cube.',
  partsBox: 'Look at the cuboid.',
  askFaces: 'How many faces does it have?',
  askEdges: 'How many edges does it have?',
  askVertices: 'How many vertices does it have?',
  decor: 'Mrs Hà puts {per} flowers on each {part} of a cube.',
  decorEdge: 'Mrs Hà puts {per} flowers on each edge of a cube, none of them at a vertex.',
  decorFace: 'Mrs Hà sticks {per} flowers on each face of a cube, none of them at an edge.',
  askDecorTotal: 'How many flowers does she put on in all?',
  item_face: 'face',
  item_edge: 'edge',
  item_vertex: 'vertex',
  pickUnit: 'Which unit is the area of the shape measured in?',
  ...POINT_PATH_EN,
  ...SOLID_SHAPE_EN,
  ...GEOMETRY_EXTRA_EN,
};

const gs = defineStrings('geometry', { vi, en });

export type Translator = (key: string, params?: Record<string, string | number>) => string;

/** Renders with `tr`; `i:<noun>` params become the translated `item_<noun>` of the same table. */
export function renderPromptWith(tr: Translator, prompt: PromptRef): string {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(prompt.params ?? {}))
    params[name] =
      typeof value === 'string' && value.startsWith('i:')
        ? tr(`item_${value.slice(2)}`)
        : typeof value === 'string' && value.startsWith('o:')
          ? // R331 NB1: collective owners ("o:library" → "Thư viện" / "The
            // library") resolve per language like the "i:" nouns do.
            tr(`owner_${value.slice(2)}`)
          : value;
  return tr(prompt.key, params);
}

export const renderGeometryPrompt = (prompt: PromptRef): string => {
  // Flowers on edges must not sit at a vertex, flowers on faces not at an
  // edge: the story key stays 'decor' and the part picks the wording.
  if (prompt.key === 'decor' && prompt.params?.part === 'i:edge')
    return renderPromptWith(gs as Translator, { ...prompt, key: 'decorEdge' });
  if (prompt.key === 'decor' && prompt.params?.part === 'i:face')
    return renderPromptWith(gs as Translator, { ...prompt, key: 'decorFace' });
  return renderPromptWith(gs as Translator, prompt);
};
