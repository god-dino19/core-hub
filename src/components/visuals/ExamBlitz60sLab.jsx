import { useEffect, useState } from 'react';
import { Timer, Trophy, Zap } from 'lucide-react';

const BLITZ_QUESTIONS = [
  {
    q: 'Địa lí: Đề cho Dân số (triệu người) và Diện tích (nghìn km²). Tính mật độ dân số (người/km²) phải nhân hệ số nào?',
    opts: ['× 1.000', '× 100', '÷ 1.000', 'Giữ nguyên'],
    ans: 0,
    why: '1 triệu / 1 nghìn = 1.000 ⇒ Mật độ = (Dân số × 1.000) / Diện tích.',
  },
  {
    q: 'Đọc hiểu TSA: Câu đáp án chứa từ "luôn luôn", "hoàn toàn không", "duy nhất" thường rơi vào bẫy nào?',
    opts: ['Bẫy All-or-Nothing (Tuyệt đối hóa)', 'Bẫy Đảo ngược nhân quả', 'Bẫy Sai đơn vị', 'Đáp án đúng 100%'],
    ans: 0,
    why: 'Văn bản khoa học TSA hiếm khi khẳng định tuyệt đối; từ khóa cực đoan thường là bẫy.',
  },
  {
    q: 'Tiếng Việt HSA: Câu "Qua tác phẩm Tắt đèn đã tố cáo xã hội thực dân phong kiến." mắc lỗi gì?',
    opts: ['Thiếu chủ ngữ', 'Thiếu vị ngữ', 'Sai chính tả', 'Sai logic'],
    ans: 0,
    why: 'Giới từ "Qua..." biến cả cụm đầu thành trạng ngữ ⇒ câu bị mất chủ ngữ.',
  },
  {
    q: 'Vật lí 12: Khí trong xi-lanh dãn nở đẩy pít-tông đi lên. Dấu của công A trong ΔU = A + Q là:',
    opts: ['A < 0 (sinh công)', 'A > 0 (nhận công)', 'A = 0', 'Tùy nhiệt độ'],
    ans: 0,
    why: 'Khí dãn nở là thực hiện công (sinh công) lên bên ngoài ⇒ A < 0.',
  },
  {
    q: 'Toán: Hàm phân thức y = (ax + b)/(cx + d) có tiệm cận đứng là đường thẳng nào?',
    opts: ['x = -d/c', 'y = a/c', 'x = a/c', 'y = -d/c'],
    ans: 0,
    why: 'Nghiệm của mẫu số cx + d = 0 là tiệm cận đứng x = -d/c (với ad - bc ≠ 0).',
  },
];

export default function ExamBlitz60sLab() {
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!running || timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, timeLeft]);

  const start = () => {
    setRunning(true);
    setTimeLeft(60);
    setIdx(0);
    setScore(0);
    setFeedback(null);
  };

  const cur = BLITZ_QUESTIONS[idx % BLITZ_QUESTIONS.length];

  const answer = (optIdx) => {
    if (!running) return;
    const ok = optIdx === cur.ans;
    if (ok) setScore((s) => s + 1);
    setFeedback({ ok, text: cur.why });
    setTimeout(() => {
      setFeedback(null);
      setIdx((i) => i + 1);
    }, 1100);
  };

  return (
    <div className="bento-card p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-amber-300 flex items-center gap-1.5">
          <Zap className="w-4 h-4" /> Đấu Trường Phản Xạ Bẫy 60s (HSA + TSA)
        </div>
        <div className="flex items-center gap-3 font-mono">
          <span className="text-emerald-300 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> {score} điểm
          </span>
          <span className="text-rose-300 flex items-center gap-1 font-bold">
            <Timer className="w-3.5 h-3.5" /> {timeLeft}s
          </span>
          <button
            type="button"
            onClick={start}
            className="px-3 py-1 rounded-xl tsa-gradient text-white font-semibold cursor-pointer"
          >
            {running ? 'Chơi lại' : 'Bắt đầu 60s'}
          </button>
        </div>
      </div>

      {running ? (
        <div className="space-y-2.5">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 text-sm font-semibold text-white">
            {cur.q}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {cur.opts.map((o, i) => (
              <button
                key={i}
                type="button"
                onClick={() => answer(i)}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-violet-500/20 border border-white/10 text-left text-slate-200 cursor-pointer"
              >
                {o}
              </button>
            ))}
          </div>
          {feedback && (
            <div className={`p-2.5 rounded-xl border ${feedback.ok ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'}`}>
              {feedback.ok ? 'Chuẩn! ' : 'Dính bẫy! '}
              {feedback.text}
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 text-center text-slate-300">
          Nhấn <strong>Bắt đầu 60s</strong> để rèn phản xạ nhận diện bẫy đề thi HSA &amp; TSA siêu tốc!
        </div>
      )}
    </div>
  );
}
