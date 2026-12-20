# Báo Cáo Kiểm Định Chuyên Sâu Nội Dung GDPT 2018, 16 Phòng Lab & Hệ Thống Nhận Diện Dạng Bài (`CoreHub v2`)

**Kho mã nguồn:** `god-dino19/core-hub`  
**Chuẩn đối chiếu:** Chương trình GDPT 2018 (*SGK Kết nối tri thức với cuộc sống*), Cấu trúc đề **HSA ĐHQGHN** & **TSA ĐHBKHN** (lộ trình 2026–2027).  
**Nhánh an toàn được bảo lưu:**
- `backup-before-ui-merge` (`ebe6fd22`) — nguyên trạng v1 trước khi hợp nhất giao diện v2.
- `backup-before-deep-qa-signals` (`5b02245`) — nguyên trạng ngay sau khi hợp nhất `core-hub-ui` (`2e5b6ff4`).

---

## 0. Đối Soát Hợp Nhất An Toàn `core-hub-ui` → `core-hub`

Trước khi nâng cấp, toàn bộ cây thư mục giữa `core-hub` (`ebe6fd22`) và `core-hub-ui` (`2e5b6ff4`) đã được đối chiếu băm SHA-256 từng tệp:
- **166/166 tệp JSON bài học** (`src/data/lessons/*.json`): **trùng khớp 100% từng byte** giữa hai kho, không có bài nào bị cắt ngắn, ghi đè hay thất thoát.
- **261 tệp trùng khớp hoàn toàn**, **38 tệp mới** của kiến trúc v2 Neon (`LabShell`, `LabErrorBoundary`, 5 `labEngines`, 16 Lab tương tác, `WorkspaceShell`, `contentSanitizer`, `admissionCalc`) và **20 tệp nâng cấp UI/UX**.
- **Tương thích ngược `localStorage`:** Giữ nguyên đầy đủ các khóa `core_hub_v2`, bộ đọc di chuyển `core_hub_v1`, và phiên thi đang làm dở `core_hub_active_exam`.

---

## 1. Kiểm Định Chuyên Sâu Nội Dung Học Tập, Kho Đề & Công Thức Xét Tuyển (Phase 1)

### 1.1. Thống kê cấu trúc 166 bài học (`src/data/lessons/*.json`)
- **Theo môn học (7 phân môn — 166 bài):**
  - Toán học (`toan`): **44** bài (Lõi THPT + 8 chuyên đề Casio + 6 chuyên đề Tư duy Toán TSA)
  - Hóa học (`hoa_hoc`): **28** bài
  - Địa lí (`dia_li`): **24** bài
  - Lịch sử (`lich_su`): **22** bài
  - Ngữ văn & Đọc hiểu (`ngu_van`): **20** bài (THPT + HSA Định tính + TSA Đọc hiểu)
  - Vật lí (`vat_li`): **16** bài
  - Khoa học tự nhiên / Tư duy Khoa học (`khtn_tsa`): **12** bài
- **Theo khối lớp / chặng nền tảng:** Lớp 10 (**39** bài) • Lớp 11 (**38** bài) • Lớp 12 & Chuyên đề tổng hợp (**89** bài).
- **Theo luồng kỳ thi (`scope`):** `BOTH` (**85** bài) • `HSA_ONLY` (**57** bài) • `TSA_ONLY` (**24** bài).
- **Tổng lượng học liệu:** **565** công thức trọng tâm (`coreFormulas`) và **1.272** câu hỏi luyện tập gắn kèm bài học (`practice`).

