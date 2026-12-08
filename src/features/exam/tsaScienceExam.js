const PASSAGE_PV = `Một nhóm kỹ sư đo đặc tuyến cường độ dòng điện – điện áp ($I-V$) của một tế bào quang điện silicon đơn tinh thể có diện tích hiệu dụng $A = 240{,}0\\text{ cm}^2$ dưới điều kiện thử nghiệm tiêu chuẩn (STC: cường độ bức xạ mặt trời $G = 1000\\text{ W/m}^2$, nhiệt độ tế bào $T_0 = 25\\ ^\\circ\\text{C}$).

Khi thay đổi tải ngoài từ ngắn mạch ($V = 0$) đến hở mạch ($I = 0$), kết quả đo cho điện áp hở mạch $V_{oc} = 0{,}700\\text{ V}$, dòng ngắn mạch $I_{sc} = 9{,}60\\text{ A}$, và tại điểm công suất cực đại (MPP — nơi tích $P = V\\cdot I$ đạt cực đại) thu được $V_{mp} = 0{,}560\\text{ V}$ cùng $I_{mp} = 9{,}00\\text{ A}$. Hệ số lấp đầy (Fill Factor) và hiệu suất chuyển đổi quang điện được định nghĩa lần lượt bởi:

$$FF = \\frac{P_{\\max}}{V_{oc} \\cdot I_{sc}}, \\qquad \\eta = \\frac{P_{\\max}}{P_{\\text{in}}} \\times 100\\% \\quad (\\text{với } P_{\\text{in}} = G \\cdot A)$$

Ngoài thực địa, khi nhiệt độ tế bào $T$ thay đổi so với $25\\ ^\\circ\\text{C}$, công suất phát cực đại biến thiên theo hệ số nhiệt độ $\\gamma = -0{,}32\\%/^\\circ\\text{C}$:

$$P_{\\max}(T) = P_{\\max}(25\\ ^\\circ\\text{C}) \\cdot \\left[1 + \\gamma (T - 25)\\right]$$`;

const PASSAGE_TGA = `Phân tích nhiệt – khối lượng (TGA) là phương pháp cân liên tục khối lượng mẫu vật liệu khi gia nhiệt đều trong khí trơ $\\text{N}_2$ nhằm xác định thành phần và độ bền nhiệt. Một mẫu khoáng đá vôi dolomit khô khối lượng ban đầu $m_0 = 100{,}0\\text{ mg}$ chứa hỗn hợp $\\text{MgCO}_3$, $\\text{CaCO}_3$ và tạp chất trơ $\\text{SiO}_2$ (bền nhiệt dưới $1000\\ ^\\circ\\text{C}$). Khi nung từ $25\\ ^\\circ\\text{C}$ đến $1000\\ ^\\circ\\text{C}$, hai quá trình nhiệt phân diễn ra tách biệt ở hai khoảng nhiệt độ:

- **Bậc 1 ($550\\text{–}680\\ ^\\circ\\text{C}$):** $\\text{MgCO}_3(s) \\xrightarrow{t^\\circ} \\text{MgO}(s) + \\text{CO}_2(g)\\uparrow$
- **Bậc 2 ($760\\text{–}900\\ ^\\circ\\text{C}$):** $\\text{CaCO}_3(s) \\xrightarrow{t^\\circ} \\text{CaO}(s) + \\text{CO}_2(g)\\uparrow$

**Số liệu trích xuất từ đồ thị TGA (% khối lượng rắn còn lại theo nhiệt độ):**
- Từ $25\\ ^\\circ\\text{C} \\to 500\\ ^\\circ\\text{C}$: đường nằm ngang giữ nguyên ở **$100{,}0\\%$** ($100{,}0\\text{ mg}$).
- Từ $550\\ ^\\circ\\text{C} \\to 680\\ ^\\circ\\text{C}$ (Bậc 1): giảm xuống **$89{,}0\\%$** ($89{,}0\\text{ mg}$), đi ngang ổn định qua mốc $720\\ ^\\circ\\text{C}$.
- Từ $760\\ ^\\circ\\text{C} \\to 900\\ ^\\circ\\text{C}$ (Bậc 2): giảm tiếp xuống **$62{,}6\\%$** ($62{,}6\\text{ mg}$), đi ngang ổn định qua mốc $950\\text{–}1000\\ ^\\circ\\text{C}$.

*(Cho nguyên tử khối: $\\text{Mg} = 24, \\text{Ca} = 40, \\text{C} = 12, \\text{O} = 16$).*`;

