// Per-skill explanations shown when a child answers wrong in the lesson/daily dialog
// (R35). Each key names one likely confusion; the sentence points at the mistake with
// the question's own numbers and never states the answer. Lanes 2–3 add their keys here.
import { defineStrings, type Params } from '../i18n/i18n';
import { formatNumber } from '../numbers/numbers-format';
import {
  FULL_HOUR_WRONG_ANSWER_EN,
  FULL_HOUR_WRONG_ANSWER_VI,
} from './wrong-answer-full-hour-strings';
import {
  KILOGRAM_WRONG_ANSWER_EN,
  KILOGRAM_WRONG_ANSWER_VI,
} from './wrong-answer-kilogram-strings';
import { SIGN_WRONG_ANSWER_EN, SIGN_WRONG_ANSWER_VI } from './wrong-answer-sign-strings';
import { UNKNOWN_WRONG_ANSWER_EN, UNKNOWN_WRONG_ANSWER_VI } from './wrong-answer-unknown-strings';

const twaRaw = defineStrings('wrongAnswer', {
  vi: {
    ...UNKNOWN_WRONG_ANSWER_VI,
    ...KILOGRAM_WRONG_ANSWER_VI,
    ...SIGN_WRONG_ANSWER_VI,
    ...FULL_HOUR_WRONG_ANSWER_VI,
    // Nhóm 2 — bài toán hai bước (wp-times-then-sub / wp-divide-then-sub)
    wp2Step0AddInstead:
      'Bạn cộng {a} với {n} rồi, nhưng gấp {n} lần là phép nhân. Mình thử lấy {a} nhân {n} xem bằng mấy nhé.',
    wp2Step0ForgotTimes:
      'Số {a} là của bạn thứ nhất, bạn thứ hai gấp {n} lần cơ. Mình thử lấy {a} nhân {n} xem bằng mấy nhé.',
    wp2Step0GenericTimes:
      'Bạn thứ hai gấp {n} lần bạn thứ nhất đó. Mình thử lấy {a} nhân {n} xem bằng mấy nhé.',
    wp2ForgotStep2:
      'Bạn mới tính {a} nhân {n} thôi, còn phải trừ {a} nữa. Mình trừ {a} rồi thử lại nhé.',
    wp2AddInsteadSub:
      'Bạn cộng thêm {a} rồi, nhưng bài hỏi còn lại nên phải trừ {a}. Mình thử trừ {a} xem còn bao nhiêu nhé.',
    wp2SubFirst:
      'Bạn trừ {a} cho {a} trước nên hết sạch, hãy nhân trước rồi mới trừ. Mình tính {a} nhân {n} trước đã nhé.',
    wp2SubNInsteadA:
      'Bạn trừ {n} rồi, nhưng bài trừ đi {a} cơ. Mình thử trừ {a} xem còn bao nhiêu nhé.',
    wp2Step0SubInstead:
      'Bạn lấy {a} trừ {n} rồi, nhưng giảm {n} lần là phép chia. Mình thử lấy {a} chia cho {n} xem bằng mấy nhé.',
    wp2Step0MulInstead:
      'Bạn nhân {a} với {n} rồi, nhưng giảm {n} lần là phép chia. Mình thử lấy {a} chia cho {n} xem bằng mấy nhé.',
    wp2Step0ForgotDivide:
      'Số {a} là của bạn thứ nhất, bạn thứ hai giảm {n} lần cơ. Mình thử lấy {a} chia cho {n} xem bằng mấy nhé.',
    wp2Step0GenericDivide:
      'Bạn thứ hai giảm {n} lần bạn thứ nhất đó. Mình thử lấy {a} chia cho {n} xem bằng mấy nhé.',
    wp2ForgotStep2Divide: 'Bạn mới tìm số của bạn thứ hai thôi, còn phải lấy {a} trừ số đó nữa.',
    wp2AddInsteadSubDivide:
      'Bạn cộng thêm số của bạn thứ hai rồi, nhưng bài hỏi còn lại nên phải trừ đi. Mình thử trừ số đó khỏi {a} nhé.',
    wp2MulInsteadDivide:
      'Bạn nhân {a} với {n} rồi, nhưng giảm {n} lần là phép chia. Mình thử lấy {a} chia cho {n} trước đã nhé.',
    wp2PickOneStep: 'Bạn mới chọn bước đầu thôi, bài còn một bước trừ nữa.',
    wp2PickAddInstead:
      'Bạn chọn cộng thêm {a} rồi, nhưng bài hỏi còn lại nên phải trừ {a}. Mình chọn phép trừ {a} nhé.',
    wp2PickSubN:
      'Bạn trừ {n} khỏi {a} rồi, nhưng phải nhân {a} với {n} trước đã. Mình tính {a} nhân {n} trước nhé.',
    wp2PickAddInsteadDivide:
      'Bạn chọn cộng thêm rồi, nhưng bài hỏi còn lại nên phải trừ. Mình chọn phép trừ nhé.',
    wp2PickMulInsteadDivide:
      'Bạn nhân {a} với {n} rồi, nhưng giảm {n} lần là phép chia. Mình chọn phép chia nhé.',
    wp2FirstNumberDivide:
      'Số đó là của bạn thứ nhất, bạn thứ hai giảm đi mấy lần cơ. Chia trước nhé.',
    wp2Fallback: 'Đọc lại đề: sau cả hai bước còn lại bao nhiêu nhé.',
    // Nhóm 3 — trung điểm (geo-midpoint-length)
    mid1Whole:
      'Bạn điền cả đoạn AB dài {len} cm, còn phải trừ AM dài {am} cm nữa. Mình lấy {len} trừ {am} xem bằng mấy nhé.',
    mid1AmInstead:
      'Bạn điền AM dài {am} cm, nhưng bài hỏi đoạn MB còn lại. Mình nhìn hình xem MB là đoạn nào nhé.',
    mid1AddInstead:
      'Bạn cộng {len} với {am} rồi, nhưng MB là phần còn lại sau khi trừ. Mình lấy {len} trừ {am} xem bằng mấy nhé.',
    mid1HalfInstead: 'M không nằm chính giữa AB đâu. Mình lấy {len} trừ {am} nhé.',
    mid2OnePart:
      'Bạn mới lấy một đoạn thôi, AB gồm cả AM và MB gộp lại. Mình cộng AM với MB xem bằng mấy nhé.',
    mid3Whole:
      'Bạn điền cả đoạn AB dài {len} cm, M là trung điểm nên AM chỉ bằng một nửa. Mình chia {len} thành hai phần bằng nhau nhé.',
    mid3Quarter:
      'Bạn chia AB thành bốn phần rồi, trung điểm chỉ chia AB thành hai phần bằng nhau. Mình chia {len} thành hai phần bằng nhau nhé.',
    midFallback: 'Bạn xem lại điểm M nằm ở đâu trên đoạn AB và các số đã cho nhé.',
    // Nhóm 4 — diện tích đếm ô (meas-area-count / meas-area-equal)
    areaMissOne: 'Bạn đếm sót một ô rồi. Đếm lại từng ô, chỉ tay vào từng ô nhé.',
    areaExtraOne: 'Bạn đếm thừa một ô rồi. Đếm lại từng ô, chỉ tay vào từng ô nhé.',
    areaEqualThoughtBigger: 'Bạn đếm lại số ô của mỗi hình, rồi so hai số với nhau nhé.',
    areaEqualThoughtSame: 'Bạn đếm lại số ô của mỗi hình, rồi so hai số với nhau nhé.',
    areaEqualReversed: 'Bạn đếm lại số ô của mỗi hình, rồi so hai số với nhau nhé.',
    areaForgotSub: 'Đó mới là số ô của hình A thôi. Bạn đếm số ô hình B rồi trừ đi nhé.',
    areaAddInstead: 'Hỏi hơn nhau bao nhiêu thì mình trừ đi, không cộng đâu nhé.',
    areaWrongUnit:
      'Diện tích đếm bằng ô vuông, không đo như độ dài. Đơn vị nào dùng cho diện tích nhỉ?',
    areaDiffIsB: 'Bạn điền số ô của hình B rồi. Hiệu là số ô hình A trừ hình B, bạn thử lại nhé.',
    areaFallback: 'Bạn đếm lại từng ô một nhé, chỉ tay vào từng ô đã đếm.',
    // Nhóm 5 — phân số chia đều (fraction-wp + fraction-of-set-*)
    fracForgetDivide: 'Bạn lấy cả {count} cái rồi. Chỉ lấy 1/{n} số đó thôi nhé.',
    fracWrongDenominator:
      'Số {n} là số phần chia, không phải số mỗi phần. Bạn chia {count} thành {n} phần bằng nhau nhé.',
    fracLeftOnePart: 'Bạn vừa tính được một phần rồi. Còn lại thì lấy {count} trừ đi phần đó nhé.',
    fracKPartsOnePart:
      'Bạn mới tính một phần thôi. Bài hỏi {k} phần, mình nhân một phần với {k} nhé.',
    fracKPartsWhole:
      'Bạn lấy cả {count} cái rồi. Bài hỏi {k} phần thôi, mình nhân một phần với {k} nhé.',
    fracKPartsK: 'Số {k} chỉ là số phần cần tính thôi. Bạn nhân một phần với {k} xem bằng mấy nhé.',
    fracKFriendsOnePart:
      'Bạn mới tính phần của một bạn thôi. Bài hỏi {k} bạn, mình nhân phần một bạn với {k} nhé.',
    fracKFriendsWhole:
      'Bạn lấy cả {count} cái rồi. Bài hỏi {k} bạn thôi, mình nhân phần một bạn với {k} nhé.',
    fracKFriendsK: 'Số {k} chỉ là số bạn thôi. Bạn nhân phần một bạn với {k} xem bằng mấy nhé.',
    fracLeftWhole: 'Đó là toàn bộ. Lấy toàn bộ trừ đi phần đã khoanh nhé.',
    fracFallback: 'Lấy tổng chia lại cho số phần bằng nhau nhé.',
    fracLeftFallback: 'Lấy tổng số trừ đi phần đã khoanh, tính lại cẩn thận nhé.',
    fracWpLeftFallback: 'Lấy tổng số trừ đi phần vừa tính ở bước trước, làm lại cẩn thận nhé.',
    // Nhóm 6 — đồng hồ số La Mã / sáng–chiều (roman-clock-hour / clock-sang-chieu-24h)
    clockWrongPeriodAfternoon: 'Đồng hồ chỉ {h} giờ, mà đang buổi chiều. Bạn cộng thêm 12 giờ nhé.',
    clockWrongPeriodEvening: 'Đồng hồ chỉ {h} giờ, mà đang buổi tối. Bạn cộng thêm 12 giờ nhé.',
    clockKemWrongHour:
      'Kim giờ đã qua số {wrong} và đang gần tới số {h} rồi. Khi đọc giờ kém, mình đọc số giờ sắp tới nhé.',
    clockFiveMin: 'Kim phút đang chỉ số {mark}: đếm 5, 10, 15… tới số {mark} nhé.',
    clockRomanSubtractive: 'Bạn nhìn lại chữ La Mã nhé, chữ I đứng trước hay sau chữ {big} đó?',
    clockNearHour: 'Bạn nhìn lại kim giờ nhé: nó chỉ đúng một số, hay nằm giữa hai số nào?',
    clockNearMinute: 'Bạn nhìn lại kim phút nhé, đếm từng vạch 5 phút.',
    clockNearMinuteOne: 'Bạn nhìn lại kim phút nhé, đếm thêm từng vạch nhỏ, mỗi vạch là 1 phút.',
    clockSangChieuFallback:
      'Bạn xem buổi trong đề rồi cộng thêm 12 giờ nếu là buổi chiều hay tối nhé.',
    clockRomanFallback:
      'Bạn đọc lại chữ La Mã trên mặt đồng hồ nhé, nhìn kĩ chữ I đứng trước hay sau.',
    // Nhóm 7 — tiền (money-change-back / money-total-notes / money-pick-notes / money-wp)
    moneyChangeTotal:
      'Bạn tính đúng tổng {total} đồng rồi. Giờ mình trừ tiếp {total} khỏi {paid} nhé.',
    moneyChangeWholeNote:
      'Bạn đưa lại cả tờ {paid} đồng rồi. Mình chỉ trả phần thừa thôi, bạn thử lại nhé.',
    moneyChangeAdded:
      'Bạn cộng {paid} với {total} rồi. Tiền thừa là lấy {paid} trừ đi {total}, bạn thử lại nhé.',
    moneyChangeOneNote: 'Bạn lệch đúng một tờ tiền rồi. Mình tính lại {paid} trừ {total} nhé.',
    moneyChangeFallback:
      'Bạn kiểm tra lại phép tính với {paid} và {total} nhé, mình trừ từng bước một.',
    moneyTotalPaidNote: 'Bạn điền tờ {paid} đồng rồi. Mình tính tổng {count} món trước đã nhé.',
    moneyTotalChangeFirst: 'Bạn tính ra tiền thừa rồi. Mình tính tổng tiền trước đã nhé.',
    moneyTotalFallback: 'Bạn tính tổng tiền nhé: lấy giá mỗi món nhân với {count}.',
    moneyTotalMissed: 'Bạn sót một tờ tiền rồi. Mình đếm lại từng tờ trên bàn nhé.',
    moneyTotalDouble: 'Cộng số tiền ghi trên từng tờ, mỗi tờ chỉ đếm một lần thôi nhé.',
    moneyChangeZero: 'Tiền trả lại bằng tiền đưa trừ tiền mua; trừ lại từng cột nhé.',
    moneyPlusOne: 'Giá ở đây đều tròn nghìn đồng, nên kết quả không lẻ 1 đồng đâu nhé.',
    moneyCountFallback: 'Bạn đếm lại từng tờ tiền trên bàn nhé.',
    moneyPickTooFew: 'Bạn chọn chưa đủ {target} đồng. Mình cộng lại các tờ đã chọn nhé.',
    moneyPickTooMuch: 'Bạn chọn nhiều hơn {target} đồng rồi. Mình thử bỏ bớt một tờ nhé.',
    moneyPickTooMany: 'Bạn đủ {target} đồng rồi, nhưng mình thử dùng ít tờ hơn nhé.',
    moneyPickFallback: 'Bạn cộng lại các tờ đã chọn xem đủ {target} đồng chưa nhé.',
    moneyWpAddShort:
      'Bạn cộng thiếu một lần rồi. {count} {item} thì mình cộng {price} đủ {count} lần nhé.',
    moneyWpSaveShort:
      'Bạn cộng thiếu một lần rồi. Bỏ ống {count} ngày, mỗi ngày {price} đồng thì mình cộng {price} đủ {count} lần nhé.',
    moneyWpOneItem: 'Bạn mới tính một món thôi. Mình cộng thêm món còn lại nữa nhé.',
    moneyWpLeftTotal: 'Bạn điền tổng tiền rồi. Còn lại thì lấy {have} trừ đi tổng đó nhé.',
    moneyWpLeftHave: 'Bạn điền số tiền có rồi. Còn lại thì lấy {have} trừ đi tổng tiền nhé.',
    moneyWpFallback: 'Bạn lấy số tiền có trừ đi tổng tiền nhé.',
    moneyFallback: 'Bạn kiểm tra lại phép tính tiền nhé, tính từng bước một.',
    // Nhóm 8 — đọc bảng số liệu (table-*, tally-count, chance-*)
    dataReadWrongCell: 'Bạn đọc nhầm cột rồi. Mình tìm lại cột {header} nhé.',
    dataReadWrongTotal: 'Bạn cộng cả hàng rồi. Đề chỉ hỏi một ô ở cột {header} thôi.',
    dataSumsWrongRow: 'Bạn cộng nhầm hàng rồi. Mình chỉ cộng các số ở hàng {row} thôi.',
    dataSumsWrongRowCol: 'Bạn cộng nhầm hàng rồi. Đề hỏi cộng cột {header} cơ.',
    dataSumsWrongColumn: 'Bạn cộng nhầm cột rồi. Mình chỉ cộng các số ở cột {header} thôi.',
    dataSumsWrongColumnRow: 'Bạn cộng nhầm một cột rồi. Đề hỏi cộng hàng {row} cơ.',
    dataSumsOneRow: 'Bạn mới cộng một hàng thôi. Mình cộng hết các số trong bảng nhé.',
    dataSumsMissedOne: 'Bạn sót một ô rồi. Mình đếm lại xem đã cộng đủ mọi ô chưa nhé.',
    dataSumsFallback: 'Bạn đọc lại đề rồi cộng lại từng số một nhé.',
    dataFillWrongCellAll: 'Ô trống ở hàng {total} mà. Mình cộng hai hàng trên lại nhé.',
    dataFillWrongTotal: 'Bạn lấy số ở hàng {total} rồi. Mình lấy số đó trừ đi hàng đã biết nhé.',
    dataFillWrongCellRow:
      'Bạn lấy số ở hàng {other} rồi. Ô trống ở hàng {row} cơ, mình lấy số {total} trừ đi nhé.',
    dataFillFallback: 'Bạn nhìn lại bảng nhé, ô trống ở hàng nào, cột nào?',
    dataMaxNear: 'Cột bạn chọn cũng nhiều, nhưng chưa phải nhiều nhất. Mình so lại các cột nhé.',
    dataMinNear: 'Cột bạn chọn cũng ít, nhưng chưa phải ít nhất. Mình so lại các cột nhé.',
    dataMaxReversed: 'Bạn chọn ngược rồi. Đề hỏi nhiều nhất, mình tìm số lớn nhất trong bảng nhé.',
    dataMinReversed: 'Bạn chọn ngược rồi. Đề hỏi ít nhất, mình tìm số bé nhất trong bảng nhé.',
    dataMaxMinFallback: 'Bạn so lại các số trong bảng nhé, rồi chọn cột đúng với câu hỏi.',
    dataTallyCountedAll: 'Bạn đếm cả dấu X rồi. Đề chỉ hỏi dấu O thôi, bạn đếm lại nhé.',
    dataTallyCountedMiss: 'Bạn đếm dấu X rồi. Đề hỏi dấu O cơ, bạn đếm lại nhé.',
    dataTallyFallback: 'Bạn đếm lại từng dấu một nhé, O là trúng, X là trượt.',
    dataTallyFallbackVehicles: 'Bạn đếm lại từng dấu một nhé, O là xe đạp, X là xe máy.',
    dataChanceBagCertain:
      'Bạn thấy màu đó có trong túi, nhưng trong túi còn màu khác nữa. Mình xem lại trong túi có những màu nào nhé.',
    dataChanceBagIsThere: 'Màu đó có trong túi đó. Mình xem lại trong túi có những màu nào nhé.',
    dataChanceBagAnyOther: 'Màu đó có trong túi. Nhưng còn màu nào khác không? Xem lại nhé.',
    dataChanceBagNotThere:
      'Màu đó không có trong túi đâu. Mình xem lại trong túi có những màu nào nhé.',
    dataChanceDiceCertain:
      'Ngoài mặt {face} chấm, xúc xắc còn những mặt khác nữa. Mình xem lại xúc xắc có những mặt nào nhé.',
    dataChanceDiceIsThere:
      'Trên xúc xắc có mặt {face} chấm đó. Mình xem lại các mặt của xúc xắc nhé.',
    dataChanceDiceNotThere:
      'Mặt {face} chấm không có trên xúc xắc đâu. Xúc xắc chỉ có từ 1 đến 6 chấm thôi nhé.',
    dataChanceDiceAll:
      'Mình xem lại các mặt của xúc xắc nhé: có mặt nào ít hơn 1 chấm hay nhiều hơn 6 chấm không?',
    dataChanceBagCheck: 'Xem lại màu đề hỏi có bao nhiêu trong túi, và cần lấy ra mấy nhé.',
    dataFallback: 'Nhìn lại bảng: tìm đúng ô đề hỏi, rồi đọc số trong ô đó nhé.',
    // Nhóm 9 — cộng/trừ có nhớ (add-sub-1000 + wp/chain, add/sub 4–5 chữ số, find-error, missing-digit)
    carryWrongOpAdd: 'Đề hỏi cộng mà bạn trừ rồi. Mình tính lại {a} cộng {b} nhé.',
    carryWrongOpSub: 'Đề hỏi trừ mà bạn cộng rồi. Mình tính lại {a} trừ {b} nhé.',
    carryCheckAdd: 'Bạn kiểm tra lại hàng {col} xem đã nhớ 1 chưa nhé.',
    digitStepWholeSum:
      'Ô này chỉ viết một chữ số. Bạn viết chữ số cuối của tổng vừa tính, rồi nhớ 1 sang hàng bên trái nhé.',
    carryCheckSub: 'Bạn kiểm tra lại hàng {col} xem đã vay 1 chưa nhé.',
    carryCheckSubLent: 'Hàng {col} đã cho vay 1. Bạn kiểm tra xem đã bớt 1 chưa nhé.',
    digitStepOneColumn: 'Ô này chỉ viết một chữ số của hàng đang hỏi thôi, tính lại hàng này nhé.',
    digitStepThisColumn: 'Bạn nhìn kĩ các chữ số ở hàng {col}, rồi tính lại riêng hàng này nhé.',
    carryChainSkipped: 'Bạn tính ra kết quả sau rồi. Mình tính bước đầu {a} {op1} {b} trước nhé.',
    carryChainForgotSecond: 'Bạn điền kết quả bước đầu rồi. Còn phải tính tiếp {op2} {c} nữa nhé.',
    carryFixRepeat:
      'Bạn điền lại đúng số bạn vừa xem rồi. Số đó sai đó, mình tính lại {a} {op} {b} nhé.',
    carryFallback: 'Bạn đặt tính lại {a} {op} {b}, tính từng hàng từ phải sang trái nhé.',
    carryFallbackPlain: 'Bạn đặt tính lại rồi tính từng hàng từ phải sang trái nhé.',
    // Nhóm 10 — chia có dư (div-*-remainder, div-rem-floor / div-rem-ceil)
    remQuotientOneMore:
      'Số đó hơi lớn rồi. Bạn thử nhân lại với {b} xem có vượt quá {a} không nhé.',
    remQuotientOneLess:
      'Bạn dừng sớm một lần chia rồi. Mình xem {a} còn chia {b} được nữa không nhé.',
    remQuotientRemainder:
      'Bạn điền số dư vào ô thương rồi. Thương là số lần chia được, bạn thử lại nhé.',
    remQuotientZero: 'Thương có chữ số 0, bạn đừng bỏ mất. Mình chia lại từng hàng nhé.',
    remRemainderTooBig:
      'Số dư phải bé hơn {b}. Còn dư {w} thì vẫn chia tiếp được, bạn tính lại nhé.',
    remRemainderQuotient:
      'Bạn điền thương {q} vào ô số dư rồi. Số dư là phần còn thừa sau khi chia {a} cho {b}, bạn thử lại nhé.',
    remFallback:
      'Bạn thử lại nhé: {a} chia {b} được mấy lần, còn thừa mấy? Nhớ số dư phải bé hơn {b}.',
    remFloorBoxesOneMore: 'Xếp lại từng hộp nhé: mỗi hộp {per} cái, đếm số hộp đầy.',
    remFloorBoxesOneLess: 'Xếp lại từng hộp nhé: mỗi hộp {per} cái, đếm số hộp đầy.',
    remFloorBoxesRemainder:
      'Bạn điền số thừa vào ô số hộp rồi. Số hộp là số lần xếp được {per} cái, bạn thử lại nhé.',
    remFloorLeftQuotient:
      'Bạn điền số hộp vào ô còn thừa rồi. Số còn thừa là phần chưa xếp hết, bạn thử lại nhé.',
    remFloorLeftTooBig:
      'Số thừa {w} còn đủ {per} thì vẫn xếp thêm được một hộp nữa. Mình xếp thêm một hộp nhé.',
    remFloorPickTooBig: 'Kiểm tra lại nhé: số còn thừa phải bé hơn số ở mỗi hộp.',
    remFloorPickOneMore: 'Xếp lại từng hộp nhé: mỗi hộp {per} cái, đếm số hộp đầy.',
    remFloorPickRemainderWrong:
      'Số hộp đúng rồi, nhưng số còn thừa chưa đúng. Bạn lấy {total} trừ đi số đã xếp nhé.',
    remFloorPickSwapped:
      'Bạn điền ngược hai số rồi. Số hộp là số lần xếp được, số thừa là phần còn lại nhé.',
    remFloorLeftTooBigMany: 'Số còn thừa phải bé hơn số ở mỗi hộp. Xếp lại xem còn thừa mấy nhé.',
    remRemainderTooBigMany: 'Số dư phải bé hơn số chia. Chia tiếp đến khi bé hơn nhé.',
    remFloorFallback: 'Bạn thử lại nhé: xếp {per} cái một hộp thì được mấy hộp, còn thừa mấy?',
    remFloorFallbackOther:
      'Bạn thử lại nhé: {total} chia {per} được mấy lần, còn thừa mấy? Nhớ số dư phải bé hơn {per}.',
    remCeilFullOneMore: 'Xe chưa đầy không tính là xe đầy nhé. Đếm lại các xe chở đủ bạn.',
    remCeilFullRemainder:
      'Bạn điền số thừa vào ô xe đầy rồi. Xe đầy là xe chở đủ {per} bạn, bạn thử lại nhé.',
    remCeilNeedRoundedDown:
      'Đó mới là số xe chở đủ bạn. Bạn nào còn thừa cũng cần có chỗ ngồi nhé.',
    remCeilNeedRemainder: 'Đó là số bạn còn thừa, chưa phải số xe. Bạn nào cũng cần chỗ ngồi nhé.',
    remCeilFallback: 'Đếm số xe chở đầy trước. Sau đó xem còn bạn nào chưa có chỗ ngồi không nhé.',
    remCeilFullFallback:
      'Bạn thử lại nhé: mỗi xe chở {per} bạn thì {total} bạn ngồi đầy được mấy xe?',
    // Nhóm 11 — thang đo độ dài (meas-len-*, meas-mm-convert, meas-ruler-read)
    lenDirection:
      'Bạn đổi ngược chiều rồi. Nhớ thang đo: 1 m = 10 dm = 100 cm = 1 000 mm, đi xuống thì nhân, đi lên thì chia nhé.',
    lenFactor:
      'Bạn đổi chưa đúng bậc rồi. Thang đo là 1 m = 10 dm = 100 cm = 1 000 mm, bạn đếm lại xem hai đơn vị cách nhau mấy bậc nhé.',
    lenDmSkipped:
      'Bạn nhảy qua mất một bậc rồi. Thang đo là 1 m = 10 dm = 100 cm = 1 000 mm, bạn đi từng bậc một nhé.',
    lenMixedSwapParts:
      'Bạn viết ngược hai phần rồi. Cứ 10 đơn vị nhỏ thì được 1 đơn vị lớn, bạn đếm xem có mấy chục trước nhé.',
    lenMixedPlaceValue:
      'Phần lớn đúng rồi. Bạn đọc lại phần còn lẻ: chữ số cuối là số đơn vị, không phải số chục nhé.',
    lenMixedConcat:
      'Bạn ghép hai số lại thành một số rồi. Đổi từng phần ra đơn vị nhỏ rồi cộng lại nhé.',
    lenMixedDropBig:
      'Bạn bỏ mất phần lớn rồi. Số đo có hai phần, bạn đổi cả hai phần ra đơn vị nhỏ nhé.',
    lenIgnoreUnit:
      'Bạn tính số mà quên đơn vị rồi. Hai số khác đơn vị thì phải đổi về cùng một đơn vị trước nhé.',
    // Nhóm 12 — các lỗi cộng/trừ (add-sub-bug-choice, add-sub-compare-estimate,
    // add-sub-number-line, add-sub-find-error)
    bugForgotCarry:
      'Bạn cộng từng hàng mà quên nhớ 1 sang hàng bên trái. Mình đặt tính rồi cộng từng hàng từ phải sang trái nhé.',
    bugCarryNotAdded:
      'Bạn nhớ 1 rồi nhưng chưa cộng nó vào hàng tiếp theo. Mình cộng thêm số nhớ vào hàng đó nhé.',
    bugSmallerFromLarger:
      'Bạn trừ số bé cho số lớn ở từng hàng. Khi số trên bé hơn số dưới thì mình vay 1 ở hàng bên trái nhé.',
    bugBorrowNoDecrement:
      'Bạn vay 1 rồi nhưng quên bớt 1 ở số cho vay. Mình bớt 1 ở hàng cho vay rồi tính lại nhé.',
    bugZeroBorrowSkip:
      'Bạn gặp số 0 thì viết luôn số ở dưới rồi không vay nữa. Số 0 phải vay 1 ở hàng bên trái thành 10, bớt 1 cho hàng bên phải thì còn 9, rồi tính lại nhé.',
    bugZeroMinusNZero: 'Bạn thấy 0 trừ một số thì viết 0. Mình vay 1 cho số 0 rồi tính lại nhé.',
    bugMisalignedColumns:
      'Bạn đặt các chữ số chưa thẳng hàng. Mình viết số dưới sao cho hàng đơn vị thẳng hàng đơn vị nhé.',
    bugSecondRegroupDropped:
      'Bạn nhớ lần đầu rồi nhưng quên nhớ lần thứ hai. Mình tính từng hàng, có nhớ thì cộng vào hàng tiếp theo nhé.',
    bugSecondRegroupDroppedSub:
      'Lần vay thứ hai bạn quên bớt 1 ở hàng cho vay. Tính lại từng hàng nhé.',
    bugNumberLine: 'Nhảy tiến thì cộng thêm, nhảy lùi thì trừ đi. Đếm lại bước nhảy nhé.',
    bugMatch: 'Tính lại phép tính này rồi tìm số bằng kết quả của nó nhé.',
    bugCompareEstimate: 'Tính hai bên trước, rồi so hai kết quả với nhau nhé.',
    bugEstimateHundred: 'Tính phép tính trước, rồi làm tròn đến trăm gần nhất nhé.',
    // Math plan Phase 8: table facts (mul-div-zero-one, table-facts-compare)
    ruleTimesZero: '{n} × 0 nghĩa là {n} được lấy 0 lần. Không lấy lần nào thì được bao nhiêu nhỉ?',
    ruleZeroTimes:
      '0 × {n} nghĩa là 0 được lấy {n} lần: 0 + 0 + … Cộng toàn số 0 thì được bao nhiêu nhỉ?',
    ruleZeroDivided: '0 : {n} giống như chia 0 cái kẹo cho {n} bạn. Mỗi bạn được mấy cái nhỉ?',
    ruleTimesOne: '{n} × 1 nghĩa là {n} được lấy 1 lần. Lấy đúng 1 lần thì được bao nhiêu nhỉ?',
    ruleOneTimes:
      '1 × {n} nghĩa là 1 được lấy {n} lần: cộng {n} số 1 với nhau. Được bao nhiêu nhỉ?',
    ruleDividedByOne: '{n} : 1 giống như chia {n} cái kẹo cho 1 bạn. Bạn ấy được mấy cái nhỉ?',
    tableCompareFactors:
      'Bạn mới so sánh hai số đứng đầu thôi. Mình tính kết quả mỗi bên trước rồi mới so sánh nhé.',
    factorPairSum: 'Bạn đang cộng: {a} + {b} = {p}. Đề hỏi phép nhân có tích bằng {p} nhé.',
    gridWrongRow: 'Số đó cùng cột nhưng khác hàng. Bạn dò theo hàng có số {r} ở đầu nhé.',
    gridWrongColumn: 'Số đó cùng hàng nhưng khác cột. Bạn dò theo cột có số {c} ở trên cùng nhé.',
  },
  en: {
    ...UNKNOWN_WRONG_ANSWER_EN,
    ...KILOGRAM_WRONG_ANSWER_EN,
    ...SIGN_WRONG_ANSWER_EN,
    ...FULL_HOUR_WRONG_ANSWER_EN,
    wp2Step0AddInstead:
      'You added {a} and {n}, but {n} times as many means multiply. Try {a} times {n} and see what you get.',
    wp2Step0ForgotTimes:
      '{a} is the first friend’s number; the second friend has {n} times as many. Try {a} times {n} and see what you get.',
    wp2Step0GenericTimes:
      'The second friend has {n} times as many as the first. Try {a} times {n} and see what you get.',
    wp2ForgotStep2:
      'You only worked out {a} times {n} so far; now take away {a}. Take away {a}, then try again.',
    wp2AddInsteadSub:
      'You added {a}, but the question asks what is left, so take away {a}. Try taking away {a} and see what is left.',
    wp2SubFirst:
      'You took {a} away first and got nothing left; multiply first, then subtract. Work out {a} times {n} first.',
    wp2SubNInsteadA:
      'You took away {n}, but the question takes away {a}. Try taking away {a} and see what is left.',
    wp2Step0SubInstead:
      'You took {n} away from {a}, but {n} times fewer means division. Try {a} divided by {n} and see what you get.',
    wp2Step0MulInstead:
      'You multiplied {a} by {n}, but {n} times fewer means division. Try {a} divided by {n} and see what you get.',
    wp2Step0ForgotDivide:
      '{a} is the first friend’s number; the second friend has {n} times fewer. Try {a} divided by {n} and see what you get.',
    wp2Step0GenericDivide:
      'The second friend has {n} times fewer than the first. Try {a} divided by {n} and see what you get.',
    wp2ForgotStep2Divide:
      'You only found the second friend’s number so far; now take it away from {a}.',
    wp2AddInsteadSubDivide:
      'You added the second friend’s number, but the question asks what is left, so subtract. Try taking that number away from {a}.',
    wp2MulInsteadDivide:
      'You multiplied {a} by {n}, but {n} times fewer means division. Try {a} divided by {n} first.',
    wp2PickOneStep: 'You only picked the first step; there is one more subtraction to do.',
    wp2PickAddInstead:
      'You picked adding {a}, but the question asks what is left, so subtract {a}. Pick subtracting {a}.',
    wp2PickSubN:
      'You took {n} away from {a}, but first multiply {a} by {n}. Work out {a} times {n} first.',
    wp2PickAddInsteadDivide:
      'You picked adding more, but the question asks what is left, so subtract. Pick the subtraction.',
    wp2PickMulInsteadDivide:
      'You multiplied {a} by {n}, but {n} times fewer means division. Pick the division.',
    wp2FirstNumberDivide:
      'That number is the first friend’s; the second friend has how many times fewer? Divide first.',
    wp2Fallback: 'Read the question again: how many are left after both steps?',
    mid1Whole:
      'You wrote the whole AB, {len} cm; now take away AM, {am} cm. Try {len} minus {am} and see what you get.',
    mid1AmInstead:
      'You wrote AM, {am} cm, but the question asks for the leftover MB. Look at the picture and see which part MB is.',
    mid1AddInstead:
      'You added {len} and {am}, but MB is what is left after subtracting. Try {len} minus {am} and see what you get.',
    mid1HalfInstead: 'M is not in the middle of AB. Try {len} minus {am}.',
    mid2OnePart:
      'You only took one part; AB is AM and MB put together. Try adding AM and MB and see what you get.',
    mid3Whole:
      'You wrote the whole AB, {len} cm; M is the midpoint, so AM is only half of it. Split {len} into two equal parts.',
    mid3Quarter:
      'You split AB into four parts; the midpoint splits AB into two equal parts. Split {len} into two equal parts.',
    midFallback: 'Look again at where M is on segment AB, and at the numbers given.',
    areaMissOne:
      'You missed one square. Count again one by one, pointing at each square as you count.',
    areaExtraOne:
      'You counted one square too many. Count again one by one, pointing at each square as you count.',
    areaEqualThoughtBigger: 'Count the squares in each shape, then compare the counts.',
    areaEqualThoughtSame: 'Count the squares in each shape, then compare the counts.',
    areaEqualReversed: 'Count the squares in each shape, then compare the counts.',
    areaForgotSub: 'That is only shape A’s squares. Count shape B’s squares and take them away.',
    areaAddInstead: 'To find how many more, subtract — do not add.',
    areaWrongUnit:
      'Area is counted in squares, not measured like a length. Which unit is used for area?',
    areaDiffIsB:
      'You wrote shape B’s squares. The difference is shape A take away shape B — try again.',
    areaFallback: 'Count the squares again one by one, pointing at each one you have counted.',
    fracForgetDivide: 'You took all {count}. Take only 1/{n} of them.',
    fracWrongDenominator:
      'The number {n} is how many parts there are, not how many are in one part. Share {count} into {n} equal parts.',
    fracLeftOnePart: 'You already found one part. For what is left, take it away from {count}.',
    fracKPartsOnePart:
      'You only worked out one part. The question asks for {k} parts — multiply one part by {k}.',
    fracKPartsWhole:
      'You took all {count}. The question asks for {k} parts — multiply one part by {k}.',
    fracKPartsK:
      '{k} is only how many parts to count. Multiply one part by {k} and see what you get.',
    fracKFriendsOnePart:
      'You only worked out what one child gets. The question asks about {k} children — multiply one share by {k}.',
    fracKFriendsWhole:
      'You took all {count}. The question asks about {k} children only — multiply one share by {k}.',
    fracKFriendsK:
      '{k} is only how many children there are. Multiply one share by {k} and see what you get.',
    fracLeftWhole: 'That is the whole amount. Take the circled part away from it.',
    fracFallback: 'Divide the total by the number of equal parts again.',
    fracLeftFallback: 'Take the circled part away from the total. Work it out again carefully.',
    fracWpLeftFallback: 'Take the part you just worked out away from the total. Try it again.',
    clockWrongPeriodAfternoon:
      'The clock shows {h} o’clock, and it is the afternoon. Add 12 hours.',
    clockWrongPeriodEvening: 'The clock shows {h} o’clock, and it is the evening. Add 12 hours.',
    clockKemWrongHour:
      'The hour hand has passed {wrong} and is almost at {h}. When the time is "minutes to", read the hour that is coming.',
    clockFiveMin: 'The minute hand points at {mark}: count 5, 10, 15 … up to {mark}.',
    clockRomanSubtractive: 'Look at the Roman numeral again — is the I before or after the {big}?',
    clockNearHour: 'Look at the hour hand again: is it on a number, or between two? Which ones?',
    clockNearMinute: 'Look at the minute hand again and count the marks in fives.',
    clockNearMinuteOne:
      'Look at the minute hand again and count the small marks — each one is 1 minute.',
    clockSangChieuFallback:
      'Check whether it is morning or afternoon first, then add 12 hours for the afternoon or evening.',
    clockRomanFallback:
      'Read the Roman numeral on the clock face again, and check whether the I comes before or after.',
    moneyChangeTotal: 'You found the total {total} dong. Now take {total} away from {paid}.',
    moneyChangeWholeNote:
      'You gave back the whole {paid} dong note. Only the extra part comes back.',
    moneyChangeAdded: 'You added {paid} and {total}. Change is {paid} take away {total}.',
    moneyChangeOneNote:
      'You are off by exactly one banknote. Work out {paid} take away {total} again.',
    moneyChangeFallback: 'Check your sum with {paid} and {total} again, one step at a time.',
    moneyTotalPaidNote:
      'You wrote the {paid} dong note. Work out the total of {count} items first.',
    moneyTotalChangeFirst: 'You already worked out the change. Work out the total first.',
    moneyTotalFallback: 'Work out the total: the price of each one times {count}.',
    moneyTotalMissed: 'You missed one banknote. Count each note on the table again.',
    moneyTotalDouble: 'Add the amount on each note, counting each note only once.',
    moneyChangeZero: 'Change is the money you gave take away the price; subtract column by column.',
    moneyPlusOne: 'Prices here are whole thousands, so the answer has no odd 1 dong.',
    moneyCountFallback: 'Count each banknote on the table again.',
    moneyPickTooFew: 'Your notes add up to less than {target} dong. Add your chosen notes again.',
    moneyPickTooMuch: 'You picked more than {target} dong. Try leaving one note out.',
    moneyPickTooMany: 'You reached {target} dong, but try using fewer notes.',
    moneyPickFallback: 'Add your chosen notes again and check whether they make {target} dong.',
    moneyWpAddShort: 'You added one time too few. For {count} {item}, add {price} {count} times.',
    moneyWpSaveShort:
      'You added one time too few. Saving for {count} days at {price} dong a day means adding {price} {count} times.',
    moneyWpOneItem: 'You worked out only one item. Add the other item too.',
    moneyWpLeftTotal: 'You wrote the total. For what is left, take it away from {have}.',
    moneyWpLeftHave:
      'You wrote the money you have. For what is left, take the total away from {have}.',
    moneyWpFallback: 'Take the total away from the money you have.',
    moneyFallback: 'Check your money sum again, one step at a time.',
    dataReadWrongCell: 'You read the wrong column. Find the {header} column again.',
    dataReadWrongTotal:
      'You added the whole row. The question asks for just one cell in the {header} column.',
    dataSumsWrongRow: 'You added the wrong row. Add only the numbers in the {row} row.',
    dataSumsWrongRowCol: 'You added the wrong row. The question asks for the {header} column.',
    dataSumsWrongColumn: 'You added the wrong column. Add only the numbers in the {header} column.',
    dataSumsWrongColumnRow: 'You added a column by mistake. The question asks for the {row} row.',
    dataSumsOneRow: 'You only added one row. Add all the numbers in the table.',
    dataSumsMissedOne: 'You missed one cell. Check that you added every cell.',
    dataSumsFallback: 'Read the question again, then add the numbers one by one.',
    dataFillWrongCellAll: 'The empty cell is in the {total} row. Add the two rows above it.',
    dataFillWrongTotal:
      'You took the {total}-row number. Take that number and subtract the known row.',
    dataFillWrongCellRow:
      'You took the {other} row’s number. The empty cell is in the {row} row — take it away from the {total} row.',
    dataFillFallback: 'Look at the table again: which row and column is the empty cell in?',
    dataMaxNear: 'Your column is big, but not the biggest. Compare the columns again.',
    dataMinNear: 'Your column is small, but not the smallest. Compare the columns again.',
    dataMaxReversed:
      'You picked the opposite one. The question asks for the most, so find the biggest number in the table.',
    dataMinReversed:
      'You picked the opposite one. The question asks for the fewest, so find the smallest number in the table.',
    dataMaxMinFallback:
      'Compare the numbers in the table again, then pick the column the question asks for.',
    dataTallyCountedAll: 'You counted the X marks too. Only count the O marks.',
    dataTallyCountedMiss: 'You counted the X marks. The question asks for the O marks.',
    dataTallyFallback: 'Count the marks again one by one: O is a hit, X is a miss.',
    dataTallyFallbackVehicles:
      'Count the marks again one by one: O is a bicycle, X is a motorbike.',
    dataChanceBagCertain:
      'That colour is in the bag, but there are other colours too. Look again at which colours are in the bag.',
    dataChanceBagIsThere: 'That colour is in the bag. Look again at which colours are in the bag.',
    dataChanceBagAnyOther: 'That colour is in the bag. Is there any other colour in it?',
    dataChanceBagNotThere:
      'That colour is not in the bag. Look again at which colours are in the bag.',
    dataChanceDiceCertain:
      'Besides face {face}, the die has other faces too. Look again at which faces the die has.',
    dataChanceDiceIsThere: 'Face {face} is on the die. Look again at the faces of the die.',
    dataChanceDiceNotThere:
      'There is no {face} face on the die. The die only has faces from 1 to 6.',
    dataChanceDiceAll:
      'Look again at the faces of the die: is there a face with no dots, or with more than 6 dots?',
    dataChanceBagCheck: 'Check each colour asked about and how many to draw.',
    dataFallback: 'Look at the table again: find the box the question asks about and read it.',
    carryWrongOpAdd:
      'The question asks you to add, but you subtracted. Work out {a} plus {b} again.',
    carryWrongOpSub:
      'The question asks you to subtract, but you added. Work out {a} take away {b} again.',
    carryCheckAdd: 'Check the {col} column again — did you carry the 1?',
    digitStepWholeSum:
      'This box takes one digit. Write the last digit of the sum you found and carry the 1 to the next column.',
    carryCheckSub: 'Check the {col} column again — did you borrow 1?',
    carryCheckSubLent: 'The {col} column lent 1. Check that you took that 1 away.',
    digitStepOneColumn: 'This box takes one digit. Work out only this column again.',
    digitStepThisColumn: 'Look closely at the {col} column and work it out again.',
    carryChainSkipped: 'You worked out the later step. Do the first step, {a} {op1} {b}, first.',
    carryChainForgotSecond:
      'You wrote the first step’s answer. You still need to work out {op2} {c}.',
    carryFixRepeat:
      'You wrote the same number you just saw, but that number is wrong. Work out {a} {op} {b} again.',
    carryFallback: 'Set out {a} {op} {b} again, working column by column from right to left.',
    carryFallbackPlain: 'Set it out again and work column by column from right to left.',
    remQuotientOneMore: 'That is a little too big. Multiply it back by {b}: does it go over {a}?',
    remQuotientOneLess:
      'You stopped one share too early. Check whether {a} can still be shared by {b}.',
    remQuotientRemainder:
      'You put the remainder in the quotient box. The quotient is how many times you can share.',
    remQuotientZero:
      'The quotient has a 0 in it — do not leave it out. Divide column by column again.',
    remRemainderTooBig:
      'The remainder must be smaller than {b}. With {w} still left over, you can share once more — work it out again.',
    remRemainderQuotient:
      'You put the quotient {q} in the remainder box. The remainder is what is left after sharing {a} by {b}.',
    remFallback:
      'Try again: how many times does {b} go into {a}, and what is left? Remember the remainder must be less than {b}.',
    remFloorBoxesOneMore: 'Pack again box by box: {per} in each, and count the full boxes.',
    remFloorBoxesOneLess: 'Pack again box by box: {per} in each, and count the full boxes.',
    remFloorBoxesRemainder:
      'You wrote the leftover where the number of boxes goes. The number of boxes is how many times you can pack {per} — try again.',
    remFloorLeftQuotient:
      'You wrote the number of boxes where the leftover goes. The leftover is what did not fit — try again.',
    remFloorLeftTooBig: 'A leftover of {w} still fills another box of {per}. Pack one more box.',
    remFloorPickTooBig: 'Check again: the leftover must be smaller than the number in each box.',
    remFloorPickOneMore: 'Pack again box by box: {per} in each, and count the full boxes.',
    remFloorPickRemainderWrong:
      'The boxes are right, but the leftover is not. Take the packed amount away from {total}.',
    remFloorPickSwapped:
      'You swapped the two numbers. The boxes are how many times you packed; the leftover is what is left.',
    remFloorLeftTooBigMany:
      'The leftover must be smaller than the number in each box. Pack again and see how many are left.',
    remRemainderTooBigMany:
      'The remainder must be smaller than the divisor. Keep dividing until it is smaller.',
    remFloorFallback:
      'Try again: packing {per} in each box, how many boxes do you get, and what is left?',
    remFloorFallbackOther:
      'Try again: how many times does {per} go into {total}, and what is left over? Remember: the remainder must be less than {per}.',
    remCeilFullOneMore: 'A part-filled car is not a full car. Count the full cars again.',
    remCeilFullRemainder:
      'You put the leftover in the full-cars box. A full car carries {per} children.',
    remCeilNeedRoundedDown: 'That counts only the full cars. Anyone left over needs a seat too.',
    remCeilNeedRemainder: 'That is the number left over. How many cars will seat everyone?',
    remCeilFallback: 'Count the full cars first. Then see if anyone still has no seat.',
    remCeilFullFallback:
      'Try again: if each car carries {per} children, how many cars will {total} children fill?',
    // Group 11 — the length ladder (meas-len-*, meas-mm-convert, meas-ruler-read)
    lenDirection:
      'You converted the wrong way round. Remember the ladder: 1 m = 10 dm = 100 cm = 1 000 mm — going down you multiply, going up you divide.',
    lenFactor:
      'That is not the right step on the ladder. The ladder is 1 m = 10 dm = 100 cm = 1 000 mm — count how many steps apart the two units are.',
    lenDmSkipped:
      'You skipped a step. The ladder is 1 m = 10 dm = 100 cm = 1 000 mm — go one step at a time.',
    lenMixedSwapParts:
      'You swapped the two parts. 10 small units make 1 big unit: count the tens first.',
    lenMixedPlaceValue:
      'The big part is right. Read the rest again: the last digit is ones, not tens.',
    lenMixedConcat:
      'You joined the two numbers into one. Convert each part to the small unit, then add them.',
    lenMixedDropBig:
      'You dropped the big part. A mixed measure has two parts — convert both to the small unit.',
    lenIgnoreUnit:
      'You worked with the numbers and forgot the units. When the units differ, convert them to the same unit first.',
    // Group 12 — the add/sub bugs (add-sub-bug-choice, add-sub-compare-estimate,
    // add-sub-number-line, add-sub-find-error)
    bugForgotCarry:
      'You added column by column but forgot to carry 1 to the next column. Add again from right to left.',
    bugCarryNotAdded:
      'You carried 1 but did not add it to the next column. Add the carried 1 to that column.',
    bugSmallerFromLarger:
      'You took the smaller digit from the larger one. When the top digit is smaller, borrow 1 from the left.',
    bugBorrowNoDecrement:
      'You borrowed 1 but forgot to take 1 away from the digit you borrowed from. Take 1 away there and work it out again.',
    bugZeroBorrowSkip:
      'You stopped borrowing at the 0. The 0 borrows 1 from the left to make 10, lends 1 to the right, and 9 is left.',
    bugZeroMinusNZero:
      'You saw 0 minus a number and wrote 0. Borrow 1 for the 0 and work it out again.',
    bugMisalignedColumns:
      'Your digits are not lined up. Write the lower number so the units line up under the units.',
    bugSecondRegroupDropped:
      'You carried the first time but forgot the second carry. Add each carry into the next column.',
    bugSecondRegroupDroppedSub:
      'You forgot to take 1 away after the second borrow. Do each column again.',
    bugNumberLine:
      'Jumping forward means adding; jumping back means subtracting. Count the jumps again.',
    bugMatch: 'Work out this calculation again, then find the number equal to its result.',
    bugCompareEstimate: 'Work out both sides first, then compare the two results.',
    bugEstimateHundred: 'Work out the calculation first, then round to the nearest hundred.',
    ruleTimesZero: '{n} × 0 means {n} taken 0 times. If you take it no times, how much do you get?',
    ruleZeroTimes: '0 × {n} means 0 taken {n} times: 0 + 0 + … What do you get adding only zeros?',
    ruleZeroDivided: '0 : {n} is like sharing 0 sweets among {n} friends. How many does each get?',
    ruleTimesOne: '{n} × 1 means {n} taken once. Taken just once, how much is it?',
    ruleOneTimes: '1 × {n} means 1 taken {n} times: add {n} ones together. What do you get?',
    ruleDividedByOne:
      '{n} : 1 is like giving {n} sweets to 1 friend. How many does that friend get?',
    tableCompareFactors:
      'You only compared the first numbers. Work out each side first, then compare.',
    factorPairSum: 'You are adding: {a} + {b} = {p}. The question asks for a product of {p}.',
    gridWrongRow:
      'That number is in the right column but the wrong row. Follow the row that starts with {r}.',
    gridWrongColumn:
      'That number is in the right row but the wrong column. Follow the column headed {c}.',
  },
});

export type WrongAnswerKey = Parameters<typeof twaRaw>[0];

/** Feedback numbers are grouped like the question's (83 437), at display
 * time only — params stay plain numbers so matchers and tests compare
 * values, not text. */
export function twa(key: WrongAnswerKey, params?: Params): string {
  if (!params) return twaRaw(key);
  const shown: Params = {};
  for (const [name, value] of Object.entries(params))
    shown[name] =
      typeof value === 'number' && Number.isInteger(value) && Math.abs(value) >= 1000
        ? formatNumber(value)
        : value;
  return twaRaw(key, shown);
}
