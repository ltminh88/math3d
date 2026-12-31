// What the slip behind a wrong button sounds like: paths of line segments, perimeter, area.
export const PERIMETER_AREA_SLIP_VI = {
  slipSquarePlusFour: 'Bạn mới cộng thêm 4. Hình vuông có 4 cạnh dài bằng nhau cơ mà.',
  slipWireMinusFour: 'Bạn bớt đi 4 rồi. Sợi dây phải chia đều cho 4 cạnh cơ mà.',
  slipAreaSidesAdded: 'Bạn cộng hai cạnh rồi. Diện tích là số ô vuông phủ kín hình cơ mà.',
  slipPathCountPlusLength: 'Bạn cộng số đoạn với độ dài rồi. Phải cộng độ dài của cả {n} đoạn cơ.',
  slipFlowersAddedFace:
    'Bạn cộng số mặt với số bông rồi. Mặt nào cũng có {per} bông, vậy phải làm phép gì nhỉ?',
  slipFlowersAddedEdge:
    'Bạn cộng số cạnh với số bông rồi. Cạnh nào cũng có {per} bông, vậy phải làm phép gì nhỉ?',
  slipFlowersAddedVertex:
    'Bạn cộng số đỉnh với số bông rồi. Đỉnh nào cũng có {per} bông, vậy phải làm phép gì nhỉ?',
  slipThatIsPerimeter:
    'Đó là chu vi, đi một vòng quanh hình. Diện tích là số ô vuông bên trong cơ mà.',
  slipCutPerimeter: 'Bạn trừ chu vi của hình vuông nhỏ rồi. Phải trừ diện tích của nó cơ mà.',
  slipThatIsArea: 'Đó là diện tích, số ô vuông bên trong. Chu vi là độ dài một vòng quanh hình cơ.',
  slipSideFromAreaByFour:
    'Bạn chia diện tích cho 4 rồi. Số nào nhân với chính nó thì ra diện tích hình vuông nhỉ?',
  slipHalfWay: 'Bạn mới cộng một cạnh dài với một cạnh ngắn. Hình có đủ 4 cạnh cơ mà.',
  slipLengthOnce: 'Bạn mới bớt chiều dài một lần. Trong chu vi có tới hai chiều dài cơ mà.',
  slipTwoSidesOnly: 'Bạn mới cộng hai cạnh. Nhìn hình đếm lại xem còn cạnh nào nữa không nhé.',
  slipWallSideToo: 'Bạn tính cả bốn cạnh rồi. Cạnh sát tường thì không cần nữa mà.',
  slipSquareTwoSides: 'Bạn mới cộng 2 cạnh. Hình vuông có 4 cạnh cơ mà.',
  slipWireHalved: 'Bạn mới chia đôi sợi dây. Hình vuông có 4 cạnh bằng nhau cơ mà.',
  slipAreaTimesTwo: 'Bạn nhân cạnh với 2 rồi. Hình vuông có mấy hàng ô, mỗi hàng mấy ô nhỉ?',
  slipWidthByFour: 'Bạn chia đều cho 4 cạnh rồi. Nhưng chiều dài với chiều rộng có bằng nhau đâu.',
  slipSideMissed: 'Bạn còn sót một cạnh rồi. Đi một vòng quanh hình, cạnh nào cũng cộng nhé.',
  slipPieceMissed: 'Bạn còn sót một đoạn rồi. Cộng đủ tất cả các đoạn nhé.',
  slipPathsAddAgain: 'Bạn tính lại độ dài từng đường nhé: có đoạn nào bị bỏ sót không?',
  slipSideTwice: 'Có cạnh bạn cộng hai lần rồi. Mỗi cạnh chỉ cộng một lần thôi nhé.',
  slipCutSide: 'Bạn trừ cạnh của hình vuông nhỏ rồi. Phải trừ diện tích của nó cơ mà.',
  slipGapAdded: 'Chỗ chừa ra thì không phải rào hay viền. Vậy phải thêm hay bớt nhỉ?',
  slipWrongSideAtWall: 'Cạnh sát tường là cạnh dài. Bạn lại bớt cạnh ngắn mất rồi.',
  slipLengthUnit: 'Đơn vị đó để đo độ dài. Diện tích thì đếm bằng ô vuông cơ mà.',
  slipOnePiece: 'Đó mới là một đoạn. Đường gấp khúc có {n} đoạn cơ mà.',
  slipFlowersOneFace: 'Đó mới là số bông ở một mặt. Khối lập phương có mấy mặt nhỉ?',
  slipFlowersOneEdge: 'Đó mới là số bông ở một cạnh. Khối lập phương có mấy cạnh nhỉ?',
  slipFlowersOneVertex: 'Đó mới là số bông ở một đỉnh. Khối lập phương có mấy đỉnh nhỉ?',
  slipBeforeCutting: 'Đó là cả tấm lúc chưa cắt. Bạn trừ đi phần hình vuông đã cắt nhé.',
  slipRedAreaOnly: 'Đó là diện tích hình đỏ. Tính diện tích hình vàng trước, rồi mới tìm cạnh nhé.',
  slipLengthAndWidth: 'Đó là cả chiều dài cộng chiều rộng. Bạn bớt chiều dài đi nữa nhé.',
  slipGapForgotten: 'Đó là cả một vòng kín. Nhớ bớt chỗ chừa ra nhé.',
  slipAreasTakenAway:
    'Bạn trừ hai diện tích rồi. Ghép hai hình lại thì diện tích phải lớn lên chứ.',
  slipCardsPlusArea: 'Bạn cộng số tấm bìa với diện tích rồi. Tấm nào cũng có {a} cm² cơ mà.',
} as const;

