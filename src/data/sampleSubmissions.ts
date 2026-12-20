import { StudentSubmission, GradingJob } from '../types/exam';

// Helper to generate SVG visual test paper
export function createExamSvgSheet({
  school = 'TRƯỜNG THCS NGUYỄN DU',
  examTitle = 'BÀI THI MÔN TOÁN - HỌC KỲ II',
  studentName = 'Nguyễn Văn An',
  studentCode = 'HS-0902',
  className = '9A1',
  date = '15/10/2026',
  handwrittenContent = '',
  hasGeometry = false,
  isBlurry = false,
  isMultipleChoice = false,
  mcAnswers = [] as { q: number; ans: string; isBlank?: boolean }[],
}: {
  school?: string;
  examTitle?: string;
  studentName?: string;
  studentCode?: string;
  className?: string;
  date?: string;
  handwrittenContent?: string;
  hasGeometry?: boolean;
  isBlurry?: boolean;
  isMultipleChoice?: boolean;
  mcAnswers?: { q: number; ans: string; isBlank?: boolean }[];
}) {
  const filterDef = isBlurry
    ? `<filter id="blurFilter"><feGaussianBlur stdDeviation="3.2" /></filter>`
    : '';

  let bodySvg = '';

  if (isMultipleChoice) {
    bodySvg = `
      <g transform="translate(40, 190)">
        <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" font-weight="700" fill="#1e293b">PHẦN TRẢ LỜI TRẮC NGHIỆM (Tô tròn đáp án lựa chọn):</text>
        <rect x="0" y="15" width="720" height="420" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
          .map((qNum, i) => {
            const y = 50 + i * 36;
            const item = mcAnswers.find((a) => a.q === qNum);
            const isBlank = item?.isBlank;
            const chosen = item?.ans;
            return `
            <g transform="translate(30, ${y})">
              <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#334155">Câu ${qNum < 10 ? '0' + qNum : qNum}:</text>
              ${['A', 'B', 'C', 'D']
                .map((opt, optIdx) => {
                  const x = 90 + optIdx * 100;
                  const isSelected = !isBlank && chosen === opt;
                  return `
                  <circle cx="${x}" cy="-4" r="11" fill="${isSelected ? '#1e40af' : '#ffffff'}" stroke="${isSelected ? '#1e3a8a' : '#94a3b8'}" stroke-width="2" />
                  <text x="${x}" y="0" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="${isSelected ? '#ffffff' : '#475569'}">${opt}</text>
                `;
                })
                .join('')}
              ${isBlank ? `<text x="500" y="0" font-size="11" fill="#dc2626" font-style="italic">[Bỏ trống]</text>` : ''}
            </g>
          `;
          })
          .join('')}
      </g>
    `;
  } else {
    // Math handwritten styled steps
    bodySvg = `
      <g transform="translate(40, 190)" ${isBlurry ? 'filter="url(#blurFilter)"' : ''}>
        <!-- Notebook horizontal gridlines -->
        ${Array.from({ length: 30 })
          .map((_, i) => `<line x1="0" y1="${i * 26}" x2="720" y2="${i * 26}" stroke="#e2e8f0" stroke-width="0.8" />`)
          .join('')}

        <!-- Handwritten lines in cursive-like math font -->
        <g font-family="'Plus Jakarta Sans', cursive, sans-serif" fill="#1e3a8a" font-size="14.5" letter-spacing="0.3">
          ${handwrittenContent}
        </g>

        ${
          hasGeometry
            ? `
          <!-- Geometry Hand-Drawn Figure -->
          <g transform="translate(440, 260)">
            <rect x="-10" y="-10" width="270" height="270" rx="8" fill="#f8fafc" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="4,4" />
            <text x="0" y="10" font-size="12" font-weight="700" fill="#2563eb">Hình vẽ Câu 4:</text>
            <!-- Circle O -->
            <circle cx="150" cy="130" r="65" fill="none" stroke="#1d4ed8" stroke-width="2" />
            <circle cx="150" cy="130" r="3" fill="#1d4ed8" />
            <text x="156" y="132" font-size="13" font-weight="700" fill="#1d4ed8">O</text>
            <!-- Point A -->
            <circle cx="20" cy="130" r="3" fill="#1d4ed8" />
            <text x="8" y="134" font-size="13" font-weight="700" fill="#1d4ed8">A</text>
            <!-- Tangent B & C -->
            <circle cx="120" cy="72" r="3" fill="#1d4ed8" />
            <text x="115" y="62" font-size="13" font-weight="700" fill="#1d4ed8">B</text>
            <circle cx="120" cy="188" r="3" fill="#1d4ed8" />
            <text x="115" y="206" font-size="13" font-weight="700" fill="#1d4ed8">C</text>
            <!-- Tangent Lines AB & AC -->
            <line x1="20" y1="130" x2="120" y2="72" stroke="#1d4ed8" stroke-width="2" />
            <line x1="20" y1="130" x2="120" y2="188" stroke="#1d4ed8" stroke-width="2" />
            <!-- Radii OB & OC -->
            <line x1="150" y1="130" x2="120" y2="72" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3,3" />
            <line x1="150" y1="130" x2="120" y2="188" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3,3" />
            <!-- Line OA and BC intersecting at H -->
            <line x1="20" y1="130" x2="150" y2="130" stroke="#1d4ed8" stroke-width="1.5" />
            <line x1="120" y1="72" x2="120" y2="188" stroke="#1d4ed8" stroke-width="1.5" />
            <circle cx="120" cy="130" r="3" fill="#ef4444" />
            <text x="124" y="125" font-size="12" font-weight="700" fill="#ef4444">H</text>
            <!-- Right angle marks -->
            <path d="M 120 120 L 110 120 L 110 130" fill="none" stroke="#ef4444" stroke-width="1.2" />
            <path d="M 120 82 L 128 86 L 128 77" fill="none" stroke="#1d4ed8" stroke-width="1.2" />
          </g>
        `
            : ''
        }
      </g>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1050" width="100%" height="100%">
      <defs>
        ${filterDef}
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" stroke-width="0.8"/>
        </pattern>
      </defs>

      <!-- Background Paper -->
      <rect width="800" height="1050" fill="#ffffff" />
      <rect width="800" height="1050" fill="url(#grid)" />
      
      <!-- Border margin -->
      <rect x="25" y="25" width="750" height="1000" fill="none" stroke="#e2e8f0" stroke-width="1.5" rx="4" />

      <!-- Official Exam Header Box -->
      <g transform="translate(40, 45)">
        <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="800" fill="#0f172a">${school.toUpperCase()}</text>
        <text x="0" y="20" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="600" fill="#475569">NĂM HỌC 2026 - 2027</text>
        <line x1="0" y1="28" x2="160" y2="28" stroke="#94a3b8" stroke-width="1" />

        <text x="360" y="0" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="17" font-weight="800" fill="#1e3a8a">${examTitle.toUpperCase()}</text>
        <text x="360" y="22" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-style="italic" fill="#64748b">Thời gian làm bài: 45 phút (Không kể phát đề)</text>

        <!-- Student Info Header Table -->
        <rect x="0" y="45" width="720" height="85" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2" rx="4" />
        
        <!-- Score Column -->
        <line x1="160" y1="45" x2="160" y2="130" stroke="#94a3b8" stroke-width="1" />
        <line x1="330" y1="45" x2="330" y2="130" stroke="#94a3b8" stroke-width="1" />
        
        <text x="80" y="65" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" fill="#334155">ĐIỂM SỐ</text>
        <text x="245" y="65" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" fill="#334155">LỜI PHÊ CỦA THẦY CÔ</text>

        <!-- Student Details -->
        <text x="350" y="70" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" font-weight="600" fill="#334155">Họ và tên: <tspan font-weight="700" fill="#1e40af">${studentName}</tspan></text>
        <text x="560" y="70" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" font-weight="600" fill="#334155">Lớp: <tspan font-weight="700" fill="#1e40af">${className}</tspan></text>
        <text x="350" y="96" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" font-weight="600" fill="#334155">Số báo danh: <tspan font-family="'JetBrains Mono', monospace" font-weight="700" fill="#0f172a">${studentCode}</tspan></text>
        <text x="560" y="96" font-family="'Plus Jakarta Sans', sans-serif" font-size="12.5" font-weight="600" fill="#334155">Ngày kiểm tra: <tspan fill="#475569">${date}</tspan></text>
      </g>

      ${bodySvg}

      <!-- Page Footer -->
      <text x="400" y="1015" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" fill="#94a3b8">Trang 1 / 1 - Bài kiểm tra lưu hồ sơ giáo viên</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Initial Sample Grading Jobs
export const initialGradingJobs: GradingJob[] = [
  {
    id: 'job-01',
    examId: 'exam-01',
    name: 'Lô 1: Kiểm tra 1 tiết Đại số & Hình 9 (Lớp 9A1)',
    totalSubmissions: 6,
    processedCount: 6,
    pendingApprovalCount: 4,
    needsReviewCount: 1,
    failedCount: 0,
    status: 'completed',
    createdAt: '15/10/2026 09:10',
  },
  {
    id: 'job-02',
    examId: 'exam-02',
    name: 'Lô 2: Trắc nghiệm Toán 8 (Lớp 8B1)',
    totalSubmissions: 2,
    processedCount: 2,
    pendingApprovalCount: 2,
    needsReviewCount: 0,
    failedCount: 0,
    status: 'completed',
    createdAt: '15/10/2026 08:20',
  },
];

// Complete 9 Test Cases as requested in Section I
export const initialSubmissions: StudentSubmission[] = [
  // 1. Bài trắc nghiệm toàn đúng (10/10)
  {
    id: 'sub-01-perfect-mc',
    examId: 'exam-02',
    jobId: 'job-02',
    studentCode: 'HS-0802',
    studentName: 'Ngô Đức Thắng',
    gender: 'Nam',
    className: '8B1',
    pageCount: 1,
    submissionTime: '15/10/2026 08:25',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 1: Trắc nghiệm toàn đúng (10/10)',
    isSample: true,
    totalAiScore: 10.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Bài trắc nghiệm tô chuẩn xác 10/10 câu. Không có câu sai, không có câu bỏ trống.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA TRẮC NGHIỆM KHÁCH QUAN TOÁN 8',
        studentName: 'Ngô Đức Thắng',
        studentCode: 'HS-0802',
        className: '8B1',
        isMultipleChoice: true,
        mcAnswers: [
          { q: 1, ans: 'A' }, { q: 2, ans: 'C' }, { q: 3, ans: 'B' }, { q: 4, ans: 'D' }, { q: 5, ans: 'A' },
          { q: 6, ans: 'B' }, { q: 7, ans: 'C' }, { q: 8, ans: 'A' }, { q: 9, ans: 'D' }, { q: 10, ans: 'B' },
        ],
      }),
    ],
    questionScores: [
      {
        questionId: 'tn-1',
        questionLabel: 'Trắc nghiệm 10 câu (Mỗi câu 1.0 điểm)',
        maxScore: 10.0,
        aiScore: 10.0,
        teacherScore: 10.0,
        status: 'correct',
        recognizedSteps: [
          'Tô đúng 10/10 câu: 1-A, 2-C, 3-B, 4-D, 5-A, 6-B, 7-C, 8-A, 9-D, 10-B',
        ],
        errorsDetected: [],
        feedback: 'Xuất sắc, nắm chắc kiến thức phân thức đại số và tam giác đồng dạng.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-1',
        submissionId: 'sub-01-perfect-mc',
        timestamp: '15/10/2026 08:26',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm trắc nghiệm tự động',
        newScore: 10.0,
      },
    ],
  },

  // 2. Bài trắc nghiệm có câu sai và câu bỏ trống
  {
    id: 'sub-02-flawed-mc',
    examId: 'exam-02',
    jobId: 'job-02',
    studentCode: 'HS-0801',
    studentName: 'Trần Thị Mai',
    gender: 'Nữ',
    className: '8B1',
    pageCount: 1,
    submissionTime: '15/10/2026 08:30',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 2: Trắc nghiệm có câu sai & câu bỏ trống',
    isSample: true,
    totalAiScore: 8.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Bài trắc nghiệm: Đúng 8 câu (8.0đ), Sai câu 4 (chọn C, đáp án chuẩn D), Bỏ trống câu 8 (0.0đ).',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA TRẮC NGHIỆM KHÁCH QUAN TOÁN 8',
        studentName: 'Trần Thị Mai',
        studentCode: 'HS-0801',
        className: '8B1',
        isMultipleChoice: true,
        mcAnswers: [
          { q: 1, ans: 'A' }, { q: 2, ans: 'C' }, { q: 3, ans: 'B' }, { q: 4, ans: 'C' }, // Sai câu 4
          { q: 5, ans: 'A' }, { q: 6, ans: 'B' }, { q: 7, ans: 'C' }, 
          { q: 8, ans: '', isBlank: true }, // Bỏ trống câu 8
          { q: 9, ans: 'D' }, { q: 10, ans: 'B' },
        ],
      }),
    ],
    questionScores: [
      {
        questionId: 'tn-1',
        questionLabel: 'Trắc nghiệm 10 câu (Mỗi câu 1.0 điểm)',
        maxScore: 10.0,
        aiScore: 8.0,
        teacherScore: 8.0,
        status: 'partial',
        recognizedSteps: [
          'Câu 1-3: Đúng (+3.0đ)',
          'Câu 4: Chọn C (Sai, đáp án chuẩn D) => 0đ',
          'Câu 5-7: Đúng (+3.0đ)',
          'Câu 8: Bỏ trống không tô => 0đ',
          'Câu 9-10: Đúng (+2.0đ)',
        ],
        errorsDetected: ['Câu 4 sai đáp án', 'Câu 8 chưa điền câu trả lời'],
        feedback: 'Cần chú ý không bỏ trống câu hỏi trong bài thi trắc nghiệm.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-2',
        submissionId: 'sub-02-flawed-mc',
        timestamp: '15/10/2026 08:32',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm trắc nghiệm tự động',
        newScore: 8.0,
      },
    ],
  },

  // 3. Bài tự luận đúng hoàn toàn (10/10)
  {
    id: 'sub-03-perfect-essay',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0902',
    studentName: 'Nguyễn Văn An',
    gender: 'Nam',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:15',
    status: 'approved',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 3: Tự luận đúng hoàn toàn (10/10)',
    isSample: true,
    totalAiScore: 10.0,
    totalTeacherScore: 10.0,
    isTeacherConfirmed: true,
    confirmedAt: '15/10/2026 10:20',
    confirmedBy: 'Cô Nguyễn Thị Lan',
    teacherNotes: 'Bài làm xuất sắc, chữ viết sạch đẹp, lập luận hình học mẫu mực.',
    overallSummary: 'Lời giải hoàn hảo cả 4 câu: ĐKXĐ đầy đủ, khai triển hằng đẳng thức chính xác, hình vẽ chuẩn xác, câu c chứng minh đồng dạng mẫu mực.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Nguyễn Văn An',
        studentCode: 'HS-0902',
        className: '9A1',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0 và x ≠ 1.</text>
          <text x="20" y="76">Ta có: P = [ (√x + 1)² - (√x - 1)² ] / (x - 1) : [ 4√x / (x - 1) ]</text>
          <text x="20" y="102">      = [ (x + 2√x + 1) - (x - 2√x + 1) ] / (x - 1) * [ (x - 1) / 4√x ]</text>
          <text x="20" y="128">      = (4√x / (x - 1)) * ((x - 1) / 4√x) = 1.</text>
          <text x="20" y="154">Với x = 4 (thỏa mãn ĐKXĐ), giá trị biểu thức P = 1.</text>

          <text x="0" y="195" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="220">Hệ phương trình: { 2x + y = 5 (1); 3x - 2y = 4 (2) }</text>
          <text x="20" y="246">Từ (1) suy ra: y = 5 - 2x. Thế vào (2):</text>
          <text x="20" y="272">3x - 2(5 - 2x) = 4 <=> 3x - 10 + 4x = 4 <=> 7x = 14 => x = 2.</text>
          <text x="20" y="298">Thay x = 2 vào: y = 5 - 2(2) = 1. Vậy hệ có nghiệm (x; y) = (2; 1).</text>

          <text x="0" y="340" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="365">Gọi x là số xe loại A (chiếc), y là số xe loại B (chiếc) (x, y ∈ N*, x, y < 15).</text>
          <text x="20" y="391">Theo bài ra ta có: { x + y = 15; 4x + 6y = 70 } <=> { x = 10; y = 5 } (TMĐK).</text>
          <text x="20" y="417">Vậy có 10 xe loại A và 5 xe loại B.</text>

          <text x="0" y="460" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="485">a) Vì AB, AC là tiếp tuyến của (O) nên ∠ABO = ∠ACO = 90°.</text>
          <text x="20" y="511">Xét tứ giác ABOC: ∠ABO + ∠ACO = 90° + 90° = 180° => ABOC nội tiếp (đpcm).</text>
          <text x="20" y="537">b) Ta có AB = AC, OB = OC = R => OA là trung trực BC => OA ⊥ BC tại H.</text>
          <text x="20" y="563">c) Chứng minh ΔABD ~ ΔAEB (g.g) => AD.AE = AB²; tam giác vuông ABO có AB² = AH.AO => AD.AE = AH.AO.</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn & tính giá trị',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['ĐKXĐ đúng', 'Khai triển ra 4√x', 'Rút gọn ra P = 1', 'Tính giá trị x = 4'],
        errorsDetected: [],
        feedback: 'Trình bày mẫu mực.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Phương pháp thế', 'Giải ra x = 2', 'Tìm y = 1', 'Kết luận'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Bài toán thực tế lập hệ PT',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Đặt ẩn & ĐK', 'Lập hệ', 'Giải ra 10 và 5', 'Đối chiếu & kết luận'],
        errorsDetected: [],
        feedback: 'Rất tốt.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học tiếp tuyến',
        maxScore: 3.5,
        aiScore: 3.5,
        teacherScore: 3.5,
        status: 'correct',
        recognizedSteps: ['Vẽ hình chuẩn', 'Câu a: ABOC nội tiếp', 'Câu b: OA ⊥ BC', 'Câu c: AD.AE = AH.AO'],
        errorsDetected: [],
        feedback: 'Hình vẽ đẹp, lập luận logic.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-3a',
        submissionId: 'sub-03-perfect-essay',
        timestamp: '15/10/2026 09:16',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm tự động theo rubric',
        newScore: 10.0,
      },
      {
        id: 'hist-3b',
        submissionId: 'sub-03-perfect-essay',
        timestamp: '15/10/2026 10:20',
        author: 'Cô Nguyễn Thị Lan',
        authorId: 'tch-01',
        action: 'Xác nhận điểm chính thức',
        previousScore: 10.0,
        newScore: 10.0,
        reason: 'Đã thẩm định toàn bộ bài làm, đạt điểm tuyệt đối.',
      },
    ],
  },

  // 4. Bài tự luận sai một bước nhưng có phần đúng (không trừ điểm 2 lần)
  {
    id: 'sub-04-single-error',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0903',
    studentName: 'Lê Hoàng Long',
    gender: 'Nam',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:18',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 4: Sai 1 bước nhưng không trừ điểm 2 lần',
    isSample: true,
    totalAiScore: 8.5,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Ở Câu 2: tại bước 3x - 10 + 4x = 4 biến đổi nhầm thành 7x = 7 (thay vì 14). AI chỉ trừ 0.5đ bước tính toán này, bước thế tìm y phía sau vẫn được công nhận điểm phương pháp.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Lê Hoàng Long',
        studentCode: 'HS-0903',
        className: '9A1',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0, x ≠ 1. Rút gọn P = 1. Khi x = 4 => P = 1.</text>

          <text x="0" y="150" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="175">y = 5 - 2x. Thế vào phương trình 2:</text>
          <text x="20" y="201">3x - 2(5 - 2x) = 4 <=> 3x - 10 + 4x = 4</text>
          <text x="20" y="227" fill="#dc2626">=> 7x = 7  [LỖI TÍNH TOÁN: chuyển -10 qua vế phải thành 4 - 10 hoặc nhầm dấu]</text>
          <text x="20" y="253">=> x = 1. Thay vào: y = 5 - 2(1) = 3.</text>
          <text x="20" y="279">Kết luận: Hệ có nghiệm (1; 3).</text>

          <text x="0" y="325" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="350">Lập hệ: { x + y = 15; 4x + 6y = 70 } => x = 10, y = 5. Vậy 10 xe A và 5 xe B.</text>

          <text x="0" y="405" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="430">a) ABOC nội tiếp vì ∠ABO + ∠ACO = 180°.</text>
          <text x="20" y="456">b) OA ⊥ BC tại H vì OA là đường trung trực của BC.</text>
          <text x="20" y="482" fill="#64748b">(Ý c chưa làm kịp)</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn & tính giá trị',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['ĐKXĐ đúng', 'Rút gọn ra P = 1', 'Tính x = 4'],
        errorsDetected: [],
        feedback: 'Tốt.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình',
        maxScore: 2.0,
        aiScore: 1.0,
        teacherScore: 1.0,
        status: 'partial',
        recognizedSteps: [
          'Thế đúng y = 5 - 2x (+0.75đ)',
          'Sai biến đổi: 7x = 7 thay vì 7x = 14 (-0.5đ)',
          'Tìm y = 3 theo x = 1 sai (+0.25đ bảo lưu phương pháp)',
        ],
        errorsDetected: ['Sai chuyển vế ở bước 3x - 10 + 4x = 4'],
        feedback: 'Trừ 0.5đ lỗi tính toán; bước tìm y bảo lưu điểm theo quy tắc sư phạm không trừ 2 lần.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Bài toán thực tế',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ x + y = 15, 4x + 6y = 70', 'x = 10, y = 5'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học tiếp tuyến',
        maxScore: 3.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'partial',
        recognizedSteps: ['Vẽ hình đúng (+0.5đ)', 'Ý a đúng (+1.0đ)', 'Ý b đúng (+1.0đ)', 'Ý c chưa làm (0đ)'],
        errorsDetected: ['Chưa làm câu c'],
        feedback: 'Vẽ hình và chứng minh a, b tốt. Ý c chưa làm.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-4',
        submissionId: 'sub-04-single-error',
        timestamp: '15/10/2026 09:20',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm tự động theo rubric',
        newScore: 8.5,
      },
    ],
  },

  // 5. Bài có phương pháp giải khác đáp án mẫu (AI chấp nhận trọn điểm)
  {
    id: 'sub-05-alt-method',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0904',
    studentName: 'Phạm Thu Hà',
    gender: 'Nữ',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:22',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 5: Phương pháp khác nhưng đúng (10/10)',
    isSample: true,
    totalAiScore: 10.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Học sinh dùng phương pháp cộng đại số (nhân 2 vào phương trình 1 để triệt tiêu biến y) thay vì phương pháp thế trong đáp án mẫu. AI đã đối chiếu quy tắc nghiệm tương đương và cho trọn vẹn 2.0/2.0 điểm Câu 2.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Phạm Thu Hà',
        studentCode: 'HS-0904',
        className: '9A1',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0, x ≠ 1. Biến đổi: P = 1. Thay x = 4 => P = 1.</text>

          <text x="0" y="105" font-weight="700">Câu 2 (2.0 điểm): [PHƯƠNG PHÁP CỘNG ĐẠI SỐ]</text>
          <text x="20" y="130">{ 2x + y = 5 (1)</text>
          <text x="20" y="152">{ 3x - 2y = 4 (2)</text>
          <text x="20" y="178">Nhân cả hai vế của (1) với 2: { 4x + 2y = 10 (1')</text>
          <text x="20" y="204">Cộng vế theo vế: 7x = 14 => x = 2.</text>
          <text x="20" y="230">Thay x = 2 vào (1): 2(2) + y = 5 => y = 1.</text>
          <text x="20" y="256">Vậy hệ phương trình có nghiệm duy nhất (x; y) = (2; 1).</text>

          <text x="0" y="300" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="325">Đặt 1 ẩn: 4x + 6(15 - x) = 70 => x = 10 (xe A), xe B = 5 chiếc.</text>

          <text x="0" y="370" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="395">a) ∠ABO + ∠ACO = 180° => ABOC nội tiếp.</text>
          <text x="20" y="420">b) ΔABC cân tại A có AO là phân giác => AO là đường cao => OA ⊥ BC tại H.</text>
          <text x="20" y="445">c) ΔABD ~ ΔAEB => AD.AE = AB²; mà AB² = AH.AO => AD.AE = AH.AO.</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn biểu thức',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['ĐKXĐ đầy đủ', 'Rút gọn P = 1', 'Kết quả chuẩn'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình (Cộng đại số)',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Cộng đại số đúng', 'Tìm ra x = 2, y = 1', 'Kết luận'],
        errorsDetected: [],
        feedback: 'Học sinh dùng phương pháp cộng đại số thay vì phương pháp thế, đạt điểm tối đa theo quy tắc chấp nhận cách giải tương đương.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Lập 1 phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Đặt 1 ẩn', 'Lập PT 4x + 6(15-x) = 70', 'Tìm ra 10 và 5'],
        errorsDetected: [],
        feedback: 'Cách giải 1 ẩn rất thông minh.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học tiếp tuyến',
        maxScore: 3.5,
        aiScore: 3.5,
        teacherScore: 3.5,
        status: 'correct',
        recognizedSteps: ['Vẽ hình đúng', 'Câu a nội tiếp', 'Câu b phân giác là đường cao', 'Câu c đồng dạng'],
        errorsDetected: [],
        feedback: 'Lời giải sáng tạo.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-5',
        submissionId: 'sub-05-alt-method',
        timestamp: '15/10/2026 09:24',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấp nhận cách giải tương đương',
        newScore: 10.0,
      },
    ],
  },

  // 6. Bài hình học có hình vẽ và công thức viết tay
  {
    id: 'sub-06-geometry-handwriting',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0906',
    studentName: 'Đặng Quốc Tuấn',
    gender: 'Nam',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:35',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 6: Hình học có hình vẽ & công thức viết tay',
    isSample: true,
    totalAiScore: 9.75,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Bài làm hình học xuất sắc: Hình vẽ tay chuẩn compa, có ký hiệu góc vuông. Lập luận câu c bằng hai tam giác đồng dạng ΔABD và ΔAEB rất chặt chẽ. Trừ 0.25đ ở Câu 1 do quên ghi chữ "thỏa mãn ĐKXĐ".',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Đặng Quốc Tuấn',
        studentCode: 'HS-0906',
        className: '9A1',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0 và x ≠ 1. P = 1. Khi x = 4 => P = 1. (Quên ghi chữ TMĐK)</text>

          <text x="0" y="145" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="170">{ 2x + y = 5; 3x - 2y = 4 } => 7x = 14 => x = 2; y = 1. Nghiệm (2; 1).</text>

          <text x="0" y="240" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="265">Hệ: { x + y = 15; 4x + 6y = 70 } <=> x = 10; y = 5. Đáp số: 10 xe A và 5 xe B.</text>

          <text x="0" y="340" font-weight="700">Câu 4 (3.5 điểm): [HÌNH HỌC CHI TIẾT]</text>
          <text x="20" y="365">a) AB ⊥ OB, AC ⊥ OC => ∠ABO + ∠ACO = 180° => Tứ giác ABOC nội tiếp.</text>
          <text x="20" y="391">b) AB = AC, OB = OC => OA là trung trực BC => OA ⊥ BC tại H.</text>
          <text x="20" y="417">c) ΔABD ~ ΔAEB (g.g) => AD.AE = AB²; AB² = AH.AO => AD.AE = AH.AO (đpcm).</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn biểu thức',
        maxScore: 2.5,
        aiScore: 2.25,
        teacherScore: 2.25,
        status: 'partial',
        recognizedSteps: ['ĐKXĐ đúng', 'Rút gọn ra P = 1', 'Thay x = 4 nhưng thiếu đối chiếu'],
        errorsDetected: ['Thiếu ghi chú đối chiếu điều kiện trước khi kết luận'],
        feedback: 'Trừ 0.25đ lỗi trình bày thiếu đối chiếu ĐKXĐ.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Cộng đại số', 'Nghiệm x = 2, y = 1'],
        errorsDetected: [],
        feedback: 'Tốt.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Lập hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ đúng', 'Giải ra 10 và 5'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học tiếp tuyến',
        maxScore: 3.5,
        aiScore: 3.5,
        teacherScore: 3.5,
        status: 'correct',
        recognizedSteps: ['Vẽ hình đẹp chuẩn compa', 'Câu a nội tiếp', 'Câu b trung trực', 'Câu c góc tạo bởi tiếp tuyến'],
        errorsDetected: [],
        feedback: 'Hình học mẫu mực.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-6',
        submissionId: 'sub-06-geometry-handwriting',
        timestamp: '15/10/2026 09:38',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm tự động theo rubric',
        newScore: 9.75,
      },
    ],
  },

  // 7. Bài mờ, thiếu trang hoặc không nhận diện được học sinh (Cảnh báo needs_review)
  {
    id: 'sub-07-blurry-missing',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0905',
    studentName: 'Vũ Minh Khôi',
    gender: 'Nam',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:30',
    status: 'needs_review',
    aiConfidence: 'low',
    testCaseCategory: 'Test Case 7: Ảnh mờ / Cần giáo viên kiểm tra',
    isSample: true,
    reviewReason: 'Ảnh chụp bị rung mờ ở nửa dưới bài thi (Câu 4c). Chữ viết khó nhận diện chính xác bước lập luận tam giác đồng dạng. Chuyển sang trạng thái CẦN GIÁO VIÊN KIỂM TRA.',
    totalAiScore: 8.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Các câu 1, 2, 3 và câu 4a, 4b đọc tốt. Tuy nhiên phần cuối Câu 4c bị vệt mờ do góc chụp thiếu sáng/rung tay. AI không tự ý chấm sai, gắn cờ để thầy cô thẩm định trực tiếp.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Vũ Minh Khôi',
        studentCode: 'HS-0905',
        className: '9A1',
        hasGeometry: true,
        isBlurry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0, x ≠ 1. P = 1. x = 4 => P = 1.</text>

          <text x="0" y="110" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="135">y = 5 - 2x. 3x - 2(5 - 2x) = 4 <=> 7x = 14 => x = 2 => y = 1. Nghiệm (2; 1).</text>

          <text x="0" y="195" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="220">Hệ: { x + y = 15; 4x + 6y = 70 } => x = 10, y = 5.</text>

          <text x="0" y="280" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="305">a) ∠ABO + ∠ACO = 180° => ABOC nội tiếp.</text>
          <text x="20" y="331">b) OA là trung trực BC => OA ⊥ BC tại H.</text>
          <text x="20" y="375" fill="#dc2626">[VÙNG ẢNH MỜ CAMERA - CẦN GIÁO VIÊN KIỂM TRA ĐỐI CHIẾU THỰC TẾ]</text>
          <text x="20" y="405">c) ...ΔABD... ~ ...AEB... => AD.AE = AH.AO... [Mờ chữ]</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn biểu thức',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['ĐKXĐ đầy đủ', 'Rút gọn P = 1', 'Kết quả chuẩn'],
        errorsDetected: [],
        feedback: 'Rõ ràng, chính xác.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Thế chuẩn', 'Tìm ra x = 2, y = 1', 'Kết luận nghiệm'],
        errorsDetected: [],
        feedback: 'Đạt điểm tối đa.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Bài toán thực tế',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ x + y = 15, 4x + 6y = 70', 'x = 10, y = 5'],
        errorsDetected: [],
        feedback: 'Chuẩn xác.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học (Ảnh mờ ở ý c)',
        maxScore: 3.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'partial',
        recognizedSteps: [
          'Vẽ hình: Nhìn được các điểm chính (0.5đ)',
          'Ý a: ABOC nội tiếp (1.0đ)',
          'Ý b: OA ⊥ BC tại H (1.0đ)',
          'Ý c: Vùng chữ bị mờ, không rõ tỷ số đồng dạng (chưa tính 1.0đ, yêu cầu GV xem xét)',
        ],
        errorsDetected: ['Ảnh bị mờ ở dòng kết luận ý c'],
        feedback: 'CẢNH BÁO AI: Ảnh mờ ở ý c. Đề nghị giáo viên xem xét trực tiếp để cho thêm điểm ý c nếu học sinh viết đúng.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-7',
        submissionId: 'sub-07-blurry-missing',
        timestamp: '15/10/2026 09:32',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Gắn cờ Cần kiểm tra do ảnh mờ',
        newScore: 8.0,
      },
    ],
  },

  // 8. Nhiều bài của nhiều học sinh được tải cùng lúc (Lô bài thi Batch Job)
  {
    id: 'sub-08-batch-student',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0907',
    studentName: 'Hoàng Minh Châu',
    gender: 'Nữ',
    className: '9A1',
    pageCount: 1,
    submissionTime: '15/10/2026 09:36',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Test Case 8: Bài thi thuộc lô tải hàng loạt (Batch Job)',
    isSample: true,
    totalAiScore: 9.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Bài thi tải trong lô hàng loạt Job #job-01. AI nhận diện chính xác SBD HS-0907 và ghép đúng tên học sinh Hoàng Minh Châu.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Hoàng Minh Châu',
        studentCode: 'HS-0907',
        className: '9A1',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0, x ≠ 1. P = 1. Khi x = 4 => P = 1.</text>

          <text x="0" y="110" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="135">y = 5 - 2x => 7x = 14 => x = 2; y = 1.</text>

          <text x="0" y="195" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="220">Hệ: { x + y = 15; 4x + 6y = 70 } => 10 xe A, 5 xe B.</text>

          <text x="0" y="280" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="305">a) ABOC nội tiếp (1.5đ). b) OA ⊥ BC (1.0đ). c) Thiếu 1 bước suy ra AD.AE (0.5đ).</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1: Rút gọn',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['Đầy đủ các bước'],
        errorsDetected: [],
        feedback: 'Rất tốt.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2: Hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Giải đúng'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3: Toán thực tế',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ chuẩn'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4: Hình học',
        maxScore: 3.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'partial',
        recognizedSteps: ['Ý a và b tốt', 'Ý c chưa hoàn chỉnh'],
        errorsDetected: ['Thiếu bước suy ra hệ thức cuối ở câu c'],
        feedback: 'Thiếu bước kết luận câu c.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-8',
        submissionId: 'sub-08-batch-student',
        timestamp: '15/10/2026 09:37',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Xử lý trong tiến trình chấm lô #job-01',
        newScore: 9.0,
      },
    ],
  },

  // 9. Bài thi của học sinh lớp 9A2 (Lê Thu Trang)
  {
    id: 'sub-09-class-9a2-trang',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0921',
    studentName: 'Lê Thu Trang',
    gender: 'Nữ',
    className: '9A2',
    pageCount: 1,
    submissionTime: '15/10/2026 09:40',
    status: 'approved',
    aiConfidence: 'high',
    testCaseCategory: 'Lớp 9A2: Điểm tốt, đã xác nhận',
    isSample: true,
    totalAiScore: 9.5,
    totalTeacherScore: 9.5,
    isTeacherConfirmed: true,
    confirmedAt: '15/10/2026 10:25',
    confirmedBy: 'Cô Nguyễn Thị Lan',
    teacherNotes: 'Bài làm rất tốt, câu lập hệ phương trình trình bày mạch lạc.',
    overallSummary: 'Bài thi lớp 9A2: Làm chính xác các câu 1, 2, 3 và hoàn thành 4a, 4b. Câu 4c tính đúng tỷ số đồng dạng.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Lê Thu Trang',
        studentCode: 'HS-0921',
        className: '9A2',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0 và x ≠ 1. P = 1. Khi x = 4 => P = 1 (TMĐK).</text>
          <text x="0" y="110" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="135">{ 2x + y = 5; 3x - 2y = 4 } => x = 2; y = 1. Nghiệm (2; 1).</text>
          <text x="0" y="195" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="220">Hệ: { x + y = 15; 4x + 6y = 70 } => 10 xe A, 5 xe B (TMĐK).</text>
          <text x="0" y="280" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="305">a) ABOC nội tiếp (1.5đ). b) OA ⊥ BC tại H (1.0đ). c) AD.AE = AH.AO (1.0đ).</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn & tính giá trị',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['ĐKXĐ đúng', 'Rút gọn P = 1', 'x = 4 => P = 1'],
        errorsDetected: [],
        feedback: 'Rất chuẩn.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Giải hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Phương pháp thế', 'x = 2, y = 1'],
        errorsDetected: [],
        feedback: 'Đúng.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Lập hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ x + y = 15, 4x + 6y = 70', '10 xe A, 5 xe B'],
        errorsDetected: [],
        feedback: 'Chính xác.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học tiếp tuyến',
        maxScore: 3.5,
        aiScore: 3.0,
        teacherScore: 3.0,
        status: 'partial',
        recognizedSteps: ['Vẽ hình đúng', 'Ý a nội tiếp', 'Ý b trung trực', 'Ý c thiếu giải thích góc tương ứng'],
        errorsDetected: ['Thiếu 1 ý nhỏ giải thích góc ở câu c'],
        feedback: 'Trừ 0.5đ câu c.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-9',
        submissionId: 'sub-09-class-9a2-trang',
        timestamp: '15/10/2026 10:25',
        author: 'Cô Nguyễn Thị Lan',
        authorId: 'tch-01',
        action: 'Xác nhận điểm chính thức',
        newScore: 9.5,
      },
    ],
  },

  // 10. Bài thi của học sinh lớp 9A2 (Đỗ Hải Nam)
  {
    id: 'sub-10-class-9a2-nam',
    examId: 'exam-01',
    jobId: 'job-01',
    studentCode: 'HS-0922',
    studentName: 'Đỗ Hải Nam',
    gender: 'Nam',
    className: '9A2',
    pageCount: 1,
    submissionTime: '15/10/2026 09:42',
    status: 'graded_pending_approval',
    aiConfidence: 'high',
    testCaseCategory: 'Lớp 9A2: Điểm khá, chờ GV duyệt',
    isSample: true,
    totalAiScore: 8.0,
    totalTeacherScore: undefined,
    isTeacherConfirmed: false,
    overallSummary: 'Bài thi lớp 9A2: Đúng câu 1, câu 2, câu 3. Câu 4 chưa vẽ xong hình cho phần c.',
    pages: [
      createExamSvgSheet({
        examTitle: 'BÀI KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9',
        studentName: 'Đỗ Hải Nam',
        studentCode: 'HS-0922',
        className: '9A2',
        hasGeometry: true,
        handwrittenContent: `
          <text x="0" y="24" font-weight="700">Câu 1 (2.5 điểm):</text>
          <text x="20" y="50">ĐKXĐ: x > 0 và x ≠ 1. P = 1. Khi x = 4 => P = 1.</text>
          <text x="0" y="110" font-weight="700">Câu 2 (2.0 điểm):</text>
          <text x="20" y="135">{ 2x + y = 5; 3x - 2y = 4 } => x = 2; y = 1.</text>
          <text x="0" y="195" font-weight="700">Câu 3 (2.0 điểm):</text>
          <text x="20" y="220">Hệ: { x + y = 15; 4x + 6y = 70 } => 10 xe A, 5 xe B.</text>
          <text x="0" y="280" font-weight="700">Câu 4 (3.5 điểm):</text>
          <text x="20" y="305">a) ABOC nội tiếp (1.5đ). b) Chưa làm kịp.</text>
        `,
      }),
    ],
    questionScores: [
      {
        questionId: 'q1',
        questionLabel: 'Câu 1 (2.5đ): Rút gọn',
        maxScore: 2.5,
        aiScore: 2.5,
        teacherScore: 2.5,
        status: 'correct',
        recognizedSteps: ['Đầy đủ'],
        errorsDetected: [],
        feedback: 'Tốt.',
      },
      {
        questionId: 'q2',
        questionLabel: 'Câu 2 (2.0đ): Hệ phương trình',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Đúng nghiệm'],
        errorsDetected: [],
        feedback: 'Tốt.',
      },
      {
        questionId: 'q3',
        questionLabel: 'Câu 3 (2.0đ): Toán thực tế',
        maxScore: 2.0,
        aiScore: 2.0,
        teacherScore: 2.0,
        status: 'correct',
        recognizedSteps: ['Lập hệ đúng'],
        errorsDetected: [],
        feedback: 'Tốt.',
      },
      {
        questionId: 'q4',
        questionLabel: 'Câu 4 (3.5đ): Hình học',
        maxScore: 3.5,
        aiScore: 1.5,
        teacherScore: 1.5,
        status: 'partial',
        recognizedSteps: ['Ý a nội tiếp'],
        errorsDetected: ['Chưa làm ý b và c'],
        feedback: 'Cần phân bổ thời gian tốt hơn để hoàn thiện ý b và c.',
      },
    ],
    scoreHistory: [
      {
        id: 'hist-10',
        submissionId: 'sub-10-class-9a2-nam',
        timestamp: '15/10/2026 09:43',
        author: 'MathGrade AI Engine',
        authorId: 'system',
        action: 'Chấm tự động theo rubric',
        newScore: 8.0,
      },
    ],
  },
];
