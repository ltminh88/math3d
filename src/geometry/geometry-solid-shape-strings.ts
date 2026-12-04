// Texts of the Math plan Phase 11 geometry forms (cylinder/sphere, vertices and sides, a circle
// in a square), own wording; spread into the geometry namespace (geometry-strings.ts).
export const SOLID_SHAPE_VI = {
  roundSolids: 'Quan sát các khối dưới đây.',
  pickSolid_cube: 'Khối nào là khối lập phương?',
  pickSolid_box: 'Khối nào là khối hộp chữ nhật?',
  pickSolid_cylinder: 'Khối nào là khối trụ?',
  pickSolid_sphere: 'Khối nào là khối cầu?',
  pickAllSolid_cylinder: 'Chọn tất cả các khối trụ rồi bấm Xong.',
  pickAllSolid_sphere: 'Chọn tất cả các khối cầu rồi bấm Xong.',
  vertexLook: 'Quan sát hình vẽ và các điểm được đánh dấu.',
  askVertexOf: 'Trong các điểm dưới đây, điểm nào là đỉnh của {shape}?',
  sideLook: 'Quan sát {shape} {name} trong hình vẽ.',
  askSideOf: 'Đoạn thẳng nào là một cạnh của {shape} {name}?',
  rectOpposite: 'Tấm bìa hình chữ nhật ABCD có cạnh AB dài {a} cm, cạnh BC dài {b} cm.',
  askSideCD: 'Cạnh CD dài bao nhiêu xăng-ti-mét?',
  askSideDA: 'Cạnh DA dài bao nhiêu xăng-ti-mét?',
  askAntWalk:
    'Một chú kiến bò một vòng quanh mép tấm bìa: từ A qua B, C, D rồi về lại A. Chú kiến đã bò được bao nhiêu xăng-ti-mét?',
  circleInSquareS:
    'Hình tròn tâm O nằm trong hình vuông ABCD và chạm vào cả bốn cạnh của hình vuông. Cạnh hình vuông dài {s} cm.',
  circleInSquareR:
    'Hình tròn tâm O có bán kính {r} cm. Hình tròn nằm trong hình vuông ABCD và chạm vào cả bốn cạnh của hình vuông.',
  askSquareSide: 'Cạnh hình vuông dài bao nhiêu xăng-ti-mét?',
  item_shape_triangle: 'hình tam giác',
  item_shape_quad: 'hình tứ giác',
  item_shape_rect: 'hình chữ nhật',
  item_shape_square: 'hình vuông',
};

export const SOLID_SHAPE_EN: Record<keyof typeof SOLID_SHAPE_VI, string> = {
  roundSolids: 'Look at the solids below.',
  pickSolid_cube: 'Which solid is a cube?',
  pickSolid_box: 'Which solid is a cuboid?',
  pickSolid_cylinder: 'Which solid is a cylinder?',
  pickSolid_sphere: 'Which solid is a sphere?',
  pickAllSolid_cylinder: 'Tap every cylinder, then Done.',
  pickAllSolid_sphere: 'Tap every sphere, then Done.',
  vertexLook: 'Look at the drawing and the marked points.',
  askVertexOf: 'Which of these points is a vertex of the {shape}?',
  sideLook: 'Look at {shape} {name} in the drawing.',
  askSideOf: 'Which segment is a side of {shape} {name}?',
  rectOpposite: 'A rectangular card ABCD has side AB {a} cm long and side BC {b} cm long.',
  askSideCD: 'How many centimetres long is side CD?',
  askSideDA: 'How many centimetres long is side DA?',
  askAntWalk:
    'An ant walks once round the edge of the card: from A through B, C and D back to A. How many centimetres does it walk?',
  circleInSquareS:
    'A circle with centre O sits inside square ABCD and touches all four sides. The side of the square is {s} cm.',
  circleInSquareR:
    'A circle with centre O has a radius of {r} cm. It sits inside square ABCD and touches all four sides.',
  askSquareSide: 'How many centimetres long is a side of the square?',
  item_shape_triangle: 'triangle',
  item_shape_quad: 'quadrilateral',
  item_shape_rect: 'rectangle',
  item_shape_square: 'square',
};
