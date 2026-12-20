/**
 * Google Sheets Integration Service for MathGrade AI
 * Cho phép giáo viên tạo, kết nối, lưu trữ và đồng bộ:
 * - Thông tin học sinh & Lớp học
 * - Ngân hàng đề thi & Câu hỏi toán THCS
 * - Kết quả bài làm & Lịch sử chấm bài của học sinh
 * Giúp giáo viên truy xuất và quản lý dữ liệu nhanh chóng từ Google Sheets.
 */

import { 
  Student, 
  Classroom, 
  QuestionBankEntry, 
  OnlineExam, 
  Exam, 
  StudentSubmission, 
  OnlineExamAttempt 
} from '../types/exam';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const STORAGE_KEY_SHEET_CONFIG = 'mathgrade_google_sheet_config';

export interface GoogleSheetConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  lastSyncedAt?: string;
  connectedEmail?: string;
}

export interface SheetStudentRow {
  stt: number;
  studentCode: string;
  fullName: string;
  className: string;
  dob?: string;
  gender?: string;
  status: string;
  lastUpdated: string;
}

export interface SheetQuestionRow {
  code: string;
  gradeLevel: string;
  topic: string;
  questionType: string;
  difficulty: string;
  content: string;
  correctAnswer: string;
  solution: string;
  rubric: string;
}

export interface SheetResultRow {
  submissionId: string;
  studentCode: string;
  studentName: string;
  className: string;
  examTitle: string;
  examType: string;
  score: number;
  correctCount?: string;
  submittedAt: string;
  status: string;
  feedback: string;
}

export interface SheetClassStatRow {
  className: string;
  totalStudents: number;
  submittedCount: number;
  avgScore: number;
  highestScore: number;
  lowestScore: number;
  excellentCount: number; // >= 8.0
  goodCount: number; // 6.5 - 7.9
  averageCount: number; // 5.0 - 6.4
  belowAverageCount: number; // < 5.0
}

/**
 * Lấy cấu hình Google Sheet đã lưu từ localStorage
 */
export function getSavedSheetConfig(): GoogleSheetConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHEET_CONFIG);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('[GoogleSheets] Lỗi đọc config từ localStorage:', e);
  }
  return null;
}

/**
 * Lưu cấu hình Google Sheet vào localStorage
 */
export function saveSheetConfig(config: GoogleSheetConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_SHEET_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.warn('[GoogleSheets] Lỗi ghi config vào localStorage:', e);
  }
}

/**
 * Xóa cấu hình Google Sheet
 */
export function clearSheetConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_SHEET_CONFIG);
  } catch (e) {
    console.warn('[GoogleSheets] Lỗi xóa config:', e);
  }
}

/**
 * Trích xuất Spreadsheet ID từ URL Google Sheets hoặc chuỗi ID
 */
export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  // Format: https://docs.google.com/spreadsheets/d/{spreadsheetId}/edit...
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

/**
 * Kiểm tra quyền truy cập vào Google Sheet
 */
export async function verifySpreadsheetAccess(accessToken: string, spreadsheetId: string): Promise<{ title: string; sheets: string[] }> {
  const res = await fetch(`${SHEETS_API_BASE}/${spreadsheetId}?fields=properties.title,sheets.properties.title`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Không thể truy cập Google Sheet (${res.status})`);
  }

  const data = await res.json();
  const title = data.properties?.title || 'Bảng tính Google Sheets';
  const sheets = (data.sheets || []).map((s: any) => s.properties?.title || '');
  return { title, sheets };
}

/**
 * Tạo một Google Sheet Master mới với đầy đủ 4 tab dữ liệu chuẩn hoá
 */
export async function createMasterSpreadsheet(
  accessToken: string, 
  customTitle?: string
): Promise<GoogleSheetConfig> {
  const title = customTitle?.trim() || `MathGrade AI - Dữ liệu Học sinh, Ngân hàng đề & Kết quả (${new Date().toLocaleDateString('vi-VN')})`;

  const body = {
    properties: {
      title,
    },
    sheets: [
      {
        properties: {
          title: '1_DanhSachHocSinh',
          gridProperties: { frozenRowCount: 1 },
        },
      },
      {
        properties: {
          title: '2_NganHangDeThi',
          gridProperties: { frozenRowCount: 1 },
        },
      },
      {
        properties: {
          title: '3_KetQuaBaiLam',
          gridProperties: { frozenRowCount: 1 },
        },
      },
      {
        properties: {
          title: '4_ThongKeLop',
          gridProperties: { frozenRowCount: 1 },
        },
      },
    ],
  };

  const res = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Không thể tạo Google Sheet (${res.status})`);
  }

  const result = await res.json();
  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  const config: GoogleSheetConfig = {
    spreadsheetId,
    spreadsheetUrl,
    title,
    lastSyncedAt: new Date().toISOString(),
  };

  saveSheetConfig(config);
  return config;
}

