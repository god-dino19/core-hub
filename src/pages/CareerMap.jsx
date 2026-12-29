import { useState, useMemo } from 'react';
import {
  Briefcase,
  Compass,
  Calculator,
  Scale,
  ShieldAlert,
  Search,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Building2,
  ChevronDown,
  ChevronUp,
  CalendarClock,
  SlidersHorizontal,
  Ban,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  TARGET_SCHOOL_GROUPS,
  EXAM_TIMELINE_2027,
  NO_HSA_TSA_WARNINGS,
  SCHOOL_SYSTEM_GROUPS,
  KEY_SCHOOL_THRESHOLDS,
  CAREER_GROUPS,
  SCORE_TIERS,
  FIVE_TRAPS,
  estimateHsaConversions,
  estimateTsaConversions,
} from '../data/careerMapData';
import {
  DEFAULT_TSA_DATE,
  DEFAULT_HSA_DATE,
  HSA_2027_KEY_FACTS,
} from '../data/examSessions';
import { computePriorityDecay, simulateScoreGap } from '../utils/admissionCalc';

const CIRCULAR_95_2026_RULES = [
  {
    id: 'tt95-methods-2027',
    badge: 'Điều 4 • TT 95/2026/TT-BGDĐT',
    title: 'Giới hạn 3 phương thức (2027) → 2 phương thức (2028)',
    summary:
      'Thông tư 95/2026/TT-BGDĐT (hiệu lực 01/01/2027) quy định mỗi ngành chỉ được dùng tối đa 3 phương thức xét tuyển năm 2027 và rút xuống 2 phương thức từ năm 2028.',
    warning:
      'Mỗi phương thức chỉ được tính tối đa 1 bài thi ĐGNL/ĐGTD (HSA hoặc TSA) và 1 chứng chỉ ngoại ngữ/quốc tế.',
  },
  {
    id: 'tt95-bonus-cap',
    badge: 'Trần điểm cộng • TT 95/2026',
    title: 'Siết trần điểm cộng IELTS/SAT tối đa 0,50đ (2027)',
    summary:
      'Điểm cộng khuyến khích từ chứng chỉ quốc tế (IELTS, SAT...) bị khống chế trần tối đa 0,50 điểm trên thang 30 vào năm 2027 và tiến tới bỏ cộng điểm từ năm 2028.',
    warning:
      'Không còn tình trạng cộng 2–3 điểm IELTS như trước; điểm thi HSA/TSA và tốt nghiệp THPT đóng vai trò quyết định.',
  },
  {
    id: 'tt95-single-exam',
    badge: 'Đơn kỳ thi • Cạnh tranh thực',
    title: 'Tránh rải hồ sơ dàn trải nhiều kỳ thi riêng',
    summary:
      'Vì mỗi phương thức chỉ gắn tối đa 1 bài thi đánh giá năng lực/tư duy, các trường top đang gạn lọc chỉ giữ kỳ thi chủ lực (như NEU giữ HSA, HUST tập trung TSA).',
    warning:
      'Kiểm tra kỹ mã tổ hợp Phần 3 HSA (Q01/Q02/Q03/Q08/Q21) trước khi đăng ký ca thi.',
  },
];

