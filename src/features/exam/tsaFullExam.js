import { loadLessonsBySubject } from '../../data/lessons';
import { TSA_MATH_IDS } from './tsaMathExam';
import { TSA_SCIENCE_IDS } from './tsaScienceExam';
import {
  DOC_HIEU_TSA_IDS,
  PASSAGE_PEROVSKITE,
  PASSAGE_CBAM,
} from './readingComprehensionExam';
import { enrichQuestionWithSignals } from '../../utils/examSignalEnricher.ts';

function makeStubIds(count, idPrefix) {
  return Array.from({ length: count }, (_, i) => ({
    id: `${idPrefix}-${String(i + 1).padStart(2, '0')}`,
  }));
}

function mapLessonQuestion(lesson, q, examId) {
  if (q.type === 'true_false_matrix' && Array.isArray(q.statements)) {
    return enrichQuestionWithSignals({
      id: examId,
      type: 'true_false_matrix',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      statements: q.statements,
      explanation: q.explanation,
      linkedLessonId: lesson.id,
      linkedLabId: lesson.visualModelId || null,
    });
  }
  if (q.type === 'fill_in') {
    return enrichQuestionWithSignals({
      id: examId,
      type: 'fill_in',
      subject: lesson.subject,
      label: lesson.title,
      passage: q.passage || null,
      prompt: q.question,
      accepted: q.accepted || [],
      explanation: q.explanation,
      linkedLessonId: lesson.id,
      linkedLabId: lesson.visualModelId || null,
    });
  }
  return enrichQuestionWithSignals({
    id: examId,
    type: 'single_choice',
    subject: lesson.subject,
    label: lesson.title,
    passage: q.passage || null,
    prompt: q.question,
    options: q.options || [],
    correct: q.correctIndex ?? 0,
    explanation: q.explanation,
    linkedLessonId: lesson.id,
    linkedLabId: lesson.visualModelId || null,
  });
}

function buildHydratedSlice(lessons, count, offset, idPrefix) {
  const pool = [];
  for (const lesson of lessons) {
    for (const q of lesson.practice || []) {
      pool.push({ lesson, q });
    }
  }
  const out = {};
  if (pool.length === 0) return out;
  for (let i = 0; i < count; i += 1) {
    const picked = pool[(offset + i) % pool.length];
    const examId = `${idPrefix}-${String(i + 1).padStart(2, '0')}`;
    out[examId] = mapLessonQuestion(picked.lesson, picked.q, examId);
  }
  return out;
}

export async function hydrateTsaFullQuestions() {
  const [toan, khtn, vatLi, hoaHoc] = await Promise.all([
    loadLessonsBySubject('toan'),
    loadLessonsBySubject('khtn_tsa'),
    loadLessonsBySubject('vat_li'),
    loadLessonsBySubject('hoa_hoc'),
  ]);
  return {
    ...TSA_FULL_QUESTIONS,
    ...buildHydratedSlice(toan, 15, 40, 'tsa-p1-mc'),
    ...buildHydratedSlice([...khtn, ...vatLi, ...hoaHoc], 10, 20, 'tsa-p3-sci'),
  };
}

