# Quy chuẩn Kiến trúc & Luật Gốc Core-Hub v2 (HSA × TSA • 2027)

Tài liệu này định nghĩa bản đặc tả chuẩn cho đợt tái cấu trúc **Core-Hub v2 (HSA × TSA • 2027)**. Mọi agent và lượt phát triển tiếp theo đều phải tuân thủ tuyệt đối 6 nguyên tắc cốt lõi dưới đây.

---

## 1. Hệ Thiết Kế "Minimal Academic / Linear" (Ưu tiên đọc bài 2.000 từ êm mắt)
- **Dark Mode (mặc định):**
  - Nền chính: `#0B0E14`
  - Thẻ (Card): `#121620`
  - Trạng thái Hover: `#1A2030`
  - Chữ chính: `#E6EDF3`
  - Chữ phụ: `#8B949E`
  - Viền mảnh: `1px solid rgba(255, 255, 255, 0.08)`
  - **Cấm:** Loại bỏ hoàn toàn lớp `backdrop-blur` và glow neon dày gây mỏi mắt khi đọc dài.
- **Light Mode (Giấy ấm):**
  - Nền chính: `#FAF9F6`
  - Thẻ (Card): `#FFFFFF`
  - Chữ chính: `#18181B`
  - Chữ phụ: `#52525B`
  - Viền: `#E4E4E7`
- **3 màu phân luồng kỳ thi (`scope`)** — chỉ dùng cho badge, thanh tiến độ và nút nhấn:
  - `BOTH` (Lõi dùng chung HSA × TSA): Violet `#8B5CF6`
  - `HSA_ONLY` (Chuyên biệt ĐHQG Hà Nội): Cyan `#06B6D4`
  - `TSA_ONLY` (Chuyên biệt Bách Khoa Hà Nội): Coral `#F43F5E`
- **Fonts:** `'Plus Jakarta Sans'`, `'Inter'` (nội dung), `'JetBrains Mono'` (số liệu, phím bấm Casio, mã câu, đồng hồ).

---

## 2. Kiến trúc 5 Không gian + Hash Routing + Lazy-Load
- **Điều hướng Sidebar trái thu gọn được** (`240px` <-> `68px` chế độ icon; Mobile dùng Drawer) với **5 mục chính**:
  1. `Hôm nay` (`#/dashboard`)
  2. `Học tập` (`#/learn`)
  3. `Phòng Lab` (`#/labs`)
  4. `Phòng Thi & Vá Lỗi` (`#/arena`)
  5. `Hướng nghiệp & Dữ liệu` (`#/hub`)
- **Code-splitting & Lazy-load bắt buộc:** Toàn bộ **166 bài học JSON** và **24 Siêu Lab** bắt buộc dùng **dynamic import / `React.lazy`** (tuyệt đối không eager-load toàn bộ JSON vào main bundle).
- **An toàn hiển thị:** Bọc `ErrorBoundary` cho toàn bộ `App`, `MathMarkdown` và mọi `Lab`.

---

## 3. Quy chuẩn Nội dung, Schema JSON & LaTeX
- **Escape KaTeX trong JSON:** Mọi lệnh LaTeX bên trong file `.json` bắt buộc escape 2 dấu gạch chéo (`\\frac`, `\\rightarrow`, `\\Delta_r H^\\circ_{298}`, `\\vec{u}`, `\\text{HCl}`, `\\times`, `\\neq`).
- **Bảo toàn dấu `|` trong bảng Markdown:** Ký tự `|` nằm bên trong `$...$` (như `$|x|$`, `$P(A|B)$`) **KHÔNG** được phép phá vỡ cấu trúc cột của bảng GFM Markdown.
- **Chuẩn độ gọn & chất lượng 4 khối mỗi bài học (`src/data/lessons/*.json`):**
  - **Khối 1 (`essence3Min`):** Súc tích, dùng ví dụ thực tế đúng chủ đề (cấm copy boilerplate).
  - **Khối 2 (`coreFormulas`):** Thẻ công thức (`label`, `latex`, `note`) kèm cảnh báo bẫy.
  - **Khối 3 (`hsaStream` / `tsaStream`):** Tối đa **4 ý sắc nét/luồng** (không nhiễm chéo môn/lớp).
  - **Khối 4 (`practice`):** Tối thiểu **5 câu tương tác thật** phân tầng M1/M2/M3 kèm `explanation` phân tích rõ vì sao các phương án nhiễu sai.
  - **Nhúng Lab (`visualModelId` / `visualModelIds`):** Tự động render khung Phòng Lab & Công cụ Trực quan giữa Khối 1 và Khối 2.
- **Chống trùng lặp:** Không để 2 file JSON trùng `id`, trùng `title`, hoặc trùng câu hỏi luyện tập.

---

## 4. An toàn Dữ liệu & Thời gian thực
- **Ngày giờ địa phương:** Mọi ngày học (`studyDates`, `streak`, `nextReviewAt`, `completedDatesMap`, `lastWrongAt`) bắt buộc dùng `getLocalDateKey()` theo giờ địa phương (CẤM `toISOString().slice(0, 10)` gây lệch múi giờ +07).
- **Migration an toàn:** Migrate an toàn dữ liệu người dùng từ `core_hub_v1` sang `core_hub_v2` trong `localStorage`, tuyệt đối không làm mất tiến độ, ghi chú, lịch sử thi thử hay sổ tay lỗi sai.
- **Đồng hồ phòng thi chính xác:** Đồng hồ phòng thi dùng mốc tuyệt đối `endTimestamp = Date.now() + remainingMs` kèm **Auto-Save** liên tục chống mất bài khi người dùng F5 hoặc chuyển tab.

---

## 5. Tiêu chuẩn Kỹ thuật Lab
- Code bằng **React + SVG / HTML5 Canvas thuần** (tuyệt đối không cài thêm thư viện 3D/đồ thị nặng).
- Mọi Lab 3D bắt buộc dùng **Pointer Events** (`onPointerDown`, `onPointerMove`, `onPointerUp` kèm CSS `touch-action: none`) để xoay mượt trên cả chuột lẫn màn hình cảm ứng.
- Mỗi Lab/Tool đăng ký trong registry phải có `id` duy nhất, không trùng lặp, và hoạt động độc lập khi lazy-load.

---

## 6. Cổng Kiểm Định & An toàn Git
- **Kiểm tra bắt buộc sau mỗi Phase:** Kết thúc mỗi Phase bắt buộc chạy:
  ```powershell
  npm.cmd run lint
  npm.cmd run build
  ```
  Đảm bảo **0 errors, 0 warnings** trước khi kết thúc tác vụ.
- **An toàn Git & Deploy:**
  - Repo GitHub duy nhất của dự án là `https://github.com/god-dino19/core-hub.git` (**TUYỆT ĐỐI KHÔNG** push sang `algopath-hsg.git`).
  - Giữ nguyên `vercel.json` SPA rewrite và `vite.config.js` `base: "/"`.
