import { useState, useEffect } from 'react';
import { Timer, Play, RotateCcw, Search, Zap, Filter, CheckCircle2, XCircle } from 'lucide-react';

const SAMPLE_PASSAGE = `Trong kỷ nguyên dữ liệu lớn, trí tuệ nhân tạo (AI) không chỉ tự động hóa các tác vụ lặp lại mà còn thay đổi cách con người ra quyết định trong y tế, giáo dục và quy hoạch đô thị. Tuy nhiên, nghịch lý lớn nhất của mô hình học sâu hiện đại là "hộp đen thuật toán": độ chính xác dự báo càng cao thì khả năng giải thích nguyên nhân bên trong càng mờ nhạt. Khi một hệ thống chẩn đoán hình ảnh đưa ra kết luận sai lệch do tập dữ liệu huấn luyện thiếu cân bằng vùng miền, bác sĩ khó lòng truy vết được điểm gãy logic nếu thiếu công cụ AI giải thích được (Explainable AI – XAI).

Vì vậy, xu hướng nghiên cứu giai đoạn 2025–2030 tập trung vào việc kết hợp tri thức chuyên ngành với mô hình thống kê. Thay vì chỉ tối ưu điểm số trên tập kiểm thử, các kỹ sư phải kiểm định tính công bằng, độ bền vững trước nhiễu và mức tiêu thụ năng lượng tính toán. Ở góc độ người học, năng lực đọc hiểu văn bản khoa học không nằm ở việc thuộc lòng định nghĩa, mà ở khả năng tách nhanh luận điểm chính, nhận diện bằng chứng thực nghiệm và phát hiện giới hạn của lập luận.`;

