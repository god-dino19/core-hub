import { loadLessonsBySubject } from '../../data/lessons';
import { HSA_VIETNAMESE_IDS } from './hsaVietnameseExam';
import { DOC_HIEU_HSA_IDS } from './readingComprehensionExam';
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

export async function hydrateHsaFullQuestions() {
  const [toan, vatLi, hoaHoc, lichSu, diaLi] = await Promise.all([
    loadLessonsBySubject('toan'),
    loadLessonsBySubject('vat_li'),
    loadLessonsBySubject('hoa_hoc'),
    loadLessonsBySubject('lich_su'),
    loadLessonsBySubject('dia_li'),
  ]);
  return {
    ...HSA_FULL_QUESTIONS,
    ...buildHydratedSlice(toan, 35, 0, 'hsa-p1-mc'),
    ...buildHydratedSlice(vatLi, 17, 0, 'hsa-p3-ly'),
    ...buildHydratedSlice(hoaHoc, 17, 0, 'hsa-p3-hoa'),
    ...buildHydratedSlice(lichSu, 16, 0, 'hsa-p3-su'),
    ...buildHydratedSlice(diaLi, 17, 0, 'hsa-p3-dia'),
  };
}

// 15 câu điền đáp án Định lượng (Toán học HSA Phần 1)
const HSA_MATH_FILL_15 = [
  {
    id: 'hsa-math-fill-01',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 36)',
    prompt: 'Cho hàm số $y = x^3 - 3x^2 - 9x + 5$. Tính tổng bình phương giá trị cực đại và giá trị cực tiểu của hàm số.',
    maxWords: 1,
    accepted: ['584'],
    explanation: "$y' = 3x^2 - 6x - 9 = 0 \\iff x = -1$ hoặc $x = 3$. Tại $x = -1$, $y_{\\text{CĐ}} = 10$; tại $x = 3$, $y_{\\text{CT}} = -22$. Tổng bình phương: $10^2 + (-22)^2 = 100 + 484 = 584$.",
  },
  {
    id: 'hsa-math-fill-02',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 37)',
    prompt: 'Tính tích phân $I = \\int_0^1 (3x^2 + 2x + 1)\\,dx$. (Nhập số nguyên).',
    maxWords: 1,
    accepted: ['3'],
    explanation: '$I = \\left[x^3 + x^2 + x\\right]_0^1 = 1 + 1 + 1 = 3$.',
  },
  {
    id: 'hsa-math-fill-03',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 38)',
    prompt: 'Trong không gian $Oxyz$, cho mặt cầu $(S): (x-1)^2 + (y+2)^2 + (z-3)^2 = 25$ và mặt phẳng $(P): 2x - 2y + z + 1 = 0$. Tính khoảng cách từ tâm $I$ của $(S)$ đến $(P)$. (Nhập phân số dạng `a/b` hoặc số thập phân).',
    maxWords: 1,
    accepted: ['10/3'],
    explanation: 'Tâm $I(1; -2; 3)$. Khoảng cách $d(I,(P)) = \\frac{|2(1) - 2(-2) + 3 + 1|}{\\sqrt{2^2 + (-2)^2 + 1^2}} = \\frac{10}{3}$.',
  },
  {
    id: 'hsa-math-fill-04',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 39)',
    prompt: 'Có bao nhiêu giá trị nguyên của tham số $m \\in [-10; 10]$ để hàm số $y = \\frac{mx + 4}{x + m}$ đồng biến trên từng khoảng xác định?',
    maxWords: 1,
    accepted: ['16'],
    explanation: "Đạo hàm $y' = \\frac{m^2 - 4}{(x+m)^2} > 0 \\iff m^2 > 4 \\iff m < -2$ hoặc $m > 2$. Với $m \\in [-10;10]$ nguyên: $\\{-10,\\dots,-3\\}$ (8 số) và $\\{3,\\dots,10\\}$ (8 số). Tổng cộng $16$ giá trị.",
  },
  {
    id: 'hsa-math-fill-05',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 40)',
    prompt: 'Cho cấp số cộng $(u_n)$ có $u_2 = 5$ và $u_5 = 17$. Tính tổng $10$ số hạng đầu tiên $S_{10}$ của cấp số cộng đó.',
    maxWords: 1,
    accepted: ['190'],
    explanation: 'Công sai $d = \\frac{u_5 - u_2}{3} = 4 \\Rightarrow u_1 = 1$. $S_{10} = \\frac{10(2\\cdot 1 + 9\\cdot 4)}{2} = 5 \\times 38 = 190$.',
  },
  {
    id: 'hsa-math-fill-06',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 41)',
    prompt: 'Một hộp chứa $5$ bi trắng và $7$ bi đen. Lấy ngẫu nhiên đồng thời $3$ viên bi. Tính xác suất để lấy được ít nhất $2$ viên bi trắng (nhập phân số tối giản dạng `a/b`).',
    maxWords: 1,
    accepted: ['4/11'],
    explanation: 'Không gian mẫu $C_{12}^3 = 220$. Số cách lấy $\\ge 2$ bi trắng: $C_5^2 C_7^1 + C_5^3 = 70 + 10 = 80$. Xác suất $P = \\frac{80}{220} = \\frac{4}{11}$.',
  },
  {
    id: 'hsa-math-fill-07',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 42)',
    prompt: 'Tính diện tích hình phẳng giới hạn bởi parabol $y = x^2 - 4x + 3$ và trục hoành (nhập phân số tối giản dạng `a/b`).',
    maxWords: 1,
    accepted: ['4/3'],
    explanation: 'Nghiệm $x = 1, x = 3$. $S = \\int_1^3 |x^2 - 4x + 3|\\,dx = \\frac{(3-1)^3}{6} = \\frac{8}{6} = \\frac{4}{3}$.',
  },
  {
    id: 'hsa-math-fill-08',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 43)',
    prompt: 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a = 3$, $SA \\perp (ABCD)$ và $SA = 4$. Tính thể tích khối chóp $S.ABCD$.',
    maxWords: 1,
    accepted: ['12'],
    explanation: '$V = \\frac{1}{3} S_{\\text{đáy}} \\cdot h = \\frac{1}{3} \\cdot 3^2 \\cdot 4 = 12$.',
  },
  {
    id: 'hsa-math-fill-09',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 44)',
    prompt: 'Giải phương trình $\\log_2(x - 1) + \\log_2(x + 1) = 3$. Tìm nghiệm $x$.',
    maxWords: 1,
    accepted: ['3'],
    explanation: 'Điều kiện $x > 1$. $\\log_2(x^2 - 1) = 3 \\iff x^2 - 1 = 8 \\iff x^2 = 9 \\Rightarrow x = 3$.',
  },
  {
    id: 'hsa-math-fill-10',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 45)',
    prompt: 'Trong không gian $Oxyz$, cho $\\vec{a} = (1; -2; 2)$ và $\\vec{b} = (2; 1; -2)$. Tính tích vô hướng $\\vec{a} \\cdot \\vec{b}$.',
    maxWords: 1,
    accepted: ['-4'],
    explanation: '$\\vec{a}\\cdot\\vec{b} = 1(2) + (-2)(1) + 2(-2) = 2 - 2 - 4 = -4$.',
  },
  {
    id: 'hsa-math-fill-11',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 46)',
    prompt: 'Giá trị lớn nhất của hàm số $y = \\frac{2x + 1}{x - 1}$ trên đoạn $[2; 4]$ bằng bao nhiêu?',
    maxWords: 1,
    accepted: ['5'],
    explanation: "Hàm số nghịch biến trên $[2; 4]$ vì $y' = \\frac{-3}{(x-1)^2} < 0$. Do đó $\\max_{[2;4]} y = y(2) = \\frac{5}{1} = 5$.",
  },
  {
    id: 'hsa-math-fill-12',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 47)',
    prompt: 'Số giao điểm của đồ thị hàm số $y = x^4 - 5x^2 + 4$ và trục hoành là bao nhiêu?',
    maxWords: 1,
    accepted: ['4'],
    explanation: '$x^4 - 5x^2 + 4 = 0 \\iff x^2 = 1$ hoặc $x^2 = 4 \\iff x \\in \\{\\pm 1; \\pm 2\\}$ (4 giao điểm).',
  },
  {
    id: 'hsa-math-fill-13',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 48)',
    prompt: 'Một mẫu số liệu ghép nhóm có tứ phân vị $Q_1 = 24{,}5$ và $Q_3 = 38{,}5$. Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu bằng bao nhiêu?',
    maxWords: 1,
    accepted: ['14'],
    explanation: '$\\Delta_Q = Q_3 - Q_1 = 38{,}5 - 24{,}5 = 14$.',
  },
  {
    id: 'hsa-math-fill-14',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 49)',
    prompt: 'Cho $\\sin \\alpha = \\frac{3}{5}$ với $\\frac{\\pi}{2} < \\alpha < \\pi$. Tính giá trị $\\cos \\alpha$ (nhập phân số tối giản dạng `-a/b`).',
    maxWords: 1,
    accepted: ['-4/5'],
    explanation: 'Vì $\\alpha \\in \\left(\\frac{\\pi}{2}; \\pi\\right)$ nên $\\cos \\alpha < 0$. Ta có $\\cos \\alpha = -\\sqrt{1 - \\frac{9}{25}} = -\\frac{4}{5}$.',
  },
  {
    id: 'hsa-math-fill-15',
    type: 'fill_in',
    subject: 'toan',
    label: 'Định lượng HSA • Điền đáp án (Câu 50)',
    prompt: 'Tìm hệ số của $x^3$ trong khai triển $(2x + 1)^5$.',
    maxWords: 1,
    accepted: ['80'],
    explanation: 'Số hạng chứa $x^3$ là $C_5^2 (2x)^3 \\cdot 1^2 = 10 \\cdot 8 x^3 = 80x^3$. Hệ số là $80$.',
  },
];

