function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function validateHsaSyntax(rawInput) {
  const val = rawInput ?? '';
  if (!val.trim()) {
    return { ok: false, error: 'Chưa nhập đáp án.' };
  }
  if (val !== val.trim()) {
    return { ok: false, error: 'Lỗi khoảng trắng đầu/cuối chuỗi.' };
  }
  if (/\s/.test(val)) {
    return {
      ok: false,
      error: 'Lỗi cú pháp HSA: Không được có khoảng trắng giữa dấu âm hoặc phân số (ví dụ sai: `- 12`).',
    };
  }
  if (/[a-zA-Z%°]/.test(val)) {
    return {
      ok: false,
      error: 'Lỗi cú pháp HSA: Không nhập đơn vị hay chữ cái (ví dụ sai: `12cm`, `50%`).',
    };
  }
  if (val.includes(',')) {
    return { ok: false, error: 'Dùng dấu chấm `.` cho số thập phân thay vì dấu phẩy `,`.' };
  }
  const fracMatch = val.match(/^(-?\d+)\/(-?\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den <= 0) {
      return { ok: false, error: 'Mẫu số phải dương và khác 0 (đưa dấu `-` lên tử số).' };
    }
    if (gcd(num, den) > 1) {
      return { ok: false, error: `Phân số chưa tối giản (${val}). Hãy rút gọn trước khi nộp!` };
    }
    return { ok: true, normalized: val };
  }
  if (!/^-?\d+(\.\d+)?$/.test(val)) {
    return {
      ok: false,
      error: 'Định dạng không hợp lệ. Chỉ chấp nhận số nguyên, thập phân (dấu `.`) hoặc phân số tối giản `a/b`.',
    };
  }
  return { ok: true, normalized: val };
}
