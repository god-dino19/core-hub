# Core-Hub — Design System (`DESIGN.md`)

> Xuất từ **Stitch MCP** (`projects/11799615693066473348` • Design System `assets/10974647062563516699`) và đồng bộ với quy chuẩn **Obsidian & Electric Prism** của dự án **Core-Hub (HSA × TSA • 2027)**.

---

## 1. Triết lý & Ngôn ngữ Thị giác
- **Tên hệ thiết kế:** Obsidian & Electric Prism
- **Định hướng:** Không gian học tập tập trung cao độ, phân cấp thông tin rõ ràng theo cấu trúc **Bento Glass**, giảm nhiễu thị giác (loại bỏ các khối trang trí dư thừa, tiêu đề rườm rà), ưu tiên độ tương phản và nhịp điệu khoảng trắng thoáng.
- **Chế độ hiển thị:** Hỗ trợ song song **Dark Obsidian** (mặc định) và **Light Pearl** qua class `.dark` trên `<html>`.

---

## 2. Bảng màu & Token Hệ thống

### 2.1. Bề mặt & Nền (Surfaces)
| Token | Dark Mode (Obsidian) | Light Mode (Pearl) | Mục đích |
| --- | --- | --- | --- |
| `--canvas-bg` | `#070B14` | `#F5F7FC` | Nền chính kèm lưới grid `32px × 32px` |
| `--canvas-grid` | `rgba(148, 163, 184, 0.06)` | `rgba(99, 102, 241, 0.045)` | Lưới kỹ thuật mảnh |
| `--bento-bg` | `rgba(15, 23, 42, 0.75)` | `rgba(255, 255, 255, 0.92)` | Thẻ Bento Glass (`backdrop-filter: blur(20px)`) |
| `--bento-border` | `rgba(255, 255, 255, 0.08)` | `rgba(99, 102, 241, 0.14)` | Viền mảnh 1px |
| `surface-container` | `#1B2029` | `#F1F5F9` | Container lồng bên trong |
| `surface-container-highest` | `#31353F` | `#E2E8F0` | Track thanh tiến độ, slider |

### 2.2. Hệ màu Phân luồng Kỳ thi (`scope`)
| Phạm vi (`scope`) | Màu chủ đạo | Gradient / Class | Ý nghĩa |
| --- | --- | --- | --- |
| `BOTH` (Lõi chung HSA × TSA) | `#8B5CF6` → `#EC4899` | `.prism-gradient` | Electric Violet → Magenta |
| `HSA_ONLY` (ĐHQG Hà Nội) | `#06B6D4` → `#38BDF8` | `.hsa-gradient` | Cyan Neon |
| `TSA_ONLY` (ĐHBK Hà Nội) | `#F43F5E` → `#FB923C` | `.tsa-gradient` | Coral → Orange |

### 2.3. Màu ngữ nghĩa Stitch Material Tokens
- **Primary:** `#D0BCFF` / Container `#A078FF` (seed `#8B5CF6`)
- **Secondary (HSA):** `#4CD7F6` / Container `#03B5D3` (seed `#06B6D4`)
- **Tertiary (TSA):** `#FFB2B7` / Container `#FF516A` (seed `#F43F5E`)
- **Outline Variant:** `#494454`

---

## 3. Typography
- **Headline / Display:** `'Plus Jakarta Sans'`, `'Inter'`, sans-serif (`font-extrabold`, `tracking-tight`)
- **Body:** `'Inter'`, sans-serif (`14px–16px`, `leading-relaxed`)
- **Label / Metrics / Mono:** `'JetBrains Mono'`, monospace (số liệu đếm ngược, điểm mục tiêu `/150`, `/100`, phần trăm tiến độ, badge kỹ thuật)

---

## 4. Hình khối, Độ bo & Micro-interactions
- **Bento Card (`.bento-card`):** `border-radius: 18px`, `backdrop-filter: blur(20px)`, viền `1px solid var(--bento-border)`.
- **Navigation & Badges:** Pill bo tròn `rounded-full` hoặc `rounded-xl` (`12px`).
- **Tương tác:**
  - Hover thẻ: `translateY(-2px)` đến `-3px`, viền sáng theo màu `scope` (`violet`, `cyan`, `rose`).
  - Active nút bấm: `scale(0.985)` (tôn trọng `prefers-reduced-motion`).
  - Range slider: Track `6px` bo tròn, thumb `18px` tròn viền tối nổi bật theo màu Cyan (HSA) hoặc Coral (TSA).

---

## 5. Kiến trúc Bố cục Trang chủ & Thanh điều hướng

### 5.1. Single-Row Sticky Glass Top Bar (`App.jsx`)
- **Trái:** Logo lục giác phát sáng (`.prism-gradient`) + tên thương hiệu `Core-Hub` + badge mono `HSA × TSA • 2027`.
- **Giữa (Desktop `xl+`):** Thanh pill chứa 6 tab điều hướng (`Tổng quan`, `Lộ trình & Bài học`, `Xưởng Môn Học`, `Phòng Thi Thử`, `Sổ Tay Lỗi Sai`, `Cài đặt`) với tab active dùng `.prism-gradient`. Trên màn hình nhỏ hơn `xl`, thanh nav nằm gọn thành 1 dải cuộn ngang mượt mà phía dưới.
- **Phải:** Bộ chuyển luồng 3 chế độ (`Học 1 được 2` | `Chỉ HSA` | `Chỉ TSA`), pill đếm ngược kỳ thi gần nhất, và nút chuyển đổi Sáng/Tối.

### 5.2. Dashboard Bento Grid (`Dashboard.jsx`)
1. **Command Hero Bento (12 cột: 8 trái / 4 phải):**
   - **Cột trái (8):** Badge `GDPT 2018 • 2027` + pill chuỗi ngày học, tiêu đề lớn `Trung tâm Điều khiển HSA × TSA × Đại học`, mô tả súc tích, thanh tiến độ tổng theo luồng, và 2 nút CTA (`Tiếp tục học gần nhất`, `Phòng Thi Thử`).
   - **Cột phải (4):** 2 thẻ đếm ngược xếp dọc gọn gàng (**TSA 2027** viền nhấn Coral bên phải, **HSA 2027** viền nhấn Cyan bên phải).
2. **Telemetry Strip — Trạm Vá Lỗ Hổng:**
   - Thanh Bento 1 hàng gọn nhẹ hiển thị biểu tượng cảnh báo, số câu cần vá, số câu đến hạn ôn, và nút `Mở Trạm Vá Lỗ Hổng`.
3. **University Target Tracker (2 cột đều):**
   - Thẻ trái **Mục tiêu HSA (/150)** (Cyan): Input điểm + tier badge + thanh trượt + danh sách trường/ngành đối chiếu.
   - Thẻ phải **Mục tiêu TSA (/100)** (Coral): Input điểm + tier badge + thanh trượt + danh sách ngành HUST đối chiếu.
4. **Lưới Môn học & Năng lực lõi (3 cột):**
   - Hiển thị động các môn phù hợp với `studyFlowMode`. Mỗi thẻ gồm icon theo màu `scope`, badge phạm vi, tên môn, mô tả gọn 2 dòng, số bài hoàn thành và thanh tiến độ.
5. **Lộ trình 4 Giai đoạn (2×2 Bento Grid):**
   - 4 thẻ giai đoạn với badge phần trăm, thanh tiến độ mỏng, danh sách checkbox tương tác và form `+ Thêm` cột mốc mới gọn gàng.
