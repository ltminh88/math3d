# Toán: số tình huống và số câu khác nhau trước M1 (đo ở M0)

Đo ngày 2026-12-06 trên `main` `aca28b02`, nhánh `reviewer/m0-math-variety-floor`.

Cách đo (cố định, giống `tools/practice/variety-floor.test.ts`):
- **Tình huống** = `countShapes(id, bậc)`: 1 000 lần rút, hạt giống `REPEAT_SEED` (20261113). Một tình huống là khung chuyện + kiểu và khoá câu hỏi của từng bước (`shapeSignature`).
- **Câu khác nhau** = `countSkill(id, bậc).distinct`: 2 000 lần rút, cùng hạt giống. `≥2000` nghĩa là 2 000 lần rút ra 2 000 câu khác nhau. Bài kiểm dừng sớm khi đủ 60, nên chỉ bảng này mới có số đầy đủ.
- Luật: mỗi dạng × bậc cần ≥ 2 tình huống và ≥ 60 câu khác nhau. Ô **đậm** là chưa đạt và chưa được miễn; "(miễn)" là ô nằm trong `VARIETY_ALLOW`.

Tổng: 161 dạng toán. Đạt cả 3 bậc: 61. Trong danh sách miễn: 30. Còn nợ (`VARIETY_TODO`): 70 (sau review: 3 dạng chuyển từ miễn sang nợ).

