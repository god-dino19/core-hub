import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SUBJECTS, SUBJECT_MAP } from '../src/data/subjects.js';
import { TSA_MATH_QUESTIONS } from '../src/features/exam/tsaMathExam.js';
import { TSA_SCIENCE_QUESTIONS } from '../src/features/exam/tsaScienceExam.js';
import { READING_COMPREHENSION_QUESTIONS } from '../src/features/exam/readingComprehensionExam.js';
import {
  HSA_VIETNAMESE_QUESTIONS,
  HAN_VIET_40_PAIRS,
} from '../src/features/exam/hsaVietnameseExam.js';

const ROOT_DIR = process.cwd();
const LESSONS_DIR = path.join(ROOT_DIR, 'src', 'data', 'lessons');
const OUTPUT_PATH = path.join(ROOT_DIR, 'CORE_HUB_FULL_CURRICULUM.md');

const SUBJECT_ORDER = {
  toan: 1,
  vat_li: 2,
  hoa_hoc: 3,
  ngu_van: 4,
  lich_su: 5,
  dia_li: 6,
  khtn_tsa: 7,
};

function getLessonSortKey(lesson) {
  const id = String(lesson.id || '');
  const isCasio = id.startsWith('toan-casio-');
  const isTsaMath = id.startsWith('toan-tsa-');
  const gradeRaw = String(lesson.grade || '12');
  const gradeNum = gradeRaw === 'all' ? 99 : Number(gradeRaw || 12);
  const effectiveGrade = isTsaMath ? 14 : isCasio ? 13 : gradeNum;
  return {
    subjOrder: SUBJECT_ORDER[lesson.subject] || 99,
    effectiveGrade,
    id,
  };
}

function countWords(text) {
  if (!text) return 0;
  const cleaned = String(text).trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function getLessonWordCount(lesson) {
  let words = 0;
  words += countWords(lesson.title);
  words += countWords(lesson.essence3Min);

  if (Array.isArray(lesson.coreFormulas)) {
    for (const f of lesson.coreFormulas) {
      words += countWords(f.label);
      words += countWords(f.latex);
      words += countWords(f.note);
    }
  }

  for (const stream of [lesson.hsaStream, lesson.tsaStream]) {
    if (stream && typeof stream === 'object') {
      words += countWords(stream.focus);
      if (Array.isArray(stream.tips)) {
        for (const tip of stream.tips) words += countWords(tip);
      }
      words += countWords(stream.miniExample);
    }
  }

  if (Array.isArray(lesson.practice)) {
    for (const q of lesson.practice) {
      words += countWords(q.question);
      if (Array.isArray(q.options)) {
        for (const opt of q.options) words += countWords(opt);
      }
      words += countWords(q.explanation);
    }
  }

  return words;
}

function formatGradeLabel(grade) {
  const g = String(grade ?? '').trim();
  if (!g || g === 'all') return 'Lớp 10–12 (Tổng hợp)';
  return `Lớp ${g}`;
}

function formatVisualModels(lesson) {
  const models = [];
  if (lesson.visualModelId) models.push(lesson.visualModelId);
  if (Array.isArray(lesson.visualModelIds)) {
    for (const m of lesson.visualModelIds) {
      if (m && !models.includes(m)) models.push(m);
    }
  }
  return models.length > 0 ? models.join(', ') : 'Không có';
}

function formatQuestionAnswer(q, idx) {
  const lines = [];
  const label = q.label ? ` (${q.label})` : '';
  lines.push(`**Câu ${idx + 1}** \`[${q.id}]\`${label}`);
  lines.push('');
  lines.push(q.prompt || q.question || '');
  lines.push('');

  if (q.type === 'true_false_matrix' && Array.isArray(q.statements)) {
    for (const st of q.statements) {
      lines.push(`- **(${st.id})** ${st.text} → **Đáp án: ${st.correct ? 'Đúng' : 'Sai'}**`);
    }
    lines.push('');
  } else if (q.type === 'drag_drop' && Array.isArray(q.segments)) {
    const filled = q.segments
      .map((seg, i) => (i < (q.correct?.length || 0) ? `${seg}**[${q.correct[i]}]**` : seg))
      .join('');
    if (Array.isArray(q.wordBank)) {
      lines.push(`- **Ngân hàng từ:** ${q.wordBank.map((w) => `\`${w}\``).join(', ')}`);
    }
    lines.push(`- **Đáp án đúng (điền theo thứ tự):** ${filled}`);
    lines.push('');
  } else if (q.type === 'fill_in') {
    if (Array.isArray(q.blanks)) {
      q.blanks.forEach((b, i) => {
        lines.push(`- **Chỗ trống ${i + 1}:** ${(b.accepted || []).join(' / ')}`);
      });
    } else {
      lines.push(`- **Đáp án đúng:** \`${(q.accepted || []).join(' / ')}\``);
    }
    lines.push('');
  } else if (q.type === 'multi_choice' && Array.isArray(q.options)) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    q.options.forEach((opt, i) => {
      const mark = Array.isArray(q.correct) && q.correct.includes(i) ? ' *(Đúng)*' : '';
      lines.push(`- **${letters[i] || i + 1}.** ${opt}${mark}`);
    });
    const correctLetters = (q.correct || []).map((i) => letters[i] || String(i + 1)).join(', ');
    lines.push('');
    lines.push(`- **Đáp án đúng:** **${correctLetters}**`);
    lines.push('');
  } else if (Array.isArray(q.options)) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    q.options.forEach((opt, i) => {
      lines.push(`- **${letters[i] || i + 1}.** ${opt}`);
    });
    const cIdx = typeof q.correctIndex === 'number' ? q.correctIndex : q.correct;
    const cLetter = letters[cIdx] ?? String(cIdx);
    const cText = q.options[cIdx] ?? '';
    lines.push('');
    lines.push(`- **Đáp án đúng:** **${cLetter}** — ${cText}`);
    lines.push('');
  }

  if (q.explanation) {
    lines.push(`> **Lời giải chi tiết:** ${q.explanation}`);
    lines.push('');
  }

  return lines.join('\n');
}

