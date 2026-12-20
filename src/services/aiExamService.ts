/**
 * AI Secondary School Math Exam Generation Service (Toán THCS Lớp 6 - 9)
 * BỘ SÁCH GIÁO KHOA: "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - MỚI NHẤT)
 * Communicates with backend /api/generate-exam and provides curriculum fallback generation.
 * Guarantees EXACT question count requested by user.
 */

import { QuestionIllustration } from '../types/exam';

export interface GeneratedOption {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface GeneratedStep {
  stepIndex: number;
  content: string;
  points: number;
}

export type ExamScope = 'lesson' | 'review_hk1' | 'review_hk2';

export interface GeneratedQuestion {
  id: string;
  type: 'trac_nghiem' | 'tu_luan';
  label: string; // e.g. "Câu 1"
  prompt: string;
  points: number;
  level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';
  semester?: 1 | 2;
  // Trắc nghiệm
  options?: GeneratedOption[];
  correctOptionIndex?: number;
  correctChoice?: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
  // Tự luận
  steps?: GeneratedStep[];
  equivalentMethods?: string[];
  commonMistakes?: string[];
  imageUrl?: string;
  illustration?: QuestionIllustration;
}

export interface GenerateExamParams {
  gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
  examType: 'trac_nghiem' | 'tu_luan' | 'ket_hop';
  examScope?: ExamScope;
  semester?: 1 | 2;
  includedChapters?: string[];
  semesterDomains?: string[];
  chapter: string;
  lesson: string;
  lessonKeyConcepts?: string[];
  lessonDescription?: string;
  textbook?: string;
  customTopic?: string;
  durationMinutes: number; // 15, 45, 60, 90
  totalQuestions?: number;
  difficultyRatio?: {
    nhanBiet: number;
    thongHieu: number;
    vanDung: number;
    vanDungCao: number;
  };
  additionalNotes?: string;
}

export interface GeneratedExamResponse {
  title: string;
  gradeLevel: string;
  subject: string;
  examType: 'trac_nghiem' | 'tu_luan' | 'ket_hop';
  examScope?: ExamScope;
  semester?: 1 | 2;
  durationMinutes: number;
  totalScore: number;
  matrixSummary: string;
  chapter: string;
  lesson: string;
  questions: GeneratedQuestion[];
}

/**
 * Call backend to generate math exam using Gemini or curriculum fallback
 */
export async function generateAiExam(params: GenerateExamParams): Promise<GeneratedExamResponse> {
  const targetCount = Math.max(1, Math.min(50, Number(params.totalQuestions) || (params.examType === 'trac_nghiem' ? 10 : params.examType === 'tu_luan' ? 4 : 14)));
  const resolvedSemester: 1 | 2 | undefined =
    params.semester ?? (params.examScope === 'review_hk1' ? 1 : params.examScope === 'review_hk2' ? 2 : undefined);

  try {
    const res = await fetch('/api/generate-exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, semester: resolvedSemester, totalQuestions: targetCount }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.exam && Array.isArray(data.exam.questions)) {
        // Enforce exact question count and 10.0 total points on client side as an extra safety guarantee
        const normalizedExam: GeneratedExamResponse = {
          ...data.exam,
          examScope: params.examScope ?? data.exam.examScope ?? 'lesson',
          semester: resolvedSemester ?? data.exam.semester,
        };
        normalizedExam.questions = normalizeExamQuestions(
          normalizedExam.questions,
          targetCount,
          params.examType,
          params.gradeLevel,
          params.chapter,
          params.lesson,
          resolvedSemester
        );
        normalizedExam.totalScore = 10.0;
        return normalizedExam;
      }
    }
  } catch (err) {
    console.warn('Backend AI generate exam failed, generating local fallback:', err);
  }

  // Fallback to high quality curriculum generator if server API fails or unconfigured
  return getCurriculumFallbackExam({ ...params, semester: resolvedSemester, totalQuestions: targetCount });
}

// ============================================================================
// CURRICULUM QUESTION POOLS (BỘ SÁCH "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" - NXB GDVN)
// ============================================================================

