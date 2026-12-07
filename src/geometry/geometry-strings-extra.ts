// Second situations for the M3 geometry skills (question-variety M3), dialog only:
// a clock face / a wheel for circle parts, angles on real objects for right
// angles, a claimed count to judge for count-right-angles, "how many more"
// for shape-count, posts stuck in the grass for collinear points. Spread into the geometry
// namespace (geometry-strings.ts) so the same renderer reads them.
export const GEOMETRY_EXTRA_VI = {
  circleClock: 'Mặt đồng hồ hình tròn, tâm O.',
  circleWheel: 'Bánh xe hình tròn, tâm O.',
  rightAngleObjects:
    'Góc bảng, góc vở và góc tạo bởi hai kim đồng hồ lúc 3 giờ đều là góc vuông. Dùng ê-ke để kiểm tra.',
  countRightClaim: 'Bạn {name} đếm các góc vuông trong hình.',
  stmtRightCount: 'Bạn {name} nói hình này có {n} góc vuông.',
  countMoreRect: 'Bạn {name} muốn có tất cả {target} hình chữ nhật.',
  countMoreTri: 'Bạn {name} muốn có tất cả {target} hình tam giác.',
  askMoreRect:
    'Trong hình đã có một số hình chữ nhật. Muốn có tất cả {target} hình chữ nhật thì cần thêm mấy hình nữa?',
  askMoreTri:
    'Trong hình đã có một số hình tam giác. Muốn có tất cả {target} hình tam giác thì cần thêm mấy hình nữa?',
  colGrassPick: 'Quan sát các cọc cắm trên bãi cỏ. Em có thể đặt thước thẳng lên hình để kiểm tra.',
  colGrassCheck: 'Quan sát các cọc cắm trên bãi cỏ.',
  colGrassCount: 'Quan sát các cọc cắm trên bãi cỏ. Dùng thước thẳng kiểm tra từng bộ ba cọc.',
  askColGrassPick: 'Ba cọc nào thẳng hàng?',
  stmtColGrass: 'Ba cọc {a}, {b}, {c} thẳng hàng.',
  askColGrassCount: 'Trên bãi cỏ có mấy bộ ba cọc thẳng hàng?',
};

export const GEOMETRY_EXTRA_EN: Record<keyof typeof GEOMETRY_EXTRA_VI, string> = {
  circleClock: 'A clock face is a circle with centre O.',
  circleWheel: 'A wheel is a circle with centre O.',
  rightAngleObjects:
    'Board corners, notebook corners and the angle between the two clock hands at 3 o’clock are all right angles. Check them with a set square.',
  countRightClaim: '{name} counts the right angles in the shape.',
  stmtRightCount: '{name} says this shape has {n} right angles.',
  countMoreRect: '{name} wants {target} rectangles in all.',
  countMoreTri: '{name} wants {target} triangles in all.',
  askMoreRect:
    'The picture already has some rectangles. To have {target} rectangles in all, how many more are needed?',
  askMoreTri:
    'The picture already has some triangles. To have {target} triangles in all, how many more are needed?',
  colGrassPick: 'Look at the posts stuck in the grass. You can lay a ruler on it to check.',
  colGrassCheck: 'Look at the posts stuck in the grass.',
  colGrassCount:
    'Look at the posts stuck in the grass. Check every set of three posts with a ruler.',
  askColGrassPick: 'Which three posts are in a straight line?',
  stmtColGrass: 'Posts {a}, {b} and {c} are in a straight line.',
  askColGrassCount: 'How many sets of three posts in a straight line are on the grass?',
};
