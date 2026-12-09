# Toán: số tình huống và số câu khác nhau sau M1–M8 (đo lại ở M9)

Đo ngày 2026-12-09 trên `main` `a7d0cad9` (đã có M6 #207, M7 #205, M8 #204), nhánh
`reviewer/remeasure-no-repeat-and-variety`. Lần đo M9 trước (2026-12-07, `ab0e1858`) chỉ phủ M1–M5.

Cách đo giống hệt `math-variety-before.md` (M0): tình huống = `countShapes(id, bậc)`, 1 000 lần rút; câu khác nhau =
`countSkill(id, bậc).distinct`, 2 000 lần rút; hạt giống `REPEAT_SEED` (20261113). Bảng sinh bằng một tệp test tạm,
đã xoá trước khi commit. Mọi dạng ngoài 27 dạng M6–M8 giữ nguyên từng con số so với lần đo M9 trước — bằng chứng
hai lần đo cùng một thước.

Ô đổi ghi "trước (M0) → sau". Ô **đậm** là chưa đạt luật (≥ 2 tình huống và ≥ 60 câu) và không được miễn — giờ
không còn ô nào. "(miễn)" là ô trong `VARIETY_ALLOW`.

Tổng: 161 dạng. Đạt cả 3 bậc, không cần miễn: 61 → 104 (M1–M5) → **131**. Dạng có miễn ít nhất một bậc: 30
(70 ô bậc, không đổi). Còn nợ (`VARIETY_TODO`): 70 → 27 → **0**.

| dạng | nhóm | bậc 1 (tình huống / câu) | bậc 2 | bậc 3 | trạng thái |
|---|---|---|---|---|---|
| wp-times-then-add | word-problem | 4 / 1751 | 4 / 1840 | 4 / 1799 | đạt |
| wp-divide-then-add | word-problem | 4 / 1422 | 4 / 1804 | 4 / 1854 | đạt |
| wp-more-less-then-total | word-problem | 6 / 1952 | 6 / 1983 | 6 / 1984 | đạt |
| wp-unit-then-times | word-problem | 4 / 1904 | 4 / 1963 | 4 / 1965 | đạt |
| wp-times-compare | word-problem | 9 / 649 | 9 / 1270 | 9 / 1549 | đạt |
| div-rem-floor | remainder | 1 / 930 → 3 / 1026 | 1 / 1782 → 3 / 1611 | 1 / 1725 → 3 / 1582 | đạt (M1–M5) |
| div-rem-ceil | remainder | 3 / 215 | 3 / 1140 | 3 / 964 | đạt |
| unknown-add-sub | unknown | 2 / 1377 | 2 / 1871 | 2 / 1780 | đạt |
| unknown-mul-div | unknown | 2 / 128 | 2 / 552 | 2 / 1480 | đạt |
| pattern-add | pattern | 1 / 331 → 2 / 366 | 1 / 404 → 2 / 429 | 1 / 506 → 2 / 468 | đạt (M1–M5) |
| pattern-sub | pattern | 1 / 331 → 2 / 369 | 1 / 404 → 2 / 433 | 1 / 506 → 2 / 470 | đạt (M1–M5) |
| pattern-skip-count | pattern | 1 / 222 → 3 / 433 | 1 / 289 → 3 / 524 | 1 / 148 → 3 / 409 | đạt (M1–M5) |
| expr-order | expression | 1 / 1740 → 2 / 1912 | 2 / 1906 → 3 / 1962 | 2 / 1972 → 3 / 1984 | đạt (M1–M5) |
| expr-brackets | expression | 1 / 1720 → 4 / 1911 | 2 / 1646 → 5 / 1742 | 2 / 1683 → 3 / 1763 | đạt (M1–M5) |
| expr-from-story | expression | 2 / 1939 → 2 / 1935 | 2 / 1941 → 2 / 1928 | 2 / 1988 | đạt |
| choose-all-correct | logic | 1 / 1695 → 2 / 1881 | 1 / 1838 → 2 / 1924 | 1 / 1826 → 2 / 1924 | đạt (M1–M5) |
| tf-explain | logic | 3 / 673 | 4 / 1211 | 4 / 1239 | đạt |
| wp-difference-compare | word-problem | 9 / 649 | 9 / 1270 | 9 / 1549 | đạt |
| geo-midpoint | geometry | 1 / 12 (miễn) | 1 / 12 (miễn) | 1 / 57 (miễn) | miễn bậc 1, 2, 3 |
| geo-circle-parts | geometry | 1 / 1772 → 3 / 1922 | 1 / 1772 → 3 / 1922 | 1 / 1797 → 3 / 1933 | đạt (M1–M5) |
| geo-radius-diameter | geometry | 1 / 12 (miễn) | 3 / 62 | 2 / 50 (miễn) | miễn bậc 1, 3 |
| geo-right-angle | geometry | 1 / 96 → 2 / 192 | 1 / ≥2000 → 2 / ≥2000 | 1 / 1998 → 2 / ≥2000 | đạt (M1–M5) |
| geo-count-right-angles | geometry | 1 / 278 → 2 / 1229 | 1 / 1841 → 2 / 1945 | 1 / ≥2000 → 2 / 1990 | đạt (M1–M5) |
| geo-shape-classify | geometry | 5 / 1999 | 6 / ≥2000 | 8 / 1776 | đạt |
| geo-shape-count | geometry | 2 / 195 → 4 / 1142 | 2 / 393 → 4 / 1232 | 2 / 543 → 4 / 1231 | đạt |
| geo-solid-identify | geometry | 5 / 1367 | 5 / ≥2000 | 3 / 1999 | đạt |
| geo-solid-parts | geometry | 3 / 27 (miễn) | 3 / 1110 | 3 / 207 | miễn bậc 1 |
| meas-ruler-read | measurement | 1 / 29 → 2 / 486 | 2 / 309 → 4 / 1220 | 2 / 801 → 4 / 1533 | đạt (M1–M5) |
| meas-mm-convert | measurement | 2 / 60 | 1 / 1198 → 2 / 1626 | 1 / 1022 → 2 / 1570 | đạt (M1–M5) |
| meas-gram | measurement | 6 / 180 | 8 / 1011 | 8 / 77 | đạt |
| meas-ml | measurement | 6 / 34 (miễn) | 8 / 51 (miễn) | 8 / 128 | miễn bậc 1, 2 |
| meas-temperature | measurement | 2 / 35 (miễn) | 3 / 1498 | 2 / 164 | miễn bậc 1 |
| meas-perimeter-polygon | measurement | 1 / 1871 → 2 / 1227 | 1 / 1879 → 2 / 1184 | 1 / 1956 → 2 / 1216 | đạt (M1–M5) |
| meas-perimeter-rect | measurement | 1 / 188 → 2 / 297 | 2 / 215 → 4 / 322 | 2 / 215 → 4 / 322 | đạt (M1–M5) |
| meas-perimeter-square | measurement | 1 / 19 (miễn) | 1 / 19 (miễn) | 1 / 19 (miễn) | miễn bậc 1, 2, 3 |
| meas-area-count | measurement | 3 / 1990 | 5 / 1999 | 5 / ≥2000 | đạt |
| meas-area-rect | measurement | 1 / 36 → 2 / 72 | 1 / 36 → 2 / 72 | 1 / 117 → 2 / 784 | đạt (M1–M5) |
| meas-area-square | measurement | 3 / 27 (miễn) | 3 / 27 (miễn) | 3 / 23 (miễn) | miễn bậc 1, 2, 3 |
| meas-wp-fence | measurement | 1 / 170 → 2 / 176 | 1 / 485 → 2 / 424 | 1 / 170 → 2 / 180 | đạt (M1–M5) |
| unknown-add-sub-wp | unknown | 2 / 1984 | 4 / 1999 → 4 / 1998 | 1 / 1999 → 2 / 1981 | đạt (M1–M5) |
| unknown-mul-div-wp | unknown | 4 / 1896 → 4 / 1889 | 4 / 1982 → 4 / 1958 | 1 / 1990 → 2 / 1987 | đạt (M1–M5) |
| geo-midpoint-length | geometry | 1 / 66 (miễn) | 1 / 36 (miễn) | 1 / 9 (miễn) | miễn bậc 1, 2, 3 |
| wp-times-then-sub | word-problem | 4 / 1776 | 4 / 1856 | 4 / 1822 | đạt |
| wp-divide-then-sub | word-problem | 4 / 1422 | 4 / 1804 | 4 / 1854 | đạt |
| meas-gram-calc | measurement | 6 / 663 | 9 / 825 | 10 / 1029 | đạt |
| meas-ml-calc | measurement | 6 / 66 | 9 / 340 | 9 / 344 | đạt |
| meas-temperature-compare | measurement | 1 / 1871 → 2 / 1367 | 1 / 1998 → 2 / 1959 | 1 / 1995 → 2 / 1997 | đạt (M1–M5) |
| meas-area-equal | measurement | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | đạt (M1–M5) |
| num-read-write-1000 | number | 2 / 1089 | 2 / 342 | 2 / 446 | đạt |
| num-place-value-1000 | number | 2 / 1363 | 2 / 616 | 3 / 849 | đạt |
| num-neighbors-1000 | number | 1 / 591 → 2 / 924 | 1 / 27 → 2 / 635 | 1 / 1171 → 2 / 1428 | đạt (M6) |
| num-compare-1000 | number | 1 / 1999 → 2 / ≥2000 | 1 / 1974 → 2 / 1991 | 1 / 1775 → 2 / 1857 | đạt (M6) |
| num-order-1000 | number | 4 / ≥2000 | 2 / 862 | 4 / 1610 | đạt |
| num-sequence-1000 | number | 1 / 807 → 2 / 1185 | 1 / 794 → 2 / 1194 | 1 / 1222 → 2 / 1542 | đạt (M6) |
| num-read-write-10000 | number | 4 / 1935 | 8 / 1406 | 8 / 1348 | đạt |
| num-place-value-10000 | number | 2 / 1907 | 3 / 1844 | 4 / 1828 | đạt |
| num-compare-10000 | number | 1 / ≥2000 → 2 / ≥2000 | 2 / 1989 → 3 / 1992 | 2 / 1990 → 3 / 1993 | đạt (M6) |
| num-order-10000 | number | 4 / ≥2000 | 2 / ≥2000 | 4 / 1582 | đạt |
| num-read-write-100000 | number | 4 / 1987 | 8 / 1635 | 8 / 1589 | đạt |
| num-expand-100000 | number | 1 / 1973 → 2 / 1983 | 1 / 1617 → 2 / 1747 | 2 / 1952 → 3 / 1951 | đạt (M6) |
| num-compare-100000 | number | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | 2 / 1998 → 3 / 1998 | đạt (M6) |
| num-order-100000 | number | 4 / ≥2000 → 8 / ≥2000 | 2 / ≥2000 → 4 / ≥2000 | 1 / 1875 → 2 / 1942 | đạt (M6) |
| round-tens | number | 2 / 1120 | 2 / 1165 | 2 / 1146 | đạt |
| round-hundreds | number | 2 / 1119 | 2 / 1189 | 2 / 1174 | đạt |
| round-thousands | number | 2 / 1873 | 2 / 1880 | 2 / 1802 | đạt |
| round-ten-thousands | number | 2 / 1983 | 2 / 1985 | 2 / 1891 | đạt |
| round-which-place | number | 1 / 1046 → 2 / 1660 | 1 / 1898 → 2 / 1978 | 1 / 1991 → 2 / 1997 | đạt (M6) |
| roman-to-number | number | 1 / 10 (miễn) | 1 / 10 (miễn) | 1 / 20 (miễn) | miễn bậc 1, 2, 3 |
| number-to-roman | number | 1 / 10 (miễn) | 1 / 10 (miễn) | 1 / 20 (miễn) | miễn bậc 1, 2, 3 |
| roman-sequence | number | 2 / 64 | 2 / 64 | 2 / 128 | đạt |
| add-sub-mental-round | arithmetic | 1 / 90 → 2 / 958 | 2 / 1693 → 3 / 1919 | 2 / 1878 → 3 / 1965 | đạt (M7) |
| add-sub-1000 | arithmetic | 2 / 1977 | 2 / 1989 | 2 / 1942 | đạt |
| add-sub-1000-wp | arithmetic | 7 / ≥2000 | 9 / ≥2000 | 11 / ≥2000 | đạt |
| add-sub-1000-chain | arithmetic | 1 / ≥2000 → 5 / ≥2000 | 1 / ≥2000 → 5 / ≥2000 | 1 / ≥2000 → 5 / ≥2000 | đạt (M7) |
| add-4digit | arithmetic | 3 / 1705 | 13 / 1993 | 21 / 1997 | đạt |
| sub-4digit | arithmetic | 3 / 1693 | 13 / 1988 | 21 / 1997 | đạt |
| add-sub-10000-wp | arithmetic | 9 / ≥2000 | 12 / ≥2000 | 12 / ≥2000 | đạt |
| add-5digit | arithmetic | 3 / 1730 | 13 / 1991 | 28 / 1993 | đạt |
| sub-5digit | arithmetic | 3 / 1700 | 13 / 1989 | 28 / 1991 | đạt |
| add-sub-100000-wp | arithmetic | 9 / ≥2000 | 12 / 1985 | 12 / ≥2000 | đạt |
| add-sub-find-error | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-missing-digit | arithmetic | 1 / 1992 → 2 / 1996 | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | đạt (M7) |
| mul-2d-1d | arithmetic | 3 / 120 | 3 / 108 | 3 / 66 | đạt |
| mul-tens-mental | arithmetic | 3 / 30 (miễn) | 3 / 42 (miễn) | 2 / 764 | miễn bậc 1, 2 |
| mul-2d-1d-wp | arithmetic | 1 / 1872 → 2 / 1369 | 1 / 1845 → 2 / 1328 | 1 / 1719 → 2 / 938 | đạt (M1–M5) |
| div-2d-1d | arithmetic | 3 / 111 | 3 / 162 | 3 / 93 | đạt |
| div-2d-1d-remainder | arithmetic | 1 / 92 → 2 / 184 | 1 / 256 → 2 / 493 | 1 / 139 → 2 / 276 | đạt (M8) |
| div-tens-mental | arithmetic | 3 / 42 (miễn) | 3 / 42 (miễn) | 2 / 772 | miễn bậc 1, 2 |
| div-2d-1d-wp | arithmetic | 1 / 1949 → 2 / 1797 | 1 / 1982 → 2 / 1981 | 1 / 1982 → 2 / 1981 | đạt (M1–M5) |
| mul-3d-1d | arithmetic | 1 / 178 → 2 / 350 | 2 / 1001 → 3 / 1152 | 2 / 1083 → 3 / 1245 | đạt (M8) |
| mul-hundreds-mental | arithmetic | 3 / 27 (miễn) | 3 / 42 (miễn) | 2 / 769 | miễn bậc 1, 2 |
| mul-3d-1d-wp | arithmetic | 3 / 511 | 6 / 1669 | 6 / 1896 | đạt |
| div-3d-1d | arithmetic | 1 / 423 → 2 / 761 | 2 / 1144 → 3 / 1305 | 2 / 749 → 3 / 788 | đạt (M8) |
| div-3d-1d-remainder | arithmetic | 1 / 895 → 2 / 1205 | 1 / 1459 → 2 / 1655 | 1 / 844 → 2 / 1174 | đạt (M8) |
| div-hundreds-mental | arithmetic | 3 / 42 (miễn) | 3 / 42 (miễn) | 2 / 772 | miễn bậc 1, 2 |
| div-reduce-times | arithmetic | 1 / 48 → 2 / 96 | 1 / 1336 → 2 / 1562 | 1 / 801 → 2 / 1173 | đạt (M8) |
| mul-div-find-error | arithmetic | 2 / 1661 | 2 / 1959 | 2 / 1929 | đạt |
| mul-4d-1d | arithmetic | 1 / 725 → 2 / 1098 | 2 / 1705 → 3 / 1763 | 2 / 1878 → 3 / 1927 | đạt (M8) |
| mul-thousands-mental | arithmetic | 1 / 5 (miễn) | 1 / 11 (miễn) | 1 / 158 (miễn) | miễn bậc 1, 2, 3 |
| div-4d-1d | arithmetic | 1 / 1582 → 2 / 1773 | 2 / 1843 → 3 / 1897 | 2 / 1757 → 3 / 1818 | đạt (M8) |
| div-4d-1d-remainder | arithmetic | 1 / 1821 → 2 / 1881 | 1 / 1931 → 2 / 1957 | 1 / 1866 → 2 / 1926 | đạt (M8) |
| div-thousands-mental | arithmetic | 1 / 8 (miễn) | 1 / 6 (miễn) | 1 / 140 (miễn) | miễn bậc 1, 2, 3 |
| mul-5d-1d | arithmetic | 1 / 1418 → 2 / 1577 | 2 / 1938 → 3 / 1960 | 2 / 1983 → 3 / 1990 | đạt (M8) |
| div-5d-1d | arithmetic | 1 / 1945 → 2 / 1974 | 2 / 1989 → 3 / 1992 | 2 / 1978 → 3 / 1990 | đạt (M8) |
| div-5d-1d-remainder | arithmetic | 1 / 1984 → 2 / 1989 | 1 / 1995 → 2 / 1998 | 1 / 1987 → 2 / 1995 | đạt (M8) |
| mul-div-large-wp | arithmetic | 3 / 1326 | 6 / 1309 | 6 / 1978 | đạt |
| mul-chain-operators | arithmetic | 1 / 1725 → 2 / 1925 | 1 / 1981 → 2 / 1994 | 1 / 1980 → 2 / 1993 | đạt (M7) |
| add-sub-bug-choice | arithmetic | 2 / 1980 | 2 / 1993 | 2 / 1964 | đạt |
| add-sub-true-false | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-sub-compare-estimate | arithmetic | 2 / 1961 | 2 / 1998 | 2 / 1981 | đạt |
| add-sub-number-line | arithmetic | 1 / 1980 → 7 / 1991 | 1 / 1993 → 7 / 1998 | 1 / 1964 → 6 / 1984 | đạt (M7) |
| add-sub-bar-model-wp | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| add-sub-column | arithmetic | 3 / 1977 | 3 / 1994 | 2 / 1977 | đạt |
| add-sub-match | arithmetic | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | đạt (M7) |
| add-sub-10000-bug-choice | arithmetic | 2 / 1999 | 2 / 1999 | 2 / 1999 | đạt |
| add-sub-100000-bug-choice | arithmetic | 2 / ≥2000 | 2 / ≥2000 | 2 / ≥2000 | đạt |
| mul-div-zero-one | arithmetic | 1 / 54 → 4 / 501 | 3 / 918 → 6 / 1052 | 4 / 732 → 7 / 902 | đạt (M7) |
| table-facts-compare | arithmetic | 1 / 305 → 4 / 801 | 4 / 1206 → 7 / 1342 | 5 / 1086 → 8 / 1281 | đạt (M7) |
| fraction-read | fraction | 3 / 3 (miễn) | 1 / 8 (miễn) | 8 / 56 (miễn) | miễn bậc 1, 2, 3 |
| fraction-shaded | fraction | 1 / 6 (miễn) | 1 / 13 (miễn) | 1 / 30 (miễn) | miễn bậc 1, 2, 3 |
| fraction-pick-picture | fraction | 3 / 1056 | 8 / 1959 | 8 / 1959 | đạt |
| fraction-of-set-circle | fraction | 1 / 27 (miễn) | 1 / 180 (miễn) | 1 / 579 (miễn) | miễn bậc 1, 2, 3 |
| fraction-of-set-number | fraction | 1 / 72 → 2 / 111 | 1 / 336 → 2 / 467 | 1 / 1145 → 2 / 1282 | đạt (M1–M5) |
| fraction-wp | fraction | 6 / 663 | 6 / 981 | 4 / 1271 | đạt |
| clock-read-hour-half | time | 1 / 24 (miễn) | 1 / 24 (miễn) | 1 / 24 (miễn) | miễn bậc 1, 2, 3 |
| clock-read-5min | time | 1 / 48 (miễn) | 2 / 204 | 2 / 204 | miễn bậc 1 |
| clock-read-minute | time | 1 / 144 → 10 / 255 | 2 / 800 → 11 / 1058 | 2 / 800 → 11 / 1058 | đạt (M1–M5) |
| clock-sang-chieu-24h | time | 3 / 33 (miễn) | 3 / 392 | 3 / 1267 | miễn bậc 1 |
| clock-elapsed-minutes | time | 15 / 719 | 17 / 1135 | 17 / 1299 | đạt |
| times-order-digital | time | 1 / 1555 → 2 / 1573 | 1 / ≥2000 → 2 / 1999 | 1 / 1946 → 2 / 1968 | đạt (M1–M5) |
| roman-clock-hour | time | 1 / 14 (miễn) | 1 / 14 (miễn) | 1 / 11 (miễn) | miễn bậc 1, 2, 3 |
| months-days-count | time | 1 / 44 (miễn) | 1 / 47 (miễn) | 1 / 45 (miễn) | miễn bậc 1, 2, 3 |
| calendar-weekday | time | 1 / 336 → 3 / 700 | 1 / 1081 → 3 / 1424 | 1 / 484 → 3 / 910 | đạt (M1–M5) |
| calendar-days-between | time | 1 / 1765 → 3 / 1848 | 1 / 1846 → 3 / 1885 | 1 / 1846 → 3 / 1885 | đạt (M1–M5) |
| time-set-clock | time | 2 / 48 (miễn) | 3 / 204 | 3 / 817 | miễn bậc 1 |
| time-unit-convert | time | 4 / 14 (miễn) | 12 / 123 | 12 / 177 | miễn bậc 1 |
| money-recognize | money | 1 / 4 (miễn) | 1 / 3 (miễn) | 1 / 3 (miễn) | miễn bậc 1, 2, 3 |
| money-total-notes | money | 1 / 9 (miễn) | 1 / 125 (miễn) | 1 / 238 (miễn) | miễn bậc 1, 2, 3 |
| money-exchange | money | 1 / 4 (miễn) | 1 / 4 (miễn) | 1 / 7 (miễn) | miễn bậc 1, 2, 3 |
| money-change-back | money | 1 / 1009 → 2 / 652 | 1 / 1248 → 2 / 1030 | 1 / 1563 → 2 / 1406 | đạt (M1–M5) |
| money-pick-notes | money | 1 / 359 → 2 / 1273 | 1 / 1520 → 2 / 1871 | 1 / 1886 → 2 / 1972 | đạt (M1–M5) |
| money-wp | money | 1 / 669 → 2 / 755 | 1 / 1772 → 2 / 1665 | 1 / 687 → 2 / 742 | đạt (M1–M5) |
| tally-count | data | 1 / 889 → 2 / 1175 | 1 / 1828 → 2 / 1913 | 1 / 1983 → 2 / 1989 | đạt (M1–M5) |
| table-read | data | 5 / ≥2000 | 2 / ≥2000 | 5 / ≥2000 | đạt |
| table-max-min | data | 10 / ≥2000 | 4 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | đạt (M1–M5) |
| table-sums | data | 5 / ≥2000 | 5 / ≥2000 | 5 / ≥2000 | đạt |
| table-fill-missing | data | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | 1 / ≥2000 → 2 / ≥2000 | đạt (M1–M5) |
| chance-bag | data | 1 / 755 → 2 / 1004 | 1 / 604 → 2 / 867 | 1 / 1379 → 2 / 1427 | đạt (M1–M5) |
| chance-dice | data | 1 / 48 (miễn) | 2 / 266 | 2 / 1171 | miễn bậc 1 |
| meas-len-ladder | measurement | 1 / 610 → 2 / 1274 | 1 / 114 → 2 / 1054 | 1 / 114 → 2 / 1054 | đạt (M1–M5) |
| meas-len-convert | measurement | 1 / 575 → 2 / 1229 | 1 / 577 → 2 / 1222 | 1 / 577 → 2 / 1222 | đạt (M1–M5) |
| meas-len-convert-far | measurement | 1 / 160 → 2 / 271 | 1 / 168 → 2 / 266 | 1 / 168 → 2 / 266 | đạt (M1–M5) |
| meas-len-compare | measurement | 1 / 541 → 2 / 1162 | 1 / 927 → 2 / 1464 | 1 / 927 → 2 / 1464 | đạt (M1–M5) |
| meas-len-order | measurement | 1 / 1998 → 2 / ≥2000 | 1 / 1998 → 2 / ≥2000 | 1 / 1998 → 2 / ≥2000 | đạt (M1–M5) |
| meas-len-choose-unit | measurement | 1 / 230 → 2 / 988 | 1 / 245 → 2 / 901 | 1 / 245 → 2 / 901 | đạt (M1–M5) |
| meas-len-mixed | measurement | 1 / 162 → 2 / 1112 | 2 / 344 → 4 / 1229 | 2 / 344 → 4 / 1229 | đạt (M1–M5) |
| meas-len-add-sub | measurement | 2 / 270 | 4 / 1453 | 4 / 1519 | đạt |
| geo-polyline-length | geometry | 3 / 1908 | 5 / 1811 | 7 / 1935 | đạt |
| geo-collinear | geometry | 1 / ≥2000 → 2 / ≥2000 | 2 / ≥2000 → 4 / ≥2000 | 3 / ≥2000 → 6 / ≥2000 | đạt (M1–M5) |
| times-more-vs-times | word-problem | 4 / 926 | 8 / 842 | 12 / 1104 | đạt |
| expr-choose-sign | expression | 1 / 166 → 5 / 964 | 1 / 1031 → 5 / 1657 | 1 / 1756 → 17 / 1864 | đạt (M1–M5) |
