export type ExamType = 'tu_luan' | 'trac_nghiem' | 'ket_hop';

export type SubmissionStatus = 
  | 'uploaded'                  // Vừa tải lên
  | 'not_graded'                // Chưa chấm
  | 'awaiting_student_match'    // Chờ ghép học sinh
  | 'queued'                    // Đang chờ xếp hàng chấm
  | 'processing'                // Đang xử lý AI
  | 'needs_review'              // Cần giáo viên kiểm tra (ảnh mờ, nghi vấn, bài không rõ)
  | 'graded_pending_approval'   // Đã có điểm AI, chờ GV duyệt
  | 'graded_ai'                 // Đã có điểm AI (tương đương graded_pending_approval)
  | 'approved'                  // Giáo viên đã xác nhận điểm chính thức
  | 'confirmed'                 // Đã duyệt (tương đương approved)
  | 'failed';                   // Lỗi xử lý

export interface Teacher {
  id: string;
  name: string;
  email: string;
  school: string;
  role: 'teacher' | 'admin';
  assignedClassIds: string[];
}

export interface StepRubric {
  stepIndex: number;
  content: string;
  points: number;
}

export interface QuestionRubric {
  id: string;
  label: string;
  type: 'tu_luan' | 'trac_nghiem';
  maxScore: number;
  steps: StepRubric[];
  correctChoice?: string; // For trắc nghiệm: 'A' | 'B' | 'C' | 'D'
  equivalentMethods: string[];
  commonMistakes: string[];
  imageUrl?: string;
  illustration?: QuestionIllustration;
}

export interface Exam {
  id: string;
  title: string;
  gradeLevel: string;
  classId: string;
  className: string;
  subject: string;
  durationMinutes: number;
  totalScore: number;
  examContentText?: string;
  examPdfOrImage?: string;
  type?: ExamType;
  rubric: QuestionRubric[];
  createdAt: string;
  status: 'draft' | 'active' | 'completed';
}

export interface QuestionGradingDetail {
  questionId: string;
  questionLabel: string;
  maxScore: number;
  aiScore: number;
  teacherScore: number;
  status: 'correct' | 'partial' | 'incorrect' | 'skipped';
  recognizedSteps: string[];
  correctSteps?: string[];
  errorsDetected: string[];
  feedback: string;
  teacherFeedback?: string;
}

export interface CanvasAnnotation {
  id: string;
  pageIndex: number;
  type: 'pen' | 'tick' | 'cross' | 'score' | 'comment';
  color: string;
  points?: { x: number; y: number }[];
  x: number;
  y: number;
  text?: string;
}

export interface GradingAuditLog {
  id?: string;
  submissionId?: string;
  questionId?: string;
  timestamp: string;
  author: string;
  authorId?: string;
  action: string;
  previousScore?: number;
  prevScore?: number;
  newScore: number;
  reason?: string;
}

export interface StudentSubmission {
  id: string;
  examId: string;
  jobId?: string;
  studentId?: string;
  studentCode: string;
  studentName: string;
  gender: 'Nam' | 'Nữ';
  className: string;
  pages: string[];
  pageCount: number;
  submissionTime: string;
  status: SubmissionStatus;
  aiConfidence: 'high' | 'medium' | 'low';
  reviewReason?: string;
  overallSummary?: string;
  totalAiScore: number;
  totalTeacherScore?: number;
  isTeacherConfirmed: boolean;
  confirmedAt?: string;
  confirmedBy?: string;
  teacherNotes?: string;
  questionScores: QuestionGradingDetail[];
  annotations?: CanvasAnnotation[];
  scoreHistory: GradingAuditLog[];
  testCaseCategory?: string;
  isSample: boolean; // Dán nhãn dữ liệu mẫu rõ ràng
}

export interface GradingJob {
  id: string;
  examId: string;
  name: string;
  totalSubmissions: number;
  processedCount: number;
  pendingApprovalCount: number;
  needsReviewCount: number;
  failedCount: number;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: string;
  academicYear: string;
  studentCount: number;
  homeroomTeacher: string;
  teacherId?: string;
}

export interface Student {
  id: string;
  code: string;
  name: string;
  classId: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string;
  avgMathScore?: number;
}

// ==========================================
// PHÂN HỆ THI TRẮC NGHIỆM ONLINE (ONLINE EXAM)
// ==========================================

export type OnlineExamAttemptStatus = 
  | 'in_progress'     // Đang làm bài
  | 'submitted'       // Đã nộp hợp lệ
  | 'auto_submitted'  // Tự động thu bài khi hết giờ
  | 'rejected'        // Bị từ chối
  | 'invalidated';    // Đã hủy hiệu lực