const HAN_VIET_TRAPS = [
  { pair: 'Cứu cánh', detail: 'Mục đích cuối cùng (cứu = rốt cuộc, cánh = cuối cùng). KHÔNG phải "phao cứu sinh".' },
  { pair: 'Yếu điểm vs Điểm yếu', detail: 'Yếu điểm: Điểm trọng yếu, quan trọng nhất. Điểm yếu: Nhược điểm, chỗ kém.' },
  { pair: 'Bàng quan vs Bàng quang', detail: 'Bàng quan: Đứng ngoài nhìn, thờ ơ. Bàng quang: Cơ quan chứa nước tiểu.' },
  { pair: 'Đề bạt vs Đề đạt', detail: 'Đề bạt: Cất nhắc lên chức vụ cao hơn. Đề đạt: Trình bày nguyện vọng lên cấp trên.' },
  { pair: 'Xán lạn (không viết "sáng lạng")', detail: 'Xán (sáng rực) + Lạn (rực rỡ) = tươi sáng, rực rỡ.' },
  { pair: 'Vô hình trung (không viết "vô hình chung")', detail: 'Trong cái vô hình, tự nhiên dẫn đến kết quả không cố ý.' },
  { pair: 'Tựu trung (không viết "tựu chung")', detail: 'Tựu (gom về) + Trung (ở trong) = tóm lại, quy lại cái chính.' },
  { pair: 'Khuyến mại vs Khuyến mãi', detail: 'Mại = BÁN (thưởng đại lý bán hàng). Mãi = MUA (giảm giá kích thích người mua).' },
  { pair: 'Tham quan (không viết "thăm quan")', detail: 'Tham (tham gia) + Quan (xem xét) = đến tận nơi xem xét, học hỏi.' },
  { pair: 'Độc giả (không viết "đọc giả")', detail: 'Độc (đọc) + Giả (người) = người đọc sách báo.' },
  { pair: 'Chín muồi (không viết "chín mùi")', detail: 'Đạt đến độ phát triển hoàn hảo nhất.' },
  { pair: 'Trau dồi (không viết "trao dồi")', detail: 'Rèn luyện, làm cho phẩm chất/kiến thức tốt đẹp hơn.' },
  { pair: 'Chí mạng (không viết "trí mạng")', detail: 'Chí = cực độ, đến tận. Đòn đánh gây nguy hiểm đến tính mạng.' },
  { pair: 'Mặc nhiên', detail: 'Đương nhiên, tự nhiên như vậy mà không cần bàn cãi (không phải "im lặng").' },
  { pair: 'Sáp nhập (không viết "xác nhập")', detail: 'Sáp = ghép lại, gộp hai đơn vị thành một.' },
  { pair: 'Chẩn đoán (không viết "chuẩn đoán")', detail: 'Chẩn = xem xét bệnh trạng để kết luận.' },
  { pair: 'Xuất sắc (không viết "sắc" sai)', detail: 'Vượt trội hẳn lên trên mức bình thường.' },
  { pair: 'Bổ sung (không viết "bổ xung")', detail: 'Thêm vào cho đủ.' },
  { pair: 'Khắc phục (không viết "khắc phục" nhầm nghĩa)', detail: 'Vượt qua khó khăn, sửa chữa thiếu sót.' },
  { pair: 'Tiên lượng', detail: 'Dự đoán trước chiều hướng phát triển của bệnh hoặc sự việc.' },
  { pair: 'Phong phanh (không viết "phong thanh")', detail: 'Nghe thoáng qua chưa rõ thực hư (tiếng gió thổi nhẹ).' },
  { pair: 'Vãng lai', detail: 'Đi lại, qua lại thường xuyên (bệnh nhân vãng lai).' },
  { pair: 'Cố hữu', detail: 'Vốn có từ lâu đời, ăn sâu khó đổi.' },
  { pair: 'Tương đồng vs Tương cận', detail: 'Tương đồng: Giống nhau (cơ chế Ẩn dụ). Tương cận: Gần gũi đi liền nhau (cơ chế Hoán dụ).' },
  { pair: 'Hàm ẩn', detail: 'Ý nghĩa ẩn kín bên trong câu chữ, không nói thẳng.' },
  { pair: 'Phác thảo (không viết "phát thảo")', detail: 'Vẽ hoặc trình bày những nét sơ bộ ban đầu.' },
  { pair: 'Thâm căn cố đế', detail: 'Rễ sâu gốc bền, tồn tại lâu đời rất khó xóa bỏ.' },
  { pair: 'Bất khả kháng', detail: 'Không thể chống đỡ hoặc ngăn cản nổi.' },
  { pair: 'Vô tiền khoáng hậu', detail: 'Trước chưa từng có, sau cũng khó có (độc nhất).' },
  { pair: 'Hữu danh vô thực', detail: 'Có tiếng tăm bên ngoài nhưng thực chất bên trong rỗng.' },
  { pair: 'Dĩ hòa vi quý', detail: 'Lấy sự hòa thuận làm điều quý giá nhất.' },
  { pair: 'Hoài niệm', detail: 'Nhớ nhung, trân trọng những giá trị quá khứ.' },
  { pair: 'Căn cước (văn hóa)', detail: 'Dấu ấn bản sắc riêng giúp nhận diện một cộng đồng/đô thị.' },
  { pair: 'Nhân sinh quan', detail: 'Cách nhìn nhận, đánh giá về cuộc đời và lẽ sống.' },
  { pair: 'Thế giới quan', detail: 'Hệ thống quan điểm tổng quát về thế giới xung quanh.' },
  { pair: 'Quy chiếu', detail: 'Chiếu về, chỉ rõ đối tượng mà đại từ thay thế.' },
  { pair: 'Khiếm thính', detail: 'Giảm khả năng nghe (từ Hán Việt nhã ngữ, trang trọng).' },
  { pair: 'Luân canh vs Luân chuyển', detail: 'Luân canh: Trồng xen vụ cây trồng. Luân chuyển: Điều động nhân sự, dòng vốn.' },
  { pair: 'Tình thái từ', detail: 'Hư từ đứng cuối câu (với, mà, cơ, nhé...) biểu thị sắc thái cảm xúc/nghi vấn.' },
  { pair: 'Khánh thành (không viết "kháng thành")', detail: 'Làm lễ mừng hoàn thành công trình xây dựng.' },
  { pair: 'Thừa nhận vs Công nhận', detail: 'Thừa nhận: Chấp nhận sự thật/lỗi. Công nhận: Xác nhận chính thức có giá trị.' },
];

