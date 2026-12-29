// Bản đồ Toàn diện Ngành nghề Đại học & Chiến lược Xét tuyển HSA – TSA (2026–2028)
// Cập nhật theo Thông tư 95/2026/TT-BGDĐT & thông báo HSA/TSA 2027 (tính đến 29/12/2026)
import { TSA_2027_SESSIONS, HSA_2027_SESSIONS, EXAM_META_2027 } from './examSessions';

export const TARGET_SCHOOL_GROUPS = [
  {
    id: 'DUAL',
    label: 'Song song HSA + TSA (Độ phủ tối đa)',
    flowMode: 'BOTH',
    note: 'Phù hợp mục tiêu cả Kỹ thuật (HUST, HaUI) lẫn Kinh tế/ĐHQGHN (NEU, UET, FTU).',
  },
  {
    id: 'TSA_HUST',
    label: 'Trọng tâm HUST / HUCE (Chỉ TSA)',
    flowMode: 'TSA_ONLY',
    note: 'HUST bỏ HSA & diện 1.3 từ 2027 — tập trung 100% Toán, Đọc hiểu, Khoa học TSA.',
  },
  {
    id: 'HSA_NEU_UET',
    label: 'Trọng tâm NEU / UET / ĐHQGHN (Chỉ HSA)',
    flowMode: 'HSA_ONLY',
    note: 'NEU dự kiến bỏ TSA từ 2027 để giữ duy nhất HSA (sàn ≥85); UET nòng cốt HSA.',
  },
  {
    id: 'BOTH_FTU_PTIT',
    label: 'HaUI / FTU / PTIT / KMA (Q02 + TSA)',
    flowMode: 'BOTH',
    note: 'Tập trung Lý–Hóa–Sử (Q02) kết hợp tư duy thực nghiệm TSA.',
  },
];

export const EXAM_TIMELINE_2027 = {
  tsa: {
    key: 'tsa',
    name: 'TSA 2027 (ĐHBK Hà Nội — 03 đợt chính thức)',
    scope: 'TSA_ONLY',
    fee: EXAM_META_2027.tsa.feeLabel,
    validity: '2 năm • Mở cho lớp 11 & 12 • 11 tỉnh/thành (Hà Nội, Hưng Yên, Hải Phòng, Quảng Ninh, Ninh Bình, Thái Nguyên, Sơn La, Thanh Hóa, Nghệ An, Hà Tĩnh, Đà Nẵng)',
    scale: 'Thang 100 (100 câu/150p: Toán 60p – Đọc hiểu 30p – Khoa học 60p, chấm IRT)',
    stats2026: 'Hơn 50 trường ĐH sử dụng. Mùa 2026 gần 60.000 lượt thi, TB 54,96/100, thủ khoa 98,98/100; chỉ 13 TS >90, 175 TS >80, 1.577 TS >70.',
    sessions: TSA_2027_SESSIONS.map((s) => ({
      id: s.id,
      label: s.code,
      date: s.dateRange,
      isoDate: s.date,
      note: s.regNote,
    })),
  },
  hsa: {
    key: 'hsa',
    name: 'HSA 2027 (ĐHQG Hà Nội — 05 đợt dự kiến)',
    scope: 'HSA_ONLY',
    fee: EXAM_META_2027.hsa.feeLabel,
    validity: '2 năm • Tối đa 02 lượt/năm (cách nhau ≥ 28 ngày) • 07 tỉnh/thành (Hà Nội, Hưng Yên, Ninh Bình, Hải Phòng, Thái Nguyên, Thanh Hóa, Nghệ An)',
    scale: 'Thang 150 (150 câu tính điểm / 195 phút làm bài, chưa tính câu thử nghiệm)',
    stats2026: '12 đơn vị thuộc ĐHQGHN & gần 100 trường ngoài ĐHQGHN xét tuyển. Tham chiếu 2026: TB 79,39/150, thủ khoa 133/150; mốc 105 thuộc tốp 5,21%, mốc 115 thuộc tốp 0,75%.',
    sessions: HSA_2027_SESSIONS.map((s) => ({
      id: s.id,
      label: s.code,
      date: s.dateRange,
      isoDate: s.date,
      note: s.regNote,
    })),
  },
};

export const CIRCULAR_06_RULES = [
  {
    id: 'method-cap-2027',
    title: 'Giới hạn tối đa 3 PT (2027) → 2 PT (2028)',
    badge: 'Thông tư 95/2026 • Điều 3',
    summary:
      'Mỗi cơ sở vẫn tối đa 5 phương thức toàn trường, nhưng mỗi ngành/chương trình chỉ được dùng tối đa 3 phương thức từ 2027 và 2 phương thức từ 2028 (không tính tuyển thẳng, cử tuyển).',
    warning: 'Các trường buộc phải giữ TN THPT + 1–2 PT ổn định nhất, tạo làn sóng phân cực giữ HSA / bỏ TSA hoặc ngược lại.',
  },
  {
    id: 'one-exam-one-cert',
    title: '11 mã chuẩn & "Một bài thi, một chứng chỉ"',
    badge: 'TT 95/2026 • Phụ lục V',
    summary:
      'Quy về 11 mã phương thức (100, 101, 200, 201, 300, 301, 401, 402, 403, 500, 600). Mỗi phương thức chỉ chọn 01 bài thi ĐGNL và 01 loại chứng chỉ quốc tế; loại bỏ xét hồ sơ năng lực phỏng vấn.',
    warning: 'HUST bỏ diện 1.3 (hồ sơ phỏng vấn) và bỏ ACT/A-Level/AP/IB; NEU bỏ TSA, V-ACT, SPT để giữ duy nhất HSA.',
  },
  {
    id: 'bonus-cap-95',
    title: 'Siết trần điểm cộng ≤0,50đ (2027) → 0đ (2028)',
    badge: 'TT 95/2026 • Khoản 1 Đ.25',
    summary:
      'Năm 2027, tổng điểm cộng (HSG, khuyến khích IELTS) tối đa chỉ còn 0,50/30 điểm (tương đương 1,67/100 TSA) và chỉ áp dụng ở trường đã dùng từ 2026. Từ 2028 bãi bỏ hoàn toàn điểm cộng.',
    warning: 'Không bãi bỏ điểm ưu tiên khu vực/đối tượng (giảm tuyến tính từ 22,50) và không ảnh hưởng xét tuyển thẳng.',
  },
  {
    id: 'ielts-rule-95',
    title: 'Phân biệt "Bỏ điểm cộng" & "Quy đổi IELTS"',
    badge: 'QĐ 3040 & TT 95/2026',
    summary:
      'IELTS vẫn hợp lệ để quy đổi môn Tiếng Anh (mã 100) hoặc làm hợp phần trọng số ở mã 600, nhưng cấm vừa quy đổi vừa cộng 0,50đ. Cần thi IELTS trong tháng 12/2026–3/2027 và xác thực từ 01–13/07/2027.',
    warning: 'Từ 2027, khối trường Công an nhân dân cũng chính thức bỏ xét kết hợp chứng chỉ ngoại ngữ quốc tế.',
  },
  {
    id: 'no-dup-fee-and-base',
    title: 'Cấm thu phí trùng lặp & Kế thừa bách phân vị',
    badge: 'Hiệu lực 01/01/2027',
    summary:
      'Từ 01/01/2027 cấm thu thêm lệ phí xét tuyển với thí sinh đã nộp trên hệ thống chung Bộ GD&ĐT. Tiếp tục quy đổi bách phân vị thang 30, sàn 15/30 TN THPT và tối đa 15 NV (Sư phạm NV1–5).',
    warning: 'Tuyệt đối không tự lấy TSA × 0,3 hoặc HSA ÷ 5 vì phân phối bách phân vị mỗi kỳ thi khác nhau.',
  },
  {
    id: 'priority-decay',
    title: 'Giảm dần điểm ưu tiên từ mốc 22,50',
    badge: 'Khu vực & Đối tượng',
    summary:
      'Khi tổng điểm xét tuyển quy về thang 30 đạt từ 22,50 trở lên, điểm ưu tiên giảm tuyến tính theo công thức: ĐƯT thực tế = [(30 − Tổng điểm) / 7,5] × Mức ĐƯT gốc.',
    warning: 'Ví dụ: KV1 (+0,75đ) đạt 27,00đ quy đổi chỉ còn được cộng thực tế 0,30 điểm.',
  },
];