const PASSAGE_OAT = `Để tối ưu hóa quy trình sản xuất đồ uống yến mạch lên men giàu lợi khuẩn, nhóm nghiên cứu cấy chủng vi khuẩn *Lactobacillus plantarum* (mật độ ban đầu $10^6\\text{ CFU/mL}$, tức $\\log_{10}(\\text{CFU/mL}) = 6{,}00$) vào các bình chứa cùng thể tích dịch yến mạch thanh trùng (pH ban đầu $6{,}40$) rồi ủ ở ba mức nhiệt độ ($30\\ ^\\circ\\text{C}, 37\\ ^\\circ\\text{C}, 45\\ ^\\circ\\text{C}$), kèm một bình Đối chứng (không cấy vi khuẩn, ủ ở $37\\ ^\\circ\\text{C}$). Vi khuẩn chuyển hóa đường trong yến mạch thành acid lactic làm giảm pH môi trường.

**Bảng số liệu đo trong $0\\text{–}48$ giờ:**
- **Đối chứng ($37\\ ^\\circ\\text{C}$, không cấy)** tại $0 / 24 / 48$ giờ:
  - $\\log_{10}(\\text{CFU/mL})$: $< 2{,}0 / < 2{,}0 / < 2{,}0$
  - Độ pH dịch: $6{,}40 / 6{,}40 / 6{,}40$
  - Acid lactic (g/L): $0{,}0 / 0{,}0 / 0{,}0$
- **Lô $30\\ ^\\circ\\text{C}$** tại $0 / 12 / 24 / 36 / 48$ giờ:
  - $\\log_{10}(\\text{CFU/mL})$: $6{,}00 / 7{,}10 / 8{,}20 / 8{,}60 / 8{,}55$
  - Độ pH dịch: $6{,}40 / 5{,}60 / 4{,}70 / 4{,}30 / 4{,}25$
  - Acid lactic (g/L): $0{,}0 / 2{,}4 / 6{,}1 / 8{,}4 / 8{,}6$
- **Lô $37\\ ^\\circ\\text{C}$** tại $0 / 12 / 24 / 36 / 48$ giờ:
  - $\\log_{10}(\\text{CFU/mL})$: $6{,}00 / 8{,}00 / 9{,}00 / 9{,}00 / 8{,}70$
  - Độ pH dịch: $6{,}40 / 4{,}80 / 3{,}85 / 3{,}80 / 3{,}75$
  - Acid lactic (g/L): $0{,}0 / 6{,}2 / 12{,}1 / 12{,}6 / 12{,}8$
- **Lô $45\\ ^\\circ\\text{C}$** tại $0 / 12 / 24 / 36 / 48$ giờ:
  - $\\log_{10}(\\text{CFU/mL})$: $6{,}00 / 6{,}80 / 6{,}50 / 6{,}15 / 5{,}90$
  - Độ pH dịch: $6{,}40 / 6{,}10 / 6{,}05 / 6{,}00 / 6{,}00$
  - Acid lactic (g/L): $0{,}0 / 1{,}2 / 1{,}6 / 1{,}8 / 1{,}8$`;

