export const TSA_MATH_QUESTIONS = {
  'tsa-math-01': {
    id: 'tsa-math-01',
    type: 'single_choice',
    subject: 'toan',
    label: 'Câu 1 • Tư duy Logic (single_choice • M1)',
    prompt:
      'Cho phát biểu: *"Nếu một hàm số có đạo hàm trên $\\mathbb{R}$ và đạt cực trị tại $x_0$ thì $f\'(x_0) = 0$."* Mệnh đề nào sau đây tương đương logic với phát biểu trên?',
    options: [
      'Nếu $f\'(x_0) \\neq 0$ (và $f$ có đạo hàm trên $\\mathbb{R}$) thì hàm số không đạt cực trị tại $x_0$.',
      'Nếu $f\'(x_0) = 0$ thì hàm số chắc chắn đạt cực trị tại $x_0$.',
      'Nếu hàm số không đạt cực trị tại $x_0$ thì $f\'(x_0) \\neq 0$.',
      'Nếu hàm số không có đạo hàm tại $x_0$ thì không đạt cực trị tại $x_0$.',
    ],
    correct: 0,
    explanation:
      'Áp dụng mệnh đề phản đảo $(P \\Rightarrow Q) \\Leftrightarrow (\\overline{Q} \\Rightarrow \\overline{P})$: khi $f\'(x_0) \\neq 0$ thì $x_0$ không thể là điểm cực trị.',
  },
  'tsa-math-02': {
    id: 'tsa-math-02',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 2 • Nguyên lý Dirichlet (fill_in • M1)',
    prompt:
      'Trong một hộp kín có $10$ bi đỏ, $8$ bi xanh và $6$ bi vàng. Cần lấy ngẫu nhiên ít nhất bao nhiêu viên bi để **chắc chắn** có ít nhất $4$ viên bi cùng màu? (Chỉ điền số nguyên).',
    maxWords: 1,
    accepted: ['10'],
    explanation:
      'Trường hợp xấu nhất lấy mỗi màu $3$ viên: $3 + 3 + 3 = 9$ viên. Lấy thêm $1$ viên nữa ($10$ viên) chắc chắn có ít nhất $4$ viên cùng màu.',
  },
  'tsa-math-03': {
    id: 'tsa-math-03',
    type: 'true_false_matrix',
    subject: 'toan',
    label: 'Câu 3 • Đọc biểu đồ Box-Plot (true_false_matrix • M2)',
    prompt:
      'Khảo sát điểm thi thử TSA của 40 thí sinh thu được biểu đồ hộp râu (Box-Plot) có 5 mốc: $\\text{Min} = 42$, $Q_1 = 58$, $Q_2 = 66$, $Q_3 = 76$, $\\text{Max} = 92$. Xét tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: '1', text: 'Khoảng tứ phân vị của mẫu số liệu bằng $\\Delta_Q = 18$.', correct: true },
      { id: '2', text: 'Điểm trung bình cộng của 40 thí sinh chắc chắn bằng $66$.', correct: false },
      { id: '3', text: 'Có ít nhất $50\\%$ số thí sinh đạt điểm trong đoạn $[58;\\; 76]$.', correct: true },
      { id: '4', text: 'Theo quy tắc $1{,}5\\Delta_Q$, điểm $92$ là giá trị ngoại lệ (outlier).', correct: false },
    ],
    explanation:
      '$\\Delta_Q = 76 - 58 = 18$ (đúng). $Q_2 = 66$ là trung vị, không phải trung bình cộng (sai). Phần hộp $[Q_1; Q_3]$ chứa $50\\%$ dữ liệu (đúng). Ngưỡng trên ngoại lệ là $76 + 1{,}5 \\times 18 = 103 > 92$, nên $92$ không phải ngoại lệ (sai).',
  },
  'tsa-math-04': {
    id: 'tsa-math-04',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 4 • Dãy số truy hồi & Số học (fill_in • M2)',
    prompt:
      'Cho dãy số $(u_n)$ xác định bởi $u_1 = 2$ và $u_{n+1} = 3u_n - 4$ với mọi $n \\ge 1$. Tìm chữ số hàng đơn vị của $u_{2027}$. (Chỉ điền 1 chữ số).',
    maxWords: 1,
    accepted: ['2'],
    explanation:
      'Ta có $u_1 = 2$, $u_2 = 3(2) - 4 = 2$, $u_3 = 2$... Đây là dãy hằng $u_n = 2$ với mọi $n \\ge 1$, nên chữ số hàng đơn vị của $u_{2027}$ là $2$!',
  },
  'tsa-math-05': {
    id: 'tsa-math-05',
    type: 'drag_drop',
    subject: 'toan',
    label: 'Câu 5 • Mô hình hóa Lãi kép (drag_drop • M2)',
    prompt:
      'Kéo thả các biểu thức/giá trị đúng vào chỗ trống để hoàn thành bài toán tài chính: Một người gửi $100$ triệu đồng lãi suất $0{,}5\\%/\\text{tháng}$ (lãi kép).',
    segments: [
      'Sau $12$ tháng, tổng số tiền nhận được tính theo công thức ',
      ' triệu đồng. Nếu muốn số tiền vượt $120$ triệu đồng, cần gửi ít nhất ',
      ' tháng (biết $\\log_{1{,}005}(1{,}2) \\approx 36{,}56$).',
    ],
    wordBank: ['100·(1,005)¹²', '100·(1 + 12·0,005)', '37', '36'],
    correct: ['100·(1,005)¹²', '37'],
    explanation:
      'Lãi kép theo tháng: $T_{12} = 100(1{,}005)^{12}$. Để vượt $120$ triệu cần $n > 36{,}56 \\Rightarrow n_{\\min} = 37$ tháng.',
  },
  'tsa-math-06': {
    id: 'tsa-math-06',
    type: 'multi_choice',
    subject: 'toan',
    label: 'Câu 6 • Hàm số & Đồ thị TSA (multi_choice • M2)',
    prompt:
      'Cho hàm số $y = \\frac{2x - 1}{x + 1}$. Chọn **tất cả** các khẳng định ĐÚNG về đồ thị hàm số này:',
    options: [
      'Đồ thị có tiệm cận đứng là $x = -1$ và tiệm cận ngang là $y = 2$.',
      'Hàm số đồng biến trên từng khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$.',
      'Hàm số có $1$ điểm cực đại và $1$ điểm cực tiểu.',
      'Đồ thị cắt trục hoành tại điểm $\\left(\\frac{1}{2};\\; 0\\right)$.',
    ],
    correct: [0, 1, 3],
    explanation:
      '$y\' = \\frac{3}{(x+1)^2} > 0$ với mọi $x \\neq -1$ nên hàm đồng biến trên từng khoảng và không có cực trị. TCN $y = 2$, TCĐ $x = -1$, giao $Ox$ tại $x = 1/2$.',
  },
  'tsa-math-07': {
    id: 'tsa-math-07',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 7 • Tối ưu hóa Thực tế (fill_in • M2)',
    prompt:
      'Một tấm bìa hình chữ nhật kích thước $24\\text{ cm} \\times 15\\text{ cm}$. Cắt 4 góc 4 hình vuông bằng nhau cạnh $x$ (cm) rồi gập thành hộp không nắp. Tính giá trị $x$ (cm) để thể tích hộp đạt cực đại.',
    maxWords: 1,
    accepted: ['3'],
    explanation:
      '$V(x) = x(24-2x)(15-2x) = 4x^3 - 78x^2 + 360x$ ($0 < x < 7{,}5$). $V\'(x) = 12x^2 - 156x + 360 = 0 \\Leftrightarrow x^2 - 13x + 30 = 0 \\Rightarrow x = 3$ (nhận) hoặc $x = 10$ (loại).',
  },
  'tsa-math-08': {
    id: 'tsa-math-08',
    type: 'single_choice',
    subject: 'toan',
    label: 'Câu 8 • Quy hoạch Tuyến tính (single_choice • M2)',
    prompt:
      'Tìm giá trị lớn nhất của biểu thức $F(x; y) = 4x + 5y$ với $(x; y)$ thỏa mãn $x \\ge 0, y \\ge 0, x + y \\le 8, x + 2y \\le 10$.',
    options: ['$34$', '$32$', '$40$', '$25$'],
    correct: 0,
    explanation:
      'Các đỉnh của miền đa giác nghiệm là $(0;0), (0;5), (6;2), (8;0)$. Thay vào $F$: $F(0;5)=25$, $F(6;2)=24+10=34$, $F(8;0)=32$. Vậy $\\max F = 34$.',
  },
  'tsa-math-09': {
    id: 'tsa-math-09',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 9 • Hình học Thực tế (fill_in • M2)',
    prompt:
      'Một bể bơi hình lăng trụ đứng dài $20\\text{ m}$, rộng $8\\text{ m}$, đầu nông sâu $1\\text{ m}$ và đầu sâu dốc đều xuống $2{,}5\\text{ m}$. Khi bơm đầy nước, thể tích nước trong bể bằng bao nhiêu $\\text{m}^3$?',
    maxWords: 1,
    accepted: ['280'],
    explanation:
      'Diện tích mặt cắt dọc hình thang: $S = \\frac{1 + 2{,}5}{2} \\times 20 = 35\\text{ m}^2$. Thể tích nước $V = 35 \\times 8 = 280\\text{ m}^3$.',
  },
  'tsa-math-10': {
    id: 'tsa-math-10',
    type: 'single_choice',
    subject: 'toan',
    label: 'Câu 10 • Đếm Chia kẹo Euler (single_choice • M3)',
    prompt:
      'Có bao nhiêu cách chia $10$ suất học bổng giống nhau cho $4$ lớp sao cho mỗi lớp nhận được **ít nhất $1$ suất**?',
    options: ['$84$', '$286$', '$120$', '$36$'],
    correct: 0,
    explanation:
      'Số nghiệm nguyên dương của $x_1 + x_2 + x_3 + x_4 = 10$ là $C_{10 - 1}^{4 - 1} = C_9^3 = 84$ cách.',
  },
  'tsa-math-11': {
    id: 'tsa-math-11',
    type: 'true_false_matrix',
    subject: 'toan',
    label: 'Câu 11 • Oxyz & Mặt cầu (true_false_matrix • M3)',
    prompt:
      'Trong không gian $Oxyz$, cho mặt cầu $(S): (x-1)^2 + (y+2)^2 + (z-2)^2 = 25$ và mặt phẳng $(P): 2x + y - 2z + 9 = 0$. Xét tính Đúng/Sai:',
    statements: [
      { id: '1', text: 'Mặt cầu $(S)$ có tâm $I(1; -2; 2)$ và bán kính $R = 5$.', correct: true },
      { id: '2', text: 'Khoảng cách từ tâm $I$ đến mặt phẳng $(P)$ bằng $3$.', correct: false },
      { id: '3', text: 'Mặt phẳng $(P)$ cắt mặt cầu $(S)$ theo giao tuyến là đường tròn bán kính $r = 4$.', correct: false },
      { id: '4', text: 'Khoảng cách từ $I$ đến $(P)$ bằng $\\frac{5}{3}$ nên $(P)$ cắt $(S)$ theo đường tròn bán kính $\\frac{10\\sqrt{2}}{3}$.', correct: true },
    ],
    explanation:
      '$d(I, (P)) = \\frac{|2(1) + (-2) - 2(2) + 9|}{\\sqrt{2^2 + 1^2 + (-2)^2}} = \\frac{5}{3} < 5$. Bán kính đường tròn giao tuyến $r = \\sqrt{25 - \\frac{25}{9}} = \\frac{10\\sqrt{2}}{3}$.',
  },
  'tsa-math-12': {
    id: 'tsa-math-12',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 12 • Xác suất Bayes thực tế (fill_in • M3)',
    prompt:
      'Một nhà máy có 2 dây chuyền: Dây chuyền I sản xuất $60\\%$ sản phẩm với tỉ lệ phế phẩm $2\\%$; Dây chuyền II sản xuất $40\\%$ sản phẩm với tỉ lệ phế phẩm $5\\%$. Lấy ngẫu nhiên 1 sản phẩm thấy đó là **phế phẩm**. Tính xác suất để phế phẩm đó do Dây chuyền I sản xuất (nhập phân số tối giản `a/b`).',
    maxWords: 1,
    accepted: ['3/8', '0.375', '0,375'],
    explanation:
      'Theo công thức Bayes: $P(\\text{I} \\mid \\text{PP}) = \\frac{0{,}6 \\cdot 0{,}02}{0{,}6 \\cdot 0{,}02 + 0{,}4 \\cdot 0{,}05} = \\frac{0{,}012}{0{,}012 + 0{,}020} = \\frac{12}{32} = \\frac{3}{8}$.',
  },
};

export const TSA_MATH_IDS = Object.keys(TSA_MATH_QUESTIONS);
