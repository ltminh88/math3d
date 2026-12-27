# Chơi lâu có nặng dần không (20 vòng)

Chromium, bản build:test, hồ sơ lớp 3, 1194×834 chạm. Mỗi vòng: 12 màn toán+tiếng Anh (2 câu, một lần sai, mở gợi ý), luyện tập hằng ngày trọn, ôn theo bài trọn, mở/đóng bản đồ/cửa hàng/sổ nhãn dán/tiến bộ/cài đặt, đi lại 20 giây. Đo sau hai lần HeapProfiler.collectGarbage. frameMs là rAF trên máy ảo vẽ phần mềm, chỉ để so trong cùng máy.

| vòng | heap MB | Nodes | listeners | Documents | geo/tex | ls khoá | ls ký tự | frame ms |
|---|---|---|---|---|---|---|---|---|
| 0 | 12.14 | 705 | 116 | 1 | 316/31 | 2 | 234 | 1416.6 |
| 1 | 17.48 | 843 | 174 | 1 | 316/31 | 5 | 2062 | 4316.5 |
| 2 | 18.65 | 831 | 170 | 3 | 316/31 | 5 | 2803 | 4416.5 |
| 5 | 20.41 | 1115 | 230 | 8 | 316/31 | 5 | 5012 | 4599.8 |
| 10 | 21.66 | 1129 | 230 | 10 | 316/31 | 5 | 8851 | 4399.8 |
| 15 | 22.14 | 1176 | 236 | 13 | 316/31 | 5 | 12434 | 4599.8 |
| 20 | 22.85 | 1168 | 232 | 15 | 316/31 | 5 | 13004 | 2116.5 |

## Chạy riêng từng phần, 30 lần mỗi phần

| phần | heap MB đầu→cuối | Nodes | listeners | Documents | ls ký tự |
|---|---|---|---|---|---|
| levels | 12.15→20.26 | 705→752 | 116→154 | 1→12 | 234→11727 |
| daily | 12.56→13.25 | 717→632 | 120→120 | 1→1 | 234→234 |
| lesson | 12.19→17.23 | 705→736 | 116→135 | 1→1 | 234→3404 |

dialogs chạy dở 3 vòng (Documents 1, ls 234 không đổi) và walk chưa chạy riêng khi chốt theo yêu cầu; daily ở lượt riêng này là hộp rỗng (hồ sơ chưa có fact nào đã học) nên số daily chỉ nói hộp mở/đóng không rò, không nói lượt luyện tập thật — lượt thật nằm trong 20 vòng chung.

## Hai chỗ còn nhích

- Documents 1→15 là hình SVG `<img src="data:image/svg+xml…">` của tiếng Anh: thử riêng, thêm 5/10/20 hình SVG khác nhau vào trang thì Documents 1→6→11→21, gỡ hình khỏi DOM và collectGarbage hai lần vẫn giữ (bộ nhớ đệm ảnh của Chrome). Chỉ phần levels làm Documents tăng (1→12 sau 30 lần), daily/lesson/dialogs đứng ở 1. Số hình khác nhau trong game hữu hạn nên đây là đệm, không phải rò.
- localStorage tăng chủ yếu ở `math3d.runStarts` (đếm lần bắt đầu mỗi scope, trần 200 scope trong run-start-seed.ts; đo được ~10,8 nghìn ký tự và dừng: levels vòng 20→30 ls 11 687→11 727) và `math3d.lastRunItems` (trần 600 scope × 40 dấu, worst-case ghi trong mã ~300 KB; đo ~0,7 nghìn). `math3d.runsInHand` trần 10 run. Mọi khoá đều có trần, không khoá nào lớn mãi.

Kết luận: không phải sửa gì. Heap/Nodes/listeners tăng ở vài vòng đầu (đệm hình, scope mới) rồi đi ngang; geometries/textures đứng yên 316/31 suốt 20 vòng.