### 1.2. Kết quả rà soát cú pháp LaTeX/Markdown & liên kết (Đã tự động vá sạch)
Kiểm định toàn bộ **17.526 biểu thức toán/lý/hóa** qua bộ biên dịch thật `katex.renderToString(..., { throwOnError: true, strict: false })`:
- **42 lỗi rò rỉ chuỗi `\n\n` thô** ở cuối `coreFormulas[1..3].note` trong 14 tệp (`toan-casio-01..08`, `toan-tsa-01..06`) → **Đã dọn sạch**.
- **4 lỗi thiếu dấu gạch chéo LaTeX** `$sigma_x$` trong `tsaStream.tips[1]` (`toan-casio-01`, `02`, `03`, `08`) → **Đã sửa thành `$\sigma_x$`**.
- **4 lỗi ký tự `&` chưa thoát bên trong `\text{...}`** (`lich-su-12-cong-cuoc-doi-moi-1986-den-nay.json`, `lich-su-12-ho-chi-minh-trong-lich-su.json`, `toan-12-don-dieu-va-cuc-tri.json`) → **Đã sửa thành `\&`**.
- **2 đoạn ngữ liệu mẫu bị gắn nhầm** vào câu hỏi không dùng ngữ liệu (`practice[0..1]` của `ngu-van-tsa-01.json`) → **Đã gỡ bỏ trường `passage` thừa, giữ nguyên câu hỏi và lời giải**.
- **Kết quả sau khi vá:** **0 lỗi KaTeX**, **0 dấu `$` lẻ**, **0 bảng Markdown vỡ**, **0 liên kết `visualModelId` hỏng** (tất cả đều ánh xạ hợp lệ qua `resolveWorkshopPluginWithPreset`).

### 1.3. Kiểm chứng chuẩn khoa học CT GDPT 2018
- **Toán học:** Phân biệt chặt điều kiện đơn điệu hàm đa thức (`y' ≥ 0`, dấu `=` tại hữu hạn điểm) với hàm phân thức bậc nhất/bậc nhất (`y' > 0` nghiêm ngặt, kèm điều kiện nghiệm mẫu không thuộc khoảng xét); công thức tứ phân vị mẫu ghép nhóm `Q_k = u_m + ((k·n/4 - C)/n_m)·(u_{m+1} - u_m)`; ký hiệu xác suất có điều kiện `P(A|B)` và diện tích tích phân `∫|f(x) - g(x)|dx`.
- **Vật lí:** Tuân thủ quy ước dấu Nhiệt động lực học SGK Vật lí 12 KNTT (**`ΔU = A + Q`**: hệ nhận công `A > 0`, thực hiện công `A < 0`; nhận nhiệt `Q > 0`, tỏa nhiệt `Q < 0`); hằng số khí `R = 8,31 J/(mol·K)`, `T(K) = t(°C) + 273`. (**0 bài** dùng quy ước cũ `ΔU = Q - A`).
- **Hóa học:** Toàn bộ thể tích mol khí ở ĐKC (`25 °C, 1 bar`) dùng **`24,79 L/mol`** (**0 bài** dùng nhầm `22,4 L/mol` cho ĐKC; trường hợp duy nhất xuất hiện con số `22,4` là khối lượng `22,4 g` kim loại sắt trong `hoa-hoc-12-dai-cuong-ve-kim-loai.json`); danh pháp IUPAC tiếng Anh chuẩn GDPT 2018 (*ethanoic acid, ethanol, ethyl acetate, propanone, methanal...*); chất xúc tác không làm chuyển dịch cân bằng.

### 1.4. Các mục nội dung cần biên tập viên chuyên môn duyệt thủ công (KHÔNG tự ý viết lại)
Theo nguyên tắc bảo toàn dữ liệu học thuật, 3 mục sau có mâu thuẫn số liệu/ràng buộc đề bài đã được giữ nguyên văn và ghi nhận để giáo viên bộ môn quyết định phương án sửa:

