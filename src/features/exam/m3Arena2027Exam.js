export const M3_ARENA_QUESTIONS = {
  // ==================== PHẦN A: 20 CÂU HSA PHÂN HÓA CAO (M3) ====================
  'm3-hsa-01': {
    id: 'm3-hsa-01',
    subject: 'toan',
    type: 'single_choice',
    label: 'HSA Định lượng • Câu 1 [M3 — Bayes]',
    prompt:
      'Một nhà máy có hai dây chuyền sản xuất cùng loại vi mạch. Dây chuyền I chiếm $60\\%$ sản lượng với tỉ lệ phế phẩm $2\\%$; dây chuyền II chiếm $40\\%$ sản lượng với tỉ lệ phế phẩm $5\\%$. Lấy ngẫu nhiên một vi mạch từ kho chung thấy đó là phế phẩm. Xác suất vi mạch này do dây chuyền II sản xuất là:',
    options: ['$\\frac{3}{8}$', '$\\frac{5}{8}$', '$\\frac{1}{2}$', '$\\frac{2}{5}$'],
    correct: 1,
    explanation:
      'Áp dụng công thức Bayes: $P(P) = 0{,}6\\cdot 0{,}02 + 0{,}4\\cdot 0{,}05 = 0{,}032$; suy ra $P(\\text{II} \\mid P) = \\frac{0{,}020}{0{,}032} = \\frac{5}{8}$. Bẫy A ($\\frac{3}{8}$) là xác suất của dây chuyền I.'
  },
  'm3-hsa-02': {
    id: 'm3-hsa-02',
    subject: 'toan',
    type: 'single_choice',
    label: 'HSA Định lượng • Câu 2 [M3 — Hàm hợp & Cực trị]',
    prompt:
      'Cho hàm số $f(x)$ có đạo hàm trên $\\mathbb{R}$ là $f\'(x) = x(x-1)^2(x-3)$. Số điểm cực trị của hàm số $g(x) = f(x^2 - 2x)$ là:',
    options: ['3', '4', '5', '7'],
    correct: 2,
    explanation:
      '$g\'(x) = 2(x-1)f\'(x^2-2x)$. Các điểm đổi dấu của $f\'(u)$ là $u = 0$ và $u = 3$ (bỏ $u = 1$ vì là nghiệm bội chẵn — bẫy chọn D = 7). Giải $x-1 = 0 \\Rightarrow x = 1$; $x^2-2x = 0 \\Rightarrow x \\in \\{0; 2\\}$; $x^2-2x = 3 \\Rightarrow x \\in \\{-1; 3\\}$. Cả 5 nghiệm đơn phân biệt tạo ra 5 điểm cực trị.'
  },
  'm3-hsa-03': {
    id: 'm3-hsa-03',
    subject: 'toan',
    type: 'single_choice',
    label: 'HSA Định lượng • Câu 3 [M3 — Tích phân hàm ẩn]',
    prompt:
      'Cho hàm số $f(x)$ liên tục trên $\\mathbb{R}$ thỏa mãn $f(x) + f(2-x) = x^2 - 2x + 2$ với mọi $x \\in \\mathbb{R}$. Giá trị tích phân $I = \\int_0^2 f(x)\\,dx$ bằng:',
    options: ['$\\frac{4}{3}$', '$\\frac{2}{3}$', '$1$', '$\\frac{8}{3}$'],
    correct: 0,
    explanation:
      'Đặt $t = 2 - x \\Rightarrow \\int_0^2 f(2-x)\\,dx = \\int_0^2 f(x)\\,dx = I$. Lấy tích phân hai vế trên $[0; 2]$: $2I = \\int_0^2 (x^2 - 2x + 2)\\,dx = \\left[\\frac{x^3}{3} - x^2 + 2x\\right]_0^2 = \\frac{8}{3} \\Rightarrow I = \\frac{4}{3}$.'
  },
  'm3-hsa-04': {
    id: 'm3-hsa-04',
    subject: 'toan',
    type: 'single_choice',
    label: 'HSA Định lượng • Câu 4 [M3 — Tứ phân vị & Ngoại lệ]',
    prompt:
      'Thống kê thời gian hoàn thành tác vụ (phút) của 40 nhân viên cho bởi mẫu ghép nhóm: $[0; 10): 4$, $[10; 20): 10$, $[20; 30): 14$, $[30; 40): 8$, $[40; 50): 4$. Theo quy tắc tứ phân vị, ngưỡng trên xác định giá trị ngoại lệ ($Q_3 + 1{,}5\\,\\Delta_Q$) của mẫu này là:',
    options: ['49,00', '54,50', '57,25', '61,50'],
    correct: 2,
    explanation:
      'Với $N = 40$: $Q_1$ ứng vị trí $10 \\in [10; 20)$ nên $Q_1 = 10 + \\frac{10 - 4}{10}\\cdot 10 = 16$; $Q_3$ ứng vị trí $30 \\in [30; 40)$ (tích lũy trước là 28) nên $Q_3 = 30 + \\frac{30 - 28}{8}\\cdot 10 = 32{,}5$. Khoảng tứ phân vị $\\Delta_Q = 32{,}5 - 16 = 16{,}5$, ngưỡng ngoại lệ trên $= 32{,}5 + 1{,}5\\cdot 16{,}5 = 57{,}25$.'
  },
  'm3-hsa-05': {
    id: 'm3-hsa-05',
    subject: 'toan',
    type: 'fill_in',
    label: 'HSA Định lượng • Câu 5 [M3 — Điền số Oxyz]',
    prompt:
      'Trong không gian $Oxyz$, mặt phẳng $(P)$ đi qua $M(1; 2; 3)$ cắt các tia $Ox, Oy, Oz$ lần lượt tại $A, B, C$ (khác $O$) sao cho thể tích tứ diện $OABC$ nhỏ nhất. Giá trị nhỏ nhất đó bằng bao nhiêu?',
    accepted: ['27'],
    explanation:
      'Mặt phẳng đoạn chắn $\\frac{x}{a} + \\frac{y}{b} + \\frac{z}{c} = 1$ ($a,b,c > 0$) đi qua $M(1; 2; 3)$ thỏa $\\frac{1}{a} + \\frac{2}{b} + \\frac{3}{c} = 1$. Theo AM–GM: $1 \\ge 3\\sqrt[3]{\\frac{6}{abc}} \\Rightarrow abc \\ge 162 \\Rightarrow V_{OABC} = \\frac{1}{6}abc \\ge 27$.'
  },
  'm3-hsa-06': {
    id: 'm3-hsa-06',
    subject: 'toan',
    type: 'fill_in',
    label: 'HSA Định lượng • Câu 6 [M3 — Điền số Tổ hợp]',
    prompt:
      'Có bao nhiêu bộ nghiệm nguyên dương $(x; y; z)$ của phương trình $x + y + z = 12$ thỏa mãn $x \\le 6$?',
    accepted: ['45'],
    explanation:
      'Tổng số nghiệm nguyên dương của $x+y+z = 12$ là $\\binom{11}{2} = 55$. Loại trừ nghiệm vi phạm ($x \\ge 7$) bằng phép đặt $x\' = x - 6 \\ge 1 \\Rightarrow x\'+y+z = 6$ có $\\binom{5}{2} = 10$ nghiệm; kết quả là $55 - 10 = 45$.'
  },
  'm3-hsa-07': {
    id: 'm3-hsa-07',
    subject: 'ngu_van',
    type: 'single_choice',
    label: 'HSA Định tính • Câu 7 [M2 — Hán Việt]',
    prompt: 'Câu nào sau đây sử dụng từ Hán Việt chính xác cả về nghĩa gốc lẫn ngữ cảnh?',
    options: [
      'Một trong những yếu điểm lớn nhất khiến dự án thất bại là thiếu vốn lưu động.',
      'Đối với các nhà khoa học chân chính, việc tìm ra chân lý là cứu cánh chứ không phải phương tiện kiếm danh lợi.',
      'Để giải cứu doanh nghiệp trước nguy cơ phá sản, gói tín dụng ưu đãi lần này được xem như một cứu cánh kịp thời.',
      'Khả năng đọc nhanh nhưng thiếu kiểm chứng đã khiến thí sinh dễ ngộ nhận ra những chi tiết quan trọng của đề bài.'
    ],
    correct: 1,
    explanation:
      '"Cứu cánh" có nghĩa gốc là mục đích cuối cùng (đúng ở B, sai ở C do nhầm thành "phao cứu sinh"); "yếu điểm" là điểm cốt yếu chứ không phải điểm yếu (sai ở A); "ngộ nhận" là nhận lầm, không đi với "ra những chi tiết quan trọng" ở D.'
  },
  'm3-hsa-08': {
    id: 'm3-hsa-08',
    subject: 'ngu_van',
    type: 'single_choice',
    label: 'HSA Định tính • Câu 8 [M2 — Lỗi cấu trúc]',
    prompt: 'Xác định câu mắc lỗi cấu trúc ngữ pháp (chập cấu trúc hoặc thiếu thành phần nòng cốt):',
    options: [
      'Bằng việc áp dụng công nghệ định danh điện tử, hội đồng thi đã ngăn chặn hiệu quả tình trạng thi hộ.',
      'Qua kết quả khảo sát hơn 120.000 lượt dự thi năm 2026 cho thấy xu hướng dịch chuyển tổ hợp tự chọn diễn ra rất rõ nét.',
      'Dù quy chế tuyển sinh thu hẹp số phương thức, thí sinh có nền tảng tư duy tốt vẫn nắm giữ lợi thế lớn.',
      'Phổ hồng ngoại là công cụ hữu hiệu giúp nhận diện nhanh các nhóm chức trong phân tử hợp chất hữu cơ.'
    ],
    correct: 1,
    explanation:
      'Câu B mắc lỗi chập cấu trúc quen thuộc trong đề HSA: dùng đồng thời giới từ "Qua..." (biến vế đầu thành trạng ngữ) và động từ "cho thấy" làm câu bị khuyết chủ ngữ.'
  },
  'm3-hsa-09': {
    id: 'm3-hsa-09',
    subject: 'ngu_van',
    type: 'single_choice',
    label: 'HSA Định tính • Câu 9 [M3 — Đọc hiểu ngắn]',
    prompt:
      'Đọc đoạn trích: *"Năm 1865, nhà kinh tế học William Stanley Jevons quan sát thấy khi động cơ hơi nước của James Watt giúp đốt than hiệu quả hơn nhiều lần, tổng lượng than tiêu thụ tại Anh không giảm đi mà lại tăng vọt. Nguyên nhân là do hiệu suất cao làm giảm chi phí vận hành thực tế, khiến máy hơi nước được ứng dụng ồ ạt sang hàng loạt ngành công nghiệp mới. Nghịch lý Jevons cảnh báo rằng các giải pháp cải tiến kỹ thuật thuần túy nhằm tiết kiệm tài nguyên, nếu không đi kèm cơ chế kiểm soát cầu hoặc định giá carbon, hiếm khi tự động làm giảm tổng mức phát thải."*\n\nLuận điểm hàm ẩn cốt lõi tác giả muốn nhấn mạnh qua đoạn trích là gì?',
    options: [
      'Cải tiến hiệu suất công nghệ luôn gây hại cho môi trường và cần bị hạn chế.',
      'Giảm chi phí sử dụng năng lượng là nguyên nhân duy nhất gây ra khủng hoảng khí hậu.',
      'Để giảm tổng mức tiêu thụ tài nguyên thực chất, cần phối hợp đổi mới công nghệ với chính sách điều tiết nhu cầu.',
      'Động cơ hơi nước thế kỷ XIX tiêu thụ nhiều than hơn công nghệ năng lượng hiện đại.'
    ],
    correct: 2,
    explanation:
      'Câu kết nêu rõ cải tiến kỹ thuật thuần túy hiếm khi tự giảm tổng phát thải nếu thiếu cơ chế kiểm soát cầu hoặc định giá carbon. A và B dính bẫy tuyệt đối hóa ("luôn", "duy nhất"); D suy diễn ngoài ngữ liệu.'
  },
  'm3-hsa-10': {
    id: 'm3-hsa-10',
    subject: 'vat_li',
    type: 'single_choice',
    label: 'HSA Khoa học Q02 • Câu 10 [M2 — Vật lí 12]',
    prompt:
      'Một lượng khí lí tưởng xác định ở trạng thái ban đầu có nhiệt độ $27^\\circ\\text{C}$. Người ta đun nóng khí lên $327^\\circ\\text{C}$ đồng thời nén khí sao cho thể tích giảm đi một nửa so với ban đầu. So với trạng thái ban đầu, áp suất $p$ và tốc độ căn quân phương $v_{\\text{rms}}$ của các phân tử khí thay đổi như thế nào?',
    options: [
      '$p$ tăng $4$ lần; $v_{\\text{rms}}$ tăng $\\sqrt{2}$ lần.',
      '$p$ tăng $24{,}2$ lần; $v_{\\text{rms}}$ tăng $2$ lần.',
      '$p$ tăng $4$ lần; $v_{\\text{rms}}$ tăng $2$ lần.',
      '$p$ tăng $2$ lần; $v_{\\text{rms}}$ tăng $\\sqrt{2}$ lần.'
    ],
    correct: 0,
    explanation:
      'Đổi sang thang Kelvin: $T_1 = 300\\text{ K}$, $T_2 = 600\\text{ K} = 2T_1$ (bẫy B do chia trực tiếp $327/27$). Khi $V_2 = V_1/2$ và $T_2 = 2T_1$ thì $\\frac{p_2}{p_1} = \\frac{T_2}{T_1}\\cdot\\frac{V_1}{V_2} = 4$ và $v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$ tăng $\\sqrt{2}$ lần.'
  },
  'm3-hsa-11': {
    id: 'm3-hsa-11',
    subject: 'vat_li',
    type: 'fill_in',
    label: 'HSA Khoa học Q02 • Câu 11 [M2 — Điền số Hạt nhân]',
    prompt:
      'Cho khối lượng proton là $1{,}0073\\text{ amu}$, neutron là $1{,}0087\\text{ amu}$ và hạt nhân $^4_2\\text{He}$ là $4{,}0015\\text{ amu}$; lấy $1\\text{ amu} = 931{,}5\\text{ MeV}/c^2$. Năng lượng liên kết riêng của hạt nhân $^4_2\\text{He}$ bằng bao nhiêu MeV/nucleon (làm tròn đến chữ số hàng phần trăm)?',
    accepted: ['7,10', '7.10', '7,1', '7.1'],
    explanation:
      'Độ hụt khối $\\Delta m = 2(1{,}0073 + 1{,}0087) - 4{,}0015 = 0{,}0305\\text{ amu}$; $W_{lk} = 0{,}0305 \\times 931{,}5 = 28{,}41075\\text{ MeV}$; năng lượng liên kết riêng $\\varepsilon = \\frac{28{,}41075}{4} \\approx 7{,}10\\text{ MeV/nucleon}$.'
  },
  'm3-hsa-12': {
    id: 'm3-hsa-12',
    subject: 'hoa_hoc',
    type: 'single_choice',
    label: 'HSA Khoa học Q02 • Câu 12 [M2 — Phức chất]',
    prompt:
      'Nhỏ từ từ đến dư dung dịch $\\text{HCl}$ đặc vào ống nghiệm chứa dung dịch $\\text{CuSO}_4\\text{ }5\\%$ (màu xanh) thì dung dịch chuyển sang màu vàng. Hiện tượng trên do sự hình thành phức chất nào?',
    options: [
      '$[\\text{Cu}(\\text{H}_2\\text{O})_6]^{2+}$',
      '$[\\text{Cu}(\\text{NH}_3)_4(\\text{H}_2\\text{O})_2]^{2+}$',
      '$[\\text{CuCl}_4]^{2-}$',
      '$[\\text{Cu}(\\text{OH})_4]^{2-}$'
    ],
    correct: 2,
    explanation:
      'Nhỏ $\\text{HCl}$ đặc dư vào dung dịch $\\text{CuSO}_4$ xảy ra phản ứng thế phối tử tạo phức chất tứ diện $[\\text{CuCl}_4]^{2-}$ có màu vàng.'
  },
  'm3-hsa-13': {
    id: 'm3-hsa-13',
    subject: 'hoa_hoc',
    type: 'fill_in',
    label: 'HSA Khoa học Q02 • Câu 13 [M2 — Điền số Hóa học]',
    prompt:
      'Thủy phân $100\\text{ kg}$ gạo chứa $81\\%$ tinh bột rồi lên men toàn bộ lượng glucose thu được thành ethanol với hiệu suất chung cả quá trình đạt $80\\%$. Biết khối lượng riêng của ethanol nguyên chất là $0{,}8\\text{ g/mL}$. Thể tích dung dịch cồn $46^\\circ$ thu được bằng bao nhiêu lít?',
    accepted: ['100'],
    explanation:
      'Khối lượng tinh bột là $81\\text{ kg} = 81\\,000\\text{ g} \\Rightarrow n_{\\text{mắt xích}} = 500\\text{ mol}$. Lượng ethanol tạo thành là $n = 500\\cdot 2\\cdot 0{,}8 = 800\\text{ mol}$, khối lượng $m = 36\\,800\\text{ g}$, thể tích ethanol nguyên chất $V = \\frac{36\\,800}{0{,}8} = 46\\,000\\text{ mL} = 46\\text{ lít}$. Thể tích dung dịch cồn $46^\\circ$ là $46 / 0{,}46 = 100\\text{ lít}$.'
  },
  'm3-hsa-14': {
    id: 'm3-hsa-14',
    subject: 'lich_su',
    type: 'single_choice',
    label: 'HSA Khoa học Q02 • Câu 14 [M2 — Lịch sử 12]',
    prompt:
      'Trong kháng chiến chống thực dân Pháp (1945–1954), chiến dịch nào đánh dấu bước trưởng thành của quân đội ta từ đánh du kích sang đánh tập trung quy mô lớn và khai thông tuyến liên lạc với các nước xã hội chủ nghĩa?',
    options: [
      'Chiến dịch Việt Bắc thu – đông năm 1947.',
      'Chiến dịch Biên giới thu – đông năm 1950.',
      'Chiến dịch Hòa Bình đông – xuân 1951–1952.',
      'Chiến dịch Thượng Lào xuân – hè năm 1953.'
    ],
    correct: 1,
    explanation:
      'Chiến dịch Biên giới thu – đông 1950 là bước nhảy vọt từ đánh du kích sang đánh tập trung quy mô lớn, khai thông biên giới Việt – Trung và mở ra bước ngoặt giành thế chủ động trên chiến trường chính Bắc Bộ.'
  },
  'm3-hsa-15': {
    id: 'm3-hsa-15',
    subject: 'lich_su',
    type: 'single_choice',
    label: 'HSA Khoa học Q02 • Câu 15 [M2 — Lịch sử 12]',
    prompt:
      'Hoạt động đối ngoại nào của Việt Nam diễn ra trong giai đoạn 1975–1985 nhằm mở rộng sự hiện diện và khẳng định vị thế hợp pháp trên diễn đàn đa phương lớn nhất thế giới?',
    options: [
      'Gia nhập Hiệp hội các quốc gia Đông Nam Á (ASEAN).',
      'Ký kết Hiệp định Pa-ri về giải quyết vấn đề Campuchia.',
      'Trở thành thành viên chính thức của Tổ chức Liên hợp quốc (9/1977).',
      'Gia nhập Tổ chức Thương mại Thế giới (WTO).'
    ],
    correct: 2,
    explanation:
      'Việt Nam trở thành thành viên chính thức của Liên hợp quốc ngày 20/9/1977 (giai đoạn 1975–1985); các mốc A (1995), B (1991) và D (2007) đều thuộc thời kỳ Đổi mới.'
  },
  'm3-hsa-16': {
    id: 'm3-hsa-16',
    subject: 'toan',
    type: 'single_choice',
    label: 'HSA M3 Bổ sung • Câu 16 [Markov Rời rạc]',
    prompt:
      'Một robot đứng tại đỉnh $A$ của tứ diện đều $ABCD$. Sau mỗi giây, robot nhảy ngẫu nhiên sang một trong 3 đỉnh còn lại với xác suất bằng nhau ($1/3$). Xác suất để sau đúng $5$ giây, robot đang đứng lại tại đỉnh $A$ bằng:',
    options: ['$\\frac{20}{81}$', '$\\frac{21}{81}$', '$\\frac{61}{243}$', '$\\frac{1}{4}$'],
    correct: 0,
    explanation:
      'Gọi $p_n$ là xác suất robot đứng tại $A$ sau $n$ giây ($p_0 = 1$). Ta có $p_n = \\frac{1}{3}(1 - p_{n-1})$. Lặp liên tiếp trên Casio: $p_1 = 0, p_2 = \\frac{1}{3}, p_3 = \\frac{2}{9}, p_4 = \\frac{7}{27}, p_5 = \\frac{20}{81}$.'
  },
  'm3-hsa-17': {
    id: 'm3-hsa-17',
    subject: 'toan',
    type: 'fill_in',
    label: 'HSA M3 Bổ sung • Câu 17 [Điền số Tâm tỉ cự Oxyz]',
    prompt:
      'Trong không gian $Oxyz$, cho mặt cầu $(S): (x-1)^2 + (y-2)^2 + (z+1)^2 = 4$ và hai điểm $A(3; 0; -1)$, $B(6; 3; -1)$. Giá trị nhỏ nhất của biểu thức $P = MA^2 + 2MB^2$ khi $M \\in (S)$ bằng bao nhiêu?',
    accepted: ['24'],
    explanation:
      'Tâm tỉ cự $G = \\frac{A + 2B}{3} = (5; 2; -1)$. Ta có $GA^2 + 2GB^2 = 8 + 2\\cdot 2 = 12$. Tâm mặt cầu $I(1; 2; -1)$, $R = 2$, $IG = 4 \\Rightarrow \\min MG = 4 - 2 = 2$. Vậy $\\min P = 3\\cdot 2^2 + 12 = 24$.'
  },
  'm3-hsa-18': {
    id: 'm3-hsa-18',
    subject: 'vat_li',
    type: 'fill_in',
    label: 'HSA M3 Bổ sung • Câu 18 [Chu trình p–V Nhiệt động lực]',
    prompt:
      'Xét $0{,}5\\text{ mol}$ khí lí tưởng đơn nguyên tử thực hiện chu trình kín $1 \\to 2 \\to 3 \\to 1$ trên giản đồ $p\\text{–}V$: $1 \\to 2$ đẳng tích tại $4\\text{ lít}$ tăng áp suất từ $10^5\\text{ Pa}$ lên $3\\cdot 10^5\\text{ Pa}$; $2 \\to 3$ là đoạn thẳng nối trạng thái 2 tới $(12\\text{ lít};\\; 10^5\\text{ Pa})$; $3 \\to 1$ nén đẳng áp ở $10^5\\text{ Pa}$. Hiệu suất của chu trình bằng bao nhiêu phần trăm (làm tròn 2 chữ số thập phân)?',
    accepted: ['26,67', '26.67'],
    explanation:
      'Công $A\' = S_{\\Delta 123} = 800\\text{ J}$. Trên $1 \\to 2$ thu $1200\\text{ J}$. Trên đoạn thẳng $2 \\to 3$, khí chỉ thu nhiệt từ $4\\text{ lít}$ đến điểm đổi chiều $V_0 = 10\\text{ lít}$ (không phải toàn đoạn tới $12\\text{ lít}$) với $Q_{23}^+ = 1800\\text{ J}$. Tổng nhiệt nhận $= 3000\\text{ J} \\Rightarrow H = \\frac{800}{3000} \\approx 26{,}67\\%$.'
  },
  'm3-hsa-19': {
    id: 'm3-hsa-19',
    subject: 'hoa_hoc',
    type: 'fill_in',
    label: 'HSA M3 Bổ sung • Câu 19 [Quy đổi Fe–O & AgNO3]',
    prompt:
      'Hòa tan hoàn toàn $16{,}00\\text{ g}$ hỗn hợp rắn $X$ gồm $\\text{Fe}$ và các oxide sắt vào dung dịch chứa $0{,}64\\text{ mol HCl}$ và $0{,}08\\text{ mol NaNO}_3$ thu được $1{,}9832\\text{ lít}$ (đkc) khí $\\text{NO}$ (sản phẩm khử duy nhất) và dung dịch $Y$ chỉ chứa các muối chloride trung hòa. Cho $\\text{AgNO}_3$ dư vào $Y$ thu được bao nhiêu gam kết tủa (làm tròn 2 chữ số thập phân)?',
    accepted: ['109,12', '109.12'],
    explanation:
      '$n_{\\text{NO}} = 0{,}08\\text{ mol}$. Bảo toàn $\\text{H}^+$: $0{,}64 = 4\\cdot 0{,}08 + 2n_{\\text{O}} \\Rightarrow n_{\\text{O}} = 0{,}16\\text{ mol} \\Rightarrow n_{\\text{Fe}} = 0{,}24\\text{ mol}$. Giải hệ bảo toàn Fe và điện tích: $n_{\\text{Fe}^{2+}} = 0{,}16\\text{ mol}$, $n_{\\text{Fe}^{3+}} = 0{,}08\\text{ mol}$. Kết tủa gồm $0{,}64\\text{ mol AgCl}$ và $0{,}16\\text{ mol Ag}$ $\\Rightarrow m = 109{,}12\\text{ g}$.'
  },
  'm3-hsa-20': {
    id: 'm3-hsa-20',
    subject: 'lich_su',
    type: 'single_choice',
    label: 'HSA M3 Bổ sung • Câu 20 [Đối chiếu Giơ-ne-vơ vs Pa-ri]',
    prompt:
      'So với Hiệp định Giơ-ne-vơ (1954), thắng lợi ngoại giao tại Hiệp định Pa-ri (1973) tạo ra chuyển biến mang tính bước ngoặt trực tiếp nào đối với cục diện chiến trường miền Nam Việt Nam?',
    options: [
      'Lần đầu tiên các nước lớn công nhận các quyền dân tộc cơ bản của nhân dân Việt Nam.',
      'Chấm dứt hoàn toàn sự can thiệp kinh tế và viện trợ quân sự của Mỹ cho chính quyền Sài Gòn.',
      'Làm thay đổi căn bản tương quan lực lượng có lợi cho cách mạng khi quân Mỹ rút hết nhưng lực lượng vũ trang cách mạng vẫn ở lại miền Nam.',
      'Buộc chính quyền Sài Gòn phải chấm dứt ngay các chiến dịch "tràn ngập lãnh thổ" và tổ chức tổng tuyển cử tự do.'
    ],
    correct: 2,
    explanation:
      'Loại A (bẫy "lần đầu tiên" — đã có ở Giơ-ne-vơ 1954); loại B (bẫy tuyệt đối hóa "hoàn toàn" — Mỹ vẫn để lại cố vấn và tiếp tục viện trợ); loại D (Sài Gòn phá hoại bằng "tràn ngập lãnh thổ"). Chọn C.'
  },

  // ==================== PHẦN B: 20 CÂU TSA PHÂN HÓA CAO (ĐỦ 5 ĐỊNH DẠNG) ====================
  'm3-tsa-01': {
    id: 'm3-tsa-01',
    subject: 'toan',
    type: 'single_choice',
    label: 'TSA Toán • Câu 1 [Số học đồng dư]',
    prompt: 'Số dư khi chia $2^{2027}$ cho $11$ là:',
    options: ['1', '3', '7', '9'],
    correct: 2,
    explanation:
      'Chia $2027 = 10 \\times 202 + 7$. Theo định lý Fermat nhỏ, $2^{10} \\equiv 1 \\pmod{11}$; suy ra $2^{2027} \\equiv 2^7 = 128 \\equiv 7 \\pmod{11}$ (vì $128 = 11\\times 11 + 7$).'
  },
  'm3-tsa-02': {
    id: 'm3-tsa-02',
    subject: 'toan',
    type: 'multi_choice',
    label: 'TSA Toán • Câu 2 [Chọn nhiều đáp án]',
    prompt:
      'Xét tập hợp $S = \\{1; 2; 3; \\dots; 100\\}$. Chọn **TẤT CẢ** các phát biểu đúng:',
    options: [
      'A. Có đúng 16 phần tử thuộc $S$ chia hết cho cả 2 và 3.',
      'B. Có đúng 3 phần tử thuộc $S$ đồng thời chia hết cho 2, 3 và 5.',
      'C. Có đúng 67 phần tử thuộc $S$ chia hết cho 2 hoặc chia hết cho 3.',
      'D. Có đúng 54 phần tử thuộc $S$ chia hết cho 2 hoặc chia hết cho 3 nhưng không chia hết cho 5.',
      'E. Có đúng 30 phần tử thuộc $S$ không chia hết cho bất kỳ số nào trong ba số 2, 3, 5.'
    ],
    correct: [0, 1, 2, 3],
    explanation:
      '$|A_2| = 50,\\; |A_3| = 33,\\; |A_5| = 20$; $|A_2 \\cap A_3| = 16$ (A đúng); $|A_2 \\cap A_3 \\cap A_5| = 3$ (B đúng); $|A_2 \\cup A_3| = 50 + 33 - 16 = 67$ (C đúng). Số phần tử thuộc $(A_2 \\cup A_3) \\cap A_5$ bằng $10 + 6 - 3 = 13$, nên D đúng ($67 - 13 = 54$). E sai vì $|A_2 \\cup A_3 \\cup A_5| = 67 + 20 - 13 = 74$, còn lại $26$ phần tử.'
  },
  'm3-tsa-03': {
    id: 'm3-tsa-03',
    subject: 'toan',
    type: 'true_false_matrix',
    label: 'TSA Toán • Câu 3 [Đúng/Sai 4 ý — Tối ưu hình trụ]',
    prompt:
      'Một xưởng chế tạo thùng hình trụ không nắp bằng tôn mỏng có thể tích cố định $V = 8\\pi\\text{ dm}^3$ (bỏ qua độ dày mép hàn). Gọi $r$ và $h$ (dm) là bán kính đáy và chiều cao thùng. Xét tính Đúng/Sai của từng mệnh đề:',
    statements: [
      { id: 'a', text: 'Diện tích toàn phần vật liệu cần dùng tính theo $r$ là $S(r) = \\pi r^2 + \\frac{16\\pi}{r}$.', correct: true },
      { id: 'b', text: 'Để tiết kiệm vật liệu tối đa, tỉ số tối ưu giữa chiều cao và bán kính đáy phải thỏa $h = 2r$.', correct: false },
      { id: 'c', text: 'Diện tích vật liệu nhỏ nhất để chế tạo thùng là $12\\pi\\text{ dm}^2$.', correct: true },
      { id: 'd', text: 'Nếu chi phí làm mặt đáy đắt gấp 2 lần chi phí làm mặt xung quanh trên mỗi $\\text{dm}^2$, bán kính tối ưu sẽ nhỏ hơn $2\\text{ dm}$.', correct: true }
    ],
    explanation:
      'Từ $V = \\pi r^2 h = 8\\pi \\Rightarrow h = \\frac{8}{r^2}$, nên $S(r) = \\pi r^2 + 2\\pi r h = \\pi r^2 + \\frac{16\\pi}{r}$ (a đúng). Đạo hàm $S\'(r) = 0 \\Leftrightarrow r = 2\\text{ dm} \\Rightarrow h = 2\\text{ dm} = r$ (b sai vì $h = r$, không phải $2r$), khi đó $S_{\\min} = 12\\pi\\text{ dm}^2$ (c đúng). Nếu chi phí đáy gấp đôi: $C(r) = 2\\pi r^2 + \\frac{16\\pi}{r}$ đạt cực tiểu tại $r = \\sqrt[3]{4} < 2\\text{ dm}$ (d đúng).'
  },
  'm3-tsa-04': {
    id: 'm3-tsa-04',
    subject: 'toan',
    type: 'fill_in',
    label: 'TSA Toán • Câu 4 [Điền số — Trả góp]',
    prompt:
      'Một sinh viên vay gói học tập $100$ triệu đồng với lãi suất cố định $1\\%$/tháng (lãi kép trên dư nợ giảm dần). Bắt đầu từ cuối tháng thứ nhất, sinh viên hoàn trả đều đặn mỗi tháng đúng $X$ triệu đồng và trả hết nợ sau đúng $12$ tháng. Giá trị của $X$ (triệu đồng, làm tròn đến hai chữ số thập phân) là:',
    accepted: ['8,88', '8.88'],
    explanation:
      'Áp dụng công thức trả góp đều $X = \\frac{P \\cdot r(1+r)^n}{(1+r)^n - 1}$ với $P = 100$, $r = 0{,}01$, $n = 12$: $X = \\frac{100 \\cdot 0{,}01 \\cdot 1{,}01^{12}}{1{,}01^{12} - 1} \\approx 8{,}88$ triệu đồng.'
  },
  'm3-tsa-05': {
    id: 'm3-tsa-05',
    subject: 'toan',
    type: 'drag_drop',
    label: 'TSA Toán • Câu 5 [Kéo thả — Quy hoạch động cầu thang]',
    prompt: 'Kéo các số thích hợp từ kho vào từng ô trống:',
    segments: [
      'Số cách leo hết cầu thang gồm 8 bậc nếu mỗi bước đi 1 hoặc 2 bậc là: ',
      '. Số cách leo hết cầu thang 8 bậc nói trên nếu bậc số 4 bị hỏng không được đặt chân lên là: ',
      '. Số cách leo hết cầu thang gồm 5 bậc nếu mỗi bước đi 1, 2 hoặc 3 bậc là: ',
      '.'
    ],
    wordBank: ['9', '13', '15', '21', '34'],
    correct: ['34', '9', '13'],
    explanation:
      'Ô 1 theo dãy Fibonacci: $1, 2, 3, 5, 8, 13, 21, 34$. Ô 2 có bậc 4 hỏng ($f(4)=0$), truy hồi $1, 1, 2, 3, 0, 3, 3, 6, 9$. Ô 3 theo dãy Tribonacci: $f(1)=1, f(2)=2, f(3)=4, f(4)=7, f(5)=13$.'
  },
  'm3-tsa-06': {
    id: 'm3-tsa-06',
    subject: 'toan',
    type: 'fill_in',
    label: 'TSA Toán • Câu 6 [Điền số — Mặt cầu tứ diện vuông]',
    prompt:
      'Cho hình chóp $S.ABC$ có ba cạnh $SA, SB, SC$ đôi một vuông góc với độ dài lần lượt là $2$, $3$ và $6$. Bán kính mặt cầu ngoại tiếp hình chóp $S.ABC$ bằng bao nhiêu?',
    accepted: ['3,5', '3.5', '7/2'],
    explanation:
      'Tứ diện vuông $S.ABC$ nội tiếp hình hộp chữ nhật kích thước $2 \\times 3 \\times 6$, nên bán kính mặt cầu ngoại tiếp bằng nửa đường chéo hình hộp: $R = \\frac{1}{2}\\sqrt{2^2 + 3^2 + 6^2} = \\frac{7}{2} = 3{,}5$.'
  },
  'm3-tsa-07': {
    id: 'm3-tsa-07',
    subject: 'ngu_van',
    type: 'single_choice',
    label: 'TSA Đọc hiểu • Câu 7 [Chọn 1 — Pin thể rắn]',
    passage:
      '### Pin thể rắn (Solid-State Battery) và Nút thắt Thương mại hóa\n\nPin lithium-ion truyền thống sử dụng chất điện phân lỏng hữu cơ đã thống trị ngành xe điện suốt hai thập kỷ, nhưng đang tiệm cận giới hạn vật lí về mật độ năng lượng (khoảng 250–300 Wh/kg) và tiềm ẩn rủi ro quá nhiệt do hiện tượng mọc nhánh tinh thể lithium (dendrite) xuyên thủng màng ngăn. Pin thể rắn (solid-state battery – SSB) thay thế hoàn toàn chất điện phân lỏng dễ cháy bằng lớp gốm oxide, sulfide hoặc polymer rắn, cho phép sử dụng cực dương lithium kim loại nguyên chất để đẩy mật độ năng lượng lên ngưỡng 400–500 Wh/kg đồng thời rút ngắn đáng kể thời gian sạc.\n\nTuy nhiên, lộ trình thương mại hóa SSB liên tục bị lùi mốc không phải vì rào cản lý thuyết mà vì ba nút thắt công nghệ chế tạo: (1) Độ dẫn ion của nhiều vật liệu điện phân rắn ở nhiệt độ phòng vẫn thấp hơn điện phân lỏng; (2) Hiện tượng giãn nở thể tích của lithium kim loại trong chu kỳ nạp – xả tạo ra các khe hở vi mô tại bề mặt tiếp xúc rắn – rắn, làm tăng nhanh điện trở nội; và (3) Chi phí dây chuyền sản xuất sạch tuyệt đối (đặc biệt với chất điện phân sulfide cực kỳ nhạy ẩm, dễ sinh khí độc $\\text{H}_2\\text{S}$ khi gặp hơi nước) cao gấp 3–4 lần dây chuyền pin lỏng hiện hữu. Do đó, nhiều nhà sản xuất lớn đang chọn bước đệm "pin bán rắn" (semi-solid) trong giai đoạn 2026–2029 thay vì chờ đợi đột phá toàn phần.',
    prompt: 'Mục đích chính của tác giả khi viết đoạn văn bản trên là gì?',
    options: [
      'Chứng minh pin lithium-ion điện phân lỏng đã hoàn toàn lỗi thời và cần bị cấm lưu hành.',
      'Phân tích ưu thế vượt trội của pin thể rắn đồng thời lý giải các rào cản kỹ thuật khiến quá trình thương mại hóa bị chậm lại.',
      'So sánh độ an toàn của chất điện phân sulfide so với chất điện phân gốm oxide trong phòng thí nghiệm.',
      'Kêu gọi người tiêu dùng chuyển sang mua xe sử dụng pin bán rắn trước năm 2029.'
    ],
    correct: 1,
    explanation:
      'Đoạn 1 trình bày lợi thế của SSB so với pin lỏng; đoạn 2 phân tích ba nút thắt công nghệ khiến thương mại hóa chậm lại. A và D suy diễn quá phạm vi văn bản; C chỉ là một chi tiết nhỏ.'
  },
  'm3-tsa-08': {
    id: 'm3-tsa-08',
    subject: 'ngu_van',
    type: 'true_false_matrix',
    label: 'TSA Đọc hiểu • Câu 8 [Đúng/Sai 4 ý — Pin thể rắn]',
    passage:
      '### Pin thể rắn (Solid-State Battery) và Nút thắt Thương mại hóa\n\nPin lithium-ion truyền thống sử dụng chất điện phân lỏng hữu cơ đã thống trị ngành xe điện suốt hai thập kỷ, nhưng đang tiệm cận giới hạn vật lí về mật độ năng lượng (khoảng 250–300 Wh/kg) và tiềm ẩn rủi ro quá nhiệt do hiện tượng mọc nhánh tinh thể lithium (dendrite) xuyên thủng màng ngăn. Pin thể rắn (solid-state battery – SSB) thay thế hoàn toàn chất điện phân lỏng dễ cháy bằng lớp gốm oxide, sulfide hoặc polymer rắn, cho phép sử dụng cực dương lithium kim loại nguyên chất để đẩy mật độ năng lượng lên ngưỡng 400–500 Wh/kg đồng thời rút ngắn đáng kể thời gian sạc.\n\nTuy nhiên, lộ trình thương mại hóa SSB liên tục bị lùi mốc không phải vì rào cản lý thuyết mà vì ba nút thắt công nghệ chế tạo: (1) Độ dẫn ion của nhiều vật liệu điện phân rắn ở nhiệt độ phòng vẫn thấp hơn điện phân lỏng; (2) Hiện tượng giãn nở thể tích của lithium kim loại trong chu kỳ nạp – xả tạo ra các khe hở vi mô tại bề mặt tiếp xúc rắn – rắn, làm tăng nhanh điện trở nội; và (3) Chi phí dây chuyền sản xuất sạch tuyệt đối (đặc biệt với chất điện phân sulfide cực kỳ nhạy ẩm, dễ sinh khí độc $\\text{H}_2\\text{S}$ khi gặp hơi nước) cao gấp 3–4 lần dây chuyền pin lỏng hiện hữu. Do đó, nhiều nhà sản xuất lớn đang chọn bước đệm "pin bán rắn" (semi-solid) trong giai đoạn 2026–2029 thay vì chờ đợi đột phá toàn phần.',
    prompt: 'Dựa vào văn bản, xác định tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: 'a', text: 'Sự hình thành các nhánh tinh thể dendrite xuyên thủng màng ngăn là một trong những nguyên nhân gây rủi ro quá nhiệt ở pin lithium-ion lỏng.', correct: true },
      { id: 'b', text: 'Rào cản lớn nhất khiến pin thể rắn chưa thể thương mại hóa đại trà là giới hạn lý thuyết về mật độ năng lượng chưa đạt 400 Wh/kg.', correct: false },
      { id: 'c', text: 'Điện trở nội của pin thể rắn có thể tăng nhanh trong quá trình sử dụng do phát sinh khe hở vi mô tại giao diện tiếp xúc rắn – rắn.', correct: true },
      { id: 'd', text: 'Mọi loại vật liệu điện phân rắn đều giải phóng khí độc H2S khi tiếp xúc với hơi nước trong không khí.', correct: false }
    ],
    explanation:
      'a và c khớp trực tiếp dữ liệu văn bản; b sai do bẫy đảo ngược (văn bản khẳng định lùi mốc "không phải vì rào cản lý thuyết"); d sai do bẫy tuyệt đối hóa "Mọi loại" (chỉ chất điện phân sulfide nhạy ẩm sinh $\\text{H}_2\\text{S}$).'
  },
  'm3-tsa-09': {
    id: 'm3-tsa-09',
    subject: 'ngu_van',
    type: 'drag_drop',
    label: 'TSA Đọc hiểu • Câu 9 [Kéo thả — So sánh Pin]',
    passage:
      '### Pin thể rắn (Solid-State Battery) và Nút thắt Thương mại hóa\n\nPin lithium-ion truyền thống sử dụng chất điện phân lỏng hữu cơ đã thống trị ngành xe điện suốt hai thập kỷ, nhưng đang tiệm cận giới hạn vật lí về mật độ năng lượng (khoảng 250–300 Wh/kg) và tiềm ẩn rủi ro quá nhiệt do hiện tượng mọc nhánh tinh thể lithium (dendrite) xuyên thủng màng ngăn. Pin thể rắn (solid-state battery – SSB) thay thế hoàn toàn chất điện phân lỏng dễ cháy bằng lớp gốm oxide, sulfide hoặc polymer rắn, cho phép sử dụng cực dương lithium kim loại nguyên chất để đẩy mật độ năng lượng lên ngưỡng 400–500 Wh/kg đồng thời rút ngắn đáng kể thời gian sạc.',
    prompt: 'Kéo các cụm từ thích hợp vào bảng tóm tắt thông tin:',
    segments: [
      'Pin lithium-ion lỏng: Mật độ năng lượng ',
      '; Rủi ro điển hình ',
      '. Pin thể rắn (SSB): Chất điện phân ',
      '; Nút thắt sản xuất/vận hành ',
      '.'
    ],
    wordBank: ['Gốm/sulfide/polymer rắn', '250–300 Wh/kg', 'Dễ cháy, mọc dendrite', 'Khe hở rắn – rắn & chi phí'],
    correct: ['250–300 Wh/kg', 'Dễ cháy, mọc dendrite', 'Gốm/sulfide/polymer rắn', 'Khe hở rắn – rắn & chi phí'],
    explanation: 'Trích xuất chính xác thông tin song song từ hai đoạn văn bản.'
  },
  'm3-tsa-10': {
    id: 'm3-tsa-10',
    subject: 'ngu_van',
    type: 'fill_in',
    label: 'TSA Đọc hiểu • Câu 10 [Điền từ — Pin bán rắn]',
    passage:
      'Nhiều nhà sản xuất lớn đang chọn bước đệm "pin bán rắn" (semi-solid) trong giai đoạn 2026–2029 thay vì chờ đợi đột phá toàn phần.',
    prompt:
      'Theo đoạn văn bản, loại pin nào đang được nhiều nhà sản xuất chọn làm giải pháp trung gian (bước đệm) trong giai đoạn 2026–2029? (Điền chính xác cụm gồm 3 tiếng từ văn bản):',
    accepted: ['pin bán rắn'],
    explanation: 'Trích nguyên văn cụm 3 tiếng "pin bán rắn" từ câu cuối văn bản.'
  },
  'm3-tsa-11': {
    id: 'm3-tsa-11',
    subject: 'khtn_tsa',
    type: 'single_choice',
    label: 'TSA Khoa học • Câu 11 [Chọn 1 — Thực nghiệm H2O2]',
    passage:
      '### Thực nghiệm Phân hủy $\\text{H}_2\\text{O}_2$ & Hai Giả thuyết Xung đột\n\nKhảo sát tốc độ ban đầu $v_0$ ($\\text{mL O}_2/\\text{phút}$) của phản ứng phân hủy $\\text{H}_2\\text{O}_2$ trong $50\\text{ mL}$ dung dịch:\n\n| Thí nghiệm | Xúc tác | $[\\text{H}_2\\text{O}_2]$ (M) | $T$ ($^\\circ\\text{C}$) | $v_0$ ($\\text{mL O}_2/\\text{phút}$) |\n| :--- | :--- | :---: | :---: | :---: |\n| 1 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 20 | 4,0 |\n| 2 | $\\text{MnO}_2$ (0,1 g) | 1,0 | 20 | 8,0 |\n| 3 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 40 | 36,0 |\n| 4 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 60 | 108,0 |\n| 5 | Catalase | 0,5 | 20 | 42,0 |\n| 6 | Catalase | 0,5 | 37 | 95,0 |\n| 7 | Catalase | 0,5 | 60 | 2,5 |\n\n- **Giả thuyết 1:** Nhiệt độ $60^\\circ\\text{C}$ phá vỡ cấu trúc không gian bậc ba của protein catalase (biến tính không thuận nghịch), khiến tâm hoạt động mất khả năng gắn kết $\\text{H}_2\\text{O}_2$.\n- **Giả thuyết 2:** Phân tử catalase vẫn nguyên vẹn ở $60^\\circ\\text{C}$, nhưng tại nhiệt độ cao, tốc độ khuếch tán hỗn loạn của $\\text{H}_2\\text{O}_2$ quá nhanh khiến cơ chất không kịp tạo phức trung gian bền với bề mặt xúc tác.',
    prompt:
      'Cặp thí nghiệm nào cho phép kết luận chính xác nhất rằng tốc độ phản ứng tỉ lệ bậc nhất với nồng độ $\\text{H}_2\\text{O}_2$ khi dùng xúc tác $\\text{MnO}_2$?',
    options: [
      'Thí nghiệm 1 và Thí nghiệm 3.',
      'Thí nghiệm 1 và Thí nghiệm 2.',
      'Thí nghiệm 2 và Thí nghiệm 5.',
      'Thí nghiệm 3 và Thí nghiệm 4.'
    ],
    correct: 1,
    explanation:
      'Theo nguyên tắc cố định biến *ceteris paribus*, chỉ Thí nghiệm 1 và 2 giữ nguyên xúc tác ($\\text{MnO}_2$) và nhiệt độ ($20^\\circ\\text{C}$), thay đổi duy nhất $[\\text{H}_2\\text{O}_2]$ tăng gấp đôi ($0{,}5 \\to 1{,}0\\text{ M}$) làm $v_0$ tăng gấp đôi ($4{,}0 \\to 8{,}0\\text{ mL/phút}$).'
  },
  'm3-tsa-12': {
    id: 'm3-tsa-12',
    subject: 'khtn_tsa',
    type: 'true_false_matrix',
    label: 'TSA Khoa học • Câu 12 [Đúng/Sai 4 ý — Thực nghiệm H2O2]',
    passage:
      '### Thực nghiệm Phân hủy $\\text{H}_2\\text{O}_2$ & Hai Giả thuyết Xung đột\n\n| Thí nghiệm | Xúc tác | $[\\text{H}_2\\text{O}_2]$ (M) | $T$ ($^\\circ\\text{C}$) | $v_0$ ($\\text{mL O}_2/\\text{phút}$) |\n| :--- | :--- | :---: | :---: | :---: |\n| 1 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 20 | 4,0 |\n| 2 | $\\text{MnO}_2$ (0,1 g) | 1,0 | 20 | 8,0 |\n| 3 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 40 | 36,0 |\n| 4 | $\\text{MnO}_2$ (0,1 g) | 0,5 | 60 | 108,0 |\n| 5 | Catalase | 0,5 | 20 | 42,0 |\n| 6 | Catalase | 0,5 | 37 | 95,0 |\n| 7 | Catalase | 0,5 | 60 | 2,5 |',
    prompt: 'Dựa vào bảng số liệu thực nghiệm, xác định tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: 'a', text: 'Trong các thí nghiệm 1, 3 và 4, biến độc lập là nhiệt độ T và biến phụ thuộc là tốc độ thoát khí v0.', correct: true },
      { id: 'b', text: 'Tại 20°C với cùng nồng độ H2O2 0,5 M, hiệu quả xúc tác của enzyme catalase cao hơn gấp hơn 10 lần so với 0,1 g MnO2.', correct: true },
      { id: 'c', text: 'Nếu lặp lại Thí nghiệm 4 với nồng độ H2O2 1,0 M ở 60°C, tốc độ v0 dự kiến giảm xuống còn 54,0 mL/phút.', correct: false },
      { id: 'd', text: 'Có thể so sánh trực tiếp Thí nghiệm 2 và Thí nghiệm 6 để kết luận ảnh hưởng của nhiệt độ lên xúc tác.', correct: false }
    ],
    explanation:
      'a đúng (TN 1, 3, 4 chỉ đổi $T$); b đúng ($42{,}0 / 4{,}0 = 10{,}5 > 10$); c sai vì tăng nồng độ gấp đôi phải làm tốc độ tăng gấp đôi ($216{,}0\\text{ mL/phút}$); d sai vì TN 2 và 6 khác đồng thời 3 biến (xúc tác, nồng độ, nhiệt độ) gây nhiễu biến.'
  },
  'm3-tsa-13': {
    id: 'm3-tsa-13',
    subject: 'khtn_tsa',
    type: 'multi_choice',
    label: 'TSA Khoa học • Câu 13 [Chọn nhiều — Hai giả thuyết]',
    passage:
      '- **Giả thuyết 1:** Nhiệt độ $60^\\circ\\text{C}$ phá vỡ cấu trúc không gian bậc ba của protein catalase (biến tính không thuận nghịch), khiến tâm hoạt động mất khả năng gắn kết $\\text{H}_2\\text{O}_2$.\n- **Giả thuyết 2:** Phân tử catalase vẫn nguyên vẹn ở $60^\\circ\\text{C}$, nhưng tại nhiệt độ cao, tốc độ khuếch tán hỗn loạn của $\\text{H}_2\\text{O}_2$ quá nhanh khiến cơ chất không kịp tạo phức trung gian bền với bề mặt xúc tác.',
    prompt: 'Chọn **TẤT CẢ** các phát biểu đúng khi đối chiếu Giả thuyết 1 và Giả thuyết 2:',
    options: [
      'A. Cả hai giả thuyết đều thừa nhận tốc độ phản ứng xúc tác bởi catalase giảm mạnh ở 60°C.',
      'B. Giả thuyết 1 giải thích hiện tượng dựa trên sự biến đổi cấu trúc nội tại của enzyme, còn Giả thuyết 2 dựa trên động học va chạm của cơ chất.',
      'C. Số liệu ở Thí nghiệm 4 (MnO2 ở 60°C đạt 108,0 mL/phút) ủng hộ mạnh mẽ Giả thuyết 2.',
      'D. Theo Giả thuyết 1, nếu hạ nhiệt độ dung dịch catalase sau khi đã đun 60°C về lại 37°C, tốc độ phản ứng vẫn không thể phục hồi về mức 95,0 mL/phút.'
    ],
    correct: [0, 1, 3],
    explanation:
      'A, B và D chính xác. C sai vì TN 4 cho thấy tại $60^\\circ\\text{C}$ phản ứng trên xúc tác vô cơ $\\text{MnO}_2$ vẫn tăng mạnh lên $108{,}0\\text{ mL/phút}$ — tức sự khuếch tán nhanh ở $60^\\circ\\text{C}$ không ngăn phản ứng diễn ra (TN 4 phản bác Giả thuyết 2).'
  },
  'm3-tsa-14': {
    id: 'm3-tsa-14',
    subject: 'khtn_tsa',
    type: 'drag_drop',
    label: 'TSA Khoa học • Câu 14 [Kéo thả — Thí nghiệm phân định]',
    passage:
      '- **Giả thuyết 1:** Biến tính protein không thuận nghịch ở $60^\\circ\\text{C}$.\n- **Giả thuyết 2:** Cấu trúc catalase vẫn nguyên vẹn ở $60^\\circ\\text{C}$, chỉ do $\\text{H}_2\\text{O}_2$ khuếch tán quá nhanh.',
    prompt:
      'Nhóm nghiên cứu đun dung dịch enzyme catalase riêng lẻ ở $60^\\circ\\text{C}$ trong 10 phút, làm nguội trở về đúng $37^\\circ\\text{C}$ rồi mới thêm vào $\\text{H}_2\\text{O}_2\\text{ }0{,}5\\text{ M}$. Kéo phương án đúng vào hai kịch bản:',
    segments: [
      'Kịch bản 1: Tốc độ đo được tại 37°C đạt xấp xỉ 94,5 mL/phút → ',
      '. Kịch bản 2: Tốc độ đo được tại 37°C chỉ đạt dưới 3,0 mL/phút → ',
      '.'
    ],
    wordBank: ['Ủng hộ Giả thuyết 1', 'Ủng hộ Giả thuyết 2'],
    correct: ['Ủng hộ Giả thuyết 2', 'Ủng hộ Giả thuyết 1'],
    explanation:
      'Nếu làm nguội về $37^\\circ\\text{C}$ mà tốc độ phục hồi (~94,5 mL/phút), catalase chưa bị biến tính (ủng hộ Giả thuyết 2). Nếu vẫn dưới 3,0 mL/phút, enzyme đã biến tính không thuận nghịch (ủng hộ Giả thuyết 1).'
  },
  'm3-tsa-15': {
    id: 'm3-tsa-15',
    subject: 'khtn_tsa',
    type: 'fill_in',
    label: 'TSA Khoa học • Câu 15 [Điền số — Van\'t Hoff]',
    passage:
      'Thí nghiệm 1 ($\\text{MnO}_2$, $20^\\circ\\text{C}$): $v_0 = 4{,}0\\text{ mL/phút}$. Thí nghiệm 3 ($\\text{MnO}_2$, $40^\\circ\\text{C}$): $v_0 = 36{,}0\\text{ mL/phút}$.',
    prompt:
      'Trong khoảng $20^\\circ\\text{C}$ đến $40^\\circ\\text{C}$ với xúc tác $\\text{MnO}_2$, giả sử phản ứng tuân theo quy tắc Van\'t Hoff $\\frac{v_2}{v_1} = \\gamma^{(T_2 - T_1)/10}$. Tính giá trị hệ số nhiệt độ $\\gamma$:',
    accepted: ['3'],
    explanation:
      '$\\frac{36{,}0}{4{,}0} = \\gamma^{(40 - 20)/10} \\Rightarrow 9 = \\gamma^2 \\Rightarrow \\gamma = 3$.'
  },
  'm3-tsa-16': {
    id: 'm3-tsa-16',
    subject: 'khtn_tsa',
    type: 'single_choice',
    label: 'TSA Khoa học Bổ sung • Câu 16 [Enzyme Sucrase — Biến kiểm soát]',
    passage:
      '### Động học Enzyme Sucrase & Chất ức chế\n\nKhảo sát enzyme Sucrase thủy phân cơ chất $S$ ở nhiệt độ cố định $37^\\circ\\text{C}$ và dung dịch đệm $\\text{pH} = 6{,}5$ với nồng độ enzyme cố định $10\\text{ nM}$:\n- **Lô 1 (Đối chứng):** $V_{\\max} = 120\\text{ }\\mu\\text{M/phút}$, $K_M = 10\\text{ mM}$ ($v_0 = 40{,}0$ tại $[S]=5$; $60{,}0$ tại $[S]=10$; $110{,}8$ tại $[S]=120$).\n- **Lô 2 (+ Chất ức chế $X$ $5\\text{ }\\mu\\text{M}$):** $v_0 = 17{,}1$ tại $[S]=5$; $30{,}0$ tại $[S]=10$; $60{,}0$ tại $[S]=30$; $96{,}0$ tại $[S]=120$ (tiệm cận $120$).\n- **Lô 3 (+ Chất ức chế $Y$ $5\\text{ }\\mu\\text{M}$):** $v_0 = 20{,}0$ tại $[S]=5$; $30{,}0$ tại $[S]=10$; $45{,}0$ tại $[S]=30$; $55{,}4$ tại $[S]=120$ (tiệm cận $60$).',
    prompt: 'Trong thiết kế thí nghiệm trên, những đại lượng nào đóng vai trò là **biến kiểm soát**?',
    options: [
      'Nồng độ cơ chất $[S]$ và loại chất ức chế.',
      'Tốc độ phản ứng ban đầu $v_0$.',
      'Nhiệt độ ($37^\\circ\\text{C}$), pH ($6{,}5$) và nồng độ enzyme ($10\\text{ nM}$).',
      'Giá trị hằng số $K_M$ và tốc độ cực đại $V_{\\max}$.'
    ],
    correct: 2,
    explanation:
      'Biến độc lập là $[S]$ và loại chất ức chế; biến phụ thuộc là $v_0$; các yếu tố giữ cố định ở mọi lô ($37^\\circ\\text{C}$, $\\text{pH}=6{,}5$, nồng độ enzyme $10\\text{ nM}$) là biến kiểm soát.'
  },
  'm3-tsa-17': {
    id: 'm3-tsa-17',
    subject: 'khtn_tsa',
    type: 'fill_in',
    label: 'TSA Khoa học Bổ sung • Câu 17 [Điền số — $K_M$ biểu kiến]',
    passage:
      'Lô 1 (Đối chứng): $V_{\\max} = 120\\text{ }\\mu\\text{M/phút}$, $K_M = 10\\text{ mM}$. Lô 2 (+ Chất ức chế $X$): $V_{\\max}$ vẫn tiệm cận $120\\text{ }\\mu\\text{M/phút}$ và đạt $v_0 = 60{,}0\\text{ }\\mu\\text{M/phút}$ tại $[S] = 30\\text{ mM}$.',
    prompt:
      'Giá trị hằng số Michaelis biểu kiến ($K_M^{\\text{bk}}$) của enzyme trong Lô 2 (có chất ức chế $X$) bằng bao nhiêu mM?',
    accepted: ['30'],
    explanation:
      'Theo phương trình Michaelis–Menten, $K_M$ là nồng độ cơ chất tại đó $v_0 = \\frac{V_{\\max}}{2}$. Ở Lô 2, $V_{\\max} = 120$ nên $v_0 = 60{,}0$ đạt tại $[S] = 30\\text{ mM} \\Rightarrow K_M^{\\text{bk}} = 30\\text{ mM}$.'
  },
  'm3-tsa-18': {
    id: 'm3-tsa-18',
    subject: 'khtn_tsa',
    type: 'drag_drop',
    label: 'TSA Khoa học Bổ sung • Câu 18 [Kéo thả — Cơ chế ức chế]',
    passage:
      'Lô 2 (+$X$): $V_{\\max}$ không đổi ($120$), $K_M$ tăng từ $10 \\to 30\\text{ mM}$. Lô 3 (+$Y$): $K_M$ không đổi ($10\\text{ mM}$), $V_{\\max}$ giảm từ $120 \\to 60$.',
    prompt: 'Kéo đúng thuật ngữ trong kho để hoàn thiện kết luận khoa học:',
    segments: [
      'Chất X là chất ',
      ' vì nó làm KM biểu kiến ',
      ' so với lô đối chứng trong khi Vmax vẫn ',
      '. Ngược lại, chất Y là chất ',
      ' vì nó làm Vmax ',
      ' nhưng giữ nguyên KM = 10 mM.'
    ],
    wordBank: ['ức chế cạnh tranh', 'ức chế không cạnh tranh', 'không đổi', 'giảm một nửa', 'tăng gấp 3 lần'],
    correct: ['ức chế cạnh tranh', 'tăng gấp 3 lần', 'không đổi', 'ức chế không cạnh tranh', 'giảm một nửa'],
    explanation:
      '$X$ là chất ức chế cạnh tranh ($K_M$ tăng từ $10 \\to 30\\text{ mM}$, tức tăng gấp 3 lần; $V_{\\max}$ không đổi). $Y$ là chất ức chế không cạnh tranh ($V_{\\max}$ giảm một nửa từ $120 \\to 60$; $K_M$ giữ nguyên).'
  },
  'm3-tsa-19': {
    id: 'm3-tsa-19',
    subject: 'khtn_tsa',
    type: 'true_false_matrix',
    label: 'TSA Khoa học Bổ sung • Câu 19 [Đúng/Sai 4 ý — Sucrase]',
    passage:
      '- Lô 1 (ĐC): $v_0(5) = 40{,}0$; $v_0(10) = 60{,}0$; $v_0(120) = 110{,}8$.\n- Lô 2 (+$X$): $v_0(5) = 17{,}1$; $v_0(10) = 30{,}0$; $v_0(120) = 96{,}0$.\n- Lô 3 (+$Y$): $v_0(5) = 20{,}0$; $v_0(10) = 30{,}0$; $v_0(120) = 55{,}4$.',
    prompt: 'Xét các nhận định sau dựa trên dữ liệu thí nghiệm:',
    statements: [
      { id: 'a', text: 'Tại nồng độ cơ chất 5 mM, chất X ức chế hoạt tính enzyme mạnh hơn chất Y.', correct: true },
      { id: 'b', text: 'Tại nồng độ cơ chất 10 mM, hai chất ức chế X và Y có cùng cơ chế tác động lên trung tâm hoạt động vì tạo ra cùng tốc độ 30,0 µM/phút.', correct: false },
      { id: 'c', text: 'Khi nồng độ cơ chất tăng từ 10 mM lên 120 mM, tỉ lệ phần trăm ức chế của chất X giảm mạnh, còn của chất Y giữ nguyên ở mức 50%.', correct: true },
      { id: 'd', text: 'Nếu tiếp tục tăng nồng độ cơ chất lên 1000 mM ở Lô 3, tốc độ phản ứng sẽ vượt qua 80 µM/phút.', correct: false }
    ],
    explanation:
      'a đúng (ở $5\\text{ mM}$, $17{,}1 < 20{,}0$); b sai (bẫy suy diễn cơ chế từ điểm giao nhau ngẫu nhiên tại $10\\text{ mM}$); c đúng (tại $120\\text{ mM}$, $X$ chỉ còn ức chế $\\frac{110{,}8-96}{110{,}8} \\approx 13{,}4\\%$, còn $Y$ giữ nguyên $50\\%$); d sai (trần tiệm cận của Lô 3 là $60\\text{ }\\mu\\text{M/phút}$).'
  },
  'm3-tsa-20': {
    id: 'm3-tsa-20',
    subject: 'khtn_tsa',
    type: 'multi_choice',
    label: 'TSA Khoa học Bổ sung • Câu 20 [Chọn nhiều — Biến tính nhiệt]',
    passage:
      'Nhóm nghiên cứu mở rộng thí nghiệm kiểm chứng độ bền nhiệt của Sucrase trong Lô 1 (đối chứng) bằng cách nâng nhiệt độ lên $85^\\circ\\text{C}$ trong 10 phút rồi làm nguội về $37^\\circ\\text{C}$ trước khi bổ sung cơ chất $60\\text{ mM}$.',
    prompt: 'Những nhận định nào sau đây phù hợp về mặt khoa học? (Chọn **TẤT CẢ** phương án đúng)',
    options: [
      'A. Tốc độ phản ứng đo được sẽ giảm xuống gần bằng 0 do cấu trúc không gian bậc ba của enzyme đã bị biến tính bởi nhiệt độ cao.',
      'B. Nếu giữ nguyên nhiệt độ 37°C nhưng tăng gấp đôi nồng độ enzyme lên 20 nM ở Lô 1, tốc độ cực đại Vmax tăng lên 240 µM/phút còn KM vẫn bằng 10 mM.',
      'C. Tăng nồng độ cơ chất ở Lô 2 lên rất cao có thể khắc phục phần lớn tác dụng ức chế của chất X.',
      'D. Chất Y liên kết cộng hóa trị không thuận nghịch với cơ chất S nên làm giảm Vmax.'
    ],
    correct: [0, 1, 2],
    explanation:
      'A đúng (biến tính protein ở $85^\\circ\\text{C}$); B đúng ($V_{\\max}$ tỉ lệ thuận nồng độ enzyme, $K_M$ không đổi); C đúng (bản chất ức chế cạnh tranh); D sai vì chất ức chế không cạnh tranh gắn vào vị trí dị lập thể của enzyme chứ không phá hủy cơ chất $S$.'
  }
};