const QUIZ_QUESTIONS = [
  {
    q: 'Câu nào dùng ĐÚNG nghĩa từ "yếu điểm"?',
    opts: [
      'Thiếu kiên trì là yếu điểm lớn nhất của bạn ấy.',
      'Chúng ta cần nắm chắc những yếu điểm của bản kế hoạch.',
      'Điểm yếu và yếu điểm có nghĩa hoàn toàn giống nhau.',
      'Hãy khắc phục các yếu điểm để tiến bộ hơn.',
    ],
    ans: 1,
    exp: '"Yếu" = trọng yếu; yếu điểm là điểm quan trọng nhất, không phải nhược điểm.',
  },
  {
    q: 'Chọn từ viết ĐÚNG chính tả chuẩn Tiếng Việt:',
    opts: ['Vô hình chung', 'Sáng lạng', 'Tựu trung', 'Thăm quan bảo tàng'],
    ans: 2,
    exp: 'Viết đúng: "tựu trung", "vô hình trung", "xán lạn", "tham quan".',
  },
  {
    q: '[Phễu 3 tầng] Từ nào KHÔNG cùng nhóm với các từ còn lại?',
    opts: ['Học viện', 'Bạch mã', 'Góa phụ', 'Nhập gia'],
    ans: 3,
    exp: 'Tầng 1 (Cấu tạo Hán Việt): Học viện, Bạch mã, Góa phụ là Phụ trước – Chính sau; Nhập gia là Chính (động từ) trước – Phụ sau.',
  },
  {
    q: '[Phễu 3 tầng] Từ nào KHÔNG cùng nhóm với các từ còn lại?',
    opts: ['Cảm hàn', 'Cảm mạo', 'Cảm nghiệm', 'Cảm nhiễm'],
    ans: 2,
    exp: 'Tầng 3 (Trường nghĩa): Cảm hàn, Cảm mạo, Cảm nhiễm thuộc y học bệnh lý; Cảm nghiệm thuộc tâm lý – nhận thức.',
  },
  {
    q: '[Phễu 3 tầng] Từ nào KHÔNG cùng sắc thái trong dãy sau?',
    opts: ['Lãng tai', 'Khiếm thính', 'Điếc', 'Nghễnh ngãng'],
    ans: 1,
    exp: 'Khiếm thính là từ Hán Việt mang sắc thái nhã ngữ trang trọng, 3 từ còn lại là thuần Việt khẩu ngữ.',
  },
  {
    q: 'Chọn cặp từ phân biệt ĐÚNG giữa "Đề bạt" và "Đề đạt":',
    opts: [
      'Đề bạt nguyện vọng lên cấp trên; Đề đạt cán bộ lên chức.',
      'Đề bạt cán bộ lên chức vụ cao hơn; Đề đạt nguyện vọng lên cấp trên.',
      'Cả hai đều có nghĩa là nộp đơn xin nghỉ phép.',
      'Đề bạt là từ thuần Việt, Đề đạt là từ Hán Việt.',
    ],
    ans: 1,
    exp: 'Đề bạt = cất nhắc chức vụ; Đề đạt = trình bày ý kiến, nguyện vọng.',
  },
];