| Tệp bài học | Mã câu hỏi | Vấn đề phát hiện | Gợi ý hướng xử lý cho biên tập viên |
| :--- | :--- | :--- | :--- |
| `src/data/lessons/hoa-hoc-12-lipid-va-chat-giat-rua.json` | `hh12-c13-2-q8` | Đề cho hỗn hợp muối gồm `2 mol sodium oleate + 1 mol sodium palmitate` (tổng phân tử khối tương ứng tỉ lệ `0,05 mol` là `44,3 g`) nhưng giả thiết lại ghi `45,54 g` muối. | Chỉnh lại khối lượng muối trong giả thiết về đúng tỉ lệ mol hoặc điều chỉnh tỉ lệ gốc acid béo trong lời giải. |
| `src/data/lessons/ngu-van-tsa-01.json` | `ngu-van-tsa-01-q3` | Lệnh hỏi ghi *"Điền cụm từ (không quá BA tiếng)"* nhưng đáp án `accepted` là `"điện trường đánh thủng"` (**4 tiếng**). | Đổi ràng buộc trong câu hỏi thành *"không quá BỐN tiếng"*. |
| `src/data/lessons/ngu-van-tsa-04.json` | `ngu-van-tsa-04-q2`, `ngu-van-tsa-04-q4` | `q2` yêu cầu *"không quá BA tiếng"* nhưng đáp án là `"buồng vang thông tin"` (4 tiếng); `q4` ghi *"Điền 1 tiếng"* nhưng đáp án là `"vô cảm"` (2 tiếng). | Cập nhật giới hạn số tiếng trong đề khớp với số tiếng của đáp án chuẩn. |

### 1.5. Kiểm định Kho đề Đấu trường (`Arena`) & Các lỗi nghiêm trọng đã vá
- **Phát hiện & vá lỗi 127 slot rỗng (`stub`) trong đề Full-Test:** Trước khi kiểm định, `hsaFullExam.js` (102 slot) và `tsaFullExam.js` (25 slot) gọi hàm đồng bộ trên mảng bài học rỗng do kiến trúc đã chuyển sang lazy-load JSON. **Đã nâng cấp** lên `hydrateHsaFullQuestions()` và `hydrateTsaFullQuestions()` nạp bất đồng bộ trực tiếp trong `MockExamRoom.jsx`, đảm bảo **100% các đề preset đều đủ câu hỏi thật**:
  - `HSA_FULL_150`: **150/150** câu thật
  - `TSA_FULL_100`: **100/100** câu thật
  - `M3_ARENA_2027`: **40/40** câu thật
  - `HSA_VIETNAMESE_30`: **30/30** • `DOC_HIEU_HSA_15`: **15/15** • `DOC_HIEU_TSA_15`: **15/15** • `TSA_SCIENCE_15`: **15/15** • `TSA_MATH_12`: **12/12** • `TSA_FULL`: **45/45** • `HSA_Q02`: **18/18** • `QUICK_PRACTICE`: **5/5**.
- **Tổng số câu hỏi độc lập sau khi nạp đầy đủ:** **322 câu thật** (`0` lỗi KaTeX trên 2.844 biểu thức toán), phân bổ đủ các định dạng phòng máy:
  - Trắc nghiệm 1 lựa chọn (`single_choice`): **208** câu
  - Điền đáp án ngắn (`fill_in`): **50** câu
  - Đúng / Sai 4 ý lũy tiến `0,10 – 0,25 – 0,50 – 1,00` (`true_false_matrix`): **28** câu
  - Kéo thả từ khóa / chùm ngữ liệu (`drag_drop`): **19** câu
  - Đa lựa chọn (`multi_choice`): **17** câu
- **Các lỗi đề thi cụ thể đã sửa:**
  1. `tsa-math-16` (`tsaFullExam.js`): Câu kéo thả Oxyz có 2 ô trống cùng đáp án `'3'` nhưng giao diện khóa thẻ từ sau 1 lần kéo khiến thí sinh không thể điền ô thứ 3. Đã đổi ý thứ 3 từ khoảng cách đến `(Oxy)` sang `(Oyz)` (`= 2`), cập nhật `wordBank` và `correct: ['(2; -1; 3)', '3', '2']`.
  2. `hsa-math-fill-01` (`hsaFullExam.js`): Xóa đáp án nháp sai `'585'` và đoạn ghi đè runtime, giữ duy nhất đáp án đúng `10² + (-22)² = 584`.
  3. `tsa-math-21` (`tsaFullExam.js`): Xóa câu chữ tự nháp `"Khoan:"` còn sót trong `explanation` và gán trực tiếp `correct: [0, 1, 2, 3]`.
  4. `QuestionRenderer.jsx`: Sửa lỗi các đoạn văn bản `segments` trong câu `drag_drop` không qua `MathMarkdown` khiến công thức `$Oxyz$` hiện mã LaTeX thô.
  5. `normalizeShortAnswer` (`logicDataEngine.ts` & `LessonView.jsx`): Chuẩn hóa đồng nhất dấu phẩy thập phân (`2,5` ↔ `2.5`), dấu trừ Unicode (`−4` ↔ `-4`), `-0` → `0`, `.5` → `0.5`, số `0` thập phân thừa (`2.50` → `2.5`), và tự động tách đơn vị vật lí/hóa học đi kèm (`12 cm` → `12`, `25%` → `25`).

