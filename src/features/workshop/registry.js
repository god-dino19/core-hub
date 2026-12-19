import { lazy } from 'react';

/**
 * CoreHub v2 — 16 Upgraded & Smart Interactive Labs (Lazy-Loaded)
 * Every lab uses unified LabShell + pure computation engines in src/utils/labEngines/*.ts
 */
export const WORKSHOP_PLUGINS = [
  // === TOÁN HỌC (4) ===
  {
    id: 'geometry-3d',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'lab',
    badge: 'M3 Flagship • 3D Oxyz & Khoảng cách',
    title: 'Phòng Lab Hình học Không gian 3D & Hệ trục Oxyz',
    description:
      'Xoay 360° cảm ứng (Pointer Events), chọn mặt phẳng phụ/đường cao/đoạn vuông góc chung, tính thể tích V, d(A,(P)), góc giữa đường–mặt và xuất lệnh GeoGebra.',
    defaultPreset: 'pyramid-sa',
    presets: [
      { id: 'pyramid-sa', label: 'Chóp S.ABCD (SA ⊥ đáy)' },
      { id: 'regular-pyramid', label: 'Chóp tứ giác đều' },
      { id: 'prism-standing', label: "Lăng trụ đứng ABC.A'B'C'" },
      { id: 'cube-oxyz', label: 'Lập phương Oxyz' },
      { id: 'tetrahedron-ortho', label: 'Tứ diện vuông O.ABC' },
    ],
    component: lazy(() => import('../../components/labs/Geometry3DStudioLab')),
  },
  {
    id: 'calculus-ghep-truc',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'lab',
    badge: 'M3 Smart • Hàm hợp & Tương giao',
    title: 'Khảo sát Hàm số, Tương giao y = m & Ghép trục Hàm hợp f(u(x))',
    description:
      'Vẽ đồ thị hàm bậc 3, trùng phương, phân thức tiệm cận xiên, thanh trượt y = m đếm nghiệm realtime và tự động dựng Bảng biến thiên Ghép trục 3 tầng x → u(x) → f(u).',
    defaultPreset: 'ghep-truc-quad',
    presets: [
      { id: 'cubic-m', label: 'Bậc 3 & y = m' },
      { id: 'quartic-w', label: 'Trùng phương W' },
      { id: 'rational-oblique', label: 'Phân thức + Tiệm cận' },
      { id: 'ghep-truc-quad', label: 'Ghép trục f(x² − 2x)' },
      { id: 'ghep-truc-sin', label: 'Ghép trục f(2sin x)' },
    ],
    component: lazy(() => import('../../components/labs/CalculusGhepTrucLab')),
  },
  {
    id: 'prob-stats-bayes',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    difficulty: 'M2',
    examFocus: 'BOTH',
    flagship: false,
    category: 'lab',
    badge: 'M2/M3 • Bayes & Thống kê GDPT 2018',
    title: 'Xác suất Điều kiện, Sơ đồ Cây Bayes & Thống kê Ghép nhóm',
    description:
      'Tương tác thanh trượt P(A), P(B|A), P(B|¬A) cập nhật tức thì sơ đồ cây Bayes & P(A|B); vẽ Histogram + Boxplot tính Q₁, Q₂, Q₃, IQR và độ lệch chuẩn mẫu ghép nhóm.',
    defaultPreset: 'bayes-medical',
    presets: [
      { id: 'bayes-medical', label: 'Bayes Xét nghiệm Y khoa' },
      { id: 'bayes-factory', label: 'Bayes 2 Nhà máy Phế phẩm' },
      { id: 'stats-scores', label: 'Thống kê Điểm thi HSA' },
      { id: 'stats-skewed', label: 'Mẫu lệch phải & Outlier' },
    ],
    component: lazy(() => import('../../components/labs/ProbStatsBayesLab')),
  },
  {
    id: 'casio-master',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    difficulty: 'M1',
    examFocus: 'BOTH',
    flagship: false,
    category: 'tool',
    badge: 'M1/M2 Smart • fx-880BTG vs fx-580VN X',
    title: 'Phòng tập Casio Master: Chuỗi phím & Quy trình 60s',
    description:
      'Mô phỏng chuỗi phím song song fx-880BTG và fx-580VN X cho 6 kỹ thuật ăn điểm: TABLE 45 dòng, SOLVE giới hạn, tích phân ẩn a–b, vectơ Oxyz và thống kê Freq: ON.',
    defaultPreset: 'casio-02',
    presets: [
      { id: 'casio-02', label: 'TABLE Quét 45 dòng' },
      { id: 'casio-03', label: 'SOLVE & Giới hạn' },
      { id: 'casio-04', label: 'Tích phân & Ẩn a, b' },
      { id: 'casio-05', label: 'Vectơ Oxyz 3D' },
      { id: 'casio-06', label: 'Thống kê Freq: ON' },
    ],
    component: lazy(() => import('../../components/labs/CasioMasterLab')),
  },

  // === VẬT LÍ (3) ===
  {
    id: 'physics-oscillation-wave',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'lab',
    badge: 'M3 Flagship • Pha & Giao thoa',
    title: 'Dao động Điều hòa, Vòng tròn Pha & Giao thoa Sóng 2D',
    description:
      'Đồng bộ vòng tròn lượng giác Fresnel với đồ thị x(t)–v(t)–a(t), quét cung thời gian Δt và mô phỏng bản đồ cực đại/cực tiểu giao thoa 2 nguồn cùng pha – ngược pha.',
    defaultPreset: 'shm-phasor',
    presets: [
      { id: 'shm-phasor', label: 'Vòng tròn Pha & x(t)' },
      { id: 'shm-transition', label: 'Quét góc Δφ (A/2 → −A/2)' },
      { id: 'wave-inphase', label: 'Giao thoa 2 nguồn cùng pha' },
      { id: 'wave-antiphase', label: 'Giao thoa 2 nguồn ngược pha' },
    ],
    component: lazy(() => import('../../components/labs/PhysicsOscillationWaveLab')),
  },
  {
    id: 'physics-thermal-gas',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    difficulty: 'M3',
    examFocus: 'HSA',
    flagship: true,
    category: 'lab',
    badge: 'M3 Smart • Lí 12 GDPT 2018',
    title: 'Vật lí Nhiệt, Piston Khí lí tưởng p–V & Đồ thị Chuyển thể T(Q)',
    description:
      'Kéo piston mô phỏng 4 đẳng quá trình (Boyle, Charles, Gay-Lussac, Đoạn nhiệt) tính công A, nội năng ΔU, nhiệt lượng Q và vẽ đường chuyển thể 5 giai đoạn nước đá → hơi.',
    defaultPreset: 'isothermal',
    presets: [
      { id: 'isothermal', label: 'Đẳng nhiệt (Boyle)' },
      { id: 'isobaric', label: 'Đẳng áp (Charles)' },
      { id: 'isochoric', label: 'Đẳng tích (Gay-Lussac)' },
      { id: 'adiabatic', label: 'Đoạn nhiệt (Q = 0)' },
      { id: 'heating-curve', label: 'Chuyển thể T(Q) Nước đá → Hơi' },
    ],
    component: lazy(() => import('../../components/labs/PhysicsThermalGasLab')),
  },
  {
    id: 'physics-em-nuclear',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    difficulty: 'M2',
    examFocus: 'BOTH',
    flagship: false,
    category: 'lab',
    badge: 'M2/M3 • RLC & Phóng xạ',
    title: 'Mạch Điện xoay chiều RLC (Cộng hưởng) & Phân rã Hạt nhân',
    description:
      'Giản đồ vectơ Fresnel U_R–U_L–U_C cùng đường cong cộng hưởng I(f) theo tần số f; chuyển nhanh sang đường cong phân rã phóng xạ N(t), độ phóng xạ H(t) và năng lượng liên kết riêng.',
    defaultPreset: 'rlc-resonance',
    presets: [
      { id: 'rlc-resonance', label: 'Mạch RLC Cộng hưởng (50 Hz)' },
      { id: 'rlc-inductive', label: 'Mạch RLC Cảm kháng (ZL > ZC)' },
      { id: 'nuclear-po210', label: 'Phóng xạ Po-210 (T = 138 ngày)' },
      { id: 'nuclear-u235', label: 'Hạt nhân U-235 (E_lk/A)' },
    ],
    component: lazy(() => import('../../components/labs/PhysicsEmNuclearLab')),
  },

  // === HÓA HỌC (3) ===
  {
    id: 'chem-ph-equilibrium',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'lab',
    badge: 'M3 Flagship • Chuẩn độ & Le Chatelier',
    title: 'Đường cong Chuẩn độ pH & Chuyển dịch Cân bằng Le Chatelier',
    description:
      'Vẽ đường cong pH theo V_titrant cho acid mạnh/yếu, mô phỏng màu chỉ thị Phenolphthalein/Methyl đỏ tại từng giọt và dự báo chuyển dịch cân bằng khi đổi T, P, nồng độ.',
    defaultPreset: 'weak-acid-strong-base',
    presets: [
      { id: 'strong-acid-strong-base', label: 'Chuẩn độ HCl + NaOH' },
      { id: 'weak-acid-strong-base', label: 'Chuẩn độ CH₃COOH + NaOH' },
      { id: 'strong-base-strong-acid', label: 'Chuẩn độ NaOH + HCl' },
      { id: 'le-chatelier-haber', label: 'Cân bằng Haber N₂ + 3H₂ ⇌ 2NH₃' },
      { id: 'le-chatelier-caco3', label: 'Nhiệt phân CaCO₃ ⇌ CaO + CO₂' },
    ],
    component: lazy(() => import('../../components/labs/ChemPhEquilibriumLab')),
  },
  {
    id: 'chem-electrochem',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    difficulty: 'M2',
    examFocus: 'BOTH',
    flagship: false,
    category: 'lab',
    badge: 'M2/M3 • Pin Galvani & Điện phân',
    title: 'Pin Galvani (Suất điện động E°_pin) & Đồ thị Điện phân 3 Giai đoạn',
    description:
      'Chọn cặp điện cực tính tự động E°_pin, xác định Anode/Cathode, chiều electron và vẽ đồ thị tổng số mol khí điện phân CuSO₄ + NaCl theo cường độ dòng I và thời gian t.',
    defaultPreset: 'galvani-zncu',
    presets: [
      { id: 'galvani-zncu', label: 'Pin Galvani Zn − Cu' },
      { id: 'galvani-feag', label: 'Pin Galvani Fe − Ag' },
      { id: 'elec-cuso4', label: 'Điện phân CuSO₄' },
      { id: 'elec-mix', label: 'Điện phân CuSO₄ + NaCl (3 GĐ)' },
      { id: 'elec-nacl', label: 'Điện phân NaCl (màng ngăn)' },
    ],
    component: lazy(() => import('../../components/labs/ChemElectrochemLab')),
  },
  {
    id: 'chem-organic-spectra',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    difficulty: 'M3',
    examFocus: 'HSA',
    flagship: true,
    category: 'lab',
    badge: 'M3 Smart • Phổ IR & MS GDPT 2018',
    title: 'Giải Phổ Hồng ngoại (IR), Phổ Khối lượng (MS) & Nhận diện Nhóm chức',
    description:
      'Click trực tiếp lên từng peak phổ IR (4000 → 400 cm⁻¹) và mảnh ion MS (m/z, M⁺) để suy luận công thức cấu tạo Ethanol, Acetic acid, Ethyl acetate và Acetone.',
    defaultPreset: 'ethanol',
    presets: [
      { id: 'ethanol', label: 'Ethanol (C₂H₅OH)' },
      { id: 'acetic-acid', label: 'Acetic acid (CH₃COOH)' },
      { id: 'ethyl-acetate', label: 'Ethyl acetate (CH₃COOC₂H₅)' },
      { id: 'acetone', label: 'Acetone (CH₃COCH₃)' },
    ],
    component: lazy(() => import('../../components/labs/ChemOrganicSpectraLab')),
  },

  // === NGỮ VĂN & ĐỌC HIỂU (2) ===
  {
    id: 'reading-split-studio',
    subjectId: 'ngu_van',
    subjectLabel: 'Văn & Đọc hiểu',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'lab',
    badge: 'M3 Flagship • Split-Screen 50/50',
    title: 'Xưởng Đọc hiểu Split-Screen & Bút tô Dẫn chứng 3 Màu',
    description:
      'Không gian chia đôi 50/50 chuẩn phòng thi CBT: tô màu Luận điểm / Số liệu / Phản biện ngay trên ngữ liệu, tìm kiếm từ khóa và đối chiếu bẫy suy luận quá mức.',
    defaultPreset: 'perovskite',
    presets: [
      { id: 'perovskite', label: 'Khoa học: Pin mặt trời Perovskite' },
      { id: 'cbam', label: 'Kinh tế: Cơ chế biên giới carbon CBAM' },
      { id: 'literary-clock', label: 'Nghị luận Văn học: Thời gian & Ký ức' },
    ],
    component: lazy(() => import('../../components/labs/ReadingSplitStudioLab')),
  },
  {
    id: 'language-error-surgeon',
    subjectId: 'ngu_van',
    subjectLabel: 'Văn & Đọc hiểu',
    difficulty: 'M2',
    examFocus: 'HSA',
    flagship: false,
    category: 'tool',
    badge: 'M2 • Phẫu thuật Câu & Hán Việt',
    title: 'Phẫu thuật Lỗi Ngữ pháp Tiếng Việt & Cặp Hán Việt dễ nhầm',
    description:
      'Click đúng cụm từ lỗi trong câu để soi cấu trúc Trạng ngữ – Chủ ngữ – Vị ngữ, phân biệt Hán Việt (yếu điểm vs điểm yếu, cứu cánh vs cứu vãn) và sửa lỗi logic quy chiếu.',
    defaultPreset: 'missing-subject',
    presets: [
      { id: 'missing-subject', label: 'Bẫy thiếu Chủ ngữ sau giới từ' },
      { id: 'han-viet-trap', label: 'Bẫy nghĩa Hán Việt kinh điển' },
      { id: 'logic-mismatch', label: 'Lỗi Logic & Quy chiếu' },
    ],
    component: lazy(() => import('../../components/labs/LanguageErrorSurgeonLab')),
  },

  // === KHOA HỌC THỰC NGHIỆM & TSA (2) ===
  {
    id: 'tsa-data-chart-lab',
    subjectId: 'khtn_tsa',
    subjectLabel: 'KHTN / TSA',
    difficulty: 'M3',
    examFocus: 'TSA',
    flagship: true,
    category: 'lab',
    badge: 'M3 Smart • Biểu đồ & Bẫy Trục Tung',
    title: 'Phòng Lab Đọc Biểu đồ, Bẫy Cắt trục tung & Thang Log₁₀ (TSA)',
    description:
      'Bật/tắt chế độ cắt trục tung (truncated Y-axis) và thang tuyến tính vs Log₁₀ để phát hiện ngụy biện thị giác, tính tốc độ tăng trưởng % và kiểm chứng dữ liệu thực nghiệm.',
    defaultPreset: 'pv-efficiency',
    presets: [
      { id: 'pv-efficiency', label: 'Hiệu suất Pin Quang điện (Bẫy cắt trục)' },
      { id: 'bacteria-log', label: 'Tăng trưởng Vi khuẩn (Tuyến tính vs Log₁₀)' },
      { id: 'market-share', label: 'Thị phần Năng lượng tái tạo (%)' },
    ],
    component: lazy(() => import('../../components/labs/TsaDataChartLab')),
  },
  {
    id: 'tsa-logic-venn',
    subjectId: 'khtn_tsa',
    subjectLabel: 'KHTN / TSA',
    difficulty: 'M2',
    examFocus: 'TSA',
    flagship: false,
    category: 'lab',
    badge: 'M2/M3 • Venn 3 Tập & Mệnh đề',
    title: 'Suy luận Mệnh đề (P ⇒ Q), Bảng Chân trị & Biểu đồ Venn 3 Tập hợp',
    description:
      'Chạm trực tiếp vào 7 vùng biểu đồ Venn để tính bao hàm – loại trừ |A∪B∪C| và kiểm chứng bảng chân trị Phản đảo (P⇒Q ≡ ¬Q⇒¬P) chống ngụy biện mệnh đề đảo.',
    defaultPreset: 'venn-3set',
    presets: [
      { id: 'venn-3set', label: 'Biểu đồ Venn 3 tập hợp' },
      { id: 'logic-contrapositive', label: 'Phản đảo (P⇒Q ≡ ¬Q⇒¬P)' },
      { id: 'logic-converse-trap', label: 'Ngụy biện Đảo (Q⇒P)' },
      { id: 'logic-disjunction', label: 'Biến đổi (¬P ∨ Q)' },
    ],
    component: lazy(() => import('../../components/labs/TsaLogicVennLab')),
  },

  // === LỊCH SỬ (1) ===
  {
    id: 'history-sync-matrix',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    difficulty: 'M2',
    examFocus: 'HSA',
    flagship: false,
    category: 'lab',
    badge: 'M2 • Đồng đại Việt Nam – Thế giới',
    title: 'Ma trận Trục Thời gian Đồng đại (Việt Nam × Thế giới) & Nguyên nhân – Kết quả',
    description:
      'Đối chiếu song song sự kiện Việt Nam và bối cảnh Quốc tế theo từng giai đoạn (1945–1954, 1954–1975, Đổi mới – ASEAN), lọc nhanh để né bẫy tráo mốc thời gian HSA.',
    defaultPreset: 'khang-chien-phap',
    presets: [
      { id: 'khang-chien-phap', label: 'Kháng chiến chống Pháp (1945–1954)' },
      { id: 'khang-chien-my', label: 'Kháng chiến chống Mỹ (1954–1975)' },
      { id: 'doi-moi-asean', label: 'Đổi mới & Hội nhập ASEAN (1986–2025)' },
    ],
    component: lazy(() => import('../../components/labs/HistorySyncMatrixLab')),
  },

  // === LIÊN MÔN META-LAB (1) ===
  {
    id: 'error-autopsy-pacer',
    subjectId: 'lien_mon',
    subjectLabel: 'Liên môn',
    difficulty: 'M3',
    examFocus: 'BOTH',
    flagship: true,
    category: 'tool',
    badge: 'M3 Meta-Lab • Giải phẫu Lỗi & Nhịp 90s',
    title: 'Trạm Giải phẫu Lỗi sai (Error Autopsy) & Chiến thuật Nhịp độ Phòng thi',
    description:
      'Đọc trực tiếp Sổ tay Lỗ hổng và lịch sử thi thử của bạn để vẽ ma trận Tốc độ × Độ chính xác (4 góc phần tư), cảnh báo câu ngốn thời gian và mở thẳng Lab vá lỗi.',
    defaultPreset: 'overview',
    presets: [
      { id: 'overview', label: 'Toàn cảnh Lỗ hổng của tôi' },
      { id: 'quadrant', label: 'Ma trận Tốc độ × Chính xác' },
      { id: 'pacing-90s', label: 'Chiến thuật Nhịp 90s / câu' },
    ],
    component: lazy(() => import('../../components/labs/ErrorAutopsyPacerLab')),
  },
];