// 2 chùm đọc hiểu HSA bổ sung (Chùm 4 & Chùm 5 = 10 câu)
const PASSAGE_AI_CHIP = `[1] Trong thập kỷ vừa qua, sự bùng nổ của các mô hình trí tuệ nhân tạo tạo sinh (Generative AI) đã đẩy nhu cầu tính toán lên mức tăng trưởng theo hàm mũ. Tuy nhiên, kiến trúc máy tính truyền thống Von Neumann — nơi bộ nhớ (RAM) và bộ xử lý (CPU/GPU) nằm tách rời nhau — đang vấp phải "bức tường bộ nhớ" (memory wall): phần lớn thời gian và năng lượng không tiêu tốn cho phép tính, mà bị đốt cháy trong quá trình vận chuyển dữ liệu qua lại giữa hai khu vực này.

[2] Để giải quyết nút thắt cổ chai đó, các phòng thí nghiệm bán dẫn tiên phong đang phát triển chip mô phỏng thần kinh (neuromorphic chip) và kiến trúc tính toán trong bộ nhớ (In-Memory Computing). Lấy cảm hứng từ mạng lưới nơ-ron sinh học, nơi các khớp thần kinh vừa lưu trữ ký ức vừa xử lý tín hiệu tại chỗ, chip thế hệ mới sử dụng các linh kiện điện trở nhớ (memristor) để thực hiện phép nhân ma trận ngay bên trong ô nhớ, giúp giảm tới 90% điện năng tiêu thụ so với GPU thông thường.

[3] Dẫu vậy, bài toán thương mại hóa công nghệ này vẫn đối mặt với rào cản lớn về độ ổn định vật liệu: sự trôi dạt điện dẫn (conductance drift) theo thời gian của memristor khiến độ chính xác tính toán giảm dần sau hàng triệu chu kỳ ghi – xóa. Các nhà khoa học kỳ vọng sự kết hợp giữa vật liệu oxit kim loại chuyển tiếp mới và thuật toán hiệu chỉnh sai số tự thích ứng sẽ đưa chip tính toán trong bộ nhớ vào trung tâm dữ liệu xanh trước năm 2030.`;