### 1.6. Kiểm định Công thức Quy đổi Xét tuyển (`Admission Hub`)
Tệp `src/utils/admissionCalc.ts` và `src/data/careerMapData.js` đang cài đặt các quy tắc mô phỏng dự thảo tuyển sinh 2026–2027:
1. **Giảm trừ điểm ưu tiên tuyến tính khi tổng điểm `≥ 22,5` (trên thang 30):**
   $$\text{Điểm ưu tiên thực nhận} = \frac{30 - \text{Tổng điểm}}{7{,}5} \times \text{Mức ưu tiên gốc}$$
   *(Khớp hoàn toàn Điều 7 Quy chế tuyển sinh ĐH hiện hành của Bộ GD&ĐT).*
2. **Trần điểm cộng chứng chỉ quốc tế (IELTS / SAT):** Đang giới hạn tối đa **`+0,50` điểm** (quy về thang 30) và tổng điểm sau quy đổi không vượt quá `30,00`.
3. **Bảng nội suy tuyến tính từng đoạn (Piecewise Linear Benchmarks) HSA/TSA → Thang 30:**
   - **ĐHBK Hà Nội (HUST — TSA thang 100):** Nội suy qua các mốc `(45 → 18,0)`, `(60 → 23,5)`, `(70 → 26,0)`, `(80 → 28,0)`, `(95 → 29,8)`.
   - **ĐH Công nghệ ĐHQGHN (UET — HSA thang 150):** Nội suy `(75 → 20,0)`, `(95 → 24,5)`, `(110 → 27,2)`, `(125 → 29,2)`.
   - **ĐH Ngoại thương (FTU — HSA ≥ 100):** Công thức tuyến tính `27,0 + 0,06 × (HSA - 100)` kết hợp điểm ngoại ngữ.
   - **ĐH Kinh tế Quốc dân (NEU), ĐH Quốc gia HN (VNU D01), ĐH Công nghiệp HN (HaUI), HV Công nghệ Bưu chính Viễn thông (PTIT):** Nội suy theo mốc bách phân vị tương đương tổ hợp gốc.
- **Lưu ý bắt buộc đối chiếu hàng năm:** Các mốc nội suy bách phân vị HSA/TSA → thang 30 và trần cộng điểm IELTS của từng trường tự chủ sẽ được mỗi trường công bố chính thức trong **Đề án tuyển sinh riêng năm 2026–2027**. Giao diện đã hiển thị nhãn mô phỏng tham khảo; cần cập nhật lại bảng hằng số trong `careerMapData.js` ngay khi Bộ GD&ĐT và các trường ban hành thông tư/đề án chính thức của năm thi.

---

## 2. Kiểm Thử Ground-Truth 5 `labEngines` & QA Thực Tế 16 Phòng Lab (Phase 2)

