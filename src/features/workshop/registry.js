import MathHsaSyntaxTool from './MathHsaSyntaxTool';
import MathGraphExplorer from './MathGraphExplorer';
import Math3dGeometry from './Math3dGeometry';
import MathStatsBayes from './MathStatsBayes';
import MathTrapScanner from './MathTrapScanner';
import MathOptimizationSim from './MathOptimizationSim';
import PhysicsUnitGraphTool from './PhysicsUnitGraphTool';
import PhysicsShmLab from './PhysicsShmLab';
import PhysicsWaveLab from './PhysicsWaveLab';
import PhysicsGasThermoLab from './PhysicsGasThermoLab';
import PhysicsCircuitLeverLab from './PhysicsCircuitLeverLab';
import PhysicsEmNuclearLab from './PhysicsEmNuclearLab';
import PhysicsInstrumentReader from './PhysicsInstrumentReader';
import PhysicsSpectrumMapper from './PhysicsSpectrumMapper';
import PhysicsPvCycleLab from './PhysicsPvCycleLab';
import ChemElectroIrTool from './ChemElectroIrTool';
import ChemElectrophoresisIrLab from './ChemElectrophoresisIrLab';
import ChemTitrationLab from './ChemTitrationLab';
import ChemElectrochemLab from './ChemElectrochemLab';
import ChemGlasswareLab from './ChemGlasswareLab';
import ChemMolecule3d from './ChemMolecule3d';
import ChemPeriodicTrends from './ChemPeriodicTrends';
import ChemOrganicPathway from './ChemOrganicPathway';
import HistoryTimelineTool from './HistoryTimelineTool';
import HistoryTrapComparatorTool from './HistoryTrapComparatorTool';
import HistSourceAnalyzer from './HistSourceAnalyzer';
import HistCampaignMap from './HistCampaignMap';
import GeoChartAdvisor from './GeoChartAdvisor';
import GeoClimateWindSim from './GeoClimateWindSim';
import LiteratureSkimmingTool from './LiteratureSkimmingTool';
import LitSentenceXrayTool from './LitSentenceXrayTool';
import LitTextHighlighterTool from './LitTextHighlighterTool';
import LitHanVietArena from './LitHanVietArena';
import LitRhetoricDecoder from './LitRhetoricDecoder';
import LitContextVocab from './LitContextVocab';
import CasioMasterAcademy from './CasioMasterAcademy';
import ScienceChartBlitz from './ScienceChartBlitz';
import Phys12ModernLab from '../../components/visuals/Phys12ModernLab';
import ChemLabSimulator from '../../components/visuals/ChemLabSimulator';
import TsaBioExperimentLab from '../../components/visuals/TsaBioExperimentLab';
import LiteratureOutlineLab from '../../components/visuals/LiteratureOutlineLab';
import HistoryMindmapLab from '../../components/visuals/HistoryMindmapLab';
import GeographyAtlasLab from '../../components/visuals/GeographyAtlasLab';
import MathMonteCarloLab from '../../components/visuals/MathMonteCarloLab';
import PhysicsOpticsWaveLab from '../../components/visuals/PhysicsOpticsWaveLab';
import ChemIsomerIupacLab from '../../components/visuals/ChemIsomerIupacLab';
import ExamBlitz60sLab from '../../components/visuals/ExamBlitz60sLab';

/**
 * Kiến trúc Plug-in mở: Mỗi công cụ môn học là một module độc lập.
 * category: 'lab' (Mô hình 2D/3D trực quan) | 'tool' (Công cụ luyện phản xạ & giải nhanh)
 */