export interface OnlineExamOption {
  id: string;         // 'opt-a', 'opt-b', ...
  label: string;      // 'A', 'B', 'C', 'D'
  text: string;       // Nội dung phương án toán học
}

export interface FunctionGraphConfig {
  type: 'line' | 'parabola' | 'system'; // y = ax + b, y = ax^2, hoặc cả 2 tương giao
  a: number;                            // hệ số a
  b?: number;                           // hệ số b cho đường thẳng y = ax + b
  lineA?: number;                       // hệ số a2 nếu vẽ tương giao
  lineB?: number;                       // hệ số b2 nếu vẽ tương giao
  title?: string;                       // Tên đồ thị (ví dụ: "Đồ thị hàm số y = 2x - 3")
  showGrid?: boolean;
  highlightPoints?: Array<{ x: number; y: number; label?: string }>;
}

export interface GeometryFigureConfig {
  type: 
    | 'right_triangle'       // Tam giác ABC vuông tại A có đường cao AH
    | 'circle_tangents'      // Đường tròn (O) và 2 tiếp tuyến AB, AC cắt nhau
    | 'inscribed_quad'       // Tứ giác nội tiếp ABCD trong đường tròn (O)
    | 'thales_triangle'      // Tam giác ABC có MN // BC (Định lý Thalès)
    | 'parallelogram'        // Hình bình hành ABCD
    | 'trapezoid'            // Hình thang cân ABCD
    | 'cylinder_cone';       // Hình nón / Hình trụ thực tế
  title?: string;
  labels?: Record<string, string>; // Tùy chỉnh tên đỉnh A, B, C, O, H...
  notes?: string;
}

export interface QuestionIllustration {
  type: 'image' | 'graph' | 'geometry';
  imageUrl?: string;
  graphConfig?: FunctionGraphConfig;
  geometryConfig?: GeometryFigureConfig;
  caption?: string;
}

export interface OnlineExamQuestion {
  id: string;
  examId: string;
  orderIndex: number;
  prompt: string;     // Đề bài / Câu hỏi toán học
  options: OnlineExamOption[];
  points: number;     // Thang điểm cho câu này (VD: 1.0)
  correctOptionId?: string;
  imageUrl?: string;
  illustration?: QuestionIllustration;
}

export interface OnlineExamAnswerKey {
  questionId: string;
  correctOptionId: string; // CHỈ BACKEND VÀ GIÁO VIÊN CÓ QUYỀN ĐỌC
}

export interface OnlineExam {
  id: string;
  teacherId: string;
  title: string;
  gradeLevel: string;
  classId: string;
  className: string;
  subject: string;
  durationMinutes: number;
  totalScore: number;
  joinCode: string;           // Mã tham gia phòng thi (VD: 'TOAN9A')
  isOpen: boolean;            // Giáo viên mở/đóng bài thi
  shuffleQuestions: boolean;  // Xáo trộn thứ tự câu hỏi
  shuffleOptions: boolean;    // Xáo trộn thứ tự các phương án A/B/C/D
  showScoreImmediately: boolean; // Cho học sinh xem điểm tổng ngay sau khi nộp
  createdAt: string;
  questions: OnlineExamQuestion[];
}

export interface OnlineExamAttempt {
  attemptId: string;
  id?: string;
  examId: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  status: OnlineExamAttemptStatus;
  startedAt: string;
  deadlineAt: string;
  submittedAt?: string;
  questionOrder: string[];                  // Danh sách questionId theo thứ tự đã xáo trộn
  shuffledOptions: Record<string, string[]>; // questionId -> optionIds đã xáo trộn
  answers: Record<string, string>;           // questionId -> selectedOptionId
  score?: number;
  maxScore: number;
  correctCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface OnlineExamAuditLog {
  id: string;
  examId: string;
  attemptId?: string;
  studentId?: string;
  teacherId?: string;
  action: string;
  reason?: string;
  timestamp: string;
}

export interface QuestionBankEntry {
  id: string;
  gradeLevel: string; // 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9'
  chapter: string;
  lesson: string;
  prompt: string;
  points: number;
  level: string; // 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao'
  type: 'trac_nghiem' | 'tu_luan';
  options?: Array<{ label: string; text: string }>;
  correctOptionIndex?: number;
  explanation?: string;
  imageUrl?: string;
  illustration?: QuestionIllustration;
  createdAt: string;
}