// 13 câu Tư duy Toán TSA bổ sung (đủ 5 định dạng)
const TSA_MATH_EXTRA_13 = [
  {
    id: 'tsa-math-13',
    type: 'true_false_matrix',
    subject: 'toan',
    label: 'Câu 13 • Tư duy Hàm số (true_false_matrix)',
    prompt: 'Cho hàm số $f(x) = x^3 - 3x^2 + 2$. Xét tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: '1', text: 'Hàm số nghịch biến trên khoảng $(0; 2)$.', correct: true },
      { id: '2', text: 'Giá trị cực tiểu của hàm số bằng $2$.', correct: false },
      { id: '3', text: 'Đồ thị hàm số có tâm đối xứng là điểm $I(1; 0)$.', correct: true },
      { id: '4', text: 'Phương trình $f(x) = 1$ có đúng $3$ nghiệm thực phân biệt.', correct: true },
    ],
    explanation: "$f'(x) = 3x^2 - 6x = 0 \\iff x = 0$ (CĐ $= 2$) hoặc $x = 2$ (CT $= -2$). Tâm đối xứng $I(1; f(1)) = (1; 0)$. Vì $y_{\\text{CT}} = -2 < 1 < 2 = y_{\\text{CĐ}}$ nên $f(x)=1$ có 3 nghiệm.",
  },
  {
    id: 'tsa-math-14',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 14 • Quy hoạch tuyến tính (fill_in)',
    prompt: 'Một xưởng sản xuất 2 loại sản phẩm A và B với lợi nhuận lần lượt là $40$ nghìn và $50$ nghìn đồng/chiếc. Biết miền nghiệm $(x; y)$ có các đỉnh $(0;0), (10;0), (6;8), (0;12)$. Lợi nhuận tối đa (đơn vị: nghìn đồng) bằng bao nhiêu?',
    maxWords: 1,
    accepted: ['640'],
    explanation: 'Tính $F(x,y) = 40x + 50y$ tại các đỉnh: $F(0,0)=0$; $F(10,0)=400$; $F(6,8)=240+400=640$; $F(0,12)=600$. Vậy $\\max F = 640$.',
  },
  {
    id: 'tsa-math-15',
    type: 'multi_choice',
    subject: 'toan',
    label: 'Câu 15 • Xác suất & Tổ hợp (multi_choice)',
    prompt: 'Gieo một con xúc xắc cân đối đồng chất $2$ lần liên tiếp. Chọn **tất cả** các khẳng định ĐÚNG:',
    options: [
      'Số phần tử của không gian mẫu là $36$.',
      'Xác suất để tổng số chấm bằng $7$ là $\\frac{1}{6}$.',
      'Xác suất để cả hai lần đều ra mặt chẵn là $\\frac{1}{2}$.',
      'Xác suất để có ít nhất một lần ra mặt $6$ chấm là $\\frac{11}{36}$.',
    ],
    correct: [0, 1, 3],
    explanation: '$|\\Omega|=36$. Tổng bằng 7 có 6 cặp $\\Rightarrow P = 6/36 = 1/6$. Cả hai lần chẵn có $3\\times 3 = 9$ cặp $\\Rightarrow 9/36 = 1/4$ (C sai). Ít nhất một lần ra 6: $1 - (5/6)^2 = 11/36$.',
  },
  {
    id: 'tsa-math-16',
    type: 'drag_drop',
    subject: 'toan',
    label: 'Câu 16 • Hình học Oxyz (drag_drop)',
    prompt: 'Kéo thả các giá trị thích hợp để hoàn thành thông tin về mặt cầu $(S): x^2 + y^2 + z^2 - 4x + 2y - 6z + 5 = 0$:',
    segments: [
      'Mặt cầu $(S)$ có tâm $I$ tọa độ là ',
      ' và bán kính $R$ bằng ',
      '. Khoảng cách từ tâm $I$ đến mặt phẳng $(Oyz)$ bằng ',
      '.',
    ],
    wordBank: ['(2; -1; 3)', '(-2; 1; -3)', '3', '2', '9'],
    correct: ['(2; -1; 3)', '3', '2'],
    explanation: 'Tâm $I(2; -1; 3)$, $R = \\sqrt{2^2 + (-1)^2 + 3^2 - 5} = \\sqrt{9} = 3$. Khoảng cách từ tâm $I$ đến mặt phẳng $(Oyz)$ là $|x_I| = 2$.',
  },
  {
    id: 'tsa-math-17',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 17 • Tích phân ứng dụng (fill_in)',
    prompt: 'Một ô tô đang chạy với vận tốc $20\\text{ m/s}$ thì người lái đạp phanh; từ thời điểm đó ô tô chuyển động chậm dần đều với vận tốc $v(t) = 20 - 4t\\text{ (m/s)}$. Quãng đường ô tô đi được từ lúc đạp phanh đến khi dừng hẳn là bao nhiêu mét?',
    maxWords: 1,
    accepted: ['50'],
    explanation: 'Xe dừng hẳn khi $v(t) = 0 \\iff t = 5\\text{ s}$. Quãng đường $S = \\int_0^5 (20 - 4t)\\,dt = \\left[20t - 2t^2\\right]_0^5 = 100 - 50 = 50\\text{ m}$.',
  },
  {
    id: 'tsa-math-18',
    type: 'single_choice',
    subject: 'toan',
    label: 'Câu 18 • Suy luận Logic (single_choice)',
    prompt: 'Trong một phòng thí nghiệm có 4 sinh viên An, Bình, Chi, Dũng. Biết rằng: (1) Nếu An đi thì Bình cũng đi; (2) Nếu Bình không đi thì Chi cũng không đi; (3) Dũng đi khi và chỉ khi Chi đi. Nếu **Dũng không đi** thì khẳng định nào chắc chắn đúng?',
    options: [
      'Cả An, Bình, Chi đều không đi.',
      'Chi không đi, nhưng Bình có thể đi.',
      'An không đi, nhưng Chi có thể đi.',
      'Bình đi nhưng An không đi.',
    ],
    correct: 1,
    explanation: 'Dũng không đi $\\Rightarrow$ Chi không đi (theo 3). Theo (2): Bình không đi $\\Rightarrow$ Chi không đi, nên khi Chi không đi thì Bình có thể đi hoặc không đi. Nếu Bình không đi thì An không đi; nếu Bình đi thì An có thể đi hoặc không.',
  },
  {
    id: 'tsa-math-19',
    type: 'true_false_matrix',
    subject: 'toan',
    label: 'Câu 19 • Cấp số nhân & Lũy thừa (true_false_matrix)',
    prompt: 'Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và công bội $q = 2$. Xét tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: '1', text: 'Số hạng thứ $5$ của cấp số nhân là $u_5 = 48$.', correct: true },
      { id: '2', text: 'Tổng $6$ số hạng đầu tiên bằng $189$.', correct: true },
      { id: '3', text: 'Số $768$ là số hạng thứ $8$ của dãy.', correct: false },
      { id: '4', text: 'Dãy số $(\\log_2 u_n)$ là một cấp số cộng có công sai $d = 1$.', correct: true },
    ],
    explanation: '$u_5 = 3\\cdot 2^4 = 48$ (đúng). $S_6 = 3(2^6-1)/(2-1) = 189$ (đúng). $3\\cdot 2^{n-1} = 768 \\iff 2^{n-1} = 256 = 2^8 \\iff n = 9$ (sai). $\\log_2(u_{n+1}) - \\log_2(u_n) = \\log_2(2) = 1$ (đúng).',
  },
  {
    id: 'tsa-math-20',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 20 • Thể tích khối tròn xoay (fill_in)',
    prompt: 'Quay hình phẳng giới hạn bởi $y = \\sqrt{x}$, $y = 0$, $x = 0$, $x = 4$ quanh trục $Ox$ thu được khối tròn xoay có thể tích $V = k\\pi$. Tìm giá trị $k$.',
    maxWords: 1,
    accepted: ['8'],
    explanation: '$V = \\pi \\int_0^4 (\\sqrt{x})^2\\,dx = \\pi \\int_0^4 x\\,dx = \\pi \\left[\\frac{x^2}{2}\\right]_0^4 = 8\\pi \\Rightarrow k = 8$.',
  },
  {
    id: 'tsa-math-21',
    type: 'multi_choice',
    subject: 'toan',
    label: 'Câu 21 • Hình học không gian (multi_choice)',
    prompt: 'Cho hình lập phương $ABCD.A\'B\'C\'D\'$ cạnh $a$. Chọn **tất cả** các phát biểu ĐÚNG:',
    options: [
      'Độ dài đường chéo $AC\' = a\\sqrt{3}$.',
      'Góc giữa hai đường thẳng $AB\'$ và $CD\'$ bằng $90^\\circ$.',
      'Thể tích khối tứ diện $ACB\'D\'$ bằng $\\frac{a^3}{3}$.',
      'Mặt phẳng $(BDA\')$ vuông góc với đường chéo $AC\'$.',
    ],
    correct: [0, 1, 2, 3],
    explanation: 'Cả 4 phát biểu đều đúng: $AC\' = a\\sqrt{3}$; $AB\' \\parallel DC\'$ mà $DC\' \\perp CD\'$ (hai đường chéo hình vuông $CDD\'C\'$) nên $AB\' \\perp CD\'$ (góc $90^\\circ$); $V_{ACB\'D\'} = a^3 - 4\\cdot\\frac{a^3}{6} = \\frac{a^3}{3}$; và $AC\' \\perp (BDA\')$.',
  },
  {
    id: 'tsa-math-22',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 22 • Số học đồng dư (fill_in)',
    prompt: 'Tìm số dư khi chia $2^{100}$ cho $7$.',
    maxWords: 1,
    accepted: ['2'],
    explanation: 'Ta có $2^3 = 8 \\equiv 1 \\pmod{7}$. Vì $100 = 3 \\times 33 + 1$ nên $2^{100} = (2^3)^{33} \\cdot 2 \\equiv 1^{33} \\cdot 2 = 2 \\pmod{7}$.',
  },
  {
    id: 'tsa-math-23',
    type: 'drag_drop',
    subject: 'toan',
    label: 'Câu 23 • Logarit & Tăng trưởng (drag_drop)',
    prompt: 'Kéo thả các biểu thức đúng vào chỗ trống trong bài toán phân rã phóng xạ $m(t) = m_0 \\cdot 2^{-t/T}$:',
    segments: [
      'Nếu chu kì bán rã $T = 10$ ngày và khối lượng ban đầu $m_0 = 80\\text{ g}$, thì sau $30$ ngày khối lượng còn lại là ',
      ' g. Để khối lượng còn lại đúng $5\\text{ g}$, thời gian cần thiết là ',
      ' ngày.',
    ],
    wordBank: ['10', '20', '40', '30'],
    correct: ['10', '40'],
    explanation: 'Sau 30 ngày (3 chu kì): $80 \\cdot 2^{-3} = 10\\text{ g}$. Để còn $5\\text{ g} = 80 \\cdot 2^{-4}$ cần $4$ chu kì $= 40$ ngày.',
  },
  {
    id: 'tsa-math-24',
    type: 'single_choice',
    subject: 'toan',
    label: 'Câu 24 • Tiệm cận đồ thị (single_choice)',
    prompt: 'Tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y = \\frac{\\sqrt{x^2 + 3}}{x - 1}$ là:',
    options: ['$1$', '$2$', '$3$', '$4$'],
    correct: 2,
    explanation: 'TCĐ: $x = 1$. TCN: $\\lim_{x\\to+\\infty} y = 1$ và $\\lim_{x\\to-\\infty} y = -1$. Tổng cộng có $3$ đường tiệm cận.',
  },
  {
    id: 'tsa-math-25',
    type: 'fill_in',
    subject: 'toan',
    label: 'Câu 25 • Tương giao đồ thị (fill_in)',
    prompt: 'Có bao nhiêu giá trị nguyên của $m$ để đường thẳng $y = m$ cắt đồ thị hàm số $y = x^3 - 3x + 1$ tại $3$ điểm phân biệt?',
    maxWords: 1,
    accepted: ['3'],
    explanation: 'Cực đại $y( -1 ) = 3$, cực tiểu $y(1) = -1$. Để cắt tại 3 điểm phân biệt thì $-1 < m < 3$. Các giá trị nguyên là $0, 1, 2$ ($3$ giá trị).',
  },
];

