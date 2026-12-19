export const SUBJECTS = [
  {
    id: 'toan',
    name: 'Toán học',
    shortName: 'Toán',
    scope: 'BOTH',
    badge: 'Lõi chung',
    description: 'Tư duy định lượng HSA (50 câu) & Tư duy Toán học TSA (40 câu).',
    accent: 'blue',
    accentHex: '#2563EB',
    iconName: 'Sigma',
  },
  {
    id: 'vat_li',
    name: 'Vật lí',
    shortName: 'Vật lí',
    scope: 'BOTH',
    badge: 'HSA Q01/Q02/Q03/Q08 • TSA',
    description: 'Cơ, Điện, Nhiệt, Hạt nhân & Đọc đồ thị thực nghiệm.',
    accent: 'sky',
    accentHex: '#0284C7',
    iconName: 'Atom',
  },
  {
    id: 'hoa_hoc',
    name: 'Hóa học',
    shortName: 'Hóa học',
    scope: 'BOTH',
    badge: 'HSA Q01/Q02/Q03 • TSA',
    description: 'Pin điện, cân bằng, hữu cơ & Phổ IR / quy trình thực nghiệm.',
    accent: 'teal',
    accentHex: '#0D9488',
    iconName: 'FlaskConical',
  },
  {
    id: 'ngu_van',
    name: 'Văn & Đọc hiểu',
    shortName: 'Đọc hiểu',
    scope: 'BOTH',
    badge: 'HSA Văn • TSA Đọc',
    description: 'Định tính 50 câu HSA & Đọc hiểu khoa học 20 câu TSA.',
    accent: 'amber',
    accentHex: '#B45309',
    iconName: 'BookOpenText',
  },
  {
    id: 'lich_su',
    name: 'Lịch sử',
    shortName: 'Lịch sử',
    scope: 'HSA_ONLY',
    badge: 'Chỉ HSA Q02/Q08',
    description: 'Mảng KHXH trong tổ hợp Q02/Q08 HSA: Tiến trình 1919–nay & ASEAN.',
    accent: 'rose',
    accentHex: '#9F1239',
    iconName: 'Landmark',
  },
  {
    id: 'dia_li',
    name: 'Địa lí',
    shortName: 'Địa lí',
    scope: 'HSA_ONLY',
    examScope: 'HSA_ONLY',
    badge: 'Chỉ HSA Q03/Q08',
    description: 'Địa lí đại cương 10, Thế giới 11 & Địa lí Việt Nam 12 (cập nhật 34 tỉnh/TP).',
    accent: 'teal',
    accentHex: '#0F766E',
    iconName: 'Globe2',
  },
  {
    id: 'khtn_tsa',
    name: 'Khoa học Thực nghiệm',
    shortName: 'KHTN TSA',
    scope: 'TSA_ONLY',
    badge: 'Chỉ TSA',
    description: 'Đọc bảng số liệu, thiết kế thí nghiệm & giải quyết vấn đề TSA.',
    accent: 'indigo',
    accentHex: '#4F46E5',
    iconName: 'Microscope',
  },
];

export const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
export const SUBJECT_ACCENT_HEX = Object.fromEntries(SUBJECTS.map((s) => [s.id, s.accentHex]));

export const GRADE_LEVELS = [
  { id: '10', label: 'Lớp 10' },
  { id: '11', label: 'Lớp 11' },
  { id: '12', label: 'Lớp 12' },
];

export const STUDY_FLOW_MODES = [
  { id: 'BOTH', label: 'Học 1 được 2', shortLabel: 'Học 1 được 2', color: 'violet' },
  { id: 'HSA_ONLY', label: 'Chỉ HSA', shortLabel: 'Chỉ HSA', color: 'cyan' },
  { id: 'TSA_ONLY', label: 'Chỉ TSA', shortLabel: 'Chỉ TSA', color: 'coral' },
];

export const HSA_TARGETS = [
  {
    min: 125,
    max: 150,
    tier: 'Top 0.5% — Đỉnh cao',
    color: 'text-cyan-700 dark:text-cyan-300',
    programs: [
      'ĐH Ngoại thương (FTU) — Kinh tế đối ngoại / Logistics (dư điểm chuẩn)',
      'ĐH Kinh tế Quốc dân (NEU) — Khoa học Dữ liệu / Kiểm toán chất lượng cao',
      'ĐH Công nghệ (UET-VNU) — Khoa học Máy tính / Trí tuệ Nhân tạo',
    ],
  },
  {
    min: 111,
    max: 124,
    tier: 'Top 2% — Cạnh tranh cao',
    color: 'text-sky-700 dark:text-sky-300',
    programs: [
      'NEU — Marketing, Kinh tế Quốc tế, Kiểm toán',
      'FTU — Quản trị Kinh doanh, Tài chính Quốc tế',
      'ĐH Y Dược / UET-VNU — Công nghệ Thông tin, Tự động hóa',
    ],
  },
  {
    min: 100,
    max: 110,
    tier: 'Top 10% — Ngưỡng an toàn Top',
    color: 'text-violet-700 dark:text-violet-300',
    programs: [
      'Sàn xét tuyển ĐH Ngoại thương (FTU ≥ 100)',
      'Học viện Tài chính (AOF), Học viện Ngân hàng (BA) — Ngành hot',
      'ĐH Thương mại (TMU), ĐH Sư phạm Hà Nội (HNUE)',
    ],
  },
  {
    min: 85,
    max: 99,
    tier: 'Khá — Nhóm trường trọng điểm',
    color: 'text-slate-700 dark:text-slate-200',
    programs: [
      'ĐH Hà Nội (HANU), Học viện Báo chí & Tuyên truyền',
      'Các ngành Kỹ thuật / Kinh tế ĐH Công nghiệp, ĐH Giao thông Vận tải',
    ],
  },
  {
    min: 0,
    max: 84,
    tier: 'Nền tảng — Cần tăng tốc vá gốc',
    color: 'text-amber-700 dark:text-amber-300',
    programs: [
      'Tập trung vá gốc Lớp 10–11, luyện cú pháp điền số Toán & 25 câu đơn Tiếng Việt để bứt phá mốc 100+.',
    ],
  },
];