### 2.1. Kiểm thử đơn vị Ground-Truth theo SGK (`20/20` bài test PASS)
Chạy trực tiếp qua `node --test src/utils/labEngines/labEngines.test.ts src/utils/contentSanitizer.test.ts src/utils/admissionCalc.test.ts`:
- **`geometry3DEngine`:** Hình chóp `S.ABCD` (`SA ⊥ đáy`, đáy vuông cạnh `a`, `SA = a`) cho chính xác `V = a³/3`, `d(A, (SCD)) = a√2/2`, `d(A, (SBD)) = a√3/3`, `∠(SC, (ABCD)) = arctan(1/√2) ≈ 35,264°`; pháp tuyến trực giao tích có hướng; đổi nét liền/đứt ẩn cạnh theo góc xoay camera; xuất cú pháp lệnh GeoGebra 3D hợp lệ.
- **`calculusEngine`:** Đếm nghiệm `f(x) = m` tại đúng biên tiếp xúc cực đại/cực tiểu không lệch `±1`; ngắt nét đứt gãy qua tiệm cận đứng (không nối xuyên tiệm cận); bảng **Ghép trục `f(u(x))`** với `u(x) = x² - 2x` ghép vào bậc 3 `f(t) = t³ - 3t` cho đúng số điểm cực trị mà không đếm lặp điểm quay đầu; tích phân Simpson `∫₀² |x² - 1| dx = 2,0000` (không triệt tiêu sai thành `2/3`).
- **`physicsEngine`:** Pha dao động điều hòa `v` sớm pha `π/2` so với `x`, `a = -ω²x`, thời gian ngắn nhất `0 → A/2` bằng `T/12`, quãng đường cực đại trong `T/3` bằng `A√3`; phân loại cực đại/cực tiểu giao thoa 2 nguồn cùng pha (`Δφ = 0`) & ngược pha (`Δφ = π`); khí lí tưởng tuân thủ `ΔU = A + Q`, đẳng áp `A = -pΔV`, đẳng tích `A = 0`; cộng hưởng RLC `f₀ = 1/(2π√(LC))` có chốt chặn an toàn khi `R → 0` hoặc `f → 0`; phóng xạ `N(T) = N₀/2`, `N(3T) = N₀/8`.
- **`chemistryEngine`:** Chuẩn độ `0,1M HCl + 0,1M NaOH` đạt đúng `pH = 7,00` tại điểm tương đương; acid yếu `CH3COOH (pKa = 4,76) + NaOH` đạt `pH = 4,76` tại nửa tương đương và `pH ≈ 8,73 > 7` tại tương đương (không vọt `NaN`/`log10(0)`); xúc tác làm giảm `E_a` nhưng giữ nguyên `ΔrH°` và vị trí cân bằng; pin Galvani `Zn–Cu` cho `E°_pin = +1,10 V`, electron đi `Zn → Cu`; điện phân Faraday `CuSO4` (`I = 1,93 A, t = 1000 s`) thu được `0,64 g Cu`, thể tích khí dùng chuẩn `24,79 L/mol` (ĐKC); phổ IR/MS khớp dải sóng SGK.
- **`logicDataEngine`:** Định lý Bayes tổng nhánh `= 1`, chặn chia `0` khi `P(B) = 0`; tứ phân vị ghép nhóm khớp công thức SGK Toán 12; biểu đồ Venn 3 tập hợp phát hiện và cảnh báo miền giao âm bất hợp lệ; bảng chân trị `P ⇒ Q` tương đương `¬Q ⇒ ¬P` và khác mệnh đề đảo `Q ⇒ P`; phân biệt `20% → 25%` là **`+5 điểm %`** nhưng tăng **`+25%` tương đối**.

