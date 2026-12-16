import { lazy } from 'react';

/**
 * Kiến trúc 19 Siêu Lab Lazy-Load (Code-split độc lập):
 * category: 'lab' (Mô phỏng 2D/3D trực quan) | 'tool' (Phản xạ & Casio)
 */
export const WORKSHOP_PLUGINS = [
  // === TOÁN HỌC (5) ===
  {
    id: 'math-graph-explorer',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: '2D Pro • 5 Chế độ',
    title: 'Siêu Lab Đồ Thị 2D & Tối Ưu Thực Tế (Hàm số, QHTT, Conic, Lượng giác)',
    description:
      'Khảo sát hàm bậc 3 & phân thức 1/1–2/1, Quy hoạch tuyến tính, Ba đường Conic, Đường tròn lượng giác & Mô phỏng cắt bìa/rào vườn tối ưu V max / S max.',
    component: lazy(() => import('./MathGraphExplorerSuper')),
  },
  {
    id: 'math-3d-geometry',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: '3D Touch • Oxyz',
    title: 'Phòng Lab Không Gian 3D (8 Khối Kinh Điển & Hệ Trục Oxyz)',
    description:
      'Xoay 360° mượt trên cả chuột & cảm ứng (Pointer Events), dựng hình 3 bước, chiếu phẳng đáy 2D và máy vẽ tọa độ Oxyz tự do.',
    component: lazy(() => import('./Math3dGeometry')),
  },
  {
    id: 'math-stats-bayes',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: 'Histogram • Bayes • Monte Carlo',
    title: 'Siêu Lab Thống Kê Ghép Nhóm, Sơ Đồ Bayes & Monte Carlo',
    description:
      'Vẽ Histogram kèm Q₁, Q₂, Q₃, tương tác sơ đồ cây Bayes và tung đồng xu/xúc xắc 1.000 lần kiểm chứng luật số lớn.',
    component: lazy(() => import('./MathStatsBayesSuper')),
  },
  {
    id: 'casio-master-academy',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'tool',
    badge: 'Casio 580 vs 880 • Search',
    title: 'Học Viện Bấm Máy Casio fx-580VN X & fx-880BTG',
    description:
      'Tìm kiếm thao tác nhanh (Verify ON, PreAns, Spreadsheet, Prime Factor, σx vs sx, Cross Product) kèm bài tập thực hành song song.',
    component: lazy(() => import('./CasioMasterAcademy')),
  },
  {
    id: 'math-hsa-syntax',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'tool',
    badge: 'HSA 90s • Quét bẫy 25s',
    title: 'Trạm Cú Pháp Điền Số HSA & Quét Bẫy ĐKXĐ / Tham Số m',
    description:
      'Rèn cú pháp điền số chuẩn HSA (90s/câu) và luyện phản xạ 25s phát hiện bẫy logarit, mẫu số, biên căn thức.',
    component: lazy(() => import('./MathHsaSyntaxSuper')),
  },
  {
    id: 'math-composite-axis-lab',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: 'M3 • Hàm hợp & Ghép trục',
    title: 'Phòng Lab Ghép Trục Hàm Hợp f(u(x)) & Tương Giao y = m',
    description:
      'Bảng ghép trục 3 hàng tự động chèn điểm cực trị, đồ thị SVG và thanh trượt y = m đếm tức thì số nghiệm thực & số cực trị.',
    component: lazy(() => import('./MathCompositeAxisLab')),
  },
  {
    id: 'math-markov-state-lab',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: 'M3 • Xác suất Trạng thái',
    title: 'Phòng Lab Xác Suất Trạng Thái & Chuỗi Markov',
    description:
      'Mô phỏng 3 bài toán M3 kinh điển (Truyền bóng A–B–C, Hình vuông ABCD, Hệ 2 trạng thái p, q) kèm biểu đồ hội tụ và công thức truy hồi.',
    component: lazy(() => import('./MathMarkovStateLab')),
  },

  // === VẬT LÍ (4) ===
  {
    id: 'phys12-modern-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab Pro • 4 Tab Lí 12',
    title: 'Siêu Lab Vật Lí 12 (Nhiệt, Piston p–V, Từ Trường & Phóng Xạ)',
    description:
      'Đồ thị chuyển thể T(Q), Xi-lanh Piston khí lí tưởng, chu trình p–V, cảm ứng điện từ 3D Φ–e và phân rã phóng xạ N(t).',
    component: lazy(() => import('./Phys12ModernSuper')),
  },
  {
    id: 'phys-wave-optics-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 2D • 3 Tab Sóng & Quang',
    title: 'Siêu Lab Dao Động, Sóng Cơ & Giao Thoa Khe Young',
    description:
      'Con lắc đồng bộ vòng tròn pha, giao thoa sóng 2 nguồn – sóng dừng và kéo bước sóng λ (380–760 nm) đo khoảng vân Khe Young.',
    component: lazy(() => import('./PhysicsWaveOpticsLab')),
  },
  {
    id: 'phys-circuit-lever-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Thực nghiệm • Mạch & Đòn bẩy',
    title: 'Phòng Lab Mạch Điện Thực Hành & Thí Nghiệm Đòn Bẩy',
    description:
      'Kéo biến trở R xem Ampe kế, Vôn kế, công suất cực đại và thí nghiệm đòn bẩy thước chia 0.1–0.9 m chuẩn TSA.',
    component: lazy(() => import('./PhysicsCircuitLeverLab')),
  },
  {
    id: 'phys-instrument-si-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'tool',
    badge: 'TSA • 3 Tab Dụng cụ & SI',
    title: 'Trạm Đọc Thước Kẹp Vernier, Thứ Nguyên SI & Dải Sóng Điện Từ',
    description:
      'Thực hành đọc thước kẹp 0.02/0.05 mm, đồng hồ kim, quy đổi SI, đọc độ dốc đồ thị TSA và tra cứu dải sóng điện từ.',
    component: lazy(() => import('./PhysicsInstrumentSiLab')),
  },

  // === HÓA HỌC (3) ===
  {
    id: 'chem-lab-simulator',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab Pro • 5 Tab Hóa 12',
    title: 'Siêu Lab Hóa Học (Chuẩn Độ pH, Pin Điện, Điện Di & Phổ IR/MS)',
    description:
      'Chuẩn độ Acid–Base, cân bằng Le Chatelier, Pin Galvani & điện phân Faraday, điện di Amino Acid và giải mã phổ IR/MS.',
    component: lazy(() => import('./ChemLabSuper')),
  },
  {
    id: 'chem-organic-3d-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: '3D Touch • IUPAC & Chuỗi',
    title: 'Siêu Lab Hóa Hữu Cơ 3D, Danh Pháp IUPAC & Chuỗi Chuyển Hóa',
    description:
      'Xoay 360° phân tử 3D (Pointer Events), gọi tên IUPAC & kiểm tra đồng phân cis–trans, điền chuỗi chuyển hóa Ester–Alcohol–Acid.',
    component: lazy(() => import('./ChemOrganic3dLab')),
  },
  {
    id: 'chem-tools-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'tool',
    badge: '2 Tab • Dụng cụ & Tuần hoàn',
    title: 'Bộ Dụng Cụ Tinh Chế & Bảng Tuần Hoàn Thông Minh',
    description:
      'Tương tác bộ chưng cất ống sinh hàn, phễu chiết, sắc kí cột và so sánh trực quan bán kính nguyên tử, độ âm điện Pauling.',
    component: lazy(() => import('./ChemToolsLab')),
  },
  {
    id: 'chem-electrolysis-graph-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'M3 • Đồ thị Điện phân',
    title: 'Phòng Lab Đồ Thị Điện Phân CuSO₄ + NaCl (3 Giai Đoạn)',
    description:
      'Mô phỏng đồ thị tổng số mol khí (Cl₂, O₂, H₂) và khối lượng Cu theo thời gian t kèm điểm gãy chuyển giai đoạn & bảo toàn e.',
    component: lazy(() => import('./ChemElectrolysisGraphLab')),
  },

  // === NGỮ VĂN & ĐỌC HIỂU (2) ===
  {
    id: 'literature-outline-lab',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'lab',
    badge: '3 Tab • Dàn ý & Đọc hiểu',
    title: 'Xưởng Dàn Ý, Bóc Tách Đa Sắc & Skimming 90s',
    description:
      'Khung dàn ý THPT ngoài SGK, tô màu bóc tách luận điểm/bẫy văn bản và rèn Phễu 3 tầng + Skimming 90s.',
    component: lazy(() => import('./LiteratureOutlineSuper')),
  },
  {
    id: 'lit-vietnamese-arena',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: '4 Tab • 100 Hán Việt & HSA',
    title: 'Đấu Trường Tiếng Việt Học Thuật (X-Quang 3s & 100 Hán Việt)',
    description:
      'Máy X-Quang che trạng ngữ bắt lỗi câu 3s, từ điển 100 cặp Hán Việt + 30 câu HSA, giải mã tu từ và đoán nghĩa ngữ cảnh.',
    component: lazy(() => import('./LitVietnameseArena')),
  },
  {
    id: 'tsa-reading-split-lab',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'lab',
    badge: 'TSA/HSA • Split-Screen 1.000 từ',
    title: 'Phòng Đọc Hiểu Split-Screen 1.000 Từ & Soi Dẫn Chứng CBT',
    description:
      'Giao diện chia đôi 55%/45%, Highlight 2 màu, đồng hồ 15 phút, đủ 5 định dạng câu hỏi TSA và nút Soi dẫn chứng phát sáng đoạn gốc.',
    component: lazy(() => import('./TsaReadingSplitLab')),
  },

  // === LỊCH SỬ (1) ===
  {
    id: 'history-master-lab',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'lab',
    badge: '5 Tab • HSA Q02',
    title: 'Siêu Lab Lịch Sử (Bản Đồ Chiến Dịch, Timeline & Tư Liệu Gốc)',
    description:
      'Thẻ nhớ 4 dòng, bản đồ SVG chiến dịch 1947–1975 & Biển Đông, xếp chuỗi thời gian, bảng đối chiếu chống bẫy & soi tư liệu gốc.',
    component: lazy(() => import('./HistoryMasterLab')),
  },

  // === ĐỊA LÍ (1) ===
  {
    id: 'geography-atlas-lab',
    subjectId: 'dia_li',
    subjectLabel: 'Địa lí',
    category: 'lab',
    badge: '3 Tab • Atlas 34 Tỉnh & Gió mùa',
    title: 'Siêu Lab Địa Lí (Atlas 34 Tỉnh/TP, Gió Mùa 2D & 10 Công Thức)',
    description:
      'Tra cứu 34 tỉnh/TP + 13 đặc khu, mô phỏng 2D gió mùa – Phơn – 3 đai cao, máy chọn biểu đồ 5s và máy tính 10 công thức Địa lí.',
    component: lazy(() => import('./GeographyAtlasSuper')),
  },

  // === KHOA HỌC THỰC NGHIỆM TSA (3) ===
  {
    id: 'tsa-bio-experiment-lab',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'lab',
    badge: 'Lab Pro • Sinh TSA',
    title: 'Phòng Lab Thí Nghiệm Sinh Học Đa Biến TSA',
    description:
      'Động học Enzyme Catalase đa biến, Thẩm thấu màng sinh chất, Cân bằng Hardy–Weinberg & 3 bước đọc Phả hệ.',
    component: lazy(() => import('../../components/visuals/TsaBioExperimentLab')),
  },
  {
    id: 'tsa-hypothesis-conflict-lab',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'lab',
    badge: 'TSA Phần 3 • Giả thuyết & Đối chứng',
    title: 'Đấu Trường Giả Thuyết Xung Đột & Thiết Kế Đối Chứng',
    description:
      'Phân loại dữ kiện thực nghiệm cho 2 giả thuyết đối lập (K–Pg, Kháng kháng sinh, H₂O₂) và xưởng ghép Biến độc lập – Đối chứng âm.',
    component: lazy(() => import('./TsaHypothesisConflictLab')),
  },
  {
    id: 'science-chart-blitz',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'tool',
    badge: 'TSA Phần 3 • 45s Blitz',
    title: 'Trạm Đọc Nhanh Bảng Số Liệu Đa Biến & Thang Log₁₀ (45s)',
    description:
      'Luyện tốc độ xác định biến độc lập, biến kiểm soát và bẫy thang logarit chuyên trị Phần 3 Tư duy Khoa học TSA.',
    component: lazy(() => import('./ScienceChartBlitz')),
  },
  {
    id: 'exam-blitz-60s-lab',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'tool',
    badge: 'Arena • 60s Né bẫy',
    title: 'Đấu Trường Phản Xạ Bẫy 60s (HSA + TSA)',
    description:
      'Bấm giờ 60 giây luyện phản xạ nhận diện các bẫy kinh điển ở Toán, Lý, Hóa, Văn, Địa.',
    component: lazy(() => import('../../components/visuals/ExamBlitz60sLab')),
  },
];

export const WORKSHOP_PLUGIN_MAP = Object.fromEntries(
  WORKSHOP_PLUGINS.map((plugin) => [plugin.id, plugin])
);