const ADMISSION_SHIFTS_2027_V2 = [
  {
    school: 'NEU (ĐH Kinh tế Quốc dân)',
    status: 'Siết gọn phương thức',
    hsa2027: 'Giữ (chủ lực)',
    tsa2027: 'Dự kiến bỏ (cả V-ACT)',
    highlight: 'NEU dự kiến bỏ TSA và V-ACT, giữ duy nhất HSA trong nhóm ĐGNL/ĐGTD để tuân thủ giới hạn phương thức Thông tư 95/2026.',
  },
  {
    school: 'HUST (ĐH Bách khoa Hà Nội)',
    status: 'Tập trung TSA',
    hsa2027: 'Không xét',
    tsa2027: 'Chủ lực tuyệt đối',
    highlight: 'HUST bỏ xét tuyển tài năng diện hồ sơ + phỏng vấn, dồn chỉ tiêu vào TSA và điểm thi THPT.',
  },
  {
    school: 'HaUI (ĐH Công nghiệp Hà Nội)',
    status: 'Ổn định song song',
    hsa2027: 'Giữ',
    tsa2027: 'Giữ',
    highlight: 'Giữ song song cả HSA & TSA cho các ngành Kỹ thuật, Công nghệ và Kinh tế.',
  },
  {
    school: 'UET-VNU (ĐH Công nghệ - ĐHQGHN)',
    status: 'Giữ HSA',
    hsa2027: 'Chủ lực',
    tsa2027: 'Không xét',
    highlight: 'Các ngành CNTT, AI, Vi mạch bán dẫn yêu cầu tổ hợp Phần 3 có Vật lí + Hóa học (Q01: Lí–Hóa–Sinh, Q02: Lí–Hóa–Sử, Q03: Lí–Hóa–Địa).',
  },
  {
    school: 'FTU (ĐH Ngoại thương)',
    status: 'Giữ HSA + THPT',
    hsa2027: 'Giữ (sàn ≥ 100)',
    tsa2027: 'Giữ nhóm ngành phù hợp',
    highlight: 'Lưu ý điều kiện tổ hợp có Vật lí + Hóa học (Q01/Q02/Q03) với khối Kinh tế/Logistics hoặc Q21 (Tiếng Anh) với Ngôn ngữ thương mại; IELTS cộng tối đa 0,50đ.',
  },
  {
    school: 'PTIT (Học viện CNBCVT)',
    status: 'Giữ HSA & TSA',
    hsa2027: 'Giữ',
    tsa2027: 'Giữ',
    highlight: 'Khối Kỹ thuật/CNTT yêu cầu tổ hợp Phần 3 có Lí + Hóa (Q01/Q02/Q03); Q21 chỉ xét Báo chí/Kinh doanh.',
  },
  {
    school: 'KMA & HVKTQS',
    status: 'Siết tổ hợp KHTN',
    hsa2027: 'Giữ (Q01/Q02/Q03)',
    tsa2027: 'Giữ',
    highlight: 'Yêu cầu tổ hợp có Vật lí + Hóa học (Q01: Lí–Hóa–Sinh, Q02: Lí–Hóa–Sử, Q03: Lí–Hóa–Địa) cho các ngành An toàn thông tin & Kỹ thuật quân sự.',
  },
  {
    school: 'Khối Công an (BCA)',
    status: 'Đổi mới 2027',
    hsa2027: 'Không xét thẳng',
    tsa2027: 'Không xét thẳng',
    highlight: 'Bỏ xét kết hợp chứng chỉ IELTS, sử dụng kỳ thi đánh giá riêng của Bộ Công an kết hợp điểm THPT.',
  },
];

const SUB_TABS = [
  { id: 'groups', label: '8 Nhóm Ngành', Icon: Briefcase },
  { id: 'calculator', label: 'Định Vị & Quy Đổi', Icon: Calculator },
  { id: 'rules', label: 'Quy Chế & Trường', Icon: Scale },
  { id: 'traps', label: '5 Bẫy & 15 NV', Icon: ShieldAlert },
];

const HSA_PART3_OPTIONS = [
  { id: 'Q01', label: 'Q01 (Lí – Hóa – Sinh)', note: 'Mở Kỹ thuật/CNTT/Kinh tế (đủ Lí+Hóa cho UET, FTU, PTIT, KMA, HVKTQS) + Y khoa/RHM (QHY); vùng mù USSH & Ngôn ngữ thương mại FTU (cần Q21).' },
  { id: 'Q02', label: 'Q02 (Lí – Hóa – Sử)', note: 'Mở 6/8 nhóm ngành + Dược/KT Y sinh (đủ Lí+Hóa cho UET, FTU, PTIT, KMA, HVKTQS); vùng mù Y/RHM (cần Sinh Q01) & USSH/Ngôn ngữ FTU (cần Q21).' },
  { id: 'Q03', label: 'Q03 (Lí – Hóa – Địa)', note: 'Đủ cặp Lí–Hóa cho khối Kỹ thuật/CNTT (UET, PTIT, KMA, HVKTQS) & Kinh tế (FTU); mở thêm nhóm Địa lí/Tài nguyên.' },
  { id: 'Q08', label: 'Q08 (Lí – Sử – Địa)', note: 'Thiên về KHXH + có Vật lí; phù hợp sư phạm/xã hội, lưu ý thiếu Hóa học nên không đủ điều kiện các ngành yêu cầu cặp Lí+Hóa.' },
  { id: 'Q21', label: 'Q21 (Tiếng Anh)', note: 'Dùng cho tổ hợp Ngoại ngữ: mở USSH, Ngôn ngữ thương mại FTU, Báo chí/Kinh doanh PTIT, NEU; không xét Kỹ thuật/CNTT yêu cầu Lí+Hóa.' },
];

const PRIORITY_AREAS = [
  { id: 'KV1', label: 'KV1 (+0,75đ)', base: 0.75 },
  { id: 'KV2_NT', label: 'KV2-NT (+0,50đ)', base: 0.5 },
  { id: 'KV2', label: 'KV2 (+0,25đ)', base: 0.25 },
  { id: 'KV3', label: 'KV3 (0,00đ)', base: 0 },
];