const PASSAGE_RIVER_DELTA = `[1] Đồng bằng sông Cửu Long — vựa lúa lớn nhất của Việt Nam — đang đứng trước một nghịch lý địa chất kép: một mặt, mực nước biển dâng do biến đổi khí hậu toàn cầu; mặt khác, nền đất đồng bằng lại đang bị sụt lún nhanh hơn tốc độ nước biển dâng từ 3 đến 5 lần. Các nghiên cứu địa kỹ thuật chỉ ra hai nguyên nhân nội sinh và nhân sinh chính là việc khai thác nước ngầm quá mức phục vụ nông nghiệp, thủy sản và sự suy giảm nghiêm trọng lượng phù sa từ thượng nguồn sông Mê Kông do hệ thống đập thủy điện giữ lại.

[2] Khi lượng phù sa bồi đắp tự nhiên sụt giảm tới hơn 70% so với giai đoạn trước năm 2000, dòng sông trở nên "đói phù sa" và gia tăng xói lở bờ sông, bờ biển. Đồng thời, vào mùa khô, lưu lượng dòng chảy từ thượng nguồn yếu đi tạo điều kiện cho ranh giới nước mặn lấn sâu vào nội đồng hàng chục kilômét, đe dọa trực tiếp vùng cây ăn trái và nguồn nước sinh hoạt của hàng triệu cư dân.

[3] Trước thực trạng đó, Nghị quyết 120/NQ-CP đã xác lập tư duy chiến lược "thuận thiên": chuyển từ đối đầu, đắp đê bao khép kín cực đoan sang sống chung có kiểm soát với lũ và hạn mặn. Mô hình luân canh lúa – tôm, mở rộng không gian trữ nước ngọt tự nhiên ở vùng Tứ giác Long Xuyên và Đồng Tháp Mười, cùng việc cắt giảm khai thác nước ngầm đang trở thành lời giải bền vững để giữ ổn định sinh kế cho vùng đất Chín Rồng.`;

