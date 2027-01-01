// Re-pinned for the savings of two weeks: table-read and table-sums say "two weeks" when the savings
// table has a row for each week; the tables, numbers, questions and options are the same.
// Re-pinned for the table question: table-max-min names the kind (fruit, animal, toy,
// activity) in askMost/askLeast; the tables, numbers and options are the same.
// Re-pinned for the Roman clock question: roman-clock-hour tier 2 asks which Roman numeral
// the short hand points to; the hours and options are the same.
// Re-pinned for question wording: the six wp skills state their goal in the pickExpr
// step, the 24-hour clock questions ask for the 24-hour time, the farm/toys tables
// say two weeks, and meas-len-mixed wrong options are written forms with meaningful
// wrong ideas first; the numbers and answers are the same.
// Re-pinned for the two-week table: table-read tells its activities table with week rows as
// children joining, as table-sums does; the numbers, the questions and the options are the same.
// Re-pinned for story questions: unknown-add-sub-wp and unknown-mul-div-wp end with the question
// their story asks instead of askUnknown; numbers, names and steps are the same.
// Re-pinned for the ladder blank unit: meas-len-ladder items carry the blank
// rung's unit in its own param so the chain shows "? m"; nothing else moves.
// Re-pinned for the part of the day: clock-sang-chieu-24h and roman-clock-hour name it after the
// hour (1-6 giờ chiều, 7-11 giờ tối); the hours, minutes and options are the same.
// Re-pinned for the books table question: table-max-min asks which group read the
// most/fewest whenever the books group is drawn, at any tier, not only in the T3
// books form; nothing else moves.
// Re-pinned for multiplication order: expr-from-story and unknown-add-sub-wp read amount × count; nothing else moves.
// Seed digests of every catalog skill outside the arithmetic family (English excluded:
// itemForSkill has no English branch). Measured on the Phase 8 branch before Math plan
// Phase 9; a phase that adds a form to one of these skills re-pins it on purpose.
// Re-pinned in Phase 9: expr-order (compare-expr; review round: brackets-smaller pairs)
// and expr-brackets (convenient).
// Re-pinned in M1 (question-variety plan): the 7 reasoning forms above gained a second
// situation (div-rem-floor, pattern-add, pattern-sub, pattern-skip-count, expr-order,
// expr-brackets, choose-all-correct). tf-explain is NOT in M1's scope (it already
// has enough question variety) and keeps its old pin. expr-choose-sign has no pin:
// it is in NEW_IN_PHASE_9 in catalog-seed-equal.test.ts.
// Re-pinned in M4 (question-variety plan): the meas-len-* forms except
// meas-len-add-sub gained a measured-object situation (one pickForm draw).
// M4b: meas-ruler-read and meas-mm-convert gained a dialog-only measuring-child situation.
// Re-pinned in M3 (question-variety plan): the 11 geometry + measurement skills
// below gained a second situation (one pickForm draw, dialog only).
// Re-pinned for story realism: wp-unit-then-times and div-rem-floor name only things that
// fit a box; fraction-wp names only food in its eat story (one child eats two or three,
// folded from the drawn share) and nothing alive in its pack story. No draw is added or
// removed, so everything else in these items is as before.
// Re-pinned for everyday realism: thread/packet/class amounts, tile and
// cup/button/coin naming, syrup spoonfuls, each-price and named-receiver
// wordings move geo-solid-parts, meas-ruler-read, meas-mm-convert,
// meas-gram, meas-ml, meas-area-square, meas-gram-calc,
// meas-temperature-compare, meas-area-equal, fraction-of-set-number,
// fraction-wp, money-wp, meas-len-ladder, meas-len-convert,
// meas-len-compare, meas-len-order, meas-len-choose-unit, meas-len-mixed
// and meas-len-add-sub; nothing else moves.
// Re-pinned for one day per table: the places of one temperature table are equally warm for
// where they lie, so meas-temperature and meas-temperature-compare draw other degrees.
// Re-pinned for word-problem realism: the reasoning stories name no live animal and draw
// each noun within what one child holds of it (cakes and balls 10, big fruit 20), give
// classes, shops, desks and baskets their own ranges, move 30+ big fruit and a 40+
// count-down into crates, cut the rope in metres, let the family eat food only and give
// the add frames their own last question.
// Re-pinned for reasoning realism (containers and hints): pick-expression traps never equal the right
// value, chairs/packing frames ask with their own verb first, basket statements hold
// fruit only at most 40, boxes hold at most their cap and gift boxes at most 20.
// Re-pinned for box nouns: a ball never goes in a box, so the packing stories draw
// from a pool without balls (div-rem-floor, unknown-mul-div-wp).
// Re-pinned for crate fruit: compare crates name fruit only, never a ball
// (wp-times-compare, wp-difference-compare).
// Re-pinned for real trips and evenings: cars seat four or more and twelve are enough
// (div-rem-ceil); no evening is above 34 °C (meas-temperature-compare).
// Re-pinned for dividing by the tables: a compare story that asks "gấp mấy lần"
// keeps the smaller quantity at most 10 (wp-times-compare, wp-difference-compare
// tier 3), and fraction-wp tier 1 asks for a share of at most 10.
// Re-pinned for spreading the divisor: at tiers 2 and 3 a dividing compare story
// draws places without a floor of 10 three times as often and draws evenly from
// every (factor, small) pair, so small = 10 no longer deals nearly half the
// stories (wp-times-compare, wp-difference-compare tier 3).
export const CATALOG_SEED_PINS: Readonly<Record<string, string>> = {
  'wp-times-then-add': 'e7e3cc41',
  'wp-divide-then-add': 'b0205115', // owner-range table: named child holds at most 40
  'wp-more-less-then-total': '6751f339', // owner-range table: named child holds at most 40
  'wp-unit-then-times': 'ec584cc1',
  'wp-times-compare': 'c4ce496a',
  'div-rem-floor': '2b983491',
  'div-rem-ceil': '2c7dea3b',
  'unknown-add-sub': '5a415336',
  'unknown-mul-div': '962287cd',
  'pattern-add': 'c0442f69',
  'pattern-sub': '5ef10440',
  'pattern-skip-count': 'b78809d8',
  'expr-order': '00fe6dcf',
  'expr-brackets': 'b8051a9d',
  'expr-from-story': '12e276cf',
  'choose-all-correct': '50433e2f',
  'tf-explain': 'aedc1089',
  'wp-difference-compare': '6cdc8023',
  'geo-midpoint': '1bfa994b',
  'geo-circle-parts': 'dc5be7b8',
  'geo-radius-diameter': 'a1a7ebf2',
  'geo-right-angle': '65126274',
  'geo-count-right-angles': '310f4007',
  'geo-shape-classify': '1483091c',
  'geo-shape-count': 'e0ec6bf2',
  'geo-solid-identify': 'abbeb56f',
  'geo-solid-parts': 'e0389a83',
  'meas-ruler-read': 'fdda3052',
  'meas-mm-convert': '3d1ff3e1',
  'meas-gram': '335e6c68',
  'meas-ml': '24cd8ba3',
  'meas-temperature': '992b00e5',
  'meas-perimeter-polygon': 'ed3c1269',
  'meas-perimeter-rect': '82a9528a',
  'meas-perimeter-square': '990f4673',
  'meas-area-count': 'af37b0d8',
  'meas-area-rect': '0e066df1',
  'meas-area-square': '989d23e1',
  'meas-wp-fence': 'bc32903a',
  'unknown-add-sub-wp': '7574e0c7',
  'unknown-mul-div-wp': '2ca4eeef',
  'geo-midpoint-length': '5cfe02cf',
  'wp-times-then-sub': '231df917', // owner-range table: named child holds at most 40
  'wp-divide-then-sub': '21f0580b', // owner-range table: named child holds at most 40
  'meas-gram-calc': '4fbf7b0e',
  'meas-ml-calc': 'f6a8f7fe',
  'meas-temperature-compare': 'b69aea98',
  'meas-area-equal': '6c2906d0',
  'meas-kg-read': '1e3376e5', // new skill: whole kilograms on a dial scale
  'num-read-write-1000': 'f319fda4',
  'num-place-value-1000': '75a36604',
  'num-neighbors-1000': 'b503aad9',
  'num-compare-1000': 'f7cbfeea',
  'num-order-1000': 'd8ea185a',
  'num-sequence-1000': 'f241b05e',
  'num-read-write-10000': '9cf3e7b7',
  'num-place-value-10000': '5ad9810a',
  'num-compare-10000': '88b227ab',
  'num-order-10000': '3cbc768f',
  'num-read-write-100000': 'ffb59762',
  'num-expand-100000': '5680404b',
  'num-compare-100000': 'ccdc8509',
  'num-order-100000': '1f6a050f',
  'round-tens': 'a179583b',
  'round-hundreds': '908a529f',
  'round-thousands': 'f6c1cbde',
  'round-ten-thousands': 'bd4c7d3b',
  'round-which-place': 'ac3a97e1',
  'roman-to-number': 'e2bbc697',
  'number-to-roman': '9b2f6eca',
  'roman-sequence': 'a04ce666',
  'fraction-read': 'c68d7551',
  'fraction-shaded': '9f5f164f',
  'fraction-pick-picture': 'a0593e58',
  'fraction-of-set-circle': '762f2f01',
  'fraction-of-set-number': '4b00a4e0',
  'fraction-wp': '440bcfa2', // owner-range table: share/give name nothing alive
  'clock-read-hour-half': 'ddaf8034',
  'clock-read-5min': 'db36d9a0',
  'clock-read-minute': 'ab62a170',
  'clock-sang-chieu-24h': '382b2c9a',
  'clock-elapsed-minutes': 'd7a32525',
  'times-order-digital': '39f989ab',
  'roman-clock-hour': 'a3d622c7',
  'months-days-count': 'bbf969bd',
  'calendar-weekday': '6dbbc441',
  'calendar-days-between': 'c74d5870',
  'time-set-clock': '1246202e',
  'time-unit-convert': 'fd048c3f',
  'money-recognize': '4eca2483',
  'money-total-notes': 'fcc7bf0c',
  'money-exchange': '59204b1d',
  'money-change-back': '5d707a8e',
  'money-pick-notes': '9f88a31a',
  'money-wp': '2968900a',
  'tally-count': '4389259d',
  'table-read': 'ce769774', // savings money context (thousands of đồng)
  'table-max-min': '0f990de6',
  'table-sums': '6099f5d5', // savings money context (thousands of đồng)
  'table-fill-missing': 'f1a4d9bb',
  'chance-bag': '3f4304c4',
  'chance-dice': '952af86f',
  'meas-len-ladder': '9055ad97',
  'meas-len-convert': 'ad2b3ba8',
  'meas-len-convert-far': 'f75f8c9a',
  'meas-len-compare': '86f46f77',
  'meas-len-order': 'e84b7a4c',
  'meas-len-choose-unit': 'fff45042',
  'meas-len-mixed': 'b701dfd3',
  'meas-len-add-sub': 'ada2cf11',
  'geo-polyline-length': '57d11491',
  'geo-collinear': '20c45f17',
};
