export const CASIO_CORE_COMPARISON = [
  {
    feature: 'Mở ứng dụng (Tính toán, Bảng, PT, Vectơ...)',
    keys580: ['MENU', '1..9 / A..C'],
    keys880: ['HOME', '▲▼◄►', 'OK'],
    note: '580 bấm phím số nhanh; 880 duyệt App bằng mũi tên + OK/EXE.',
  },
  {
    feature: 'Đổi phân số ↔ số thập phân (2/5 ↔ 0.4)',
    keys580: ['S⇔D'],
    keys880: ['FORMAT', 'Decimal', 'OK'],
    note: 'Trên 880BTG phím S⇔D được thay bằng FORMAT (hoặc SHIFT + EXE để ra thập phân ngay!).',
  },
  {
    feature: 'Mở menu hàm nâng cao (Vectơ, Ma trận, Thống kê...)',
    keys580: ['OPTN'],
    keys880: ['CATALOG', 'hoặc', 'TOOLS'],
    note: '880 tách rõ CATALOG (chèn công thức/hằng số/đổi đơn vị) và TOOLS (cấu hình/tính toán trong App).',
  },
  {
    feature: 'Lưu kết quả vào biến nhớ A, B, C...',
    keys580: ['STO', 'A'],
    keys880: ['VARIABLE', 'Chọn A', 'EXE'],
    note: 'Gọi lại biến A trên 580 dùng ALPHA + A; trên 880 bấm VARIABLE hoặc SHIFT + chữ.',
  },
  {
    feature: 'Đổi đơn vị góc Deg ↔ Rad (Cực kỳ quan trọng!)',
    keys580: ['SHIFT', 'MENU', '2', '2'],
    keys880: ['SETTINGS', 'Calc Settings', 'Angle Unit', 'Radian'],
    note: 'Toàn bộ tích phân, đạo hàm, giới hạn lượng giác BẮT BUỘC để Radian (chữ R trên màn hình).',
  },
];

