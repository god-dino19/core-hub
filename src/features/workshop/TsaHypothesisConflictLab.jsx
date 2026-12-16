import { useState } from 'react';
import { Swords, FlaskConical, CheckCircle2, XCircle, AlertTriangle, RotateCcw, Zap } from 'lucide-react';

const CONFLICT_SCENARIOS = [
  {
    id: 'kpg',
    title: '1. Tuyệt chủng cuối kỷ Phấn trắng (K–Pg)',
    h1Title: 'Giả thuyết 1: Va chạm Thiên thạch (Alvarez)',
    h1Keywords: ['Thiên thạch 10 km tại Chicxulub', 'Lớp bụi che khuất Mặt Trời', 'Ngưng quang hợp toàn cầu', 'Dị thường nguyên tố Iridium (Ir)'],
    h2Title: 'Giả thuyết 2: Siêu núi lửa Deccan Traps',
    h2Keywords: ['Phun trào dung nham Ấn Độ kéo dài', 'Thải lượng lớn SO₂ & CO₂', 'Mưa acid & biến đổi khí hậu chậm', 'Ngộ độc thủy ngân đại dương'],
    facts: [
      {
        id: 'kpg-f1',
        text: 'Phát hiện lớp đất sét ranh giới K–Pg chứa hàm lượng Iridium (nguyên tố hiếm trên vỏ Trái Đất nhưng giàu trong thiên thạch) cao gấp 30–100 lần bình thường trên toàn cầu.',
        answer: 'GT1',
        explanation: 'Iridium dị thường phân bố toàn cầu là dấu vân tay trực tiếp ủng hộ Giả thuyết 1 (thiên thạch ngoài Trái Đất).',
      },
      {
        id: 'kpg-f2',
        text: 'Phân tích đồng vị thủy ngân trong vỏ sò hóa thạch trước thời điểm ranh giới K–Pg cho thấy nồng độ thủy ngân tăng mạnh trùng khớp với các đợt phun trào Deccan.',
        answer: 'GT2',
        explanation: 'Thủy ngân núi lửa tăng trước ranh giới va chạm ủng hộ trực tiếp cơ chế phun trào Deccan Traps (GT2).',
      },
      {
        id: 'kpg-f3',
        text: 'Dữ liệu cổ thực vật học cho thấy quần hệ thực vật hạt kín bị suy giảm đột ngột kèm hiện tượng lạnh đi nhanh chóng của đại dương tầng mặt.',
        answer: 'BOTH',
        explanation: 'Cả bụi thiên thạch (GT1) lẫn sol khí SO₂ núi lửa (GT2) đều gây hiệu ứng che nắng, làm lạnh tầng mặt và suy giảm quang hợp thực vật.',
      },
      {
        id: 'kpg-f4',
        text: 'Giả sử các hóa thạch khủng long hoàn toàn biến mất sớm hơn 2 triệu năm trước khi có cả hố va chạm Chicxulub lẫn đợt phun trào Deccan.',
        answer: 'NEITHER',
        explanation: 'Nếu tuyệt chủng xảy ra trước cả hai sự kiện 2 triệu năm thì cả GT1 và GT2 đều không thể là nguyên nhân, bác bỏ cả hai giả thuyết.',
      },
    ],
  },
  {
    id: 'antibiotic',
    title: '2. Cơ chế Kháng kháng sinh ở Vi khuẩn',
    h1Title: 'Giả thuyết 1: Đột biến ngẫu nhiên có sẵn (Luria–Delbrück)',
    h1Keywords: ['Đột biến xảy ra ngẫu nhiên trước thuốc', 'Không phụ thuộc môi trường thuốc', 'Kháng sinh chỉ đóng vai trò chọn lọc', 'Phân bố số khuẩn lạc dao động mạnh'],
    h2Title: 'Giả thuyết 2: Cảm ứng thích nghi trực tiếp',
    h2Keywords: ['Thuốc kháng sinh kích thích đột biến', 'Chỉ xuất hiện sau khi tiếp xúc thuốc', 'Tỉ lệ sống sót đồng đều giữa các ống', 'Không có đột biến kháng trước đó'],
    facts: [
      {
        id: 'ab-f1',
        text: 'Thí nghiệm đóng dấu nhung (Replica Plating) cho thấy các khuẩn lạc kháng streptomycin đã mọc đúng vị trí trên đĩa đối chứng chưa từng tiếp xúc kháng sinh.',
        answer: 'GT1',
        explanation: 'Sự tồn tại của dòng kháng trên đĩa chưa hề có thuốc chứng minh đột biến đã có sẵn từ trước (ủng hộ GT1, bác bỏ GT2).',
      },
      {
        id: 'ab-f2',
        text: 'Nếu trong 20 ống nghiệm nuôi cấy độc lập, mọi ống đều xuất hiện số lượng khuẩn lạc kháng gần như bằng nhau theo phân phối Poisson sau khi phun thuốc.',
        answer: 'GT2',
        explanation: 'Phân phối đồng đều kiểu Poisson chứng tỏ các tế bào phản ứng thích nghi tại thời điểm tiếp xúc thuốc (ủng hộ GT2).',
      },
      {
        id: 'ab-f3',
        text: 'Sau nhiều thế hệ tiếp xúc với kháng sinh nồng độ dưới ngưỡng gây chết, quần thể vi khuẩn đều ghi nhận tỉ lệ cá thể mang gen kháng tăng vọt.',
        answer: 'BOTH',
        explanation: 'Cả hai giả thuyết đều dự đoán quần thể cuối cùng sẽ gia tăng tỉ lệ cá thể kháng sau khi tiếp xúc thuốc.',
      },
      {
        id: 'ab-f4',
        text: 'Giải trình tự gen cho thấy các vi khuẩn sống sót không có bất kỳ thay đổi nào về trình tự DNA hay biểu hiện gen so với chủng gốc nhạy cảm.',
        answer: 'NEITHER',
        explanation: 'Cả hai giả thuyết đều dựa trên sự hình thành biến dị di truyền kháng thuốc; dữ kiện này bác bỏ cả hai.',
      },
    ],
  },
  {
    id: 'h2o2',
    title: '3. Cơ chế Xúc tác phân hủy H₂O₂',
    h1Title: 'Giả thuyết 1: Xúc tác dị thể vô cơ MnO₂',
    h1Keywords: ['Bề mặt rắn MnO₂ hấp phụ H₂O₂', 'Bền nhiệt cao (không biến tính ở 90°C)', 'Không phụ thuộc pH hẹp', 'Tái sử dụng không mất hoạt tính'],
    h2Title: 'Giả thuyết 2: Xúc tác sinh học Enzyme Catalase',
    h2Keywords: ['Bản chất protein đặc hiệu cao', 'Biến tính mất hoạt tính trên 60°C', 'Tối ưu ở pH trung tính (~7)', 'Tốc độ chuyển hóa cực cao ở 37°C'],
    facts: [
      {
        id: 'h2-f1',
        text: 'Khi đun sôi mẫu xúc tác ở 100°C trong 10 phút rồi làm nguội về 25°C, mẫu vẫn làm sủi bọt khí O₂ mạnh mẽ như ban đầu.',
        answer: 'GT1',
        explanation: 'Protein enzyme Catalase bị biến tính hoàn toàn ở 100°C; chỉ xúc tác vô cơ MnO₂ (GT1) mới bền nhiệt.',
      },
      {
        id: 'h2-f2',
        text: 'Thêm chất ức chế đặc hiệu liên kết cộng hóa trị với nhóm thiol (-SH) của chuỗi polypeptide làm tốc độ phản ứng giảm về 0.',
        answer: 'GT2',
        explanation: 'Chất ức chế đặc hiệu polypeptide tác động vào enzyme protein (GT2), không ảnh hưởng xúc tác vô cơ MnO₂.',
      },
      {
        id: 'h2-f3',
        text: 'Cân lại lượng chất xúc tác sau khi phản ứng phân hủy H₂O₂ kết thúc hoàn toàn thấy khối lượng chất xúc tác không thay đổi.',
        answer: 'BOTH',
        explanation: 'Mọi chất xúc tác (cả vô cơ MnO₂ lẫn enzyme sinh học) đều không bị tiêu hao sau phản ứng.',
      },
      {
        id: 'h2-f4',
        text: 'Phản ứng tạo ra hỗn hợp khí H₂ tinh khiết ở cả hai bình mà không hề có khí O₂ thoát ra.',
        answer: 'NEITHER',
        explanation: 'Phân hủy H₂O₂ luôn tạo H₂O và O₂, không tạo H₂ — bác bỏ cả hai mô tả.',
      },
    ],
  },
];