export const PERIMETER_AREA_SLIP_EN: Record<keyof typeof PERIMETER_AREA_SLIP_VI, string> = {
  slipSquarePlusFour: 'You only added 4. A square has 4 equal sides.',
  slipWireMinusFour: 'You took away 4. The wire is shared equally by 4 sides.',
  slipAreaSidesAdded: 'You added the two sides. Area is how many squares cover the shape.',
  slipPathCountPlusLength:
    'You added the number of pieces to a length. Add the lengths of all {n} pieces.',
  slipFlowersAddedFace:
    'You added the faces and the flowers. Every face has {per} flowers: what should you do?',
  slipFlowersAddedEdge:
    'You added the edges and the flowers. Every edge has {per} flowers: what should you do?',
  slipFlowersAddedVertex:
    'You added the vertices and the flowers. Every vertex has {per} flowers: what should you do?',
  slipThatIsPerimeter: 'That is the perimeter, once around the edge. Area is the squares inside.',
  slipCutPerimeter: 'You took away the small square’s perimeter. Take away its area instead.',
  slipThatIsArea: 'That is the area, the squares inside. The perimeter goes once around the edge.',
  slipSideFromAreaByFour:
    'You divided the area by 4. Find the number that times itself makes that area.',
  slipHalfWay: 'You added one long side and one short side. There are 4 sides in all.',
  slipLengthOnce: 'You took away the length once. The perimeter holds two lengths.',
  slipTwoSidesOnly: 'You added only two sides. Look at the picture: is there another side to do?',
  slipWallSideToo: 'You counted all four sides. The side by the wall does not need any.',
  slipSquareTwoSides: 'You added only 2 sides. A square has 4.',
  slipWireHalved: 'You only halved the wire. A square has 4 equal sides.',
  slipAreaTimesTwo:
    'You multiplied the side by 2. How many rows of squares are there, and how many in each?',
  slipWidthByFour: 'You shared it equally by 4 sides. But the length and the width are not equal.',
  slipSideMissed: 'You missed a side. Go once around the shape and add every side.',
  slipPieceMissed: 'You missed a piece. Add all the pieces.',
  slipPathsAddAgain: 'Add up each path again: did you miss a piece?',
  slipSideTwice: 'You added one side twice. Add each side just once.',
  slipCutSide: 'You took away the small square’s side. Take away its area instead.',
  slipGapAdded: 'The gap is left open. So do you add it or take it away?',
  slipWrongSideAtWall: 'The side by the wall is a long one. You left out a short one.',
  slipLengthUnit: 'That unit measures length. Area is counted in squares.',
  slipOnePiece: 'That is only one piece. The path has {n} pieces.',
  slipFlowersOneFace: 'Those are the flowers on one face. How many faces does a cube have?',
  slipFlowersOneEdge: 'Those are the flowers on one edge. How many edges does a cube have?',
  slipFlowersOneVertex: 'Those are the flowers at one vertex. How many vertices does a cube have?',
  slipBeforeCutting:
    'That is the whole piece before cutting. Take away the square that was cut off.',
  slipRedAreaOnly: 'That is the red area. Find the yellow area first, then its side.',
  slipLengthAndWidth: 'That is the length and the width together. Now take the length away.',
  slipGapForgotten: 'That goes all the way round. Take away the gap left open.',
  slipAreasTakenAway: 'You took one area from the other. Put together, the two shapes cover more.',
  slipCardsPlusArea: 'You added the number of cards to an area. Every card has {a} cm².',
};