const HSA_READING_EXTRA_10 = [
  {
    id: 'hsa-doc4-01',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 4 • Luồng HSA (Ý chính)',
    passageTitle: 'Bài đọc 4: Chip tính toán trong bộ nhớ & Bức tường Von Neumann',
    passage: PASSAGE_AI_CHIP,
    prompt: 'Theo đoạn [1], "bức tường bộ nhớ" trong kiến trúc máy tính truyền thống bắt nguồn từ nguyên nhân nào?',
    options: [
      'Dung lượng RAM quá nhỏ không đủ chứa tham số của các mô hình AI hiện đại.',
      'Bộ nhớ và bộ xử lý tách rời khiến dữ liệu phải di chuyển qua lại liên tục, gây tốn thời gian và năng lượng.',
      'Tốc độ xung nhịp của CPU và GPU đã đạt giới hạn vật lí nhiệt động lực học.',
      'Các thuật toán AI tạo sinh không tương thích với tập lệnh của bộ xử lý truyền thống.',
    ],
    correct: 1,
    explanation: 'Đoạn [1] nêu rõ: kiến trúc Von Neumann đặt bộ nhớ và bộ xử lý tách rời nên phần lớn thời gian và năng lượng bị tiêu tốn cho việc vận chuyển dữ liệu qua lại.',
  },
  {
    id: 'hsa-doc4-02',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 4 • Luồng HSA (Giải nghĩa từ)',
    passageTitle: 'Bài đọc 4: Chip tính toán trong bộ nhớ & Bức tường Von Neumann',
    passage: PASSAGE_AI_CHIP,
    prompt: 'Cụm từ "nút thắt cổ chai" ở đoạn [2] dùng để chỉ điều gì?',
    options: [
      'Điểm giới hạn làm chậm và nghẽn hiệu năng chung của toàn hệ thống.',
      'Hình dạng vật lí của linh kiện điện trở nhớ memristor.',
      'Chi phí sản xuất chip bán dẫn tăng vọt do thiếu nguyên liệu đất hiếm.',
      'Hiện tượng quá nhiệt ở bộ nguồn của các trung tâm dữ liệu.',
    ],
    correct: 0,
    explanation: '"Nút thắt cổ chai" là ẩn dụ chỉ điểm tắc nghẽn ("bức tường bộ nhớ") kìm hãm tốc độ và hiệu suất năng lượng của hệ thống.',
  },
  {
    id: 'hsa-doc4-03',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 4 • Luồng HSA (Chi tiết)',
    passageTitle: 'Bài đọc 4: Chip tính toán trong bộ nhớ & Bức tường Von Neumann',
    passage: PASSAGE_AI_CHIP,
    prompt: 'Rào cản lớn nhất đối với quá trình thương mại hóa chip sử dụng memristor được nêu ở đoạn [3] là gì?',
    options: [
      'Không thể thực hiện phép nhân ma trận.',
      'Tiêu thụ điện năng cao hơn GPU thông thường.',
      'Sự trôi dạt điện dẫn làm giảm độ chính xác tính toán sau nhiều chu kỳ ghi – xóa.',
      'Không tương thích với các trung tâm dữ liệu hiện có.',
    ],
    correct: 2,
    explanation: 'Đoạn [3] chỉ rõ rào cản là sự trôi dạt điện dẫn theo thời gian của memristor sau hàng triệu chu kỳ ghi – xóa.',
  },
  {
    id: 'hsa-doc4-04',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 4 • Luồng HSA (Phương thức biểu đạt)',
    passageTitle: 'Bài đọc 4: Chip tính toán trong bộ nhớ & Bức tường Von Neumann',
    passage: PASSAGE_AI_CHIP,
    prompt: 'Phương thức biểu đạt chính của văn bản trên là gì?',
    options: ['Nghị luận', 'Thuyết minh', 'Tự sự', 'Biểu cảm'],
    correct: 1,
    explanation: 'Văn bản trình bày tri thức khoa học – công nghệ một cách khách quan nên phương thức biểu đạt chính là thuyết minh.',
  },
  {
    id: 'hsa-doc4-05',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 4 • Luồng HSA (Suy luận)',
    passageTitle: 'Bài đọc 4: Chip tính toán trong bộ nhớ & Bức tường Von Neumann',
    passage: PASSAGE_AI_CHIP,
    prompt: 'Giải pháp mà các nhà khoa học hướng tới để khắc phục nhược điểm của memristor là gì?',
    options: [
      'Quay lại sử dụng kiến trúc Von Neumann thuần túy.',
      'Loại bỏ hoàn toàn các thuật toán hiệu chỉnh sai số.',
      'Kết hợp vật liệu oxit kim loại chuyển tiếp mới với thuật toán hiệu chỉnh sai số tự thích ứng.',
      'Tăng gấp đôi dung lượng RAM truyền thống bên ngoài chip.',
    ],
    correct: 2,
    explanation: 'Câu cuối đoạn [3] nêu rõ giải pháp kết hợp vật liệu oxit kim loại chuyển tiếp mới và thuật toán hiệu chỉnh sai số tự thích ứng.',
  },
  {
    id: 'hsa-doc5-01',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 5 • Luồng HSA (Ý chính)',
    passageTitle: 'Bài đọc 5: Tư duy "Thuận thiên" tại Đồng bằng sông Cửu Long',
    passage: PASSAGE_RIVER_DELTA,
    prompt: '"Nghịch lý địa chất kép" tại Đồng bằng sông Cửu Long được nhắc tới ở đoạn [1] là gì?',
    options: [
      'Mưa lớn gây ngập lụt đô thị nhưng nông thôn lại thiếu nước tưới.',
      'Nước biển dâng đồng thời nền đất đồng bằng đang sụt lún nhanh hơn gấp 3–5 lần.',
      'Lượng phù sa tăng vọt nhưng tốc độ xói lở bờ biển vẫn gia tăng.',
      'Diện tích đất nông nghiệp mở rộng nhưng sản lượng lúa lại giảm.',
    ],
    correct: 1,
    explanation: 'Đoạn [1] nêu rõ hai mặt của nghịch lý: mực nước biển dâng và nền đất sụt lún nhanh hơn tốc độ nước biển dâng từ 3 đến 5 lần.',
  },
  {
    id: 'hsa-doc5-02',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 5 • Luồng HSA (Nguyên nhân)',
    passageTitle: 'Bài đọc 5: Tư duy "Thuận thiên" tại Đồng bằng sông Cửu Long',
    passage: PASSAGE_RIVER_DELTA,
    prompt: 'Theo văn bản, vì sao dòng sông trở nên "đói phù sa" dẫn tới gia tăng xói lở?',
    options: [
      'Do lượng phù sa từ thượng nguồn bị hệ thống đập thủy điện giữ lại, giảm hơn 70%.',
      'Do mô hình luân canh lúa – tôm tiêu thụ hết lớp bùn cát mặt.',
      'Do đê bao khép kín ngăn không cho nước mặn vào đồng ruộng.',
      'Do mở rộng không gian trữ nước ngọt ở vùng Tứ giác Long Xuyên.',
    ],
    correct: 0,
    explanation: 'Đoạn [1] và [2] chỉ ra nguyên nhân là hệ thống đập thủy điện thượng nguồn giữ lại khiến lượng phù sa sụt giảm hơn 70%.',
  },
  {
    id: 'hsa-doc5-03',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 5 • Luồng HSA (Thao tác lập luận)',
    passageTitle: 'Bài đọc 5: Tư duy "Thuận thiên" tại Đồng bằng sông Cửu Long',
    passage: PASSAGE_RIVER_DELTA,
    prompt: 'Đoạn [3] chủ yếu sử dụng thao tác lập luận nào khi đối chiếu cách làm cũ và tư duy mới?',
    options: ['Bác bỏ và bình luận', 'So sánh và phân tích', 'Giải thích và chứng minh', 'Phân tích và bình luận'],
    correct: 1,
    explanation: 'Đoạn [3] đối chiếu chuyển dịch từ "đối đầu, đắp đê bao khép kín cực đoan" sang "sống chung có kiểm soát" (so sánh) và nêu các giải pháp cụ thể (phân tích).',
  },
  {
    id: 'hsa-doc5-04',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 5 • Luồng HSA (Từ vựng)',
    passageTitle: 'Bài đọc 5: Tư duy "Thuận thiên" tại Đồng bằng sông Cửu Long',
    passage: PASSAGE_RIVER_DELTA,
    prompt: 'Tinh thần cốt lõi của giải pháp "thuận thiên" trong đoạn [3] được hiểu như thế nào?',
    options: [
      'Bỏ mặc tự nhiên, không xây dựng bất kỳ công trình thủy lợi nào.',
      'Tôn trọng quy luật tự nhiên, thích ứng và sống chung có kiểm soát với lũ và hạn mặn.',
      'Đắp đê bao khép kín toàn vùng để ngăn tuyệt đối nước mặn và nước lũ.',
      'Chuyển toàn bộ diện tích trồng lúa sang khai thác nước ngầm nuôi thủy sản.',
    ],
    correct: 1,
    explanation: 'Đoạn [3] định nghĩa rõ: chuyển từ đối đầu, đắp đê bao khép kín cực đoan sang sống chung có kiểm soát với lũ và hạn mặn.',
  },
  {
    id: 'hsa-doc5-05',
    type: 'single_choice',
    subject: 'ngu_van',
    label: 'Bài đọc 5 • Luồng HSA (Thông điệp)',
    passageTitle: 'Bài đọc 5: Tư duy "Thuận thiên" tại Đồng bằng sông Cửu Long',
    passage: PASSAGE_RIVER_DELTA,
    prompt: 'Biện pháp nào sau đây KHÔNG nằm trong nhóm giải pháp bền vững được đề cập ở đoạn [3]?',
    options: [
      'Áp dụng mô hình luân canh lúa – tôm.',
      'Mở rộng không gian trữ nước ngọt tự nhiên.',
      'Cắt giảm khai thác nước ngầm.',
      'Tăng cường đắp đê bao khép kín cực đoan.',
    ],
    correct: 3,
    explanation: 'Đắp đê bao khép kín cực đoan là cách làm cũ cần chuyển đổi, không phải giải pháp thuận thiên bền vững.',
  },
];