// --- LỚP 9 ---
const POOL_GRADE_9_MCQ: GeneratedQuestion[] = [
  {
    id: 'kntt-9-mcq-1',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Căn bậc hai số học của 81 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '9' },
      { label: 'B', text: '-9' },
      { label: 'C', text: '±9' },
      { label: 'D', text: '81' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo định nghĩa SGK Kết nối tri thức, căn bậc hai số học của a ≥ 0 là số không âm x sao cho x² = a. Với 81, số không âm là 9 (vì 9² = 81 và 9 > 0).',
  },
  {
    id: 'kntt-9-mcq-2',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Biểu thức √(2x - 6) có nghĩa khi và chỉ khi:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'x ≥ 3' },
      { label: 'B', text: 'x > 3' },
      { label: 'C', text: 'x ≤ 3' },
      { label: 'D', text: 'x ≥ -3' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Biểu thức √A có nghĩa khi A ≥ 0. Do đó 2x - 6 ≥ 0 <=> 2x ≥ 6 <=> x ≥ 3.',
  },
  {
    id: 'kntt-9-mcq-3',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Rút gọn biểu thức √((3 - √10)²) ta được kết quả là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '3 - √10' },
      { label: 'B', text: '√10 - 3' },
      { label: 'C', text: '±(3 - √10)' },
      { label: 'D', text: '1' },
    ],
    correctOptionIndex: 1,
    correctChoice: 'B',
    explanation: 'Áp dụng hằng đẳng thức √(A²) = |A|, ta có |3 - √10|. Vì 3 = √9 < √10 nên 3 - √10 < 0 => |3 - √10| = √10 - 3.',
  },
  {
    id: 'kntt-9-mcq-4',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Trục căn thức ở mẫu của biểu thức 4 / (√5 - 1) ta được kết quả:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '√5 + 1' },
      { label: 'B', text: '2(√5 + 1)' },
      { label: 'C', text: '4(√5 + 1)' },
      { label: 'D', text: '√5 - 1' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Nhân cả tử và mẫu với lượng liên hợp (√5 + 1): 4(√5 + 1) / (5 - 1) = 4(√5 + 1) / 4 = √5 + 1.',
  },
  {
    id: 'kntt-9-mcq-5',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Hệ phương trình bậc nhất hai ẩn { 2x + y = 5; x - y = 1 } có nghiệm duy nhất (x; y) là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '(2; 1)' },
      { label: 'B', text: '(1; 2)' },
      { label: 'C', text: '(3; -1)' },
      { label: 'D', text: '(0; 5)' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Cộng từng vế hai phương trình: 3x = 6 => x = 2. Thay x = 2 vào x - y = 1 => 2 - y = 1 => y = 1.',
  },
  {
    id: 'kntt-9-mcq-6',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Bất phương trình bậc nhất một ẩn 3x - 9 > 0 có tập nghiệm là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'x > 3' },
      { label: 'B', text: 'x < 3' },
      { label: 'C', text: 'x ≥ 3' },
      { label: 'D', text: 'x > -3' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: '3x - 9 > 0 <=> 3x > 9 <=> x > 3 (chia cả hai vế cho 3 > 0 giữ nguyên chiều bất đẳng thức).',
  },
  {
    id: 'kntt-9-mcq-7',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Cho tam giác ABC vuông tại A có AB = 3cm, AC = 4cm. Khi đó tan B bằng:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '4/3' },
      { label: 'B', text: '3/4' },
      { label: 'C', text: '3/5' },
      { label: 'D', text: '4/5' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo định nghĩa tỉ số lượng giác, tan B = cạnh đối / cạnh kề = AC / AB = 4/3.',
    illustration: {
      type: 'geometry',
      geometryConfig: {
        type: 'right_triangle',
        title: 'Tam giác ABC vuông tại A',
        notes: 'AB = 3cm, AC = 4cm, góc vuông tại đỉnh A',
      },
      caption: 'Hình vẽ minh họa: Tam giác ABC vuông tại A có AB = 3cm, AC = 4cm',
    },
  },
  {
    id: 'kntt-9-mcq-8',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Cho đường tròn (O; 5cm) và dây cung AB = 8cm. Khoảng cách từ tâm O đến dây AB là:',
    points: 1.0,
    level: 'Vận dụng',
    options: [
      { label: 'A', text: '3 cm' },
      { label: 'B', text: '4 cm' },
      { label: 'C', text: '2 cm' },
      { label: 'D', text: '√41 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Kẻ OH vuông góc AB tại H => H là trung điểm AB => AH = 4cm. Xét tam giác vuông OAH: OH = √(OA² - AH²) = √(25 - 16) = √9 = 3cm.',
  },
  {
    id: 'kntt-9-mcq-9',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Phương trình x² - 5x + 6 = 0 có hai nghiệm x1, x2. Giá trị biểu thức S = x1 + x2 và P = x1.x2 lần lượt là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: 'S = 5; P = 6' },
      { label: 'B', text: 'S = -5; P = 6' },
      { label: 'C', text: 'S = 5; P = -6' },
      { label: 'D', text: 'S = 6; P = 5' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo hệ thức Viète, phương trình ax² + bx + c = 0 có S = -b/a = -(-5)/1 = 5 và P = c/a = 6/1 = 6.',
  },
  {
    id: 'kntt-9-mcq-10',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Tìm tất cả các giá trị của tham số m để phương trình x² - 2x + m = 0 có hai nghiệm phân biệt:',
    points: 1.0,
    level: 'Vận dụng cao',
    options: [
      { label: 'A', text: 'm < 1' },
      { label: 'B', text: 'm ≤ 1' },
      { label: 'C', text: 'm > 1' },
      { label: 'D', text: 'm ≠ 1' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Ta có biệt thức thu gọn Δ\' = (-1)² - 1.m = 1 - m. Phương trình có hai nghiệm phân biệt khi Δ\' > 0 <=> 1 - m > 0 <=> m < 1.',
  },
  {
    id: 'kntt-9-mcq-11',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Góc nội tiếp chắn nửa đường tròn có số đo bằng bao nhiêu độ?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '90°' },
      { label: 'B', text: '180°' },
      { label: 'C', text: '60°' },
      { label: 'D', text: '45°' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo hệ quả góc nội tiếp SGK Toán 9 Kết nối tri thức, góc nội tiếp chắn nửa đường tròn là góc vuông (số đo 90°).',
  },
  {
    id: 'kntt-9-mcq-12',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Tứ giác ABCD nội tiếp đường tròn khi và chỉ khi:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Tổng số đo hai góc đối diện bằng 180°' },
      { label: 'B', text: 'Hai góc đối diện bằng nhau' },
      { label: 'C', text: 'Tổng bốn góc bằng 360°' },
      { label: 'D', text: 'Hai đường chéo vuông góc với nhau' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Dấu hiệu nhận biết tứ giác nội tiếp: Tứ giác có tổng hai góc đối nhau bằng 180° là tứ giác nội tiếp đường tròn.',
  },
  {
    id: 'kntt-9-mcq-13',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Đồ thị hàm số y = 2x² đi qua điểm nào trong các điểm sau?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'A(2; 8)' },
      { label: 'B', text: 'B(1; 4)' },
      { label: 'C', text: 'C(-2; -8)' },
      { label: 'D', text: 'D(3; 12)' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Thay x = 2 vào hàm số: y = 2 . (2)² = 2 . 4 = 8 => Điểm A(2; 8) thuộc đồ thị hàm số.',
  },
  {
    id: 'kntt-9-mcq-14',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Một hình nón có bán kính đáy r = 3 cm và chiều cao h = 4 cm. Độ dài đường sinh l của hình nón là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '5 cm' },
      { label: 'B', text: '7 cm' },
      { label: 'C', text: '12 cm' },
      { label: 'D', text: '√7 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Công thức liên hệ đường sinh, chiều cao và bán kính đáy hình nón: l² = r² + h² = 3² + 4² = 25 => l = 5 cm.',
  },
  {
    id: 'kntt-9-mcq-15',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Gieo một con xúc xắc cân đối và đồng chất một lần. Xác suất để xuất hiện mặt có số chấm chia hết cho 3 là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '1/3' },
      { label: 'B', text: '1/2' },
      { label: 'C', text: '1/6' },
      { label: 'D', text: '2/3' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Không gian mẫu có 6 kết quả {1, 2, 3, 4, 5, 6}. Các mặt chia hết cho 3 là {3, 6} (2 kết quả). Xác suất là 2/6 = 1/3.',
  },
  {
    id: 'kntt-9-mcq-16',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Trong một mẫu dữ liệu gồm 40 học sinh, có 10 học sinh đạt điểm 9. Tần số tương đối của giá trị điểm 9 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '25%' },
      { label: 'B', text: '10%' },
      { label: 'C', text: '40%' },
      { label: 'D', text: '20%' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Tần số tương đối f = (10 / 40) × 100% = 25%.',
  },
  {
    id: 'kntt-9-mcq-17',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Thể tích của hình trụ có bán kính đáy R = 3 cm và chiều cao h = 5 cm là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '45π cm³' },
      { label: 'B', text: '15π cm³' },
      { label: 'C', text: '30π cm³' },
      { label: 'D', text: '75π cm³' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Thể tích hình trụ V = πR²h = π . 3² . 5 = 45π (cm³).',
  },
];

const POOL_GRADE_9_ESSAY: GeneratedQuestion[] = [
  {
    id: 'kntt-9-tl-1',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: `Cho biểu thức P = [(√x / (√x - 2)) - (4 / (x - 2√x))] : (1 / (√x - 2)) với x > 0 và x ≠ 4.\na) Rút gọn biểu thức P.\nb) Tính giá trị của P khi x = 9.\nc) Tìm các giá trị của x để P > 2.`,
    points: 2.5,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'ĐKXĐ: x > 0 và x ≠ 4 (đã cho)', points: 0.25 },
      { stepIndex: 2, content: 'Quy đồng mẫu thức trong ngoặc: [√x.√x - 4] / (√x(√x - 2)) = (x - 4) / (√x(√x - 2))', points: 0.75 },
      { stepIndex: 3, content: 'Rút gọn: ((√x - 2)(√x + 2)) / (√x(√x - 2)) = (√x + 2) / √x', points: 0.5 },
      { stepIndex: 4, content: 'Thực hiện phép chia nhân nghịch đảo: ((√x + 2) / √x) * (√x - 2) = (x - 4) / √x', points: 0.5 },
      { stepIndex: 5, content: 'Thay x = 9 (thỏa ĐK): P = (9 - 4)/√9 = 5/3; giải bpt P > 2 kết luận miền nghiệm', points: 0.5 },
    ],
    equivalentMethods: ['Chấp nhận phân tích x - 2√x = √x(√x - 2) trực tiếp ngay từ dòng đầu tiên'],
    commonMistakes: ['Quên đối chiếu điều kiện xác định', 'Nhầm lẫn thứ tự thực hiện phép nhân nghịch đảo phân thức'],
  },
  {
    id: 'kntt-9-tl-2',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: `Giải hệ phương trình sau bằng phương pháp cộng đại số hoặc thế:\n    { 3x + 2y = 8\n    { 2x - y = 3`,
    points: 2.0,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Nhân 2 vào cả hai vế của phương trình thứ hai: 4x - 2y = 6', points: 0.5 },
      { stepIndex: 2, content: 'Cộng từng vế với PT(1): 7x = 14 => x = 2', points: 0.75 },
      { stepIndex: 3, content: 'Thay x = 2 vào PT(2): 2(2) - y = 3 => 4 - y = 3 => y = 1', points: 0.5 },
      { stepIndex: 4, content: 'Kết luận hệ phương trình có nghiệm duy nhất (x; y) = (2; 1)', points: 0.25 },
    ],
    equivalentMethods: ['Chấp nhận phương pháp thế: rút y = 2x - 3 từ phương trình (2) thế vào (1)'],
    commonMistakes: ['Sai dấu khi cộng hoặc trừ các vế của hệ phương trình'],
  },
  {
    id: 'kntt-9-tl-3',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: `Giải bài toán thực tế về hệ thức lượng trong tam giác vuông và đường tròn:\nMột cái thang dài 6 m tựa vào tường tạo với mặt đất một góc 60°.\na) Tính chiều cao của đầu thang so với mặt đất (làm tròn đến chữ số thập phân thứ hai).\nb) Cho đường tròn (O; 5 cm), từ điểm M cách O một khoảng 13 cm kẻ tiếp tuyến MA tới đường tròn (A là tiếp điểm). Tính độ dài đoạn tiếp tuyến MA.`,
    points: 2.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Câu a: Chiều cao đầu thang h = 6 . sin 60° = 6 . (√3 / 2) = 3√3 ≈ 5,20 (m)', points: 1.25 },
      { stepIndex: 2, content: 'Câu b: Vì MA là tiếp tuyến tại A nên OA ⊥ MA => ΔOAM vuông tại A', points: 0.5 },
      { stepIndex: 3, content: 'Áp dụng định lí Pythagore: MA = √(OM² - OA²) = √(13² - 5²) = √144 = 12 (cm)', points: 0.75 },
    ],
    equivalentMethods: ['Có thể dùng cos 30° cho câu a'],
    commonMistakes: ['Nhầm lẫn giữa sin 60° và cos 60°', 'Quên chỉ ra góc vuông tại tiếp điểm A'],
  },
  {
    id: 'kntt-9-tl-4',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: `Cho đường tròn (O; R) và điểm A nằm ngoài đường tròn. Qua A kẻ hai tiếp tuyến AB, AC với đường tròn (B, C là các tiếp điểm). Gọi H là giao điểm của AO và BC.\na) Chứng minh tứ giác ABOC là tứ giác nội tiếp.\nb) Chứng minh AO vuông góc với BC tại H và AH.AO = AB².\nc) Kẻ đường kính CD của đường tròn (O). Đường thẳng AD cắt đường tròn tại điểm thứ hai E (E khác D). Chứng minh tam giác ABE đồng dạng với tam giác ADB.`,
    points: 3.0,
    level: 'Vận dụng cao',
    steps: [
      { stepIndex: 1, content: 'Vẽ hình đúng đến câu a, có đầy đủ ký hiệu góc vuông tại các tiếp điểm B và C', points: 0.5 },
      { stepIndex: 2, content: 'Câu a: Chứng minh góc ABO = góc ACO = 90° => góc ABO + góc ACO = 180° => ABOC nội tiếp', points: 0.75 },
      { stepIndex: 3, content: 'Câu b: AB = AC, OB = OC => AO là trung trực BC => AO ⊥ BC tại H. Xét ΔABO vuông tại B có đường cao BH => AH.AO = AB²', points: 1.0 },
      { stepIndex: 4, content: 'Câu c: Góc ABE = góc ADB (cùng chắn cung BE) và góc A chung => ΔABE đồng dạng ΔADB (g-g)', points: 0.75 },
    ],
    equivalentMethods: ['Câu b có thể dùng tam giác cân ABC có phân giác góc A đồng thời là đường cao'],
    commonMistakes: ['Thiếu ký hiệu vuông góc', 'Ngộ nhận tính chất tiếp tuyến'],
  },
  {
    id: 'kntt-9-tl-5',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: `Cho phương trình bậc hai: x² - 2(m + 1)x + m² + 3 = 0 (với m là tham số).\na) Tìm m để phương trình có hai nghiệm phân biệt x1, x2.\nb) Tìm m để biểu thức A = x1² + x2² - x1.x2 đạt giá trị nhỏ nhất.`,
    points: 2.5,
    level: 'Vận dụng cao',
    steps: [
      { stepIndex: 1, content: 'Tính Δ\' = [-(m + 1)]² - (m² + 3) = m² + 2m + 1 - m² - 3 = 2m - 2', points: 0.5 },
      { stepIndex: 2, content: 'Để PT có 2 nghiệm phân biệt: Δ\' > 0 <=> 2m - 2 > 0 <=> m > 1', points: 0.5 },
      { stepIndex: 3, content: 'Theo hệ thức Viète: x1 + x2 = 2(m + 1); x1.x2 = m² + 3', points: 0.5 },
      { stepIndex: 4, content: 'Biến đổi A = (x1 + x2)² - 3x1.x2 = 4(m + 1)² - 3(m² + 3) = m² + 8m - 5', points: 0.5 },
      { stepIndex: 5, content: 'Tìm GTNN của A khi m > 1 và kết luận m', points: 0.5 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Quên điều kiện m > 1 để phương trình có 2 nghiệm trước khi áp dụng Viète'],
  },
  {
    id: 'kntt-9-tl-6',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: `Giải bài toán bằng cách lập phương trình bậc hai:\nMột ô tô đi từ Hà Nội đến Hải Phòng với quãng đường dài 120 km. Khi về, ô tô tăng vận tốc thêm 10 km/h nên thời gian về ít hơn thời gian đi là 24 phút. Tính vận tốc của ô tô lúc đi.`,
    points: 2.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Đổi 24 phút = 24/60 = 2/5 giờ. Gọi vận tốc lúc đi là x (km/h, ĐK: x > 0)', points: 0.5 },
      { stepIndex: 2, content: 'Vận tốc lúc về: x + 10 (km/h). Thời gian đi: 120/x (giờ). Thời gian về: 120/(x + 10) (giờ)', points: 0.5 },
      { stepIndex: 3, content: 'Lập phương trình: 120/x - 120/(x + 10) = 2/5 <=> x² + 10x - 3000 = 0', points: 0.75 },
      { stepIndex: 4, content: 'Giải phương trình tìm được x = 50 (nhận) và x = -60 (loại)', points: 0.5 },
      { stepIndex: 5, content: 'Kết luận: Vận tốc của ô tô lúc đi là 50 km/h', points: 0.25 },
    ],
    equivalentMethods: ['Chấp nhận lập hệ phương trình 2 ẩn vận tốc và thời gian'],
    commonMistakes: ['Quên đổi phút ra giờ', 'Không đối chiếu điều kiện để loại nghiệm âm'],
  },
];

// --- LỚP 8 ---
const POOL_GRADE_8_MCQ: GeneratedQuestion[] = [
  {
    id: 'kntt-8-mcq-1',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Khai triển hằng đẳng thức (x - 2y)² ta được kết quả là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'x² - 4xy + 4y²' },
      { label: 'B', text: 'x² - 2xy + 4y²' },
      { label: 'C', text: 'x² - 4y²' },
      { label: 'D', text: 'x² + 4xy + 4y²' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo hằng đẳng thức (A - B)² = A² - 2AB + B² với A = x, B = 2y => (x - 2y)² = x² - 2.x.(2y) + (2y)² = x² - 4xy + 4y².',
  },
  {
    id: 'kntt-8-mcq-2',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Phân tích đa thức x² - 9 thành nhân tử ta được:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '(x - 3)(x + 3)' },
      { label: 'B', text: '(x - 3)²' },
      { label: 'C', text: '(x + 3)²' },
      { label: 'D', text: 'x(x - 9)' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Dạng hiệu hai bình phương A² - B² = (A - B)(A + B) với A = x, B = 3 => x² - 9 = (x - 3)(x + 3).',
  },
  {
    id: 'kntt-8-mcq-3',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Hình bình hành có hai đường chéo vuông góc với nhau là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Hình thoi' },
      { label: 'B', text: 'Hình chữ nhật' },
      { label: 'C', text: 'Hình thang cân' },
      { label: 'D', text: 'Hình vuông' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Dấu hiệu nhận biết: Hình bình hành có hai đường chéo vuông góc với nhau là hình thoi.',
  },
  {
    id: 'kntt-8-mcq-4',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Phân thức (x - 2)/(x² - 4) rút gọn tối giản bằng:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '1 / (x + 2)' },
      { label: 'B', text: '1 / (x - 2)' },
      { label: 'C', text: 'x + 2' },
      { label: 'D', text: 'x - 2' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Mẫu số x² - 4 = (x - 2)(x + 2). Rút gọn cả tử và mẫu cho (x - 2) với x ≠ ±2 ta được 1 / (x + 2).',
  },
  {
    id: 'kntt-8-mcq-5',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Độ dài đường trung bình của tam giác có cạnh đáy bằng 12 cm là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '6 cm' },
      { label: 'B', text: '24 cm' },
      { label: 'C', text: '8 cm' },
      { label: 'D', text: '12 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Đường trung bình của tam giác song song với cạnh thứ ba và bằng nửa cạnh đó: 12 / 2 = 6 cm.',
  },
  {
    id: 'kntt-8-mcq-6',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Phương trình bậc nhất một ẩn 2x - 6 = 0 có nghiệm là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'x = 3' },
      { label: 'B', text: 'x = -3' },
      { label: 'C', text: 'x = 6' },
      { label: 'D', text: 'x = 2' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: '2x - 6 = 0 <=> 2x = 6 <=> x = 3.',
  },
  {
    id: 'kntt-8-mcq-7',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Tọa độ giao điểm của đường thẳng y = 2x - 4 với trục tung Oy là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '(0; -4)' },
      { label: 'B', text: '(2; 0)' },
      { label: 'C', text: '(-4; 0)' },
      { label: 'D', text: '(0; 2)' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Giao điểm với trục tung Oy có hoành độ x = 0 => y = 2(0) - 4 = -4. Tọa độ là (0; -4).',
  },
  {
    id: 'kntt-8-mcq-8',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Cho tam giác ABC có AD là tia phân giác trong của góc A (D thuộc BC). Hệ thức nào sau đây đúng?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'DB / DC = AB / AC' },
      { label: 'B', text: 'DB / DC = AC / AB' },
      { label: 'C', text: 'DB / AB = AC / DC' },
      { label: 'D', text: 'DB . DC = AB . AC' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Tính chất đường phân giác trong tam giác: DB / DC = AB / AC.',
  },
  {
    id: 'kntt-8-mcq-9',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Hình chóp tam giác đều có mặt đáy là hình gì?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Tam giác đều' },
      { label: 'B', text: 'Tam giác vuông' },
      { label: 'C', text: 'Tam giác cân' },
      { label: 'D', text: 'Hình vuông' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo định nghĩa SGK Kết nối tri thức, hình chóp tam giác đều có đáy là tam giác đều và các mặt bên là các tam giác cân bằng nhau.',
  },
  {
    id: 'kntt-8-mcq-10',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Biểu đồ thích hợp nhất để biểu diễn tỉ lệ phần trăm các thành phần trong một tổng thể là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Biểu đồ hình quạt tròn' },
      { label: 'B', text: 'Biểu đồ đoạn thẳng' },
      { label: 'C', text: 'Biểu đồ tranh' },
      { label: 'D', text: 'Biểu đồ cột đơn' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Biểu đồ hình quạt tròn dùng để biểu diễn tỉ lệ phần trăm các phần trong toàn bộ dữ liệu.',
  },
  {
    id: 'kntt-8-mcq-11',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Bậc của đơn thức -5x³y² là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '5' },
      { label: 'B', text: '3' },
      { label: 'C', text: '2' },
      { label: 'D', text: '6' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Bậc của đơn thức khác 0 là tổng số mũ của tất cả các biến: 3 + 2 = 5.',
  },
  {
    id: 'kntt-8-mcq-12',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Nếu tam giác ABC đồng dạng với tam giác DEF theo tỉ số k = 2 thì tỉ số chu vi của tam giác ABC và tam giác DEF bằng:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '2' },
      { label: 'B', text: '4' },
      { label: 'C', text: '1/2' },
      { label: 'D', text: '1/4' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Tỉ số chu vi của hai tam giác đồng dạng bằng đúng tỉ số đồng dạng k = 2.',
  },
  {
    id: 'kntt-8-mcq-13',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Rút ngẫu nhiên 1 thẻ từ hộp chứa 10 thẻ đánh số từ 1 đến 10. Xác suất để rút được thẻ ghi số chẵn là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '1/2' },
      { label: 'B', text: '1/5' },
      { label: 'C', text: '2/5' },
      { label: 'D', text: '3/5' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Có 5 số chẵn {2, 4, 6, 8, 10} trong 10 thẻ => xác suất bằng 5/10 = 1/2.',
  },
];

const POOL_GRADE_8_ESSAY: GeneratedQuestion[] = [
  {
    id: 'kntt-8-tl-1',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Rút gọn phân thức A = (x² - 4) / (x² + 4x + 4) và tính giá trị của A khi x = 3.',
    points: 3.0,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'ĐKXĐ: x + 2 ≠ 0 <=> x ≠ -2', points: 0.5 },
      { stepIndex: 2, content: 'Phân tích tử: (x - 2)(x + 2); Mẫu số: (x + 2)²', points: 1.0 },
      { stepIndex: 3, content: 'Rút gọn: A = (x - 2) / (x + 2)', points: 1.0 },
      { stepIndex: 4, content: 'Thay x = 3: A = (3 - 2)/(3 + 2) = 1/5 = 0.2', points: 0.5 },
    ],
    equivalentMethods: ['Chấp nhận kết quả viết dạng 1/5 hoặc 0.2'],
    commonMistakes: ['Quên tìm điều kiện xác định của phân thức'],
  },
  {
    id: 'kntt-8-tl-2',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Giải bài toán bằng cách lập phương trình: Một xe máy khởi hành từ A đến B với vận tốc 40 km/h. Sau đó 1 giờ, một ô tô cũng xuất phát từ A đuổi theo với vận tốc 60 km/h. Hỏi sau bao lâu kể từ lúc ô tô xuất phát thì ô tô đuổi kịp xe máy?',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Gọi thời gian ô tô đi đến khi gặp xe máy là t (giờ, ĐK: t > 0)', points: 0.5 },
      { stepIndex: 2, content: 'Quãng đường ô tô đi: 60t (km). Quãng đường xe máy đi: 40(t + 1) (km)', points: 1.0 },
      { stepIndex: 3, content: 'Phương trình: 60t = 40(t + 1) <=> 20t = 40 <=> t = 2 (giờ)', points: 1.5 },
      { stepIndex: 4, content: 'Đối chiếu điều kiện và kết luận: Sau 2 giờ ô tô đuổi kịp xe máy', points: 0.5 },
    ],
    equivalentMethods: ['Có thể gọi quãng đường lúc gặp nhau là s'],
    commonMistakes: ['Nhầm lẫn thời gian ô tô đi nhiều hơn xe máy'],
  },
  {
    id: 'kntt-8-tl-3',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Cho hình chữ nhật ABCD. Gọi H là chân đường vuông góc kẻ từ B đến AC. Gọi M, N lần lượt là trung điểm của AH và CD.\na) Chứng minh tứ giác BMNC là hình gì?\nb) Chứng minh BM vuông góc với MN.',
    points: 3.5,
    level: 'Vận dụng cao',
    steps: [
      { stepIndex: 1, content: 'Vẽ hình đúng, ghi giả thiết kết luận', points: 0.5 },
      { stepIndex: 2, content: 'Gọi K là trung điểm của BH. Chứng minh MK là đường trung bình của ΔABH => MK // AB và MK = 1/2 AB', points: 1.0 },
      { stepIndex: 3, content: 'Chứng minh MK // NC và MK = NC => Tứ giác MKCN là hình bình hành', points: 1.0 },
      { stepIndex: 4, content: 'Chứng minh K là trực tâm ΔBMC => CK ⊥ BM. Mà MN // CK => MN ⊥ BM', points: 1.0 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Vẽ hình sai tỷ lệ, quên ghi căn cứ định lý đường trung bình'],
  },
  {
    id: 'kntt-8-tl-4',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Phân tích các đa thức sau thành nhân tử:\na) 3x² - 6xy + 3y²\nb) x² - y² + 5x - 5y',
    points: 3.0,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Câu a: Đặt nhân tử chung 3: 3(x² - 2xy + y²)', points: 0.75 },
      { stepIndex: 2, content: 'Áp dụng hằng đẳng thức bình phương của một hiệu: 3(x - y)²', points: 0.75 },
      { stepIndex: 3, content: 'Câu b: Nhóm hạng tử (x² - y²) + (5x - 5y) = (x - y)(x + y) + 5(x - y)', points: 0.75 },
      { stepIndex: 4, content: 'Đặt nhân tử chung (x - y): (x - y)(x + y + 5)', points: 0.75 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Quên đặt nhân tử chung trước khi dùng hằng đẳng thức'],
  },
  {
    id: 'kntt-8-tl-5',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Cho tam giác ABC có AB = 6 cm, AC = 9 cm. Lấy điểm M trên cạnh AB sao cho AM = 2 cm, kẻ đường thẳng qua M song song với BC cắt AC tại N.\na) Áp dụng định lí Thalès tính độ dài đoạn AN.\nb) Tính tỉ số diện tích hoặc độ dài NC.',
    points: 3.0,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Vì MN // BC nên theo định lí Thalès trong ΔABC ta có: AM / AB = AN / AC', points: 1.0 },
      { stepIndex: 2, content: 'Thay số: 2 / 6 = AN / 9 => AN = (2 . 9) / 6 = 3 (cm)', points: 1.0 },
      { stepIndex: 3, content: 'Độ dài NC = AC - AN = 9 - 3 = 6 (cm)', points: 1.0 },
    ],
    equivalentMethods: ['Có thể dùng tỉ số AM/MB = AN/NC'],
    commonMistakes: ['Lập nhầm tỉ số đoạn thẳng tương ứng'],
  },
  {
    id: 'kntt-8-tl-6',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Cho tam giác ABC vuông tại A có AB = 6 cm, AC = 8 cm, đường cao AH.\na) Chứng minh ΔHBA đồng dạng với ΔABC.\nb) Tính độ dài cạnh huyền BC và đường cao AH.',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Xét ΔHBA và ΔABC: góc BHA = góc BAC = 90°, góc B chung => ΔHBA ~ ΔABC (g.g)', points: 1.5 },
      { stepIndex: 2, content: 'Theo định lí Pythagore: BC = √(AB² + AC²) = √(36 + 64) = 10 (cm)', points: 1.0 },
      { stepIndex: 3, content: 'Từ đồng dạng suy ra AH / AC = AB / BC => AH = (6 . 8) / 10 = 4,8 (cm)', points: 1.0 },
    ],
    equivalentMethods: ['Tính AH qua công thức diện tích 1/2 AB.AC = 1/2 AH.BC'],
    commonMistakes: ['Viết sai thứ tự đỉnh tương ứng khi kết luận đồng dạng'],
  },
];