const EXPERIMENTS = [
  {
    id: 'catalase-temp',
    title: '1. Ảnh hưởng của Nhiệt độ đến hoạt tính Enzyme Catalase',
    variables: ['Nhiệt độ (10°C – 80°C)', 'Nồng độ H₂O₂', 'Độ pH dung dịch', 'Thể tích enzyme Catalase'],
    correctIndep: 'Nhiệt độ (10°C – 80°C)',
    depOptions: ['Thể tích khí O₂ sinh ra trong 60s', 'Màu sắc của dung dịch đồng sunfat', 'Khối lượng phân tử H₂O₂'],
    correctDep: 'Thể tích khí O₂ sinh ra trong 60s',
    controlOptions: [
      'Ống nghiệm chứa H₂O₂ + nước cất (không có Catalase)',
      'Ống nghiệm chứa Catalase + 100 mL ethanol tinh khiết',
      'Ống nghiệm đặt ở 0°C không có H₂O₂',
    ],
    correctControl: 'Ống nghiệm chứa H₂O₂ + nước cất (không có Catalase)',
  },
  {
    id: 'photo-light',
    title: '2. Ảnh hưởng của Cường độ ánh sáng đến tốc độ Quang hợp rong đuôi chó',
    variables: ['Khoảng cách đèn (Cường độ sáng)', 'Nồng độ NaHCO₃ (CO₂)', 'Nhiệt độ bể nước', 'Số nhánh rong đuôi chó'],
    correctIndep: 'Khoảng cách đèn (Cường độ sáng)',
    depOptions: ['Số bọt khí O₂ đếm được mỗi phút', 'Chiều cao bình thủy tinh', 'Độ pH ban đầu của nước máy'],
    correctDep: 'Số bọt khí O₂ đếm được mỗi phút',
    controlOptions: [
      'Bình đặt trong hộp tối hoàn toàn (cường độ sáng = 0)',
      'Bình không có cây rong và bật đèn 1000W',
      'Bình thay nước bằng dung dịch NaCl bão hòa',
    ],
    correctControl: 'Bình đặt trong hộp tối hoàn toàn (cường độ sáng = 0)',
  },
  {
    id: 'corrosion-ph',
    title: '3. Ảnh hưởng của pH đến tốc độ ăn mòn đinh sắt (Fe)',
    variables: ['Độ pH dung dịch (pH 2 – pH 10)', 'Nhiệt độ phòng', 'Diện tích bề mặt đinh sắt', 'Thời gian ngâm (7 ngày)'],
    correctIndep: 'Độ pH dung dịch (pH 2 – pH 10)',
    depOptions: ['Độ giảm khối lượng đinh sắt (Δm)', 'Thể tích bình đựng', 'Khối lượng mol nguyên tử Fe'],
    correctDep: 'Độ giảm khối lượng đinh sắt (Δm)',
    controlOptions: [
      'Đinh sắt đặt trong ống nghiệm chứa khí khô + chất hút ẩm CaO',
      'Đinh đồng ngâm trong dung dịch HCl đặc',
      'Đinh sắt ngâm trong nước biển đun sôi',
    ],
    correctControl: 'Đinh sắt đặt trong ống nghiệm chứa khí khô + chất hút ẩm CaO',
  },
  {
    id: 'osmosis-salt',
    title: '4. Ảnh hưởng của Nồng độ NaCl đến sự co nguyên sinh tế bào biểu bì hành',
    variables: ['Nồng độ dung dịch NaCl (0% – 10%)', 'Loại tế bào biểu bì hành tím', 'Thời gian ngâm (5 phút)', 'Nhiệt độ phòng'],
    correctIndep: 'Nồng độ dung dịch NaCl (0% – 10%)',
    depOptions: ['Tỉ lệ % tế bào bị co nguyên sinh dưới kính hiển vi', 'Chiều dài kính hiển vi', 'Màu sắc của muối NaCl rắn'],
    correctDep: 'Tỉ lệ % tế bào bị co nguyên sinh dưới kính hiển vi',
    controlOptions: [
      'Mẫu biểu bì ngâm trong nước cất 0% NaCl (hoặc dung dịch đẳng trương)',
      'Mẫu biểu bì đã luộc chín ở 100°C ngâm vào NaCl 10%',
      'Mẫu không đặt lên lam kính',
    ],
    correctControl: 'Mẫu biểu bì ngâm trong nước cất 0% NaCl (hoặc dung dịch đẳng trương)',
  },
];

