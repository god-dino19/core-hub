import { TSA_SCIENCE_QUESTIONS, TSA_SCIENCE_IDS } from './tsaScienceExam';
import { TSA_MATH_QUESTIONS, TSA_MATH_IDS } from './tsaMathExam';
import {
  READING_COMPREHENSION_QUESTIONS,
  DOC_HIEU_HSA_IDS,
  DOC_HIEU_TSA_IDS,
} from './readingComprehensionExam';
import { HSA_VIETNAMESE_QUESTIONS, HSA_VIETNAMESE_IDS } from './hsaVietnameseExam';
import { HSA_FULL_PRESET_BASE, HSA_FULL_QUESTIONS } from './hsaFullExam';
import { TSA_FULL_PRESET, TSA_FULL_QUESTIONS } from './tsaFullExam';
import { M3_ARENA_PRESET, M3_ARENA_QUESTIONS } from './m3Arena2027Exam';
import { enrichQuestionMap } from '../../utils/examSignalEnricher.ts';

export const EXAM_PRESETS = [
  M3_ARENA_PRESET,
  HSA_FULL_PRESET_BASE,
  TSA_FULL_PRESET,
  {
    id: 'TSA_MATH_12',
    title: 'Đề Thực chiến Tư duy Toán học TSA (12 câu • 5 định dạng)',
    badge: 'ĐHBK HN • TSA Toán',
    totalMinutes: 20,
    description:
      'Chuyên biệt Tư duy Toán TSA: Logic, Dirichlet, Box-Plot, Lãi kép, Tối ưu hóa, Quy hoạch tuyến tính, Oxyz & Bayes — đủ 5 dạng câu hỏi máy tính.',
    sections: [
      { id: 'sec-tm-1', title: 'Phần 1: Logic, Số học & Thống kê (Câu 1–6)', questionIds: TSA_MATH_IDS.slice(0, 6) },
      { id: 'sec-tm-2', title: 'Phần 2: Tối ưu, Hình học & Xác suất (Câu 7–12)', questionIds: TSA_MATH_IDS.slice(6, 12) },
    ],
  },
  {
    id: 'TSA_SCIENCE_15',
    title: 'Đề Thực chiến Tư duy Khoa học TSA (15 câu)',
    badge: 'ĐHBK HN • TSA Khoa học',
    totalMinutes: 22,
    description:
      '4 chùm ngữ liệu (Pin quang điện, TGA dolomit, Lên men yến mạch, Oxy hồ đô thị) — đủ cả 5 định dạng tương tác chuẩn IRT.',
    sections: [
      { id: 'sec-pv', title: 'Chùm 1: Pin quang điện Silicon', questionIds: TSA_SCIENCE_IDS.slice(0, 4) },
      { id: 'sec-tga', title: 'Chùm 2: Phân tích TGA Dolomit', questionIds: TSA_SCIENCE_IDS.slice(4, 8) },
      { id: 'sec-oat', title: 'Chùm 3: Lên men yến mạch', questionIds: TSA_SCIENCE_IDS.slice(8, 12) },
      { id: 'sec-do', title: 'Chùm 4: Oxy hòa tan hồ đô thị', questionIds: TSA_SCIENCE_IDS.slice(12, 15) },
    ],
  },
  {
    id: 'DOC_HIEU_TSA_15',
    title: 'Split-Screen Đọc hiểu TSA (3 bài đọc • 15 câu)',
    badge: 'ĐHBK HN • TSA Đọc hiểu',
    totalMinutes: 23,
    description:
      '3 văn bản 800–1.000 từ (Perovskite–Silicon, Thuế carbon CBAM, Người giữ nhịp đồng hồ) với đủ 5 định dạng câu hỏi TSA.',
    sections: [
      { id: 'sec-doc1-tsa', title: 'Bài đọc 1: Pin Perovskite–Silicon', questionIds: DOC_HIEU_TSA_IDS.slice(0, 5) },
      { id: 'sec-doc2-tsa', title: 'Bài đọc 2: Thuế biên giới carbon CBAM', questionIds: DOC_HIEU_TSA_IDS.slice(5, 10) },
      { id: 'sec-doc3-tsa', title: 'Bài đọc 3: Người giữ nhịp đồng hồ ở ga cũ', questionIds: DOC_HIEU_TSA_IDS.slice(10, 15) },
    ],
  },
  {
    id: 'DOC_HIEU_HSA_15',
    title: 'Split-Screen Đọc hiểu HSA (3 bài đọc • 15 câu)',
    badge: 'ĐHQGHN • HSA Định tính',
    totalMinutes: 18,
    description:
      '3 văn bản 800–1.000 từ tách luồng HSA: ý chính, phương thức biểu đạt, thao tác lập luận, giải nghĩa từ & thông điệp.',
    sections: [
      { id: 'sec-doc1-hsa', title: 'Bài đọc 1: Pin Perovskite–Silicon', questionIds: DOC_HIEU_HSA_IDS.slice(0, 5) },
      { id: 'sec-doc2-hsa', title: 'Bài đọc 2: Thuế biên giới carbon CBAM', questionIds: DOC_HIEU_HSA_IDS.slice(5, 10) },
      { id: 'sec-doc3-hsa', title: 'Bài đọc 3: Người giữ nhịp đồng hồ ở ga cũ', questionIds: DOC_HIEU_HSA_IDS.slice(10, 15) },
    ],
  },
  {
    id: 'HSA_VIETNAMESE_30',
    title: 'Ngân hàng 30 Câu đơn Tiếng Việt chuẩn HSA',
    badge: 'ĐHQGHN • HSA Phần 2',
    totalMinutes: 30,
    description:
      'Đủ 4 tiểu dạng: Tìm lỗi sai (1–8), Từ khác loại (9–15), Điền từ vào chỗ trống (16–22), Đọc đoạn trích ngắn (23–30).',
    sections: [
      { id: 'sec-tv-a', title: 'Nhóm A: Xác định lỗi sai (8 câu)', questionIds: HSA_VIETNAMESE_IDS.slice(0, 8) },
      { id: 'sec-tv-b', title: 'Nhóm B: Tìm từ khác loại (7 câu)', questionIds: HSA_VIETNAMESE_IDS.slice(8, 15) },
      { id: 'sec-tv-c', title: 'Nhóm C: Điền từ/cụm từ (7 câu)', questionIds: HSA_VIETNAMESE_IDS.slice(15, 22) },
      { id: 'sec-tv-d', title: 'Nhóm D: Đoạn trích ngắn (8 câu)', questionIds: HSA_VIETNAMESE_IDS.slice(22, 30) },
    ],
  },
  {
    id: 'HSA_Q02',
    title: 'HSA (195 phút • 150 câu • Mã Q02)',
    badge: 'ĐHQGHN • HSA',
    totalMinutes: 195,
    description: 'Khóa chuyển phần 1 chiều: Phần 1 (Định lượng) → Phần 2 (Định tính) → Phần 3 (Q02: Lí, Hóa, Sử).',
    sections: [
      { id: 'sec-1', title: 'Phần 1: Tư duy Định lượng (Toán học)', questionIds: ['q-single', 'q-fill'] },
      { id: 'sec-2', title: 'Phần 2: Tư duy Định tính & Đọc hiểu', questionIds: ['q-drag', ...DOC_HIEU_HSA_IDS.slice(0, 5), ...HSA_VIETNAMESE_IDS.slice(0, 8)] },
      { id: 'sec-3', title: 'Phần 3: Khoa học & Giải quyết vấn đề (Q02)', questionIds: ['q-multi', 'q-tf'] },
    ],
  },
  {
    id: 'TSA_FULL',
    title: 'TSA (150 phút • 100 câu)',
    badge: 'ĐHBK HN • TSA',
    totalMinutes: 150,
    description: 'Khóa chuyển phần 1 chiều: Phần 1 (Tư duy Toán học) → Phần 2 (Đọc hiểu) → Phần 3 (Khoa học thực nghiệm).',
    sections: [
      { id: 'sec-1', title: 'Phần 1: Tư duy Toán học', questionIds: TSA_MATH_IDS },
      { id: 'sec-2', title: 'Phần 2: Tư duy Đọc hiểu (Split-Screen)', questionIds: ['q-drag', ...DOC_HIEU_TSA_IDS] },
      { id: 'sec-3', title: 'Phần 3: Tư duy Khoa học / Thực nghiệm', questionIds: ['q-multi', 'q-tf', ...TSA_SCIENCE_IDS] },
    ],
  },
  {
    id: 'QUICK_PRACTICE',
    title: 'Luyện nhanh từng phần (Demo 5 định dạng)',
    badge: '15 phút • 5 câu',
    totalMinutes: 15,
    description: 'Trải nghiệm nhanh cả 5 dạng câu hỏi tương tác: 1/4, nhiều lựa chọn, bảng Đúng/Sai, kéo thả và điền số.',
    sections: [
      { id: 'sec-1', title: 'Phần 1: Định lượng & Điền số', questionIds: ['q-single', 'q-fill'] },
      { id: 'sec-2', title: 'Phần 2: Đọc hiểu Split-Screen & Kéo thả', questionIds: ['q-drag'] },
      { id: 'sec-3', title: 'Phần 3: Đa lựa chọn & Ma trận Đúng/Sai', questionIds: ['q-multi', 'q-tf'] },
    ],
  },
];