// 10 câu Đọc hiểu TSA bổ sung (5 cho Bài 1 Perovskite + 5 cho Bài 2 CBAM -> đủ 20 câu Phần 2)
const TSA_READING_EXTRA_10 = [
  {
    id: 'doc-b1-tsa-6',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 1 • Câu 6 (Suy luận số liệu)',
    passageTitle: 'Bài đọc 1 (Khoa học – Công nghệ): Pin mặt trời song tiếp giáp Perovskite–Silicon',
    passage: PASSAGE_PEROVSKITE,
    prompt: 'Theo đoạn [2] và [4], đâu là nguyên nhân chính khiến hiệu suất mô-đun thương mại của GCL Perovskite (29,51%) vẫn thấp hơn kỷ lục tế bào nghiên cứu 1 cm² (35,5%)?',
    options: [
      'Do diện tích phóng đại gấp hơn 16.000 lần phát sinh khuyết tật lỗ kim, vết khắc laser và mất cân bằng dòng.',
      'Do mô-đun thương mại không sử dụng lớp silicon đáy 1,12 eV.',
      'Do giới hạn Shockley–Queisser của cấu trúc tandem giảm xuống còn 29,4% khi ra ngoài trời.',
      'Do tỷ lệ thu hồi chì chỉ đạt dưới 80%.',
    ],
    correct: 0,
    explanation: 'Đoạn [4] giải thích rõ "khoảng cách hiệu suất" 2–8 điểm phần trăm khi phóng đại từ 1 cm² lên 1,68–2 m² do khó phủ đều màng 500 nm, khuyết tật lỗ kim, vết khắc laser và mất cân bằng dòng.',
  },
  {
    id: 'doc-b1-tsa-7',
    type: 'true_false_matrix',
    subject: 'ngu_van',
    label: 'Bài đọc 1 • Câu 7 (Đúng/Sai All-or-Nothing)',
    passageTitle: 'Bài đọc 1 (Khoa học – Công nghệ): Pin mặt trời song tiếp giáp Perovskite–Silicon',
    passage: PASSAGE_PEROVSKITE,
    prompt: 'Xét tính Đúng/Sai của các nhận định sau dựa trên văn bản Pin Perovskite–Silicon:',
    statements: [
      { id: '1', text: 'Trần lí thuyết thực tế của tế bào silicon tiếp giáp đơn khi tính tổn hao Auger là 29,4%.', correct: true },
      { id: '2', text: 'Kiến trúc 4T ghép nối tiếp điện học hai lớp qua lớp tái hợp trung gian nên bắt buộc khớp dòng.', correct: false },
      { id: '3', text: 'Thời gian trụ vững trong phép thử nhiệt ẩm 85 °C / 85% RH đã tăng từ dưới 100 giờ lên trên 3.000 giờ vào năm 2026.', correct: true },
      { id: '4', text: 'Sản phẩm tandem thương mại đầu tiên hiện được bảo hành 25–30 năm tương đương silicon.', correct: false },
    ],
    explanation: 'Kiến trúc 2T mới ghép nối tiếp và buộc khớp dòng; bảo hành hiện tại mới khoảng 10 năm chứ chưa đạt 25–30 năm.',
  },
  {
    id: 'doc-b1-tsa-8',
    type: 'multi_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 1 • Câu 8 (Chọn nhiều đáp án)',
    passageTitle: 'Bài đọc 1 (Khoa học – Công nghệ): Pin mặt trời song tiếp giáp Perovskite–Silicon',
    passage: PASSAGE_PEROVSKITE,
    prompt: 'Theo đoạn [5] và [6], những yếu tố nào hiện là rào cản hoặc thách thức đối với pin tandem Perovskite–Silicon?',
    options: [
      'Độ bền vận hành dài hạn dưới tác động của hơi ẩm, nhiệt độ, tia UV và di chuyển ion.',
      'Nguy cơ rò rỉ chì nếu tấm pin nứt vỡ hoặc thải bỏ không đúng quy trình.',
      'Tỷ lệ thành phẩm đạt chuẩn mới vượt 80%, còn thấp hơn mức >98,5% của silicon.',
      'Hiệu suất lí thuyết thấp hơn pin silicon tiếp giáp đơn.',
    ],
    correct: [0, 1, 2],
    explanation: 'Các đoạn [4], [5], [6] nêu 3 thách thức: tỷ lệ thành phẩm >80% (chưa bằng >98,5%), độ bền dài hạn và nguy cơ rò rỉ chì. Hiệu suất lí thuyết của tandem (43%) cao hơn silicon đơn (29,4–33,7%).',
  },
  {
    id: 'doc-b1-tsa-9',
    type: 'drag_drop',
    subject: 'ngu_van',
    label: 'Bài đọc 1 • Câu 9 (Kéo thả)',
    passageTitle: 'Bài đọc 1 (Khoa học – Công nghệ): Pin mặt trời song tiếp giáp Perovskite–Silicon',
    passage: PASSAGE_PEROVSKITE,
    prompt: 'Kéo thả các thông số chính xác vào chỗ trống để hoàn thành cơ chế phân chia quang phổ:',
    segments: [
      'Lớp màng mỏng perovskite phía trên có độ rộng vùng cấm ',
      ' hấp thụ ánh sáng xanh – tím, còn lớp nền silicon phía dưới có độ rộng vùng cấm ',
      ' thu nhận ánh sáng đỏ và cận hồng ngoại.',
    ],
    wordBank: ['1,67–1,75 eV', '1,12 eV', '500 nm', '43%'],
    correct: ['1,67–1,75 eV', '1,12 eV'],
    explanation: 'Đoạn [1] ghi rõ perovskite có độ rộng vùng cấm 1,67–1,75 eV và silicon có độ rộng vùng cấm 1,12 eV.',
  },
  {
    id: 'doc-b1-tsa-10',
    type: 'fill_in',
    subject: 'ngu_van',
    label: 'Bài đọc 1 • Câu 10 (Điền số)',
    passageTitle: 'Bài đọc 1 (Khoa học – Công nghệ): Pin mặt trời song tiếp giáp Perovskite–Silicon',
    passage: PASSAGE_PEROVSKITE,
    prompt: 'Theo đoạn [6], quy trình tái chế bằng dung môi hữu cơ và nhựa trao đổi ion có thể thu hồi chì với tỷ lệ trên bao nhiêu %? (Chỉ điền số nguyên).',
    maxWords: 1,
    accepted: ['99'],
    explanation: 'Đoạn [6] nêu rõ: "...chiết tách chì qua nhựa trao đổi ion với tỷ lệ thu hồi trên 99%".',
  },
  {
    id: 'doc-b2-tsa-6',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 2 • Câu 6 (Phân tích chính sách)',
    passageTitle: 'Bài đọc 2 (Kinh tế – Chính sách): Cơ chế điều chỉnh biên giới carbon (CBAM)',
    passage: PASSAGE_CBAM,
    prompt: 'Theo đoạn [2], mốc thời gian 1 tháng 1 năm 2028 có ý nghĩa gì đối với doanh nghiệp xuất khẩu Việt Nam?',
    options: [
      'Thời điểm EU bắt đầu giai đoạn chuyển tiếp chỉ yêu cầu báo cáo phát thải.',
      'Thời điểm dự kiến áp dụng mở rộng CBAM sang 417 nhóm sản phẩm công nghiệp hạ nguồn.',
      'Thời điểm Việt Nam bắt đầu vận hành chính thức sàn giao dịch carbon nội địa.',
      'Thời điểm giá carbon EU ETS giảm xuống dưới 50 EUR/tấn CO2.',
    ],
    correct: 1,
    explanation: 'Đoạn [2] nêu rõ thỏa thuận mở rộng CBAM sang 417 nhóm sản phẩm hạ nguồn dự kiến chính thức áp dụng từ 1/1/2028.',
  },
  {
    id: 'doc-b2-tsa-7',
    type: 'true_false_matrix',
    subject: 'ngu_van',
    label: 'Bài đọc 2 • Câu 7 (Đúng/Sai All-or-Nothing)',
    passageTitle: 'Bài đọc 2 (Kinh tế – Chính sách): Cơ chế điều chỉnh biên giới carbon (CBAM)',
    passage: PASSAGE_CBAM,
    prompt: 'Xét tính Đúng/Sai của các nhận định sau dựa trên văn bản CBAM:',
    statements: [
      { id: '1', text: 'Năm 2025, kim ngạch xuất khẩu của Việt Nam sang EU đạt khoảng 56,2 tỷ USD.', correct: true },
      { id: '2', text: 'Sáu nhóm hàng hóa đầu vào chịu CBAM ban đầu gồm sắt thép, nhôm, xi măng, phân bón, điện và hydro.', correct: true },
      { id: '3', text: 'Nếu doanh nghiệp không có dữ liệu MRV đạt chuẩn, hàng hóa sẽ được miễn tính phí carbon.', correct: false },
      { id: '4', text: 'Các chuyên gia khuyến nghị loại bỏ đột ngột toàn bộ nhiên liệu hóa thạch ngay lập tức.', correct: false },
    ],
    explanation: 'Thiếu MRV sẽ bị áp mức phát thải mặc định rất cao (sai câu 3). Đoạn [5] lưu ý không thể loại bỏ đột ngột nhiên liệu hóa thạch khi chưa có nguồn thay thế ổn định (sai câu 4).',
  },
  {
    id: 'doc-b2-tsa-8',
    type: 'multi_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 2 • Câu 8 (Chọn nhiều đáp án)',
    passageTitle: 'Bài đọc 2 (Kinh tế – Chính sách): Cơ chế điều chỉnh biên giới carbon (CBAM)',
    passage: PASSAGE_CBAM,
    prompt: 'Theo đoạn [5] và [6], những giải pháp nào được đề cập để doanh nghiệp và quốc gia ứng phó với CBAM?',
    options: [
      'Thúc đẩy cơ chế mua bán điện trực tiếp (DPPA) và hệ thống lưu trữ điện (BESS).',
      'Xây dựng và vận hành thị trường carbon nội địa theo lộ trình pháp lý.',
      'Hoàn thiện hệ thống đo lường, báo cáo và thẩm định phát thải (MRV).',
      'Ngừng xuất khẩu hoàn toàn các mặt hàng sắt thép và nhôm sang EU.',
    ],
    correct: [0, 1, 2],
    explanation: 'Văn bản đề cập DPPA, BESS, thị trường carbon nội địa và hoàn thiện MRV — không khuyến nghị ngừng xuất khẩu.',
  },
  {
    id: 'doc-b2-tsa-9',
    type: 'drag_drop',
    subject: 'ngu_van',
    label: 'Bài đọc 2 • Câu 9 (Kéo thả)',
    passageTitle: 'Bài đọc 2 (Kinh tế – Chính sách): Cơ chế điều chỉnh biên giới carbon (CBAM)',
    passage: PASSAGE_CBAM,
    prompt: 'Kéo thả mốc thời gian đúng vào lộ trình thị trường carbon nội địa Việt Nam (đoạn [6]):',
    segments: [
      'Việt Nam triển khai giai đoạn chuẩn bị và vận hành thí điểm thị trường carbon trong giai đoạn ',
      ' trước khi tiến tới vận hành chính thức từ năm ',
      '.',
    ],
    wordBank: ['2025–2028', '2029', '2024–2025', '2040'],
    correct: ['2025–2028', '2029'],
    explanation: 'Đoạn [6] nêu rõ: thí điểm trong giai đoạn 2025–2028 và vận hành chính thức từ năm 2029.',
  },
  {
    id: 'doc-b2-tsa-10',
    type: 'fill_in',
    subject: 'ngu_van',
    label: 'Bài đọc 2 • Câu 10 (Điền số)',
    passageTitle: 'Bài đọc 2 (Kinh tế – Chính sách): Cơ chế điều chỉnh biên giới carbon (CBAM)',
    passage: PASSAGE_CBAM,
    prompt: 'Theo ước tính của Ngân hàng Thế giới (WB) ở đoạn [5], Việt Nam có thể cần hơn bao nhiêu tỷ USD vốn đầu tư đến năm 2040 để chuyển đổi sang nền kinh tế carbon thấp?',
    maxWords: 1,
    accepted: ['350'],
    explanation: 'Đoạn [5] nêu: "Ngân hàng Thế giới (WB) ước tính Việt Nam có thể cần hơn 350 tỷ USD vốn đầu tư đến năm 2040...".',
  },
];

