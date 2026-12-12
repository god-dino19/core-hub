import { useState } from 'react';
import { BookOpenText, CheckSquare, FileText, RefreshCw, Scissors } from 'lucide-react';

const TABS = [
  { id: 'outline', label: '1. Dàn ý khung THPT', icon: FileText },
  { id: 'hsa_grammar', label: '2. Cắt tỉa Chủ–Vị & Hán Việt', icon: Scissors },
  { id: 'tsa_scan', label: '3. Máy quét Đọc hiểu TSA', icon: BookOpenText },
];

const OUTLINES = {
  doc_hieu: {
    title: 'Đọc hiểu 4 câu (ngoài SGK)',
    steps: [
      'Câu 1–2 (Nhận biết): Trả lời trực diện, trích nguyên văn từ khóa/biện pháp tu từ trong ngữ liệu, không diễn giải lan man.',
      'Câu 3 (Thông hiểu): Nêu tác dụng 2 tầng = Tác dụng nghệ thuật (gợi hình, gợi cảm, nhịp điệu) + Tác dụng nội dung (nhấn mạnh thông điệp/tư tưởng).',
      'Câu 4 (Vận dụng): Nêu quan điểm (Đồng tình / Không đồng tình) + Lý giải 2–3 ý ngắn gọn gắn với thực tiễn người trẻ.',
    ],
    formula: 'Câu chủ đề ăn điểm: "Thông qua [biện pháp/chi tiết], tác giả đã khắc họa sâu sắc [nội dung], qua đó gửi gắm thông điệp về [giá trị nhân văn]."',
  },
  nlxh: {
    title: 'Đoạn / Bài Nghị luận Xã hội (200–600 chữ)',
    steps: [
      'Mở bài / Câu mở đoạn: Dẫn dắt trực tiếp vào vấn đề nghị luận + khẳng định tính cấp thiết.',
      'Thân bài (4 tầng): Giải thích khái niệm (2 dòng) → Phân tích biểu hiện & ý nghĩa (2 luận điểm) → Dẫn chứng thực tế ngắn gọn, xác thực → Bàn luận mở rộng / Phản đề.',
      'Kết bài: Khẳng định lại vấn đề + Liên hệ nhận thức và hành động của bản thân.',
    ],
    formula: 'Câu chủ đề luận điểm: "[Vấn đề X] không chỉ là [giá trị cá nhân] mà còn là nền tảng thúc đẩy [giá trị cộng đồng] trong bối cảnh hiện đại."',
  },
  nlvh_tho: {
    title: 'Nghị luận Văn học — Thơ (ngoài SGK)',
    steps: [
      'Mở bài: Giới thiệu tác giả, tác phẩm (nêu vị trí đoạn trích) + nhận định khái quát về cảm xúc chủ đạo.',
      'Thân bài: Tách theo mạch cảm xúc / khổ thơ → Phân tích hình ảnh, vần nhịp, từ ngữ đắt giá → Đánh giá nét đặc sắc nghệ thuật thơ.',
      'Kết bài: Khái quát giá trị thẩm mỹ & sức sống của thi phẩm.',
    ],
    formula: 'Câu chủ đề khổ thơ: "Ở khổ thơ [n], giọng thơ [trầm lắng/thiết tha] kết hợp cùng hình ảnh [X] đã mở ra thế giới nội tâm [Y] của chủ thể trữ tình."',
  },
  nlvh_truyen: {
    title: 'Nghị luận Văn học — Truyện / Kí (ngoài SGK)',
    steps: [
      'Mở bài: Giới thiệu tác phẩm, nhân vật hoặc tình huống truyện trung tâm.',
      'Thân bài: Phân tích tình huống truyện → Diễn biến tâm lí / hành động nhân vật → Nghệ thuật trần thuật (ngôi kể, điểm nhìn, chi tiết đắt).',
      'Kết bài: Đánh giá thông điệp nhân sinh & tài năng xây dựng nhân vật của tác giả.',
    ],
    formula: 'Câu chủ đề nhân vật: "Đặt nhân vật [A] vào tình huống [X], nhà văn đã làm nổi bật vẻ đẹp [phẩm chất] qua chi tiết giàu sức ám ảnh [Y]."',
  },
};