export const ADMISSION_SHIFTS_2027 = [
  {
    school: 'ĐH Bách khoa HN (HUST)',
    status: 'Chính thức 2027 (01/12/2026)',
    hsa2027: 'Không xét',
    tsa2027: 'GIỮ (nhận 2026 & 2027)',
    highlight: '~9.500 chỉ tiêu, 3 PT (+TT): TSA, TN THPT (8 tổ hợp gồm K01), SAT. Bỏ diện 1.3 (hồ sơ PV) & ACT/A-Level/AP/IB. IELTS cộng tối đa 0,50/30 (1,67/100 TSA).',
  },
  {
    school: 'ĐH Kinh tế Quốc dân (NEU)',
    status: 'Dự kiến 2027 (01/12/2026)',
    hsa2027: 'GIỮ (sàn ≥85/150)',
    tsa2027: 'BỎ',
    highlight: '~8.000 chỉ tiêu, 3 PT (+TT): HSA, SAT (≥1300), TN THPT (A00, A01, D01, D07). Bỏ TSA, V-ACT, SPT, A-Level. IELTS 5.5–7.5+ quy đổi 8–10đ hoặc cộng 0,25–0,50đ.',
  },
  {
    school: 'ĐH Công nghiệp HN (HaUI)',
    status: 'Dự kiến 2027 (13/12/2026)',
    hsa2027: 'GIỮ (sàn 2026 ≥75)',
    tsa2027: 'GIỮ (sàn 2026 ≥50)',
    highlight: 'Dự kiến 3 PT (+TT): TN THPT, TSA, HSA; bỏ học bạ + CCNN/HSG. Lưu ý 2026 chia ngành cứng: Kỹ thuật/CNTT xét TSA, Kinh tế/Quản trị xét HSA.',
  },
  {
    school: 'ĐH Công nghệ – ĐHQGHN (UET)',
    status: 'Chưa công bố 2027 (Ref 2026)',
    hsa2027: 'Có (nòng cốt ĐHQGHN)',
    tsa2027: 'Không xét',
    highlight: 'Cơ cấu 2026 sẵn 3 PT: TN THPT, HSA (401), SAT (+TT). Sàn 2026: 24/30 (CNTT, AI, KHDL, ĐTVT) & 22/30 (ngành khác); năm 1 học tại Hòa Lạc.',
  },
  {
    school: 'ĐH Ngoại thương (FTU)',
    status: 'Chưa công bố 2027 (Ref 2026)',
    hsa2027: 'Ref 2026: Có (≥100)',
    tsa2027: 'Ref 2026: Có (≥70)',
    highlight: 'Rủi ro 2027: 2026 gộp HSA (Q01–Q03/Q21), TSA, V-ACT. Theo TT 95 (1 PT chỉ 1 bài ĐGNL), FTU nhiều khả năng phải rút gọn hoặc tách mã PT.',
  },
  {
    school: 'HV CNBCVT (PTIT)',
    status: 'Chưa công bố 2027 (Ref 2026)',
    hsa2027: 'Ref 2026: Có (≥75)',
    tsa2027: 'Ref 2026: Có (≥50)',
    highlight: '2026 dùng 5 PT/ngành; Kỹ thuật/CNTT bắt buộc HSA Lý+Hóa. Bắt buộc thu gọn về ≤3 PT/ngành và tách/chốt lại nhóm gộp HSA/TSA/V-ACT.',
  },
  {
    school: 'HV Kỹ thuật Mật mã (KMA)',
    status: 'Chưa công bố 2027 (Ref 2026)',
    hsa2027: 'Ref 2026: Có (≥69)',
    tsa2027: 'Ref 2026: Có (≥46,40)',
    highlight: '2026 xét TT, TN THPT, ĐGNL/ĐGTD (bắt buộc Lý+Hóa). 2027 có dư địa tách HSA và TSA thành 2 PT độc lập (cùng TN THPT tròn 3 PT) hoặc giữ 1 kỳ thi.',
  },
  {
    school: 'HV Ngân hàng (HVNH)',
    status: 'Chưa công bố 2027 (Ref 2026)',
    hsa2027: 'Ref 2026: Kết hợp (≥85)',
    tsa2027: 'Không xét',
    highlight: 'Xét HSA kết hợp (50% học bạ + 50% HSA, mã 600). Trần điểm cộng tối đa 3đ (2026) phải hạ xuống ≤0,50đ trong năm 2027.',
  },
  {
    school: 'HV Tài chính (HVTC)',
    status: 'Đính chính (Ref 2025–2026)',
    hsa2027: 'KHÔNG XÉT (bỏ từ 2025)',
    tsa2027: 'KHÔNG XÉT (bỏ từ 2025)',
    highlight: 'QĐ 270/QĐ-HVTC xác nhận đã bỏ xét trực tiếp cả HSA lẫn TSA từ 2025, chỉ xét tuyển thẳng, xét tuyển kết hợp và TN THPT.',
  },
];

export const NO_HSA_TSA_WARNINGS = [
  {
    code: 'HMU',
    name: 'Trường Đại học Y Hà Nội',
    methods2026: 'Tuyển thẳng (40%) và Điểm thi Tốt nghiệp THPT (60%)',
    note: 'Không sử dụng HSA hay TSA trong phương án tuyển sinh chính quy.',
  },
  {
    code: 'HLU',
    name: 'Trường Đại học Luật Hà Nội',
    methods2026: 'Tuyển thẳng, Học bạ 3 năm và Điểm thi Tốt nghiệp THPT',
    note: 'Không đưa HSA hay TSA vào các phương thức xét tuyển chính quy.',
  },
  {
    code: 'DAV & HVTC',
    name: 'Học viện Ngoại giao & Học viện Tài chính',
    methods2026: 'Tuyển thẳng, Xét kết hợp & Điểm thi TN THPT',
    note: 'DAV không xét HSA/TSA; HVTC (QĐ 270/QĐ-HVTC) đã bỏ xét trực tiếp cả HSA lẫn TSA từ 2025.',
  },
];

export const SCHOOL_SYSTEM_GROUPS = [
  {
    group: 'Hệ thống ĐHQG Hà Nội (12 đơn vị)',
    hsaSchools:
      'ĐH Công nghệ (UET/QHI), ĐH KHTN (QHT), ĐH KHXH&NV (USSH/QHX), ĐH Kinh tế (UEB/QHE), ĐH Ngoại ngữ (QHF), ĐH Y Dược (QHY/UMP), ĐH Giáo dục (QHS), ĐH Luật (QHL), ĐH Việt Nhật (VJU), Trường Quốc tế (QHQ), Trường QT&KD (QHD), Trường KH Liên ngành & Nghệ thuật (QHK)',
    tsaSchools: 'Không sử dụng TSA làm phương thức xét tuyển chủ đạo trong hệ thống ĐHQGHN',
    note: 'Toàn bộ 12 đơn vị đều xét HSA; một số trường đặt điều kiện cứng Phần 3 (USSH chỉ nhận Q21; VJU Chip bán dẫn chỉ nhận Q01–Q03).',
  },
  {
    group: 'Kỹ thuật – Công nghệ – Xây dựng – Giao thông',
    hsaSchools:
      'PTIT, HaUI, UTC, ĐH Công nghệ GTVT, ĐH Mỏ - Địa chất (HUMG), ĐH TN&MT HN, ĐH Hàng hải VN, UNETI, ĐH SPKT Hưng Yên / Nam Định / Vinh, ĐH Lâm nghiệp',
    tsaSchools:
      'HUST, PTIT (HN & TP.HCM), ĐH Xây dựng HN (HUCE), UTC, ĐH Công nghệ GTVT, ĐH Thủy lợi (TLU), HaUI, HUMG, ĐH Dầu khí VN, HV Kỹ thuật Mật mã, ĐH Hàng hải VN, ĐH Bách khoa Đà Nẵng, ĐH SPKT Hưng Yên / Nam Định / Vinh, ĐH TN&MT HN, ĐH Lâm nghiệp',
    note: 'HUST và HUCE là đầu tàu kỹ thuật của TSA; PTIT, HaUI, UTC, HUMG, Hàng hải VN nhận song song cả HSA & TSA.',
  },
  {
    group: 'Kinh tế – Tài chính – Thương mại – Chính sách',
    hsaSchools:
      'FTU, NEU, HV Ngân hàng (HVNH & Bắc Ninh), ĐH Thương mại (TMU), HV Chính sách & Phát triển, HV Hành chính & Quản trị công (HCH), ĐH Mở HN, ĐH Tài chính - QTKD, ĐH KT&QTKD Thái Nguyên',
    tsaSchools:
      'NEU, FTU, HV Tài chính (AOF), TMU, HV Chính sách & Phát triển, ĐH Lao động - Xã hội (HN), ĐH Kinh tế Nghệ An, ĐH Mở HN, ĐH Kinh doanh & Công nghệ HN',
    note: 'FTU, NEU, TMU, HV Chính sách & Phát triển xét cả hai; HVNH xét kết hợp 50% Học bạ + 50% HSA (không xét TSA).',
  },
  {
    group: 'Y – Dược & Khoa học Sức khỏe',
    hsaSchools:
      'ĐH Y Dược ĐHQGHN (QHY), ĐH Y Dược Thái Nguyên, ĐH Y khoa Phạm Ngọc Thạch, ĐH KT Y tế Hải Dương, ĐH Điều dưỡng Nam Định, ĐH Phenikaa, ĐH Đại Nam',
    tsaSchools: 'ĐH Dược Hà Nội (DKH), ĐH Phenikaa, ĐH Đại Nam, ĐH Văn Lang',
    note: 'ĐH Y Hà Nội (HMU) không xét HSA/TSA; ĐH Dược HN dùng TSA cho riêng ngành Dược học.',
  },
  {
    group: 'Quân đội, Sư phạm & Đa ngành vùng',
    hsaSchools:
      'Khối Học viện/Sĩ quan Quân đội (HVKTQS, HV Quân y, HV Hậu cần, Hải quân, PK-KQ, Biên phòng...), ĐH SP HN 2 (SP2), ĐH SP Thái Nguyên, ĐH Hồng Đức, Hải Phòng, Nha Trang, Đà Lạt, Tây Bắc, Hà Tĩnh',
    tsaSchools:
      'ĐH Hà Nội, ĐH Vinh, ĐH Hồng Đức, ĐH Hải Phòng, ĐH Hạ Long, ĐH Quy Nhơn, ĐH Khoa học Thái Nguyên, HV Phụ nữ VN, HV Quản lý Giáo dục',
    note: 'Quân đội ưu tiên HSA và QDA (HVKTQS chỉ nhận Q01–Q03; HV Quân y nhận Q01–Q07).',
  },
  {
    group: 'Đại học Tư thục tiêu biểu',
    hsaSchools:
      'ĐH FPT, Phenikaa, Thăng Long, Đại Nam, Văn Lang, Nguyễn Tất Thành, Hoa Sen, Greenwich, QT Hồng Bàng, Đông Đô, Thành Đô',
    tsaSchools:
      'Phenikaa, Thăng Long, Đại Nam, Văn Lang, Công nghệ Đông Á, Đông Đô, Thành Đô, Nguyễn Trãi, Chu Văn An',
    note: 'Ngưỡng sàn linh hoạt (thường ≥50 TSA hoặc 60–75 HSA); nhóm Sức khỏe/Luật thường yêu cầu sàn cao hơn (ví dụ ≥60 TSA).',
  },
];