export const M3_ARENA_PRESET = {
  id: 'M3_ARENA_2027',
  title: 'Đấu Trường M3 & Mini-Test 2027 (40 câu thực chiến)',
  badge: 'ĐỘC QUYỀN • 20 HSA + 20 TSA',
  totalMinutes: 60,
  description:
    'Bộ đề tinh hoa phân hóa cao M3 chuẩn 2027: 20 câu HSA (Định lượng, Định tính, Q02 Lý–Hóa–Sử, Markov, Oxyz) + 20 câu TSA đủ 5 định dạng (Chọn 1, Chọn nhiều, Đúng/Sai All-or-Nothing, Kéo thả, Điền số/từ) kèm giải thích bẫy chi tiết.',
  sections: [
    {
      id: 'm3-sec-hsa',
      title: 'Phần A: 20 câu HSA Phân hóa cao (ĐL – ĐT – Q02)',
      durationMinutes: 30,
      questionIds: [
        'm3-hsa-01',
        'm3-hsa-02',
        'm3-hsa-03',
        'm3-hsa-04',
        'm3-hsa-05',
        'm3-hsa-06',
        'm3-hsa-07',
        'm3-hsa-08',
        'm3-hsa-09',
        'm3-hsa-10',
        'm3-hsa-11',
        'm3-hsa-12',
        'm3-hsa-13',
        'm3-hsa-14',
        'm3-hsa-15',
        'm3-hsa-16',
        'm3-hsa-17',
        'm3-hsa-18',
        'm3-hsa-19',
        'm3-hsa-20'
      ]
    },
    {
      id: 'm3-sec-tsa',
      title: 'Phần B: 20 câu TSA Phân hóa cao (5 định dạng IRT)',
      durationMinutes: 30,
      questionIds: [
        'm3-tsa-01',
        'm3-tsa-02',
        'm3-tsa-03',
        'm3-tsa-04',
        'm3-tsa-05',
        'm3-tsa-06',
        'm3-tsa-07',
        'm3-tsa-08',
        'm3-tsa-09',
        'm3-tsa-10',
        'm3-tsa-11',
        'm3-tsa-12',
        'm3-tsa-13',
        'm3-tsa-14',
        'm3-tsa-15',
        'm3-tsa-16',
        'm3-tsa-17',
        'm3-tsa-18',
        'm3-tsa-19',
        'm3-tsa-20'
      ]
    }
  ]
};