// 3 chùm khoa học thực nghiệm mới (15 câu) cho Phần 3 TSA
const PASSAGE_PEMFC = `Pin nhiên liệu màng trao đổi proton (PEMFC) chuyển hóa trực tiếp hóa năng của khí $\\text{H}_2$ và $\\text{O}_2$ thành điện năng theo phản ứng tổng cộng: $2\\text{H}_2(g) + \\text{O}_2(g) \\to 2\\text{H}_2\\text{O}(l)$, với suất điện động chuẩn lí thuyết $E^\\circ = 1{,}23\\text{ V}$ ở $25\\ ^\\circ\\text{C}$.

Một xe buýt sử dụng tổ pin PEMFC có công suất đầu ra $P_{\\text{điện}} = 120\\text{ kW}$, hiệu suất chuyển hóa năng lượng $\\eta = 50\\%$. Biết năng lượng tỏa ra khi đốt cháy hoàn toàn $1\\text{ mol}$ $\\text{H}_2$ là $\\Delta H = -286\\text{ kJ/mol}$ và khối lượng mol $M_{\\text{H}_2} = 2\\text{ g/mol}$.`;

const PASSAGE_ENZYME = `Nhóm nghiên cứu khảo sát tốc độ ban đầu $v_0$ ($\\mu\\text{M/phút}$) của phản ứng thủy phân cơ chất $S$ được xúc tác bởi enzym $E$ ở $37\\ ^\\circ\\text{C}$, $\\text{pH} = 7{,}0$ khi thay đổi nồng độ cơ chất $[S]$ (đơn vị $\\text{mM}$):
- $[S] = 1{,}0\\text{ mM} \\to v_0 = 20\\ \\mu\\text{M/phút}$
- $[S] = 2{,}0\\text{ mM} \\to v_0 = 33{,}3\\ \\mu\\text{M/phút}$
- $[S] = 5{,}0\\text{ mM} \\to v_0 = 55{,}6\\ \\mu\\text{M/phút}$
- $[S] = 20{,}0\\text{ mM} \\to v_0 = 83{,}3\\ \\mu\\text{M/phút}$
- $[S] = 100{,}0\\text{ mM} \\to v_0 = 96{,}2\\ \\mu\\text{M/phút}$

Theo phương trình Michaelis–Menten: $v_0 = \\frac{V_{\\max}[S]}{K_m + [S]}$, với $V_{\\max} = 100\\ \\mu\\text{M/phút}$ và $K_m = 4{,}0\\text{ mM}$.`;

