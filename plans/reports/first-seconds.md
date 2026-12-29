# Mở game nhanh hơn trên máy yếu — đo trước, chưa sửa

Ngày đo: 29/12/2026. Nền: `main` = `d7525018f1dfd7a641cd38528861e3be21d7dce4`,
bản build thật `npm run build` (không phải bản test), phục vụ bằng `vite preview`
(có gzip). Nhánh này chỉ có báo cáo, chưa mở PR sửa code.

## Cách đo

- Khung 1194×810, cảm ứng, UA iPad; Chromium headless của Playwright với
  SwiftShader (`--use-angle=swiftshader`) như e2e.
- CPU chậm 4 lần và 6 lần bằng CDP `Emulation.setCPUThrottlingRate`.
- Hai cách mở:
  - **Lần thứ hai trở đi (SW):** một context mở một lần không throttle để
    service worker cài + precache, rồi đo 5 lượt mở trang mới trong cùng
    context; xoá HTTP cache trước mỗi lượt để tệp phải qua service worker
    (transfer của mọi resource = 0, có SW controller).
  - **Lần đầu, Fast 3G:** context mới mỗi lượt; 1,6 Mbps xuống / 750 kbps lên /
    RTT 150 ms (mức "Fast 3G" của Lighthouse).
- Mỗi cấu hình 5 lượt, ghi số giữa (median). Mốc "picker chạm được": thẻ bé
  được chọn (`.profile-card.selected`, bé chơi lần trước) hiện, không `inert`,
  và `elementFromPoint` ở tâm thẻ trúng thẻ, kiểm bằng `requestAnimationFrame`.
  "Chọn bé → nút đầu màn sau": click thẻ đó trong trang, đo tới khi `#play`
  chạm được theo cùng phép thử (kiểm bằng timer 25 ms; cột rAF là khung hình
  kế tiếp thật sự chạy).
- **Giới hạn của số tuyệt đối:** máy đo là VM 1,5 vCPU dùng chung và WebGL chạy
  bằng phần mềm (SwiftShader). Phần dựng làng/biên dịch shader/vẽ khung đầu
  trên iPad thật có GPU sẽ rẻ hơn nhiều; số ở đây dùng để so các phần với nhau
  và so trước/sau một thay đổi trên cùng máy, không phải thời gian bé thật chờ.
  Phương sai giữa các lượt lớn (xem khoảng min–max), nên chênh lệch dưới
  khoảng nửa giây coi như chưa chứng minh được.

## Số trước khi sửa (median của 5 lượt)

| Cách mở | CPU | FCP | Picker trong DOM | Picker chạm được (khoảng) | Chọn bé → `#play` (DOM / khung hình) |
|---|---|---|---|---|---|
| SW, lần 2+ | 4× | 2,83 s | 6,09 s | **6,10 s** (5,47–7,41) | 0,10 s / 0,01 s |
| SW, lần 2+ | 6× | 4,35 s | 8,33 s | **8,35 s** (6,93–11,95) | 0,27 s / 0,07 s |
| Fast 3G, lần đầu | 4× | 6,17 s | 11,37 s | **11,45 s** (10,34–16,36) | 0,05 s / 3,08 s |
| Fast 3G, lần đầu | 6× | 6,61 s | 13,01 s | **15,47 s** (12,58–16,07) | 0,08 s / 2,03 s |

Chọn bé xong thì màn sau gần như có ngay trong DOM (nút `#play` đã dựng sẵn
sau picker); cái chậm ở Fast 3G là khung hình bị bỏ đói bởi các long task và
việc precache, không phải thao tác chọn.

## Thời gian đi đâu (CPU 4×, median; mark tạm gắn vào bản build rồi gỡ)

| Mốc | SW lần 2+ | Fast 3G lần đầu | Việc |
|---|---|---|---|
| `main-body` | 0,62 s | 4,01 s | tải + đọc + biên dịch/eval toàn bộ đồ thị import tĩnh của entry |
| `wired` | 0,63 s | 4,02 s | dựng shell + nối mọi nút (rẻ, ~0,01 s) |
| `first-animate` | 1,66 s | 4,97 s | `new World(...)`: dựng cảnh làng (~1,0 s ở SW) |
| `world-built` | 2,29 s | 5,57 s | cổng các chặng, cầu, avatar, HUD (~0,6 s) |
| `compile-done` | 3,09 s | 5,72 s | `compileAsync` shader (cổng first-frame đã có, `src/world/first-frame-gate.ts`) |
| `first-render-done` | 4,98 s | 8,05 s | vẽ khung làng đầu tiên (SwiftShader) |
| `store-opened` | 5,69 s | 10,09 s | mở IndexedDB xong — nhưng việc của store chỉ ~3 ms (`store-opened` → `store-connected`); nó chờ vì luồng chính bận dựng/vẽ làng |
| picker chạm được | 5,92 s | 11,69 s | `openProfilePicker` sau `renderProgress` |

Đọc dữ liệu lưu không phải nút thắt: store mở + nối + render progress cộng lại
vài ms; picker chỉ hiện sau khi khung làng đầu tiên vẽ xong vì
`bootStore()` chạy sau `startWorld()` và các callback của nó xếp hàng sau các
long task dựng/vẽ. Tổng long task tới picker: median 5,34 s (SW 4×),
7,40 s (Fast 3G 4×); long task dài nhất khoảng 2,2–2,6 s.

