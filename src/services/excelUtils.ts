import { Student } from '../types/exam';

export interface ParsedStudentRow {
  code: string;
  name: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string;
  avgMathScore?: number;
  note?: string;
  isValid: boolean;
  errorReason?: string;
}

/**
 * Creates and downloads a standard formatted Excel sample template for secondary school student rosters.
 */
export async function exportStudentTemplateExcel(className = 'Lớp 9A1', grade = 'Lớp 9') {
  const XLSX = await import('xlsx');
  // Title and header rows
  const worksheetData = [
    ['BỘ GIÁO DỤC VÀ ĐÀO TẠO - DANH SÁCH HỌC SINH KHẢO THÍ TOÁN HỌC'],
    [`Lớp: ${className} | Khối: ${grade} | Năm học: 2026 - 2027`],
    ['Hướng dẫn: Điền thông tin học sinh vào các cột bên dưới. Số báo danh (Mã HS) và Họ tên là bắt buộc.'],
    [], // Blank line
    [
      'STT',
      'Số Báo Danh (Mã HS)',
      'Họ và Tên',
      'Giới tính (Nam/Nữ)',
      'Ngày sinh (DD/MM/YYYY)',
      'Điểm TB Toán',
      'Ghi chú'
    ],
    // Sample rows
    [1, 'HS-0901', 'Bùi Gia Bảo', 'Nam', '12/03/2012', 8.5, ''],
    [2, 'HS-0902', 'Nguyễn Văn An', 'Nam', '05/06/2012', 9.8, 'Đội tuyển Toán'],
    [3, 'HS-0903', 'Lê Hoàng Long', 'Nam', '19/11/2012', 8.0, ''],
    [4, 'HS-0904', 'Phạm Thu Hà', 'Nữ', '24/08/2012', 9.5, 'Cán sự môn Toán'],
    [5, 'HS-0905', 'Vũ Minh Khôi', 'Nam', '02/01/2012', 7.5, ''],
    [6, 'HS-0906', 'Đặng Quốc Tuấn', 'Nam', '15/09/2012', 9.6, ''],
    [7, 'HS-0907', 'Hoàng Minh Châu', 'Nữ', '30/04/2012', 8.8, ''],
    [8, 'HS-0908', 'Trần Đình Trọng', 'Nam', '14/07/2012', 7.5, '']
  ];

  const ws = XLSX.utils.aoa_to_sheet(worksheetData);

  // Set column widths for clean readability
  ws['!cols'] = [
    { wch: 6 },  // STT
    { wch: 22 }, // Số Báo Danh (Mã HS)
    { wch: 28 }, // Họ và Tên
    { wch: 18 }, // Giới tính
    { wch: 22 }, // Ngày sinh
    { wch: 16 }, // Điểm TB Toán
    { wch: 25 }, // Ghi chú
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Mau_Danh_Sach_HS');

  const cleanClassName = className.replace(/[^a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]/g, '_');
  const fileName = `Mau_Danh_Sach_Hoc_Sinh_${cleanClassName}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Parses an uploaded Excel or CSV file into validated Student objects.
 */
export async function parseStudentsFromExcel(file: File): Promise<{
  students: ParsedStudentRow[];
  totalRows: number;
  validCount: number;
  errorsCount: number;
}> {
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
  
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  if (!ws) {
    throw new Error('File Excel rỗng hoặc không có dữ liệu bảng tính.');
  }

  // Convert sheet to array of arrays (AOA) to locate header row intelligently
  const rawRows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  if (rawRows.length === 0) {
    throw new Error('Bảng tính không có dòng dữ liệu nào.');
  }

  // Helper to normalize strings for comparison
  const normalize = (str: any) =>
    String(str || '')
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  // Detect header row index
  let headerRowIndex = -1;
  let colIndexMap = {
    code: -1,
    name: -1,
    gender: -1,
    birthDate: -1,
    score: -1,
    note: -1,
  };

  for (let r = 0; r < Math.min(rawRows.length, 10); r++) {
    const row = rawRows[r];
    for (let c = 0; c < row.length; c++) {
      const cell = normalize(row[c]);
      if (cell.includes('so bao danh') || cell.includes('ma hs') || cell.includes('sbd') || cell === 'ma') {
        colIndexMap.code = c;
      } else if (cell.includes('ho va ten') || cell.includes('ho ten') || cell.includes('ten hoc sinh') || cell === 'ten') {
        colIndexMap.name = c;
      } else if (cell.includes('gioi tinh') || cell === 'phai' || cell === 'gender') {
        colIndexMap.gender = c;
      } else if (cell.includes('ngay sinh') || cell.includes('nam sinh') || cell === 'dob') {
        colIndexMap.birthDate = c;
      } else if (cell.includes('diem') || cell.includes('diem tb') || cell.includes('toan')) {
        colIndexMap.score = c;
      } else if (cell.includes('ghi chu') || cell === 'note') {
        colIndexMap.note = c;
      }
    }

    // Found at least name or code column
    if (colIndexMap.name !== -1 || colIndexMap.code !== -1) {
      headerRowIndex = r;
      break;
    }
  }

  // Fallback defaults if header was not matched explicitly:
  // Usually col 0: STT, col 1: SBD, col 2: Họ tên, col 3: Giới tính, col 4: Ngày sinh, col 5: Điểm TB
  if (headerRowIndex === -1) {
    headerRowIndex = 0;
    colIndexMap = {
      code: 1,
      name: 2,
      gender: 3,
      birthDate: 4,
      score: 5,
      note: 6,
    };
  } else {
    // Fill remaining missing columns with sensible fallbacks
    if (colIndexMap.code === -1) colIndexMap.code = 1;
    if (colIndexMap.name === -1) colIndexMap.name = 2;
    if (colIndexMap.gender === -1) colIndexMap.gender = 3;
    if (colIndexMap.birthDate === -1) colIndexMap.birthDate = 4;
    if (colIndexMap.score === -1) colIndexMap.score = 5;
  }

  const results: ParsedStudentRow[] = [];

  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;

    const rawCode = String(row[colIndexMap.code] || '').trim();
    const rawName = String(row[colIndexMap.name] || '').trim();
    const rawGender = String(row[colIndexMap.gender] || '').trim();
    const rawBirthDate = row[colIndexMap.birthDate];
    const rawScore = row[colIndexMap.score];
    const rawNote = colIndexMap.note !== -1 ? String(row[colIndexMap.note] || '').trim() : '';

    // Ignore completely empty row
    if (!rawCode && !rawName) continue;

    // Validate Code
    let code = rawCode.toUpperCase();
    if (!code) {
      code = `HS-${String(r).padStart(4, '0')}`;
    }

    // Validate Name
    let name = rawName;
    let isValid = true;
    let errorReason: string | undefined;

    if (!name) {
      isValid = false;
      errorReason = 'Thiếu họ và tên học sinh';
    }

    // Validate Gender
    let gender: 'Nam' | 'Nữ' = 'Nam';
    const normGender = normalize(rawGender);
    if (normGender.includes('nu') || normGender === 'f' || normGender === 'female') {
      gender = 'Nữ';
    } else {
      gender = 'Nam';
    }

    // Format birthDate
    let birthDate = '01/01/2012';
    if (rawBirthDate instanceof Date) {
      const d = String(rawBirthDate.getDate()).padStart(2, '0');
      const m = String(rawBirthDate.getMonth() + 1).padStart(2, '0');
      const y = rawBirthDate.getFullYear();
      birthDate = `${d}/${m}/${y}`;
    } else if (typeof rawBirthDate === 'string' && rawBirthDate.trim()) {
      birthDate = rawBirthDate.trim();
    } else if (typeof rawBirthDate === 'number') {
      // Excel serial date number
      try {
        const parsedDate = new Date((rawBirthDate - (25567 + 2)) * 86400 * 1000);
        if (!isNaN(parsedDate.getTime())) {
          const d = String(parsedDate.getDate()).padStart(2, '0');
          const m = String(parsedDate.getMonth() + 1).padStart(2, '0');
          const y = parsedDate.getFullYear();
          birthDate = `${d}/${m}/${y}`;
        }
      } catch {
        birthDate = '01/01/2012';
      }
    }

    // Parse Score
    let avgMathScore: number | undefined = undefined;
    if (rawScore !== undefined && rawScore !== '') {
      const num = Number(String(rawScore).replace(',', '.'));
      if (!isNaN(num) && num >= 0 && num <= 10) {
        avgMathScore = Number(num.toFixed(1));
      }
    }

    results.push({
      code,
      name,
      gender,
      birthDate,
      avgMathScore,
      note: rawNote,
      isValid,
      errorReason,
    });
  }

  const validCount = results.filter((r) => r.isValid).length;
  const errorsCount = results.length - validCount;

  return {
    students: results,
    totalRows: results.length,
    validCount,
    errorsCount,
  };
}

// =========================================================================
// ONLINE MCQ QUESTIONS IMPORT & EXCEL TEMPLATE UTILITIES
// =========================================================================

export interface ParsedQuestionItem {
  prompt: string;
  points: number;
  options: Array<{ label: string; text: string }>;
  correctOptionIndex: number;
}

/**
 * Downloads a standard Excel template for importing multiple-choice questions
 */
export async function exportQuestionsTemplateExcel() {
  const XLSX = await import('xlsx');
  const worksheetData = [
    ['BỘ GIÁO DỤC VÀ ĐÀO TẠO - MẪU NHẬP CÂU HỎI TRẮC NGHIỆM ONLINE (MATHGRADE AI)'],
    ['Hướng dẫn: Nhập nội dung câu hỏi, 4 phương án A, B, C, D, đáp án đúng (A/B/C/D) và thang điểm cho từng câu.'],
    ['Lưu ý: Cột Đáp án đúng chỉ cần điền chữ cái A, B, C hoặc D. Điểm số có thể là số thập phân (VD: 1.0 hoặc 2.5).'],
    [], // Blank line
    [
      'STT',
      'Nội dung câu hỏi',
      'Phương án A',
      'Phương án B',
      'Phương án C',
      'Phương án D',
      'Đáp án đúng (A/B/C/D)',
      'Điểm số'
    ],
    // Sample rows
    [1, 'Căn bậc hai số học của 49 là:', '7', '-7', '±7', '49', 'A', 2.5],
    [2, 'Biểu thức √(x - 3) xác định khi và chỉ khi:', 'x ≥ 3', 'x > 3', 'x ≤ 3', 'x ≥ -3', 'A', 2.5],
    [3, 'Nghiệm của hệ phương trình { 2x + y = 5; 3x - 2y = 4 } là:', '(2; 1)', '(1; 2)', '(3; -1)', '(-1; 7)', 'A', 2.5],
    [4, 'Đồ thị hàm số y = 2x - 3 đi qua điểm nào dưới đây?', 'M(1; -1)', 'N(0; 3)', 'P(2; 2)', 'Q(-1; 1)', 'A', 2.5]
  ];

  const ws = XLSX.utils.aoa_to_sheet(worksheetData);

  ws['!cols'] = [
    { wch: 6 },  // STT
    { wch: 45 }, // Nội dung câu hỏi
    { wch: 22 }, // Phương án A
    { wch: 22 }, // Phương án B
    { wch: 22 }, // Phương án C
    { wch: 22 }, // Phương án D
    { wch: 22 }, // Đáp án đúng
    { wch: 12 }, // Điểm số
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Mau_Cau_Hoi');
  XLSX.writeFile(wb, 'Mau_Cau_Hoi_Trac_Nghiem_MathGrade.xlsx');
}

/**
 * Parses questions from an Excel (.xlsx, .xls), CSV (.csv), or Text file (.txt)
 */
export async function parseQuestionsFromFile(file: File): Promise<{
  questions: ParsedQuestionItem[];
  total: number;
  error?: string;
}> {
  const fileName = file.name.toLowerCase();

  // If text file (.txt) or markdown file
  if (fileName.endsWith('.txt')) {
    const text = await file.text();
    const questions = parseQuestionsFromTextContent(text);
    return { questions, total: questions.length };
  }

  // Otherwise handle Excel (.xlsx, .xls) and CSV
  const XLSX = await import('xlsx');
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });

  if (!workbook.SheetNames.length) {
    return { questions: [], total: 0, error: 'File Excel không có sheet dữ liệu nào.' };
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as any[][];

  if (!rows || rows.length === 0) {
    return { questions: [], total: 0, error: 'File không có dữ liệu dòng nào.' };
  }

  // Find header row by searching for keywords
  let headerRowIndex = -1;
  let colPrompt = -1;
  let colA = -1;
  let colB = -1;
  let colC = -1;
  let colD = -1;
  let colCorrect = -1;
  let colPoints = -1;

  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const row = rows[i].map((cell) => String(cell || '').trim().toLowerCase());
    const hasPrompt = row.some((c) => c.includes('câu hỏi') || c.includes('đề bài') || c.includes('nội dung'));
    const hasOptions = row.some((c) => c.includes('phương án') || c.includes('đáp án') || c === 'a');

    if (hasPrompt || hasOptions) {
      headerRowIndex = i;
      row.forEach((cell, colIdx) => {
        if (cell.includes('câu hỏi') || cell.includes('đề bài') || cell.includes('nội dung') || cell === 'prompt') {
          colPrompt = colIdx;
        } else if (cell.includes('phương án a') || cell === 'a' || cell === 'đáp án a') {
          colA = colIdx;
        } else if (cell.includes('phương án b') || cell === 'b' || cell === 'đáp án b') {
          colB = colIdx;
        } else if (cell.includes('phương án c') || cell === 'c' || cell === 'đáp án c') {
          colC = colIdx;
        } else if (cell.includes('phương án d') || cell === 'd' || cell === 'đáp án d') {
          colD = colIdx;
        } else if (cell.includes('đáp án đúng') || cell.includes('đúng') || cell.includes('key') || cell.includes('correct')) {
          colCorrect = colIdx;
        } else if (cell.includes('điểm') || cell.includes('point') || cell.includes('score')) {
          colPoints = colIdx;
        }
      });
      break;
    }
  }

  // If header not found by keyword, fallback to default column indices: 1: Prompt, 2: A, 3: B, 4: C, 5: D, 6: Correct, 7: Points
  if (headerRowIndex === -1) {
    headerRowIndex = 0;
    colPrompt = 1;
    colA = 2;
    colB = 3;
    colC = 4;
    colD = 5;
    colCorrect = 6;
    colPoints = 7;
  } else {
    // If specific option columns weren't identified by exact name, use offsets relative to colPrompt
    if (colPrompt !== -1 && colA === -1) colA = colPrompt + 1;
    if (colA !== -1 && colB === -1) colB = colA + 1;
    if (colB !== -1 && colC === -1) colC = colB + 1;
    if (colC !== -1 && colD === -1) colD = colC + 1;
    if (colD !== -1 && colCorrect === -1) colCorrect = colD + 1;
    if (colCorrect !== -1 && colPoints === -1) colPoints = colCorrect + 1;
  }

  const parsedQuestions: ParsedQuestionItem[] = [];

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    const rawPrompt = String(row[colPrompt !== -1 ? colPrompt : 1] || '').trim();
    if (!rawPrompt) continue;

    const optA = String(row[colA !== -1 ? colA : 2] || '').trim();
    const optB = String(row[colB !== -1 ? colB : 3] || '').trim();
    const optC = String(row[colC !== -1 ? colC : 4] || '').trim();
    const optD = String(row[colD !== -1 ? colD : 5] || '').trim();

    // Skip if all options are blank
    if (!optA && !optB && !optC && !optD) continue;

    // Correct Option parsing
    const rawCorrect = String(row[colCorrect !== -1 ? colCorrect : 6] || '').trim().toUpperCase();
    let correctIndex = 0;
    if (rawCorrect.includes('B') || rawCorrect === '1' || rawCorrect === '2') correctIndex = 1;
    else if (rawCorrect.includes('C') || rawCorrect === '3') correctIndex = 2;
    else if (rawCorrect.includes('D') || rawCorrect === '4') correctIndex = 3;
    else correctIndex = 0;

    // Points parsing
    let points = 2.5;
    if (colPoints !== -1 && row[colPoints] !== undefined && row[colPoints] !== '') {
      const pNum = Number(String(row[colPoints]).replace(',', '.'));
      if (!isNaN(pNum) && pNum > 0) {
        points = pNum;
      }
    }

    parsedQuestions.push({
      prompt: rawPrompt,
      points,
      options: [
        { label: 'A', text: optA || 'Phương án A' },
        { label: 'B', text: optB || 'Phương án B' },
        { label: 'C', text: optC || 'Phương án C' },
        { label: 'D', text: optD || 'Phương án D' },
      ],
      correctOptionIndex: correctIndex,
    });
  }

  // If table parsing returned 0 questions, try text parsing fallback
  if (parsedQuestions.length === 0) {
    try {
      const rawText = XLSX.utils.sheet_to_txt(sheet);
      const textQuestions = parseQuestionsFromTextContent(rawText);
      if (textQuestions.length > 0) {
        return { questions: textQuestions, total: textQuestions.length };
      }
    } catch {
      // ignore
    }
  }

  return { questions: parsedQuestions, total: parsedQuestions.length };
}

/**
 * Parses Vietnamese standard format text:
 * Câu 1: ...
 * A. ...
 * B. ...
 * C. ...
 * D. ...
 * Đáp án: A
 */
export function parseQuestionsFromTextContent(text: string): ParsedQuestionItem[] {
  const questions: ParsedQuestionItem[] = [];
  // Split on "Câu X:" or "Câu X." or "Bài X:"
  const rawBlocks = text.split(/(?:^|\n)(?=(?:Câu|Bài)\s*\d+[:.])/i);

  for (const block of rawBlocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    // Check if this block looks like a question
    const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;

    // Line 1: Question prompt (strip "Câu X:" prefix)
    let prompt = lines[0].replace(/^(?:Câu|Bài)\s*\d+[:.]\s*/i, '').trim();

    let optA = '';
    let optB = '';
    let optC = '';
    let optD = '';
    let correctIndex = 0;
    let points = 2.5;

    for (let l = 1; l < lines.length; l++) {
      const line = lines[l];
      if (/^A[.:)]\s*/i.test(line)) {
        optA = line.replace(/^A[.:)]\s*/i, '').trim();
      } else if (/^B[.:)]\s*/i.test(line)) {
        optB = line.replace(/^B[.:)]\s*/i, '').trim();
      } else if (/^C[.:)]\s*/i.test(line)) {
        optC = line.replace(/^C[.:)]\s*/i, '').trim();
      } else if (/^D[.:)]\s*/i.test(line)) {
        optD = line.replace(/^D[.:)]\s*/i, '').trim();
      } else if (/(?:Đáp án|ĐA|Answer)[:.]\s*([A-D])/i.test(line)) {
        const match = line.match(/(?:Đáp án|ĐA|Answer)[:.]\s*([A-D])/i);
        if (match && match[1]) {
          const key = match[1].toUpperCase();
          if (key === 'B') correctIndex = 1;
          else if (key === 'C') correctIndex = 2;
          else if (key === 'D') correctIndex = 3;
          else correctIndex = 0;
        }
      } else if (/(\d+(?:[.,]\d+)?)\s*(?:đ|điểm|points)/i.test(line)) {
        const pMatch = line.match(/(\d+(?:[.,]\d+)?)\s*(?:đ|điểm|points)/i);
        if (pMatch && pMatch[1]) {
          const p = Number(pMatch[1].replace(',', '.'));
          if (!isNaN(p) && p > 0) points = p;
        }
      } else if (!optA) {
        // Append to prompt if options haven't started
        prompt += ' ' + line;
      }
    }

    if (optA || optB || optC || optD) {
      questions.push({
        prompt: prompt || 'Nội dung câu hỏi',
        points,
        options: [
          { label: 'A', text: optA || 'Phương án A' },
          { label: 'B', text: optB || 'Phương án B' },
          { label: 'C', text: optC || 'Phương án C' },
          { label: 'D', text: optD || 'Phương án D' },
        ],
        correctOptionIndex: correctIndex,
      });
    }
  }

  return questions;
}