// Static ID placeholders hydrated lazily via hydrateHsaFullQuestions()
const HSA_P1_MC_35 = makeStubIds(35, 'hsa-p1-mc');
const HSA_P3_LY_17 = makeStubIds(17, 'hsa-p3-ly');
const HSA_P3_HOA_17 = makeStubIds(17, 'hsa-p3-hoa');
const HSA_P3_SU_16 = makeStubIds(16, 'hsa-p3-su');
const HSA_P3_DIA_17 = makeStubIds(17, 'hsa-p3-dia');

export const HSA_FULL_QUESTIONS = {
  ...Object.fromEntries(HSA_MATH_FILL_15.map((q) => [q.id, q])),
  ...Object.fromEntries(HSA_READING_EXTRA_10.map((q) => [q.id, q])),
};

const HSA_P1_IDS = [
  ...HSA_P1_MC_35.map((q) => q.id),
  ...HSA_MATH_FILL_15.map((q) => q.id),
]; // 50 câu

const HSA_P2_IDS = [
  ...HSA_VIETNAMESE_IDS.slice(0, 25),
  ...DOC_HIEU_HSA_IDS,
  ...HSA_READING_EXTRA_10.map((q) => q.id),
]; // 25 + 15 + 10 = 50 câu

const HSA_P3_Q02_IDS = [
  ...HSA_P3_LY_17.map((q) => q.id),
  ...HSA_P3_HOA_17.map((q) => q.id),
  ...HSA_P3_SU_16.map((q) => q.id),
]; // 50 câu

