import { OnlineExam, OnlineExamAnswerKey, OnlineExamAttempt, OnlineExamAuditLog } from '../types/exam';

export const initialOnlineExams: OnlineExam[] = [
  {
    id: 'oexam-01',
    teacherId: 'tch-01',
    title: 'Kiểm Tra 15 Phút: Căn Bậc Hai & Hệ Thức Lượng (Lớp 9A1)',
    gradeLevel: 'Lớp 9',
    classId: 'class-9a1',
    className: '9A1',
    subject: 'Toán học',
    durationMinutes: 15,
    totalScore: 10.0,
    joinCode: 'TOAN9A',
    isOpen: true,
    shuffleQuestions: true,
    shuffleOptions: true,
    showScoreImmediately: true,
    createdAt: '15/10/2026',
    questions: [
      {
        id: 'oq-01',
        examId: 'oexam-01',
        orderIndex: 1,
        prompt: 'Căn bậc hai số học của số 81 là:',
        points: 2.0,
        options: [
          { id: 'opt-1a', label: 'A', text: '$9$' },
          { id: 'opt-1b', label: 'B', text: '$-9$' },
          { id: 'opt-1c', label: 'C', text: '$\\pm 9$' },
          { id: 'opt-1d', label: 'D', text: '$81$' },
        ],
      },
      {
        id: 'oq-02',
        examId: 'oexam-01',
        orderIndex: 2,
        prompt: 'Biểu thức $\\sqrt{2x - 4}$ có nghĩa (xác định) khi và chỉ khi:',
        points: 2.0,
        options: [
          { id: 'opt-2a', label: 'A', text: '$x \\ge 2$' },
          { id: 'opt-2b', label: 'B', text: '$x > 2$' },
          { id: 'opt-2c', label: 'C', text: '$x \\le 2$' },
          { id: 'opt-2d', label: 'D', text: '$x \\ge -2$' },
        ],
      },
      {
        id: 'oq-03',
        examId: 'oexam-01',
        orderIndex: 3,
        prompt: 'Rút gọn biểu thức $\\sqrt{(3 - \\sqrt{10})^2}$ ta được kết quả là:',
        points: 2.0,
        options: [
          { id: 'opt-3a', label: 'A', text: '$\\sqrt{10} - 3$' },
          { id: 'opt-3b', label: 'B', text: '$3 - \\sqrt{10}$' },
          { id: 'opt-3c', label: 'C', text: '$\\pm (3 - \\sqrt{10})$' },
          { id: 'opt-3d', label: 'D', text: '$1$' },
        ],
      },
      {
        id: 'oq-04',
        examId: 'oexam-01',
        orderIndex: 4,
        prompt: 'Cho tam giác $ABC$ vuông tại $A$ có $AB = 6\\text{ cm}, AC = 8\\text{ cm}$. Độ dài đường cao $AH$ ứng với cạnh huyền $BC$ là:',
        points: 2.0,
        illustration: {
          type: 'geometry',
          geometryConfig: {
            type: 'right_triangle',
            title: 'Tam giác ABC vuông tại A có đường cao AH',
            notes: 'AB = 6 cm, AC = 8 cm, BC = 10 cm, AH ⊥ BC',
          },
          caption: 'Hình vẽ minh họa: Tam giác ABC vuông tại A với đường cao AH',
        },
        options: [
          { id: 'opt-4a', label: 'A', text: '$4{,}8\\text{ cm}$' },
          { id: 'opt-4b', label: 'B', text: '$5{,}0\\text{ cm}$' },
          { id: 'opt-4c', label: 'C', text: '$4{,}2\\text{ cm}$' },
          { id: 'opt-4d', label: 'D', text: '$3{,}6\\text{ cm}$' },
        ],
      },
      {
        id: 'oq-05',
        examId: 'oexam-01',
        orderIndex: 5,
        prompt: 'Giá trị của biểu thức $P = \\sin 30^\\circ + \\cos 60^\\circ$ bằng:',
        points: 2.0,
        options: [
          { id: 'opt-5a', label: 'A', text: '$1$' },
          { id: 'opt-5b', label: 'B', text: '$\\sqrt{3}$' },
          { id: 'opt-5c', label: 'C', text: '$\\frac{\\sqrt{3}}{2}$' },
          { id: 'opt-5d', label: 'D', text: '$\\frac{1}{2}$' },
        ],
      },
    ],
  },
  {
    id: 'oexam-02',
    teacherId: 'tch-02',
    title: 'Kiểm Tra Trắc Nghiệm: Phân Thức Đại Số (Lớp 8B1)',
    gradeLevel: 'Lớp 8',
    classId: 'class-8b1',
    className: '8B1',
    subject: 'Toán học',
    durationMinutes: 15,
    totalScore: 10.0,
    joinCode: 'TOAN8B',
    isOpen: true,
    shuffleQuestions: true,
    shuffleOptions: true,
    showScoreImmediately: true,
    createdAt: '15/10/2026',
    questions: [
      {
        id: 'oq-06',
        examId: 'oexam-02',
        orderIndex: 1,
        prompt: 'Phân thức (x - 1) / (x + 2) xác định khi:',
        points: 2.5,
        options: [
          { id: 'opt-6a', label: 'A', text: 'x ≠ -2' },
          { id: 'opt-6b', label: 'B', text: 'x ≠ 1' },
          { id: 'opt-6c', label: 'C', text: 'x ≠ 2' },
          { id: 'opt-6d', label: 'D', text: 'x ≠ 0' },
        ],
      },
      {
        id: 'oq-07',
        examId: 'oexam-02',
        orderIndex: 2,
        prompt: 'Rút gọn phân thức (x² - 4) / (x - 2) với x ≠ 2 được kết quả là:',
        points: 2.5,
        options: [
          { id: 'opt-7a', label: 'A', text: 'x + 2' },
          { id: 'opt-7b', label: 'B', text: 'x - 2' },
          { id: 'opt-7c', label: 'C', text: 'x + 4' },
          { id: 'opt-7d', label: 'D', text: 'x - 4' },
        ],
      },
      {
        id: 'oq-08',
        examId: 'oexam-02',
        orderIndex: 3,
        prompt: 'Kết quả của phép tính (2x / 3) + (x / 3) là:',
        points: 2.5,
        options: [
          { id: 'opt-8a', label: 'A', text: 'x' },
          { id: 'opt-8b', label: 'B', text: '3x / 6' },
          { id: 'opt-8c', label: 'C', text: '2x / 3' },
          { id: 'opt-8d', label: 'D', text: 'x / 3' },
        ],
      },
      {
        id: 'oq-09',
        examId: 'oexam-02',
        orderIndex: 4,
        prompt: 'Hai tam giác đồng dạng với nhau theo tỉ số $k$ thì tỉ số diện tích tương ứng bằng:',
        points: 2.5,
        options: [
          { id: 'opt-9a', label: 'A', text: '$k^2$' },
          { id: 'opt-9b', label: 'B', text: '$k$' },
          { id: 'opt-9c', label: 'C', text: '$2k$' },
          { id: 'opt-9d', label: 'D', text: '$\\sqrt{k}$' },
        ],
      },
    ],
  },
  {
    id: 'oexam-03',
    teacherId: 'tch-01',
    title: 'Kiểm Tra 15 Phút: Đồ Thị Hàm Số & Parabol (Lớp 9A1)',
    gradeLevel: 'Lớp 9',
    classId: 'class-9a1',
    className: '9A1',
    subject: 'Toán học',
    durationMinutes: 15,
    totalScore: 10.0,
    joinCode: 'TOAN9C',
    isOpen: true,
    shuffleQuestions: true,
    shuffleOptions: true,
    showScoreImmediately: true,
    createdAt: '16/10/2026',
    questions: [
      {
        id: 'oq-10',
        examId: 'oexam-03',
        orderIndex: 1,
        prompt: 'Cho đồ thị hàm số bậc nhất $y = ax + b$ như hình vẽ bên dưới. Hệ số góc $a$ và tung độ gốc $b$ của đường thẳng lần lượt là:',
        points: 2.5,
        illustration: {
          type: 'graph',
          graphConfig: {
            type: 'line',
            a: 2,
            b: -2,
            title: 'Đồ thị đường thẳng (d) trên mặt phẳng Oxy',
            showGrid: true,
            highlightPoints: [
              { x: 0, y: -2, label: 'B(0; -2)' },
              { x: 1, y: 0, label: 'A(1; 0)' },
            ],
          },
          caption: 'Hình 1: Đồ thị đường thẳng (d) cắt trục tung tại (0; -2) và trục hoành tại (1; 0)',
        },
        options: [
          { id: 'opt-10a', label: 'A', text: '$a = 2;\\; b = -2$' },
          { id: 'opt-10b', label: 'B', text: '$a = -2;\\; b = 2$' },
          { id: 'opt-10c', label: 'C', text: '$a = 1;\\; b = -2$' },
          { id: 'opt-10d', label: 'D', text: '$a = 2;\\; b = 1$' },
        ],
      },
      {
        id: 'oq-11',
        examId: 'oexam-03',
        orderIndex: 2,
        prompt: 'Hình vẽ bên dưới là đồ thị của hàm số nào trên mặt phẳng tọa độ $Oxy$?',
        points: 2.5,
        illustration: {
          type: 'graph',
          graphConfig: {
            type: 'parabola',
            a: 1,
            title: 'Parabol (P) có đỉnh tại gốc tọa độ O(0; 0)',
            showGrid: true,
            highlightPoints: [
              { x: 1, y: 1, label: 'M(1; 1)' },
              { x: -1, y: 1, label: "M'(-1; 1)" },
              { x: 2, y: 4, label: 'N(2; 4)' },
            ],
          },
          caption: 'Hình 2: Đồ thị hàm số bậc hai dạng parabol đỉnh O(0; 0)',
        },
        options: [
          { id: 'opt-11a', label: 'A', text: '$y = x^2$' },
          { id: 'opt-11b', label: 'B', text: '$y = -x^2$' },
          { id: 'opt-11c', label: 'C', text: '$y = 2x^2$' },
          { id: 'opt-11d', label: 'D', text: '$y = \\frac{1}{2}x^2$' },
        ],
      },
      {
        id: 'oq-12',
        examId: 'oexam-03',
        orderIndex: 3,
        prompt: 'Cho Parabol $(P): y = x^2$ và đường thẳng $(d): y = 2x + 3$. Tọa độ các giao điểm của $(d)$ và $(P)$ là:',
        points: 2.5,
        illustration: {
          type: 'graph',
          graphConfig: {
            type: 'system',
            a: 1,
            lineA: 2,
            lineB: 3,
            title: 'Sự tương giao giữa (P): y = x² và (d): y = 2x + 3',
            showGrid: true,
            highlightPoints: [
              { x: -1, y: 1, label: 'A(-1; 1)' },
              { x: 3, y: 9, label: 'B(3; 9)' },
            ],
          },
          caption: 'Hình 3: Giao điểm của Parabol (P) và đường thẳng (d)',
        },
        options: [
          { id: 'opt-12a', label: 'A', text: '$(-1; 1)$ và $(3; 9)$' },
          { id: 'opt-12b', label: 'B', text: '$(1; 1)$ và $(-3; 9)$' },
          { id: 'opt-12c', label: 'C', text: '$(-1; -1)$ và $(3; 9)$' },
          { id: 'opt-12d', label: 'D', text: '$(2; 4)$ và $(-1; 1)$' },
        ],
      },
      {
        id: 'oq-13',
        examId: 'oexam-03',
        orderIndex: 4,
        prompt: 'Đồ thị hàm số $y = ax^2$ đi qua điểm $A(-1; 2)$. Khi đó hệ số $a$ bằng:',
        points: 2.5,
        options: [
          { id: 'opt-13a', label: 'A', text: '$a = 2$' },
          { id: 'opt-13b', label: 'B', text: '$a = -2$' },
          { id: 'opt-13c', label: 'C', text: '$a = \\frac{1}{2}$' },
          { id: 'opt-13d', label: 'D', text: '$a = 4$' },
        ],
      },
    ],
  },
];

