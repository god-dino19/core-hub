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
  if (!dateStr) return 0;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return 0;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.ceil((target.getTime() - today.getTime()) / 86400000);
  return Math.max(0, diff);
}

export function getDaysBetweenDates(dateA, dateB) {
  if (!dateA || !dateB) return null;
  const a = dateA.split('-').map(Number);
  const b = dateB.split('-').map(Number);
  if (a.length !== 3 || b.length !== 3) return null;
  const utcA = Date.UTC(a[0], a[1] - 1, a[2]);
  const utcB = Date.UTC(b[0], b[1] - 1, b[2]);
  if (!Number.isFinite(utcA) || !Number.isFinite(utcB)) return null;
  return Math.abs(Math.round((utcA - utcB) / 86400000));
}