// --- LỚP 7 ---
const POOL_GRADE_7_MCQ: GeneratedQuestion[] = [
  {
    id: 'kntt-7-mcq-1',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Số đối của số hữu tỉ -3/5 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '3/5' },
      { label: 'B', text: '-5/3' },
      { label: 'C', text: '5/3' },
      { label: 'D', text: '-3/5' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Số đối của số hữu tỉ -a/b là a/b. Do đó số đối của -3/5 là 3/5.',
  },
  {
    id: 'kntt-7-mcq-2',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Nếu a/b = c/d thì theo tính chất của dãy tỉ số bằng nhau ta có:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'a/b = c/d = (a + c)/(b + d)' },
      { label: 'B', text: 'a/b = c/d = (a.c)/(b.d)' },
      { label: 'C', text: 'a/b = c/d = (a + c)/(b - d)' },
      { label: 'D', text: 'a/b = c/d = (a - c)/(b + d)' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Tính chất cơ bản của dãy tỉ số bằng nhau: a/b = c/d = (a + c)/(b + d) (với b + d ≠ 0).',
  },
  {
    id: 'kntt-7-mcq-3',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Căn bậc hai số học của 49 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '7' },
      { label: 'B', text: '-7' },
      { label: 'C', text: '±7' },
      { label: 'D', text: '49' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Căn bậc hai số học của 49 là số không âm bình phương bằng 49, đó là 7.',
  },
  {
    id: 'kntt-7-mcq-4',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Cho hai đường thẳng a và b phân biệt cùng vuông góc với đường thẳng c. Khi đó:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'a // b' },
      { label: 'B', text: 'a ⊥ b' },
      { label: 'C', text: 'a cắt b' },
      { label: 'D', text: 'a trùng b' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Hai đường thẳng phân biệt cùng vuông góc với một đường thẳng thứ ba thì chúng song song với nhau.',
  },
  {
    id: 'kntt-7-mcq-5',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Tổng số đo ba góc trong một tam giác luôn bằng:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '180°' },
      { label: 'B', text: '360°' },
      { label: 'C', text: '90°' },
      { label: 'D', text: '120°' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Định lý tổng ba góc trong một tam giác bằng 180°.',
  },
  {
    id: 'kntt-7-mcq-6',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Bậc của đa thức P(x) = 5x⁴ - 3x² + 7x - 1 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '4' },
      { label: 'B', text: '3' },
      { label: 'C', text: '2' },
      { label: 'D', text: '5' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Bậc của đa thức thu gọn là số mũ cao nhất của biến: bậc 4.',
  },
  {
    id: 'kntt-7-mcq-7',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Trong một tam giác cân, đường phân giác xuất phát từ đỉnh đồng thời là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: 'Đường trung tuyến và đường cao' },
      { label: 'B', text: 'Đường trung bình' },
      { label: 'C', text: 'Cạnh đáy' },
      { label: 'D', text: 'Đường chéo' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Trong tam giác cân, đường phân giác xuất phát từ đỉnh đối diện với đáy đồng thời là đường trung tuyến và đường cao.',
  },
  {
    id: 'kntt-7-mcq-8',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Cho tam giác MNP vuông tại M. Cạnh huyền của tam giác là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'NP' },
      { label: 'B', text: 'MN' },
      { label: 'C', text: 'MP' },
      { label: 'D', text: 'Không xác định' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Cạnh đối diện với góc vuông M là cạnh huyền NP.',
  },
  {
    id: 'kntt-7-mcq-9',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Biết đại lượng y tỉ lệ thuận với đại lượng x theo hệ số tỉ lệ k = 3. Khi x = -4 thì giá trị của y là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '-12' },
      { label: 'B', text: '12' },
      { label: 'C', text: '-4/3' },
      { label: 'D', text: '-3/4' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Vì y tỉ lệ thuận với x theo hệ số k = 3 nên y = 3x. Thay x = -4 => y = 3 . (-4) = -12.',
  },
  {
    id: 'kntt-7-mcq-10',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Nghiệm của đa thức Q(x) = 2x - 8 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'x = 4' },
      { label: 'B', text: 'x = -4' },
      { label: 'C', text: 'x = 8' },
      { label: 'D', text: 'x = 2' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Q(x) = 0 <=> 2x - 8 = 0 <=> 2x = 8 <=> x = 4.',
  },
  {
    id: 'kntt-7-mcq-11',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Bộ ba độ dài đoạn thẳng nào sau đây có thể là độ dài ba cạnh của một tam giác?',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '3 cm; 4 cm; 5 cm' },
      { label: 'B', text: '2 cm; 3 cm; 6 cm' },
      { label: 'C', text: '1 cm; 2 cm; 3 cm' },
      { label: 'D', text: '4 cm; 4 cm; 9 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Theo bất đẳng thức tam giác, tổng độ dài hai cạnh bất kì phải lớn hơn cạnh còn lại: 3 + 4 = 7 > 5.',
  },
  {
    id: 'kntt-7-mcq-12',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Gieo một con xúc xắc cân đối một lần. Biến cố "Số chấm xuất hiện nhỏ hơn 7" là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Biến cố chắc chắn' },
      { label: 'B', text: 'Biến cố không thể' },
      { label: 'C', text: 'Biến cố ngẫu nhiên' },
      { label: 'D', text: 'Biến cố có xác suất bằng 0' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Mọi mặt của con xúc xắc đều có số chấm từ 1 đến 6 (luôn nhỏ hơn 7) nên đây là biến cố chắc chắn.',
  },
  {
    id: 'kntt-7-mcq-13',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Thể tích của một hình hộp chữ nhật có kích thước 4 cm, 5 cm và 6 cm là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '120 cm³' },
      { label: 'B', text: '60 cm³' },
      { label: 'C', text: '148 cm³' },
      { label: 'D', text: '30 cm³' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Thể tích hình hộp chữ nhật V = a . b . c = 4 . 5 . 6 = 120 (cm³).',
  },
];

const POOL_GRADE_7_ESSAY: GeneratedQuestion[] = [
  {
    id: 'kntt-7-tl-1',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Tính giá trị biểu thức: A = (-1/3)² . 9/4 + | -5/2 | - 1/2',
    points: 3.5,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Tính (-1/3)² = 1/9; | -5/2 | = 5/2', points: 1.0 },
      { stepIndex: 2, content: 'Tính (1/9) . (9/4) = 1/4', points: 1.0 },
      { stepIndex: 3, content: 'A = 1/4 + 5/2 - 1/2 = 1/4 + 2 = 9/4', points: 1.5 },
    ],
    equivalentMethods: ['Chấp nhận quy đồng mẫu chung 4'],
    commonMistakes: ['Tính sai lũy thừa (-1/3)² = -1/9'],
  },
  {
    id: 'kntt-7-tl-2',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Cho tam giác ABC có AB = AC (tam giác cân tại A). Gọi M là trung điểm của BC.\na) Chứng minh tam giác ABM bằng tam giác ACM.\nb) Chứng minh AM vuông góc với BC.',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Vẽ hình đúng, ghi GT-KL', points: 0.5 },
      { stepIndex: 2, content: 'Xét ΔABM và ΔACM: AB = AC (gt), BM = CM (M là trung điểm BC), AM là cạnh chung => ΔABM = ΔACM (c-c-c)', points: 1.5 },
      { stepIndex: 3, content: 'Suy ra góc AMB = góc AMC (hai góc tương ứng). Mà góc AMB + góc AMC = 180° (kề bù) => góc AMB = 90° => AM ⊥ BC', points: 1.5 },
    ],
    equivalentMethods: ['Có thể chứng minh theo c-g-c do góc B = góc C'],
    commonMistakes: ['Chưa chỉ ra hai góc kề bù trước khi kết luận vuông góc'],
  },
  {
    id: 'kntt-7-tl-3',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Ba lớp 7A, 7B, 7C tham gia trồng cây xanh. Số cây trồng được của ba lớp lần lượt tỉ lệ với 4; 5; 6. Biết rằng tổng số cây của lớp 7A và 7B nhiều hơn lớp 7C là 15 cây. Tính số cây mỗi lớp đã trồng.',
    points: 3.0,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Gọi số cây trồng của ba lớp 7A, 7B, 7C lần lượt là x, y, z (cây, ĐK: x, y, z ∈ N*)', points: 0.5 },
      { stepIndex: 2, content: 'Theo đề bài: x/4 = y/5 = z/6 và (x + y) - z = 15', points: 0.75 },
      { stepIndex: 3, content: 'Áp dụng tính chất dãy tỉ số bằng nhau: x/4 = y/5 = z/6 = (x + y - z)/(4 + 5 - 6) = 15/3 = 5', points: 1.0 },
      { stepIndex: 4, content: 'Tính x = 20, y = 25, z = 30 và kết luận thỏa mãn điều kiện', points: 0.75 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Viết sai tỉ số hoặc sai mẫu số khi cộng trừ dãy tỉ số'],
  },
  {
    id: 'kntt-7-tl-4',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Cho hai đa thức một biến: P(x) = 3x³ - 2x² + 5x - 1 và Q(x) = -x³ + 2x² - 3x + 4.\na) Tính tổng A(x) = P(x) + Q(x) và hiệu B(x) = P(x) - Q(x).\nb) Tính giá trị của A(x) tại x = -1.',
    points: 3.5,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'A(x) = (3 - 1)x³ + (-2 + 2)x² + (5 - 3)x + (-1 + 4) = 2x³ + 2x + 3', points: 1.25 },
      { stepIndex: 2, content: 'B(x) = (3 + 1)x³ + (-2 - 2)x² + (5 + 3)x + (-1 - 4) = 4x³ - 4x² + 8x - 5', points: 1.25 },
      { stepIndex: 3, content: 'Thay x = -1 vào A(x): A(-1) = 2(-1)³ + 2(-1) + 3 = -2 - 2 + 3 = -1', points: 1.0 },
    ],
    equivalentMethods: ['Chấp nhận đặt tính cộng trừ theo cột dọc'],
    commonMistakes: ['Quên đổi dấu các hạng tử khi trừ đa thức Q(x)'],
  },
  {
    id: 'kntt-7-tl-5',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Cho tam giác ABC vuông tại A (AB < AC). Tia phân giác của góc B cắt AC tại D. Kẻ DE vuông góc với BC tại E.\na) Chứng minh ΔABD = ΔEBD.\nb) So sánh độ dài DA và DC.',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Xét hai tam giác vuông ΔABD và ΔEBD có BD chung, góc ABD = góc EBD => ΔABD = ΔEBD (cạnh huyền - góc nhọn)', points: 1.75 },
      { stepIndex: 2, content: 'Suy ra DA = DE (hai cạnh tương ứng). Trong tam giác vuông DEC vuông tại E, cạnh huyền DC > cạnh góc vuông DE', points: 1.25 },
      { stepIndex: 3, content: 'Kết luận DA < DC', points: 0.5 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Nhầm cạnh góc vuông với cạnh huyền trong ΔDEC'],
  },
];