const PASSAGE_THERMO_GAS = `Một bình kín dung tích cố định $V = 8{,}31\\text{ L}$ chứa $1{,}0\\text{ mol}$ khí lí tưởng đơn nguyên tử (He) ở nhiệt độ ban đầu $T_1 = 300\\text{ K}$. Người ta cung cấp nhiệt lượng $Q = 3740\\text{ J}$ làm khí nóng lên đến nhiệt độ $T_2$. Cho hằng số khí $R = 8{,}31\\text{ J/(mol}\\cdot\\text{K)}$ và nội năng của $n$ mol khí đơn nguyên tử là $U = \\frac{3}{2}nRT$.`;

const TSA_SCIENCE_EXTRA_15 = [
  {
    id: 'tsa-sci-16',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 5 • Pin nhiên liệu (single_choice)',
    passageTitle: 'Chùm ngữ liệu 5 (Hóa – Năng lượng): Pin nhiên liệu Hydrogen PEMFC',
    passage: PASSAGE_PEMFC,
    prompt: 'Trong pin nhiên liệu PEMFC, tại điện cực Anode xảy ra quá trình nào?',
    options: [
      'Khử $\\text{O}_2$ thành $\\text{H}_2\\text{O}$.',
      'Oxi hóa $\\text{H}_2$ thành ion $\\text{H}^+$ và giải phóng electron.',
      'Oxi hóa $\\text{H}_2\\text{O}$ thành $\\text{H}_2$ và $\\text{O}_2$.',
      'Khử ion $\\text{H}^+$ thành khí $\\text{H}_2$.',
    ],
    correct: 1,
    explanation: 'Tại Anode (cực âm), nhiên liệu $\\text{H}_2$ bị oxi hóa: $\\text{H}_2 \\to 2\\text{H}^+ + 2e^-$.',
  },
  {
    id: 'tsa-sci-17',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 5 • Công suất hóa học (fill_in)',
    passageTitle: 'Chùm ngữ liệu 5 (Hóa – Năng lượng): Pin nhiên liệu Hydrogen PEMFC',
    passage: PASSAGE_PEMFC,
    prompt: 'Để tạo ra công suất điện $120\\text{ kW}$ với hiệu suất $50\\%$, tổng công suất nhiệt/hóa học đầu vào từ $\\text{H}_2$ cần cung cấp là bao nhiêu kW?',
    maxWords: 1,
    accepted: ['240'],
    explanation: '$P_{\\text{vào}} = \\frac{P_{\\text{điện}}}{\\eta} = \\frac{120}{0{,}5} = 240\\text{ kW}$.',
  },
  {
    id: 'tsa-sci-18',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 5 • Đánh giá PEMFC (true_false_matrix)',
    passageTitle: 'Chùm ngữ liệu 5 (Hóa – Năng lượng): Pin nhiên liệu Hydrogen PEMFC',
    passage: PASSAGE_PEMFC,
    prompt: 'Xét tính Đúng/Sai của các nhận định sau về pin PEMFC:',
    statements: [
      { id: '1', text: 'Sản phẩm xả ra tại ống xả của xe buýt PEMFC chỉ là nước.', correct: true },
      { id: '2', text: 'Lượng nhiệt lượng đầu vào mỗi giây của tổ pin là $240\\text{ kJ}$.', correct: true },
      { id: '3', text: 'Số mol $\\text{H}_2$ tiêu thụ mỗi giây lớn hơn $1{,}0\\text{ mol/s}$.', correct: false },
      { id: '4', text: 'Hiệu suất chuyển hóa của pin PEMFC đạt $100\\%$ ở $25\\ ^\\circ\\text{C}$.', correct: false },
    ],
    explanation: '$n_{\\text{H}_2}/\\text{s} = 240/286 \\approx 0{,}839\\text{ mol/s} < 1{,}0\\text{ mol/s}$. Hiệu suất đề bài cho là $50\\%$.',
  },
  {
    id: 'tsa-sci-19',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 5 • Vai trò màng trao đổi (drag_drop)',
    passageTitle: 'Chùm ngữ liệu 5 (Hóa – Năng lượng): Pin nhiên liệu Hydrogen PEMFC',
    passage: PASSAGE_PEMFC,
    prompt: 'Kéo thả từ khóa đúng để mô tả dòng hạt tải điện trong PEMFC:',
    segments: [
      'Trong pin PEMFC, ',
      ' đi xuyên qua màng trao đổi proton từ Anode sang Cathode, còn ',
      ' di chuyển qua mạch ngoài để sinh công điện.',
    ],
    wordBank: ['ion H⁺', 'electron (e⁻)', 'phân tử O₂', 'nguyên tử H₂'],
    correct: ['ion H⁺', 'electron (e⁻)'],
    explanation: 'Màng trao đổi proton chỉ cho $\\text{H}^+$ đi qua bên trong; electron đi qua mạch ngoài tạo dòng điện.',
  },
  {
    id: 'tsa-sci-20',
    type: 'multi_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 5 • So sánh năng lượng (multi_choice)',
    passageTitle: 'Chùm ngữ liệu 5 (Hóa – Năng lượng): Pin nhiên liệu Hydrogen PEMFC',
    passage: PASSAGE_PEMFC,
    prompt: 'Chọn **tất cả** các nhận định đúng về mặt năng lượng và môi trường của PEMFC:',
    options: [
      'Không phát thải trực tiếp khí $\\text{CO}_2$ trong quá trình vận hành.',
      'Mỗi gam $\\text{H}_2$ giải phóng $143\\text{ kJ}$ năng lượng hóa học.',
      'Hoạt động dựa trên phản ứng oxi hóa – khử.',
      'Không cần cung cấp chất oxi hóa từ bên ngoài.',
    ],
    correct: [0, 1, 2],
    explanation: '$286\\text{ kJ/mol} : 2\\text{ g/mol} = 143\\text{ kJ/g}$. Cần $\\text{O}_2$ từ không khí bên ngoài nên D sai.',
  },
  {
    id: 'tsa-sci-21',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 6 • Động học Enzym (single_choice)',
    passageTitle: 'Chùm ngữ liệu 6 (Sinh – Hóa): Động học Enzym Michaelis–Menten',
    passage: PASSAGE_ENZYME,
    prompt: 'Theo phương trình Michaelis–Menten, khi nồng độ cơ chất $[S] = K_m = 4{,}0\\text{ mM}$ thì tốc độ phản ứng $v_0$ bằng bao nhiêu $\\mu\\text{M/phút}$?',
    options: ['$25$', '$50$', '$75$', '$100$'],
    correct: 1,
    explanation: 'Khi $[S] = K_m$, $v_0 = \\frac{V_{\\max} K_m}{2K_m} = \\frac{V_{\\max}}{2} = 50\\ \\mu\\text{M/phút}$.',
  },
  {
    id: 'tsa-sci-22',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 6 • Tính tốc độ enzym (fill_in)',
    passageTitle: 'Chùm ngữ liệu 6 (Sinh – Hóa): Động học Enzym Michaelis–Menten',
    passage: PASSAGE_ENZYME,
    prompt: 'Tại nồng độ cơ chất $[S] = 16{,}0\\text{ mM}$, tốc độ phản ứng ban đầu $v_0$ bằng bao nhiêu $\\mu\\text{M/phút}$?',
    maxWords: 1,
    accepted: ['80'],
    explanation: '$v_0 = \\frac{100 \\times 16}{4 + 16} = \\frac{1600}{20} = 80\\ \\mu\\text{M/phút}$.',
  },
  {
    id: 'tsa-sci-23',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 6 • Phân tích số liệu Enzym (true_false_matrix)',
    passageTitle: 'Chùm ngữ liệu 6 (Sinh – Hóa): Động học Enzym Michaelis–Menten',
    passage: PASSAGE_ENZYME,
    prompt: 'Xét tính Đúng/Sai của các nhận định sau dựa trên bảng số liệu enzym:',
    statements: [
      { id: '1', text: 'Khi $[S]$ tăng từ $1{,}0\\text{ mM}$ lên $2{,}0\\text{ mM}$, tốc độ $v_0$ tăng đúng gấp đôi.', correct: false },
      { id: '2', text: 'Khi $[S]$ rất lớn ($[S] \\gg K_m$), $v_0$ tiệm cận giá trị bão hòa $V_{\\max}$.', correct: true },
      { id: '3', text: 'Ở $[S] = 20{,}0\\text{ mM}$, enzym đã bão hòa hoàn toàn $100\\%$ ($v_0 = V_{\\max}$).', correct: false },
      { id: '4', text: 'Tốc độ phản ứng tăng nhanh ở vùng $[S]$ thấp và chậm dần khi $[S]$ cao.', correct: true },
    ],
    explanation: 'Từ 20 lên 33,3 không phải gấp đôi. Ở 20 mM, $v_0 = 83{,}3 < 100$.',
  },
  {
    id: 'tsa-sci-24',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 6 • Giải thích cơ chế (drag_drop)',
    passageTitle: 'Chùm ngữ liệu 6 (Sinh – Hóa): Động học Enzym Michaelis–Menten',
    passage: PASSAGE_ENZYME,
    prompt: 'Kéo thả cụm từ thích hợp để giải thích hiện tượng bão hòa tốc độ:',
    segments: [
      'Khi nồng độ cơ chất tăng rất cao, toàn bộ ',
      ' của phân tử enzym đều đã gắn kết với cơ chất, khiến tốc độ phản ứng đạt tới giới hạn ',
      '.',
    ],
    wordBank: ['trung tâm hoạt động', 'V_max', 'pH = 7,0', 'nồng độ sản phẩm'],
    correct: ['trung tâm hoạt động', 'V_max'],
    explanation: 'Sự bão hòa xảy ra khi mọi trung tâm hoạt động của enzym đều bị chiếm giữ.',
  },
  {
    id: 'tsa-sci-25',
    type: 'multi_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 6 • Yếu tố ảnh hưởng (multi_choice)',
    passageTitle: 'Chùm ngữ liệu 6 (Sinh – Hóa): Động học Enzym Michaelis–Menten',
    passage: PASSAGE_ENZYME,
    prompt: 'Những biện pháp nào giúp làm tăng tốc độ phản ứng cực đại $V_{\\max}$ trong thí nghiệm trên (ở cùng điều kiện $\\text{pH} = 7{,}0$, $37\\ ^\\circ\\text{C}$)?',
    options: [
      'Tăng gấp đôi lượng enzym $E$ cho vào bình phản ứng.',
      'Tăng nồng độ cơ chất $[S]$ lên $500\\text{ mM}$.',
      'Bổ sung thêm xúc tác enzym cùng loại.',
      'Giảm nhiệt độ xuống $0\\ ^\\circ\\text{C}$.',
    ],
    correct: [0, 2],
    explanation: '$V_{\\max} = k_{\\text{cat}}[E]_0$ chỉ phụ thuộc vào nồng độ enzym và điều kiện nhiệt độ/pH tối ưu, không tăng vượt $V_{\\max}$ bằng cách thêm cơ chất.',
  },
  {
    id: 'tsa-sci-26',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 7 • Áp suất ban đầu (fill_in)',
    passageTitle: 'Chùm ngữ liệu 7 (Vật lí Nhiệt): Đẳng tích khí lí tưởng đơn nguyên tử',
    passage: PASSAGE_THERMO_GAS,
    prompt: 'Tính áp suất ban đầu $p_1$ của khối khí trong bình theo đơn vị $\\text{kPa}$ (chỉ điền số nguyên).',
    maxWords: 1,
    accepted: ['300'],
    explanation: '$p_1 = \\frac{nRT_1}{V} = \\frac{1 \\times 8{,}31 \\times 300}{8{,}31 \\times 10^{-3}} = 300\\,000\\text{ Pa} = 300\\text{ kPa}$.',
  },
  {
    id: 'tsa-sci-27',
    type: 'fill_in',
    subject: 'khtn_tsa',
    label: 'Chùm 7 • Độ biến thiên nhiệt độ (fill_in)',
    passageTitle: 'Chùm ngữ liệu 7 (Vật lí Nhiệt): Đẳng tích khí lí tưởng đơn nguyên tử',
    passage: PASSAGE_THERMO_GAS,
    prompt: 'Khi cung cấp nhiệt lượng $Q = 3740\\text{ J}$ trong bình kín thể tích không đổi, nhiệt độ $T_2$ của khí sau khi nung bằng bao nhiêu K? (Làm tròn đến hàng đơn vị).',
    maxWords: 1,
    accepted: ['600'],
    explanation: 'Đẳng tích nên $A = 0 \\Rightarrow \\Delta U = Q = \\frac{3}{2}nR\\Delta T \\Rightarrow 3740 = 1{,}5 \\times 1 \\times 8{,}31 \\times \\Delta T \\Rightarrow \\Delta T \\approx 300\\text{ K} \\Rightarrow T_2 = 300 + 300 = 600\\text{ K}$.',
  },
  {
    id: 'tsa-sci-28',
    type: 'single_choice',
    subject: 'khtn_tsa',
    label: 'Chùm 7 • Nguyên lí I Nhiệt động lực học (single_choice)',
    passageTitle: 'Chùm ngữ liệu 7 (Vật lí Nhiệt): Đẳng tích khí lí tưởng đơn nguyên tử',
    passage: PASSAGE_THERMO_GAS,
    prompt: 'Trong quá trình nung nóng khí ở bình kín dung tích cố định trên, công $A$ mà khối khí thực hiện bằng bao nhiêu?',
    options: ['$3740\\text{ J}$', '$-3740\\text{ J}$', '$0\\text{ J}$', '$1870\\text{ J}$'],
    correct: 2,
    explanation: 'Thể tích bình không đổi ($\\Delta V = 0$) nên quá trình là đẳng tích, công $A = 0$.',
  },
  {
    id: 'tsa-sci-29',
    type: 'true_false_matrix',
    subject: 'khtn_tsa',
    label: 'Chùm 7 • Kiểm chứng Đẳng tích (true_false_matrix)',
    passageTitle: 'Chùm ngữ liệu 7 (Vật lí Nhiệt): Đẳng tích khí lí tưởng đơn nguyên tử',
    passage: PASSAGE_THERMO_GAS,
    prompt: 'Xét tính Đúng/Sai của các nhận định sau về khối khí ở trạng thái $T_2 = 600\\text{ K}$:',
    statements: [
      { id: '1', text: 'Áp suất khí ở trạng thái sau là $p_2 = 600\\text{ kPa}$.', correct: true },
      { id: '2', text: 'Động năng tịnh tiến trung bình của mỗi phân tử khí tăng gấp đôi.', correct: true },
      { id: '3', text: 'Mật độ phân tử khí trong bình tăng gấp đôi.', correct: false },
      { id: '4', text: 'Nội năng của khối khí tăng thêm đúng $3740\\text{ J}$.', correct: true },
    ],
    explanation: 'Số phân tử $N$ và thể tích $V$ không đổi nên mật độ phân tử $n_0 = N/V$ không đổi (câu 3 sai).',
  },
  {
    id: 'tsa-sci-30',
    type: 'drag_drop',
    subject: 'khtn_tsa',
    label: 'Chùm 7 • Liên hệ vi mô (drag_drop)',
    passageTitle: 'Chùm ngữ liệu 7 (Vật lí Nhiệt): Đẳng tích khí lí tưởng đơn nguyên tử',
    passage: PASSAGE_THERMO_GAS,
    prompt: 'Kéo thả cụm từ đúng để giải thích sự tăng áp suất khi nung nóng đẳng tích:',
    segments: [
      'Khi nhiệt độ tuyệt đối tăng gấp đôi, ',
      ' của các phân tử khí tăng lên, làm các phân tử va chạm vào thành bình ',
      ' hơn, dẫn tới áp suất tăng gấp đôi.',
    ],
    wordBank: ['tốc độ chuyển động nhiệt', 'mạnh và thường xuyên', 'thể tích bình', 'khối lượng phân tử'],
    correct: ['tốc độ chuyển động nhiệt', 'mạnh và thường xuyên'],
    explanation: 'Áp suất khí tỉ lệ thuận với động năng tịnh tiến trung bình và tần suất va chạm lên thành bình.',
  },
];