const GRAMMAR_SENTENCES = [
  {
    id: 1,
    prep: 'Qua tác phẩm "Tắt đèn" của Ngô Tất Tố,',
    rest: 'đã phản ánh sâu sắc nỗi khổ của người nông dân.',
    error: 'Thiếu chủ ngữ do cụm giới từ "Qua..." biến chủ ngữ thành trạng ngữ.',
    fix: 'Tác phẩm "Tắt đèn" của Ngô Tất Tố đã phản ánh sâu sắc nỗi khổ của người nông dân.',
  },
  {
    id: 2,
    prep: 'Với tinh thần ham học hỏi và nỗ lực không ngừng,',
    rest: 'giúp bạn trẻ vượt qua mọi thử thách.',
    error: 'Thiếu chủ ngữ (cụm "Với..." là trạng ngữ, phía sau chỉ có vị ngữ "giúp...").',
    fix: 'Tinh thần ham học hỏi và nỗ lực không ngừng giúp bạn trẻ vượt qua mọi thử thách.',
  },
  {
    id: 3,
    prep: 'Bằng những chứng cứ khoa học thuyết phục,',
    rest: 'cho thấy biến đổi khí hậu đang tăng tốc.',
    error: 'Cụm giới từ "Bằng..." che mất chủ ngữ, thiếu chủ thể thực hiện hành động "cho thấy".',
    fix: 'Bằng những chứng cứ khoa học thuyết phục, các nhà nghiên cứu cho thấy biến đổi khí hậu đang tăng tốc.',
  },
  {
    id: 4,
    prep: 'Trong bối cảnh chuyển đổi số mạnh mẽ hiện nay,',
    rest: 'đòi hỏi sinh viên phải làm chủ công nghệ AI.',
    error: 'Thiếu chủ ngữ sau trạng ngữ "Trong bối cảnh...".',
    fix: 'Bối cảnh chuyển đổi số mạnh mẽ hiện nay đòi hỏi sinh viên phải làm chủ công nghệ AI.',
  },
];

const HAN_VIET_CARDS = [
  { pair: 'Bàng quan ↔ Bàng quang', diff: 'Bàng quan = đứng ngoài nhìn, thờ ơ; Bàng quang = bộ phận cơ thể (bọng đái).' },
  { pair: 'Yếu điểm ↔ Điểm yếu', diff: 'Yếu điểm = điểm quan trọng, cốt lõi; Điểm yếu = nhược điểm, chỗ kém.' },
  { pair: 'Tri thức ↔ Trí thức', diff: 'Tri thức = kiến thức, sự hiểu biết; Trí thức = tầng lớp lao động trí óc.' },
  { pair: 'Tức thời ↔ Tức khắc', diff: 'Tức thời = ngay lúc đó (tính từ); Tức khắc = ngay lập tức (phó từ).' },
  { pair: 'Khắc nghiệt ↔ Khắc khổ', diff: 'Khắc nghiệt = dữ dội, tàn nhẫn; Khắc khổ = chịu đựng gian khổ, đạm bạc.' },
  { pair: 'Cố hữu ↔ Cố chấp', diff: 'Cố hữu = vốn có từ lâu; Cố chấp = bảo thủ, không chịu tiếp thu.' },
];

