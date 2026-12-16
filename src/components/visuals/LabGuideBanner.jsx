import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const LAB_GUIDES = {
  'math-graph-explorer': {
    steps: [
      'Chọn chế độ (Khảo sát hàm số, QHTT, Conic, Lượng giác hoặc Tối ưu thực tế).',
      'Kéo thanh trượt hệ số hoặc bật/tắt bất phương trình để thấy đồ thị & nghiệm biến đổi tức thì.',
      'Kéo thanh trượt tiếp tuyến x₀ hoặc điểm M để kiểm chứng hệ số góc k = f\'(x₀).',
    ],
    challenges: [
      'Chỉnh hàm bậc 3 sao cho có 2 cực trị trái dấu (a·c < 0) trong 15 giây.',
      'Chuyển sang tab Tối ưu thực tế và tìm kích thước cắt góc x để thể tích hộp đạt Max.',
    ],
    life: 'Ứng dụng: Tìm điểm hòa vốn/tối ưu lợi nhuận trong kinh doanh (QHTT) hoặc quỹ đạo vệ tinh/gương parabol (Conic).',
  },
  'math-3d-geometry': {
    steps: [
      'Kéo chuột trực tiếp lên khung 3D để xoay 360°, cuộn chuột để phóng to/thu nhỏ.',
      'Ở Tab 1: Chọn 1 trong 8 hình kinh điển, bấm Step 1 → Step 3 để dựng hình từng bước hoặc bấm "Chiếu phẳng đáy 2D".',
      'Ở Tab 2: Nhập tọa độ A, B, C, vectơ u, v, mặt phẳng (P) và mặt cầu (S) để tự động tính khoảng cách & giao tuyến.',
    ],
    life: 'Ứng dụng: Định vị GPS 3 chiều (Oxyz), thiết kế mái vòm kiến trúc và góc nghiêng cầu thang/mái nhà (góc nhị diện).',
  },
  'phys12-modern-lab': {
    steps: [
      'Chọn Tab 1 (Nhiệt), Tab 2 (Khí lí tưởng) hoặc Tab 3 (Cảm ứng ĐT & Phóng xạ).',
      'Kéo thanh trượt Q, pít-tông, góc quay ωt hoặc thời gian t/T để quan sát đồng thời hình mô phỏng và đồ thị.',
      'Đối chiếu các đoạn nằm ngang (chuyển thể) và độ lệch pha π/2 giữa Φ(t) và e(t).',
    ],
    life: 'Ứng dụng: Đun nước nấu ăn (nhiệt độ đứng yên ở 100°C khi sôi), lốp xe căng hơn vào mùa hè (khí lí tưởng) & định tuổi cổ vật bằng C-14.',
  },
  'chem-lab-simulator': {
    steps: [
      'Ở Tab 1: Kéo thanh V(NaOH) để quan sát đường cong pH & đổi màu chất chỉ thị; chỉnh T, P xem cân bằng dịch chuyển.',
      'Ở Tab 2: Điều chỉnh I và thời gian t để tính nhanh khối lượng Cu bám cực âm & thể tích O₂ theo Faraday.',
      'Ở Tab 3: Chọn hợp chất mẫu và bấm trực tiếp vào từng đỉnh pic trên phổ IR để đọc nhóm chức.',
    ],
    life: 'Ứng dụng: Kiểm tra độ chua giấm ăn bằng chuẩn độ, pin điện thoại (Pin Galvani) và máy đo nồng độ/cấu trúc thuốc bằng phổ IR.',
  },
  'tsa-bio-experiment-lab': {
    steps: [
      'Ở Tab 1: Kéo nhiệt độ T, pH và chọn chất ức chế để xem hoạt tính Enzyme Catalase biến đổi trên đồ thị.',
      'Đọc bảng 4 biến chuẩn TSA ngay bên dưới đồ thị (Biến độc lập, phụ thuộc, kiểm soát, đối chứng).',
      'Ở Tab 2 & 3: Thử 3 môi trường thẩm thấu và kéo tần số alen p để tính nhanh Hardy–Weinberg.',
    ],
    life: 'Ứng dụng: Vì sao sốt cao > 41°C gây nguy hiểm (biến tính enzyme) và vì sao ngâm rau sống nước muối quá mặn làm rau bị héo (ưu trương).',
  },
  'literature-outline-lab': {
    steps: [
      'Tab 1: Chọn dạng đề (Đọc hiểu / NLXH / NLVH Thơ–Truyện) để lấy ngay khung dàn ý 3 phần và câu chủ đề.',
      'Tab 2: Bấm qua các mẫu câu để công cụ "Cắt tỉa Chủ–Vị" bôi đỏ cụm giới từ gây thiếu chủ ngữ, kèm thẻ lật Hán Việt.',
      'Tab 3: Bật/tắt 3 lớp highlight để luyện quét câu chủ đề, từ nối và bẫy All-or-Nothing trong bài đọc TSA.',
    ],
    life: 'Ứng dụng: Viết email/báo cáo mạch lạc không mắc lỗi cụt chủ ngữ và đọc lướt văn bản khoa học nhanh gấp 2 lần.',
  },
  'history-mindmap-lab': {
    steps: [
      'Tab 1: Bấm vào từng năm (1930 → 1986) để xem tóm tắt siêu gọn 4 dòng kèm từ khóa khóa điểm.',
      'Tab 2: Chọn 2 sự kiện/hiệp định bất kỳ để đối chiếu trực diện điểm giống và khác nhau.',
      'Tab 3: Bật/tắt 3 lớp highlight (Niên đại, Chủ thể, Tính chất) để giải mã đoạn trích tư liệu gốc.',
    ],
    life: 'Ứng dụng: Rèn tư duy tổng hợp tin tức đa chiều, đối chiếu sự kiện theo trục thời gian và đọc hiểu văn bản pháp quy.',
  },
  'geography-atlas-lab': {
    steps: [
      'Tab 1: Bấm vào từ khóa đề thi để chốt loại biểu đồ trong 5 giây; nhập số liệu vào máy tính kèm cảnh báo đổi đơn vị.',
      'Tab 2: Theo dõi sơ đồ mũi tên nhân–quả của gió mùa Đông Bắc, Tây Nam (hiệu ứng Phơn) và 3 đai cao.',
      'Tab 3: Gõ tên tỉnh/TP hoặc đặc khu (VD: Phú Quốc, Lý Sơn) để tra cứu nhanh 34 tỉnh/thành mới 2025–2026.',
    ],
    life: 'Ứng dụng: Hiểu vì sao miền Trung có gió Lào khô nóng mùa hè, miền Bắc có mưa phùn cuối đông và tra cứu bản đồ hành chính mới.',
  },
  'math-monte-carlo-lab': {
    steps: [
      'Chọn Tab Tung đồng xu (+10, +100, +1000 lần) để thấy tần suất thực nghiệm hội tụ về xác suất lí thuyết p.',
      'Chuyển sang Tab Xúc xắc hoặc Xác suất có điều kiện P(A|B) để kéo thanh trượt và quan sát kết quả.',
    ],
    life: 'Ứng dụng: Dự báo rủi ro bảo hiểm, tỉ lệ thắng trò chơi và phân tích xét nghiệm y khoa theo xác suất có điều kiện.',
  },
  'physics-optics-wave-lab': {
    steps: [
      'Kéo thanh bước sóng λ (380–760 nm) để thấy hệ vân giao thoa đổi màu thật từ tím sang đỏ.',
      'Thay đổi khoảng cách 2 khe a và khoảng cách màn D để quan sát độ rộng khoảng vân i = λD/a giãn ra hay thu hẹp.',
    ],
    life: 'Ứng dụng: Giải thích cầu vồng 7 sắc trên váng dầu/bong bóng xà phòng và đo bước sóng ánh sáng laser.',
  },
  'chem-isomer-iupac-lab': {
    steps: [
      'Chọn một cấu trúc phân tử hữu cơ ở cột bên trái.',
      'Đọc ngay tên thay thế IUPAC chuẩn và kiểm tra giải thích điều kiện có đồng phân hình học cis–trans.',
    ],
    life: 'Ứng dụng: Đọc hiểu thành phần hóa chất trên nhãn chai nước rửa tay, mỹ phẩm, thực phẩm theo danh pháp quốc tế.',
  },
  'exam-blitz-60s-lab': {
    steps: [
      'Bấm "Bắt đầu 60s" để kích hoạt đồng hồ đếm ngược.',
      'Chọn nhanh đáp án tránh bẫy trong 5–10 giây/câu để ghi điểm tối đa và xem giải thích tức thì.',
    ],
    life: 'Ứng dụng: Luyện phản xạ giữ bình tĩnh và né bẫy tâm lí dưới áp lực thời gian phòng thi thật.',
  },
};

export default function LabGuideBanner({ labId }) {
  const [open, setOpen] = useState(false);
  const guide = LAB_GUIDES[labId];
  const challenges = guide?.challenges || [
    'Thử thay đổi 1 biến đầu vào và dự đoán hướng biến đổi kết quả trước khi kéo thanh trượt.',
    'Đối chiếu giá trị vừa đọc được với quy tắc đổi đơn vị SI / bẫy đề thi HSA–TSA.',
  ];
  if (!guide) return null;

  return (
    <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 px-3.5 py-2 text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-left font-semibold text-cyan-600 dark:text-cyan-300 cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          Hướng dẫn nhanh cách dùng Lab &amp; Ví dụ đời sống
        </span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && (
        <div className="mt-2 pt-2 border-t border-cyan-500/20 space-y-1.5 text-slate-700 dark:text-slate-300">
          <ol className="list-decimal pl-4 space-y-1">
            {guide.steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300 space-y-1">
            <div className="font-bold uppercase tracking-wide text-[10px]">
              Thử thách nhanh 30s:
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              {challenges.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 pt-0.5">
            {guide.life}
          </div>
        </div>
      )}
    </div>
  );
}