const TSA_P1_MC_15 = makeStubIds(15, 'tsa-p1-mc');
const TSA_P3_SCI_10 = makeStubIds(10, 'tsa-p3-sci');

export const TSA_FULL_QUESTIONS = {
  ...Object.fromEntries(TSA_MATH_EXTRA_13.map((q) => [q.id, q])),
  ...Object.fromEntries(TSA_READING_EXTRA_10.map((q) => [q.id, q])),
  ...Object.fromEntries(TSA_SCIENCE_EXTRA_15.map((q) => [q.id, q])),
};

const TSA_P1_IDS = [
  ...TSA_MATH_IDS,
  ...TSA_MATH_EXTRA_13.map((q) => q.id),
  ...TSA_P1_MC_15.map((q) => q.id),
]; // 12 + 13 + 15 = 40 câu

const TSA_P2_IDS = [
  ...DOC_HIEU_TSA_IDS.slice(0, 5),
  ...TSA_READING_EXTRA_10.slice(0, 5).map((q) => q.id),
  ...DOC_HIEU_TSA_IDS.slice(5, 10),
  ...TSA_READING_EXTRA_10.slice(5, 10).map((q) => q.id),
]; // 10 + 10 = 20 câu (2 văn bản dài 800-1000 từ)

const TSA_P3_IDS = [
  ...TSA_SCIENCE_IDS,
  ...TSA_SCIENCE_EXTRA_15.map((q) => q.id),
  ...TSA_P3_SCI_10.map((q) => q.id),
]; // 15 + 15 + 10 = 40 câu

