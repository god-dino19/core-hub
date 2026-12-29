const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDateUtc(dateStr) {
  if (typeof dateStr !== 'string' || !ISO_DATE_REGEX.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return utcMs;
}

export const TSA_2027_SESSIONS = [
  {
    id: 'tsa-1',
    code: 'Đợt 1',
    shortOption: 'Đợt 1 • 16–17/01',
    label: 'Đợt 1 (16–17/01/2027)',
    dateRange: '16–17/01/2027',
    date: '2027-01-16',
    regNote: 'Đăng ký 05–15/12/2026 (chính thức)',
  },
  {
    id: 'tsa-2',
    code: 'Đợt 2',
    shortOption: 'Đợt 2 • 20–21/03',
    label: 'Đợt 2 (20–21/03/2027)',
    dateRange: '20–21/03/2027',
    date: '2027-03-20',
    regNote: 'Đăng ký 05–15/02/2027 (chính thức)',
  },
  {
    id: 'tsa-3',
    code: 'Đợt 3',
    shortOption: 'Đợt 3 • 22–23/05',
    label: 'Đợt 3 (22–23/05/2027)',
    dateRange: '22–23/05/2027',
    date: '2027-05-22',
    regNote: 'Đăng ký 05–15/04/2027 (chính thức)',
  },
];

export const HSA_2027_SESSIONS = [
  {
    id: 'hsa-701',
    code: 'Đợt 701',
    shortOption: 'Đợt 701 • 13–14/03',
    label: 'Đợt 701 (13–14/03/2027)',
    dateRange: '13–14/03/2027',
    date: '2027-03-13',
    regNote: 'Đợt mở màn tháng 3/2027',
  },
  {
    id: 'hsa-702',
    code: 'Đợt 702',
    shortOption: 'Đợt 702 • 27–28/03',
    label: 'Đợt 702 (27–28/03/2027)',
    dateRange: '27–28/03/2027',
    date: '2027-03-27',
    regNote: 'Cuối tháng 3/2027',
  },
  {
    id: 'hsa-703',
    code: 'Đợt 703',
    shortOption: 'Đợt 703 • 10–11/04',
    label: 'Đợt 703 (10–11/04/2027)',
    dateRange: '10–11/04/2027',
    date: '2027-04-10',
    regNote: 'Giữa tháng 4/2027 (cách 701 đúng 28 ngày)',
  },
  {
    id: 'hsa-704',
    code: 'Đợt 704',
    shortOption: 'Đợt 704 • 24–25/04',
    label: 'Đợt 704 (24–25/04/2027)',
    dateRange: '24–25/04/2027',
    date: '2027-04-24',
    regNote: 'Cuối tháng 4/2027 (cách 701, 702 ≥ 28 ngày)',
  },
  {
    id: 'hsa-705',
    code: 'Đợt 705',
    shortOption: 'Đợt 705 • 08–09/05',
    label: 'Đợt 705 (08–09/05/2027)',
    dateRange: '08–09/05/2027',
    date: '2027-05-08',
    regNote: 'Đợt cuối (cách 701, 702, 703 ≥ 28 ngày)',
  },
];

export const DEFAULT_TSA_DATE = TSA_2027_SESSIONS[1].date; // '2027-03-20' (Đợt 2)
export const DEFAULT_HSA_DATE = HSA_2027_SESSIONS[2].date; // '2027-04-10' (Đợt 703)

export const EXAM_META_2027 = {
  tsa: {
    shortTitle: 'TSA 2027 — ĐH Bách khoa Hà Nội (03 đợt)',
    feeLabel: '500.000đ/lượt (tham chiếu, tsa.hust.edu.vn)',
    summary: '500.000đ/lượt (tham chiếu) • 150 phút • 11 tỉnh/thành',
  },
  hsa: {
    shortTitle: 'HSA 2027 — ĐHQG Hà Nội (05 đợt: 701 → 705)',
    feeLabel: '520.000đ/lượt (hsa.edu.vn)',
    summary: '520.000đ/lượt • 150 câu / 195 phút • 07 tỉnh/thành',
    compactSummary: 'HSA: 05 đợt (701–705) • 520.000đ/lượt • tối đa 02 lượt cách ≥ 28 ngày',
  },
};

export const HSA_2027_KEY_FACTS = [
  { num: '01', value: '05 đợt thi', detail: '701 → 705 (13/03 – 09/05/2027)' },
  { num: '02', value: '07 tỉnh/thành', detail: 'Hà Nội, Hưng Yên, Ninh Bình, Hải Phòng, Thái Nguyên, Thanh Hóa, Nghệ An' },
  { num: '03', value: 'Tối đa 02 lượt', detail: 'Số lượt dự thi tối đa trong năm 2027' },
  { num: '04', value: 'Cách ≥ 28 ngày', detail: 'Khoảng cách tối thiểu giữa 2 đợt đăng ký' },
  { num: '05', value: '150 câu hỏi', detail: 'Số câu hỏi tính điểm chính thức' },
  { num: '06', value: '195 phút', detail: 'Chưa tính thời gian làm câu thử nghiệm' },
  { num: '07', value: '150 điểm', detail: 'Thang điểm tối đa (+1đ/câu đúng, không trừ điểm)' },
  { num: '08', value: '520.000đ/lượt', detail: 'Lệ phí dự thi HSA 2027 (giảm so với 2026)' },
  { num: '09', value: '12 đơn vị ĐHQGHN', detail: 'Toàn bộ đơn vị đào tạo thuộc ĐHQGHN xét kết quả' },
  { num: '10', value: '~100 trường ngoài', detail: 'Cơ sở đào tạo ngoài ĐHQGHN công bố sử dụng kết quả' },
];

export const HSA_MIN_GAP_DAYS = 28;

export function findTsaSession(dateStr) {
  return TSA_2027_SESSIONS.find((s) => s.date === dateStr) || null;
}

export function findHsaSession(dateStr) {
  return HSA_2027_SESSIONS.find((s) => s.date === dateStr) || null;
}

export function formatShortDateVi(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function calcDaysLeft(dateStr) {
  const targetUtc = parseIsoDateUtc(dateStr);
  if (targetUtc === null) return 0;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((targetUtc - todayUtc) / 86400000);
  return Math.max(0, diff);
}

/**
 * Signed day difference (endIso - startIso) with strict ISO calendar validation.
 * Positive when endIso is after startIso; negative when before; null if invalid.
 */
export function getSignedDaysBetween(startIso, endIso) {
  const startUtc = parseIsoDateUtc(startIso);
  const endUtc = parseIsoDateUtc(endIso);
  if (startUtc === null || endUtc === null) return null;
  return Math.round((endUtc - startUtc) / 86400000);
}

/**
 * Unsigned day distance between two valid ISO dates, or null if either is invalid.
 */
export function getDaysBetweenDates(dateA, dateB) {
  const diff = getSignedDaysBetween(dateA, dateB);
  return diff === null ? null : Math.abs(diff);
}