### 2.2. Danh sách lỗi thật đã phát hiện & đã vá trong 5 Engines, 16 Labs & Casio Drawer
1. **`chemistryEngine.ts`:** Thay thế công thức xấp xỉ rời rạc quanh điểm tương đương bằng nghiệm phương trình cân bằng điện tích chính xác (bậc hai cho mạnh–mạnh, chia đôi 60 bước cho yếu–mạnh) giúp đường cong chuẩn độ liên tục mượt tuyệt đối; cân bằng hệ số nguyên tối giản bằng `BCNN (lcm)` cho phương trình tổng hợp pin Galvani (VD: `Fe–Ag⁺`); cập nhật tên IUPAC (`Ethanoic acid`, `Propanone`) và dải `O–H` alcohol `3200–3550 cm⁻¹`.
2. **`calculusEngine.ts` & `CalculusGhepTrucLab.jsx`:** Nâng cấp tìm cực trị & tương giao bằng chia đôi 24 bước giúp thanh trượt `y = m` chạm đúng `y_CĐ, y_CT` trả về chính xác 2 nghiệm; sửa lỗi đếm trùng giao điểm tại đỉnh ghép trục; vẽ đường tiệm cận đứng `x = 1` rõ ràng và tắt miền tô diện tích khi tích phân phân kỳ qua tiệm cận.
3. **`geometry3DEngine.ts` & `Geometry3DStudioLab.jsx`:** Bỏ ngưỡng làm tròn sớm khiến tam giác nhỏ mất chính xác pháp tuyến; khóa thanh trượt chiều cao `h` khi đang ở preset hình lập phương `cube-oxyz` (`h = a`); sửa ghi chú khoảng cách hai đường chéo nhau `d(AC', BD) = a/√6`.
4. **`physicsEngine.ts`, `PhysicsOscillationWaveLab.jsx` & `PhysicsEmNuclearLab.jsx`:** Bổ sung hàm `computeShmMaxMinDistance`; chặn tràn `Infinity` cho tỉ số hạt nhân con/mẹ `N_con/N_mẹ` ở thời gian lớn (`>9999`); tự động kẹp `timeT`/`elapsed` khi giảm chu kỳ `T` hoặc `T₁/₂`; sửa vòng lặp hypebol ngược pha bị thiếu nhánh biên âm; sửa tỉ lệ vẽ giản đồ vectơ Fresnel RLC không tràn khung SVG.
5. **`logicDataEngine.ts` & `TsaLogicVennLab.jsx`:** Bổ sung cờ `isValid` và hộp cảnh báo đỏ khi người dùng kéo số phần tử tập con vượt tổng hợp lý (miền Venn âm).
6. **`CasioQuickDrawer.jsx` & `CasioMasterLab.jsx`:** Sửa chuỗi phím **sai trên máy thật**: trên `fx-580VN X`, chế độ Verify là `MENU → C` (hoặc `SHIFT + [x]`), không phải `MENU → 4` (vốn là Base-N); bổ sung quy tắc bước nhảy TABLE `÷44` (1 hàm, tắt `g(x)`) vs `÷29` (2 hàm); sửa đường dẫn phân tích thừa số nguyên tố trên `fx-880BTG` thành `FORMAT → Prime Factor`; thêm tìm kiếm không dấu tiếng Việt; render công thức câu hỏi Micro-check bằng `MathMarkdown` trong `LabShell.jsx`.
7. **`LanguageErrorSurgeonLab.jsx`:** Sửa lỗi chính tả tự mâu thuẫn trong thẻ từ vựng `sáng lạn (≠ xán lạn)` → **`xán lạn (≠ sáng lạn)`** (trong tiếng Việt chuẩn, *xán lạn* mới là từ đúng!).
8. **`ReadingSplitStudioLab.jsx`:** Nâng cấp thành bố cục Split-Screen 50/50 thực thụ (`lg:grid-cols-2`) với cuộn dọc độc lập, văn bản 6 câu đánh số chuẩn, bút tô 3 màu và nút **"Nhảy tới dẫn chứng [Câu X] →"** tự cuộn đến đúng câu dẫn chứng.
9. **Khởi tạo Deep-Link `?preset=...` đồng bộ:** Sửa lỗi các Lab (`ProbStatsBayesLab`, `PhysicsEmNuclearLab`, `ChemElectrochemLab`, `ChemOrganicSpectraLab`, `TsaDataChartLab`, `TsaLogicVennLab`) không nạp thông số của `initialPreset` ở lần mở đầu tiên từ bài học hoặc báo cáo sau thi.
10. **`ErrorAutopsyPacerLab.jsx`:** Tự đảo `textAnchor="end"` cho nhãn điểm nằm sát lề phải biểu đồ tốc độ × lỗi (`x > 390`) tránh cắt chữ.

### 2.3. Bảng Chấm Điểm Trung Thực 16 Phòng Lab (Hạng A / B / C sau nâng cấp)

