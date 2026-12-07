// Second situations for the M3 geometry skills (question-variety M3), dialog only:
// a clock face / a wheel for circle parts, angles on real objects for right
// angles, a claimed count to judge for count-right-angles, "how many more"
// for shape-count, fence posts for collinear points. Spread into the geometry
// namespace (geometry-strings.ts) so the same renderer reads them.
export const GEOMETRY_EXTRA_VI = {
  circleClock: 'Mặt đồng hồ hình tròn, tâm O.',
  circleWheel: 'Bánh xe hình tròn, tâm O.',
  rightAngleObjects:
    'Góc bảng, góc vở và góc kim đồng hồ lúc 3 giờ có trong các góc dưới đây. Dùng ê-ke để kiểm tra.',
  mostRightObjects:
    'Góc bảng, góc vở và góc kim đồng hồ có trong các hình dưới đây. Dùng ê-ke kiểm tra các góc của từng hình.',
  countRightClaim: 'Bạn {name} đếm các góc vuông trong hình.',
  stmtRightCount: 'Bạn {name} nói hình này có {n} góc vuông.',
  countMoreRect: 'Bạn {name} muốn có tất cả {target} hình chữ nhật.',
  countMoreTri: 'Bạn {name} muốn có tất cả {target} hình tam giác.',
  askMoreRect: 'Cần thêm mấy hình chữ nhật nữa?',
  askMoreTri: 'Cần thêm mấy hình tam giác nữa?',
  colFencePick: 'Quan sát các cọc trên hàng rào. Em có thể đặt thước thẳng lên hình để kiểm tra.',
  colFenceCheck: 'Quan sát các cọc trên hàng rào.',
  colFenceCount: 'Quan sát các cọc trên hàng rào. Dùng thước thẳng kiểm tra từng bộ ba cọc.',
  askColFencePick: 'Ba cọc nào thẳng hàng?',
  stmtColFence: 'Ba cọc {a}, {b}, {c} thẳng hàng.',
  askColFenceCount: 'Trên hàng rào có mấy bộ ba cọc thẳng hàng?',
};

export const GEOMETRY_EXTRA_EN: Record<keyof typeof GEOMETRY_EXTRA_VI, string> = {
  circleClock: 'A clock face is a circle with centre O.',
  circleWheel: 'A wheel is a circle with centre O.',
  rightAngleObjects:
    'Board corners, notebook corners and clock hands at 3 o’clock are among the angles below. Check them with a set square.',
  mostRightObjects:
    'Board corners, notebook corners and clock hands are among the shapes below. Check the corners of each shape with a set square.',
  countRightClaim: '{name} counts the right angles in the shape.',
  stmtRightCount: '{name} says this shape has {n} right angles.',
  countMoreRect: '{name} wants {target} rectangles in all.',
  countMoreTri: '{name} wants {target} triangles in all.',
  askMoreRect: 'How many more rectangles are needed?',
  askMoreTri: 'How many more triangles are needed?',
  colFencePick: 'Look at the posts on the fence. You can lay a ruler on it to check.',
  colFenceCheck: 'Look at the posts on the fence.',
  colFenceCount: 'Look at the posts on the fence. Check every set of three posts with a ruler.',
  askColFencePick: 'Which three posts are in a straight line?',
  stmtColFence: 'Posts {a}, {b} and {c} are in a straight line.',
  askColFenceCount: 'How many sets of three posts in a straight line are on the fence?',
};