## Tệp phải tải trước picker

- Entry tĩnh: 40 tệp trong `dist/index.html` (34 `modulepreload` JS + entry +
  6 CSS) = **2,41 MB chưa nén, 672 kB gzip**. Lớn nhất: `step-card` 656 kB
  (196 kB gzip), `index` 473 kB, `on-dialog-closed` 230 kB, `common-strings`
  223 kB, `item-planner` 154 kB, `item-generators` 129 kB.
- Fast 3G lần đầu: 57 resource, transfer 863 kB, decoded 2,58 MB trước picker.
  Riêng byte đã là khoảng 4,3 s ở 1,6 Mbps nếu không chồng lấp; đo được
  `main-body` 4,01 s.
- Precache của SW: 125 mục, 3,62 MB — tải nền ngay trong lần mở đầu, tranh
  băng thông/CPU với đoạn dựng làng và chờ picker.
- Phần màn đầu chưa cần mà vẫn bị kéo vào trước picker:
  - `daily-hud-button.ts` import tĩnh `openDailyPractice` → cả đồ thị
    practice/step-card/item generators. Nút chỉ dùng sau khi vào chơi; mục
    daily trong hộp hướng dẫn đã dynamic-import từ trước.
  - `hud.ts` `ensureLessonButton()` dynamic-import `lesson-hud-button` ngay ở
    `refreshHud()` đầu tiên (trong `startWorld`, trước picker), và tệp đó
    import tĩnh `lesson-practice` → lại cả đồ thị practice. Nút bài học nằm
    trong HUD, HUD ẩn sau picker và màn chào.
  - Đăng ký SW + precache 3,62 MB ngay ở `main.ts`, trước khi picker hiện.

## Làm thử (mỗi ý đo lại CPU 4×, median 5 lượt; code thử đã gỡ)

Mốc so là bản gắn mark ở bảng trên (SW picker 5,92 s; Fast 3G picker 11,69 s).

| Ý thử | SW 4× picker | Fast 3G 4× picker | Nhận xét |
|---|---|---|---|
| **A. Daily lazy:** nút daily dynamic-import `daily-practice` khi bấm (như mục hướng dẫn đã làm) | **4,99 s (−0,92)** | **10,04 s (−1,65)** | Entry còn 28 tệp, 1,93 MB / 540 kB gzip (−474 kB / −132 kB); `main-body` Fast 3G 4,01 → 3,27 s. Không đổi hình/thứ tự: nút, nhãn, hành vi bấm giữ nguyên, chỉ tải code khi bấm (đã precache nên offline vẫn mở được). |
| A2. A + hoãn import nút bài học 6 s (chỉ để đo trần) | 5,70 s (−0,22 so mốc; kém A trong nhiễu đo) | 10,01 s (−1,68; bằng A) | Byte trước picker giảm chắc chắn: decoded 2,58 → 2,10 MB, transfer Fast 3G −144 kB. Nhưng median picker không chứng minh được phần cộng thêm trên VM này. Cách làm thật không nên hoãn tạo nút (HUD có thể thiếu nút một lúc): giữ nút dựng tĩnh trong `hud.ts`, chỉ dynamic-import `lesson-practice` khi bấm — cùng kiểu A. |
| B. A + hoãn đăng ký SW 8 s | — | 9,36 s (−0,68 so A; picker-trong-DOM chỉ −0,21) | Chưa chứng minh được ≥ 0,5 s. Hoãn tới idle sau picker thì precache không tranh nữa, nhưng đổi thời điểm sẵn sàng offline/cập nhật; cần quyết riêng. |
| C. A + mở store trước khi dựng làng | 5,42 s (kém A) | 10,41 s (kém A) | Không ăn thua: callback của store vẫn xếp sau long task dựng/vẽ trên cùng luồng chính. Bỏ ý này. |

Không thử hoãn dựng làng/vẽ khung đầu tới sau khi chọn bé: picker mờ
(`rgb(212 238 236 / 72%)` + blur) để thấy làng phía sau, hoãn vẽ là đổi hình
sau picker, và khối vẽ sẽ dồn sang lúc bấm "Bắt đầu". Cổng first-frame hiện
tại đã giữ khung đầu chờ shader; cái còn chặn picker là render đồng bộ sau đó
trên SwiftShader — cần số trên máy chuẩn/iPad thật trước khi đụng vào.

## Đề nghị

1. Làm **A + tách nút bài học theo cùng kiểu** (nút tĩnh, dynamic-import khi
   bấm): ý duy nhất đo được ≥ 0,5 s ở cả hai cách mở, không đổi hình hay thứ
   tự màn. Kèm test: bấm daily và bấm bài học vẫn mở đúng hộp, kể cả offline
   sau precache.
2. B (hoãn SW tới idle sau picker) để reviewer quyết riêng; số hiện tại chưa
   đủ chắc.
3. Đo lại trên máy chuẩn hoặc iPad thật để biết phần shader/render thật sự
   chiếm bao nhiêu trước khi tính chuyện hoãn làng/cổng chặng.