export const KEY_SCHOOL_THRESHOLDS = [
  {
    school: 'ĐH Ngoại thương (FTU)',
    floor: 'HSA ≥ 100/150 • TSA ≥ 70/100',
    conversion: 'Thang 30: 27 + 0,06 × (HSA − 100) (2026 ghi nhận +1,0đ cân bằng phân vị). Thang 40: nhân 4/3. Tổ hợp A01, D01–D07 thấp hơn A00 1,0đ.',
    constraints: 'Phần 3 Khoa học bắt buộc Lý + Hóa (Q01–Q03) hoặc Tiếng Anh (Q21). Ngôn ngữ TM bắt buộc Q21.',
  },
  {
    school: 'ĐH Kinh tế Quốc dân (NEU)',
    floor: 'HSA ≥ 85/150 • TSA ≥ 60/100',
    conversion: 'Bảng phân vị theo khoảng: HSA 98–112 ↔ 26–28; TSA 66,19–77,90 ↔ 26–28 (105 HSA ≈ 27,12đ).',
    constraints: 'Không phân biệt mã Phần 3 HSA; không lệch A00/A01/D01/D07; bỏ cộng 0,75 IELTS; Luật yêu cầu Toán ≥ 6.',
  },
  {
    school: 'ĐH Bách khoa Hà Nội (HUST)',
    floor: 'Chỉ dùng TSA (K00) • Không xét HSA',
    conversion: 'Nội suy tuyến tính theo tổ hợp gốc (61,33–68,17 TSA ↔ 26,23–27,82 A00; 65 TSA ≈ 27,08 A00).',
    constraints: 'Chấp nhận TSA 2 năm (2025/2026 cho mùa 2026). IELTS 5.0 quy đổi 8đ tiếng Anh ở PT kết hợp/THPT.',
  },
  {
    school: 'ĐH Công nghệ – ĐHQGHN (UET)',
    floor: 'Sàn ĐHQGHN ≥ 19/30 • Sàn UET 2026: 22/30',
    conversion: 'Bảng phân vị A00 ĐHQGHN: 100 HSA = 26,00; 105 HSA = 26,75; 110 HSA = 27,51.',
    constraints: 'Cộng điểm khuyến khích vào bài HSA không có Tiếng Anh theo quy định; năm nhất học tại Hòa Lạc.',
  },
  {
    school: 'HV Công nghệ BCVT (PTIT)',
    floor: 'HSA ≥ 75/150 • TSA ≥ 50/100',
    conversion: 'Quy đổi từng ngành theo bảng phân vị (VD ngành AI: 25,00 THPT ↔ 93,83 HSA ↔ 58,30 TSA).',
    constraints: 'Kỹ thuật/CNTT bắt buộc Lý + Hóa (Q01–Q03); Q21 chỉ xét Kinh doanh – Quản lý & Báo chí – Truyền thông.',
  },
  {
    school: 'HV Ngân hàng (HVNH)',
    floor: 'HSA ≥ 85/150 (PTXT 2.2) • Không dùng TSA',
    conversion: 'ĐXT = 50% Học bạ + 50% HSA quy đổi + ĐC + ĐƯT.',
    constraints: 'Cần học bạ 3 năm THPT của tổ hợp tương ứng cao để tối ưu tổng điểm ghép.',
  },
  {
    school: 'ĐH Y Dược – ĐHQGHN (QHY)',
    floor: 'Đạt ngưỡng sàn Sức khỏe Bộ GD&ĐT (18–22đ)',
    conversion: 'Bảng phân vị ĐHQGHN (2026: Y khoa 27,43 ↔ 105 HSA; Dược 23,39 ↔ 79 HSA).',
    constraints: 'Y/RHM/ĐD/KTXN/KTHA cần Sinh – Hóa; Dược cần Hóa – Lý. ĐD/KTXN/KTHA yêu cầu ĐTB Sinh 12 ≥ 7,0, học lực Khá, TN THPT ≥ 16,50.',
  },
  {
    school: 'ĐH KHXH&NV – ĐHQGHN (USSH)',
    floor: 'Xét HSA (PT 401)',
    conversion: 'Bảng phân vị D01 ĐHQGHN: 100 HSA = 24,27; 105 HSA = 25,01; 110 HSA = 25,76; 120 HSA = 27,23.',
    constraints: 'CHỈ chấp nhận mã Q21 (Toán – Văn – Tiếng Anh), không xét các mã Khoa học Q01–Q10.',
  },
  {
    school: 'ĐH Công nghiệp HN (HaUI) & ĐH Thương mại (TMU)',
    floor: 'HaUI: HSA ≥ 75, TSA ≥ 50 • TMU: TSA ≥ 50',
    conversion: 'HaUI: 75 HSA = 20,48; 50 TSA = 22,00; 65 TSA = 27,00. TMU: 105 HSA = 26,50.',
    constraints: 'HaUI có ngưỡng riêng cho Vi mạch bán dẫn (dự kiến sàn 18,00 & chuẩn QĐ 1314/QĐ-BGDĐT).',
  },
];

// Nội suy điểm quy đổi tham chiếu từ các mốc công bố năm 2026 trong báo cáo (chỉ mang tính tham khảo)
function interpolatePiecewise(x, points) {
  if (x <= points[0][0]) return points[0][1];
  if (x >= points[points.length - 1][0]) return points[points.length - 1][1];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    if (x >= x1 && x <= x2) {
      return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
    }
  }
  return points[0][1];
}

export function estimateHsaConversions(hsa) {
  const clamped = Math.max(0, Math.min(150, Number(hsa) || 0));
  // Các mốc tham chiếu trực tiếp từ báo cáo 2026:
  // UET (A00 ĐHQGHN): 79->22.48, 94->25.00, 100->26.00, 105->26.75, 110->27.51, 129->29.85
  const uetA00 = interpolatePiecewise(clamped, [
    [60, 17.5],
    [75, 21.5],
    [79, 22.48],
    [94, 25.0],
    [100, 26.0],
    [105, 26.75],
    [110, 27.51],
    [129, 29.85],
    [150, 30.0],
  ]);

  // NEU: 85->23.4, 98->26.0, 105->27.12, 112->28.0, 129->28.9
  const neu = interpolatePiecewise(clamped, [
    [60, 18.0],
    [85, 23.4],
    [98, 26.0],
    [105, 27.12],
    [112, 28.0],
    [129, 28.9],
    [150, 30.0],
  ]);

  // FTU (công thức gốc 27 + 0.06*(HSA-100) từ mốc >=100, chưa cộng +1.0 điều chỉnh 2026)
  const ftuEligible = clamped >= 100;
  const ftuBase = ftuEligible ? Math.min(30, 27 + 0.06 * (clamped - 100)) : null;

  // USSH / ĐH Luật ĐHQGHN (D01 ĐHQGHN): 100->24.27, 105->25.01, 110->25.76, 119->27.00, 120->27.23
  const vnuD01 = interpolatePiecewise(clamped, [
    [60, 17.0],
    [80, 21.3],
    [100, 24.27],
    [105, 25.01],
    [110, 25.76],
    [119, 27.0],
    [120, 27.23],
    [135, 29.2],
    [150, 30.0],
  ]);

  // HaUI: 75->20.48, 94->25.0, 105->26.6
  const haui = interpolatePiecewise(clamped, [
    [60, 17.0],
    [75, 20.48],
    [94, 25.0],
    [105, 26.6],
    [120, 28.5],
    [150, 30.0],
  ]);

  return {
    uetA00: Number(uetA00.toFixed(2)),
    neu: Number(neu.toFixed(2)),
    ftuBase: ftuBase !== null ? Number(ftuBase.toFixed(2)) : null,
    ftuEligible,
    vnuD01: Number(vnuD01.toFixed(2)),
    haui: Number(haui.toFixed(2)),
  };
}