const PASSAGE_DO = `Nồng độ oxy hòa tan (Dissolved Oxygen — DO, đơn vị $\\text{mg/L}$) quyết định trực tiếp hô hấp của sinh vật thủy sinh: đa số cá nước ngọt cần tối thiểu $5{,}0\\text{ mg/L}$ để sống khỏe và rơi vào vùng ngạt nguy kịch (hypoxic) khi DO tụt dưới $2{,}0\\text{ mg/L}$. Theo bảng độ tan chuẩn của Cục Khảo sát Địa chất Hoa Kỳ (USGS) đối với nước ngọt ở mực nước biển, giới hạn bão hòa $100\\%$ DO giảm mạnh khi nhiệt độ nước tăng:
- $10\\ ^\\circ\\text{C} \\to 11{,}3\\text{ mg/L}$
- $20\\ ^\\circ\\text{C} \\to 9{,}1\\text{ mg/L}$
- $25\\ ^\\circ\\text{C} \\to 8{,}3\\text{ mg/L}$
- $30\\ ^\\circ\\text{C} \\to 7{,}6\\text{ mg/L}$
- $35\\ ^\\circ\\text{C} \\to 7{,}0\\text{ mg/L}$

Tại một hồ đô thị bị phú dưỡng nặng (tảo lam dày đặc) vào tháng 7 khi nhiệt độ nước tầng mặt đạt $30\\ ^\\circ\\text{C}$, trạm quan trắc ghi nhận biến động DO mạnh trong 24 giờ: lúc $14\\text{ giờ}$ chiều nắng gắt, DO tầng mặt lên tới $11{,}20\\text{ mg/L}$ (vượt xa ngưỡng bão hòa vật lí $7{,}6\\text{ mg/L}$); nhưng đến $04\\text{ giờ } 30$ rạng sáng hôm sau, DO tụt xuống chỉ còn $1{,}92\\text{ mg/L}$ kèm cá chết hàng loạt.

**Hai giả thuyết được nêu để giải thích nguyên nhân trực tiếp gây đợt cá chết lúc rạng sáng:**
- **Giả thuyết 1 (Quá tải hô hấp sinh học):** Ban ngày tảo quang hợp mạnh giải phóng lượng lớn $\\text{O}_2$ gây quá bão hòa; ban đêm không có ánh sáng, quang hợp ngừng hẳn trong khi cả thảm tảo dày, cá và vi khuẩn phân hủy xác tảo đồng loạt hô hấp tiêu thụ mạnh $\\text{O}_2$, đẩy DO xuống ngưỡng ngạt trước bình minh.
- **Giả thuyết 2 (Giảm độ tan vật lí do nước nóng):** Nhiệt độ nước hồ tăng từ $20\\ ^\\circ\\text{C}$ (mùa xuân) lên $30\\ ^\\circ\\text{C}$ (mùa hè) làm giảm khả năng hòa tan oxy của nước là nguyên nhân duy nhất khiến DO tụt xuống $1{,}92\\text{ mg/L}$ gây ngạt cá.`;