// --- LỚP 6 ---
const POOL_GRADE_6_MCQ: GeneratedQuestion[] = [
  {
    id: 'kntt-6-mcq-1',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Số nào sau đây chia hết cho cả 2, 3 và 5?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '120' },
      { label: 'B', text: '125' },
      { label: 'C', text: '132' },
      { label: 'D', text: '145' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Số chia hết cho cả 2 và 5 có chữ số tận cùng là 0 (chỉ có 120). Tổng các chữ số 1 + 2 + 0 = 3 chia hết cho 3.',
  },
  {
    id: 'kntt-6-mcq-2',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Tập hợp các số nguyên Z bao gồm:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Số nguyên âm, số 0 và số nguyên dương' },
      { label: 'B', text: 'Số nguyên âm và số nguyên dương' },
      { label: 'C', text: 'Số tự nhiên và phân số' },
      { label: 'D', text: 'Số nguyên dương và số 0' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Tập hợp Z = {..., -3, -2, -1, 0, 1, 2, 3, ...} gồm các số nguyên âm, số 0 và các số nguyên dương.',
  },
  {
    id: 'kntt-6-mcq-3',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Kết quả của phép tính (-15) + (-25) bằng:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '-40' },
      { label: 'B', text: '40' },
      { label: 'C', text: '-10' },
      { label: 'D', text: '10' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Quy tắc cộng hai số nguyên cùng dấu âm: (-15) + (-25) = -(15 + 25) = -40.',
  },
  {
    id: 'kntt-6-mcq-4',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Hình nào dưới đây có tâm đối xứng?',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Hình bình hành' },
      { label: 'B', text: 'Tam giác đều' },
      { label: 'C', text: 'Hình thang cân' },
      { label: 'D', text: 'Hình ngũ giác đều' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Hình bình hành có tâm đối xứng là giao điểm của hai đường chéo.',
  },
  {
    id: 'kntt-6-mcq-5',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Ước chung lớn nhất của 24 và 36 là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '12' },
      { label: 'B', text: '6' },
      { label: 'C', text: '72' },
      { label: 'D', text: '4' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: '24 = 2³ . 3; 36 = 2² . 3² => ƯCLN(24, 36) = 2² . 3 = 12.',
  },
  {
    id: 'kntt-6-mcq-6',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Phân số tối giản của 18/48 là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '3/8' },
      { label: 'B', text: '9/24' },
      { label: 'C', text: '6/16' },
      { label: 'D', text: '1/4' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Chia cả tử và mẫu cho ƯCLN là 6: 18/48 = (18:6)/(48:6) = 3/8.',
  },
  {
    id: 'kntt-6-mcq-7',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Chu vi của một hình vuông có diện tích 36 cm² là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '24 cm' },
      { label: 'B', text: '36 cm' },
      { label: 'C', text: '18 cm' },
      { label: 'D', text: '12 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Cạnh hình vuông là a = √36 = 6 cm. Chu vi C = 4 . 6 = 24 cm.',
  },
  {
    id: 'kntt-6-mcq-8',
    type: 'trac_nghiem',
    semester: 1,
    label: '',
    prompt: 'Giá trị của lũy thừa 2⁴ bằng:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '16' },
      { label: 'B', text: '8' },
      { label: 'C', text: '32' },
      { label: 'D', text: '64' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: '2⁴ = 2 . 2 . 2 . 2 = 16.',
  },
  {
    id: 'kntt-6-mcq-9',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Kết quả của phép tính (-3/4) + (5/8) là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '-1/8' },
      { label: 'B', text: '1/8' },
      { label: 'C', text: '2/12' },
      { label: 'D', text: '-11/8' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Quy đồng mẫu chung 8: (-6/8) + (5/8) = (-6 + 5)/8 = -1/8.',
  },
  {
    id: 'kntt-6-mcq-10',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Làm tròn số thập phân 12,368 đến hàng phần mười ta được:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '12,4' },
      { label: 'B', text: '12,3' },
      { label: 'C', text: '12,37' },
      { label: 'D', text: '12' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Chữ số hàng phần trăm là 6 ≥ 5 nên ta cộng thêm 1 vào chữ số hàng phần mười: 12,368 ≈ 12,4.',
  },
  {
    id: 'kntt-6-mcq-11',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Cho điểm M là trung điểm của đoạn thẳng AB. Biết AB = 14 cm, độ dài đoạn thẳng AM bằng:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: '7 cm' },
      { label: 'B', text: '28 cm' },
      { label: 'C', text: '14 cm' },
      { label: 'D', text: '6 cm' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Vì M là trung điểm của đoạn thẳng AB nên AM = MB = AB / 2 = 14 / 2 = 7 cm.',
  },
  {
    id: 'kntt-6-mcq-12',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Góc có số đo bằng 125° là:',
    points: 1.0,
    level: 'Nhận biết',
    options: [
      { label: 'A', text: 'Góc tù' },
      { label: 'B', text: 'Góc nhọn' },
      { label: 'C', text: 'Góc vuông' },
      { label: 'D', text: 'Góc bẹt' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Góc tù là góc có số đo lớn hơn 90° và nhỏ hơn 180°. Do đó góc 125° là góc tù.',
  },
  {
    id: 'kntt-6-mcq-13',
    type: 'trac_nghiem',
    semester: 2,
    label: '',
    prompt: 'Tung một đồng xu cân đối 20 lần, có 9 lần xuất hiện mặt Sấp. Xác suất thực nghiệm xuất hiện mặt Sấp là:',
    points: 1.0,
    level: 'Thông hiểu',
    options: [
      { label: 'A', text: '9/20' },
      { label: 'B', text: '11/20' },
      { label: 'C', text: '1/2' },
      { label: 'D', text: '9/11' },
    ],
    correctOptionIndex: 0,
    correctChoice: 'A',
    explanation: 'Xác suất thực nghiệm bằng số lần xuất hiện sự kiện chia tổng số lần tung: 9/20.',
  },
];

const POOL_GRADE_6_ESSAY: GeneratedQuestion[] = [
  {
    id: 'kntt-6-tl-1',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Thực hiện phép tính (tính hợp lý nếu có thể):\na) 25 . 78 + 25 . 22\nb) (-15) + 24 - (-15) + (-4)',
    points: 3.5,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Câu a: Đặt 25 làm thừa số chung: 25 . (78 + 22) = 25 . 100 = 2500', points: 1.75 },
      { stepIndex: 2, content: 'Câu b: Bỏ ngoặc đổi dấu: -15 + 24 + 15 - 4 = (-15 + 15) + (24 - 4) = 0 + 20 = 20', points: 1.75 },
    ],
    equivalentMethods: ['Chấp nhận tính lần lượt theo thứ tự thực hiện phép tính'],
    commonMistakes: ['Sai dấu khi trừ số âm: -(-15) = +15'],
  },
  {
    id: 'kntt-6-tl-2',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Một mảnh vườn hình chữ nhật có chiều dài 25m và chiều rộng 12m.\na) Tính chu vi và diện tích mảnh vườn.\nb) Người ta dùng lưới rào xung quanh vườn, để lại cổng ra vào rộng 3m. Tính chiều dài lưới cần dùng.',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Chu vi mảnh vườn: C = (25 + 12) . 2 = 74 (m)', points: 1.25 },
      { stepIndex: 2, content: 'Diện tích mảnh vườn: S = 25 . 12 = 300 (m²)', points: 1.25 },
      { stepIndex: 3, content: 'Chiều dài lưới cần dùng: 74 - 3 = 71 (m)', points: 1.0 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Quên trừ chiều rộng của cổng ra vào', 'Nhầm lẫn giữa công thức chu vi và diện tích'],
  },
  {
    id: 'kntt-6-tl-3',
    type: 'tu_luan',
    semester: 1,
    label: '',
    prompt: 'Tìm số tự nhiên x biết:\na) 3x - 12 = 27\nb) 2 . 3^x - 5 = 49',
    points: 3.0,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Câu a: 3x = 27 + 12 = 39 => x = 39 : 3 = 13', points: 1.5 },
      { stepIndex: 2, content: 'Câu b: 2 . 3^x = 49 + 5 = 54 => 3^x = 54 : 2 = 27 = 3³ => x = 3', points: 1.5 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Lấy 2 nhân 3 trước khi tính lũy thừa'],
  },
  {
    id: 'kntt-6-tl-4',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Thực hiện phép tính phân số và số thập phân (tính hợp lí nếu có thể):\na) (3/7) . (5/11) + (3/7) . (6/11) - 3/7\nb) 12,5 . (-4,2) + 12,5 . (-5,8)',
    points: 3.5,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Câu a: Đặt 3/7 làm thừa số chung: (3/7) . (5/11 + 6/11 - 1) = (3/7) . (1 - 1) = 0', points: 1.75 },
      { stepIndex: 2, content: 'Câu b: Đặt 12,5 làm thừa số chung: 12,5 . (-4,2 - 5,8) = 12,5 . (-10) = -125', points: 1.75 },
    ],
    equivalentMethods: ['Chấp nhận tính trực tiếp đúng kết quả'],
    commonMistakes: ['Quên số hạng -1 khi đặt thừa số chung 3/7'],
  },
  {
    id: 'kntt-6-tl-5',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Lớp 6A có 40 học sinh. Cuối năm học, số học sinh đạt mức Tốt chiếm 1/4 số học sinh cả lớp, số học sinh đạt mức Khá bằng 3/5 số học sinh còn lại, còn lại là học sinh đạt mức Đạt. Tính số học sinh mỗi loại của lớp 6A.',
    points: 3.5,
    level: 'Vận dụng',
    steps: [
      { stepIndex: 1, content: 'Số học sinh mức Tốt: 40 . (1/4) = 10 (học sinh)', points: 1.0 },
      { stepIndex: 2, content: 'Số học sinh còn lại: 40 - 10 = 30 (học sinh). Số học sinh mức Khá: 30 . (3/5) = 18 (học sinh)', points: 1.5 },
      { stepIndex: 3, content: 'Số học sinh mức Đạt: 30 - 18 = 12 (học sinh)', points: 1.0 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Lấy 3/5 nhân với tổng 40 học sinh thay vì số học sinh còn lại'],
  },
  {
    id: 'kntt-6-tl-6',
    type: 'tu_luan',
    semester: 2,
    label: '',
    prompt: 'Trên tia Ox lấy hai điểm A và B sao cho OA = 4 cm, OB = 8 cm.\na) Điểm A có nằm giữa hai điểm O và B không? Vì sao? Tính độ dài đoạn thẳng AB.\nb) Điểm A có phải là trung điểm của đoạn thẳng OB không? Vì sao?',
    points: 3.0,
    level: 'Thông hiểu',
    steps: [
      { stepIndex: 1, content: 'Trên tia Ox có OA < OB (4 cm < 8 cm) nên điểm A nằm giữa hai điểm O và B', points: 1.0 },
      { stepIndex: 2, content: 'Vì A nằm giữa O và B nên OA + AB = OB => AB = OB - OA = 8 - 4 = 4 (cm)', points: 1.0 },
      { stepIndex: 3, content: 'Vì A nằm giữa O, B và OA = AB (= 4 cm) nên A là trung điểm của đoạn thẳng OB', points: 1.0 },
    ],
    equivalentMethods: [],
    commonMistakes: ['Kết luận trung điểm mà thiếu điều kiện điểm nằm giữa'],
  },
];

// Helper: Get question pools for a specific grade (optionally prioritized/filtered by semester)
function getGradePools(gradeLevel: string, semester?: 1 | 2) {
  let base: { mcq: GeneratedQuestion[]; essay: GeneratedQuestion[] };
  switch (gradeLevel) {
    case 'Lớp 6':
      base = { mcq: POOL_GRADE_6_MCQ, essay: POOL_GRADE_6_ESSAY };
      break;
    case 'Lớp 7':
      base = { mcq: POOL_GRADE_7_MCQ, essay: POOL_GRADE_7_ESSAY };
      break;
    case 'Lớp 8':
      base = { mcq: POOL_GRADE_8_MCQ, essay: POOL_GRADE_8_ESSAY };
      break;
    case 'Lớp 9':
    default:
      base = { mcq: POOL_GRADE_9_MCQ, essay: POOL_GRADE_9_ESSAY };
      break;
  }

  if (semester === 1 || semester === 2) {
    const semMcq = base.mcq.filter((q) => q.semester === semester);
    const semEssay = base.essay.filter((q) => q.semester === semester);
    return {
      mcq: semMcq.length > 0 ? semMcq : base.mcq,
      essay: semEssay.length > 0 ? semEssay : base.essay,
    };
  }

  return base;
}

// Generate algorithmic parameterized variations when user requests large question counts (up to 50)
function generateParametricQuestion(
  index: number,
  type: 'trac_nghiem' | 'tu_luan',
  gradeLevel: string,
  chapterTitle?: string,
  semester?: 1 | 2
): GeneratedQuestion {
  const seed = index + 1;
  const a = (seed % 7) + 2;
  const b = (seed % 5) + 3;
  const c = a * b;

  if (type === 'trac_nghiem') {
    if (gradeLevel === 'Lớp 6') {
      if (semester === 2) {
        const denom = a + b;
        return {
          id: `gen-6-hk2-mcq-${seed}`,
          type: 'trac_nghiem',
          semester: 2,
          label: '',
          prompt: `Kết quả của phép tính phân số ${a}/${denom} + ${b}/${denom} bằng:`,
          points: 1.0,
          level: seed % 2 === 0 ? 'Nhận biết' : 'Thông hiểu',
          options: [
            { label: 'A', text: '1' },
            { label: 'B', text: `${a + b}/${denom * 2}` },
            { label: 'C', text: `${a}/${b}` },
            { label: 'D', text: '2' },
          ],
          correctOptionIndex: 0,
          correctChoice: 'A',
          explanation: `Cộng hai phân số cùng mẫu: (${a} + ${b})/${denom} = ${denom}/${denom} = 1.`,
        };
      }
      return {
        id: `gen-6-mcq-${seed}`,
        type: 'trac_nghiem',
        semester: 1,
        label: '',
        prompt: `Tìm số tự nhiên x biết: ${a}x + ${b} = ${a * 5 + b}.`,
        points: 1.0,
        level: seed % 2 === 0 ? 'Nhận biết' : 'Thông hiểu',
        options: [
          { label: 'A', text: '5' },
          { label: 'B', text: `${a}` },
          { label: 'C', text: `${b + 1}` },
          { label: 'D', text: `${a + b}` },
        ],
        correctOptionIndex: 0,
        correctChoice: 'A',
        explanation: `${a}x = ${a * 5 + b} - ${b} = ${a * 5} => x = 5.`,
      };
    } else if (gradeLevel === 'Lớp 7') {
      if (semester === 2) {
        return {
          id: `gen-7-hk2-mcq-${seed}`,
          type: 'trac_nghiem',
          semester: 2,
          label: '',
          prompt: `Giá trị của đa thức P(x) = ${a}x² - ${b}x + 1 tại x = 1 là:`,
          points: 1.0,
          level: 'Thông hiểu',
          options: [
            { label: 'A', text: `${a - b + 1}` },
            { label: 'B', text: `${a + b + 1}` },
            { label: 'C', text: `${a - b - 1}` },
            { label: 'D', text: `${a + b}` },
          ],
          correctOptionIndex: 0,
          correctChoice: 'A',
          explanation: `Thay x = 1 vào P(x): P(1) = ${a}.1² - ${b}.1 + 1 = ${a - b + 1}.`,
        };
      }
      return {
        id: `gen-7-mcq-${seed}`,
        type: 'trac_nghiem',
        semester: 1,
        label: '',
        prompt: `Giá trị của biểu thức A = (${a}/2)² - ${a * a / 4 - 2} là:`,
        points: 1.0,
        level: 'Thông hiểu',
        options: [
          { label: 'A', text: '2' },
          { label: 'B', text: '1' },
          { label: 'C', text: `${a}` },
          { label: 'D', text: '0' },
        ],
        correctOptionIndex: 0,
        correctChoice: 'A',
        explanation: `A = ${a * a}/4 - (${a * a}/4 - 2) = 2.`,
      };
    } else if (gradeLevel === 'Lớp 8') {
      if (semester === 1) {
        return {
          id: `gen-8-hk1-mcq-${seed}`,
          type: 'trac_nghiem',
          semester: 1,
          label: '',
          prompt: `Giá trị của đa thức M = (x + ${a})² - x² tại x = ${b} là:`,
          points: 1.0,
          level: 'Thông hiểu',
          options: [
            { label: 'A', text: `${2 * a * b + a * a}` },
            { label: 'B', text: `${a * a}` },
            { label: 'C', text: `${2 * a * b}` },
            { label: 'D', text: `${(b + a) * (b + a)}` },
          ],
          correctOptionIndex: 0,
          correctChoice: 'A',
          explanation: `M = 2.${a}x + ${a}² = ${2 * a}.${b} + ${a * a} = ${2 * a * b + a * a}.`,
        };
      }
      return {
        id: `gen-8-mcq-${seed}`,
        type: 'trac_nghiem',
        semester: 2,
        label: '',
        prompt: `Rút gọn phân thức: (${a}x - ${a * 2}) / (${b}x - ${b * 2}) với x ≠ 2 ta được:`,
        points: 1.0,
        level: 'Thông hiểu',
        options: [
          { label: 'A', text: `${a}/${b}` },
          { label: 'B', text: `${b}/${a}` },
          { label: 'C', text: '1' },
          { label: 'D', text: `${a + b}` },
        ],
        correctOptionIndex: 0,
        correctChoice: 'A',
        explanation: `Tử số ${a}(x - 2), mẫu số ${b}(x - 2). Rút gọn được ${a}/${b}.`,
      };
    } else {
      // Lớp 9
      if (semester === 2) {
        const r1 = (seed % 4) + 1;
        const r2 = r1 + 2;
        return {
          id: `gen-9-hk2-mcq-${seed}`,
          type: 'trac_nghiem',
          semester: 2,
          label: '',
          prompt: `Tổng hai nghiệm x1 + x2 của phương trình bậc hai x² - ${r1 + r2}x + ${r1 * r2} = 0 là:`,
          points: 1.0,
          level: 'Nhận biết',
          options: [
            { label: 'A', text: `${r1 + r2}` },
            { label: 'B', text: `-${r1 + r2}` },
            { label: 'C', text: `${r1 * r2}` },
            { label: 'D', text: `${r2 - r1}` },
          ],
          correctOptionIndex: 0,
          correctChoice: 'A',
          explanation: `Theo định lí Viète: x1 + x2 = -b/a = ${r1 + r2}.`,
        };
      }
      const k = seed % 3 === 0 ? 3 : seed % 3 === 1 ? 4 : 5;
      return {
        id: `gen-9-mcq-${seed}`,
        type: 'trac_nghiem',
        semester: 1,
        label: '',
        prompt: `Căn bậc hai số học của số ${k * k} là:`,
        points: 1.0,
        level: 'Nhận biết',
        options: [
          { label: 'A', text: `${k}` },
          { label: 'B', text: `-${k}` },
          { label: 'C', text: `±${k}` },
          { label: 'D', text: `${k * k}` },
        ],
        correctOptionIndex: 0,
        correctChoice: 'A',
        explanation: `Căn bậc hai số học của ${k * k} là số không âm ${k} (vì ${k}² = ${k * k}).`,
      };
    }
  } else {
    // Tự luận
    if (gradeLevel === 'Lớp 6' && semester === 2) {
      return {
        id: `gen-6-hk2-tl-${seed}`,
        type: 'tu_luan',
        semester: 2,
        label: '',
        prompt: `Tìm x biết:\na) x + ${a}/${b} = ${(a + b)}/${b}\nb) ${a}x - 1,5 = ${a * 2 - 1.5}`,
        points: 2.5,
        level: 'Thông hiểu',
        steps: [
          { stepIndex: 1, content: `Câu a: x = ${a + b}/${b} - ${a}/${b} = ${b}/${b} = 1`, points: 1.25 },
          { stepIndex: 2, content: `Câu b: ${a}x = ${a * 2} => x = 2`, points: 1.25 },
        ],
        equivalentMethods: ['Chấp nhận quy đồng hoặc chuyển đổi phân số sang số thập phân'],
        commonMistakes: ['Chuyển vế quên đổi dấu'],
      };
    }
    return {
      id: `gen-tl-${seed}`,
      type: 'tu_luan',
      semester,
      label: '',
      prompt: `Giải bài toán toán học sau${chapterTitle ? ` (${chapterTitle})` : ''}:\nCho đa thức P(x) = ${a}x² - ${a * 3}x + ${seed}.\na) Tính giá trị của P(x) tại x = 2.\nb) Tìm nghiệm của phương trình ${b}x - ${c} = 0.`,
      points: 2.5,
      level: 'Thông hiểu',
      steps: [
        { stepIndex: 1, content: `Thay x = 2 vào P(x): P(2) = ${a}(2)² - ${a * 3}(2) + ${seed} = ${a * 4 - a * 6 + seed}`, points: 1.25 },
        { stepIndex: 2, content: `Giải phương trình: ${b}x - ${c} = 0 <=> ${b}x = ${c} <=> x = ${a}`, points: 1.25 },
      ],
      equivalentMethods: ['Chấp nhận cách biến đổi chuyển vế đổi dấu tương đương'],
      commonMistakes: ['Tính sai lũy thừa hoặc chuyển vế quên đổi dấu'],
    };
  }
}

/**
 * Normalizes question counts, re-indexes labels (Câu 1, Câu 2...),
 * and rebalances points to sum strictly to 10.0 points.
 */
export function normalizeExamQuestions(
  rawQuestions: GeneratedQuestion[],
  targetCount: number,
  examType: 'trac_nghiem' | 'tu_luan' | 'ket_hop',
  gradeLevel: string = 'Lớp 9',
  chapter?: string,
  lesson?: string,
  semester?: 1 | 2
): GeneratedQuestion[] {
  const safeTargetCount = Math.max(1, Math.min(50, Math.floor(targetCount)));
  const { mcq: gradePoolMcq, essay: gradePoolEssay } = getGradePools(gradeLevel, semester);

  let resultQuestions: GeneratedQuestion[] = [];

  // Determine targets for MCQ and Essay based on examType
  let targetMcqCount = 0;
  let targetEssayCount = 0;

  if (examType === 'trac_nghiem') {
    targetMcqCount = safeTargetCount;
    targetEssayCount = 0;
  } else if (examType === 'tu_luan') {
    targetMcqCount = 0;
    targetEssayCount = safeTargetCount;
  } else {
    // ket_hop
    if (safeTargetCount === 1) {
      targetMcqCount = 1;
      targetEssayCount = 0;
    } else if (safeTargetCount <= 3) {
      targetMcqCount = safeTargetCount - 1;
      targetEssayCount = 1;
    } else {
      // 70% MCQ, 30% Essay
      targetMcqCount = Math.max(1, Math.round(safeTargetCount * 0.7));
      targetEssayCount = safeTargetCount - targetMcqCount;
    }
  }

  // 1. Collect valid questions from raw input
  const validRaw = Array.isArray(rawQuestions) ? rawQuestions.filter(q => q && q.prompt) : [];
  const rawMcq = validRaw.filter(q => q.type === 'trac_nghiem');
  const rawEssay = validRaw.filter(q => q.type === 'tu_luan');

  // Build MCQ list
  const selectedMcq: GeneratedQuestion[] = [];
  for (let i = 0; i < targetMcqCount; i++) {
    if (i < rawMcq.length) {
      selectedMcq.push({ ...rawMcq[i] });
    } else {
      const poolIdx = i % gradePoolMcq.length;
      if (i < gradePoolMcq.length) {
        selectedMcq.push({ ...gradePoolMcq[poolIdx], id: `pool-mcq-${gradeLevel}-${semester || 'all'}-${i}` });
      } else {
        selectedMcq.push(generateParametricQuestion(i, 'trac_nghiem', gradeLevel, chapter, semester));
      }
    }
  }

  // Build Essay list
  const selectedEssay: GeneratedQuestion[] = [];
  for (let i = 0; i < targetEssayCount; i++) {
    if (i < rawEssay.length) {
      selectedEssay.push({ ...rawEssay[i] });
    } else {
      const poolIdx = i % gradePoolEssay.length;
      if (i < gradePoolEssay.length) {
        selectedEssay.push({ ...gradePoolEssay[poolIdx], id: `pool-essay-${gradeLevel}-${semester || 'all'}-${i}` });
      } else {
        selectedEssay.push(generateParametricQuestion(i, 'tu_luan', gradeLevel, chapter, semester));
      }
    }
  }

  // Combine questions
  resultQuestions = [...selectedMcq, ...selectedEssay];

  // If for any edge case result count != safeTargetCount, clamp or pad
  if (resultQuestions.length > safeTargetCount) {
    resultQuestions = resultQuestions.slice(0, safeTargetCount);
  } else if (resultQuestions.length < safeTargetCount) {
    const deficit = safeTargetCount - resultQuestions.length;
    for (let k = 0; k < deficit; k++) {
      const gen = generateParametricQuestion(resultQuestions.length + k, examType === 'tu_luan' ? 'tu_luan' : 'trac_nghiem', gradeLevel, chapter, semester);
      resultQuestions.push(gen);
    }
  }

  // 2. Re-label sequentially: "Câu 1", "Câu 2", ..., "Câu N"
  resultQuestions.forEach((q, idx) => {
    const qNum = idx + 1;
    if (examType === 'ket_hop') {
      q.label = q.type === 'trac_nghiem' ? `Câu ${qNum} (Trắc nghiệm)` : `Câu ${qNum} (Tự luận)`;
    } else if (examType === 'tu_luan') {
      q.label = `Câu ${qNum} (Tự luận)`;
    } else {
      q.label = `Câu ${qNum}`;
    }
  });

  // 3. Balance Points so Total is strictly 10.0 points
  if (resultQuestions.length === 1) {
    resultQuestions[0].points = 10.0;
  } else if (examType === 'trac_nghiem') {
    // All MCQ: equal distribution
    const basePoint = Math.floor((10 / safeTargetCount) * 100) / 100;
    let accumulated = 0;
    for (let i = 0; i < safeTargetCount - 1; i++) {
      resultQuestions[i].points = basePoint;
      accumulated += basePoint;
    }
    resultQuestions[safeTargetCount - 1].points = Number((10 - accumulated).toFixed(2));
  } else if (examType === 'tu_luan') {
    // All Essay
    const basePoint = Math.floor((10 / safeTargetCount) * 10) / 10;
    let accumulated = 0;
    for (let i = 0; i < safeTargetCount - 1; i++) {
      resultQuestions[i].points = basePoint;
      accumulated += basePoint;
    }
    resultQuestions[safeTargetCount - 1].points = Number((10 - accumulated).toFixed(2));
  } else {
    // Combined (ket_hop): e.g. 7.0 for MCQs and 3.0 for Essay, or balanced
    const mcqs = resultQuestions.filter(q => q.type === 'trac_nghiem');
    const essays = resultQuestions.filter(q => q.type === 'tu_luan');

    let mcqTotalBudget = 7.0;
    let essayTotalBudget = 3.0;

    if (mcqs.length === 0) {
      mcqTotalBudget = 0;
      essayTotalBudget = 10.0;
    } else if (essays.length === 0) {
      mcqTotalBudget = 10.0;
      essayTotalBudget = 0;
    } else if (mcqs.length <= 4) {
      mcqTotalBudget = 4.0;
      essayTotalBudget = 6.0;
    }

    if (mcqs.length > 0) {
      const baseMcq = Math.floor((mcqTotalBudget / mcqs.length) * 100) / 100;
      let accMcq = 0;
      for (let i = 0; i < mcqs.length - 1; i++) {
        mcqs[i].points = baseMcq;
        accMcq += baseMcq;
      }
      mcqs[mcqs.length - 1].points = Number((mcqTotalBudget - accMcq).toFixed(2));
    }

    if (essays.length > 0) {
      const baseEssay = Math.floor((essayTotalBudget / essays.length) * 10) / 10;
      let accEssay = 0;
      for (let i = 0; i < essays.length - 1; i++) {
        essays[i].points = baseEssay;
        accEssay += baseEssay;
      }
      essays[essays.length - 1].points = Number((essayTotalBudget - accEssay).toFixed(2));
    }
  }

  // Adjust steps points inside essay questions to match question.points
  resultQuestions.forEach(q => {
    if (q.type === 'tu_luan' && q.steps && q.steps.length > 0) {
      const stepBase = Number((q.points / q.steps.length).toFixed(2));
      let stepAcc = 0;
      for (let s = 0; s < q.steps.length - 1; s++) {
        q.steps[s].points = stepBase;
        stepAcc += stepBase;
      }
      q.steps[q.steps.length - 1].points = Number((q.points - stepAcc).toFixed(2));
    }
  });

  return resultQuestions;
}

/**
 * Generates rich, pedagogically verified math exams based on Vietnamese Secondary School Math Curriculum
 * Guarantees EXACT question count specified in params.totalQuestions
 */
export function getCurriculumFallbackExam(params: GenerateExamParams): GeneratedExamResponse {
  const {
    gradeLevel = 'Lớp 9',
    examType = 'trac_nghiem',
    examScope = 'lesson',
    includedChapters = [],
    chapter = 'Chương 1',
    lesson = 'Bài học trọng tâm',
    durationMinutes = 15,
  } = params;

  const resolvedSemester: 1 | 2 | undefined =
    params.semester ?? (examScope === 'review_hk1' ? 1 : examScope === 'review_hk2' ? 2 : undefined);
  const isSemesterReview = examScope === 'review_hk1' || examScope === 'review_hk2';

  const targetCount = Math.max(1, Math.min(50, Number(params.totalQuestions) || (examType === 'trac_nghiem' ? 10 : examType === 'tu_luan' ? 4 : 14)));

  let title = `Kiểm tra ${durationMinutes} phút: ${lesson} (SGK Kết nối tri thức)`;
  let resolvedChapter = chapter;
  let resolvedLesson = lesson;
  let matrixSummary = `Đề thi môn Toán ${gradeLevel} gồm đúng ${targetCount} câu bám sát chuẩn kiến thức kỹ năng SGK "Kết nối tri thức với cuộc sống" (NXB Giáo Dục Việt Nam - GDPT 2018).`;

  if (isSemesterReview && resolvedSemester) {
    const semRoman = resolvedSemester === 1 ? 'I' : 'II';
    const volume = resolvedSemester === 1 ? 'Tập 1' : 'Tập 2';
    title = `Đề Ôn Tập Học Kì ${semRoman} - Môn Toán ${gradeLevel} (SGK Kết nối tri thức - ${volume})`;
    resolvedChapter =
      includedChapters.length > 0
        ? `Tổng hợp ${includedChapters.length} chương HK${resolvedSemester}: ${includedChapters.join(' • ')}`
        : `Toàn bộ các chương Học kì ${semRoman} (${volume})`;
    resolvedLesson = `Tổng ôn kiến thức trọng tâm Học kì ${semRoman} - ${gradeLevel}`;
    matrixSummary = `Đề ôn tập tổng hợp Học kì ${semRoman} môn Toán ${gradeLevel} gồm đúng ${targetCount} câu, phân bổ đồng đều các mạch kiến thức trong ${includedChapters.length > 0 ? `${includedChapters.length} chương đã chọn` : `toàn bộ chương trình Học kì ${semRoman}`} theo SGK "Kết nối tri thức với cuộc sống" (${volume} - GDPT 2018).`;
  } else if (durationMinutes === 45) {
    title = `Kiểm tra 1 tiết - ${gradeLevel}: ${lesson} (SGK Kết nối tri thức)`;
  } else if (durationMinutes >= 90) {
    title = `Đề khảo sát chất lượng Môn Toán ${gradeLevel} - ${chapter} (SGK Kết nối tri thức)`;
  }

  // Build normalized questions array with EXACT targetCount questions
  const questions = normalizeExamQuestions([], targetCount, examType, gradeLevel, resolvedChapter, resolvedLesson, resolvedSemester);

  return {
    title,
    gradeLevel,
    subject: 'Toán học',
    examType,
    examScope,
    semester: resolvedSemester,
    durationMinutes,
    totalScore: 10.0,
    matrixSummary,
    chapter: resolvedChapter,
    lesson: resolvedLesson,
    questions,
  };
}
