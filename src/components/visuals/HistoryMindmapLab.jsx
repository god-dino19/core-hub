import { useState } from 'react';
import { Columns2, FileSearch, Landmark } from 'lucide-react';

const TABS = [
  { id: 'timeline', label: '1. Thẻ nhớ trọng tâm 4 dòng', icon: Landmark },
  { id: 'compare', label: '2. Bảng đối chiếu song song', icon: Columns2 },
  { id: 'source', label: '3. Giải mã Tư liệu gốc', icon: FileSearch },
];

const MILESTONES = [
  {
    year: '1930',
    title: 'Thành lập Đảng Cộng sản Việt Nam',
    cause: 'Ba tổ chức cộng sản hoạt động riêng rẽ; yêu cầu thống nhất phong trào cách mạng.',
    event: 'Nguyễn Ái Quốc chủ trì Hội nghị hợp nhất tại Cửu Long (Hương Cảng, Trung Quốc).',
    result: 'Thông qua Chính cương vắn tắt, Sách lược vắn tắt (Cương lĩnh chính trị đầu tiên).',
    meaning: 'Là BƯỚC NGOẶT vĩ đại trong lịch sử cách mạng Việt Nam, chấm dứt khủng hoảng đường lối.',
  },
  {
    year: '1945',
    title: 'Cách mạng tháng Tám thành công',
    cause: 'Nhật đầu hàng Đồng minh (8/1945), tạo thời cơ "ngàn năm có một".',
    event: 'Tổng khởi nghĩa giành chính quyền trong cả nước chỉ trong 15 ngày (14–28/8/1945).',
    result: 'Ngày 2/9/1945, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước VNDCCH.',
    meaning: 'Là BƯỚC NGOẶT lịch sử mở ra kỉ nguyên độc lập, tự do cho dân tộc Việt Nam.',
  },
  {
    year: '1950',
    title: 'Chiến dịch Biên giới Thu – Đông',
    cause: 'Phá thế bao vây của thực dân Pháp, khai thông đường liên lạc quốc tế.',
    event: 'Quân ta chủ động tiến công cụm cứ điểm Đông Khê, đánh tan viện binh Pháp trên đường số 4.',
    result: 'Giải phóng tuyến biên giới Việt – Trung từ Cao Bằng đến Đình Lập.',
    meaning: 'MỞ ĐẦU bước chuyển từ thế phòng ngự sang giành quyền chủ động trên chiến trường chính Bắc Bộ.',
  },
  {
    year: '1954',
    title: 'Chiến thắng Điện Biên Phủ',
    cause: 'Đập tan kế hoạch Nava và tập đoàn cứ điểm mạnh nhất Đông Dương của Pháp.',
    event: '56 ngày đêm "khoét núi, ngủ hầm" qua 3 đợt tiến công (13/3 – 7/5/1954).',
    result: 'Bắt sống tướng Đờ Cát, tiêu diệt và bắt sống hơn 16.200 quân địch.',
    meaning: 'Thắng lợi QUYẾT ĐỊNH buộc Pháp kí Hiệp định Giơ-ne-vơ, kết thúc 9 năm kháng chiến.',
  },
  {
    year: '1973',
    title: 'Hiệp định Pa-ri về Việt Nam',
    cause: 'Thắng lợi quân sự "Điện Biên Phủ trên không" (12/1972) buộc Mĩ quay lại bàn đàm phán.',
    event: 'Kí kết ngày 27/1/1973 tại Pa-ri giữa 4 bên tham gia.',
    result: 'Mĩ cam kết tôn trọng độc lập, chủ quyền và rút hết quân đội khỏi miền Nam.',
    meaning: 'Tạo thời cơ QUYẾT ĐỊNH hoàn thành mục tiêu "đánh cho Mĩ cút", tiến tới "đánh cho ngụy nhào".',
  },
  {
    year: '1975',
    title: 'Đại thắng mùa Xuân 1975',
    cause: 'So sánh lực lượng thay đổi có lợi cho ta sau Hiệp định Pa-ri.',
    event: '3 chiến dịch lớn: Tây Nguyên (MỞ ĐẦU) → Huế – Đà Nẵng → Hồ Chí Minh (QUYẾT ĐỊNH).',
    result: '11h30 ngày 30/4/1975, giải phóng hoàn toàn miền Nam.',
    meaning: 'Kết thúc 21 năm chống Mĩ, mở ra kỉ nguyên đất nước hòa bình, thống nhất, đi lên CNXH.',
  },
  {
    year: '1986',
    title: 'Đường lối Đổi mới (Đại hội VI)',
    cause: 'Đất nước khủng hoảng kinh tế – xã hội nghiêm trọng do cơ chế bao cấp.',
    event: 'Tháng 12/1986, Đảng đề ra đường lối Đổi mới toàn diện, trọng tâm là Đổi mới kinh tế.',
    result: 'Chuyển sang kinh tế hàng hóa nhiều thành phần, xóa bỏ bao cấp.',
    meaning: 'BƯỚC NGOẶT đưa Việt Nam thoát khủng hoảng, hội nhập sâu rộng với thế giới.',
  },
];