export function estimateTsaConversions(tsa) {
  const clamped = Math.max(0, Math.min(100, Number(tsa) || 0));
  // HUST (A00): 50->23.0, 61.33->26.23, 65->27.08, 68.17->27.82, 76.50->28.98, 79.26->29.27, 82.12->29.54
  const hustA00 = interpolatePiecewise(clamped, [
    [40, 19.0],
    [50, 23.0],
    [61.33, 26.23],
    [65, 27.08],
    [68.17, 27.82],
    [76.5, 28.98],
    [79.26, 29.27],
    [82.12, 29.54],
    [90, 29.9],
    [100, 30.0],
  ]);

  // NEU: 60.63->24.0, 66.19->26.0, 77.90->28.0
  const neuEligible = clamped >= 60;
  const neu = neuEligible
    ? interpolatePiecewise(clamped, [
        [60, 23.8],
        [60.63, 24.0],
        [66.19, 26.0],
        [77.9, 28.0],
        [90, 29.5],
        [100, 30.0],
      ])
    : null;

  // HaUI: 50->22.00, 65->27.00, 75->28.8
  const hauiEligible = clamped >= 50;
  const haui = hauiEligible
    ? interpolatePiecewise(clamped, [
        [50, 22.0],
        [65, 27.0],
        [75, 28.8],
        [90, 29.8],
        [100, 30.0],
      ])
    : null;

  // PTIT: 50.97->21.93, 52.48->23.00, 58.30->25.00, 61.64->26.00, 65.03->26.91
  const ptitEligible = clamped >= 50;
  const ptit = ptitEligible
    ? interpolatePiecewise(clamped, [
        [50, 21.5],
        [50.97, 21.93],
        [52.48, 23.0],
        [58.3, 25.0],
        [61.64, 26.0],
        [65.03, 26.91],
        [75, 28.5],
        [100, 30.0],
      ])
    : null;

  return {
    hustA00: Number(hustA00.toFixed(2)),
    neu: neu !== null ? Number(neu.toFixed(2)) : null,
    neuEligible,
    haui: haui !== null ? Number(haui.toFixed(2)) : null,
    hauiEligible,
    ptit: ptit !== null ? Number(ptit.toFixed(2)) : null,
    ptitEligible,
  };
}