| dạng | nhóm | bậc 1 (tình huống / câu) | bậc 2 | bậc 3 | trạng thái |
|---|---|---|---|---|---|
| wp-times-then-add | word-problem | 4 / 1751 | 4 / 1840 | 4 / 1799 | đạt |
| wp-divide-then-add | word-problem | 4 / 1422 | 4 / 1804 | 4 / 1854 | đạt |
| wp-more-less-then-total | word-problem | 6 / 1952 | 6 / 1983 | 6 / 1984 | đạt |
| wp-unit-then-times | word-problem | 4 / 1904 | 4 / 1963 | 4 / 1965 | đạt |
| wp-times-compare | word-problem | 9 / 649 | 9 / 1270 | 9 / 1549 | đạt |
| div-rem-floor | remainder | **1 / 930** | **1 / 1782** | **1 / 1725** | nợ — M1 |
| div-rem-ceil | remainder | 3 / 215 | 3 / 1140 | 3 / 964 | đạt |
| unknown-add-sub | unknown | 2 / 1377 | 2 / 1871 | 2 / 1780 | đạt |
| unknown-mul-div | unknown | 2 / 128 | 2 / 552 | 2 / 1480 | đạt |
| pattern-add | pattern | **1 / 331** | **1 / 404** | **1 / 506** | nợ — M1 |
| pattern-sub | pattern | **1 / 331** | **1 / 404** | **1 / 506** | nợ — M1 |
| pattern-skip-count | pattern | **1 / 222** | **1 / 289** | **1 / 148** | nợ — M1 |
| expr-order | expression | **1 / 1740** | 2 / 1906 | 2 / 1972 | nợ — M1 |
| expr-brackets | expression | **1 / 1720** | 2 / 1646 | 2 / 1683 | nợ — M1 |
| expr-from-story | expression | 2 / 1939 | 2 / 1941 | 2 / 1988 | đạt |
| choose-all-correct | logic | **1 / 1695** | **1 / 1838** | **1 / 1826** | nợ — M1 |
| tf-explain | logic | 3 / 673 | 4 / 1211 | 4 / 1239 | đạt |
| wp-difference-compare | word-problem | 9 / 649 | 9 / 1270 | 9 / 1549 | đạt |
| geo-midpoint | geometry | 1 / 12 (miễn) | 1 / 12 (miễn) | 1 / 57 (miễn) | miễn bậc 1, 2, 3 |
| geo-circle-parts | geometry | **1 / 1772** | **1 / 1772** | **1 / 1797** | nợ — M3 |
| geo-radius-diameter | geometry | 1 / 12 (miễn) | 3 / 62 | 2 / 50 (miễn) | miễn bậc 1, 3 |
| geo-right-angle | geometry | **1 / 96** | **1 / ≥2000** | **1 / 1998** | nợ — M3 |
| geo-count-right-angles | geometry | **1 / 278** | **1 / 1841** | **1 / ≥2000** | nợ — M3 |
| geo-shape-classify | geometry | 5 / 1999 | 6 / ≥2000 | 8 / 1776 | đạt |
| geo-shape-count | geometry | 2 / 195 | 2 / 393 | 2 / 543 | đạt |
| geo-solid-identify | geometry | 5 / 1367 | 5 / ≥2000 | 3 / 1999 | đạt |
| geo-solid-parts | geometry | 3 / 27 (miễn) | 3 / 1110 | 3 / 207 | miễn bậc 1 |
| meas-ruler-read | measurement | **1 / 29** | 2 / 309 | 2 / 801 | nợ — M4 |
| meas-mm-convert | measurement | 2 / 60 | **1 / 1198** | **1 / 1022** | nợ — chưa có phase |
| meas-gram | measurement | 6 / 180 | 8 / 1011 | 8 / 77 | đạt |
| meas-ml | measurement | 6 / 34 (miễn) | 8 / 51 (miễn) | 8 / 128 | miễn bậc 1, 2 |
| meas-temperature | measurement | 2 / 35 (miễn) | 3 / 1498 | 2 / 164 | miễn bậc 1 |
| meas-perimeter-polygon | measurement | **1 / 1871** | **1 / 1879** | **1 / 1956** | nợ — M3 |
| meas-perimeter-rect | measurement | **1 / 188** | 2 / 215 | 2 / 215 | nợ — M3 |
| meas-perimeter-square | measurement | 1 / 19 (miễn) | 1 / 19 (miễn) | 1 / 19 (miễn) | miễn bậc 1, 2, 3 |
| meas-area-count | measurement | 3 / 1990 | 5 / 1999 | 5 / ≥2000 | đạt |
| meas-area-rect | measurement | 1 / 36  | 1 / 36  | 1 / 117  | chờ (chuyển từ danh sách miễn sau review) |
| meas-area-square | measurement | 3 / 27 (miễn) | 3 / 27 (miễn) | 3 / 23 (miễn) | miễn bậc 1, 2, 3 |
| meas-wp-fence | measurement | **1 / 170** | **1 / 485** | **1 / 170** | nợ — M3 |
| unknown-add-sub-wp | unknown | 2 / 1984 | 4 / 1999 | **1 / 1999** | nợ — chưa có phase |
| unknown-mul-div-wp | unknown | 4 / 1896 | 4 / 1982 | **1 / 1990** | nợ — chưa có phase |
| geo-midpoint-length | geometry | 1 / 66 (miễn) | 1 / 36 (miễn) | 1 / 9 (miễn) | miễn bậc 1, 2, 3 |
| wp-times-then-sub | word-problem | 4 / 1776 | 4 / 1856 | 4 / 1822 | đạt |
| wp-divide-then-sub | word-problem | 4 / 1422 | 4 / 1804 | 4 / 1854 | đạt |
| meas-gram-calc | measurement | 6 / 663 | 9 / 825 | 10 / 1029 | đạt |
| meas-ml-calc | measurement | 6 / 66 | 9 / 340 | 9 / 344 | đạt |
| meas-temperature-compare | measurement | **1 / 1871** | **1 / 1998** | **1 / 1995** | nợ — M3 |
| meas-area-equal | measurement | **1 / ≥2000** | **1 / ≥2000** | **1 / ≥2000** | nợ — M3 |
| num-read-write-1000 | number | 2 / 1089 | 2 / 342 | 2 / 446 | đạt |
| num-place-value-1000 | number | 2 / 1363 | 2 / 616 | 3 / 849 | đạt |
| num-neighbors-1000 | number | 1 / 591  | 1 / 27  | 1 / 1171  | chờ (chuyển từ danh sách miễn sau review) |
| num-compare-1000 | number | **1 / 1999** | **1 / 1974** | **1 / 1775** | nợ — M6 |
| num-order-1000 | number | 4 / ≥2000 | 2 / 862 | 4 / 1610 | đạt |
| num-sequence-1000 | number | **1 / 807** | **1 / 794** | **1 / 1222** | nợ — M6 |
| num-read-write-10000 | number | 4 / 1935 | 8 / 1406 | 8 / 1348 | đạt |
| num-place-value-10000 | number | 2 / 1907 | 3 / 1844 | 4 / 1828 | đạt |
| num-compare-10000 | number | **1 / ≥2000** | 2 / 1989 | 2 / 1990 | nợ — M6 |
| num-order-10000 | number | 4 / ≥2000 | 2 / ≥2000 | 4 / 1582 | đạt |
| num-read-write-100000 | number | 4 / 1987 | 8 / 1635 | 8 / 1589 | đạt |
| num-expand-100000 | number | **1 / 1973** | **1 / 1617** | 2 / 1952 | nợ — M6 |
| num-compare-100000 | number | **1 / ≥2000** | **1 / ≥2000** | 2 / 1998 | nợ — M6 |
| num-order-100000 | number | 4 / ≥2000 | 2 / ≥2000 | **1 / 1875** | nợ — chưa có phase |
| round-tens | number | 2 / 1120 | 2 / 1165 | 2 / 1146 | đạt |
| round-hundreds | number | 2 / 1119 | 2 / 1189 | 2 / 1174 | đạt |
| round-thousands | number | 2 / 1873 | 2 / 1880 | 2 / 1802 | đạt |
| round-ten-thousands | number | 2 / 1983 | 2 / 1985 | 2 / 1891 | đạt |
| round-which-place | number | **1 / 1046** | **1 / 1898** | **1 / 1991** | nợ — M6 |
| roman-to-number | number | 1 / 10 (miễn) | 1 / 10 (miễn) | 1 / 20 (miễn) | miễn bậc 1, 2, 3 |
| number-to-roman | number | 1 / 10 (miễn) | 1 / 10 (miễn) | 1 / 20 (miễn) | miễn bậc 1, 2, 3 |
| roman-sequence | number | 2 / 64 | 2 / 64 | 2 / 128 | đạt |
| add-sub-mental-round | arithmetic | **1 / 90** | 2 / 1693 | 2 / 1878 | nợ — M7 |
| add-sub-1000 | arithmetic | 2 / 1977 | 2 / 1989 | 2 / 1942 | đạt |
| add-sub-1000-wp | arithmetic | 7 / ≥2000 | 9 / ≥2000 | 11 / ≥2000 | đạt |
| add-sub-1000-chain | arithmetic | **1 / ≥2000** | **1 / ≥2000** | **1 / ≥2000** | nợ — M7 |
| add-4digit | arithmetic | 3 / 1705 | 13 / 1993 | 21 / 1997 | đạt |
| sub-4digit | arithmetic | 3 / 1693 | 13 / 1988 | 21 / 1997 | đạt |
| add-sub-10000-wp | arithmetic | 9 / ≥2000 | 12 / ≥2000 | 12 / ≥2000 | đạt |
| add-5digit | arithmetic | 3 / 1730 | 13 / 1991 | 28 / 1993 | đạt |
| sub-5digit | arithmetic | 3 / 1700 | 13 / 1989 | 28 / 1991 | đạt |
| add-sub-100000-wp | arithmetic | 9 / ≥2000 | 12 / 1985 | 12 / ≥2000 | đạt |
| add-sub-find-error | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-missing-digit | arithmetic | **1 / 1992** | **1 / ≥2000** | **1 / ≥2000** | nợ — M7 |
| mul-2d-1d | arithmetic | 3 / 120 | 3 / 108 | 3 / 66 | đạt |
| mul-tens-mental | arithmetic | 3 / 30 (miễn) | 3 / 42 (miễn) | 2 / 764 | miễn bậc 1, 2 |
| mul-2d-1d-wp | arithmetic | **1 / 1872** | **1 / 1845** | **1 / 1719** | nợ — M2 |
| div-2d-1d | arithmetic | 3 / 111 | 3 / 162 | 3 / 93 | đạt |
| div-2d-1d-remainder | arithmetic | **1 / 92** | **1 / 256** | **1 / 139** | nợ — M8 |
| div-tens-mental | arithmetic | 3 / 42 (miễn) | 3 / 42 (miễn) | 2 / 772 | miễn bậc 1, 2 |
| div-2d-1d-wp | arithmetic | **1 / 1949** | **1 / 1982** | **1 / 1982** | nợ — M2 |
| mul-3d-1d | arithmetic | **1 / 178** | 2 / 1001 | 2 / 1083 | nợ — M8 |
| mul-hundreds-mental | arithmetic | 3 / 27 (miễn) | 3 / 42 (miễn) | 2 / 769 | miễn bậc 1, 2 |
| mul-3d-1d-wp | arithmetic | 3 / 511 | 6 / 1669 | 6 / 1896 | đạt |
| div-3d-1d | arithmetic | **1 / 423** | 2 / 1144 | 2 / 749 | nợ — M8 |
| div-3d-1d-remainder | arithmetic | **1 / 895** | **1 / 1459** | **1 / 844** | nợ — M8 |
| div-hundreds-mental | arithmetic | 3 / 42 (miễn) | 3 / 42 (miễn) | 2 / 772 | miễn bậc 1, 2 |
| div-reduce-times | arithmetic | 1 / 48  | 1 / 1336  | 1 / 801  | chờ (chuyển từ danh sách miễn sau review) |
| mul-div-find-error | arithmetic | 2 / 1661 | 2 / 1959 | 2 / 1929 | đạt |
| mul-4d-1d | arithmetic | **1 / 725** | 2 / 1705 | 2 / 1878 | nợ — M8 |
| mul-thousands-mental | arithmetic | 1 / 5 (miễn) | 1 / 11 (miễn) | 1 / 158 (miễn) | miễn bậc 1, 2, 3 |
| div-4d-1d | arithmetic | **1 / 1582** | 2 / 1843 | 2 / 1757 | nợ — M8 |
| div-4d-1d-remainder | arithmetic | **1 / 1821** | **1 / 1931** | **1 / 1866** | nợ — M8 |
| div-thousands-mental | arithmetic | 1 / 8 (miễn) | 1 / 6 (miễn) | 1 / 140 (miễn) | miễn bậc 1, 2, 3 |
| mul-5d-1d | arithmetic | **1 / 1418** | 2 / 1938 | 2 / 1983 | nợ — M8 |
| div-5d-1d | arithmetic | **1 / 1945** | 2 / 1989 | 2 / 1978 | nợ — M8 |
| div-5d-1d-remainder | arithmetic | **1 / 1984** | **1 / 1995** | **1 / 1987** | nợ — M8 |
| mul-div-large-wp | arithmetic | 3 / 1326 | 6 / 1309 | 6 / 1978 | đạt |
| mul-chain-operators | arithmetic | **1 / 1725** | **1 / 1981** | **1 / 1980** | nợ — M7 |
| add-sub-bug-choice | arithmetic | 2 / 1980 | 2 / 1993 | 2 / 1964 | đạt |
| add-sub-true-false | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-sub-compare-estimate | arithmetic | 2 / 1961 | 2 / 1998 | 2 / 1981 | đạt |
| add-sub-number-line | arithmetic | **1 / 1980** | **1 / 1993** | **1 / 1964** | nợ — M7 |
| add-sub-bar-model-wp | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-sub-column | arithmetic | 3 / 1977 | 3 / 1994 | 2 / 1977 | đạt |
| add-sub-match | arithmetic | **1 / ≥2000** | **1 / ≥2000** | **1 / ≥2000** | nợ — M7 |
| add-sub-10000-bug-choice | arithmetic | 2 / 1999 | 2 / 1999 | 2 / 1999 | đạt |
| add-sub-100000-bug-choice | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| mul-div-zero-one | arithmetic | **1 / 54** | 3 / 918 | 4 / 732 | nợ — M7 |
| table-facts-compare | arithmetic | **1 / 305** | 4 / 1206 | 5 / 1086 | nợ — M7 |
| fraction-read | fraction | 3 / 3 (miễn) | 1 / 8 (miễn) | 8 / 56 (miễn) | miễn bậc 1, 2, 3 |
| fraction-shaded | fraction | 1 / 6 (miễn) | 1 / 13 (miễn) | 1 / 30 (miễn) | miễn bậc 1, 2, 3 |
| fraction-pick-picture | fraction | 3 / 1056 | 8 / 1959 | 8 / 1959 | đạt |
| fraction-of-set-circle | fraction | 1 / 27 (miễn) | 1 / 180 (miễn) | 1 / 579 (miễn) | miễn bậc 1, 2, 3 |
| fraction-of-set-number | fraction | **1 / 72** | **1 / 336** | **1 / 1145** | nợ — M5 |
| fraction-wp | fraction | 6 / 663 | 6 / 981 | 4 / 1271 | đạt |
| clock-read-hour-half | time | 1 / 24 (miễn) | 1 / 24 (miễn) | 1 / 24 (miễn) | miễn bậc 1, 2, 3 |
| clock-read-5min | time | 1 / 48 (miễn) | 2 / 204 | 2 / 204 | miễn bậc 1 |
| clock-read-minute | time | **1 / 144** | 2 / 800 | 2 / 800 | nợ — M5 |
| clock-sang-chieu-24h | time | 3 / 33 (miễn) | 3 / 392 | 3 / 1267 | miễn bậc 1 |
| clock-elapsed-minutes | time | 15 / 719 | 17 / 1135 | 17 / 1299 | đạt |
| times-order-digital | time | **1 / 1555** | **1 / ≥2000** | **1 / 1946** | nợ — M5 |
| roman-clock-hour | time | 1 / 14 (miễn) | 1 / 14 (miễn) | 1 / 11 (miễn) | miễn bậc 1, 2, 3 |
| months-days-count | time | 1 / 44 (miễn) | 1 / 47 (miễn) | 1 / 45 (miễn) | miễn bậc 1, 2, 3 |
| calendar-weekday | time | **1 / 336** | **1 / 1081** | **1 / 484** | nợ — M5 |
| calendar-days-between | time | **1 / 1765** | **1 / 1846** | **1 / 1846** | nợ — M5 |
| time-set-clock | time | 2 / 48 (miễn) | 3 / 204 | 3 / 817 | miễn bậc 1 |
| time-unit-convert | time | 4 / 14 (miễn) | 12 / 123 | 12 / 177 | miễn bậc 1 |
| money-recognize | money | 1 / 4 (miễn) | 1 / 3 (miễn) | 1 / 3 (miễn) | miễn bậc 1, 2, 3 |
| money-total-notes | money | 1 / 9 (miễn) | 1 / 125 (miễn) | 1 / 238 (miễn) | miễn bậc 1, 2, 3 |
| money-exchange | money | 1 / 4 (miễn) | 1 / 4 (miễn) | 1 / 7 (miễn) | miễn bậc 1, 2, 3 |
| money-change-back | money | **1 / 1009** | **1 / 1248** | **1 / 1563** | nợ — M2 |
| money-pick-notes | money | **1 / 359** | **1 / 1520** | **1 / 1886** | nợ — M2 |
| money-wp | money | **1 / 669** | **1 / 1772** | **1 / 687** | nợ — M2 |
| tally-count | data | **1 / 889** | **1 / 1828** | **1 / 1983** | nợ — M2 |
| table-read | data | 5 / ≥2000 | 2 / ≥2000 | 5 / ≥2000 | đạt |
| table-max-min | data | 10 / ≥2000 | 4 / ≥2000 | **1 / ≥2000** | nợ — chưa có phase |
| table-sums | data | 5 / ≥2000 | 5 / ≥2000 | 5 / ≥2000 | đạt |
| table-fill-missing | data | **1 / ≥2000** | **1 / ≥2000** | **1 / ≥2000** | nợ — M2 |
| chance-bag | data | **1 / 755** | **1 / 604** | **1 / 1379** | nợ — M2 |
| chance-dice | data | 1 / 48 (miễn) | 2 / 266 | 2 / 1171 | miễn bậc 1 |
| meas-len-ladder | measurement | **1 / 610** | **1 / 114** | **1 / 114** | nợ — M4 |
| meas-len-convert | measurement | **1 / 575** | **1 / 577** | **1 / 577** | nợ — M4 |
| meas-len-convert-far | measurement | **1 / 160** | **1 / 168** | **1 / 168** | nợ — M4 |
| meas-len-compare | measurement | **1 / 541** | **1 / 927** | **1 / 927** | nợ — M4 |
| meas-len-order | measurement | **1 / 1998** | **1 / 1998** | **1 / 1998** | nợ — M4 |
| meas-len-choose-unit | measurement | **1 / 230** | **1 / 245** | **1 / 245** | nợ — M4 |
| meas-len-mixed | measurement | **1 / 162** | 2 / 344 | 2 / 344 | nợ — M4 |
| meas-len-add-sub | measurement | 2 / 270 | 4 / 1453 | 4 / 1519 | đạt |
| geo-polyline-length | geometry | 3 / 1908 | 5 / 1811 | 7 / 1935 | đạt |
| geo-collinear | geometry | **1 / ≥2000** | 2 / ≥2000 | 3 / ≥2000 | nợ — M3 |
| times-more-vs-times | word-problem | 4 / 926 | 8 / 842 | 12 / 1104 | đạt |
| expr-choose-sign | expression | **1 / 166** | **1 / 1031** | **1 / 1756** | nợ — M1 |