export const TSA_FULL_PRESET = {
  id: 'TSA_FULL_100',
  title: 'Full Đề Thực Chiến TSA (100 câu • 150 phút)',
  badge: 'ĐHBK HN • FULL-TEST 100 CÂU',
  totalMinutes: 150,
  description:
    'Chuẩn phòng máy ĐHBK Hà Nội: Phần 1 Tư duy Toán (40 câu/60p), Phần 2 Đọc hiểu Split-Screen 2 văn bản dài (20 câu/30p), Phần 3 Tư duy Khoa học/GQVĐ (40 câu/60p) — đủ 5 định dạng tương tác.',
  sections: [
    {
      id: 'tsa-full-p1',
      title: 'Phần 1: Tư duy Toán học (40 câu)',
      durationMinutes: 60,
      questionIds: TSA_P1_IDS,
    },
    {
      id: 'tsa-full-p2',
      title: 'Phần 2: Tư duy Đọc hiểu Split-Screen (20 câu • 2 văn bản)',
      durationMinutes: 30,
      questionIds: TSA_P2_IDS,
    },
    {
      id: 'tsa-full-p3',
      title: 'Phần 3: Tư duy Khoa học / GQVĐ (40 câu)',
      durationMinutes: 60,
      questionIds: TSA_P3_IDS,
    },
  ],
};