export default function LiteratureSkimmingTool() {
  const [tab, setTab] = useState('arena'); // 'arena' | 'funnel' | 'skimming'
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [running, setRunning] = useState(false);
  const [finishedTime, setFinishedTime] = useState(null);
  const [query, setQuery] = useState('');

  // Quiz 15s state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSec, setQuizSec] = useState(15);
  const [quizActive, setQuizActive] = useState(false);
  const [chosenOpt, setChosenOpt] = useState(null);
  const [score, setScore] = useState(0);

  const wordCount = SAMPLE_PASSAGE.trim().split(/\s+/).length;

  useEffect(() => {
    if (!running || secondsLeft <= 0) return undefined;
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running, secondsLeft]);

  useEffect(() => {
    if (!quizActive || chosenOpt !== null || quizSec <= 0) return undefined;
    const t = setInterval(() => setQuizSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [quizActive, chosenOpt, quizSec]);

  const handleFinishRead = () => {
    setRunning(false);
    setFinishedTime(Math.max(1, 90 - secondsLeft));
  };

  const wpm = finishedTime ? Math.round((wordCount / finishedTime) * 60) : null;
  const currentQuiz = QUIZ_QUESTIONS[quizIdx];

  const handleSelectQuiz = (idx) => {
    if (chosenOpt !== null) return;
    setChosenOpt(idx);
    if (idx === currentQuiz.ans) setScore((s) => s + 1);
  };

  const handleNextQuiz = () => {
    setQuizIdx((i) => (i + 1) % QUIZ_QUESTIONS.length);
    setChosenOpt(null);
    setQuizSec(15);
    setQuizActive(true);
  };

  const filteredTraps = HAN_VIET_TRAPS.filter(
    (t) =>
      t.pair.toLowerCase().includes(query.toLowerCase()) ||
      t.detail.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Mode Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setTab('arena')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            tab === 'arena' ? 'prism-gradient text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Đấu trường Hán Việt 15s ({HAN_VIET_TRAPS.length} cặp)
        </button>
        <button
          type="button"
          onClick={() => setTab('funnel')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            tab === 'funnel' ? 'hsa-gradient text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Phễu 3 Tầng Tìm Từ Khác Loại
        </button>
        <button
          type="button"
          onClick={() => setTab('skimming')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            tab === 'skimming' ? 'tsa-gradient text-white' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Máy Đọc Lướt Skimming 90s
        </button>
      </div>

      {tab === 'arena' && (
        <div className="space-y-4">
          {/* Quiz 15s */}
          <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-300">
                <Zap className="w-4 h-4" /> Quiz Phản xạ nhanh 15s/câu • Điểm: {score}
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold bg-violet-500/15 text-violet-500">
                  {quizSec}s
                </span>
                {!quizActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizActive(true);
                      setQuizSec(15);
                    }}
                    className="px-3 py-1 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
                  >
                    Bắt đầu bấm giờ
                  </button>
                )}
              </div>
            </div>

            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Câu {quizIdx + 1}/{QUIZ_QUESTIONS.length}: {currentQuiz.q}
            </div>

            <div className="grid sm:grid-cols-2 gap-2">
              {currentQuiz.opts.map((opt, idx) => {
                let cls = 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200';
                if (chosenOpt !== null) {
                  if (idx === currentQuiz.ans) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                  else if (idx === chosenOpt) cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuiz(idx)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${cls}`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>

            {chosenOpt !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                  {chosenOpt === currentQuiz.ans ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  {currentQuiz.exp}
                </span>
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="px-3 py-1.5 rounded-xl prism-gradient text-white font-bold cursor-pointer"
                >
                  Câu tiếp theo →
                </button>
              </div>
            )}
          </div>

          {/* Searchable 41 Hán Việt pairs */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Kho {HAN_VIET_TRAPS.length} cặp từ Hán Việt & Chính tả dễ nhầm
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm từ (cứu cánh, yếu điểm, đề bạt...)"
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/70 text-xs text-slate-800 dark:text-slate-100 w-full sm:w-64"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {filteredTraps.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-1"
                >
                  <div className="text-xs font-extrabold text-pink-600 dark:text-pink-300">{item.pair}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'funnel' && (
        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            <Filter className="w-4 h-4" /> Thuật toán Phễu 3 Tầng Tìm Từ Khác Loại (Tuyệt đối không nhảy cóc)
          </div>
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 p-3 space-y-1">
              <div className="font-extrabold text-violet-600 dark:text-violet-300">Tầng 1: Cấu tạo từ</div>
              <p className="text-slate-600 dark:text-slate-300">
                Xét từ đơn, từ ghép đẳng lập, chính phụ hay từ láy. Với Hán Việt 2 tiếng: kiểm tra{' '}
                <strong>Phụ trước – Chính sau</strong> (<em>Bạch mã</em>) vs <strong>Chính trước – Phụ sau</strong> (<em>Nhập gia</em>).
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 p-3 space-y-1">
              <div className="font-extrabold text-cyan-600 dark:text-cyan-300">Tầng 2: Từ loại ngữ pháp</div>
              <p className="text-slate-600 dark:text-slate-300">
                Phân tách <strong>Thực từ</strong> (Danh, Động, Tính) với <strong>Hư từ</strong> (Tình thái từ, Lượng từ, Quan hệ từ).
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 p-3 space-y-1">
              <div className="font-extrabold text-emerald-600 dark:text-emerald-300">Tầng 3: Trường nghĩa & Sắc thái</div>
              <p className="text-slate-600 dark:text-slate-300">
                Xét phạm trù nghĩa (y học: <em>cảm hàn, cảm mạo</em> vs tâm lý: <em>cảm nghiệm</em>) hoặc sắc thái (nhã ngữ Hán Việt vs khẩu ngữ).
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'skimming' && (
        <div className="rounded-2xl border border-pink-500/30 bg-pink-500/5 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-pink-600 dark:text-pink-300">
              Máy luyện đọc lướt Skimming 90s ({wordCount} từ mẫu)
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl font-mono text-sm font-extrabold bg-pink-500/15 border border-pink-500/40 text-pink-500 dark:text-pink-300 inline-flex items-center gap-1.5">
                <Timer className="w-4 h-4" /> {secondsLeft}s
              </span>
              <button
                type="button"
                onClick={() => {
                  setFinishedTime(null);
                  setRunning((r) => !r);
                }}
                className="px-3 py-1 rounded-xl prism-gradient text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> {running ? 'Tạm dừng' : 'Bắt đầu đọc'}
              </button>
              <button
                type="button"
                onClick={handleFinishRead}
                className="px-3 py-1 rounded-xl border border-pink-500/40 text-xs font-bold text-pink-600 dark:text-pink-300 cursor-pointer"
              >
                Đã đọc xong
              </button>
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(90);
                  setRunning(false);
                  setFinishedTime(null);
                }}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-white/80 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
            {SAMPLE_PASSAGE}
          </div>

          {wpm && (
            <div className="text-xs font-mono text-emerald-600 dark:text-emerald-300 font-bold">
              Tốc độ đọc của bạn: ~{wpm} từ/phút (Mục tiêu phòng thi TSA/HSA: ≥ 220 từ/phút).
            </div>
          )}
        </div>
      )}
    </div>
  );
}