export default function LiteratureOutlineLab() {
  const [tab, setTab] = useState('outline');
  const [outlineKey, setOutlineKey] = useState('doc_hieu');
  const [sentIdx, setSentIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const [hlTopic, setHlTopic] = useState(true);
  const [hlConnector, setHlConnector] = useState(true);
  const [hlTrap, setHlTrap] = useState(true);

  const curOutline = OUTLINES[outlineKey];
  const curSent = GRAMMAR_SENTENCES[sentIdx];
  const curCard = HAN_VIET_CARDS[cardIdx];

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
                  ? 'prism-gradient text-white shadow-md shadow-violet-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: OUTLINE BUILDER === */}
      {tab === 'outline' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {Object.entries(OUTLINES).map(([k, val]) => (
              <button
                key={k}
                type="button"
                onClick={() => setOutlineKey(k)}
                className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                  outlineKey === k
                    ? 'bg-violet-500/25 text-violet-200 border border-violet-400/50'
                    : 'bg-slate-900/70 text-slate-400 border border-white/10'
                }`}
              >
                {val.title}
              </button>
            ))}
          </div>
          <div className="bento-card p-4 space-y-2.5">
            <div className="font-bold text-sm text-white">{curOutline.title}</div>
            <div className="space-y-2">
              {curOutline.steps.map((st, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-200 leading-relaxed">
                  {st}
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 leading-relaxed">
              {curOutline.formula}
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: HSA GRAMMAR & HAN VIET === */}
      {tab === 'hsa_grammar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
          <div className="lg:col-span-7 bento-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-pink-300">Công cụ &quot;Cắt tỉa Chủ – Vị&quot; phát hiện lỗi câu đơn</span>
              <div className="flex gap-1.5">
                {GRAMMAR_SENTENCES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSentIdx(idx)}
                    className={`px-2 py-0.5 rounded-lg font-mono cursor-pointer ${
                      sentIdx === idx
                        ? 'bg-pink-500/25 text-pink-200 border border-pink-400/50'
                        : 'bg-slate-900 text-slate-400 border border-white/10'
                    }`}
                  >
                    Mẫu {s.id}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-sm leading-relaxed">
              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 border border-rose-500/40 mr-1.5">
                [Trạng ngữ giới từ] {curSent.prep}
              </span>
              <span className="text-amber-200 underline decoration-dashed">{curSent.rest}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200">
              <strong>Bắt lỗi:</strong> {curSent.error}
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200">
              <strong>Cách sửa chuẩn:</strong> {curSent.fix}
            </div>
          </div>

          <div className="lg:col-span-5 bento-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300">Thẻ lật Hán Việt dễ nhầm</span>
              <button
                type="button"
                onClick={() => {
                  setCardIdx((prev) => (prev + 1) % HAN_VIET_CARDS.length);
                  setCardFlipped(false);
                }}
                className="text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Thẻ tiếp ({cardIdx + 1}/{HAN_VIET_CARDS.length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCardFlipped((f) => !f)}
              className="w-full min-h-[120px] p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex flex-col items-center justify-center text-center cursor-pointer hover:border-cyan-400 transition-all"
            >
              {!cardFlipped ? (
                <>
                  <div className="text-base font-extrabold text-white">{curCard.pair}</div>
                  <div className="text-[11px] text-slate-400 mt-2">Nhấn để lật xem nghĩa phân biệt</div>
                </>
              ) : (
                <div className="text-xs text-cyan-200 leading-relaxed">{curCard.diff}</div>
              )}
            </button>
          </div>
        </div>
      )}

      {/* === TAB 3: TSA READING SCANNER === */}
      {tab === 'tsa_scan' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHlTopic((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer ${
                hlTopic ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" /> Câu chủ đề đầu đoạn
            </button>
            <button
              type="button"
              onClick={() => setHlConnector((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer ${
                hlConnector ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" /> Từ nối nhân – quả / đối lập
            </button>
            <button
              type="button"
              onClick={() => setHlTrap((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer ${
                hlTrap ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50' : 'bg-slate-900 text-slate-400'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" /> Bẫy All-or-Nothing
            </button>
          </div>

          <div className="bento-card p-4 leading-relaxed text-sm text-slate-200 space-y-2.5">
            <p>
              <span className={hlTopic ? 'bg-cyan-500/25 text-cyan-200 px-1 rounded' : ''}>
                Chuyển đổi năng lượng tái tạo đang tái định hình lưới điện toàn cầu theo hướng phân tán.
              </span>{' '}
              <span className={hlConnector ? 'bg-amber-500/25 text-amber-200 px-1 rounded font-semibold' : ''}>
                Tuy nhiên,
              </span>{' '}
              tính gián đoạn của điện gió và điện mặt trời tạo áp lực lớn lên hệ thống lưu trữ.{' '}
              <span className={hlConnector ? 'bg-amber-500/25 text-amber-200 px-1 rounded font-semibold' : ''}>
                Do đó,
              </span>{' '}
              pin lưu trữ quy mô lớn và lưới điện thông minh trở thành mắt xích bắt buộc.
            </p>
            <p className="text-xs text-slate-400 border-t border-white/10 pt-2">
              <strong>Ví dụ phương án bẫy TSA:</strong> &quot;Điện mặt trời{' '}
              <span className={hlTrap ? 'bg-rose-500/30 text-rose-200 px-1 rounded font-bold' : ''}>
                luôn luôn
              </span>{' '}
              thay thế{' '}
              <span className={hlTrap ? 'bg-rose-500/30 text-rose-200 px-1 rounded font-bold' : ''}>
                hoàn toàn
              </span>{' '}
              nhiệt điện tại{' '}
              <span className={hlTrap ? 'bg-rose-500/30 text-rose-200 px-1 rounded font-bold' : ''}>
                mọi
              </span>{' '}
              quốc gia.&quot; ⇒ Sai vì vi phạm bẫy tuyệt đối hóa <em>All-or-Nothing</em>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
