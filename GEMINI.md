# Quy chuẩn chung dự án Core-Hub (HSA × TSA • 2028)

Tài liệu này định nghĩa bộ quy tắc cố định về thiết kế, cấu trúc dữ liệu, kiến trúc Plug-in và quy trình kiểm định cho toàn bộ dự án **Core-Hub**. Mọi agent và lượt phát triển sau đều phải tuân thủ nghiêm ngặt.

---

## 1. Hệ thiết kế "Obsidian & Electric Prism"
Áp dụng triệt để phân cấp thị giác sắc sảo, nhịp điệu khoảng trắng thoáng, micro-interactions mượt mà và độ tương phản cao trên nền tối:
- **Nền chính (Dark Obsidian):** `#070B14` kèm lưới grid mảnh (`--canvas-grid`).
- **Thẻ kính Bento (Bento Glass):** `#0F172A` (`rgba(15, 23, 42, 0.75)`) với `backdrop-filter: blur(20px)`, bo góc `18px`, viền sáng mảnh `1px solid rgba(255, 255, 255, 0.08)`.
- **Hệ màu phân luồng kỳ thi (`scope`):**
  - `BOTH` (Lõi dùng chung HSA × TSA): **Electric Violet → Magenta** (`#8B5CF6` → `#EC4899`, class `.prism-gradient`).
  - `HSA_ONLY` (Chuyên biệt ĐHQG Hà Nội): **Cyan Neon** (`#06B6D4`, class `.hsa-gradient`).
  - `TSA_ONLY` (Chuyên biệt Bách Khoa Hà Nội): **Coral → Orange** (`#F43F5E` → `#FB923C`, class `.tsa-gradient`).
- **Fonts:** `'Plus Jakarta Sans'`, `'Inter'` (sans), `'JetBrains Mono'` (mono cho số liệu, phím bấm Casio, badge kỹ thuật).

---

## 2. Schema chuẩn của bài học (`src/data/lessons/*.json`)
Mọi file bài học JSON trong `src/data/lessons/` tự động được nạp qua `import.meta.glob('./*.json', { eager: true })` và phải tuân thủ cấu trúc 4 khối + câu hỏi phân tầng:

```json
{
  "id": "toan-12-khao-sat-do-thi",
  "subject": "toan | vat_li | hoa_hoc | lich_su | ngu_van | khtn_tsa",
  "grade": "10 | 11 | 12 | all",
  "title": "Tên bài học rõ ràng, không trùng lặp",
  "scope": "BOTH | HSA_ONLY | TSA_ONLY",
  "estimatedMinutes": 15,
  "visualModelId": "math-graph-explorer",
  "visualModelIds": ["math-graph-explorer"],
  "essence3Min": "Khối 1: Bản chất trong 3 phút (Markdown + KaTeX + bảng Markdown chuẩn | ... |)",
  "coreFormulas": [
    {
      "label": "Tên công thức / Sự kiện cốt lõi",
      "latex": "y' = 0 \\Rightarrow x_0",
      "note": "Ghi chú ngắn gọn, điều kiện áp dụng"
    }
  ],
  "hsaStream": {
    "focus": "Trọng tâm ra đề HSA",
    "tips": ["Mẹo giải nhanh / bẫy thường gặp"],
    "miniExample": "Ví dụ minh họa ngắn"
  },
  "tsaStream": {
    "focus": "Trọng tâm ra đề TSA",
    "tips": ["Mẹo đọc đồ thị / tư duy thực nghiệm"],
    "miniExample": "Ví dụ minh họa ngắn"
  },
  "practice": [
    {
      "id": "q1",
      "question": "[M1] Nội dung câu hỏi (phân tầng M1 nhận biết, M2 thông hiểu, M3 vận dụng)",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctIndex": 0,
      "explanation": "Lời giải chi tiết từng bước, giải thích vì sao các phương án nhiễu sai."
    }
  ]
}
```

- **Quy tắc nhúng Lab/Công cụ:** `LessonView.jsx` tự động đọc `visualModelId` hoặc mảng `visualModelIds` và nhúng khung **Phòng Thí Nghiệm & Công Cụ Trực Quan** ngay giữa **Khối 1** và **Khối 2**.
- **Trạng thái bài học:** `'not_started' | 'in_progress' | 'completed'` quản lý qua `useProgress()` (`src/hooks/useProgress.js`).

---

## 3. Quy tắc Escape KaTeX & Định dạng Markdown trong JSON
- **Bắt buộc double-backslash (`\\`)** cho mọi lệnh LaTeX bên trong chuỗi JSON:
  - Đúng: `\\frac{a}{b}`, `\\rightarrow`, `\\Delta`, `\\vec{u}`, `\\text{HCl}`, `\\times`, `\\tan`, `\\beta`, `\\neq`, `\\sqrt{x}`.
  - Sai: `\frac`, `\rightarrow`, `\text`, `\times`, `\beta`, `\neq` (sẽ bị JSON parser hiểu thành ký tự điều khiển `\f`, `\r`, `\t`, `\b`, `\n` làm vỡ công thức KaTeX).
- **Bảng dữ liệu:** Mọi bảng trong `essence3Min` hoặc lời giải phải dùng chuẩn GFM Markdown (`| Cột 1 | Cột 2 |` kèm hàng phân cách `| --- | --- |`), không để bảng CSV thô ngăn cách bằng dấu phẩy.

---

## 4. Kiến trúc Plug-in Mở (`src/features/workshop/registry.js`)
- Toàn bộ mô hình 2D/3D (React + SVG / HTML5 Canvas thuần, không cài thư viện 3D nặng) và công cụ luyện phản xạ nằm trong `src/features/workshop/`.
- Mỗi plugin đăng ký trong `WORKSHOP_PLUGINS` phải có `id` duy nhất (không được trùng `id`), `subjectId`, `subjectLabel`, `category` (`'lab'` cho Mô hình 2D/3D trực quan hoặc `'tool'` cho Công cụ luyện phản xạ & giải nhanh), `badge`, `title`, `description`, và `component`.

---

## 5. Quy chuẩn Kiểm định, Cân đối & Dọn dẹp
1. **Chống trùng lặp:** Không để 2 file JSON trùng `id`, trùng `title`, hoặc trùng câu hỏi luyện tập.
2. **Cân đối độ dài:** Mỗi bài học nên dài khoảng `200 – 2.500` từ (thời lượng `10–20` phút). Bài quá dài (> 2.500 từ) phải tách nhỏ; bài quá vụn (< 150 từ) phải gộp hoặc bổ sung.
3. **Đủ 4 khối & lời giải:** Mọi bài học phải đủ Khối 1, Khối 2, ít nhất 1 luồng Khối 3 (`hsaStream` / `tsaStream`), và Khối 4 có `explanation` chi tiết.
4. **Dọn dẹp mã nguồn:** Xóa bỏ component không còn import, asset thừa không tham chiếu trong `public/` hoặc `src/`.
5. **Quy tắc thư mục `docs/`:** Giữ nguyên `docs/` trong quá trình nạp liệu; chỉ xóa `docs/` ở bước chốt hạ cuối cùng khi người dùng yêu cầu sau khi toàn bộ dữ liệu đã nạp đủ và build sạch.
6. **Kiểm tra bắt buộc sau mỗi lần tạo/sửa file:**
   ```powershell
   npm.cmd run lint
   npm.cmd run build
   ```
   Đảm bảo **0 errors, 0 warnings** trước khi kết thúc tác vụ.