async function loadModuleWithRewrites(filePath, replacements) {
  let src = fs.readFileSync(filePath, 'utf8');
  for (const [from, to] of Object.entries(replacements)) {
    src = src.replaceAll(from, to);
  }
  const dataUrl = `data:text/javascript;base64,${Buffer.from(src, 'utf8').toString('base64')}`;
  return dataUrl;
}

async function loadDemoExam(lessonsData) {
  const lessonsStubCode = `export const LESSONS = ${JSON.stringify(lessonsData)};`;
  const lessonsStubUrl = `data:text/javascript;base64,${Buffer.from(lessonsStubCode, 'utf8').toString('base64')}`;

  const rcUrl = pathToFileURL(path.join(ROOT_DIR, 'src/features/exam/readingComprehensionExam.js')).href;
  const hsaTvUrl = pathToFileURL(path.join(ROOT_DIR, 'src/features/exam/hsaVietnameseExam.js')).href;
  const tsaMathUrl = pathToFileURL(path.join(ROOT_DIR, 'src/features/exam/tsaMathExam.js')).href;
  const tsaSciUrl = pathToFileURL(path.join(ROOT_DIR, 'src/features/exam/tsaScienceExam.js')).href;
  const m3ArenaUrl = pathToFileURL(path.join(ROOT_DIR, 'src/features/exam/m3Arena2027Exam.js')).href;

  const hsaFullUrl = await loadModuleWithRewrites(
    path.join(ROOT_DIR, 'src/features/exam/hsaFullExam.js'),
    {
      "'../../data/lessons'": `'${lessonsStubUrl}'`,
      "'./hsaVietnameseExam'": `'${hsaTvUrl}'`,
      "'./readingComprehensionExam'": `'${rcUrl}'`,
    }
  );
  const tsaFullUrl = await loadModuleWithRewrites(
    path.join(ROOT_DIR, 'src/features/exam/tsaFullExam.js'),
    {
      "'../../data/lessons'": `'${lessonsStubUrl}'`,
      "'./tsaMathExam'": `'${tsaMathUrl}'`,
      "'./tsaScienceExam'": `'${tsaSciUrl}'`,
      "'./readingComprehensionExam'": `'${rcUrl}'`,
    }
  );

  const demoPath = path.join(ROOT_DIR, 'src', 'features', 'exam', 'demoExam.js');
  const demoUrl = await loadModuleWithRewrites(demoPath, {
    "'./tsaScienceExam'": `'${tsaSciUrl}'`,
    "'./tsaMathExam'": `'${tsaMathUrl}'`,
    "'./readingComprehensionExam'": `'${rcUrl}'`,
    "'./hsaVietnameseExam'": `'${hsaTvUrl}'`,
    "'./hsaFullExam'": `'${hsaFullUrl}'`,
    "'./tsaFullExam'": `'${tsaFullUrl}'`,
    "'./m3Arena2027Exam'": `'${m3ArenaUrl}'`,
  });
  return import(demoUrl);
}