export const TSA_SCIENCE_QUESTIONS = {
  'tsa-sci-01': {
    id: 'tsa-sci-01',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 1 • Chọn 1/4 (single_choice • M1)',
    passageTitle: 'Chùm ngữ liệu 1 (Vật lí – Công nghệ năng lượng): Tế bào quang điện Silicon',
    passage: PASSAGE_PV,
    prompt: 'Công suất ánh sáng chiếu tới bề mặt tế bào quang điện ($P_{\\text{in}}$) trong điều kiện STC là bao nhiêu?',
    options: ['$2{,}40\\text{ W}$', '$24{,}0\\text{ W}$', '$240\\text{ W}$', '$2400\\text{ W}$'],
    correct: 1,
    explanation: 'Đổi diện tích $A = 240{,}0\\text{ cm}^2 = 240{,}0 \\times 10^{-4}\\text{ m}^2 = 0{,}02400\\text{ m}^2$. Công suất ánh sáng chiếu tới bằng $P_{\\text{in}} = G \\cdot A = 1000 \\times 0{,}02400 = 24{,}00\\text{ W}$.',
  },
  'tsa-sci-02': {
    id: 'tsa-sci-02',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 1 • Điền số (fill_in • M2)',
    passageTitle: 'Chùm ngữ liệu 1 (Vật lí – Công nghệ năng lượng): Tế bào quang điện Silicon',
    passage: PASSAGE_PV,
    prompt: 'Ở điều kiện tiêu chuẩn STC ($25\\ ^\\circ\\text{C}$), hiệu suất chuyển đổi quang điện $\\eta$ của tế bào trên bằng bao nhiêu %? (Điền số, không nhập ký hiệu `%`).',
    maxWords: 1,
    accepted: ['21,0', '21.0', '21'],
    explanation: '$P_{\\max} = V_{mp} \\cdot I_{mp} = 0{,}560 \\times 9{,}00 = 5{,}04\\text{ W}$. Suy ra $\\eta = \\frac{5{,}04}{24{,}00} \\times 100\\% = 21{,}0\\%$.',
  },
  'tsa-sci-03': {
    id: 'tsa-sci-03',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 1 • Đúng/Sai nhiều ý (true_false_matrix • M2)',
    passageTitle: 'Chùm ngữ liệu 1 (Vật lí – Công nghệ năng lượng): Tế bào quang điện Silicon',
    passage: PASSAGE_PV,
    prompt: 'Đánh dấu Đúng hoặc Sai cho từng phát biểu sau dựa trên số liệu bài đọc:',
    statements: [
      { id: '1', text: 'Công suất phát điện cực đại của tế bào ở điều kiện STC là $5{,}04\\text{ W}$.', correct: true },
      { id: '2', text: 'Hệ số lấp đầy $FF$ của tế bào quang điện này bằng đúng $0{,}750$ (hay $75{,}0\\%$).', correct: true },
      { id: '3', text: 'Khi vận hành ngoài trời nắng nóng ở nhiệt độ tế bào $50\\ ^\\circ\\text{C}$ (giữ nguyên $G = 1000\\text{ W/m}^2$), công suất phát cực đại tăng thêm $8{,}0\\%$ so với ở $25\\ ^\\circ\\text{C}$.', correct: false },
      { id: '4', text: 'Nếu nhiệt độ tế bào tăng lên $50\\ ^\\circ\\text{C}$ ở cùng cường độ bức xạ $1000\\text{ W/m}^2$, hiệu suất chuyển đổi giảm xuống còn $19{,}32\\%$.', correct: true },
    ],
    explanation: '(1) $P_{\\max} = 0{,}560 \\times 9{,}00 = 5{,}04\\text{ W}$ (Đúng). (2) $V_{oc} \\cdot I_{sc} = 0{,}700 \\times 9{,}60 = 6{,}720\\text{ W} \\Rightarrow FF = 5{,}040/6{,}720 = 0{,}750$ (Đúng). (3) $\\gamma = -0{,}32\\%/^\\circ\\text{C}$ nên khi tăng $\\Delta T = +25\\ ^\\circ\\text{C}$, công suất **giảm** $8{,}0\\%$ chứ không tăng (Sai). (4) $\\eta(50\\ ^\\circ\\text{C}) = 21{,}0\\% \\times (1 - 0{,}08) = 19{,}32\\%$ (Đúng).',
  },
  'tsa-sci-04': {
    id: 'tsa-sci-04',
    type: 'multi_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 1 • Chọn nhiều đáp án (multi_choice • M3)',
    passageTitle: 'Chùm ngữ liệu 1 (Vật lí – Công nghệ năng lượng): Tế bào quang điện Silicon',
    passage: PASSAGE_PV,
    prompt: 'Những kết luận vật lí – kỹ thuật nào sau đây là **ĐÚNG** về tế bào quang điện trên? (Chọn TẤT CẢ các đáp án đúng).',
    options: [
      'Tại trạng thái ngắn mạch ($V = 0$) và trạng thái hở mạch ($I = 0$), công suất điện phát ra mạch ngoài đều bằng $0$.',
      'Giá trị hệ số lấp đầy $FF$ của mọi tế bào quang điện thực tế luôn nhỏ hơn $1$ vì $V_{mp} < V_{oc}$ và $I_{mp} < I_{sc}$.',
      'Khi ghép nối tiếp $60$ tế bào giống hệt nhau thành một tấm mô-đun vận hành tại MPP ở STC (bỏ qua tổn hao nối ghép), điện áp đầu ra của tấm pin là $33{,}6\\text{ V}$ và dòng điện là $9{,}00\\text{ A}$.',
      'Nếu giữ nguyên cường độ bức xạ $G$ nhưng hạ nhiệt độ tế bào từ $25\\ ^\\circ\\text{C}$ xuống $15\\ ^\\circ\\text{C}$, hiệu suất $\\eta$ sẽ giảm mạnh vì $\\gamma$ mang dấu âm.',
    ],
    correct: [0, 1, 2],
    explanation: 'A đúng ($P = V\\cdot I = 0$). B đúng ($V_{mp} < V_{oc}, I_{mp} < I_{sc} \\Rightarrow FF < 1$). C đúng (nối tiếp cộng điện áp $60 \\times 0{,}560 = 33{,}6\\text{ V}$, giữ dòng $9{,}00\\text{ A}$). D sai vì hạ $10\\ ^\\circ\\text{C}$ cho $\\gamma \\cdot \\Delta T = (-0{,}32\\%)\\cdot(-10) = +3{,}2\\% > 0$, hiệu suất tăng lên.',
  },
  'tsa-sci-05': {
    id: 'tsa-sci-05',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 2 • Chọn 1/4 (single_choice • M1)',
    passageTitle: 'Chùm ngữ liệu 2 (Hóa học – Vật liệu): Phân tích TGA đá vôi dolomit',
    passage: PASSAGE_TGA,
    prompt: 'Từ số liệu TGA, phần trăm khối lượng của $\\text{MgCO}_3$ trong mẫu đá vôi dolomit ban đầu là bao nhiêu?',
    options: ['$11{,}0\\%$', '$21{,}0\\%$', '$26{,}4\\%$', '$60{,}0\\%$'],
    correct: 1,
    explanation: 'Bậc 1 ($550\\text{–}680\\ ^\\circ\\text{C}$) giải phóng $\\text{CO}_2$ từ $\\text{MgCO}_3$: $\\Delta m_1 = 100{,}0 - 89{,}0 = 11{,}0\\text{ mg}$. $n_{\\text{MgCO}_3} = 11{,}0/44 = 0{,}250\\text{ mmol} \\Rightarrow m_{\\text{MgCO}_3} = 0{,}250 \\times 84 = 21{,}0\\text{ mg}$ ($21{,}0\\%$).',
  },
  'tsa-sci-06': {
    id: 'tsa-sci-06',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 2 • Kéo thả (drag_drop • M2)',
    passageTitle: 'Chùm ngữ liệu 2 (Hóa học – Vật liệu): Phân tích TGA đá vôi dolomit',
    passage: PASSAGE_TGA,
    prompt: 'Kéo thả các công thức hóa học thích hợp từ hộp thẻ vào đúng thành phần chất rắn có mặt trong chén nung tại mỗi mốc nhiệt độ sau:',
    segments: [
      'Tại mốc $720\\ ^\\circ\\text{C}$ (sau khi kết thúc hoàn toàn Bậc 1, chưa bắt đầu Bậc 2), chất rắn còn lại trong chén nung gồm: ',
      ', ',
      ' và $\\text{SiO}_2$. Tại mốc $950\\ ^\\circ\\text{C}$ (sau khi kết thúc hoàn toàn cả hai bậc nhiệt phân), khối lượng rắn còn lại là $62{,}6\\text{ mg}$ gồm: $\\text{MgO}$, ',
      ' và $\\text{SiO}_2$.',
    ],
    wordBank: ['MgCO₃', 'CaCO₃', 'MgO', 'CaO', 'SiO₂', 'CO₂'],
    correct: ['MgO', 'CaCO₃', 'CaO'],
    unorderedGroups: [[0, 1]],
    explanation: 'Tại $720\\ ^\\circ\\text{C}$, $\\text{MgCO}_3$ đã phân hủy hết thành rắn $\\text{MgO}$, còn $\\text{CaCO}_3$ chưa tới ngưỡng $760\\ ^\\circ\\text{C}$ nên còn nguyên vẹn. Tại $950\\ ^\\circ\\text{C}$, $\\text{CaCO}_3$ đã phân hủy hết thành rắn $\\text{CaO}$.',
  },
  'tsa-sci-07': {
    id: 'tsa-sci-07',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 2 • Đúng/Sai nhiều ý (true_false_matrix • M2)',
    passageTitle: 'Chùm ngữ liệu 2 (Hóa học – Vật liệu): Phân tích TGA đá vôi dolomit',
    passage: PASSAGE_TGA,
    prompt: 'Xác định tính Đúng hoặc Sai cho từng phát biểu dưới đây về mẫu khoáng trên:',
    statements: [
      { id: '1', text: '$\\text{MgCO}_3$ kém bền nhiệt hơn $\\text{CaCO}_3$ vì bị phân hủy ở dải nhiệt độ thấp hơn.', correct: true },
      { id: '2', text: 'Phần trăm khối lượng của tạp chất trơ $\\text{SiO}_2$ trong mẫu ban đầu là $19{,}0\\%$.', correct: true },
      { id: '3', text: 'Đoạn nằm ngang từ $25\\ ^\\circ\\text{C}$ đến $500\\ ^\\circ\\text{C}$ giữ nguyên ở $100{,}0\\%$ chứng tỏ mẫu khoáng ban đầu không chứa ẩm tự do đáng kể.', correct: true },
      { id: '4', text: 'Nếu thay khí mang $\\text{N}_2$ bằng dòng khí $\\text{CO}_2$ nguyên chất ở áp suất $1\\text{ atm}$, nhiệt độ bắt đầu phân hủy của $\\text{MgCO}_3$ và $\\text{CaCO}_3$ sẽ giảm mạnh xuống dưới $300\\ ^\\circ\\text{C}$.', correct: false },
    ],
    explanation: '(1) Đúng ($550\\text{–}680\\ ^\\circ\\text{C} < 760\\text{–}900\\ ^\\circ\\text{C}$). (2) Đúng ($\\Delta m_2 = 89{,}0 - 62{,}6 = 26{,}4\\text{ mg} \\Rightarrow n_{\\text{CaCO}_3} = 0{,}600\\text{ mmol} \\Rightarrow 60{,}0\\text{ mg} \\Rightarrow m_{\\text{SiO}_2} = 100 - 21 - 60 = 19{,}0\\text{ mg}$). (3) Đúng. (4) Sai vì theo nguyên lý Le Chatelier, khí $\\text{CO}_2$ đẩy cân bằng theo chiều nghịch, làm **tăng** nhiệt độ phân hủy chứ không giảm.',
  },
  'tsa-sci-08': {
    id: 'tsa-sci-08',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 2 • Điền số (fill_in • M3)',
    passageTitle: 'Chùm ngữ liệu 2 (Hóa học – Vật liệu): Phân tích TGA đá vôi dolomit',
    passage: PASSAGE_TGA,
    prompt: 'Tổng số milimol (mmol) khí $\\text{CO}_2$ giải phóng ra trong toàn bộ quá trình nung $100{,}0\\text{ mg}$ mẫu đá vôi dolomit từ $25\\ ^\\circ\\text{C}$ đến $1000\\ ^\\circ\\text{C}$ là bao nhiêu? (Điền số thập phân, không nhập đơn vị).',
    maxWords: 1,
    accepted: ['0,85', '0.85', '0,850', '0.850'],
    explanation: 'Tổng độ giảm khối lượng $\\Delta m = 100{,}0 - 62{,}6 = 37{,}4\\text{ mg} \\Rightarrow n_{\\text{CO}_2} = \\frac{37{,}4}{44} = 0{,}85\\text{ mmol}$ (hoặc $0{,}250 + 0{,}600 = 0{,}850\\text{ mmol}$).',
  },
  'tsa-sci-09': {
    id: 'tsa-sci-09',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 3 • Chọn 1/4 (single_choice • M1)',
    passageTitle: 'Chùm ngữ liệu 3 (Sinh học – Vi sinh): Lên men dịch yến mạch',
    passage: PASSAGE_OAT,
    prompt: 'Ở Lô $37\\ ^\\circ\\text{C}$, sau $24$ giờ lên men, mật độ tế bào sống (CFU/mL) của *Lactobacillus plantarum* đã tăng bao nhiêu lần so với thời điểm ban đầu ($t = 0$ giờ)?',
    options: ['$1{,}5$ lần', '$3$ lần', '$100$ lần', '$1.000$ lần'],
    correct: 3,
    explanation: 'Chú ý thang lôgarit $\\log_{10}(\\text{CFU/mL})$: tại $t = 0$ giờ là $10^6\\text{ CFU/mL}$, tại $t = 24$ giờ là $10^9\\text{ CFU/mL}$. Tỷ số tăng bằng $10^9 / 10^6 = 10^3 = 1.000$ lần.',
  },
  'tsa-sci-10': {
    id: 'tsa-sci-10',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 3 • Đúng/Sai nhiều ý (true_false_matrix • M2)',
    passageTitle: 'Chùm ngữ liệu 3 (Sinh học – Vi sinh): Lên men dịch yến mạch',
    passage: PASSAGE_OAT,
    prompt: 'Xác định tính Đúng hoặc Sai của từng nhận định dựa vào bảng số liệu trên:',
    statements: [
      { id: '1', text: 'Bình Đối chứng giúp xác nhận sự giảm pH và tạo acid lactic là do *L. plantarum* chứ không do biến đổi tự phát hay tạp nhiễm của dịch yến mạch.', correct: true },
      { id: '2', text: 'Ở mọi lô có cấy vi khuẩn, trong giai đoạn tăng trưởng mạnh, độ pH biến thiên ngược chiều với mật độ vi khuẩn và nồng độ acid lactic.', correct: true },
      { id: '3', text: 'Nhiệt độ $45\\ ^\\circ\\text{C}$ là nhiệt độ tối ưu giúp vi khuẩn sinh trưởng nhanh và tích lũy lượng acid lactic cao nhất.', correct: false },
      { id: '4', text: 'Trong Lô $37\\ ^\\circ\\text{C}$, khoảng thời gian $24\\text{–}36$ giờ tương ứng pha cân bằng vì mật độ vi khuẩn giữ ổn định ở $10^9\\text{ CFU/mL}$.', correct: true },
    ],
    explanation: '(1) Đúng (Đối chứng giữ pH $6{,}40$ và $0{,}0\\text{ g/L}$ acid). (2) Đúng. (3) Sai vì ở $45\\ ^\\circ\\text{C}$ vi khuẩn bị ức chế nhiệt mạnh; nhiệt độ tối ưu trong bảng là $37\\ ^\\circ\\text{C}$. (4) Đúng ($\\log = 9{,}00$ đi ngang).',
  },
  'tsa-sci-11': {
    id: 'tsa-sci-11',
    type: 'multi_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 3 • Chọn nhiều đáp án (multi_choice • M2)',
    passageTitle: 'Chùm ngữ liệu 3 (Sinh học – Vi sinh): Lên men dịch yến mạch',
    passage: PASSAGE_OAT,
    prompt: 'Nếu nhà máy yêu cầu đồng thời ba tiêu chuẩn — mật độ lợi khuẩn đạt ít nhất $10^9\\text{ CFU/mL}$, độ pH dưới $4{,}0$ và rút ngắn tối đa thời gian chiếm bồn lên men — những nhận định nào sau đây là **ĐÚNG**? (Chọn TẤT CẢ các đáp án đúng).',
    options: [
      'Lô $37\\ ^\\circ\\text{C}$ kết thúc tại mốc $24$ giờ là phương án tối ưu nhất thỏa mãn toàn bộ yêu cầu.',
      'Kéo dài thời gian ủ ở $37\\ ^\\circ\\text{C}$ từ $24$ giờ lên $48$ giờ làm mật độ lợi khuẩn sống giảm (chỉ số $\\log_{10}(\\text{CFU/mL})$ hạ từ $9{,}00$ xuống $8{,}70$ khi bước vào pha suy vong).',
      'Lô $30\\ ^\\circ\\text{C}$ hoàn toàn đạt mật độ $10^9\\text{ CFU/mL}$ và pH dưới $4{,}0$ ngay ở mốc $36$ giờ.',
      'Ở $45\\ ^\\circ\\text{C}$, sau mốc $12$ giờ mật độ vi khuẩn suy giảm dần xuống dưới cả mật độ cấy ban đầu vào mốc $48$ giờ.',
    ],
    correct: [0, 1, 3],
    explanation: 'A đúng ($37\\ ^\\circ\\text{C}$ tại $24\\text{ h}$ đạt $10^9$, pH $3{,}85 < 4{,}0$). B đúng ($9{,}00 \\to 8{,}70$). C sai vì Lô $30\\ ^\\circ\\text{C}$ ở $36\\text{ h}$ chỉ đạt $\\log = 8{,}60$ và pH $= 4{,}30$. D đúng (từ $6{,}80$ giảm xuống $5{,}90 < 6{,}00$).',
  },
  'tsa-sci-12': {
    id: 'tsa-sci-12',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 3 • Kéo thả (drag_drop • M1)',
    passageTitle: 'Chùm ngữ liệu 3 (Sinh học – Vi sinh): Lên men dịch yến mạch',
    passage: PASSAGE_OAT,
    prompt: 'Kéo thả nhãn từng điều kiện ủ vào đúng thứ tự tăng dần của nồng độ acid lactic tại thời điểm $24$ giờ:',
    segments: ['Thấp nhất: ', ' < ', ' < ', ' < Cao nhất: ', ''],
    wordBank: ['Đối chứng', 'Lô 30 °C', 'Lô 37 °C', 'Lô 45 °C'],
    correct: ['Đối chứng', 'Lô 45 °C', 'Lô 30 °C', 'Lô 37 °C'],
    explanation: 'Tại mốc $24$ giờ: Đối chứng ($0{,}0\\text{ g/L}$) < Lô $45\\ ^\\circ\\text{C}$ ($1{,}6\\text{ g/L}$) < Lô $30\\ ^\\circ\\text{C}$ ($6{,}1\\text{ g/L}$) < Lô $37\\ ^\\circ\\text{C}$ ($12{,}1\\text{ g/L}$).',
  },
  'tsa-sci-13': {
    id: 'tsa-sci-13',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 4 • Điền số (fill_in • M2)',
    passageTitle: 'Chùm ngữ liệu 4 (Liên môn): Suy giảm oxy hòa tan (DO) tại hồ đô thị',
    passage: PASSAGE_DO,
    prompt: 'Biết khối lượng mol của phân tử oxy là $M(\\text{O}_2) = 32\\text{ g/mol}$ và $1\\text{ mg/L} = 1\\text{ g/m}^3$. Nồng độ mol của oxy hòa tan lúc $04\\text{ giờ } 30$ rạng sáng ($\\text{DO} = 1{,}92\\text{ mg/L}$) bằng bao nhiêu $\\text{mmol/m}^3$? (Điền số nguyên).',
    maxWords: 1,
    accepted: ['60'],
    explanation: '$\\text{DO} = 1{,}92\\text{ mg/L} = 1{,}92\\text{ g/m}^3 \\Rightarrow C = \\frac{1{,}92}{32} = 0{,}060\\text{ mol/m}^3 = 60\\text{ mmol/m}^3$.',
  },
  'tsa-sci-14': {
    id: 'tsa-sci-14',
    type: 'multi_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 4 • Chọn nhiều đáp án (multi_choice • M3)',
    passageTitle: 'Chùm ngữ liệu 4 (Liên môn): Suy giảm oxy hòa tan (DO) tại hồ đô thị',
    passage: PASSAGE_DO,
    prompt: 'Những lập luận nào sau đây **BÁC BỎ Giả thuyết 2** và **ỦNG HỘ Giả thuyết 1** dựa trên dữ liệu quan trắc? (Chọn TẤT CẢ các đáp án đúng).',
    options: [
      'Ở $30\\ ^\\circ\\text{C}$, cân bằng bão hòa vật lí của nước ngọt vẫn đạt $7{,}6\\text{ mg/L}$ (cao hơn nhiều so với ngưỡng tối thiểu $5{,}0\\text{ mg/L}$ cho cá), nên riêng nhiệt độ tăng không thể tự kéo DO xuống mức ngạt $1{,}92\\text{ mg/L}$.',
      'Hiện tượng DO đạt $11{,}20\\text{ mg/L}$ lúc $14$ giờ chiều (cao hơn khoảng $47\\%$ so với độ bão hòa vật lí $7{,}6\\text{ mg/L}$ ở $30\\ ^\\circ\\text{C}$) chứng tỏ quang hợp sinh học của tảo tác động mạnh lên nồng độ oxy vượt xa cân bằng trao đổi khí thuần túy.',
      'Nhiệt độ nước tăng từ $20\\ ^\\circ\\text{C}$ lên $30\\ ^\\circ\\text{C}$ chỉ làm độ bão hòa vật lí giảm $16{,}5\\%$ (từ $9{,}1$ xuống $7{,}6\\text{ mg/L}$), không tương xứng với cú sụt giảm $74{,}7\\%$ xuống dưới mức bão hòa vào lúc rạng sáng.',
      'Nếu hồ có độ mặn bằng nước biển ($35\\text{ ppt}$) ở $30\\ ^\\circ\\text{C}$ thì độ bão hòa oxy sẽ tăng thêm $20\\%$ so với nước ngọt nên cá sẽ không bao giờ bị ngạt.',
    ],
    correct: [0, 1, 2],
    explanation: 'A, B, C đều chứng minh nhiệt độ không thể tự gây đỉnh $11{,}20\\text{ mg/L}$ hay đáy $1{,}92\\text{ mg/L}$ mà do quá trình sinh học (quang hợp – hô hấp). D sai vì nước mặn giữ oxy ít hơn nước ngọt khoảng $20\\%$.',
  },
  'tsa-sci-15': {
    id: 'tsa-sci-15',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 4 • Kéo thả (drag_drop • M2)',
    passageTitle: 'Chùm ngữ liệu 4 (Liên môn): Suy giảm oxy hòa tan (DO) tại hồ đô thị',
    passage: PASSAGE_DO,
    prompt: 'Kéo thả các cụm từ thích hợp từ hộp từ khóa vào đoạn kết luận cơ chế liên môn sau:',
    segments: [
      'Nhiệt độ mùa hè tăng cao làm giảm ',
      ' của oxy trong nước, đóng vai trò yếu tố nền thu hẹp "dự trữ oxy" của hồ. Tuy nhiên, nguyên nhân trực tiếp đẩy hồ xuống ngưỡng ngạt lúc rạng sáng là sự mất cân bằng sinh học khi quá trình ',
      ' ngừng lại vào ban đêm còn quá trình hô hấp của tảo và vi sinh vật diễn ra mạnh mẽ. Do đó, giải pháp khẩn cấp hiệu quả nhất vào ban đêm để cứu cá là ',
      ' cơ học kết hợp kiểm soát nguồn thải gây phú dưỡng về dài hạn.',
    ],
    wordBank: ['quang hợp', 'hô hấp', 'tăng cường sục khí', 'bổ sung phân đạm', 'độ bão hòa vật lí'],
    correct: ['độ bão hòa vật lí', 'quang hợp', 'tăng cường sục khí'],
    explanation: 'Nhiệt độ tăng làm giảm độ bão hòa vật lí; ban đêm quang hợp ngừng còn hô hấp tiếp tục; giải pháp cứu cá khẩn cấp là tăng cường sục khí cơ học (bổ sung phân đạm chỉ làm phú dưỡng nặng hơn).',
  },
};

export const TSA_SCIENCE_IDS = Object.keys(TSA_SCIENCE_QUESTIONS);