const BUCKET_OPTIONS = [
  { id: 'GT1', label: 'Chỉ ủng hộ GT1' },
  { id: 'GT2', label: 'Chỉ ủng hộ GT2' },
  { id: 'BOTH', label: 'Ủng hộ cả hai' },
  { id: 'NEITHER', label: 'Bác bỏ cả hai' },
];

export default function TsaHypothesisConflictLab() {
  const [tab, setTab] = useState('conflict'); // 'conflict' | 'design'

  // Tab 1 states
  const [scenIdx, setScenIdx] = useState(0);
  const [factChoices, setFactChoices] = useState({});
  const [factChecked, setFactChecked] = useState(false);

  // Tab 2 states
  const [expIdx, setExpIdx] = useState(0);
  const [indepSelected, setIndepSelected] = useState([]);
  const [depSelected, setDepSelected] = useState('');
  const [ctrlSelected, setCtrlSelected] = useState('');
  const [designChecked, setDesignChecked] = useState(false);

  const scenario = CONFLICT_SCENARIOS[scenIdx] || CONFLICT_SCENARIOS[0];
  const exp = EXPERIMENTS[expIdx] || EXPERIMENTS[0];

  const toggleIndep = (v) => {
    setDesignChecked(false);
    setIndepSelected((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  };

  const multiIndepWarning = indepSelected.length > 1;
  const controlledVars = exp.variables.filter((v) => !indepSelected.includes(v));
  const isDesignAllCorrect =
    indepSelected.length === 1 &&
    indepSelected[0] === exp.correctIndep &&
    depSelected === exp.correctDep &&
    ctrlSelected === exp.correctControl;

  return (
    <div className="space-y-4">
      {/* Thử thách nhanh 30s */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Thử thách nhanh 30s:</strong> Ở Tab 1, phân loại chính xác 4 thẻ dữ kiện thực nghiệm mới cho GT1/GT2; ở Tab 2, thử chọn 2 Biến độc lập cùng lúc để kiểm chứng cảnh báo nguyên tắc <em>Ceteris paribus</em>!
        </div>
      </div>

      {/* Main 2 Tabs */}
      <div className="inline-flex p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        <button
          type="button"
          onClick={() => setTab('conflict')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
            tab === 'conflict' ? 'bg-[#F43F5E] text-white' : 'text-zinc-600 dark:text-[#8B949E]'
          }`}
        >
          <Swords className="w-3.5 h-3.5" /> Đấu trường Giả thuyết Xung đột
        </button>
        <button
          type="button"
          onClick={() => setTab('design')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
            tab === 'design' ? 'bg-[#06B6D4] text-white' : 'text-zinc-600 dark:text-[#8B949E]'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" /> Xưởng Thiết kế Thí nghiệm &amp; Đối chứng
        </button>
      </div>

      {tab === 'conflict' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CONFLICT_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setScenIdx(idx);
                  setFactChoices({});
                  setFactChecked(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  idx === scenIdx
                    ? 'bg-[#8B5CF6] text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>

          {/* 2-Column Compact Comparison Table */}
          <div className="grid md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/5 space-y-2">
              <div className="text-xs font-extrabold text-cyan-600 dark:text-cyan-300">
                {scenario.h1Title}
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs">
                {scenario.h1Keywords.map((kw, i) => (
                  <li key={i}>{kw}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
              <div className="text-xs font-extrabold text-rose-600 dark:text-rose-300">
                {scenario.h2Title}
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs">
                {scenario.h2Keywords.map((kw, i) => (
                  <li key={i}>{kw}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fact Classification Cards */}
          <div className="space-y-3">
            {scenario.facts.map((fact, idx) => {
              const chosen = factChoices[fact.id];
              const isRight = chosen === fact.answer;
              return (
                <div
                  key={fact.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-3"
                >
                  <div className="text-xs sm:text-sm font-semibold">
                    <span className="font-mono text-violet-500 mr-2">Dữ kiện {idx + 1}:</span>
                    {fact.text}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {BUCKET_OPTIONS.map((b) => {
                      const active = chosen === b.id;
                      let cls = 'border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]';
                      if (factChecked) {
                        if (b.id === fact.answer) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
                        else if (active) cls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';
                      } else if (active) {
                        cls = 'border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-300';
                      }
                      return (
                        <button
                          key={b.id}
                          type="button"
                          disabled={factChecked}
                          onClick={() => setFactChoices((prev) => ({ ...prev, [fact.id]: b.id }))}
                          className={`px-2.5 py-2 rounded-lg border text-xs font-bold cursor-pointer transition ${cls}`}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>
                  {factChecked && (
                    <div
                      className={`p-2.5 rounded-lg text-xs flex items-start gap-2 ${
                        isRight
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {isRight ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                      <span>{fact.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFactChecked(true)}
              className="px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer"
            >
              Chấm điểm phân loại
            </button>
            {factChecked && (
              <button
                type="button"
                onClick={() => {
                  setFactChoices({});
                  setFactChecked(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {EXPERIMENTS.map((e, idx) => (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  setExpIdx(idx);
                  setIndepSelected([]);
                  setDepSelected('');
                  setCtrlSelected('');
                  setDesignChecked(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  idx === expIdx
                    ? 'bg-[#06B6D4] text-white border-transparent'
                    : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
                }`}
              >
                {e.title}
              </button>
            ))}
          </div>

          {multiIndepWarning && (
            <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              Cảnh báo Ceteris paribus: Bạn đang thay đổi đồng thời {indepSelected.length} biến độc lập! Thí nghiệm chuẩn TSA chỉ được thay đổi DUY NHẤT 1 biến độc lập.
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {/* Step 1: Independent vs Controlled Variables */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-3">
              <div className="text-xs font-bold text-cyan-600 dark:text-cyan-300">
                1. Chọn DUY NHẤT 1 Biến độc lập (Các biến còn lại tự thành Biến kiểm soát):
              </div>
              <div className="space-y-1.5">
                {exp.variables.map((v) => {
                  const checked = indepSelected.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => toggleIndep(v)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                        checked
                          ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-200'
                          : 'border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]'
                      }`}
                    >
                      {checked ? '✓ [Biến độc lập] ' : '• '}
                      {v}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-[#8B949E]">
                <strong>Biến kiểm soát (giữ cố định):</strong> {controlledVars.join(', ') || 'Không còn'}
              </div>
            </div>

            {/* Step 2: Dependent & Negative Control */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-violet-600 dark:text-violet-300">
                  2. Chọn Biến phụ thuộc (Đại lượng đo đạc):
                </div>
                {exp.depOptions.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDesignChecked(false);
                      setDepSelected(d);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                      depSelected === d
                        ? 'border-violet-500 bg-violet-500/15 font-bold'
                        : 'border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
                <div className="text-xs font-bold text-rose-600 dark:text-rose-300">
                  3. Chọn Mẫu đối chứng âm chuẩn:
                </div>
                {exp.controlOptions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setDesignChecked(false);
                      setCtrlSelected(c);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                      ctrlSelected === c
                        ? 'border-rose-500 bg-rose-500/15 font-bold'
                        : 'border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={multiIndepWarning || indepSelected.length === 0 || !depSelected || !ctrlSelected}
            onClick={() => setDesignChecked(true)}
            className="px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Kiểm tra thiết kế thí nghiệm
          </button>

          {designChecked && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
                isDesignAllCorrect
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              {isDesignAllCorrect ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                {isDesignAllCorrect ? (
                  <strong>Thiết kế hoàn hảo chuẩn TSA!</strong>
                ) : (
                  <span>
                    <strong>Chưa chuẩn xác.</strong> Đáp án chuẩn: Biến độc lập ={' '}
                    <code>{exp.correctIndep}</code>; Biến phụ thuộc = <code>{exp.correctDep}</code>; Đối chứng âm ={' '}
                    <code>{exp.correctControl}</code>.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