export const CASIO_MODULES = [
  {
    id: 'casio-01',
    number: '01',
    badge: 'Nền tảng • 580 vs 880',
    title: 'Chuyển đổi thao tác cốt lõi fx-580VN X ↔ fx-880BTG',
    summary:
      'Làm chủ bản đồ phím mới trên fx-880BTG so với fx-580VN X: HOME, CATALOG, TOOLS, FORMAT, VARIABLE và đổi nhanh Deg/Rad tránh mất điểm oan.',
    tips: [
      'Trên **fx-880BTG**, muốn ra ngay kết quả thập phân thay cho phân số/căn thức, bấm trực tiếp `SHIFT` + `EXE` (nhanh hơn mở `FORMAT`).',
      'Luôn kiểm tra ký hiệu **`D`** hoặc **`R`** trên thanh trạng thái trước khi bấm Lượng giác, Đạo hàm, Tích phân hoặc Vật lí dao động/sóng.',
      'Phím `x` chuyên dụng: 580 dùng phím `x` góc trên; 880 dùng phím `x` ngay dưới `SHIFT`/`ALPHA` (hoặc `VARIABLE`).',
    ],
    workflows: [
      {
        label: 'Đổi đơn vị góc sang Radian (R) & Lưu kết quả vào biến A',
        keys580: ['SHIFT', 'MENU', '2', '2', '→', 'STO', 'A'],
        keys880: ['SETTINGS', 'Calc Settings', 'Angle Unit', 'Radian', '→', 'VARIABLE', 'A'],
      },
    ],
    practice: {
      prompt:
        'Thực hành đổi góc & lưu biến: Chuyển máy sang **Radian (R)**, tính $\\sin\\left(\\frac{\\pi}{6}\\right) + \\cos\\left(\\frac{\\pi}{3}\\right)$ rồi gán vào biến `A`. Tiếp tục tính $A^2 + 3A$. Kết quả bằng bao nhiêu?',
      accepted: ['4'],
      placeholder: 'Nhập đáp số (vd: 4)...',
      steps580: ['SHIFT', 'MENU', '2', '2', 'sin', 'π', '÷', '6', ')', '+', 'cos', 'π', '÷', '3', ')', 'STO', 'A', 'ALPHA', 'A', 'x²', '+', '3', 'ALPHA', 'A', '='],
      steps880: ['SETTINGS', 'Angle: Radian', 'sin', 'π', '÷', '6', ')', '+', 'cos', 'π', '÷', '3', ')', 'EXE', 'VARIABLE', 'Store → A', 'VARIABLE', 'A', 'x²', '+', '3', 'A', 'EXE'],
      explanation: '$\\sin(\\pi/6) = 0{,}5$, $\\cos(\\pi/3) = 0{,}5 \\Rightarrow A = 1$. Khi đó $A^2 + 3A = 1 + 3 = 4$. (Nếu quên chuyển Radian mà để Độ sẽ ra kết quả sai!).',
    },
  },
  {
    id: 'casio-02',
    number: '02',
    badge: 'Vũ khí số 1 • TABLE',
    title: 'Kỹ thuật TABLE (Quét bảng giá trị 30 giây)',
    summary:
      'Mẹo chia bước nhảy tối ưu Step = (End − Start)/44 trên 580 và 45 dòng / Spreadsheet trên 880 để tìm GTLN–GTNN, cực trị, đơn điệu, số nghiệm PT và tiệm cận.',
    tips: [
      '**Công thức vàng chia Step:** Trên 580VN X (chỉ tính 1 hàm $f(x)$ — tắt $g(x)$ ở `SHIFT MENU → Table → f(x)` để được tối đa **45 dòng**): luôn đặt $\\text{Step} = \\frac{\\text{End} - \\text{Start}}{44}$.',
      '**Tìm tiệm cận đứng / ngang:** Cho $x = 10^9$ và $x = -10^9$ (hoặc quét đến $10^6$) để đọc tiệm cận ngang $y = L$; quét quanh nghiệm mẫu $x_0 \\pm 10^{-4}$ để kiểm tra tiệm cận đứng.',
      '**Tìm số nghiệm PT $f(x) = 0$:** Quét $f(x)$ trên khoảng đề cho, đếm số lần $f(x)$ đổi dấu (từ âm sang dương hoặc ngược lại) hoặc chạm $0$.',
    ],
    workflows: [
      {
        label: 'Mở Table & Quét 1 hàm trên [Start; End]',
        keys580: ['MENU', '8', 'Nhập f(x)', '=', 'Start', '=', 'End', '=', '(End-Start)÷44', '='],
        keys880: ['HOME', 'Table', 'OK', 'TOOLS', 'Define f(x)', 'EXE', 'Table Range', 'EXE'],
      },
    ],
    practice: {
      prompt:
        'Dùng `TABLE` quét hàm $f(x) = x^3 - 3x^2 - 9x + 5$ trên đoạn $[-2; 4]$ với $\\text{Step} = \\frac{4 - (-2)}{44} = \\frac{6}{44}$ (hoặc $\\text{Step} = 0{,}5$ vì cực trị nguyên). Giá trị lớn nhất của $f(x)$ trên $[-2; 4]$ bằng bao nhiêu?',
      accepted: ['10'],
      placeholder: 'Nhập GTLN...',
      steps580: ['MENU', '8', 'x³', '-', '3x²', '-', '9x', '+', '5', '=', '-2', '=', '4', '=', '0.5', '='],
      steps880: ['HOME', 'Table', 'TOOLS', 'Define f(x)', 'x³-3x²-9x+5', 'Table Range: -2..4, Step 0.5', 'EXE'],
      explanation: 'Quét bảng thấy tại $x = -1$, $f(-1) = -1 - 3 + 9 + 5 = 10$ (cực đại). Tại $x = 3$, $f(3) = -22$; tại $x = 4$, $f(4) = -15$; tại $x = -2$, $f(-2) = 3$. Vậy $\\max = 10$.',
    },
  },
  {
    id: 'casio-03',
    number: '03',
    badge: 'SOLVE • CALC • Giới hạn',
    title: 'Kỹ thuật SOLVE, CALC, Cô lập m & Giới hạn',
    summary:
      'Dò nghiệm phương trình mũ – lôgarit – lượng giác, cô lập tham số m bằng TABLE, thử đáp án ngược và bấm nhanh Giới hạn trong 5 giây.',
    tips: [
      '**Tính $\\lim_{x\\to a^\\pm} f(x)$:** Nhập $f(x)$, bấm `CALC` tại $a + 10^{-6}$ (giới hạn phải) hoặc $a - 10^{-6}$ (giới hạn trái).',
      '**Tính $\\lim_{x\\to \\pm\\infty} f(x)$:** Bấm `CALC` tại $x = 10^9$ (hoặc $-10^9$). Nếu kết quả ra dạng $10^{-8}$ thì giới hạn bằng $0$; ra $10^{12}$ thì là $\\pm\\infty$.',
      '**Cô lập tham số $m$:** Đưa PT về dạng $m = g(x)$ rồi dùng `TABLE` quét $g(x)$ trên khoảng yêu cầu để vẽ nhanh bảng biến thiên của $g(x)$.',
    ],
    workflows: [
      {
        label: 'Dò nghiệm PT f(x) = 0 bằng SHIFT SOLVE & Tính giới hạn bằng CALC',
        keys580: ['Nhập f(x)=0', 'SHIFT', 'CALC', 'Nhập x₀', '=', '→', 'CALC', 'a+10⁻⁶', '='],
        keys880: ['HOME', 'Equation', 'Solver', 'Nhập f(x)=0', 'EXE', '→', 'Calculate', 'CATALOG', 'CALC'],
      },
    ],
    practice: {
      prompt:
        'Dùng kỹ thuật `CALC` tại $x = 2 + 10^{-6}$ (hoặc $2{,}000001$) để tính nhanh giới hạn $L = \\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$. Nhập giá trị của $L$:',
      accepted: ['4'],
      placeholder: 'Nhập giá trị giới hạn L...',
      steps580: ['(', 'x²', '-', '4', ')', '÷', '(', 'x', '-', '2', ')', 'CALC', '2.000001', '='],
      steps880: ['HOME', 'Calculate', '(', 'x²-4', ')', '÷', '(', 'x-2', ')', 'TOOLS', 'CALC', '2.000001', 'EXE'],
      explanation: 'Máy trả về $4{,}000001 \\Rightarrow L = 4$. (Giải tay: $\\frac{(x-2)(x+2)}{x-2} = x+2 \\to 4$).',
    },
  },
  {
    id: 'casio-04',
    number: '04',
    badge: 'Đạo hàm • Tích phân',
    title: 'Kỹ thuật Đạo hàm (d/dx) & Tích phân (∫)',
    summary:
      'Kiểm tra nguyên hàm đúng/sai tại x = 2.3; tính diện tích, thể tích tròn xoay; gán kết quả tích phân vào biến A để tìm ẩn nguyên a, b, c cho câu điền đáp án HSA.',
    tips: [
      '**Kiểm tra nguyên hàm $F(x)$ của $f(x)$:** Tính $\\left.\\frac{d}{dx}[F(x)]\\right|_{x=2{,}3} - f(2{,}3)$. Nếu kết quả $\\approx 0$ (cỡ $10^{-9}$) thì $F(x)$ đúng!',
      '**Tìm ẩn nguyên $a, b$ trong $I = a + b\\ln 2$ (câu điền số HSA):** Bấm tích phân gán vào biến `A`. Nếu có 2 ẩn $a, b$ với $I = a + b\\ln 2$, rút $a = A - b\\ln 2$, vào `TABLE` nhập $f(X) = A - X\\ln 2$, quét $X$ nguyên từ $-10$ đến $10$, thấy dòng nào $f(X)$ ra **số nguyên** thì chốt ngay $(a; b)$!',
    ],
    workflows: [
      {
        label: 'Tính tích phân & Gán vào biến A để quét TABLE tìm a, b',
        keys580: ['∫', 'Nhập f(x)', 'Cận dưới', 'Cận trên', 'STO', 'A', '→', 'MENU', '8'],
        keys880: ['CATALOG', '∫', 'Nhập f(x)', 'Cận', 'EXE', 'VARIABLE', 'Store → A', '→', 'HOME', 'Table'],
      },
    ],
    practice: {
      prompt:
        'Biết $\\int_1^2 \\frac{2x + 1}{x}\\,dx = a + b\\ln 2$ với $a, b \\in \\mathbb{Z}$. Dùng máy tính bấm tích phân lưu vào `A`, rồi quét `TABLE` hàm $f(X) = A - X\\ln 2$ (với $X$ nguyên) để tìm $a$ và $b$. Tính giá trị $a + b$:',
      accepted: ['3'],
      placeholder: 'Nhập a + b...',
      steps580: ['∫', '(2x+1)÷x', '1', '2', 'STO', 'A', 'MENU', '8', 'ALPHA', 'A', '-', 'x', 'ln', '2', ')', '=', '-5', '=', '5', '=', '1', '='],
      steps880: ['CATALOG', '∫', '(2x+1)÷x', '1..2', 'EXE', 'VARIABLE', 'A', 'HOME', 'Table', 'A - x*ln(2)', 'Range -5..5 Step 1', 'EXE'],
      explanation: 'Quét bảng thấy tại $X = 1$ ($b = 1$), $f(1) = 2$ (nguyên $\\Rightarrow a = 2$). Kiểm tra: $\\int_1^2 (2 + 1/x)\\,dx = 2 + \\ln 2$. Vậy $a + b = 2 + 1 = 3$.',
    },
  },
  {
    id: 'casio-05',
    number: '05',
    badge: 'Oxyz 3D • Vector',
    title: 'Kỹ thuật Vectơ & Tọa độ Oxyz (Không gian 3D)',
    summary:
      'Nhập nhanh VctA, VctB, VctC; bấm tích vô hướng, tích có hướng tìm vectơ pháp tuyến, góc giữa 2 vectơ, khoảng cách điểm – mặt phẳng và thể tích tứ diện.',
    tips: [
      '**Tích có hướng $[\\vec{u}, \\vec{v}]$:** Trên 580VN X và 880BTG, chỉ cần gõ `VctA × VctB` (dấu nhân bình thường `×`) là máy tự tính tích có hướng!',
      '**Tích vô hướng $\\vec{u}\\cdot\\vec{v}$:** Gọi `DotP(VctA, VctB)` trong `OPTN` (580) hoặc `CATALOG → Vector` (880).',
      '**Thể tích tứ diện $ABCD$:** $V = \\frac{1}{6}\\left|[\\overrightarrow{AB}, \\overrightarrow{AC}]\\cdot \\overrightarrow{AD}\\right|$ — bấm gọn một dòng `Abs(DotP(VctA × VctB, VctC)) ÷ 6`.',
    ],
    workflows: [
      {
        label: 'Mở Vector App, nhập VctA & VctB, tính tích có hướng',
        keys580: ['MENU', '5', '1', '3', 'Nhập tọa độ', 'OPTN', '3', '×', 'OPTN', '4', '='],
        keys880: ['HOME', 'Vector', 'OK', 'TOOLS', 'VctA (3D)', 'CATALOG', 'Vector', 'VctA × VctB', 'EXE'],
      },
    ],
    practice: {
      prompt:
        'Cho $\\vec{u} = (1; 2; -1)$ và $\\vec{v} = (2; -1; 3)$. Dùng chế độ Vector bấm tích có hướng $\\vec{n} = [\\vec{u}, \\vec{v}]$ rồi tính độ dài $|\\vec{n}| = \\text{Abs}(\\text{VctA} \\times \\text{VctB})$ (hoặc tính $\\text{VctA} \\times \\text{VctB}$ rồi cộng 3 tọa độ). Tổng 3 tọa độ $x + y + z$ của $\\vec{n}$ bằng bao nhiêu?',
      accepted: ['-5'],
      placeholder: 'Nhập x + y + z...',
      steps580: ['MENU', '5', '1', '3', '1,2,-1', 'OPTN', '1', '2', '3', '2,-1,3', 'OPTN', '3', '×', 'OPTN', '4', '='],
      steps880: ['HOME', 'Vector', 'VctA: 1,2,-1', 'VctB: 2,-1,3', 'CATALOG', 'VctA × VctB', 'EXE'],
      explanation: '$[\\vec{u}, \\vec{v}] = (2\\cdot 3 - (-1)(-1);\\ (-1)\\cdot 2 - 1\\cdot 3;\\ 1\\cdot(-1) - 2\\cdot 2) = (5; -5; -5)$. Tổng $5 + (-5) + (-5) = -5$.',
    },
  },
  {
    id: 'casio-06',
    number: '06',
    badge: 'GDPT 2018 • Thống kê',
    title: 'Thống kê Mẫu số liệu ghép nhóm (Frequency: ON)',
    summary:
      'Hướng dẫn bật cột Tần số (Frequency: ON) trên cả 580 và 880, nhập giá trị đại diện xᵢ và tần số nᵢ để máy xuất ngay x̄, σ², σ và Tứ phân vị Q₁, Q₂, Q₃.',
    tips: [
      '**Mặc định máy tính TẮT cột Tần số (`Freq`)**, nên bắt buộc phải vào Settings/Setup để bật `Frequency: ON` trước khi nhập bảng ghép nhóm.',
      'Với mỗi nhóm $[a_i; b_i)$ có tần số $n_i$, nhập vào cột `x` giá trị đại diện $x_i = \\frac{a_i + b_i}{2}$ và vào cột `Freq` giá trị $n_i$.',
      'Đọc đúng ký hiệu chuẩn trên máy: $\\bar{x}$ (số trung bình), $\\sigma^2_x$ (phương sai), $\\sigma_x$ (độ lệch chuẩn), $Q_1, \\text{Med} (Q_2), Q_3$.',
    ],
    workflows: [
      {
        label: 'Bật cột Tần số (Frequency: ON) & Xem 1-Var Results',
        keys580: ['SHIFT', 'MENU', '▼', '3 (Statistics)', '1 (On)', '→', 'MENU', '6', '1', 'OPTN', '2'],
        keys880: ['HOME', 'Statistics', '1-Variable', 'TOOLS', 'Frequency: On', 'Nhập x, Freq', 'EXE', '1-Var Results'],
      },
    ],
    practice: {
      prompt:
        'Bật `Frequency: ON`, nhập mẫu số liệu: $x_1 = 5$ ($n_1 = 2$), $x_2 = 7$ ($n_2 = 5$), $x_3 = 9$ ($n_3 = 3$). Xem kết quả `1-Var` trên máy: Số trung bình $\\bar{x}$ bằng bao nhiêu?',
      accepted: ['7,2', '7.2'],
      placeholder: 'Nhập x̄ (vd: 7.2)...',
      steps580: ['SHIFT', 'MENU', '▼', '3', '1', 'MENU', '6', '1', 'Nhập 5,7,9 & Freq 2,5,3', 'OPTN', '2'],
      steps880: ['HOME', 'Statistics', '1-Variable', 'TOOLS', 'Frequency: On', 'Nhập x & Freq', 'EXE', '1-Var Results'],
      explanation: '$\\bar{x} = \\frac{5\\cdot 2 + 7\\cdot 5 + 9\\cdot 3}{2 + 5 + 3} = \\frac{72}{10} = 7{,}2$. Máy cũng xuất ngay $\\sigma^2 = 1{,}96$ và $\\sigma = 1{,}4$.',
    },
  },
  {
    id: 'casio-07',
    number: '07',
    badge: 'Số học • Dãy số TSA',
    title: 'Số học & Dãy số truy hồi cho TSA (Ans & Spreadsheet)',
    summary:
      'Dùng phím chia có dư ÷R, phân tích thừa số nguyên tố FACT, GCD/LCM, bấm dãy truy hồi uₙ₊₁ = f(uₙ) bằng Ans (580) và Spreadsheet độc quyền (880).',
    tips: [
      '**Tìm số dư `÷R`:** Trên 580 bấm `ALPHA` + `÷R`; trên 880 vào `CATALOG → Numeric Calc → Remainder`.',
      '**Phân tích thừa số nguyên tố `FACT`:** Bấm số rồi `=` (`EXE`), sau đó `SHIFT` + `FACT` (580) hoặc `FORMAT → Prime Factor` (880).',
      '**Dãy truy hồi $u_{n+1} = 2u_n + 1$ ($u_1 = 1$) trên 580:** Bấm `1 =` (gán $u_1$ vào `Ans`), rồi nhập `2 × Ans + 1` và bấm `=` liên tiếp để đếm $u_2, u_3, u_4\\dots$',
      '**Độc quyền fx-880BTG (`Spreadsheet`):** Nhập $u_1$ vào ô `A1`, nhập công thức `=2*A1+1` vào ô `A2`, dùng `TOOLS → Fill Formula` kéo xuống `A45` để xem trọn 45 số hạng cùng lúc!',
    ],
    workflows: [
      {
        label: 'Dãy truy hồi bằng Ans (580) vs Spreadsheet (880)',
        keys580: ['u₁', '=', 'Nhập f(Ans)', '=', '=', '...'],
        keys880: ['HOME', 'Spreadsheet', 'A1 = u₁', 'A2 = f(A1)', 'TOOLS', 'Fill Formula', 'A2:A45'],
      },
    ],
    practice: {
      prompt:
        'Cho dãy số $u_1 = 2$ và $u_{n+1} = 3u_n - 1$ với $n \\ge 1$. Dùng phím `Ans` (580) hoặc `Spreadsheet` (880) để tính nhanh số hạng $u_5$. Nhập giá trị của $u_5$:',
      accepted: ['122'],
      placeholder: 'Nhập u₅...',
      steps580: ['2', '=', '3', 'Ans', '-', '1', '=', '(= 4 lần cho u₂..u₅)'],
      steps880: ['HOME', 'Spreadsheet', 'A1: 2', 'A2: =3*A1-1', 'Fill Formula A2:A5', 'EXE'],
      explanation: '$u_1 = 2 \\to u_2 = 5 \\to u_3 = 14 \\to u_4 = 41 \\to u_5 = 122$.',
    },
  },
  {
    id: 'casio-08',
    number: '08',
    badge: 'Lí – Hóa • 5 Lỗi Chết Người',
    title: 'Bấm nhanh Vật lí – Hóa học & 5 Lỗi Bấm Máy Chết Người',
    summary:
      'Giải hệ bảo toàn mol/electron 3–4 ẩn (Equation), gọi hằng số CONST & đổi đơn vị CONV có sẵn trong máy, cùng 5 lỗi bấm máy khiến sĩ tử mất điểm oan.',
    tips: [
      '**Giải hệ bảo toàn Hóa học 3–4 ẩn:** Dùng `MENU 9 → 1 → 3/4` (580) hoặc `HOME → Equation → Simul Equation → 3/4 Unknowns` (880) để giải thẳng hệ bảo toàn khối lượng – bảo toàn mol e – bảo toàn điện tích.',
      '**Hằng số Vật lí (`CONST`) & Đổi đơn vị (`CONV`):** 580 dùng `SHIFT 7` (CONST) và `SHIFT 8` (CONV); 880 vào `CATALOG → Scientific Const / Unit Conversion` để gọi nhanh $h, c, e, N_A, R, k$ và đổi $\\text{eV} \\leftrightarrow \\text{J}$, $\\text{atm} \\leftrightarrow \\text{Pa}$.',
      '**5 Lỗi bấm máy chết người:** (1) Quên chuyển `Rad` khi bấm tích phân/đạo hàm lượng giác; (2) Bấm `SOLVE` phương trình có mẫu số hoặc nghiệm kép bị tràn/lặp vô hạn; (3) Làm tròn kết quả trung gian quá sớm (nên dùng biến nhớ `A, B, C` giữ full 10 chữ số); (4) Quên bật `Frequency: ON` khi bấm thống kê ghép nhóm; (5) Chia `Step` trong `TABLE` quá lớn nên nhảy qua mất cực trị hoặc khoảng đổi dấu hẹp.',
    ],
    workflows: [
      {
        label: 'Giải hệ 3 ẩn Hóa học & Gọi hằng số CONST',
        keys580: ['MENU', '9', '1', '3', '→', 'SHIFT', '7 (CONST)'],
        keys880: ['HOME', 'Equation', 'Simul Equation', '3 Unknowns', '→', 'CATALOG', 'Scientific Const'],
      },
    ],
    practice: {
      prompt:
        'Thực hành giải hệ 3 ẩn (bài toán hỗn hợp kim loại): Cho hệ phương trình bảo toàn $x + y + z = 0{,}5$; $27x + 56y + 64z = 26{,}6$; $3x + 2y + 2z = 1{,}1$. Dùng chức năng giải hệ 3 ẩn trên máy để tìm $x$ (mol Al). Nhập giá trị của $x$:',
      accepted: ['0,1', '0.1'],
      placeholder: 'Nhập x (vd: 0.1)...',
      steps580: ['MENU', '9', '1', '3', 'Nhập 1, 1, 1, 0.5 / 27, 56, 64, 26.6 / 3, 2, 2, 1.1', '='],
      steps880: ['HOME', 'Equation', 'Simul Equation', '3 Unknowns', 'Nhập hệ số', 'EXE'],
      explanation: 'Máy giải ngay $x = 0{,}1$; $y = 0{,}1$; $z = 0{,}3$. (Không cần biến đổi tay!).',
    },
  },
];