const COMPARE_ITEMS = [
  { id: 'vb47', name: 'Chiến dịch Việt Bắc (1947)', type: 'Phản công', target: 'Phá cuộc tiến công mùa đông của Pháp', role: 'Bảo toàn cơ quan đầu não kháng chiến; buộc Pháp chuyển sang đánh lâu dài.' },
  { id: 'bg50', name: 'Chiến dịch Biên giới (1950)', type: 'Tiến công chủ động', target: 'Khai thông biên giới Việt – Trung', role: 'Giành quyền chủ động chiến lược trên chiến trường chính Bắc Bộ.' },
  { id: 'dbp54', name: 'Chiến dịch Điện Biên Phủ (1954)', type: 'Tiến công quyết chiến', target: 'Đập tan kế hoạch Nava', role: 'Thắng lợi quân sự quyết định, chấm dứt chiến tranh Đông Dương.' },
  { id: 'gionevo', name: 'Hiệp định Giơ-ne-vơ (1954)', type: 'Văn kiện quốc tế đa phương', target: 'Kết thúc chiến tranh của Pháp', role: 'Công nhận độc lập nhưng đất nước tạm chia cắt ở vĩ tuyến 17.' },
  { id: 'pari', name: 'Hiệp định Pa-ri (1973)', type: 'Thỏa thuận 4 bên (VN – Mĩ)', target: 'Chấm dứt chiến tranh của Mĩ', role: 'Mĩ rút hết quân viễn chinh; lực lượng cách mạng ở lại miền Nam.' },
];