export const CAREER_GROUPS = [
  {
    id: 'it-ai-cyber',
    index: 1,
    title: 'Công nghệ Thông tin, AI, Khoa học Dữ liệu & An toàn Thông tin',
    shortTitle: 'CNTT • AI • Dữ liệu • Bảo mật',
    q02Status: 'full',
    q02Label: 'Mở khóa trọn vẹn (Q02 + TSA)',
    examSupport: 'BOTH',
    hotMajors: [
      'Khoa học Dữ liệu & Trí tuệ Nhân tạo (AI)',
      'Khoa học Máy tính & An toàn không gian số (Cyber Security)',
      'Kỹ thuật Máy tính & Kỹ thuật Dữ liệu',
      'Khoa học tính toán cho các hệ thống thông minh (HUST mở mới 2026)',
      'Hệ thống thông tin quản lý (MIS) & AI trong tài chính kế toán (AOF)',
      'Tích hợp KHMT – KHDL – AI trong kinh tế & kinh doanh (FTU)',
    ],
    outlook2030:
      'Gartner dự báo chi tiêu CNTT toàn cầu đạt 5,26 nghìn tỷ USD vào 2030 (+6,8%/năm). Việt Nam đặt mục tiêu 10.000 nhân lực AI trình độ cao vào 2030; đầu tư CNTT ước tăng 11,4%/năm cho kinh tế số 74 tỷ USD. AI thay đổi ~40% kỹ năng nghề, thanh lọc lập trình viên thuần túy nhưng khát chuyên gia AI/Data/Security (lương tham khảo: Fresher 8–15tr, Senior 40–60tr, AI/CTO >100tr/tháng).',
    constraints:
      'Xét mạnh cả HSA và TSA. PTIT & FTU yêu cầu Phần 3 HSA bắt buộc có Lý + Hóa (Q01–Q03) cho khối công nghệ; HUST chỉ xét TSA; UET xét HSA theo bảng phân vị A00; NEU nhận cả HSA (≥85) và TSA (≥60).',
    cutoffs2026: [
      { school: 'HUST (TSA)', details: 'KHDL & AI 82,12 (29,54); KHMT 79,26 (29,27); An toàn KGS 76,79 (29,01); KT Máy tính 75,84; Global ICT 74,31; KH tính toán HTTM 69,17; CNTT Việt-Nhật 67,83' },
      { school: 'UET – ĐHQGHN (HSA)', details: 'KHMT 26,86; KHDL 26,85; KT Máy tính 26,63; AI 26,26; Mạng MT 26,00; HTTT 25,85; CNTT 25,00 (~94–106 HSA bảng A00)' },
      { school: 'FTU (HSA/TSA)', details: 'Tích hợp KHMT – KHDL – AI: 34,66/40' },
      { school: 'NEU (HSA/TSA)', details: 'HTTT quản lý 28,01; HTTT 27,09; KHDL 26,52; KHMT 26,19; ATTT 26,00; CNTT 25,68; AI 25,64; KT Phần mềm 25,00' },
      { school: 'PTIT (HSA / TSA)', details: 'KHDL 100,34 / 61,64 (26,00); ATTT 95,34 / 59,04 (25,22); AI 93,83 / 58,30 (25,00); KT Dữ liệu 85,38 / 54,20 (23,70); CNTT 81,64 / 52,48 (23,00)' },
      { school: 'QHT, AOF, HUCE', details: 'QHT: KHDL 26,06, KHMT&TT 25,28 • AOF: KHDL Tài chính 25,92, AI trong TCKT 25,78 • HUCE: ATTT 24,86, KHDL 24,67, CNTT 23,76' },
    ],
    keyInsight:
      'Phân tách mạnh giữa công nghệ lõi (AI, KHDL, KHMT, ATTT giữ đỉnh 82,12 TSA) và CNTT đại trà (hạ nhiệt về 23,00–25,00). Thí sinh cần đầu tư Toán xác suất – thống kê, đại số tuyến tính và thiết kế hệ thống.',
  },
  {
    id: 'semiconductor-automation',
    index: 2,
    title: 'Kỹ thuật Bán dẫn, Vi mạch, Tự động hóa, Cơ điện tử, Điện & Ô tô / Hàng không',
    shortTitle: 'Bán dẫn • Tự động hóa • Cơ điện tử',
    q02Status: 'full',
    q02Label: 'Mở khóa trọn vẹn (Q02 + TSA)',
    examSupport: 'BOTH',
    hotMajors: [
      'Kỹ thuật Điều khiển và Tự động hóa (dẫn đầu điểm chuẩn nhiều trường 2026)',
      'Kỹ thuật Vi điện tử & Công nghệ nano • Công nghệ Vi mạch bán dẫn',
      'Hệ thống nhúng thông minh & IoT / AIoT',
      'UAV và Robot di động tự hành (PTIT mở mới 2026) • Robot & AI (HaUI)',
      'Đường sắt tốc độ cao & Đường sắt đô thị (HUCE, UTC)',
      'Kỹ thuật Ô tô / Xe năng lượng mới thông minh (TLU) • Hàng không – Vũ trụ',
    ],
    outlook2030:
      'Toàn cầu dự báo thiếu ~1 triệu kỹ sư bán dẫn vào 2030. Việt Nam đặt mục tiêu đào tạo ≥50.000 kỹ sư bán dẫn đến 2030 (năm 2026 mới có ~7.000 kỹ sư thiết kế). Quy mô đào tạo khối kỹ thuật – công nghệ đến 2030 dự kiến vượt 2,7 triệu SV, ưu tiên Điện – Điện tử, Cơ điện tử, Tự động hóa và Ô tô.',
    constraints:
      'TSA là mũi nhọn chủ đạo (HUST, HUCE, PTIT, HaUI, UTC, TLU, HUMG); HSA phủ UET, QHT, VJU, PTIT, HaUI, UTC, HVKTQS. Vi mạch bán dẫn tuân thủ chuẩn QĐ 1314/QĐ-BGDĐT; VJU, PTIT, HVKTQS bắt buộc Lý + Hóa (Q01–Q03).',
    cutoffs2026: [
      { school: 'HUST (TSA)', details: 'ĐK & Tự động hóa 76,50 (28,98); Vi điện tử & Nano 73,59 (28,64); ĐTVT 73,13; Cơ điện tử 72,47; HT nhúng IoT 72,00; KT Điện 70,95; Hàng không 66,20; Ô tô 66,11; PFIEV 63,53' },
      { school: 'UET – ĐHQGHN (HSA)', details: 'ĐK & Tự động hóa 27,78 (cao nhất trường); Cơ điện tử 26,86; ĐTVT 26,29; Cơ kỹ thuật 26,13; KT Robot 26,05; KT Không gian 24,49' },
      { school: 'HUCE & HaUI', details: 'HUCE: ĐK&TĐH 28,00 (cao nhất), Cơ điện tử 26,67, Đường sắt TĐC 24,26 • HaUI: ĐK&TĐH 27,39 (cao nhất), Cơ điện tử 26,50, Robot&AI 25,65' },
      { school: 'PTIT (HSA / TSA)', details: 'ĐK & TĐH 105,79 / 65,03 (26,91 – cao nhất); Vi mạch bán dẫn 98,22 / 60,46 (25,64); ĐTVT 95,06 / 58,91; AIoT 90,19 / 56,52; UAV & Robot 52,82 TSA' },
      { school: 'UTC, QHT, HUMG, TLU', details: 'UTC: ĐK&TĐH, Cơ khí, Cơ điện tử >26,0 (đỉnh 26,50) • QHT: CN bán dẫn 25,43 • HUMG: ĐK&TĐH 24,75 • TLU: ĐK&TĐH 24,64 (đỉnh 65,47 TSA)' },
    ],
    keyInsight:
      'Sự đổi ngôi rõ rệt năm 2026: Điều khiển – Tự động hóa và Vi mạch bán dẫn dẫn đầu điểm chuẩn tại hầu hết trường kỹ thuật phía Bắc nhờ làn sóng FDI công nghệ cao, xe điện và đường sắt tốc độ cao.',
  },
  {
    id: 'economics-fintech-audit',
    index: 3,
    title: 'Kinh tế, Tài chính – Ngân hàng, Fintech, Kế toán – Kiểm toán & QTKD',
    shortTitle: 'Kiểm toán • Tài chính • Fintech',
    q02Status: 'full',
    q02Label: 'Mở khóa trọn vẹn (Q02 + TSA)',
    examSupport: 'BOTH',
    hotMajors: [
      'Kiểm toán & Kiểm toán tích hợp chứng chỉ quốc tế (ICAEW CFAB, ACCA)',
      'Công nghệ Tài chính (Fintech) & Ngân hàng số • Tài chính bền vững (FTU)',
      'Phân tích kinh doanh (Business Analytics – BA) & Phân tích dữ liệu kinh tế (EDA)',
      'Khoa học tính toán tài chính & bảo hiểm (Actuary)',
      'Quản trị rủi ro định lượng (NEU mở mới 2026) • Kinh tế số',
    ],
    outlook2030:
      'Tài chính – Fintech nằm trong nhóm 8 lĩnh vực dẫn đầu đến 2030. Tác vụ hạch toán và giao dịch viên truyền thống thu hẹp trước tự động hóa; nhân sự mạnh định lượng, dữ liệu số và có chứng chỉ quốc tế (ACCA, ICAEW, CFA) giữ lợi thế bền vững.',
    constraints:
      'HSA phủ FTU (≥100), NEU (≥85), HVNH (≥85 + 50% học bạ), UEB, TMU, PTIT (≥75). TSA mở khóa NEU (≥60), FTU (≥70), AOF, TMU (≥50), PTIT (≥50), HUST (QL Công nghiệp/TC-NH/BA), HV Chính sách & Phát triển (≥50).',
    cutoffs2026: [
      { school: 'NEU (HSA/TSA)', details: 'Kiểm toán 28,84 (cao nhất trường); Kiểm toán ICAEW 28,25; KT Đầu tư 27,56; Fintech 27,52; TC-NH 27,43; BA 27,40; Kế toán 27,30; EDA 27,24; QTKD 26,85; Actuary 26,44' },
      { school: 'FTU (HSA ≥100)', details: 'TT Tài chính – Ngân hàng 28,70; Kế toán – Kiểm toán / ACCA 27,10; TC-NH / Fintech & TC bền vững 27,00; TT QTKD 26,75; CLC/TC QTKD 26,60' },
      { school: 'AOF (HV Tài chính)', details: 'Kiểm toán 28,07 (cao nhất trường); Kế toán 26,70; TC-NH 26,66; KT Đầu tư 26,56; Kinh tế số 26,00; QTKD 25,72; CLC ACCA/ICAEW 21,91–24,68' },
      { school: 'HVNH & UEB', details: 'HVNH (50% HB + 50% HSA): Kiểm toán, Tài chính >26,00 • UEB (ĐHQGHN): Kế toán 24,54 (103 HSA); Kinh tế 24,44 (101); TC-NH & QTKD 24,40 (101)' },
      { school: 'TMU, PTIT, HUST', details: 'TMU: Kiểm toán 24,5–25,0; TC-NH 23,75–24,25 • PTIT: Fintech 82,87/53,04 (23,23) • HUST (TSA): QL Công nghiệp 61,63; TC-NH 59,34; BA 55,21' },
    ],
    keyInsight:
      'Kiểm toán đồng loạt vươn lên đứng số 1 tại NEU (28,84) và AOF (28,07) năm 2026, phản ánh xu hướng ưu tiên ngành có khung chuẩn nghề nghiệp quốc tế rõ ràng và hàm lượng định lượng cao.',
  },
  {
    id: 'commerce-logistics-martech',
    index: 4,
    title: 'Thương mại Quốc tế, Kinh doanh Quốc tế, Logistics & Marketing số',
    shortTitle: 'Logistics • KDQT • TMĐT • MarTech',
    q02Status: 'full',
    q02Label: 'Mở khóa trọn vẹn (Q02 + TSA)',
    examSupport: 'BOTH',
    hotMajors: [
      'Kinh tế đối ngoại • KDQT & Phân tích dữ liệu kinh doanh (FTU i-Hons)',
      'Logistics toàn cầu & Chuỗi cung ứng • Công nghệ Logistics (NEU)',
      'Logistics trong kinh tế tầm thấp (PTIT mở mới 2026)',
      'Thương mại điện tử • Kinh doanh số',
      'Công nghệ Marketing (MarTech – NEU) • Marketing số',
    ],
    outlook2030:
      'Bộ Công Thương (2025) dự báo đến 2030 Việt Nam cần bổ sung >1 triệu lao động logistics (gồm ~200.000 nhân lực chất lượng cao). TMĐT đạt 25 tỷ USD (2025) cùng làn sóng China+1 đẩy mạnh nhu cầu chuỗi cung ứng (lương tham khảo: Operations 12–20tr, Supply Chain Manager 35–70tr, Head of Logistics 80–150tr/tháng).',
    constraints:
      'Xét rộng rãi cả HSA và TSA tại FTU, NEU, TMU, PTIT, UTC, HUCE, HUST, HVNH, AOF, UEB. Lưu ý FTU yêu cầu HSA ≥100 (có Lý+Hóa hoặc Tiếng Anh) và trừ 1,0đ nếu dùng tổ hợp có ngoại ngữ so với A00.',
    cutoffs2026: [
      { school: 'FTU (HSA ≥100)', details: 'TT Kinh tế đối ngoại 29,70 (cao nhất trường); i-Hons KDQT & PT dữ liệu 29,50; CLC/TC KTĐN & KDQT 28,75; Logistics toàn cầu 28,70; Marketing số 27,20' },
      { school: 'NEU (HSA/TSA)', details: 'TMĐT 28,62; Logistics & QLCCU 28,53; KDQT 28,50; KTQT 28,30; Marketing 27,99; Công nghệ Logistics 27,39; Kinh doanh số 26,84; MarTech 26,68' },
      { school: 'TMU & HVNH & AOF', details: 'TMU: Logistics 26,5–27,0 (cao nhất); KDQT 25,25–25,75 • HVNH: KDQT 26,61 (cao nhất) • AOF: Marketing 26,29; KDQT ICAEW 25,37; Hải quan & Logistics 24,44' },
      { school: 'UEB, UTC, HUCE', details: 'UEB: KTQT 25,17 (106 HSA – cao nhất) • UTC: Logistics >26,00 • HUCE: Logistics & QLCCU 25,45' },
      { school: 'PTIT & HUST', details: 'PTIT: Logistics 89,99/56,42 (24,44); TMĐT 84,63/53,86 (23,56); Logistics tầm thấp 50,27 TSA (20,54) • HUST (TSA): Logistics CT tiên tiến 59,64' },
    ],
    keyInsight:
      'Nhóm có điểm chuẩn cao nhất khối Kinh tế (FTU 29,70; NEU 28,62). Xu hướng "công nghệ hóa" (Công nghệ Logistics, MarTech, Logistics tầm thấp) tạo lợi thế lớn cho thí sinh giỏi Toán – tư duy hệ thống từ TSA/Q02.',
  },
  {
    id: 'health-pharma-biomed',
    index: 5,
    title: 'Y – Dược, Công nghệ Sinh học, Kỹ thuật Y sinh & Khoa học Sức khỏe',
    shortTitle: 'Y khoa • Dược học • KT Y sinh',
    q02Status: 'partial',
    q02Label: 'Vùng mù Y/RHM (cần Sinh) • Mở Dược & KT Y sinh',
    examSupport: 'BOTH',
    hotMajors: [
      'Y khoa & Răng – Hàm – Mặt (cần Sinh học)',
      'Dược học • Hóa dược • Sinh dược học (QHT)',
      'Kỹ thuật Y sinh & Vật lý Y khoa (HUST)',
      'Kỹ thuật Xét nghiệm y học • Kỹ thuật Hình ảnh y học • Điều dưỡng',
      'Kinh tế Y tế (NEU) • Công nghệ Sinh học',
    ],
    outlook2030:
      'Y tế số & Chăm sóc sức khỏe thuộc nhóm ngành dẫn đầu đến 2030. Già hóa dân số và mở rộng giường bệnh khiến nhân lực y tế tại nhiều cơ sở vẫn thấp hơn định mức kế hoạch đến 2030.',
    constraints:
      'Sàn Bộ GD&ĐT khối Sức khỏe 2026: 18–22đ. HMU (ĐH Y HN) KHÔNG xét HSA/TSA. QHY: Y/RHM/ĐD/KTXN/KTHA cần Sinh – Hóa (B00/D08); Dược cần Hóa – Lý (A00/D07). ĐD/KTXN/KTHA yêu cầu ĐTB Sinh 12 ≥ 7,0, học lực Khá, TN THPT ≥ 16,50. DKH dùng TSA riêng ngành Dược học.',
    cutoffs2026: [
      { school: 'ĐH Y Dược ĐHQGHN (QHY – HSA)', details: 'Y khoa 27,43 (105 HSA); RHM 27,19 (103); Dược học 23,39 (79); KTXN Y học 23,21 (80); Điều dưỡng 22,76 (81, +3,76đ); KT Hình ảnh 22,51 (82)' },
      { school: 'ĐH Dược Hà Nội (DKH)', details: 'Dược học 23,50 THPT / 78 TSA (PT3: 18,83); Hóa dược 22,75; Hóa học 22,10; CN Sinh học 21,35' },
      { school: 'HUST (TSA)', details: 'Kỹ thuật Y sinh 65,29 (CTTT 63,53); Vật lý Y khoa 61,46; KT Sinh học 55,56 (CTTT 45,07); KT Hóa dược 46,51' },
      { school: 'QHT & UET (HSA)', details: 'QHT: Hóa dược 23,85; CN Sinh học 23,20; Sinh dược học 22,24 • UET: CN Sinh học 22,48 (79 HSA)' },
      { school: 'Tham chiếu (không HSA/TSA)', details: 'ĐH Y Hà Nội (HMU) 2026: Y khoa 28,50; RHM 27,57 (chỉ tuyển thẳng & TN THPT)' },
    ],
    keyInsight:
      'Thí sinh thi Q02 (không có Sinh) vẫn mở rộng cửa vào Dược học (QHY, DKH bằng TSA), Kỹ thuật Y sinh / Vật lý Y khoa (HUST) và Hóa dược (QHT). Lưu ý Điều dưỡng QHY tăng +3,76đ và khác biệt bảng quy đổi A00 vs B00.',
  },
  {
    id: 'law-ir-public-policy',
    index: 6,
    title: 'Luật, Quan hệ Quốc tế, Kinh tế Chính trị & Hành chính Công',
    shortTitle: 'Luật KT/TMQT • Chính sách công',
    q02Status: 'partial',
    q02Label: 'Mở Luật NEU/FTU/AOF/HCH • USSH cần Q21',
    examSupport: 'BOTH',
    hotMajors: [
      'Luật Thương mại quốc tế • Luật Kinh tế & Kinh doanh số (FTU)',
      'Luật Kinh doanh • Luật Dân sự & Tố tụng dân sự',
      'Kinh tế Chính trị quốc tế (FTU)',
      'Quốc tế học • Chính trị học',
      'Quản lý công & Chính sách (NEU E-PMP) • Hành chính công (HCH)',
    ],
    outlook2030:
      'Hội nhập sâu và hoàn thiện thể chế kinh tế số tạo nhu cầu ổn định cho nhân lực luật thương mại – công nghệ thạo ngoại ngữ (In-house Legal về dữ liệu số, SHTT, M&A), trong khi tra cứu văn bản đơn thuần được AI hỗ trợ mạnh.',
    constraints:
      'CẢNH BÁO: ĐH Luật HN (HLU) và Học viện Ngoại giao (DAV) năm 2026 KHÔNG xét HSA/TSA. QHL (Luật ĐHQGHN) quy đổi theo bảng D01; NEU (HSA ≥85 / TSA ≥60) yêu cầu Toán ≥ 6; FTU (HSA ≥100); USSH chỉ nhận Q21 Tiếng Anh; Đại Nam xét TSA ≥60.',
    cutoffs2026: [
      { school: 'NEU (HSA/TSA)', details: 'Luật Kinh tế 26,62; Luật TMQT 26,38; Luật Kinh doanh 25,68; Luật 25,52; Quản lý công 25,37; E-PMP 24,05' },
      { school: 'FTU (HSA ≥100)', details: 'Luật TMQT, Luật KDQT, Luật KT & KD số, Luật Dân sự, Kinh tế CTQT đồng mức 25,00 (A00)' },
      { school: 'AOF & HCH', details: 'AOF: Luật Kinh doanh 25,57; QL Tài chính công 25,22 • HV Hành chính & QT công (HCH – HSA): 22,70–23,90' },
      { school: 'USSH & HNUE & QHL', details: 'USSH (Q21): Chính trị học 22,70, Quốc tế học 22,00 • HNUE: Quốc tế học 25,03 • QHL: quy đổi bảng D01 (119 HSA ↔ 27,00)' },
    ],
    keyInsight:
      'Lợi thế chênh lệch bảng quy đổi cực lớn cho thí sinh Q02: 105 HSA quy đổi 27,12đ tại NEU (dư đỗ cả 4 ngành Luật) và 27,30đ gốc tại FTU (mức chuẩn 25,00), nhưng theo bảng D01 tại QHL chỉ còn ~25,01đ.',
  },
  {
    id: 'media-design-languages',
    index: 7,
    title: 'Báo chí, Truyền thông Đa phương tiện, PR, Thiết kế Đồ họa & Ngôn ngữ',
    shortTitle: 'Truyền thông • Thiết kế Game • Ngôn ngữ',
    q02Status: 'blindspot',
    q02Label: 'Vùng mù Q21 (USSH, Ngôn ngữ FTU) • Mở hướng công nghệ (HUST/PTIT/UET)',
    examSupport: 'BOTH',
    hotMajors: [
      'Truyền thông đa phương tiện • Công nghệ đa phương tiện • Quan hệ công chúng (PR)',
      'Thiết kế đồ họa Game & Thiết kế phát triển Game (PTIT mở mới 2026)',
      'Công nghệ công nghiệp văn hóa số (PTIT) • Thiết kế công nghiệp & Đồ họa (UET)',
      'Quản trị công nghiệp sáng tạo (NEU) • Kinh doanh sáng tạo & CN văn hóa (FTU)',
      'Ngôn ngữ Trung / Anh / Nhật / Hàn thương mại & KH–CN (FTU, QHF, HUST)',
    ],
    outlook2030:
      'Văn hóa – Nghệ thuật số nằm trong các lĩnh vực mở rộng 2025–2035. Biên dịch thuần túy và nội dung đại trà chịu sức ép thay thế từ AI tạo sinh; cơ hội dài hạn thuộc về nhân sự kết hợp sáng tạo, công nghệ số và ngoại ngữ gắn thương mại/kỹ thuật.',
    constraints:
      'HSA mã Q21 (Tiếng Anh) là nòng cốt: USSH & Ngôn ngữ thương mại FTU (thang 40) bắt buộc Q21. Tuy nhiên, PTIT (nhận Q01–Q03, Q21, TSA ≥50), HUST (TSA), UET (HSA), NEU đều mở hướng Truyền thông số – Thiết kế Game – Ngoại ngữ KH&CN mà không cần Q21 hay thi năng khiếu.',
    cutoffs2026: [
      { school: 'FTU (Q21, thang 40)', details: 'Tiếng Trung TM 36,00; Tiếng Anh TM 33,88; Tiếng Pháp TM 32,25; Tiếng Nhật TM 32,15 (KD sáng tạo & CNVH thang 30: 25,00)' },
      { school: 'QHF & NEU', details: 'QHF (ĐH Ngoại ngữ ĐHQGHN): 21,05–28,12 (NN Trung 25,65; Pháp 21,45) • NEU: PR 27,58; NN Anh 26,46; QT giải trí & sự kiện 25,89; QT CN sáng tạo 24,08' },
      { school: 'HUST (TSA)', details: 'Truyền thông số & KTĐPT 66,71 (27,48); Tiếng Trung KH&CN 63,55 (25,50); Tiếng Anh KH&CN 53,98; Tiếng Hàn KH&CN 53,92' },
      { school: 'USSH (bắt buộc Q21)', details: 'Truyền thông ĐPT 25,50 (A01); PR 24,20; Hàn Quốc học 22,73; Báo chí 22,00; Nhật Bản học 21,60' },
      { school: 'PTIT, UET, HUMG', details: 'PTIT: TTĐPT 90,67/56,76 (24,54); Thiết kế Game 81,11/52,23 (22,90); PR 78,61/51,13 • UET: Thiết kế CN & Đồ họa 23,00 • HUMG: NN Trung 24,60' },
    ],
    keyInsight:
      'Tiếng Trung bứt tốc mạnh mẽ nhất toàn hệ thống (36,00/40 FTU; 63,55 TSA HUST). Học sinh TSA/Q02 yêu thích Truyền thông – Thiết kế hoàn toàn đi được hướng công nghệ tại HUST, PTIT, UET.',
  },
  {
    id: 'education-science-energy-agri',
    index: 8,
    title: 'Sư phạm, Khoa học Cơ bản, Năng lượng Tái tạo, Môi trường & Nông nghiệp CNC',
    shortTitle: 'Sư phạm • Hạt nhân • NL Tái tạo • KHTN',
    q02Status: 'full',
    q02Label: 'Mở rộng Q02 + TSA (Lưu ý Sư phạm NV1–NV5)',
    examSupport: 'BOTH',
    hotMajors: [
      'Sư phạm Toán / Lý / Hóa / Văn / Sử / Anh (và lớp dạy bằng Tiếng Anh)',
      'Hệ thống điện & Năng lượng tái tạo (HUST) • Kỹ thuật Năng lượng (UET)',
      'Kỹ thuật Hạt nhân & Vật lý Kỹ thuật (HUST, QHT)',
      'Công nghệ Môi trường & Phát triển bền vững / ESG (NEU)',
      'Nông nghiệp thông minh & bền vững (VJU) • Công nghệ Nông nghiệp (UET)',
    ],
    outlook2030:
      'Cam kết Net Zero 2050 đưa Năng lượng tái tạo & ESG vào nhóm dẫn đầu đến 2030 (cần hàng chục nghìn nhân lực). Viện Năng lượng nguyên tử VN dự báo mỗi lò điện hạt nhân cần ~1.000 nhân sự (mục tiêu 2.000 người năm 2030; 2.500 người năm 2035). Quốc gia phấn đấu 12 nhân lực R&D/vạn dân vào 2030.',
    constraints:
      'QUY ĐỊNH CỨNG SƯ PHẠM: Chỉ xét từ NV1 đến NV5 trên cổng Bộ GD&ĐT. QHS quy định mã Q01–Q07/Q21 theo từng môn SP; HNUE trọng tâm kỳ thi riêng SPT; VNUA có kỳ thi riêng.',
    cutoffs2026: [
      { school: 'ĐH Giáo dục – ĐHQGHN (QHS)', details: 'SP Toán 27,55; SP Ngữ văn 27,19; SP Lịch sử & GD Tiểu học 27,18 (toàn trường 19,50–27,55)' },
      { school: 'ĐH SP Hà Nội 2 (SP2 – HSA)', details: 'SP Toán 27,51; SP Tiếng Anh 27,43; SP Ngữ văn 27,20; SP Lịch sử 27,15; SP Hóa 26,62; SP Lý 26,38' },
      { school: 'ĐH KHTN – ĐHQGHN (QHT – HSA)', details: 'Toán học 26,35; Toán tin 25,69; KH Vật liệu 24,80; Vật lý học 24,74; Hóa học 24,73; CNKT Hạt nhân 24,40; KH Môi trường 22,23' },
      { school: 'HUST (TSA)', details: 'HT Điện & NL Tái tạo 65,89 (27,29); Vật lý Kỹ thuật 64,78; Kỹ thuật Hạt nhân 62,67; Quản lý năng lượng 59,64; KT Môi trường 53,42' },
      { school: 'UET & NEU & Tham chiếu', details: 'UET: Vật lý KT 25,41; KT Năng lượng 25,25; CN Nông nghiệp 22,00 • NEU: CN Môi trường & PTBV 23,48 • HNUE (SPT): SP Toán TA 29,00; SP Hóa 28,99' },
    ],
    keyInsight:
      'Hai phân khúc "tỷ suất sinh lời sự nghiệp cao" so với điểm đầu vào: Kỹ thuật Hạt nhân – Vật lý KT – NL Tái tạo (62,67–65,89 TSA; 24,40–25,41 HSA) gắn dự án năng lượng quốc gia, và KHTN cơ bản (Toán, Lý, Vật liệu QHT) làm bệ phóng sang AI/Bán dẫn/học bổng quốc tế.',
  },
];