const Q02_BADGE_STYLE = {
  full: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  blindspot: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

const UNIVERSITY_PRESETS = [
  {
    id: 'hust',
    label: 'HUST • ĐH Bách khoa HN',
    exam: 'TSA',
    hsaScore: 118,
    tsaScore: 78,
    part3: 'Q02',
    note: 'CNTT / Khoa học Máy tính / Tự động hóa HUST: TSA chủ lực ~75–84 điểm (không xét HSA).',
  },
  {
    id: 'uet',
    label: 'UET • ĐH Công nghệ ĐHQGHN',
    exam: 'HSA',
    hsaScore: 116,
    tsaScore: 72,
    part3: 'Q02',
    note: 'CNTT / AI / Vi mạch UET: HSA chủ lực ~110–122 điểm, bắt buộc Phần 3 có Lí + Hóa (Q01/Q02/Q03).',
  },
  {
    id: 'kma',
    label: 'KMA • Học viện KT Mật mã',
    exam: 'HSA',
    hsaScore: 102,
    tsaScore: 64,
    part3: 'Q02',
    note: 'An toàn thông tin / CNTT KMA: xét cả HSA (~98–106đ, tổ hợp Lí–Hóa) và TSA (~60–66đ).',
  },
  {
    id: 'annd',
    label: 'Học viện ANND (BCA)',
    exam: 'HSA',
    hsaScore: 110,
    tsaScore: 70,
    part3: 'Q02',
    note: 'Khối Công an dùng kỳ thi riêng Bộ Công an (CA1/CA2) + điểm THPT, tham chiếu nền tảng Toán–Văn–Sử/Lí tương đương HSA ~110đ.',
  },
  {
    id: 'custom',
    label: 'Tự tùy chỉnh mục tiêu',
    exam: null,
    hsaScore: null,
    tsaScore: null,
    part3: null,
    note: 'Tự kéo thanh trượt HSA / TSA bên dưới để mô phỏng ngưỡng bách phân vị theo nguyện vọng cá nhân.',
  },
];

export default function CareerMap({
  targets,
  examDates,
  onSetExamDates,
  onSetTargets,
  onSetStudyFlowMode,
}) {
  const [activeSubTab, setActiveSubTab] = useState('groups');
  const [searchQuery, setSearchQuery] = useState('');
  const [q02Filter, setQ02Filter] = useState('ALL'); // 'ALL' | 'full' | 'attention'
  const [expandedGroups, setExpandedGroups] = useState({ 'it-ai-cyber': true, 'semiconductor-automation': true });

  // Calculator states
  const hsaScore = targets?.hsaScore ?? 105;
  const tsaScore = targets?.tsaScore ?? 65;
  const [uniPresetId, setUniPresetId] = useState('uet');
  const [part3Code, setPart3Code] = useState('Q02');
  const [priorityArea, setPriorityArea] = useState('KV1');
  const [priorityInputScore, setPriorityInputScore] = useState(27.0);
  const [certBonusInput, setCertBonusInput] = useState(0.5);

  const handleApplyUniPreset = (preset) => {
    setUniPresetId(preset.id);
    if (preset.hsaScore !== null && preset.tsaScore !== null) {
      onSetTargets?.({ hsaScore: preset.hsaScore, tsaScore: preset.tsaScore });
    }
    if (preset.part3) setPart3Code(preset.part3);
    if (preset.exam) setGapExam(preset.exam);
  };

  // Gap-closing simulator state
  const [gapExam, setGapExam] = useState('HSA');
  const [hsaSections, setHsaSections] = useState({
    math: 34,
    lit: 32,
    part3: 29,
  });
  const [tsaSections, setTsaSections] = useState({
    math: 26,
    reading: 13,
    science: 24,
  });

  // Trap checklist state
  const [checkedTraps, setCheckedTraps] = useState({});

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTrap = (id) => {
    setCheckedTraps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREER_GROUPS.filter((g) => {
      if (q02Filter === 'full' && g.q02Status !== 'full') return false;
      if (q02Filter === 'attention' && g.q02Status === 'full') return false;
      if (!q) return true;
      const haystack = [
        g.title,
        g.shortTitle,
        g.outlook2030,
        g.constraints,
        g.keyInsight,
        ...g.hotMajors,
        ...g.cutoffs2026.map((c) => `${c.school} ${c.details}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, q02Filter]);

  const hsaConv = useMemo(() => estimateHsaConversions(hsaScore), [hsaScore]);
  const tsaConv = useMemo(() => estimateTsaConversions(tsaScore), [tsaScore]);

  const matchedHsaTier = useMemo(
    () => SCORE_TIERS.find((t) => hsaScore >= t.hsaRange[0] && hsaScore <= t.hsaRange[1]) || SCORE_TIERS[3],
    [hsaScore]
  );

  const matchedTsaTier = useMemo(
    () => SCORE_TIERS.find((t) => tsaScore >= t.tsaRange[0] && tsaScore <= t.tsaRange[1]) || SCORE_TIERS[3],
    [tsaScore]
  );

  const priorityResult = useMemo(
    () => computePriorityDecay(priorityInputScore, priorityArea, certBonusInput),
    [priorityInputScore, priorityArea, certBonusInput]
  );
  const actualPriorityBonus = priorityResult.bonusApplied;

  const gapReport = useMemo(() => {
    if (gapExam === 'HSA') {
      return simulateScoreGap({
        examType: 'HSA',
        targetTotal: hsaScore,
        currentSections: [
          { subject: 'Tư duy Định lượng (Toán)', current: hsaSections.math, max: 50 },
          { subject: 'Tư duy Định tính (Văn)', current: hsaSections.lit, max: 50 },
          { subject: 'Phần 3 (Khoa học / Anh)', current: hsaSections.part3, max: 50 },
        ],
      });
    }
    return simulateScoreGap({
      examType: 'TSA',
      targetTotal: tsaScore,
      currentSections: [
        { subject: 'Tư duy Toán học', current: tsaSections.math, max: 40 },
        { subject: 'Tư duy Đọc hiểu', current: tsaSections.reading, max: 20 },
        { subject: 'Tư duy Khoa học / GQVĐ', current: tsaSections.science, max: 40 },
      ],
    });
  }, [gapExam, hsaScore, tsaScore, hsaSections, tsaSections]);

  const selectedPart3Info = HSA_PART3_OPTIONS.find((o) => o.id === part3Code) || HSA_PART3_OPTIONS[0];
  const checkedTrapsCount = Object.values(checkedTraps).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="studio-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-mono font-bold">
              <Compass className="w-3.5 h-3.5" />
              THÔNG TƯ 95/2026/TT-BGDĐT • TUYỂN SINH 2027–2028
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[var(--text-primary)]">
              Bản Đồ Ngành Nghề &amp; Chiến Lược Xét Tuyển HSA – TSA
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Đối chiếu 8 nhóm ngành đại học, điểm chuẩn 2026, độ vênh quy đổi bách phân vị, triển vọng nhân lực 2030–2032
              và chiến thuật 15 nguyện vọng dành cho thế hệ 2k9–2k10.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 mr-1">
                Mục tiêu trường (TT 95):
              </span>
              {TARGET_SCHOOL_GROUPS.map((grp) => {
                const active = (targets?.targetSchoolGroup || 'DUAL') === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => {
                      onSetTargets?.({ targetSchoolGroup: grp.id });
                      onSetStudyFlowMode?.(grp.flowMode);
                    }}
                    title={grp.note}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      active
                        ? 'hsa-gradient text-white border-transparent'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/50'
                    }`}
                  >
                    {grp.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Sub-tabs */}
          <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 self-start shrink-0 gap-1">
            {SUB_TABS.map(({ id, label, Icon }) => {
              const active = activeSubTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSubTab(id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'prism-gradient text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter bar for Tab 1 */}
        {activeSubTab === 'groups' && (
          <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'ALL', label: 'Tất cả 8 nhóm ngành' },
                { id: 'full', label: 'Mở khóa trọn vẹn (Q02 + TSA)' },
                { id: 'attention', label: 'Có vùng mù / Cần lưu ý mã thi' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQ02Filter(item.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer border ${
                    q02Filter === item.id
                      ? 'prism-gradient text-white border-transparent shadow-xs'
                      : 'bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-violet-400/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm ngành, trường (VD: Bán dẫn, AI, FTU)..."
                className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* TAB 1: 8 NHÓM NGÀNH NGHỀ */}
      {activeSubTab === 'groups' && (
        <section className="space-y-4">
          {filteredGroups.length === 0 ? (
            <div className="bento-card p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Không tìm thấy nhóm ngành phù hợp với "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setQ02Filter('ALL');
                }}
                className="px-4 py-1.5 rounded-xl prism-gradient text-white text-xs font-bold cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            filteredGroups.map((group) => {
              const isExpanded = !!expandedGroups[group.id];
              return (
                <article key={group.id} className="bento-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded-full prism-gradient text-white">
                          NHÓM {group.index}/8
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            Q02_BADGE_STYLE[group.q02Status]
                          }`}
                        >
                          {group.q02Label}
                        </span>
                      </div>
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                        {group.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{group.shortTitle}</p>
                    </div>
                    <span className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 shrink-0">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-200/70 dark:border-white/10 space-y-5">
                      {/* Ngành hot & Ngành mới mở 2026 */}
                      <div className="space-y-2">
                        <div className="text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" /> Ngành hot &amp; Ngành mới mở 2026
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.hotMajors.map((m, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 2-col: Nhân lực 2030-2032 + Ràng buộc HSA/TSA */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 space-y-1.5">
                          <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5" /> Bản chất &amp; Nhân lực 2030–2032
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {group.outlook2030}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-1.5">
                          <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" /> Phương thức HSA/TSA &amp; Ràng buộc
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {group.constraints}
                          </p>
                        </div>
                      </div>

                      {/* Top trường & Điểm chuẩn 2026 */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-violet-500" /> Top trường &amp; Điểm chuẩn thực tế 2026
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {group.cutoffs2026.map((item, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 space-y-1"
                            >
                              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                                {item.school}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                {item.details}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Nhận định chiến lược */}
                      <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                        <span className="font-bold text-violet-700 dark:text-violet-300">Nhận định chiến lược: </span>
                        {group.keyInsight}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: ĐỊNH VỊ ĐIỂM & ĐỘ VÊNH QUY ĐỔI */}
      {activeSubTab === 'calculator' && (
        <div className="space-y-6">
          {/* Quick Target University Presets */}
          <section className="studio-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                Mục tiêu trường đại học trọng điểm (Áp nhanh điểm chuẩn)
              </div>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Đồng bộ trực tiếp với Dashboard &amp; Mô phỏng bù điểm
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {UNIVERSITY_PRESETS.map((up) => {
                const active = uniPresetId === up.id;
                return (
                  <button
                    key={up.id}
                    type="button"
                    onClick={() => handleApplyUniPreset(up)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white border-transparent'
                        : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {up.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {(UNIVERSITY_PRESETS.find((u) => u.id === uniPresetId) || UNIVERSITY_PRESETS[0]).note}
            </p>
          </section>

          {/* Interactive Score & Part 3 Selector */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: HSA & TSA Sliders (synced with Dashboard targets) */}
            <div className="lg:col-span-7 studio-card p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[var(--accent-text)]" />
                  <h2 className="text-base sm:text-lg font-display font-extrabold text-[var(--text-primary)]">
                    Mô Phỏng Quy Đổi Bách Phân Vị &amp; Độ Vênh Trường
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Đồng bộ mục tiêu Dashboard</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* HSA Input */}
                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">Điểm HSA (0–150)</span>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      value={hsaScore}
                      onChange={(e) =>
                        onSetTargets?.({ hsaScore: Math.min(150, Math.max(0, Number(e.target.value) || 0)) })
                      }
                      className="w-16 text-center font-mono text-sm font-extrabold rounded-lg border border-cyan-500/40 bg-white dark:bg-slate-950 py-1 text-cyan-700 dark:text-cyan-300"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={150}
                    value={hsaScore}
                    onChange={(e) => onSetTargets?.({ hsaScore: Number(e.target.value) })}
                    className="w-full bg-slate-200 dark:bg-white/10 slider-cyan"
                  />
                  <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                    Phân khúc: {matchedHsaTier.label}
                  </div>
                </div>

                {/* TSA Input */}
                <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-rose-700 dark:text-rose-300">Điểm TSA (0–100)</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={tsaScore}
                      onChange={(e) =>
                        onSetTargets?.({ tsaScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })
                      }
                      className="w-16 text-center font-mono text-sm font-extrabold rounded-lg border border-rose-500/40 bg-white dark:bg-slate-950 py-1 text-rose-700 dark:text-rose-300"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={tsaScore}
                    onChange={(e) => onSetTargets?.({ tsaScore: Number(e.target.value) })}
                    className="w-full bg-slate-200 dark:bg-white/10 slider-rose"
                  />
                  <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                    Phân khúc: {matchedTsaTier.label}
                  </div>
                </div>
              </div>

              {/* Conversion Skew Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 space-y-2.5">
                  <div className="text-xs font-mono font-bold text-cyan-700 dark:text-cyan-300">
                    Ước lượng quy đổi {hsaScore} HSA → Thang 30
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">UET (Bảng A00 ĐHQGHN)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{hsaConv.uetA00}đ</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">NEU (Sàn ≥ 85)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {hsaScore >= 85 ? `${hsaConv.neu}đ` : 'Chưa đủ sàn (85)'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">FTU công thức gốc (Sàn ≥ 100)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {hsaConv.ftuEligible ? `${hsaConv.ftuBase}đ` : 'Chưa đủ sàn (100)'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">USSH / Luật QHL (Bảng D01)</span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-300">{hsaConv.vnuD01}đ</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">HaUI (Sàn ≥ 75)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {hsaScore >= 75 ? `${hsaConv.haui}đ` : 'Chưa đủ sàn (75)'}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 space-y-2.5">
                  <div className="text-xs font-mono font-bold text-rose-700 dark:text-rose-300">
                    Ước lượng quy đổi {tsaScore} TSA → Thang 30
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">HUST (Bảng A00)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{tsaConv.hustA00}đ</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">NEU (Sàn ≥ 60)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {tsaConv.neuEligible ? `${tsaConv.neu}đ` : 'Chưa đủ sàn (60)'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">HaUI (Sàn ≥ 50)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {tsaConv.hauiEligible ? `${tsaConv.haui}đ` : 'Chưa đủ sàn (50)'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">PTIT (Sàn ≥ 50)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {tsaConv.ptitEligible ? `${tsaConv.ptit}đ` : 'Chưa đủ sàn (50)'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">FTU (Sàn ≥ 70)</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {tsaScore >= 70 ? 'Đủ sàn xét tuyển' : 'Chưa đủ sàn (70)'}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                * Số liệu nội suy tham khảo từ các mốc quy đổi công bố năm 2026. Khi xét tuyển chính thức cần tra đúng bảng phân vị mới nhất của từng trường.
              </p>
            </div>

            {/* Right: Part 3 Code Check + Priority Decay Calculator */}
            <div className="lg:col-span-5 space-y-5">
              {/* Part 3 HSA Selector */}
              <div className="studio-card p-5 space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  Kiểm tra vùng mù Mã Phần 3 HSA
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {HSA_PART3_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPart3Code(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                        part3Code === opt.id
                          ? 'bg-[var(--accent)] text-white border-transparent'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-xs text-[var(--text-primary)] leading-relaxed">
                  {selectedPart3Info.note}
                </div>
              </div>

              {/* Priority Bonus Decay Calculator */}
              <div className="bento-card p-5 space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  Công thức giảm điểm ưu tiên (Từ mốc 22,50)
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Khu vực ưu tiên
                    </label>
                    <select
                      value={priorityArea}
                      onChange={(e) => setPriorityArea(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100"
                    >
                      {PRIORITY_AREAS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Tổng điểm quy đổi (thang 30)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={30}
                      value={priorityInputScore}
                      onChange={(e) => setPriorityInputScore(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    Điểm cộng chứng chỉ QT (IELTS/SAT — TT 95 trần 0,50đ)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.05}
                    value={certBonusInput}
                    onChange={(e) => setCertBonusInput(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                    Chứng chỉ: +{certBonusInput.toFixed(2)}đ (tự động giới hạn ≤ 0,50đ)
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                  <span className="text-xs text-[var(--text-primary)]">
                    Ưu tiên thực tế ({priorityResult.finalScore30}/30):
                  </span>
                  <span className="font-mono text-base font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                    +{actualPriorityBonus}đ
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Score Gap-Closing Simulator */}
          <section className="studio-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-base sm:text-lg font-display font-extrabold text-[var(--text-primary)]">
                  Mô phỏng Chiến lược Tăng điểm: Cần tăng thêm ở môn nào?
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Kéo điểm hiện tại từng phần để hệ thống tự tính dư địa và phân bổ điểm cần bù để chạm mục tiêu{' '}
                  <strong className="font-mono tabular-nums">
                    {gapExam === 'HSA' ? `${hsaScore}/150` : `${tsaScore}/100`}
                  </strong>.
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                {['HSA', 'TSA'].map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setGapExam(ex)}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      gapExam === ex
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3.5">
              {gapExam === 'HSA' ? (
                <>
                  {[
                    { key: 'math', label: 'Định lượng (Toán /50)', max: 50, color: '#2563EB' },
                    { key: 'lit', label: 'Định tính (Văn /50)', max: 50, color: '#B45309' },
                    { key: 'part3', label: 'Phần 3 (KHTN / Anh /50)', max: 50, color: '#0D9488' },
                  ].map((item) => (
                    <div key={item.key} className="studio-subtle p-3.5 space-y-2" style={{ borderLeftWidth: '3px', borderLeftColor: item.color }}>
                      <div className="flex justify-between text-xs font-bold">
                        <span>{item.label}</span>
                        <span className="font-mono tabular-nums">{hsaSections[item.key]}/{item.max}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={item.max}
                        value={hsaSections[item.key]}
                        onChange={(e) =>
                          setHsaSections((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                        }
                        className="w-full"
                      />
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {[
                    { key: 'math', label: 'Tư duy Toán (/40)', max: 40, color: '#2563EB' },
                    { key: 'reading', label: 'Đọc hiểu (/20)', max: 20, color: '#B45309' },
                    { key: 'science', label: 'Khoa học / GQVĐ (/40)', max: 40, color: '#4F46E5' },
                  ].map((item) => (
                    <div key={item.key} className="studio-subtle p-3.5 space-y-2" style={{ borderLeftWidth: '3px', borderLeftColor: item.color }}>
                      <div className="flex justify-between text-xs font-bold">
                        <span>{item.label}</span>
                        <span className="font-mono tabular-nums">{tsaSections[item.key]}/{item.max}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={item.max}
                        value={tsaSections[item.key]}
                        onChange={(e) =>
                          setTsaSections((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                        }
                        className="w-full"
                      />
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                Tổng hiện tại: <strong className="text-[var(--text-primary)]">{gapReport.currentTotal}</strong> • Khoảng cách tới mục tiêu:{' '}
                <strong className={gapReport.gap === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--accent)]'}>
                  {gapReport.gap === 0 ? 'Đã đạt mục tiêu' : `+${gapReport.gap} điểm`}
                </strong>
              </span>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              {gapReport.suggestions.map((sg) => (
                <div key={sg.subject} className="studio-card p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="truncate">{sg.subject}</span>
                    <span
                      className={`font-mono tabular-nums px-2 py-0.5 rounded text-[11px] shrink-0 ${
                        sg.recommendedGain > 0
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {sg.recommendedGain > 0 ? `+${sg.recommendedGain}đ` : 'Đạt'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{sg.reason}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4 Score Tiers */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              4 Phân Khúc Mục Tiêu (Đối Chiếu Điểm Chuẩn 2026)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SCORE_TIERS.map((tier) => {
                const isActiveHsa = tier.id === matchedHsaTier.id;
                const isActiveTsa = tier.id === matchedTsaTier.id;
                return (
                  <div
                    key={tier.id}
                    className={`bento-card p-5 space-y-3 border ${
                      isActiveHsa || isActiveTsa ? tier.borderClass : 'border-transparent'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${tier.colorClass}`}>
                        {tier.label}
                      </span>
                      <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                        {isActiveHsa && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                            HSA của bạn
                          </span>
                        )}
                        {isActiveTsa && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                            TSA của bạn
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                        {tier.hsaText}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300">
                        {tier.tsaText}
                      </span>
                    </div>

                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{tier.convertedRef}</p>

                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {tier.targets.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="p-3 rounded-xl bg-slate-100/90 dark:bg-white/5 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-slate-900 dark:text-white">Chiến lược NV: </span>
                      {tier.nvStrategy}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: QUY CHẾ 2026 & MẠNG LƯỚI TRƯỜNG */}
      {activeSubTab === 'rules' && (
        <div className="space-y-6">
          {/* Warning: 3 Top Schools NOT using HSA/TSA */}
          <section className="bento-card p-5 sm:p-6 border border-rose-500/35 bg-rose-500/5 space-y-3">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-extrabold text-sm sm:text-base">
              <Ban className="w-5 h-5 shrink-0" />
              Cảnh báo: Trường Tốp Đầu KHÔNG Xét HSA / TSA (Cập nhật 2027)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {NO_HSA_TSA_WARNINGS.map((w) => (
                <div
                  key={w.code}
                  className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-950/70 border border-rose-500/25 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">{w.name}</span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
                      {w.code}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">{w.methods2026}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{w.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2027 Exam Timeline & Interactive Session Selector */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[EXAM_TIMELINE_2027.tsa, EXAM_TIMELINE_2027.hsa].map((exam) => {
              const isTsa = exam.key === 'tsa';
              const selectedIso = isTsa
                ? examDates?.tsaDate || DEFAULT_TSA_DATE
                : examDates?.hsaDate || DEFAULT_HSA_DATE;
              return (
                <div key={exam.name} className="bento-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-violet-500 shrink-0" />
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                        {exam.name}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                      {exam.fee}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 leading-relaxed">
                    {exam.scale} • Giá trị: {exam.validity}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {exam.stats2026}
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {exam.sessions.map((s) => {
                      const isSelected = Boolean(s.isoDate && selectedIso === s.isoDate);
                      return (
                        <div
                          key={s.label}
                          className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition ${
                            isSelected
                              ? 'bg-cyan-500/10 border-cyan-500/40'
                              : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200/80 dark:border-white/10'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {s.label}:{' '}
                              <span className="font-mono text-cyan-700 dark:text-cyan-300">
                                {s.date}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {s.note}
                            </div>
                          </div>
                          {s.isoDate && onSetExamDates && (
                            <button
                              type="button"
                              onClick={() =>
                                onSetExamDates(
                                  isTsa ? { tsaDate: s.isoDate } : { hsaDate: s.isoDate }
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition cursor-pointer shrink-0 ${
                                isSelected
                                  ? 'bg-[var(--accent)] text-white'
                                  : 'bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[var(--accent)]'
                              }`}
                            >
                              {isSelected ? 'Đang chọn ✓' : 'Chọn đợt này'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>

          {/* HSA 2027: 10 Con Số Cần Nhớ (ĐHQGHN - VNU) */}
          <section className="bento-card p-5 sm:p-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                HSA 2027: 10 Con Số Trọng Tâm Cần Nhớ (Công bố ĐHQG Hà Nội — VNU)
              </h2>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                HSA 2027 • 701–705
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {HSA_2027_KEY_FACTS.map((item) => (
                <div
                  key={item.num}
                  className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 space-y-1"
                >
                  <div className="text-[10px] font-mono font-bold text-cyan-700 dark:text-cyan-300">
                    #{item.num}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {item.value}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6 Circular 95/2026 Rules */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              6 Quy Định Cốt Lõi Theo Thông Tư 95/2026/TT-BGDĐT (2027–2028)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CIRCULAR_95_2026_RULES.map((rule) => (
                <div key={rule.id} className="bento-card p-4 sm:p-5 space-y-2 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="inline-block font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300">
                      {rule.badge}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{rule.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rule.summary}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-200">
                    {rule.warning}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2027 Admission Shifts Table (9 Top Schools) */}
          <section className="bento-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Biến Động Tuyển Sinh 2027 (Giữ / Bỏ HSA – TSA tại 9 Trường Tốp Đầu)
              </h2>
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                Cập nhật 29/12/2026
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-mono">
                    <th className="py-2.5 pr-4">Trường Đại học</th>
                    <th className="py-2.5 pr-4">Trạng thái 2027</th>
                    <th className="py-2.5 pr-4">Xét HSA</th>
                    <th className="py-2.5 pr-4">Xét TSA</th>
                    <th className="py-2.5">Điểm mới 2027 &amp; Cảnh báo Thông tư 95</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                  {ADMISSION_SHIFTS_2027_V2.map((row) => (
                    <tr key={row.school} className="align-top">
                      <td className="py-3 pr-4 font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                        {row.school}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.status}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-cyan-700 dark:text-cyan-300 whitespace-nowrap">
                        {row.hsa2027}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                        {row.tsa2027}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">{row.highlight}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Key School Thresholds Table */}
          <section className="bento-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Ngưỡng Sàn, Quy Đổi &amp; Điều Kiện Phụ 9 Trường Tiêu Biểu (2026)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-mono">
                    <th className="py-2.5 pr-4">Trường Đại học</th>
                    <th className="py-2.5 pr-4">Ngưỡng sàn HSA / TSA</th>
                    <th className="py-2.5 pr-4">Quy tắc quy đổi</th>
                    <th className="py-2.5">Ràng buộc Phần 3 &amp; Điều kiện phụ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                  {KEY_SCHOOL_THRESHOLDS.map((row) => (
                    <tr key={row.school} className="align-top">
                      <td className="py-3 pr-4 font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                        {row.school}
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold text-cyan-700 dark:text-cyan-300">
                        {row.floor}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{row.conversion}</td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">{row.constraints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 6 School System Groups */}
          <section className="bento-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Mạng Lưới Trường Chấp Nhận HSA (&gt;100) &amp; TSA (&gt;50)
            </h2>
            <div className="space-y-3">
              {SCHOOL_SYSTEM_GROUPS.map((g) => (
                <div
                  key={g.group}
                  className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 space-y-2"
                >
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">{g.group}</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-mono font-bold text-cyan-700 dark:text-cyan-300">HSA: </span>
                      <span className="text-slate-600 dark:text-slate-300">{g.hsaSchools}</span>
                    </div>
                    <div>
                      <span className="font-mono font-bold text-rose-700 dark:text-rose-300">TSA: </span>
                      <span className="text-slate-600 dark:text-slate-300">{g.tsaSchools}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">Lưu ý: {g.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: 5 BẪY CẦN TRÁNH & CHIẾN THUẬT 15 NGUYỆN VỌNG */}
      {activeSubTab === 'traps' && (
        <div className="space-y-6">
          {/* 15 NV Allocation Blueprint */}
          <section className="bento-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Mô Hình Phân Bổ Tối Ưu 15 Nguyện Vọng (2k9–2k10)
              </h2>
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                Sư phạm: Chỉ xét NV1 – NV5
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-violet-500/10 border border-violet-500/25 space-y-1">
                <div className="font-mono text-xs font-extrabold text-violet-700 dark:text-violet-300">
                  NV 1 – 4 • MƠ ƯỚC (3–4 NV)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Các ngành cao hơn điểm quy đổi của bạn khoảng 0,5–1,5 điểm. Đặt đúng thứ tự ưu tiên cao nhất để đáp ứng tiêu chí phụ TTNV ≤ 1–2.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 space-y-1">
                <div className="font-mono text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
                  NV 5 – 10 • VỪA SỨC (6–7 NV)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Các ngành có điểm chuẩn 2026 sát mức điểm quy đổi hiện tại. Nếu có ngành Sư phạm, bắt buộc đặt từ NV1 đến NV5.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                <div className="font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  NV 11 – 15 • CHỐT ĐÁY AN TOÀN (4–5 NV)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Các ngành thấp hơn năng lực 1,5–3,0 điểm (nhưng phải vượt ngưỡng sàn nhận hồ sơ 50 TSA / 75 HSA và ≥15/30 TN THPT).
                </p>
              </div>
            </div>
          </section>

          {/* 5 Traps Interactive Checklist */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Checklist 5 Bẫy Chọn Ngành &amp; Đăng Ký Xét Tuyển Cần Tránh
              </h2>
              <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-300">
                Đã rà soát: {checkedTrapsCount}/5
              </span>
            </div>

            <div className="space-y-3">
              {FIVE_TRAPS.map((trap) => {
                const checked = !!checkedTraps[trap.id];
                return (
                  <div
                    key={trap.id}
                    onClick={() => toggleTrap(trap.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleTrap(trap.id);
                      }
                    }}
                    className={`bento-card p-5 space-y-2 cursor-pointer transition ${
                      checked ? 'border-emerald-500/40 bg-emerald-500/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {checked ? (
                        <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1.5">
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                          {trap.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {trap.detail}
                        </p>
                        <div className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                          Hành động: {trap.action}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