const HSA_P3_Q08_IDS = [
  ...HSA_P3_LY_17.map((q) => q.id),
  ...HSA_P3_SU_16.map((q) => q.id),
  ...HSA_P3_DIA_17.map((q) => q.id),
]; // 50 câu

export const HSA_FULL_PRESET_BASE = {
  id: 'HSA_FULL_150',
  title: 'Full Đề Thực Chiến HSA (150 câu • 195 phút)',
  badge: 'ĐHQGHN • FULL-TEST 150 CÂU',
  totalMinutes: 195,
  isHsaFull: true,
  description:
    'Chuẩn phòng máy ĐHQGHN: 3 phần độc lập tự động khóa khi hết giờ — Phần 1 Định lượng (50 câu/75p), Phần 2 Định tính (50 câu/60p), Phần 3 Khoa học (50 câu/60p — chọn Q02 Lý-Hóa-Sử hoặc Q08 Lý-Sử-Địa).',
  comboOptions: {
    Q02: {
      label: 'Tổ hợp Q02 (Vật lí – Hóa học – Lịch sử)',
      sections: [
        {
          id: 'hsa-p1',
          title: 'Phần 1: Tư duy Định lượng (35 TN + 15 Điền đáp án)',
          durationMinutes: 75,
          questionIds: HSA_P1_IDS,
        },
        {
          id: 'hsa-p2',
          title: 'Phần 2: Tư duy Định tính (25 Câu đơn + 5 Chùm Đọc hiểu)',
          durationMinutes: 60,
          questionIds: HSA_P2_IDS,
        },
        {
          id: 'hsa-p3-q02',
          title: 'Phần 3 (Q02): Khoa học (Lý 17 • Hóa 17 • Sử 16)',
          durationMinutes: 60,
          questionIds: HSA_P3_Q02_IDS,
        },
      ],
    },
    Q08: {
      label: 'Tổ hợp Q08 (Vật lí – Lịch sử – Địa lí)',
      sections: [
        {
          id: 'hsa-p1',
          title: 'Phần 1: Tư duy Định lượng (35 TN + 15 Điền đáp án)',
          durationMinutes: 75,
          questionIds: HSA_P1_IDS,
        },
        {
          id: 'hsa-p2',
          title: 'Phần 2: Tư duy Định tính (25 Câu đơn + 5 Chùm Đọc hiểu)',
          durationMinutes: 60,
          questionIds: HSA_P2_IDS,
        },
        {
          id: 'hsa-p3-q08',
          title: 'Phần 3 (Q08): Khoa học (Lý 17 • Sử 16 • Địa 17)',
          durationMinutes: 60,
          questionIds: HSA_P3_Q08_IDS,
        },
      ],
    },
  },
  sections: [], // Filled by selected combo (default Q02)
};

HSA_FULL_PRESET_BASE.sections = HSA_FULL_PRESET_BASE.comboOptions.Q02.sections;