/**
 * Exhaustive alias map so all 166 untouched JSON lessons and legacy hashes
 * seamlessly resolve to the exact 16-Lab architecture with an optimal preset.
 */
export const LEGACY_LAB_ALIAS_MAP = {
  // Toán
  'math-calculus-m3': { id: 'calculus-ghep-truc', preset: 'cubic-m' },
  'math-graph-explorer': { id: 'calculus-ghep-truc', preset: 'cubic-m' },
  'math-composite-axis-lab': { id: 'calculus-ghep-truc', preset: 'ghep-truc-quad' },
  'math-3d-geometry': { id: 'geometry-3d', preset: 'pyramid-sa' },
  'math-stats-bayes': { id: 'prob-stats-bayes', preset: 'stats-scores' },
  'math-markov-state-lab': { id: 'prob-stats-bayes', preset: 'bayes-factory' },
  'math-hsa-syntax': { id: 'casio-master', preset: 'casio-03' },
  'casio-master-academy': { id: 'casio-master', preset: 'casio-02' },

  // Vật lí
  'phys-rlc-oscillation-m3': { id: 'physics-oscillation-wave', preset: 'shm-phasor' },
  'phys-wave-optics-lab': { id: 'physics-oscillation-wave', preset: 'wave-inphase' },
  'phys12-modern-lab': { id: 'physics-thermal-gas', preset: 'heating-curve' },
  'phys-circuit-lever-lab': { id: 'physics-em-nuclear', preset: 'rlc-resonance' },
  'phys-instrument-si-lab': { id: 'physics-em-nuclear', preset: 'rlc-inductive' },

  // Hóa học
  'chem-equilibrium-titration-m3': { id: 'chem-ph-equilibrium', preset: 'weak-acid-strong-base' },
  'chem-lab-simulator': { id: 'chem-ph-equilibrium', preset: 'strong-acid-strong-base' },
  'chem-electrolysis-graph-lab': { id: 'chem-electrochem', preset: 'elec-mix' },
  'chem-organic-3d-lab': { id: 'chem-organic-spectra', preset: 'ethanol' },
  'chem-tools-lab': { id: 'chem-organic-spectra', preset: 'acetic-acid' },

  // Văn & Đọc hiểu
  'reading-logic-m3': { id: 'reading-split-studio', preset: 'perovskite' },
  'tsa-reading-split-lab': { id: 'reading-split-studio', preset: 'perovskite' },
  'literature-outline-lab': { id: 'reading-split-studio', preset: 'literary-clock' },
  'lit-vietnamese-arena': { id: 'language-error-surgeon', preset: 'han-viet-trap' },

  // Lịch sử, Địa lí & KHTN/TSA
  'history-master-lab': { id: 'history-sync-matrix', preset: 'khang-chien-phap' },
  'geography-atlas-lab': { id: 'tsa-data-chart-lab', preset: 'market-share' },
  'tsa-data-logic-m3': { id: 'tsa-data-chart-lab', preset: 'pv-efficiency' },
  'science-chart-blitz': { id: 'tsa-data-chart-lab', preset: 'pv-efficiency' },
  'tsa-bio-experiment-lab': { id: 'tsa-data-chart-lab', preset: 'bacteria-log' },
  'tsa-hypothesis-conflict-lab': { id: 'tsa-logic-venn', preset: 'logic-contrapositive' },
  'exam-blitz-60s-lab': { id: 'error-autopsy-pacer', preset: 'pacing-90s' },
};