async function main() {
  const jsonFiles = fs
    .readdirSync(LESSONS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const lessons = [];
  const parseErrors = [];

  for (const file of jsonFiles) {
    const fullPath = path.join(LESSONS_DIR, file);
    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const data = JSON.parse(raw);
      lessons.push({ file, data, words: getLessonWordCount(data) });
    } catch (err) {
      parseErrors.push({ file, error: err.message });
    }
  }

  lessons.sort((a, b) => {
    const ka = getLessonSortKey(a.data);
    const kb = getLessonSortKey(b.data);
    if (ka.subjOrder !== kb.subjOrder) return ka.subjOrder - kb.subjOrder;
    if (ka.effectiveGrade !== kb.effectiveGrade) return ka.effectiveGrade - kb.effectiveGrade;
    return ka.id.localeCompare(kb.id, 'vi');
  });

  // Statistics & Auto-Audit
  const bySubject = {};
  const byGrade = {};
  const byScope = {};
  const auditIssues = [];
  const seenIds = new Map();
  const seenTitles = new Map();

  let totalQuestions = 0;
  let totalWords = 0;

  for (const item of lessons) {
    const { file, data, words } = item;
    const subj = data.subject || 'unknown';
    const grade = String(data.grade || 'unknown');
    const scope = data.scope || data.examScope || 'unknown';
    const practice = Array.isArray(data.practice) ? data.practice : [];
    const qCount = practice.length;

    totalQuestions += qCount;
    totalWords += words;

    for (const [bucket, key] of [
      [bySubject, subj],
      [byGrade, grade],
      [byScope, scope],
    ]) {
      if (!bucket[key]) bucket[key] = { lessons: 0, questions: 0, words: 0 };
      bucket[key].lessons += 1;
      bucket[key].questions += qCount;
      bucket[key].words += words;
    }

    const issues = [];
    if (!data.essence3Min || !String(data.essence3Min).trim()) {
      issues.push('Thiếu Khối 1 (`essence3Min`)');
    }
    if (!Array.isArray(data.coreFormulas) || data.coreFormulas.length === 0) {
      issues.push('Thiếu Khối 2 (`coreFormulas`)');
    }
    const hasHsa = Boolean(data.hsaStream && (data.hsaStream.focus || data.hsaStream.tips?.length));
    const hasTsa = Boolean(data.tsaStream && (data.tsaStream.focus || data.tsaStream.tips?.length));
    if (!hasHsa && !hasTsa) {
      issues.push('Thiếu Khối 3 (`hsaStream` & `tsaStream`)');
    } else if (scope === 'BOTH' && (!hasHsa || !hasTsa)) {
      issues.push(`Luồng BOTH nhưng thiếu ${!hasHsa ? 'hsaStream' : 'tsaStream'}`);
    }
    if (qCount === 0) {
      issues.push('Thiếu Khối 4 (`practice` rỗng)');
    } else if (qCount < 3) {
      issues.push(`Ít hơn 3 câu hỏi (${qCount} câu)`);
    }

    const missingExpl = practice
      .map((q, idx) => (!q.explanation || !String(q.explanation).trim() ? q.id || `q${idx + 1}` : null))
      .filter(Boolean);
    if (missingExpl.length > 0) {
      issues.push(`Thiếu lời giải chi tiết ở câu: ${missingExpl.join(', ')}`);
    }

    if (words < 300) {
      issues.push(`Nội dung ngắn (${words} từ < 300 từ)`);
    }

    if (seenIds.has(data.id)) {
      issues.push(`Trùng ID với ${seenIds.get(data.id)}`);
    } else {
      seenIds.set(data.id, file);
    }

    if (seenTitles.has(data.title)) {
      issues.push(`Trùng tiêu đề với ${seenTitles.get(data.title)}`);
    } else {
      seenTitles.set(data.title, file);
    }

    if (issues.length > 0) {
      auditIssues.push({ file, id: data.id, title: data.title, words, qCount, issues });
    }
  }

  const demoExam = await loadDemoExam(lessons.map((l) => l.data));
  const { EXAM_PRESETS, DEMO_QUESTIONS } = demoExam;

  const out = [];
  out.push('# CORE-HUB — TOÀN BỘ NỘI DUNG HỌC TẬP & NGÂN HÀNG ĐỀ (KIỂM ĐỊNH CHẤT LƯỢNG)');
  out.push('');
  out.push(`- **Thời điểm xuất:** ${new Date().toISOString()}`);
  out.push(`- **Tổng số bài học (JSON):** **${lessons.length}** bài`);
  out.push(`- **Tổng số câu hỏi luyện tập trong bài học:** **${totalQuestions}** câu`);
  out.push(`- **Tổng số từ trong các bài học:** **${totalWords.toLocaleString('en-US')}** từ`);
  out.push(
    `- **Kho đề thi thử (\`src/features/exam/\`):** **${Object.keys(DEMO_QUESTIONS).length}** câu hỏi (${EXAM_PRESETS.length} bộ đề mẫu) + **${HAN_VIET_40_PAIRS.length}** cặp từ Hán Việt`
  );
  out.push('');

  // Section 1
  out.push('---');
  out.push('');
  out.push('## 1. BẢNG TỔNG HỢP & CẢNH BÁO CHẤT LƯỢNG TỰ ĐỘNG');
  out.push('');

  out.push('### 1.1. Phân bổ theo Môn học (`subject`)');
  out.push('');
  out.push('| Mã môn | Tên môn học | Số bài học | Số câu hỏi | Tổng số từ | TB từ/bài |');
  out.push('| --- | --- | ---: | ---: | ---: | ---: |');
  for (const subj of SUBJECTS) {
    const stat = bySubject[subj.id] || { lessons: 0, questions: 0, words: 0 };
    const avg = stat.lessons ? Math.round(stat.words / stat.lessons) : 0;
    out.push(
      `| \`${subj.id}\` | ${subj.name} | ${stat.lessons} | ${stat.questions} | ${stat.words.toLocaleString('en-US')} | ${avg} |`
    );
  }
  for (const [k, stat] of Object.entries(bySubject)) {
    if (!SUBJECT_MAP[k]) {
      const avg = stat.lessons ? Math.round(stat.words / stat.lessons) : 0;
      out.push(
        `| \`${k}\` | *(Chưa khai báo)* | ${stat.lessons} | ${stat.questions} | ${stat.words.toLocaleString('en-US')} | ${avg} |`
      );
    }
  }
  out.push(
    `| **TỔNG** | **Toàn khóa** | **${lessons.length}** | **${totalQuestions}** | **${totalWords.toLocaleString('en-US')}** | **${lessons.length ? Math.round(totalWords / lessons.length) : 0}** |`
  );
  out.push('');

  out.push('### 1.2. Phân bổ theo Khối lớp (`grade`)');
  out.push('');
  out.push('| Khối lớp | Số bài học | Số câu hỏi | Tổng số từ |');
  out.push('| --- | ---: | ---: | ---: |');
  for (const g of ['10', '11', '12', 'all']) {
    if (byGrade[g]) {
      out.push(
        `| ${formatGradeLabel(g)} (\`${g}\`) | ${byGrade[g].lessons} | ${byGrade[g].questions} | ${byGrade[g].words.toLocaleString('en-US')} |`
      );
    }
  }
  for (const [g, stat] of Object.entries(byGrade)) {
    if (!['10', '11', '12', 'all'].includes(g)) {
      out.push(`| \`${g}\` | ${stat.lessons} | ${stat.questions} | ${stat.words.toLocaleString('en-US')} |`);
    }
  }
  out.push('');

  out.push('### 1.3. Phân bổ theo Luồng thi (`scope`)');
  out.push('');
  out.push('| Luồng thi | Số bài học | Số câu hỏi | Tổng số từ |');
  out.push('| --- | ---: | ---: | ---: |');
  for (const sc of ['BOTH', 'HSA_ONLY', 'TSA_ONLY']) {
    const stat = byScope[sc] || { lessons: 0, questions: 0, words: 0 };
    out.push(`| \`${sc}\` | ${stat.lessons} | ${stat.questions} | ${stat.words.toLocaleString('en-US')} |`);
  }
  for (const [sc, stat] of Object.entries(byScope)) {
    if (!['BOTH', 'HSA_ONLY', 'TSA_ONLY'].includes(sc)) {
      out.push(`| \`${sc}\` | ${stat.lessons} | ${stat.questions} | ${stat.words.toLocaleString('en-US')} |`);
    }
  }
  out.push('');

  out.push('### 1.4. Cảnh báo bài học yếu / thiếu (Auto-Audit)');
  out.push('');
  if (parseErrors.length > 0) {
    out.push('**Lỗi parse JSON:**');
    for (const e of parseErrors) {
      out.push(`- \`${e.file}\`: ${e.error}`);
    }
    out.push('');
  }
  if (auditIssues.length === 0) {
    out.push('> **Kết quả kiểm định:** 100% bài học đều đủ 4 khối, có từ 3 câu hỏi trở lên, đầy đủ lời giải chi tiết và đạt ngưỡng >= 300 từ.');
  } else {
    out.push(`Phát hiện **${auditIssues.length}** bài học cần rà soát:`);
    out.push('');
    out.push('| File JSON | ID | Số từ | Số câu | Vấn đề phát hiện |');
    out.push('| --- | --- | ---: | ---: | --- |');
    for (const item of auditIssues) {
      out.push(
        `| \`${item.file}\` | \`${item.id}\` | ${item.words} | ${item.qCount} | ${item.issues.join('; ')} |`
      );
    }
  }
  out.push('');

  // Section 2
  out.push('---');
  out.push('');
  out.push('## 2. NỘI DUNG CHI TIẾT TỪNG MÔN HỌC');
  out.push('');

  let currentSubject = null;
  for (const { file, data, words } of lessons) {
    const subjInfo = SUBJECT_MAP[data.subject];
    const subjName = subjInfo ? subjInfo.name : data.subject;
    if (data.subject !== currentSubject) {
      currentSubject = data.subject;
      out.push(`## Môn: ${subjName} (\`${currentSubject}\`)`);
      out.push('');
    }

    const gradeLabel = formatGradeLabel(data.grade);
    const scope = data.scope || data.examScope || 'BOTH';
    const duration = data.estimatedMinutes ? `${data.estimatedMinutes} phút` : 'Chưa rõ';
    const visual = formatVisualModels(data);

    out.push(`### [${subjName} - ${gradeLabel}] ${data.title}`);
    out.push('');
    out.push(
      `**ID:** \`${data.id}\` | **Luồng thi:** \`${scope}\` | **Thời lượng:** ${duration} | **Mô hình trực quan:** \`${visual}\` | **Số từ:** ${words} | **File:** \`src/data/lessons/${file}\``
    );
    out.push('');

    // Block 1
    out.push('#### Khối 1: Bản chất trong 3 phút');
    out.push('');
    out.push(data.essence3Min ? String(data.essence3Min).trim() : '*[Trống]*');
    out.push('');

    // Block 2
    out.push('#### Khối 2: Công thức & Kiến thức cốt lõi');
    out.push('');
    if (Array.isArray(data.coreFormulas) && data.coreFormulas.length > 0) {
      data.coreFormulas.forEach((f, idx) => {
        out.push(`${idx + 1}. **${f.label || 'Công thức'}**`);
        if (f.latex) {
          out.push('');
          out.push(`   $$${f.latex}$$`);
        }
        if (f.note) {
          out.push('');
          out.push(`   - *Ghi chú:* ${f.note}`);
        }
        out.push('');
      });
    } else {
      out.push('*[Trống]*');
      out.push('');
    }

    // Block 3
    out.push('#### Khối 3: Phân luồng kỳ thi (HSA & TSA)');
    out.push('');
    if (data.hsaStream) {
      out.push('**Luồng HSA (ĐHQG Hà Nội):**');
      if (data.hsaStream.focus) out.push(`- **Trọng tâm:** ${data.hsaStream.focus}`);
      if (Array.isArray(data.hsaStream.tips)) {
        for (const tip of data.hsaStream.tips) {
          out.push(`- **Mẹo / Bẫy:** ${tip}`);
        }
      }
      if (data.hsaStream.miniExample) {
        out.push(`- **Ví dụ nhanh:** ${data.hsaStream.miniExample}`);
      }
      out.push('');
    }
    if (data.tsaStream) {
      out.push('**Luồng TSA (Bách Khoa Hà Nội):**');
      if (data.tsaStream.focus) out.push(`- **Trọng tâm:** ${data.tsaStream.focus}`);
      if (Array.isArray(data.tsaStream.tips)) {
        for (const tip of data.tsaStream.tips) {
          out.push(`- **Mẹo / Bẫy:** ${tip}`);
        }
      }
      if (data.tsaStream.miniExample) {
        out.push(`- **Ví dụ nhanh:** ${data.tsaStream.miniExample}`);
      }
      out.push('');
    }
    if (!data.hsaStream && !data.tsaStream) {
      out.push('*[Trống]*');
      out.push('');
    }

    // Block 4
    out.push('#### Khối 4: Bộ câu hỏi luyện tập');
    out.push('');
    if (Array.isArray(data.practice) && data.practice.length > 0) {
      data.practice.forEach((q, idx) => {
        out.push(formatQuestionAnswer(q, idx));
      });
    } else {
      out.push('*[Trống]*');
      out.push('');
    }

    out.push('---');
    out.push('');
  }

  // Section 3
  out.push('## PHẦN CUỐI: KHO ĐỀ THI THỬ & NGỮ LIỆU ĐỌC HIỂU');
  out.push('');

  out.push('### 3.1. Danh sách Bộ đề thi thử (`EXAM_PRESETS`)');
  out.push('');
  out.push('| ID | Tiêu đề | Nhãn | Thời gian | Mô tả |');
  out.push('| --- | --- | --- | ---: | --- |');
  for (const p of EXAM_PRESETS) {
    out.push(`| \`${p.id}\` | ${p.title} | ${p.badge} | ${p.totalMinutes} phút | ${p.description} |`);
  }
  out.push('');

  // Extract unique passages
  const passages = new Map();
  for (const q of Object.values(DEMO_QUESTIONS)) {
    if (q.passage) {
      const key = q.passageTitle || q.passage.slice(0, 60);
      if (!passages.has(key)) {
        passages.set(key, {
          title: q.passageTitle || 'Ngữ liệu đọc hiểu',
          text: q.passage,
          words: countWords(q.passage),
        });
      }
    }
  }

  out.push('### 3.2. Kho Ngữ liệu Đọc hiểu & Chùm Thực nghiệm');
  out.push('');
  let pIdx = 1;
  for (const p of passages.values()) {
    out.push(`#### Ngữ liệu ${pIdx++}: ${p.title} (${p.words} từ)`);
    out.push('');
    out.push(p.text);
    out.push('');
  }

  // Question banks
  const demoOnly = ['q-single', 'q-fill', 'q-drag', 'q-multi', 'q-tf']
    .map((id) => DEMO_QUESTIONS[id])
    .filter(Boolean);

  const banks = [
    { title: '3.3. Bộ câu hỏi Demo 5 định dạng (`demoExam.js`)', items: demoOnly },
    { title: '3.4. Ngân hàng Tư duy Toán học TSA (`tsaMathExam.js`)', items: Object.values(TSA_MATH_QUESTIONS) },
    { title: '3.5. Ngân hàng Tư duy Khoa học TSA (`tsaScienceExam.js`)', items: Object.values(TSA_SCIENCE_QUESTIONS) },
    {
      title: '3.6. Ngân hàng Đọc hiểu HSA & TSA (`readingComprehensionExam.js`)',
      items: Object.values(READING_COMPREHENSION_QUESTIONS),
    },
    {
      title: '3.7. Ngân hàng 30 Câu đơn Tiếng Việt HSA (`hsaVietnameseExam.js`)',
      items: Object.values(HSA_VIETNAMESE_QUESTIONS),
    },
  ];

  for (const bank of banks) {
    out.push(`### ${bank.title} (${bank.items.length} câu)`);
    out.push('');
    bank.items.forEach((q, idx) => {
      if (q.passageTitle) {
        out.push(`*Ngữ liệu áp dụng: ${q.passageTitle}*`);
        out.push('');
      }
      out.push(formatQuestionAnswer(q, idx));
    });
  }

  out.push(`### 3.8. Bảng 40 Cặp từ Hán Việt dễ nhầm lẫn (\`HAN_VIET_40_PAIRS\`)`);
  out.push('');
  out.push('| STT | Cặp từ | Nghĩa chuẩn (A) | Nghĩa/Lỗi sai (B) | Ví dụ |');
  out.push('| ---: | --- | --- | --- | --- |');
  for (const row of HAN_VIET_40_PAIRS) {
    out.push(`| ${row.id} | **${row.pair}** | ${row.meaningA} | ${row.meaningB} | ${row.example} |`);
  }
  out.push('');

  fs.writeFileSync(OUTPUT_PATH, out.join('\n'), 'utf8');
  const stats = fs.statSync(OUTPUT_PATH);
  const sizeKB = (stats.size / 1024).toFixed(2);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

  console.log(`Exported successfully to: ${OUTPUT_PATH}`);
  console.log(`File size: ${stats.size} bytes (${sizeKB} KB / ${sizeMB} MB)`);
  console.log(`Lessons: ${lessons.length}, Lesson Questions: ${totalQuestions}, Lesson Words: ${totalWords}`);
  console.log(`Audit warnings: ${auditIssues.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