| # | Mã Lab (`id`) | Phân môn | Hạng | Đánh giá kỹ thuật & sư phạm sau kiểm thử |
| :-: | :--- | :--- | :-: | :--- |
| 1 | `geometry-3d` | Toán | **A** | Xoay 3D mượt (`touch-action: none`), tự đổi nét đứt cạnh khuất theo góc nhìn, đủ `V`, `d(A,(P))`, góc đường–mặt, xuất lệnh GeoGebra chuẩn. |
| 2 | `calculus-ghep-truc` | Toán | **A** | Vẽ chính xác bậc 3, trùng phương, phân thức tiệm cận xiên, đếm nghiệm `y = m` chuẩn tại tiếp điểm và dựng bảng biến thiên Ghép trục 3 tầng tự động. |
| 3 | `prob-stats-bayes` | Toán | **A** | Sơ đồ cây Bayes trực quan + Histogram/Boxplot mẫu ghép nhóm đúng công thức `Q₁, Q₂, Q₃, IQR, σ` GDPT 2018. |
| 4 | `casio-master` | Toán | **A** | Đối chiếu song song `fx-880BTG` và `fx-580VN X` đã hiệu đính chính xác từng phím vật lý. |
| 5 | `physics-oscillation-wave` | Vật lí | **A** | Đồng bộ vòng tròn Fresnel với `x(t), v(t), a(t)` và bản đồ vân giao thoa 2 nguồn cùng/ngược pha sắc nét. |
| 6 | `physics-thermal-gas` | Vật lí | **A** | Chuẩn dấu `ΔU = A + Q` GDPT 2018 trên cả 4 quá trình đẳng + đồ thị chuyển thể `T(Q)`. |
| 7 | `physics-em-nuclear` | Vật lí | **A** | Giản đồ pha RLC cộng hưởng + đường cong phân rã phóng xạ `N(t)` an toàn ở mọi cực trị thanh trượt. |
| 8 | `chem-ph-equilibrium` | Hóa học | **A** | Đường cong chuẩn độ giải phương trình cân bằng điện tích chính xác + đồ thị thế năng Le Chatelier phân biệt rõ vai trò xúc tác. |
| 9 | `chem-electrochem` | Hóa học | **A** | Pin Galvani cân bằng đúng hệ số electron + bình điện phân Faraday chuẩn `24,79 L/mol` (ĐKC). |
| 10 | `chem-organic-spectra` | Hóa học | **A-** | Tra cứu & khớp đỉnh phổ IR + mảnh `M⁺` phổ MS chuẩn IUPAC GDPT 2018 (có thể mở rộng thêm tập chất ở phiên bản sau). |
| 11 | `reading-split-studio` | Ngữ văn | **A** | Bố cục 50/50 cuộn độc lập, tô sáng 3 màu, tìm từ không dấu và nhảy thẳng tới câu dẫn chứng. |
| 12 | `language-error-surgeon` | Ngữ văn | **A-** | Giải phẫu lỗi câu + tra cứu nhanh 100 cặp từ Hán Việt dễ nhầm (đã vá chính tả *xán lạn*). |
| 13 | `tsa-data-chart-lab` | KHTN/TSA | **A** | Minh họa trực quan bẫy `%` vs `điểm %`, thang logarit và bẫy trục tung cắt gốc. |
| 14 | `tsa-logic-venn` | KHTN/TSA | **A** | Biểu đồ Venn 3 tập hợp có kiểm tra miền âm + bảng chân trị mệnh đề kéo theo / đảo / phản đảo. |
| 15 | `history-sync-matrix` | Lịch sử | **B+** | Trục đồng đại Việt Nam – Thế giới trực quan, lọc tốt các mốc bẫy thời gian; thiên về đối chiếu sử liệu hơn là mô phỏng số. |
| 16 | `error-autopsy-pacer` | Chiến thuật | **A-** | Phân loại ma trận Tốc độ × Độ chính xác từ dữ liệu lỗi thật của học sinh và mô phỏng nhịp 90s/câu. |

---

## 3. Hệ Thống Mới: "Từ Khóa Nhận Diện Đề → Dạng Bài" (`problemSignals`) (Phase 3)