export const SCORE_TIERS = [
  {
    id: 'top',
    label: 'Tốp đầu (Tốp 1–3% cả nước)',
    hsaRange: [110, 150],
    tsaRange: [75, 100],
    hsaText: 'HSA: 110–130+',
    tsaText: 'TSA: 75–85+',
    convertedRef: 'HSA 110–130 ↔ 27,5–30,0 (A00/NEU) / 25,8–28,5 (D01) • TSA 75–85 ↔ 28,8–30,0 (HUST/HaUI) / 27,5–29,5 (NEU)',
    colorClass: 'prism-gradient text-white',
    borderClass: 'border-violet-500/40',
    targets: [
      'HUST (TSA): KHDL & AI (82,12), KHMT (79,26), An toàn KGS (76,79), ĐK & Tự động hóa (76,50), KT Máy tính (75,84)',
      'FTU (HSA ≥100): Kinh tế đối ngoại TT (29,70) & CLC (28,75), i-Hons KDQT (29,50), Logistics toàn cầu (28,70), Tích hợp KHMT–KHDL–AI (34,66/40)',
      'NEU (HSA/TSA): Kiểm toán (28,84), TMĐT (28,62), Logistics (28,53), KDQT (28,50), HTTT quản lý (28,01), Marketing (27,99)',
      'ĐH Dược HN (TSA): Dược học (78 TSA) • UET, QHY, QHS, AOF, HUCE, HaUI: Đỗ toàn bộ ngành đỉnh nhất (Lưu ý HMU không xét HSA/TSA)',
    ],
    nvStrategy: 'Đặt 3–4 NV vào nhóm cực đỉnh của HUST/FTU/NEU, kèm 3–4 NV dự phòng ở nhóm 27–28đ để phòng rủi ro tiêu chí phụ (TTNV ≤ 1–2).',
  },
  {
    id: 'good',
    label: 'Khá – Giỏi ("Vùng điểm vàng")',
    hsaRange: [95, 109],
    tsaRange: [65, 74],
    hsaText: 'HSA: 95–109',
    tsaText: 'TSA: 65–74',
    convertedRef: 'HSA 95–109 ↔ 25,2–27,4 (A00/NEU) / 23,5–25,6 (D01) • TSA 65–74 ↔ 27,0–28,7 (HUST/HaUI) / 25,6–27,4 (NEU)',
    colorClass: 'hsa-gradient text-white',
    borderClass: 'border-cyan-500/40',
    targets: [
      'HUST (TSA): Global ICT (74,31), Vi điện tử & Nano (73,59), ĐTVT (73,13), Cơ điện tử (72,47), HT nhúng IoT (72,00), KT Điện (70,95), Truyền thông số (66,71), Hàng không (66,20), Ô tô (66,11), NLTT (65,89), KT Y sinh (65,29)',
      'UET (HSA): KHMT (26,86), KHDL (26,85), Cơ điện tử (26,86), KT Máy tính (26,63), ĐTVT (26,29), AI (26,26), CNTT (25,00)',
      'NEU (HSA/TSA): Fintech (27,52), TC-NH (27,43), Kế toán (27,30), QTKD (26,85), Luật KT (26,62), KHDL (26,52), KHMT (26,19), AI (25,64)',
      'FTU (HSA ≥100): QTKD (26,60), TC-NH/Fintech (27,00), Kế toán–Kiểm toán (27,10), Luật TMQT/KDQT (25,00) • QHY: Y khoa (105), RHM (103)',
      'PTIT, UEB, HVNH, AOF, TMU, HUCE, UTC, HaUI, TLU: Mở khóa gần như trọn vẹn ngành chủ lực (PTIT ĐK&TĐH 105,79/65,03; KHDL 100,34/61,64; Vi mạch 98,22/60,46)',
    ],
    nvStrategy: 'Soi kỹ độ vênh quy đổi: từ 100 HSA mở sàn FTU; khoảng 95–99 HSA tập trung NEU, UET, UEB, PTIT, HVNH (nếu học bạ tốt), TMU, HUCE, UTC và HUST (bằng TSA).',
  },
  {
    id: 'fair',
    label: 'Trung bình Khá',
    hsaRange: [80, 94],
    tsaRange: [55, 64],
    hsaText: 'HSA: 80–94',
    tsaText: 'TSA: 55–64',
    convertedRef: 'HSA 80–94 ↔ 21,8–25,0 (A00/HaUI) / 21,3–23,4 (D01) • TSA 55–64 ↔ 24,2–26,8 (HaUI/HUST) / 22,0–25,4 (NEU nếu ≥60)',
    colorClass: 'bg-amber-500 text-white',
    borderClass: 'border-amber-500/40',
    targets: [
      'HUST (TSA): Vật lý KT (64,78), Cơ khí Hàng không PFIEV (63,53), Tiếng Trung KH&CN (63,55), KT Hạt nhân (62,67), QL Công nghiệp (61,63), Vật lý Y khoa (61,46), Logistics TT (59,64), TC-NH (59,34), QTKD (57,99), KT Sinh học (55,56)',
      'PTIT (HSA/TSA): ATTT (95,34/59,04), AI (93,83/58,30), ĐTVT (95,06/58,91), Truyền thông ĐPT (90,67/56,76), Logistics (89,99/56,42), KT Dữ liệu (85,38/54,20), TMĐT (84,63/53,86), Fintech (82,87/53,04), CNTT (81,64/52,48)',
      'NEU (HSA 86–94 / TSA 60–64): CN Môi trường & PTBV (23,48), E-PMP (24,05), KT TN&MT (24,38), Kinh tế Y tế (24,42), KD Nông nghiệp (24,75)',
      'QHY (HSA): KT Hình ảnh (82), Điều dưỡng (81), KTXN Y học (80), Dược học (79) • HaUI, TLU, HUCE, UTC, HUMG, QHT, USSH (Q21), HCH, Hàng hải',
    ],
    nvStrategy: 'Không đặt NV vào FTU vì thiếu sàn 100 HSA / 70 TSA. Phân bổ 4–5 NV vươn tới (HUST 58–64 TSA, PTIT, NEU nhóm dưới, HUCE, HaUI); 5–6 NV vừa sức (TLU, UTC, HUMG, QHT, Hàng hải); 3–4 NV chốt đáy (Phenikaa, Thăng Long).',
  },
  {
    id: 'safe',
    label: 'An toàn',
    hsaRange: [0, 79],
    tsaRange: [0, 54],
    hsaText: 'HSA: 70–79',
    tsaText: 'TSA: 48–54',
    convertedRef: 'HSA 70–79 ↔ 19,0–21,5 (thang 30) • TSA 48–54 ↔ 21,0–23,8 (HaUI/TLU)',
    colorClass: 'tsa-gradient text-white',
    borderClass: 'border-rose-500/40',
    targets: [
      'HUST (TSA): Kỹ thuật Môi trường (53,42), Tiếng Anh/Hàn KH&CN (53,98/53,92), CN Dệt May (52,60), Quản lý TN&MT (50,94), Hóa học Mỹ phẩm TT (50,78), Tiếng Anh CNQT (47,49)',
      'PTIT (HSA ≥75 / TSA ≥50): Báo chí (78,20/51,00), PR (78,61/51,13), Kế toán (78,95/51,24), QTKD (78,09/50,97), CNTT ứng dụng & Logistics tầm thấp (50,11–50,61 TSA)',
      'TLU: Ngành kỹ thuật/kinh tế nhóm dưới (TSA từ 50,77) • VJU: Nhiều ngành từ 73 HSA',
      'Công lập ứng dụng & Tư thục: HUMG, TN&MT HN, CN GTVT, UNETI, SPKT Hưng Yên/Nam Định, Mở HN, Hải Phòng, Hồng Đức, Sao Đỏ, Phenikaa (TSA ≥50), Thăng Long, FPT, Đại Nam, Văn Lang',
    ],
    nvStrategy: 'Rà soát kỹ ngưỡng sàn khóa cứng (50 TSA hoặc 75 HSA; dưới ngưỡng hồ sơ bị loại ngay). Kết hợp song song điểm thi TN THPT (đảm bảo ≥15/30) và học bạ 6 học kỳ để chắc chắn trúng tuyển.',
  },
];