export const DEMO_QUESTIONS = enrichQuestionMap({
  'q-single': {
    id: 'q-single',
    type: 'single_choice',
    subject: 'toan',
    label: 'Trắc nghiệm 1/4 (single_choice)',
    prompt: 'Cho hàm số $y = x^3 - 3x + 2$. Giá trị cực tiểu của hàm số đã cho bằng bao nhiêu?',
    options: ['$0$', '$4$', '$-1$', '$2$'],
    correct: 0,
    explanation: "$y' = 3x^2 - 3 = 0 \\iff x = \\pm 1$. Tại $x = 1$, hàm số đạt cực tiểu $y_{\\text{CT}} = 1 - 3 + 2 = 0$.",
    coreLogic: 'Phân biệt điểm cực tiểu x_CT = 1 với giá trị cực tiểu y_CT = f(1) = 0 bằng bảng xét dấu y\' đổi từ âm sang dương.',
    trapWarning: 'Rất nhiều thí sinh nhầm chọn x = 1 hoặc chọn nhầm giá trị cực đại y_CĐ = 4 tại x = −1.',
    linkedLessonId: 'toan-12-don-dieu-va-cuc-tri',
    linkedLabId: 'calculus-ghep-truc',
    linkedLabPreset: 'cubic-m',
  },
  'q-fill': {
    id: 'q-fill',
    type: 'fill_in',
    subject: 'toan',
    label: 'Trả lời ngắn (fill_in)',
    prompt: 'Một hộp có $4$ bi đỏ và $6$ bi xanh. Lấy ngẫu nhiên $2$ bi. Tính xác suất để lấy được $2$ bi đỏ (nhập phân số tối giản dạng `a/b`, tối đa 1 tiếng).',
    maxWords: 1,
    accepted: ['2/15'],
    explanation: 'Số cách chọn 2 bi đỏ là $C_4^2 = 6$, không gian mẫu $C_{10}^2 = 45 \\Rightarrow P = \\frac{6}{45} = \\frac{2}{15}$.',
    coreLogic: 'Lấy đồng thời không phân biệt thứ tự dùng tổ hợp C_n^k, sau đó rút gọn phân số tối giản.',
    trapWarning: 'Bẫy điền số HSA: nhập 6/45 chưa tối giản hoặc ghi thêm chữ "bi" sẽ bị hệ thống phòng máy từ chối.',
    linkedLessonId: 'toan-11-quy-tac-tinh-xac-suat',
    linkedLabId: 'prob-stats-bayes',
    linkedLabPreset: 'bayes-medical',
  },
  'q-drag': {
    id: 'q-drag',
    type: 'drag_drop',
    subject: 'ngu_van',
    label: 'Ngữ liệu Split-Screen & Kéo thả từ (drag_drop)',
    passageTitle: 'Văn bản Đọc hiểu: Pin Thể Rắn & Bước ngoặt Xe điện 2028',
    passage:
      'Khác với pin Lithium-ion truyền thống sử dụng chất điện phân lỏng dễ cháy nổ ở nhiệt độ cao, pin thể rắn (Solid-State Battery) thay thế hoàn toàn chất lỏng bằng lớp gốm hoặc polymer dẫn ion rắn. Cấu trúc này cho phép sử dụng cực dương kim loại lithium nguyên chất, giúp mật độ năng lượng tăng thêm 40–60% trên cùng một khối lượng.\n\nTuy nhiên, thách thức kỹ thuật lớn nhất hiện nay là hiện tượng hình thành tinh thể nhánh (dendrite) xuyên qua lớp điện phân rắn khi sạc nhanh ở dòng điện cao, có thể gây đoản mạch nội bộ. Các phòng thí nghiệm đang áp dụng lớp phủ giao diện nano để ổn định bề mặt tiếp xúc giữa điện cực và chất điện phân.',
    prompt: 'Kéo thả hoặc nhấn chọn các thẻ từ khóa vào đúng chỗ trống trong tóm tắt sau:',
    segments: [
      'Pin thể rắn thay thế chất điện phân lỏng bằng vật liệu ',
      ' giúp tăng ',
      ' thêm 40–60%, nhưng vẫn cần khắc phục hiện tượng ',
      ' khi sạc nhanh.',
    ],
    wordBank: ['dẫn ion rắn', 'mật độ năng lượng', 'tinh thể nhánh (dendrite)', 'điện phân lỏng'],
    correct: ['dẫn ion rắn', 'mật độ năng lượng', 'tinh thể nhánh (dendrite)'],
    explanation: 'Đoạn 1 nêu vật liệu dẫn ion rắn giúp tăng mật độ năng lượng; đoạn 2 chỉ rõ thách thức là tinh thể nhánh (dendrite).',
    coreLogic: 'Dùng bút tô 3 màu định vị từ khóa đối lập ("Khác với...", "Tuy nhiên...") để khóa nhanh luận điểm và ngoại lệ.',
    trapWarning: 'Tránh thả nhầm phương án nhiễu "điện phân lỏng" (là đặc điểm của pin Li-ion cũ, không phải pin thể rắn).',
    linkedLessonId: 'ngu-van-hsa-01',
    linkedLabId: 'reading-split-studio',
    linkedLabPreset: 'perovskite',
  },
  'q-multi': {
    id: 'q-multi',
    type: 'multi_choice',
    subject: 'hoa_hoc',
    label: 'Nhiều lựa chọn (multi_choice)',
    prompt: 'Pin điện hóa chuẩn $\\text{Zn} - \\text{Cu}$ hoạt động dựa trên cặp $\\text{Zn}^{2+}/\\text{Zn}$ ($E^\\circ = -0{,}76\\text{ V}$) và $\\text{Cu}^{2+}/\\text{Cu}$ ($E^\\circ = +0{,}34\\text{ V}$). Chọn **tất cả** các phát biểu đúng:',
    options: [
      'Thanh $\\text{Zn}$ đóng vai trò là Anode (cực âm), xảy ra quá trình oxi hóa.',
      'Sức điện động chuẩn của pin bằng $0{,}42\\text{ V}$.',
      'Electron di chuyển từ thanh $\\text{Zn}$ sang thanh $\\text{Cu}$ qua dây dẫn ngoài.',
      'Sức điện động chuẩn của pin bằng $1{,}10\\text{ V}$.',
    ],
    correct: [0, 2, 3],
    explanation: '$E^\\circ_{\\text{pin}} = 0{,}34 - (-0{,}76) = 1{,}10\\text{ V}$. Anode là $\\text{Zn}$ (nhường $e^-$), electron đi từ $\\text{Zn} \\to \\text{Cu}$.',
    coreLogic: 'Luôn nhớ quy tắc "Anode âm – oxi hóa (E° nhỏ hơn)" và E°_pin = E°_cathode − E°_anode.',
    trapWarning: 'Bẫy trừ dấu: cộng nhầm 0.34 + (−0.76) = −0.42 rồi lấy trị tuyệt đối thành 0.42 V thay vì 0.34 − (−0.76) = 1.10 V.',
    linkedLessonId: 'hoa-hoc-12-pin-dien-galvani',
    linkedLabId: 'chem-electrochem',
    linkedLabPreset: 'galvani-zncu',
  },
  'q-tf': {
    id: 'q-tf',
    type: 'true_false_matrix',
    subject: 'vat_li',
    label: 'Đúng / Sai 4 ý GDPT 2018 (true_false_matrix)',
    prompt: 'Một vật dao động điều hòa với phương trình $x = 5\\cos(2\\pi t)\\text{ (cm)}$. Xét tính Đúng/Sai của các nhận định sau:',
    statements: [
      { id: 'a', text: 'Chu kì dao động của vật là $T = 1\\text{ s}$.', correct: true },
      { id: 'b', text: 'Tốc độ cực đại của vật bằng $10\\pi\\text{ cm/s}$.', correct: true },
      { id: 'c', text: 'Tại thời điểm $t = 0$, vật đang ở vị trí cân bằng.', correct: false },
      { id: 'd', text: 'Gia tốc cực đại của vật có độ lớn $20\\pi^2\\text{ cm/s}^2$.', correct: true },
    ],
    explanation: 'Tại $t = 0$, $x = 5\\cos(0) = +5\\text{ cm}$ (biên dương, không phải VTCB). $T = 2\\pi/2\\pi = 1\\text{ s}$; $v_{\\max} = 10\\pi\\text{ cm/s}$; $a_{\\max} = (2\\pi)^2 \\cdot 5 = 20\\pi^2\\text{ cm/s}^2$.',
    coreLogic: 'Đọc trực tiếp A = 5 cm, ω = 2π rad/s, φ = 0 rad → x(0) = +A (biên dương), v_max = ωA, a_max = ω²A.',
    trapWarning: 'Thang điểm lũy tiến GDPT 2018: chỉ cần sai 1 ý (nhầm cos 0 = 0) sẽ bị tụt từ 1.00đ xuống ngay 0.50đ!',
    linkedLessonId: 'vat-li-11-dao-dong-dieu-hoa',
    linkedLabId: 'physics-oscillation-wave',
    linkedLabPreset: 'shm-phasor',
  },
  ...TSA_MATH_QUESTIONS,
  ...TSA_SCIENCE_QUESTIONS,
  ...READING_COMPREHENSION_QUESTIONS,
  ...HSA_VIETNAMESE_QUESTIONS,
  ...HSA_FULL_QUESTIONS,
  ...TSA_FULL_QUESTIONS,
  ...M3_ARENA_QUESTIONS,
});