/**
 * Đồng bộ toàn bộ dữ liệu (Học sinh, Ngân hàng đề, Kết quả thi, Thống kê) lên Google Sheet
 */
export async function syncAllToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  data: {
    students: Student[];
    classes: Classroom[];
    questionBank: QuestionBankEntry[];
    onlineExams: OnlineExam[];
    writtenExams: Exam[];
    submissions: StudentSubmission[];
    onlineAttempts: OnlineExamAttempt[];
  }
): Promise<{ rowsUpdated: number }> {
  const classNameMap = new Map<string, string>();
  data.classes.forEach(c => classNameMap.set(c.id, c.name));

  // 1. Data for 1_DanhSachHocSinh
  const studentHeaders = [
    'STT', 
    'Mã học sinh (SBD)', 
    'Họ và tên', 
    'Lớp học', 
    'Giới tính', 
    'Ngày sinh', 
    'Trạng thái hồ sơ', 
    'Lần cập nhật'
  ];

  const studentRows = data.students.map((st, idx) => [
    idx + 1,
    st.code || st.id,
    st.name,
    classNameMap.get(st.classId) || st.classId || 'Chưa xếp lớp',
    st.gender || 'Chưa rõ',
    st.birthDate || '--',
    'Đang học',
    new Date().toLocaleString('vi-VN')
  ]);

  // 2. Data for 2_NganHangDeThi
  const questionHeaders = [
    'Mã câu / Đề',
    'Khối lớp',
    'Chủ đề / Chương bài',
    'Dạng câu hỏi',
    'Mức độ nhận thức',
    'Đề bài & Công thức KaTeX',
    'Đáp án đúng',
    'Lời giải chi tiết',
    'Thang điểm'
  ];

  // Merge question bank + questions from online exams
  const questionRows: (string | number)[][] = [];

  data.questionBank.forEach((q: any) => {
    const questionText = q.prompt || q.content || '';
    const answerText = q.options && q.correctOptionIndex !== undefined && q.options[q.correctOptionIndex]
      ? `${q.options[q.correctOptionIndex].label}. ${q.options[q.correctOptionIndex].text}`
      : (Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : (q.correctAnswer || ''));
    
    questionRows.push([
      q.id,
      q.gradeLevel || 'Lớp 9',
      `${q.chapter || ''} - ${q.lesson || ''}`.trim().replace(/^-|-$/g, ''),
      q.type === 'trac_nghiem' || q.type === 'multiple_choice' ? 'Trắc nghiệm' : 'Tự luận',
      q.level || q.difficulty || 'Thông hiểu',
      questionText,
      answerText,
      q.explanation || 'Xem hướng dẫn chi tiết trong barem',
      q.points || 1.0
    ]);
  });

  data.onlineExams.forEach((exam) => {
    exam.questions.forEach((q: any, idx) => {
      questionRows.push([
        `${exam.id}-${q.id || idx + 1}`,
        `Lớp ${exam.gradeLevel || '9'}`,
        `Đề: ${exam.title}`,
        'Trắc nghiệm Online',
        q.difficulty || q.level || 'Thông hiểu',
        q.prompt || q.content || '',
        q.correctOptionId ? `Đáp án ${q.correctOptionId.replace('opt-', '').toUpperCase()}` : '',
        q.explanation || '',
        q.points || 1.0
      ]);
    });
  });

  // 3. Data for 3_KetQuaBaiLam (Paper Submissions + Online Attempts)
  const resultHeaders = [
    'Mã bài / Lần thi',
    'SBD học sinh',
    'Họ và tên',
    'Lớp',
    'Tên kỳ thi',
    'Hình thức thi',
    'Điểm số (/10)',
    'Số câu đúng / Tổng câu',
    'Thời gian nộp',
    'Trạng thái phúc khảo',
    'Nhận xét chi tiết của GV / AI'
  ];

  const resultRows: (string | number)[][] = [];

  // Add Paper submissions
  data.submissions.forEach((sub) => {
    const exam = data.writtenExams.find(e => e.id === sub.examId);
    const student = data.students.find(s => s.id === sub.studentId || s.code === sub.studentCode);
    const score = sub.totalTeacherScore ?? sub.totalAiScore ?? 0;
    const timeStr = sub.confirmedAt || sub.submissionTime || new Date().toISOString();

    resultRows.push([
      sub.id,
      sub.studentCode || student?.code || sub.studentId || 'HS',
      student?.name || sub.studentName || 'Học sinh',
      student ? (classNameMap.get(student.classId) || '9A1') : '9A1',
      exam?.title || sub.examId,
      'Tự luận giấy (AI Chấm)',
      score,
      'Chấm tự luận AI',
      new Date(timeStr).toLocaleString('vi-VN'),
      sub.status === 'needs_review' ? 'Cần xem xét' : 'Đã thẩm định',
      sub.teacherNotes || sub.overallSummary || 'Đã thẩm định và lưu trữ'
    ]);
  });

  // Add Online attempts
  data.onlineAttempts.forEach((att) => {
    const exam = data.onlineExams.find(e => e.id === att.examId);
    resultRows.push([
      att.attemptId || att.id || 'att',
      att.studentCode || att.studentId,
      att.studentName || 'Học sinh',
      att.className || '9A1',
      exam?.title || att.examId,
      'Trắc nghiệm Online',
      att.score ?? 0,
      att.correctCount !== undefined ? `${att.correctCount}/${exam?.questions.length || 10}` : '--',
      att.submittedAt ? new Date(att.submittedAt).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN'),
      'Đã hoàn thành',
      `Điểm đạt: ${att.score}/${att.maxScore || 10}`
    ]);
  });

  // 4. Data for 4_ThongKeLop
  const statHeaders = [
    'Lớp',
    'Tổng số HS',
    'Số bài đã làm / chấm',
    'Điểm trung bình',
    'Điểm cao nhất',
    'Điểm thấp nhất',
    'Giỏi (>= 8.0)',
    'Khá (6.5 - 7.9)',
    'Trung bình (5.0 - 6.4)',
    'Dưới TB (< 5.0)'
  ];

  const statRows: (string | number)[][] = [];

  data.classes.forEach((cls) => {
    const classStudents = data.students.filter(s => s.classId === cls.id);
    const studentCodes = new Set(classStudents.map(s => s.code));

    // Get all scores belonging to this class
    const scores: number[] = [];
    data.submissions.forEach(sub => {
      const score = sub.totalTeacherScore ?? sub.totalAiScore;
      if (studentCodes.has(sub.studentCode) && score !== undefined) {
        scores.push(score);
      }
    });
    data.onlineAttempts.forEach(att => {
      if ((studentCodes.has(att.studentCode) || att.className === cls.name) && att.score !== undefined) {
        scores.push(att.score);
      }
    });

    const totalStudents = classStudents.length;
    const submittedCount = scores.length;
    const avgScore = submittedCount > 0 ? (scores.reduce((a, b) => a + b, 0) / submittedCount) : 0;
    const highestScore = submittedCount > 0 ? Math.max(...scores) : 0;
    const lowestScore = submittedCount > 0 ? Math.min(...scores) : 0;

    const excellent = scores.filter(s => s >= 8.0).length;
    const good = scores.filter(s => s >= 6.5 && s < 8.0).length;
    const average = scores.filter(s => s >= 5.0 && s < 6.5).length;
    const belowAverage = scores.filter(s => s < 5.0).length;

    statRows.push([
      cls.name,
      totalStudents,
      submittedCount,
      parseFloat(avgScore.toFixed(2)),
      highestScore,
      lowestScore,
      excellent,
      good,
      average,
      belowAverage
    ]);
  });

  // Execute batch update to Google Sheets
  const valueRanges = [
    {
      range: '1_DanhSachHocSinh!A1:H',
      values: [studentHeaders, ...studentRows],
    },
    {
      range: '2_NganHangDeThi!A1:I',
      values: [questionHeaders, ...questionRows],
    },
    {
      range: '3_KetQuaBaiLam!A1:K',
      values: [resultHeaders, ...resultRows],
    },
    {
      range: '4_ThongKeLop!A1:J',
      values: [statHeaders, ...statRows],
    },
  ];

  // Clear existing content and write new
  const updateUrl = `${SHEETS_API_BASE}/${spreadsheetId}/values:batchUpdate`;
  const res = await fetch(updateUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: valueRanges,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Không thể đồng bộ lên Google Sheet (${res.status})`);
  }

  const result = await res.json();
  const totalUpdated = (result.responses || []).reduce((sum: number, r: any) => sum + (r.updatedRows || 0), 0);

  // Update last synced at
  const curConfig = getSavedSheetConfig();
  if (curConfig && curConfig.spreadsheetId === spreadsheetId) {
    curConfig.lastSyncedAt = new Date().toISOString();
    saveSheetConfig(curConfig);
  }

  return { rowsUpdated: totalUpdated };
}

/**
 * Truy xuất nhanh toàn bộ dữ liệu từ Google Sheets về ứng dụng
 */
export async function fetchAllFromGoogleSheet(
  accessToken: string,
  spreadsheetId: string
): Promise<{
  students: SheetStudentRow[];
  questions: SheetQuestionRow[];
  results: SheetResultRow[];
  classStats: SheetClassStatRow[];
}> {
  const ranges = [
    '1_DanhSachHocSinh!A2:H',
    '2_NganHangDeThi!A2:I',
    '3_KetQuaBaiLam!A2:K',
    '4_ThongKeLop!A2:J',
  ];

  const params = ranges.map(r => `ranges=${encodeURIComponent(r)}`).join('&');
  const url = `${SHEETS_API_BASE}/${spreadsheetId}/values:batchGet?${params}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Lỗi tải dữ liệu từ Google Sheet (${res.status})`);
  }

  const data = await res.json();
  const valueRanges = data.valueRanges || [];

  // Parse 1_DanhSachHocSinh
  const studentRowsRaw = valueRanges[0]?.values || [];
  const students: SheetStudentRow[] = studentRowsRaw.map((row: any[], idx: number) => ({
    stt: parseInt(row[0]) || idx + 1,
    studentCode: row[1] || `HS-${idx + 1}`,
    fullName: row[2] || 'Học sinh',
    className: row[3] || '9A1',
    gender: row[4] || '',
    dob: row[5] || '',
    status: row[6] || 'Đang học',
    lastUpdated: row[7] || ''
  }));

  // Parse 2_NganHangDeThi
  const questionRowsRaw = valueRanges[1]?.values || [];
  const questions: SheetQuestionRow[] = questionRowsRaw.map((row: any[], idx: number) => ({
    code: row[0] || `Q-${idx + 1}`,
    gradeLevel: row[1] || 'Lớp 9',
    topic: row[2] || 'Đại số',
    questionType: row[3] || 'Trắc nghiệm',
    difficulty: row[4] || 'Thông hiểu',
    content: row[5] || '',
    correctAnswer: row[6] || '',
    solution: row[7] || '',
    rubric: row[8] || '1.0'
  }));

  // Parse 3_KetQuaBaiLam
  const resultRowsRaw = valueRanges[2]?.values || [];
  const results: SheetResultRow[] = resultRowsRaw.map((row: any[], idx: number) => ({
    submissionId: row[0] || `sub-${idx + 1}`,
    studentCode: row[1] || '',
    studentName: row[2] || '',
    className: row[3] || '',
    examTitle: row[4] || '',
    examType: row[5] || 'Trắc nghiệm',
    score: parseFloat(row[6]) || 0,
    correctCount: row[7] || '',
    submittedAt: row[8] || '',
    status: row[9] || 'Đã nộp',
    feedback: row[10] || ''
  }));

  // Parse 4_ThongKeLop
  const statRowsRaw = valueRanges[3]?.values || [];
  const classStats: SheetClassStatRow[] = statRowsRaw.map((row: any[]) => ({
    className: row[0] || '',
    totalStudents: parseInt(row[1]) || 0,
    submittedCount: parseInt(row[2]) || 0,
    avgScore: parseFloat(row[3]) || 0,
    highestScore: parseFloat(row[4]) || 0,
    lowestScore: parseFloat(row[5]) || 0,
    excellentCount: parseInt(row[6]) || 0,
    goodCount: parseInt(row[7]) || 0,
    averageCount: parseInt(row[8]) || 0,
    belowAverageCount: parseInt(row[9]) || 0,
  }));

  return { students, questions, results, classStats };
}