### 3.1. Kho tri thức `src/data/problemSignals.ts` (**107 mẫu tín hiệu — 0 liên kết hỏng**)
- **Phân bổ theo 6 lĩnh vực:**
  - Toán học (`toan`): **30** dạng bài
  - Vật lí (`vat_li` / `ly`): **20** dạng bài
  - Hóa học (`hoa_hoc` / `hoa`): **20** dạng bài
  - Ngữ văn & Đọc hiểu (`ngu_van` / `van`): **15** dạng bài
  - KHTN / Tư duy Khoa học TSA (`khtn_tsa` / `tsa`): **12** dạng bài
  - Lịch sử (`lich_su` / `su`): **10** dạng bài
- **Kiểm định liên kết tự động:** **0 trùng ID**, **0 thiếu trường bắt buộc**, **0 `linkedLessonId` hỏng** (100% trỏ tới đúng 166 bài học thật), **0 `linkedLabId` hỏng**, **0 `linkedLabPreset` hỏng** (100% khớp preset thật trong `registry.js`).

### 3.2. Làm giàu Metadata Kho đề Đấu trường (`examSignalEnricher.ts`)
- Chỉ gắn nhãn khi thân câu hỏi chứa cụm từ tín hiệu xác thực (loại bỏ từ chung gây nhiễu qua danh sách chặn `GENERIC_MATCH_STOPLIST`, không đoán mò theo bài học).
- **Tỷ lệ gắn nhãn chính xác:** **133 / 322 câu hỏi Arena (41,3%)** được gắn tự động `problemType`, `signalIds[]`, `triggerPhrases[]` và bổ sung `coreLogic` / `trapWarning` chuẩn xác mà không ghi đè nội dung biên tập sẵn có.

### 3.3. Bốn điểm chạm giao diện + `Ctrl+K`
1. **Tra cứu ngược "Từ khóa & Dạng bài" (`#/learn/signals` + nút tắt thanh bên):** Tìm kiếm tiếng Việt không dấu hoặc dán nguyên câu đề (VD: `co dung 2 nghiem`, `dang nhiet`, `diem tuong duong`, `tang them diem phan tram`, `phan dao`, `ngoai tru`, `nguyen nhan sau xa`) trả về tức thì Dạng bài → Bước 1 (5–10s) → Công thức/Casio → Phân biệt dạng dễ nhầm → Bẫy kinh điển → Nút mở Bài học & Lab đúng Preset.
2. **Luyện Bắt Dạng Bài 15s (`#/learn/signals?mode=drill`):** Đồng hồ đếm ngược 15 giây/câu với 4 phương án nhiễu cùng môn (ưu tiên cặp dạng dễ nhầm), tô sáng cụm từ khóa ngay sau khi chọn và tự động đẩy câu bắt nhầm/hết giờ vào **Trạm vá lỗ hổng (`errorLog`)**.
3. **Tô sáng từ khóa trực tiếp trong Bài học (`LessonView.jsx`):** Nút bật/tắt **"Hiện từ khóa nhận diện dạng bài"** chỉ gạch chân trên nút văn bản thuần của `MathMarkdown` (tuyệt đối không chạm vào cây DOM `.katex`), nhấn vào mở thẻ Popover tóm tắt Bước 1, Dễ nhầm, Bẫy và nút Mở Lab.
4. **Dải phân tích tín hiệu sau khi nộp bài (`QuestionRenderer.jsx`):** Tuân thủ nghiêm ngặt quy tắc **0 gợi ý lộ đáp án trong lúc đang bấm giờ thi** (`showSolution === false`); ngay khi nộp bài hoặc xem giải chi tiết, tự động tô sáng `triggerPhrases` trên đề và hiện thẻ Dạng bài + Bước 1 + Dễ nhầm + liên kết Mở thẻ Từ khóa / Bài học / Lab Preset.
5. **Bảng lệnh `Ctrl+K` (`CommandPalette.jsx`):** Đánh chỉ mục toàn bộ 107 mẫu tín hiệu và chế độ Luyện Bắt Dạng 15s dưới nhóm **`Dạng bài & Từ khóa`**.