export const WORKSHOP_PLUGINS = [
  // === TOÁN HỌC ===
  {
    id: 'math-graph-explorer',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: '2D Pro • 4 Chế độ',
    title: 'Phòng Lab Vẽ Hình Toán 2D Đa Năng (Hàm số, QHTT, Conic, Lượng giác)',
    description:
      '4 chế độ trực quan: Khảo sát hàm bậc 3 & phân thức 1/1, 2/1 kèm tiệm cận–tiếp tuyến; Quy hoạch tuyến tính tô miền nghiệm & Max/Min; Ba đường Conic; Đường tròn lượng giác đồng bộ sóng sin/cos.',
    component: MathGraphExplorer,
  },
  {
    id: 'math-3d-geometry',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: '3D Pro • Hình học & Oxyz',
    title: 'Phòng Lab Không Gian 3D (8 Khối Kinh Điển & Hệ Trục Oxyz Tự Do)',
    description:
      'Xoay 360°, chỉnh độ trong suốt mặt phẳng, dựng hình 3 bước & chiếu phẳng đáy 2D cho 8 mô hình lớp 11–12; kèm máy vẽ Oxyz tự do điểm, vectơ, mặt phẳng, mặt cầu và giao tuyến.',
    component: Math3dGeometry,
  },
  {
    id: 'math-stats-bayes',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: 'Histogram • Bayes',
    title: 'Trực Quan Thống Kê Ghép Nhóm & Sơ Đồ Cây Bayes',
    description:
      'Nhập tần số mẫu ghép nhóm vẽ Histogram kèm Q₁, Q₂, Q₃ và tương tác sơ đồ cây xác suất có điều kiện / Bayes.',
    component: MathStatsBayes,
  },
  {
    id: 'math-optimization-sim',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: '2D Sim • Tối ưu hóa',
    title: 'Mô Phỏng 2D Bài Toán Tối Ưu Thực Tế (V max / S max)',
    description:
      'Trực quan hóa bài toán cắt góc bìa làm hộp thể tích cực đại và rào vườn ven sông kèm đồ thị V(x) chạy theo thanh trượt.',
    component: MathOptimizationSim,
  },
  {
    id: 'math-trap-scanner',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'tool',
    badge: 'Phản xạ 25s • Chống bẫy',
    title: 'Trạm Quét Bẫy Điều Kiện Xác Định & Biên Tham Số m',
    description:
      'Luyện phản xạ 25s phát hiện bẫy cơ số logarit, mẫu số, dấu bằng đạo hàm phân thức và nghiệm tại biên căn thức.',
    component: MathTrapScanner,
  },
  {
    id: 'math-hsa-syntax',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'tool',
    badge: 'HSA • 90s Reflex',
    title: 'Trạm Luyện Cú Pháp Điền Số HSA & Bấm Nhanh 90s',
    description:
      'Kiểm tra lỗi thừa khoảng trắng, phân số chưa rút gọn, đơn vị cấm và rèn phản xạ 90 giây/câu.',
    component: MathHsaSyntaxTool,
  },
  {
    id: 'casio-master-academy',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'tool',
    badge: 'Casio 580 vs 880 • HSA & TSA',
    title: 'Học Viện Bấm Máy Tính Casio fx-580VN X & fx-880BTG',
    description:
      'So sánh song song phím bấm 580 vs 880, Table Step/44, Solve/Calc, Tích phân gán biến, Vector Oxyz, Thống kê Freq & Spreadsheet.',
    component: CasioMasterAcademy,
  },

  // === VẬT LÍ ===
  {
    id: 'phys-shm-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 2D • Dao động',
    title: 'Phòng Lab Dao Động Điều Hòa & Đồ Thị Đồng Bộ',
    description:
      'Con lắc lò xo + con lắc đơn chạy thời gian thực kèm vòng tròn pha và đồ thị x(t), v(t), a(t) song song.',
    component: PhysicsShmLab,
  },
  {
    id: 'phys-wave-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 2D • Sóng',
    title: 'Phòng Lab Giao Thoa Sóng 2 Nguồn & Sóng Dừng',
    description:
      'Mô phỏng 2D vân giao thoa cực đại/cực tiểu và dây rung sóng dừng với số bó sóng k tùy chỉnh.',
    component: PhysicsWaveLab,
  },
  {
    id: 'phys-gas-thermo-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 2D/3D • Nhiệt & Khí',
    title: 'Phòng Lab Xi-lanh Piston Khí Lí Tưởng & Đồ Thị p-V',
    description:
      'Mô phỏng phân tử khí chuyển động nhiệt theo T, kéo piston hoặc đốt nhiệt xem đồ thị p-V, p-T, V-T.',
    component: PhysicsGasThermoLab,
  },
  {
    id: 'phys-circuit-lever-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab Thực Nghiệm • Mạch & Moment',
    title: 'Phòng Lab Mạch Điện Thực Hành & Thí Nghiệm Đòn Bẩy',
    description:
      'Kéo biến trở R xem Ampe kế, Vôn kế, công suất cực đại và thí nghiệm đòn bẩy thước chia 0.1–0.9 m chuẩn TSA.',
    component: PhysicsCircuitLeverLab,
  },
  {
    id: 'phys-em-nuclear-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 3D • Từ trường & Hạt nhân',
    title: 'Phòng Lab Cảm Ứng Điện Từ (Lenz) & Phóng Xạ N(t)',
    description:
      'Kéo thanh nam châm 3D qua cuộn dây quan sát dòng cảm ứng và mô phỏng đường cong phân rã theo chu kì bán rã T.',
    component: PhysicsEmNuclearLab,
  },
  {
    id: 'phys-instrument-reader',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'tool',
    badge: 'TSA • Đọc dụng cụ & Sai số',
    title: 'Trạm Đọc Thước Kẹp Vernier, Đồng Hồ Kim & Sai Số',
    description:
      'Thực hành đọc vạch chia thước kẹp 0.02/0.05 mm, Ampe kế, Vôn kế kim và tính sai số dụng cụ chuẩn thực nghiệm TSA.',
    component: PhysicsInstrumentReader,
  },
  {
    id: 'phys-spectrum-mapper',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'tool',
    badge: 'Tương tác • Sóng điện từ',
    title: 'Thước Kéo Toàn Dải Sóng Điện Từ & Năng Lượng Lượng Tử',
    description:
      'Kéo thanh trượt từ Tia Gamma đến Sóng vô tuyến để tính nhanh λ, f, ε (eV/J) và ứng dụng thực tiễn.',
    component: PhysicsSpectrumMapper,
  },
  {
    id: 'phys-pv-cycle-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab 2D • Chu trình p–V',
    title: 'Phòng Lab Chu Trình p–V & Điểm Đổi Chiều Thu/Tỏa Nhiệt',
    description:
      'Điều chỉnh V₁, V₃, p₁, p₂ để tính trực tiếp công A′, hiệu suất chu trình khí đơn nguyên tử và quan sát điểm đổi chiều V₀ (δQ = 0).',
    component: PhysicsPvCycleLab,
  },
  {
    id: 'physics-unit-graph',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'tool',
    badge: 'SI • TSA Graphs',
    title: 'Phòng Tra Cứu Thứ Nguyên, Đổi Đơn Vị SI & Đọc Đồ Thị',
    description:
      'Quy đổi nhanh °C↔K, atm↔Pa↔mmHg, eV↔J, nm↔m và bảng đọc độ dốc / diện tích đồ thị TSA.',
    component: PhysicsUnitGraphTool,
  },

  // === HÓA HỌC ===
  {
    id: 'chem-titration-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab 2D • Chuẩn độ pH',
    title: 'Phòng Lab Chuẩn Độ Acid–Base (Burette & Đường Cong pH)',
    description:
      'Nhỏ giọt NaOH vào HCl với phenolphthalein/quỳ tím, quan sát đổi màu bình tam giác và đường cong pH thời gian thực.',
    component: ChemTitrationLab,
  },
  {
    id: 'chem-electrochem-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Pin Galvani • Điện phân',
    title: 'Mô Hình Pin Điện Galvani & Bình Điện Phân Động',
    description:
      'Quan sát dòng electron chạy từ Anode sang Cathode, cầu muối, E°pin và quá trình điện phân dung dịch/nóng chảy.',
    component: ChemElectrochemLab,
  },
  {
    id: 'chem-glassware-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab 2D • Tinh chế',
    title: 'Bộ Dụng Cụ Tách Biệt – Tinh Chế & Độ Chính Xác Dụng Cụ',
    description:
      'Tương tác với bộ chưng cất ống sinh hàn (nước vào dưới – ra trên), phễu chiết, sắc kí cột và phân biệt dụng cụ đo.',
    component: ChemGlasswareLab,
  },
  {
    id: 'chem-molecule-3d',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: '3D • Phân tử & H-Bond',
    title: 'Mô Hình Phân Tử 3D Ball-and-Stick & Liên Kết Hydrogen',
    description:
      'Xoay 360° quan sát hình học H₂O, NH₃, CH₄, Benzene, Ethanol và hiểu bản chất liên kết hydrogen.',
    component: ChemMolecule3d,
  },
  {
    id: 'chem-electrophoresis-ir-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab 2D • Điện di & IR/MS',
    title: 'Phòng Lab Điện Di Amino Acid & Giải Mã Phổ IR + MS',
    description:
      'Kéo thanh pH từ 1–12 quan sát Gly, Glu, Lys dịch chuyển về cực âm/dương và giải mã 3 bước phổ hồng ngoại IR + phổ khối MS.',
    component: ChemElectrophoresisIrLab,
  },
  {
    id: 'chem-periodic-trends',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'tool',
    badge: 'Tương tác • Tuần hoàn',
    title: 'Bảng Tuần Hoàn Thông Minh So Sánh Bán Kính & Độ Âm Điện',
    description:
      'Chọn 2 nguyên tố bất kỳ để so sánh trực quan bán kính nguyên tử, độ âm điện Pauling, tính kim loại/phi kim và oxide cao nhất.',
    component: ChemPeriodicTrends,
  },
  {
    id: 'chem-organic-pathway',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'tool',
    badge: 'Chuỗi phản ứng • Hữu cơ',
    title: 'Trạm Điền Chuỗi Sơ Đồ Chuyển Hóa Hữu Cơ Tương Tác',
    description:
      'Luyện giải chuỗi Ester – Alcohol – Acid và Hydrocarbon – Polymer kèm điều kiện xúc tác hay gặp trong HSA/TSA.',
    component: ChemOrganicPathway,
  },
  {
    id: 'chem-electro-ir',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'tool',
    badge: 'E°pin • Phổ IR',
    title: 'Trạm Tính Pin Điện (E°pin) & Tra Cứu Phổ IR / Nhận Biết',
    description:
      'Chọn 2 cặp oxi hóa–khử để tính sức điện động chuẩn E°pin và tra nhanh số sóng phổ hồng ngoại.',
    component: ChemElectroIrTool,
  },

  // === NGỮ VĂN & ĐỌC HIỂU ===
  {
    id: 'lit-sentence-xray',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: 'HSA • X-Quang Câu 3s',
    title: 'Máy X-Quang Bắt Lỗi Câu 3 Giây (Che Trạng Ngữ)',
    description:
      'Nút "Che Trạng ngữ" làm mờ phần giới từ đầu câu để lộ lỗi cụt Chủ ngữ, kèm chế độ phản xạ 20 giây/câu.',
    component: LitSentenceXrayTool,
  },
  {
    id: 'lit-text-highlighter',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: 'HSA & TSA • Bóc tách văn bản',
    title: 'Trạm Đọc Hiểu & Bóc Tách Văn Bản Đa Sắc',
    description:
      'Tô màu Luận điểm, Lý lẽ, Bằng chứng, Từ khóa tuyệt đối hóa bẫy Đúng/Sai rồi soi đáp án chuẩn.',
    component: LitTextHighlighterTool,
  },
  {
    id: 'lit-skimming-arena',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: 'Phễu 3 Tầng • Skimming 90s',
    title: 'Trạm Phễu 3 Tầng Tìm Từ Khác Loại & Skimming 90s',
    description:
      'Rèn kỹ năng đọc lướt Skimming 90s và Phễu 3 tầng loại trừ tìm từ khác loại trong phần Định tính.',
    component: LiteratureSkimmingTool,
  },
  {
    id: 'lit-hanviet-arena',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: '40 Hán Việt • 30 Câu HSA',
    title: 'Đấu Trường Tiếng Việt Học Thuật & Bảng 40 Cặp Từ Hán Việt',
    description:
      'Tra cứu 40 cặp từ Hán Việt dễ nhầm chuẩn Hoàng Phê và luyện tập 30 câu đơn Tiếng Việt chuẩn HSA đủ 4 tiểu dạng.',
    component: LitHanVietArena,
  },
  {
    id: 'lit-rhetoric-decoder',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: 'Thơ & Nghị luận • Soi tín hiệu',
    title: 'Bộ Giải Mã Nhanh Biện Pháp Tu Từ & Thao Tác Lập Luận',
    description:
      'Phân biệt Ẩn dụ vs Hoán dụ, Bác bỏ vs Phản bác trên ngữ liệu ngoài SGK kèm nút soi tín hiệu nhận diện.',
    component: LitRhetoricDecoder,
  },
  {
    id: 'lit-context-vocab',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'tool',
    badge: 'Đoán nghĩa từ • HSA & TSA',
    title: 'Trạm Luyện Đoán Nghĩa Từ Học Thuật Theo Ngữ Cảnh',
    description:
      'Luyện suy luận nghĩa từ Hán Việt và thuật ngữ khoa học qua manh mối ngữ cảnh trước–sau.',
    component: LitContextVocab,
  },

  // === LỊCH SỬ ===
  {
    id: 'hist-campaign-map',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'lab',
    badge: 'Bản đồ SVG • Chiến dịch & Biển Đông',
    title: 'Sơ Đồ Tương Tác Chiến Dịch Bước Ngoặt & Chủ Quyền Biển Đông',
    description:
      'Bấm vào từng mốc 1947, 1950, 1954, 1960, 1975 và Hoàng Sa – Trường Sa để nắm ý nghĩa chiến lược chuẩn HSA Q02.',
    component: HistCampaignMap,
  },
  {
    id: 'hist-timeline-builder',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'tool',
    badge: 'Chỉ HSA Q02 • Xếp chuỗi',
    title: 'Trạm Xếp Chuỗi Thời Gian Tương Tác & Flashcard Từ Khóa',
    description:
      'Timeline & bài tập sắp xếp thứ tự sự kiện 1919–1945, Chống Pháp, Chống Mỹ, ASEAN & Đổi mới 1986–2026.',
    component: HistoryTimelineTool,
  },
  {
    id: 'hist-trap-comparator',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'tool',
    badge: 'Active Recall • Chống bẫy',
    title: 'Bảng Đối Chiếu 2–3 Cột Chống Bẫy HSA Q02',
    description:
      'Đối chiếu các cặp khái niệm/chiến dịch/hiệp định dễ bị đánh tráo kèm chế độ Ẩn ô tự kiểm tra Active Recall.',
    component: HistoryTrapComparatorTool,
  },
  {
    id: 'hist-source-analyzer',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'tool',
    badge: 'Tư liệu gốc • Chùm câu Q02',
    title: 'Trạm Khai Thác Tư Liệu Lịch Sử Gốc & Soi Từ Khóa Bẫy',
    description:
      'Mô phỏng dạng câu hỏi chùm từ đoạn trích Hiệp định Paris, Văn kiện Đổi mới kèm tính năng soi từ khóa bẫy.',
    component: HistSourceAnalyzer,
  },

  // === ĐỊA LÍ ===
  {
    id: 'geo-climate-wind-sim',
    subjectId: 'dia_li',
    subjectLabel: 'Địa lí',
    category: 'lab',
    badge: 'Lab 2D • Gió mùa & Đai cao',
    title: 'Mô Phỏng 2D Hoàn Lưu Gió Mùa & Phân Hóa Đai Cao Việt Nam',
    description:
      'Chuyển đổi Mùa Đông / Đầu Hạ / Cuối Hạ xem gió Đông Bắc, Tây Nam, Phơn Trường Sơn, dải hội tụ nhiệt đới và kéo thanh trượt độ cao 0–3.000m.',
    component: GeoClimateWindSim,
  },
  {
    id: 'geo-chart-advisor',
    subjectId: 'dia_li',
    subjectLabel: 'Địa lí',
    category: 'tool',
    badge: 'Biểu đồ & 10 Công thức',
    title: 'Trạm Chọn Nhanh Biểu Đồ & Máy Tính Chỉ Số Địa Lí',
    description:
      'Nhận diện nhanh 5 loại biểu đồ (Tròn, Miền, Cột, Đường, Kết hợp) theo từ khóa + số năm và máy tính 10 công thức Địa lí chuẩn làm tròn 4 ký tự.',
    component: GeoChartAdvisor,
  },

  // === KHOA HỌC THỰC NGHIỆM TSA ===
  {
    id: 'science-chart-blitz',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'tool',
    badge: 'TSA Phần 3 • 45s Blitz',
    title: 'Trạm Đọc Nhanh Bảng Số Liệu Đa Biến & Thang Log₁₀ (45s)',
    description:
      'Luyện tốc độ xác định biến độc lập, biến kiểm soát và bẫy thang logarit chuyên trị Phần 3 Tư duy Khoa học TSA.',
    component: ScienceChartBlitz,
  },
  {
    id: 'phys12-modern-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab Pro • Vật lí 12',
    title: 'Phòng Lab Vật Lí 12 Hiện Đại (Nhiệt, Khí, Cảm ứng & Phóng xạ)',
    description:
      'Đồ thị chuyển thể T(Q), 3 đẳng quá trình khí lí tưởng đồng bộ, cảm ứng điện từ Φ–e và đường cong phân rã phóng xạ.',
    component: Phys12ModernLab,
  },
  {
    id: 'chem-lab-simulator',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab Pro • Hóa học',
    title: 'Phòng Thí Nghiệm Hóa Học Tổng Hợp (Chuẩn độ, Pin & Phổ IR/MS)',
    description:
      'Chuẩn độ Acid–Base & Le Chatelier, Pin Galvani & Điện phân Faraday, máy đọc Phổ Hồng ngoại (IR) & Phổ khối lượng (MS).',
    component: ChemLabSimulator,
  },
  {
    id: 'tsa-bio-experiment-lab',
    subjectId: 'khtn_tsa',
    subjectLabel: 'Khoa học Thực nghiệm',
    category: 'lab',
    badge: 'Lab Pro • Sinh TSA',
    title: 'Phòng Lab Thí Nghiệm Sinh Học Đa Biến TSA',
    description:
      'Động học Enzyme Catalase đa biến, Thẩm thấu màng sinh chất, Cân bằng Hardy–Weinberg & 3 bước đọc Phả hệ.',
    component: TsaBioExperimentLab,
  },
  {
    id: 'literature-outline-lab',
    subjectId: 'ngu_van',
    subjectLabel: 'Ngữ văn & Đọc hiểu',
    category: 'lab',
    badge: 'Lab Pro • Văn & Đọc hiểu',
    title: 'Xưởng Dàn Ý Chuẩn & Giải Mã Đọc Hiểu Ngữ Văn',
    description:
      'Dàn ý khung THPT ngoài SGK, công cụ cắt tỉa Chủ–Vị phát hiện lỗi câu đơn HSA, Hán Việt & máy quét đọc hiểu TSA.',
    component: LiteratureOutlineLab,
  },
  {
    id: 'history-mindmap-lab',
    subjectId: 'lich_su',
    subjectLabel: 'Lịch sử',
    category: 'lab',
    badge: 'Lab Pro • Lịch sử',
    title: 'Trục Thời Gian & Ma Trận So Sánh Lịch Sử',
    description:
      'Thẻ nhớ trọng tâm 4 dòng, bảng đối chiếu song song sự kiện/chiến dịch và giải mã tư liệu gốc.',
    component: HistoryMindmapLab,
  },
  {
    id: 'geography-atlas-lab',
    subjectId: 'dia_li',
    subjectLabel: 'Địa lí',
    category: 'lab',
    badge: 'Lab Pro • Địa lí & Atlas 34',
    title: 'Xưởng Biểu Đồ, Chuỗi Nhân–Quả & Atlas 34 Tỉnh/Thành',
    description:
      'Máy chọn biểu đồ 5 giây, 10 công thức cảnh báo đổi đơn vị, cơ chế gió mùa–Phơn & Atlas 34 tỉnh/TP + 13 đặc khu.',
    component: GeographyAtlasLab,
  },
  {
    id: 'math-monte-carlo-lab',
    subjectId: 'toan',
    subjectLabel: 'Toán học',
    category: 'lab',
    badge: 'Lab Pro • Xác suất',
    title: 'Phòng Lab Xác Suất Thực Nghiệm & Monte Carlo',
    description:
      'Tung đồng xu/xúc xắc 1.000 lần kiểm chứng luật số lớn và kéo thanh trượt tính xác suất có điều kiện P(A|B).',
    component: MathMonteCarloLab,
  },
  {
    id: 'physics-optics-wave-lab',
    subjectId: 'vat_li',
    subjectLabel: 'Vật lí',
    category: 'lab',
    badge: 'Lab Pro • Quang học',
    title: 'Phòng Lab Giao Thoa Ánh Sáng Khe Young',
    description:
      'Kéo bước sóng λ (380–760 nm) đổi màu quang phổ thật, chỉnh khoảng cách 2 khe a và màn D để đo khoảng vân i.',
    component: PhysicsOpticsWaveLab,
  },
  {
    id: 'chem-isomer-iupac-lab',
    subjectId: 'hoa_hoc',
    subjectLabel: 'Hóa học',
    category: 'lab',
    badge: 'Lab Pro • Hữu cơ IUPAC',
    title: 'Phòng Lab Đồng Phân & Danh Pháp IUPAC',
    description:
      'Chọn cấu trúc hữu cơ để gọi tên thay thế IUPAC chuẩn và kiểm tra điều kiện có đồng phân hình học cis–trans.',
    component: ChemIsomerIupacLab,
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
    component: ExamBlitz60sLab,
  },
];

export const WORKSHOP_PLUGIN_MAP = Object.fromEntries(
  WORKSHOP_PLUGINS.map((plugin) => [plugin.id, plugin])
);