// Master Answer Keys (BẢO MẬT: CHỈ SERVER VÀ GIÁO VIÊN BIẾT ĐÁP ÁN NÀY)
export const initialOnlineAnswerKeys: Record<string, string> = {
  'oq-01': 'opt-1a', // 9
  'oq-02': 'opt-2a', // x ≥ 2
  'oq-03': 'opt-3a', // √10 - 3 (vì √10 > 3)
  'oq-04': 'opt-4a', // 4.8 cm
  'oq-05': 'opt-5a', // 1 (1/2 + 1/2)
  'oq-06': 'opt-6a', // x ≠ -2
  'oq-07': 'opt-7a', // x + 2
  'oq-08': 'opt-8a', // x
  'oq-09': 'opt-9a', // k²
  'oq-10': 'opt-10a', // a = 2, b = -2
  'oq-11': 'opt-11a', // y = x^2
  'oq-12': 'opt-12a', // (-1; 1) và (3; 9)
  'oq-13': 'opt-13a', // a = 2
};

// Initial Attempts to test resumption, single attempt rule, and submitted results
export const initialOnlineAttempts: OnlineExamAttempt[] = [
  {
    attemptId: 'att-01',
    examId: 'oexam-01',
    studentId: 'st-02',
    studentCode: 'HS-0902',
    studentName: 'Nguyễn Văn An',
    className: '9A1',
    status: 'submitted',
    startedAt: '15/10/2026 08:00',
    deadlineAt: '15/10/2026 08:15',
    submittedAt: '15/10/2026 08:12',
    questionOrder: ['oq-01', 'oq-02', 'oq-03', 'oq-04', 'oq-05'],
    shuffledOptions: {
      'oq-01': ['opt-1a', 'opt-1b', 'opt-1c', 'opt-1d'],
      'oq-02': ['opt-2a', 'opt-2b', 'opt-2c', 'opt-2d'],
      'oq-03': ['opt-3a', 'opt-3b', 'opt-3c', 'opt-3d'],
      'oq-04': ['opt-4a', 'opt-4b', 'opt-4c', 'opt-4d'],
      'oq-05': ['opt-5a', 'opt-5b', 'opt-5c', 'opt-5d'],
    },
    answers: {
      'oq-01': 'opt-1a',
      'oq-02': 'opt-2a',
      'oq-03': 'opt-3a',
      'oq-04': 'opt-4a',
      'oq-05': 'opt-5a',
    },
    score: 10.0,
    maxScore: 10.0,
    correctCount: 5,
    createdAt: '15/10/2026 08:00',
    updatedAt: '15/10/2026 08:12',
  },
  {
    attemptId: 'att-02',
    examId: 'oexam-01',
    studentId: 'st-03',
    studentCode: 'HS-0903',
    studentName: 'Lê Hoàng Long',
    className: '9A1',
    status: 'submitted',
    startedAt: '15/10/2026 08:05',
    deadlineAt: '15/10/2026 08:20',
    submittedAt: '15/10/2026 08:18',
    questionOrder: ['oq-03', 'oq-01', 'oq-05', 'oq-02', 'oq-04'],
    shuffledOptions: {
      'oq-01': ['opt-1c', 'opt-1a', 'opt-1d', 'opt-1b'],
      'oq-02': ['opt-2a', 'opt-2c', 'opt-2b', 'opt-2d'],
      'oq-03': ['opt-3b', 'opt-3a', 'opt-3c', 'opt-3d'],
      'oq-04': ['opt-4a', 'opt-4b', 'opt-4c', 'opt-4d'],
      'oq-05': ['opt-5b', 'opt-5a', 'opt-5d', 'opt-5c'],
    },
    answers: {
      'oq-01': 'opt-1a',
      'oq-02': 'opt-2a',
      'oq-03': 'opt-3b', // Sai câu 3
      'oq-04': 'opt-4a',
      'oq-05': 'opt-5a',
    },
    score: 8.0,
    maxScore: 10.0,
    correctCount: 4,
    createdAt: '15/10/2026 08:05',
    updatedAt: '15/10/2026 08:18',
  },
];

export const initialOnlineAuditLogs: OnlineExamAuditLog[] = [
  {
    id: 'log-01',
    examId: 'oexam-01',
    teacherId: 'tch-01',
    action: 'Tạo phòng thi trắc nghiệm trực tuyến',
    reason: 'Khởi tạo đề kiểm tra 15 phút',
    timestamp: '15/10/2026 07:30',
  },
  {
    id: 'log-02',
    examId: 'oexam-01',
    attemptId: 'att-01',
    studentId: 'st-02',
    action: 'Học sinh Nguyễn Văn An nộp bài thành công',
    reason: 'Đạt điểm 10/10 (5/5 câu đúng)',
    timestamp: '15/10/2026 08:12',
  },
];