export const WORKSHOP_PLUGIN_MAP = Object.fromEntries(
  WORKSHOP_PLUGINS.map((plugin) => [plugin.id, plugin])
);

export function resolveWorkshopPluginWithPreset(labId, explicitPreset = null) {
  if (!labId) return { plugin: null, preset: null };
  if (WORKSHOP_PLUGIN_MAP[labId]) {
    const plugin = WORKSHOP_PLUGIN_MAP[labId];
    return { plugin, preset: explicitPreset || plugin.defaultPreset || null };
  }
  const alias = LEGACY_LAB_ALIAS_MAP[labId];
  if (!alias) return { plugin: null, preset: null };
  const plugin = WORKSHOP_PLUGIN_MAP[alias.id] || null;
  return {
    plugin,
    preset: explicitPreset || alias.preset || plugin?.defaultPreset || null,
  };
}

export function resolveWorkshopPlugin(labId) {
  return resolveWorkshopPluginWithPreset(labId).plugin;
}

export function getDefaultLabForSubject(subjectId) {
  const mapping = {
    toan: { id: 'geometry-3d', preset: 'pyramid-sa' },
    vat_li: { id: 'physics-oscillation-wave', preset: 'shm-phasor' },
    hoa_hoc: { id: 'chem-ph-equilibrium', preset: 'weak-acid-strong-base' },
    ngu_van: { id: 'reading-split-studio', preset: 'perovskite' },
    lich_su: { id: 'history-sync-matrix', preset: 'khang-chien-phap' },
    dia_li: { id: 'tsa-data-chart-lab', preset: 'market-share' },
    khtn_tsa: { id: 'tsa-data-chart-lab', preset: 'pv-efficiency' },
    lien_mon: { id: 'error-autopsy-pacer', preset: 'overview' },
  };
  const target = mapping[subjectId] || mapping.lien_mon;
  return {
    plugin: WORKSHOP_PLUGIN_MAP[target.id],
    preset: target.preset,
  };
}
