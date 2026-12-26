# Shader trial — số đo, không kết luận

Máy VM này, 3D vẽ bằng phần mềm (swiftshader), CPU bóp ×4, 1194×834 chạm.
Mỗi số 5 lần đo, ghi trung vị. Cách đo gồm cả độ trễ chạm/kiểm tra của
Playwright nên số tuyệt đối cao hơn lượt đo chờ trước; chỉ so ba cách với nhau.
"Cảnh hiện" = hai khung hình đã vẽ sau khi đáp án chạm được.

- a) như hiện tại (gốc `d723a964`).
- b) a + `renderer.debug.checkShaderErrors = false` (`world-renderer-setup.ts`).
- c) b + `renderer.compileAsync(scene, camera)` trong vòng khung hình
  (`world-frame-loop.ts`): khi số vật trong cảnh đổi thì biên dịch bất đồng bộ
  và hoãn vẽ tới khi xong; bảng câu hỏi (DOM) hiện ngay, không chờ.

## Ba con số chính (trung vị ms)

| | mở trang → bảng chọn bé | longtask lúc mở | Chơi → thế giới | Chơi → cảnh hiện | vào cổng → đáp án chạm được (6 cổng gộp) | vào cổng → cảnh hiện | longtask vào cổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| a | 9 870 | 5 634 | 7 710 | 12 996 | 5 805 | 10 496 | 5 153 |
| b | 10 942 | 6 234 | 7 932 | 11 491 | 5 661 | 10 152 | 3 715 |
| c | 5 725 | 4 176 | 8 513 | 12 708 | 5 928 | 10 586 | 4 378 |

## Vào cổng từng cổng (đáp án / cảnh hiện / longtask, trung vị ms)

| cổng | a | b | c |
|---|---|---|---|
| đảo tiếng Anh | 4 978 / 9 290 / 2 166 | 7 700 / 11 478 / 3 297 | 7 301 / 10 391 / 3 511 |
| đảo Look | 6 082 / 7 811 / 2 334 | 5 380 / 8 702 / 2 285 | 5 803 / 11 829 / 3 130 |
| vườn | 5 717 / 11 407 / 5 886 | 5 567 / 10 398 / 4 415 | 5 475 / 11 987 / 5 540 |
| tháp | 6 314 / 10 726 / 5 667 | 5 707 / 11 808 / 4 430 | 5 989 / 10 683 / 4 474 |
| xưởng | 4 895 / 10 631 / 6 431 | 4 018 / 8 993 / 4 030 | 5 117 / 10 319 / 6 024 |
| thành phố | 5 703 / 10 208 / 5 056 | 6 508 / 10 100 / 2 947 | 5 891 / 9 893 / 3 642 |

## Hình khung đầu

Ảnh mỗi màn một tấm ở `reports/shader-shots/` (a/b/c × 6 cổng + thế giới).
Đã xem a-vườn và c-vườn: cảnh đủ vật, đúng màu, bảng câu hỏi đủ đáp án.
Cách c hoãn vẽ khung đầu tới khi biên dịch xong nên khung đầu tiên vẽ ra đã
đúng hình; trong lúc chờ, khung hình cũ (thế giới trước cổng) còn nguyên,
bảng câu hỏi hiện ngay. Cách b không đổi đường vẽ nên hình như a.
Không cách nào cho hình sai/thiếu vật trong ảnh đã chụp.

Số thô: `shader-boot-{a,b,c}.json`, `shader-trial-{a,b,c}.json`.
Lượt b vào cổng chạy lại một lần vì máy khởi động lại giữa chừng (số trong
tệp là lượt chạy lại trọn vẹn). Nhánh thử, không PR.