export const FIVE_TRAPS = [
  {
    id: 'trap-1',
    title: 'Bẫy #1: Chạy theo tên ngành "kêu" (AI, Bán dẫn, Fintech) mà không đọc khung chương trình',
    detail:
      'Cùng mang tên "AI" hay "KHDL", trường kỹ thuật lõi (HUST, UET, PTIT) đi sâu toán cao cấp, thuật toán ML và kiến trúc hệ thống; trường kinh tế/đa ngành thiên về công cụ phân tích kinh doanh. Vi mạch bán dẫn đòi hỏi Toán–Lý vững và chuẩn QĐ 1314/QĐ-BGDĐT.',
    action: 'Đọc kỹ đề cương học phần, phòng thí nghiệm và năng lực Toán/Lý thực tế trước khi chốt ngành.',
  },
  {
    id: 'trap-2',
    title: 'Bẫy #2: Chọn sai tổ hợp Phần 3 HSA nên trượt sơ tuyển dù thừa điểm tổng',
    detail:
      'Đạt 105–115 HSA mã Q02 (Lý–Hóa–Sử) vẫn bị loại ngay nếu nộp USSH (chỉ nhận Q21), Ngôn ngữ TM FTU (bắt buộc Q21) hoặc Y khoa QHY (cần Sinh). Ngược lại, Q21 không đủ điều kiện xét Kỹ thuật/CNTT PTIT, Chip bán dẫn VJU hay HVKTQS.',
    action: 'Khóa danh sách trường mục tiêu và đối chiếu mã Q01–Q21 trước ngày bấm chọn ca thi HSA (có thể thi Lượt 1 Q02, Lượt 2 Q21 hoặc Q01).',
  },
  {
    id: 'trap-3',
    title: 'Bẫy #3: Tự quy đổi điểm nhầm bảng, nhầm thang 30/40 và tính sai điểm cộng',
    detail:
      'Lấy TSA × 0,3 hoặc lấy bảng ĐHQGHN áp sang NEU/FTU gây lệch 1,0–2,2 điểm thang 30. Nhầm thang 30 và 40 tại FTU, quên trừ 1,0đ độ lệch tổ hợp ngoại ngữ tại FTU, hoặc cộng trùng IELTS vượt trần 10% (3,0đ).',
    action: 'Xét trường nào dùng đúng bảng bách phân vị mới nhất của trường đó; tuyệt đối không hưởng kép chứng chỉ ngoại ngữ.',
  },
  {
    id: 'trap-4',
    title: 'Bẫy #4: Xếp sai thứ tự trong 15 nguyện vọng, nhầm "sàn" với "chuẩn" & quên luật Sư phạm',
    detail:
      'Nhầm ngưỡng nhận hồ sơ (85 HSA NEU, 100 HSA FTU, 75 HSA/50 TSA PTIT) với điểm trúng tuyển; quên tiêu chí phụ TTNV ≤ 1–2 ở nhiều ngành UET/PTIT/AOF; đặt ngành Sư phạm từ NV6 trở đi sẽ bị hệ thống bỏ qua.',
    action: 'Phân tầng 15 NV chuẩn: 3–4 NV Mơ ước (+0,5–1,5đ) • 6–7 NV Vừa sức • 4–5 NV Chốt đáy an toàn (−1,5–3,0đ). Sư phạm bắt buộc nằm trong NV1–NV5.',
  },
  {
    id: 'trap-5',
    title: 'Bẫy #5: Chủ quan lơ là kỳ thi TN THPT và học bạ lớp 12 sau khi có điểm HSA/TSA sớm',
    detail:
      'Dưới quy chế 2026–2028: bắt buộc đạt ≥15/30 điểm 3 môn TN THPT mới vào nguồn tuyển; nhiều trường gài điều kiện phụ (NEU Luật Toán ≥6; QHY ĐD/KTXN/KTHA Sinh 12 ≥7,0 & TN THPT ≥16,50; HVNH lấy 50% học bạ); HMU, HLU, DAV chỉ xét TN THPT/học bạ.',
    action: 'Dùng HSA/TSA làm đòn bẩy gia tăng xác suất, song song giữ vững phong độ học bạ lớp 12 và điểm thi Tốt nghiệp THPT.',
  },
];