export default function HistoryMindmapLab() {
  const [tab, setTab] = useState('timeline');
  const [msIdx, setMsIdx] = useState(0);
  const [cmpA, setCmpA] = useState('bg50');
  const [cmpB, setCmpB] = useState('dbp54');
  const [hlDate, setHlDate] = useState(true);
  const [hlActor, setHlActor] = useState(true);
  const [hlNature, setHlNature] = useState(true);

  const curMs = MILESTONES[msIdx];
  const itemA = COMPARE_ITEMS.find((i) => i.id === cmpA) || COMPARE_ITEMS[0];
  const itemB = COMPARE_ITEMS.find((i) => i.id === cmpB) || COMPARE_ITEMS[1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'hsa-gradient text-white shadow-md shadow-cyan-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: TIMELINE 4-LINE CARDS === */}
      {tab === 'timeline' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {MILESTONES.map((m, idx) => (
              <button
                key={m.year}
                type="button"
                onClick={() => setMsIdx(idx)}
                className={`px-3 py-1.5 rounded-xl font-mono font-bold cursor-pointer ${
                  msIdx === idx
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                    : 'bg-slate-900/70 text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {m.year}
              </button>
            ))}
          </div>

          <div className="bento-card p-4 space-y-2.5">
            <div className="text-sm font-extrabold text-white">
              [{curMs.year}] {curMs.title}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <span className="font-bold text-cyan-300">1. Nguyên nhân: </span>
                <span className="text-slate-200">{curMs.cause}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <span className="font-bold text-violet-300">2. Diễn biến: </span>
                <span className="text-slate-200">{curMs.event}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <span className="font-bold text-emerald-300">3. Kết quả: </span>
                <span className="text-slate-200">{curMs.result}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <span className="font-bold text-amber-300">4. Ý nghĩa khóa điểm: </span>
                <span className="text-amber-100">{curMs.meaning}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: SIDE-BY-SIDE COMPARISON === */}
      {tab === 'compare' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={cmpA}
              onChange={(e) => setCmpA(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/40 text-cyan-200 font-semibold"
            >
              {COMPARE_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  Đối tượng A: {it.name}
                </option>
              ))}
            </select>
            <select
              value={cmpB}
              onChange={(e) => setCmpB(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-500/40 text-pink-200 font-semibold"
            >
              {COMPARE_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  Đối tượng B: {it.name}
                </option>
              ))}
            </select>
          </div>
          <div className="bento-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/90 border-b border-white/10 text-slate-300">
                  <th className="p-3 w-1/4">Tiêu chí</th>
                  <th className="p-3 text-cyan-300">{itemA.name}</th>
                  <th className="p-3 text-pink-300">{itemB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                <tr>
                  <td className="p-3 font-semibold text-slate-400">Tính chất / Hình thái</td>
                  <td className="p-3">{itemA.type}</td>
                  <td className="p-3">{itemB.type}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">Mục tiêu trực tiếp</td>
                  <td className="p-3">{itemA.target}</td>
                  <td className="p-3">{itemB.target}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-400">Vai trò lịch sử</td>
                  <td className="p-3">{itemA.role}</td>
                  <td className="p-3">{itemB.role}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* === TAB 3: SOURCE DOCUMENT DECODER === */}
      {tab === 'source' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHlDate((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                hlDate ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              Niên đại
            </button>
            <button
              type="button"
              onClick={() => setHlActor((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                hlActor ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              Chủ thể
            </button>
            <button
              type="button"
              onClick={() => setHlNature((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                hlNature ? 'bg-pink-500/25 text-pink-200 border border-pink-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              Tính chất / Quyết tâm
            </button>
          </div>
          <div className="bento-card p-4 text-sm text-slate-200 leading-relaxed space-y-2">
            <div className="text-xs font-mono text-slate-400">Trích Lời kêu gọi toàn quốc kháng chiến:</div>
            <p>
              &quot;Hỡi đồng bào toàn quốc! Chúng ta muốn hòa bình, chúng ta phải nhân nhượng. Nhưng chúng ta càng nhân nhượng,{' '}
              <span className={hlActor ? 'bg-cyan-500/25 text-cyan-200 px-1 rounded font-semibold' : ''}>
                thực dân Pháp
              </span>{' '}
              càng lấn tới, vì chúng quyết tâm cướp nước ta lần nữa! Không! Chúng ta{' '}
              <span className={hlNature ? 'bg-pink-500/25 text-pink-200 px-1 rounded font-semibold' : ''}>
                thà hi sinh tất cả, chứ nhất định không chịu mất nước, nhất định không chịu làm nô lệ
              </span>
              .&quot; —{' '}
              <span className={hlActor ? 'bg-cyan-500/25 text-cyan-200 px-1 rounded font-semibold' : ''}>
                Chủ tịch Hồ Chí Minh
              </span>{' '}
              (
              <span className={hlDate ? 'bg-amber-500/25 text-amber-200 px-1 rounded font-bold' : ''}>
                19/12/1946
              </span>
              ).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