export const TSA_TARGETS = [
  {
    min: 83,
    max: 100,
    tier: 'Top 0.5% — Xuất sắc Bách Khoa',
    color: 'text-rose-700 dark:text-rose-300',
    programs: [
      'HUST — Khoa học Máy tính (IT1), Kỹ thuật Điều khiển & Tự động hóa (EE2)',
      'HUST — Khoa học Dữ liệu & Trí tuệ Nhân tạo (IT-E10)',
    ],
  },
  {
    min: 74,
    max: 82,
    tier: 'Top 2% — Nhóm ngành mũi nhọn HUST',
    color: 'text-orange-700 dark:text-orange-300',
    programs: [
      'HUST — ICT (Công nghệ Thông tin Việt–Nhật / Global ICT)',
      'HUST — Kỹ thuật Máy tính (IT2), An toàn Không gian số',
      'HUST — Kỹ thuật Cơ điện tử, Điện tử Viễn thông',
    ],
  },
  {
    min: 62,
    max: 73,
    tier: 'Top 10% — Khối Kỹ thuật & Kinh tế Bách Khoa',
    color: 'text-amber-700 dark:text-amber-300',
    programs: [
      'HUST — Kỹ thuật Cơ khí, Kỹ thuật Hóa học, Quản trị Kinh doanh / Phân tích Kinh doanh',
      'ĐH Xây dựng Hà Nội (HUCE), ĐH Giao thông Vận tải (UTC), PTIT',
    ],
  },
  {
    min: 0,
    max: 61,
    tier: 'Nền tảng — Rèn Tư duy Toán & Đọc Thực nghiệm',
    color: 'text-slate-700 dark:text-slate-200',
    programs: [
      'Ưu tiên luyện kỹ năng đọc đồ thị, bảng số liệu Thực nghiệm và làm chắc 30 câu đầu Tư duy Toán học.',
    ],
  },
];

export const DEFAULT_ROADMAP_STAGES = [
  {
    id: 'stage-1',
    phase: 'Giai đoạn 1 • Lớp 11 (Học kỳ 1–2)',
    title: 'Vá gốc 10–11 & Làm quen định dạng',
    accent: 'violet',
    tasks: [
      { id: 's1-1', text: 'Rà soát kiến thức lõi Toán 10–11 (Hàm số, Lượng giác, Xác suất, Hình không gian)', done: false },
      { id: 's1-2', text: 'Nắm chắc bản chất Dao động, Sóng, Điện trường (Vật lí 11) & Cân bằng hóa học', done: false },
      { id: 's1-3', text: 'Thành thạo quy tắc điền số HSA & kỹ năng đọc lướt Skimming 90 giây', done: false },
    ],
  },
  {
    id: 'stage-2',
    phase: 'Giai đoạn 2 • Hè Lớp 11 → 12',
    title: 'Học trước Lớp 12 (Tăng tốc sớm)',
    accent: 'cyan',
    tasks: [
      { id: 's2-1', text: 'Hoàn thành chương trình Toán 12 cốt lõi (Khảo sát hàm số, Tích phân, Oxyz)', done: false },
      { id: 's2-2', text: 'Học trước Vật lí 12 (Vật lí nhiệt, Khí lí tưởng, Từ trường, Hạt nhân) & Hóa 12 (Pin điện, Ester, Polymer)', done: false },
      { id: 's2-3', text: 'Tổng hợp trục thời gian Lịch sử Việt Nam 1919–nay (phục vụ HSA Q02)', done: false },
    ],
  },
  {
    id: 'stage-3',
    phase: 'Giai đoạn 3 • Học kỳ 1 Lớp 12',
    title: 'Chuyên đề Tích hợp HSA × TSA',
    accent: 'coral',
    tasks: [
      { id: 's3-1', text: 'Luyện chuyên sâu câu hỏi Đúng/Sai nhiều ý, Kéo thả từ khóa & Bảng số liệu Thực nghiệm TSA', done: false },
      { id: 's3-2', text: 'Xây dựng Sổ tay lỗi sai & ôn lặp lại ngắt quãng chu kỳ 7 ngày', done: false },
    ],
  },
  {
    id: 'stage-4',
    phase: 'Giai đoạn 4 • Nước rút (Trước thi 2–3 tháng)',
    title: 'Thực chiến Phòng Thi Thử & Tối ưu chiến thuật',
    accent: 'pink',
    tasks: [
      { id: 's4-1', text: 'Làm ít nhất 6 đề Full-time phòng máy (HSA 195p Q02 & TSA 150p) với khóa chuyển phần 1 chiều', done: false },
      { id: 's4-2', text: 'Chốt chiến thuật phân bổ thời gian & đạt ổn định điểm mục tiêu Đại học', done: false },
    ],
  },
];
