/**
 * Interactive Math Challenges Data for Secondary School (Toán THCS Lớp 6 - 9)
 * BỘ SÁCH GIÁO KHOA: "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - MỚI NHẤT)
 */

export type GradeLevel = 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';

export interface MatchingCard {
  id: string;
  type: 'concept' | 'formula';
  matchId: string;
  text: string;
  isMath?: boolean;
}

export interface MatchingChallenge {
  id: string;
  gradeLevel: GradeLevel;
  chapter: string;
  lesson: string;
  title: string;
  description: string;
  timeLimitSecs: number;
  pairs: {
    id: string;
    concept: string;
    formula: string;
    explanation: string;
  }[];
}

export interface StepSequenceChallenge {
  id: string;
  gradeLevel: GradeLevel;
  chapter: string;
  lesson: string;
  title: string;
  prompt: string;
  steps: {
    id: string;
    correctOrder: number;
    content: string;
    hint: string;
  }[];
  explanation: string;
  rubricNote: string;
}

export interface DragBlankChallenge {
  id: string;
  gradeLevel: GradeLevel;
  chapter: string;
  lesson: string;
  title: string;
  prompt: string;
  // Template with placeholders like [BLANK_1], [BLANK_2]
  templateText: string;
  blanks: {
    id: string;
    placeholder: string;
    correctValue: string;
    label: string;
  }[];
  distractors: string[];
  explanation: string;
}

export interface SpeedQuizQuestion {
  id: string;
  gradeLevel: GradeLevel;
  chapter: string;
  lesson: string;
  prompt: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
  }[];
  timeSecs: number;
  points: number;
  explanation: string;
  textbookRef: string;
}

// =========================================================================
// 1. DỮ LIỆU TRÒ CHƠI GHÉP NỐI (MATCHING PAIRS)
// =========================================================================
export const MATCHING_CHALLENGES: MatchingChallenge[] = [
  // --- LỚP 9 ---
  {
    id: 'match-9-1',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương III: Căn bậc hai và căn bậc ba',
    lesson: 'Bài 7 & 8: Hằng đẳng thức căn thức và khai phương',
    title: 'Ghép đôi: Hằng đẳng thức & Phép biến đổi căn bậc hai',
    description: 'Nối các khái niệm, quy tắc biến đổi căn thức với công thức toán học tương ứng.',
    timeLimitSecs: 90,
    pairs: [
      {
        id: 'p9-1',
        concept: 'Hằng đẳng thức căn bậc hai',
        formula: '$\\sqrt{A^2} = |A|$',
        explanation: 'Với mọi biểu thức A, căn bậc hai của bình phương luôn bằng giá trị tuyệt đối |A|.',
      },
      {
        id: 'p9-2',
        concept: 'Khai phương một tích (với A ≥ 0, B ≥ 0)',
        formula: '$\\sqrt{A \\cdot B} = \\sqrt{A} \\cdot \\sqrt{B}$',
        explanation: 'Căn bậc hai của một tích bằng tích các căn bậc hai của từng thừa số không âm.',
      },
      {
        id: 'p9-3',
        concept: 'Khai phương một thương (A ≥ 0, B > 0)',
        formula: '$\\sqrt{\\frac{A}{B}} = \\frac{\\sqrt{A}}{\\sqrt{B}}$',
        explanation: 'Căn bậc hai của một thương bằng thương của hai căn bậc hai.',
      },
      {
        id: 'p9-4',
        concept: 'Trục căn thức ở mẫu dạng liên hợp',
        formula: '$\\frac{C}{\\sqrt{A} - \\sqrt{B}} = \\frac{C(\\sqrt{A} + \\sqrt{B})}{A - B}$',
        explanation: 'Nhân cả tử và mẫu với lượng liên hợp $(\\sqrt{A} + \\sqrt{B})$ để khử căn ở mẫu.',
      },
      {
        id: 'p9-5',
        concept: 'Đưa thừa số vào trong dấu căn (với A < 0, B ≥ 0)',
        formula: '$A\\sqrt{B} = -\\sqrt{A^2 B}$',
        explanation: 'Khi đưa số âm vào trong căn, phải để dấu trừ bên ngoài và bình phương số đó.',
      },
      {
        id: 'p9-6',
        concept: 'Căn bậc ba của lập phương',
        formula: '$\\sqrt[3]{A^3} = A$',
        explanation: 'Căn bậc ba xác định với mọi số thực A và $\\sqrt[3]{A^3} = A$ (không cần dấu giá trị tuyệt đối).',
      },
    ],
  },
  {
    id: 'match-9-2',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương IV & VI: Hệ thức lượng & Định lí Viète',
    lesson: 'Bài 11, 12 & 20: Tỉ số lượng giác và hệ thức Viète',
    title: 'Ghép đôi: Hệ thức lượng tam giác vuông & Định lí Viète',
    description: 'Nối tên hệ thức lượng giác, tam giác vuông và định lí Viète với công thức chính xác.',
    timeLimitSecs: 90,
    pairs: [
      {
        id: 'p9-7',
        concept: 'Định nghĩa Sin góc nhọn',
        formula: '$\\sin \\alpha = \\frac{\\text{cạnh đối}}{\\text{cạnh huyền}}$',
        explanation: 'Sin đi học (đối trên huyền).',
      },
      {
        id: 'p9-8',
        concept: 'Định nghĩa Cos góc nhọn',
        formula: '$\\cos \\alpha = \\frac{\\text{cạnh kề}}{\\text{cạnh huyền}}$',
        explanation: 'Cos khóc hoài (kề trên huyền).',
      },
      {
        id: 'p9-9',
        concept: 'Hằng đẳng thức lượng giác cơ bản',
        formula: '$\\sin^2 \\alpha + \\cos^2 \\alpha = 1$',
        explanation: 'Với mọi góc nhọn α, tổng bình phương sin và cos luôn bằng 1.',
      },
      {
        id: 'p9-10',
        concept: 'Định lí Viète: Tổng hai nghiệm $x_1 + x_2$',
        formula: '$S = -\\frac{b}{a}$',
        explanation: 'Phương trình bậc hai $ax^2 + bx + c = 0$ có tổng hai nghiệm là $-b/a$.',
      },
      {
        id: 'p9-11',
        concept: 'Định lí Viète: Tích hai nghiệm $x_1 \\cdot x_2$',
        formula: '$P = \\frac{c}{a}$',
        explanation: 'Phương trình bậc hai $ax^2 + bx + c = 0$ có tích hai nghiệm là $c/a$.',
      },
      {
        id: 'p9-12',
        concept: 'Hệ thức đường cao tam giác vuông',
        formula: '$h^2 = b\' \\cdot c\'$',
        explanation: 'Bình phương đường cao ứng với cạnh huyền bằng tích hai hình chiếu của hai cạnh góc vuông.',
      },
    ],
  },

  // --- LỚP 8 ---
  {
    id: 'match-8-1',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương II: Hằng đẳng thức đáng nhớ và ứng dụng',
    lesson: 'Bài 6, 7 & 8: Bảy hằng đẳng thức đáng nhớ',
    title: 'Ghép đôi: Bảy Hằng Đẳng Thức Đáng Nhớ',
    description: 'Nối tên gọi chuẩn của từng hằng đẳng thức với vế khai triển đại số tương ứng.',
    timeLimitSecs: 90,
    pairs: [
      {
        id: 'p8-1',
        concept: 'Bình phương của một tổng',
        formula: '$(A + B)^2 = A^2 + 2AB + B^2$',
        explanation: 'Khai triển bình phương của một tổng hai biểu thức.',
      },
      {
        id: 'p8-2',
        concept: 'Bình phương của một hiệu',
        formula: '$(A - B)^2 = A^2 - 2AB + B^2$',
        explanation: 'Khai triển bình phương của một hiệu hai biểu thức.',
      },
      {
        id: 'p8-3',
        concept: 'Hiệu hai bình phương',
        formula: '$A^2 - B^2 = (A - B)(A + B)$',
        explanation: 'Hiệu hai bình phương bằng tích của hiệu và tổng.',
      },
      {
        id: 'p8-4',
        concept: 'Lập phương của một tổng',
        formula: '$(A + B)^3 = A^3 + 3A^2B + 3AB^2 + B^3$',
        explanation: 'Khai triển lập phương của tổng.',
      },
      {
        id: 'p8-5',
        concept: 'Tổng hai lập phương',
        formula: '$A^3 + B^3 = (A + B)(A^2 - AB + B^2)$',
        explanation: 'Tổng hai lập phương bằng tích của tổng và bình phương thiếu của hiệu.',
      },
      {
        id: 'p8-6',
        concept: 'Hiệu hai lập phương',
        formula: '$A^3 - B^3 = (A - B)(A^2 + AB + B^2)$',
        explanation: 'Hiệu hai lập phương bằng tích của hiệu và bình phương thiếu của tổng.',
      },
    ],
  },

  // --- LỚP 7 ---
  {
    id: 'match-7-1',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương I & III: Số hữu tỉ và Góc song song',
    lesson: 'Bài 2, 4 & 9: Phép toán số hữu tỉ & Góc song song',
    title: 'Ghép đôi: Quy tắc đại số & Hình học Lớp 7',
    description: 'Nối định nghĩa, quy tắc chuyển vế và dấu hiệu góc song song.',
    timeLimitSecs: 90,
    pairs: [
      {
        id: 'p7-1',
        concept: 'Quy tắc chuyển vế trong phương trình',
        formula: '$A + B = C \\iff A = C - B$',
        explanation: 'Khi chuyển một số hạng từ vế này sang vế kia phải đổi dấu số hạng đó.',
      },
      {
        id: 'p7-2',
        concept: 'Luỹ thừa của một tích',
        formula: '$(x \\cdot y)^n = x^n \\cdot y^n$',
        explanation: 'Luỹ thừa của một tích bằng tích các luỹ thừa.',
      },
      {
        id: 'p7-3',
        concept: 'Hai góc đối đỉnh',
        formula: '$\\widehat{O_1} = \\widehat{O_2}$',
        explanation: 'Hai góc đối đỉnh thì bằng nhau.',
      },
      {
        id: 'p7-4',
        concept: 'Tổng hai góc kề bù',
        formula: '$\\widehat{xOy} + \\widehat{yOz} = 180^\\circ$',
        explanation: 'Hai góc vừa kề nhau vừa bù nhau có tổng số đo bằng 180 độ.',
      },
      {
        id: 'p7-5',
        concept: 'Hai góc trong cùng phía khi a // b',
        formula: '$\\widehat{A_1} + \\widehat{B_2} = 180^\\circ$',
        explanation: 'Nếu hai đường thẳng song song thì hai góc trong cùng phía bù nhau.',
      },
      {
        id: 'p7-6',
        concept: 'Giá trị tuyệt đối của số hữu tỉ x < 0',
        formula: '$|x| = -x$',
        explanation: 'Khi x là số âm, giá trị tuyệt đối của x là số đối của nó (-x > 0).',
      },
    ],
  },

  // --- LỚP 6 ---
  {
    id: 'match-6-1',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương I & IV: Số tự nhiên & Hình phẳng',
    lesson: 'Bài 5, 8 & 19: Tính chất phép tính & Diện tích hình phẳng',
    title: 'Ghép đôi: Phép toán số tự nhiên & Công thức diện tích',
    description: 'Nối tính chất phép tính số học và công thức tính chu vi, diện tích các hình thực tiễn.',
    timeLimitSecs: 90,
    pairs: [
      {
        id: 'p6-1',
        concept: 'Tính chất phân phối của phép nhân với phép cộng',
        formula: '$a \\cdot (b + c) = a \\cdot b + a \\cdot c$',
        explanation: 'Muốn nhân một số với một tổng, ta nhân số đó với từng số hạng rồi cộng các kết quả.',
      },
      {
        id: 'p6-2',
        concept: 'Phép chia có dư (với 0 < r < b)',
        formula: '$a = b \\cdot q + r$',
        explanation: 'Số bị chia = Số chia × Thương + Số dư (số dư luôn nhỏ hơn số chia).',
      },
      {
        id: 'p6-3',
        concept: 'Diện tích hình thoi có 2 đường chéo m, n',
        formula: '$S = \\frac{1}{2} \\cdot m \\cdot n$',
        explanation: 'Diện tích hình thoi bằng một nửa tích độ dài hai đường chéo.',
      },
      {
        id: 'p6-4',
        concept: 'Diện tích hình bình hành có đáy a, chiều cao h',
        formula: '$S = a \\cdot h$',
        explanation: 'Diện tích hình bình hành bằng độ dài đáy nhân với chiều cao tương ứng.',
      },
      {
        id: 'p6-5',
        concept: 'Nhân hai luỹ thừa cùng cơ số',
        formula: '$a^m \\cdot a^n = a^{m+n}$',
        explanation: 'Giữ nguyên cơ số và cộng các số mũ.',
      },
      {
        id: 'p6-6',
        concept: 'Quy tắc trừ số nguyên: a - b',
        formula: '$a - b = a + (-b)$',
        explanation: 'Muốn trừ số nguyên a cho số nguyên b, ta cộng a với số đối của b.',
      },
    ],
  },
];

// =========================================================================
// 2. DỮ LIỆU KÉO THẢ SẮP XẾP BƯỚC GIẢI (DRAG & DROP SEQUENCING)
// =========================================================================
export const STEP_SEQUENCE_CHALLENGES: StepSequenceChallenge[] = [
  {
    id: 'seq-9-1',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương I: Phương trình và hệ hai phương trình bậc nhất hai ẩn',
    lesson: 'Bài 2: Giải hệ hai phương trình bậc nhất hai ẩn bằng phương pháp cộng đại số',
    title: 'Sắp xếp lời giải: Hệ phương trình bằng cộng đại số',
    prompt: 'Giải hệ phương trình sau: $\\begin{cases} 2x + 3y = 7 \\\\ 3x - y = 5 \\end{cases}$',
    rubricNote: 'Barem chuẩn THCS: 1) Nhân hệ số; 2) Cộng/trừ triệt tiêu; 3) Tìm ẩn thứ nhất; 4) Thế tìm ẩn thứ hai; 5) Kết luận nghiệm.',
    steps: [
      {
        id: 's1',
        correctOrder: 1,
        content: 'Nhân 3 vào cả hai vế của phương trình thứ hai: $9x - 3y = 15$',
        hint: 'Bước đầu tiên là làm cho hệ số của y trở thành đối nhau (3 và -3).',
      },
      {
        id: 's2',
        correctOrder: 2,
        content: 'Cộng từng vế hai phương trình: $(2x + 9x) + (3y - 3y) = 7 + 15 \\implies 11x = 22$',
        hint: 'Cộng hai phương trình lại để triệt tiêu hoàn toàn ẩn y.',
      },
      {
        id: 's3',
        correctOrder: 3,
        content: 'Giải phương trình một ẩn tìm được: $x = \\frac{22}{11} = 2$',
        hint: 'Chia cả hai vế cho hệ số 11 để tìm x.',
      },
      {
        id: 's4',
        correctOrder: 4,
        content: 'Thay $x = 2$ vào phương trình $3x - y = 5$: $3(2) - y = 5 \\implies 6 - y = 5 \\implies y = 1$',
        hint: 'Thế giá trị x vừa tìm vào một trong hai phương trình ban đầu để tìm y.',
      },
      {
        id: 's5',
        correctOrder: 5,
        content: 'Kết luận: Vậy hệ phương trình đã cho có nghiệm duy nhất $(x; y) = (2; 1)$',
        hint: 'Bắt buộc phải có câu kết luận nghiệm (x; y) theo chuẩn bài thi.',
      },
    ],
    explanation: 'Theo SGK Toán 9 Kết nối tri thức - Bài 2: Khi hệ số của một ẩn là hai số đối nhau, ta cộng từng vế của hai phương trình để được phương trình mới chỉ có một ẩn.',
  },
  {
    id: 'seq-9-2',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương III: Căn bậc hai và căn bậc ba',
    lesson: 'Bài 9: Biến đổi đơn giản và rút gọn biểu thức chứa căn thức bậc hai',
    title: 'Sắp xếp lời giải: Rút gọn biểu thức căn thức có điều kiện',
    prompt: 'Rút gọn biểu thức: $P = \\left( \\frac{\\sqrt{x}}{\\sqrt{x} - 2} - \\frac{4}{x - 2\\sqrt{x}} \\right) : \\frac{\\sqrt{x} + 2}{\\sqrt{x}}$ với $x > 0$ và $x \\ne 4$',
    rubricNote: 'Barem chuẩn THCS: 1) Phân tích mẫu thành nhân tử; 2) Quy đồng và trừ tử thức; 3) Rút gọn biểu thức trong ngoặc; 4) Nhân nghịch đảo và kết luận.',
    steps: [
      {
        id: 'sq2-1',
        correctOrder: 1,
        content: 'Phân tích mẫu thức: $x - 2\\sqrt{x} = \\sqrt{x}(\\sqrt{x} - 2)$ và xác định mẫu thức chung là $\\sqrt{x}(\\sqrt{x} - 2)$',
        hint: 'Phân tích mẫu thức thứ hai để tìm MTC.',
      },
      {
        id: 'sq2-2',
        correctOrder: 2,
        content: 'Quy đồng biểu thức trong ngoặc: $\\frac{\\sqrt{x} \\cdot \\sqrt{x} - 4}{\\sqrt{x}(\\sqrt{x} - 2)} = \\frac{x - 4}{\\sqrt{x}(\\sqrt{x} - 2)}$',
        hint: 'Nhân thêm lượng thừa số phụ $\\sqrt{x}$ cho phân thức đầu.',
      },
      {
        id: 'sq2-3',
        correctOrder: 3,
        content: 'Khai triển tử số dạng hiệu hai bình phương: $\\frac{(\\sqrt{x} - 2)(\\sqrt{x} + 2)}{\\sqrt{x}(\\sqrt{x} - 2)} = \\frac{\\sqrt{x} + 2}{\\sqrt{x}}$',
        hint: 'Rút gọn thừa số $(\\sqrt{x} - 2)$ ở cả tử và mẫu.',
      },
      {
        id: 'sq2-4',
        correctOrder: 4,
        content: 'Thực hiện phép chia bằng cách nhân nghịch đảo: $P = \\frac{\\sqrt{x} + 2}{\\sqrt{x}} \\cdot \\frac{\\sqrt{x}}{\\sqrt{x} + 2} = 1$',
        hint: 'Nhân phân thức nghịch đảo để triệt tiêu toàn bộ.',
      },
    ],
    explanation: 'SGK Toán 9 Kết nối tri thức - Bài 9: Luôn chú ý điều kiện $x > 0, x \\ne 4$, phân tích mẫu thành nhân tử trước khi quy đồng.',
  },
  {
    id: 'seq-8-1',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương VII: Phương trình bậc nhất và hàm số bậc nhất',
    lesson: 'Bài 25: Giải bài toán bằng cách lập phương trình (Toán chuyển động)',
    title: 'Sắp xếp lời giải: Toán chuyển động bằng lập phương trình',
    prompt: 'Một xe máy đi từ A đến B với vận tốc $40\\text{ km/h}$. Lúc về, xe đi với vận tốc $50\\text{ km/h}$ nên thời gian về ít hơn thời gian đi là $30$ phút. Tính quãng đường AB.',
    rubricNote: 'Barem: 1) Đổi đơn vị; 2) Đặt ẩn và điều kiện; 3) Biểu diễn thời gian đi và về; 4) Lập phương trình và giải; 5) Đối chiếu điều kiện và kết luận.',
    steps: [
      {
        id: 'sq8-1',
        correctOrder: 1,
        content: 'Đổi đơn vị: $30\\text{ phút} = \\frac{30}{60} = \\frac{1}{2}\\text{ giờ}$',
        hint: 'Bắt buộc phải đồng nhất đơn vị thời gian (giờ) trước khi giải.',
      },
      {
        id: 'sq8-2',
        correctOrder: 2,
        content: 'Gọi độ dài quãng đường AB là $x\\text{ (km, ĐK: } x > 0)$',
        hint: 'Chọn ẩn trực tiếp là quãng đường cần tìm và đặt điều kiện dương.',
      },
      {
        id: 'sq8-3',
        correctOrder: 3,
        content: 'Thời gian đi từ A đến B là $\\frac{x}{40}\\text{ (giờ)};\\text{ Thời gian về là } \\frac{x}{50}\\text{ (giờ)}$',
        hint: 'Thời gian = Quãng đường / Vận tốc.',
      },
      {
        id: 'sq8-4',
        correctOrder: 4,
        content: 'Vì thời gian về ít hơn thời gian đi $\\frac{1}{2}$ giờ nên ta có phương trình: $\\frac{x}{40} - \\frac{x}{50} = \\frac{1}{2}$',
        hint: 'Lấy thời gian lớn trừ thời gian nhỏ bằng chênh lệch.',
      },
      {
        id: 'sq8-5',
        correctOrder: 5,
        content: 'Quy đồng mẫu số chung là $200$: $5x - 4x = 100 \\implies x = 100\\text{ (thỏa mãn ĐK)}$. Kết luận: Quãng đường AB dài $100\\text{ km}$',
        hint: 'Giải phương trình bậc nhất và kết luận có đơn vị.',
      },
    ],
    explanation: 'SGK Toán 8 Kết nối tri thức - Bài 25: 3 bước giải bài toán bằng cách lập phương trình: Lập phương trình -> Giải phương trình -> Trả lời.',
  },
  {
    id: 'seq-6-1',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương I: Tập hợp các số tự nhiên',
    lesson: 'Bài 7: Thứ tự thực hiện các phép tính có ngoặc',
    title: 'Sắp xếp lời giải: Thứ tự thực hiện phép tính nhiều tầng ngoặc',
    prompt: 'Tính giá trị biểu thức: $A = 120 - [ 50 - (2^3 \\cdot 5 - 2^2 \\cdot 7) ]$',
    rubricNote: 'Quy tắc ưu tiên: Luỹ thừa -> Nhân chia -> Trong ngoặc tròn () -> Ngoặc vuông [] -> Cộng trừ.',
    steps: [
      {
        id: 'sq6-1',
        correctOrder: 1,
        content: 'Tính các luỹ thừa trong ngoặc tròn: $2^3 = 8$ và $2^2 = 4$',
        hint: 'Ưu tiên tính giá trị luỹ thừa trước các phép nhân chia.',
      },
      {
        id: 'sq6-2',
        correctOrder: 2,
        content: 'Thực hiện phép nhân trong ngoặc tròn: $8 \\cdot 5 = 40$ và $4 \\cdot 7 = 28$',
        hint: 'Nhân các thừa số trong ngoặc tròn.',
      },
      {
        id: 'sq6-3',
        correctOrder: 3,
        content: 'Thực hiện phép trừ trong ngoặc tròn: $40 - 28 = 12$',
        hint: 'Hoàn thành kết quả của ngoặc tròn ().',
      },
      {
        id: 'sq6-4',
        correctOrder: 4,
        content: 'Thực hiện phép tính trong ngoặc vuông: $50 - 12 = 38$',
        hint: 'Chuyển sang giải quyết ngoặc vuông [].',
      },
      {
        id: 'sq6-5',
        correctOrder: 5,
        content: 'Thực hiện phép trừ cuối cùng ngoài ngoặc: $A = 120 - 38 = 82$',
        hint: 'Tính phép trừ ngoài cùng để ra kết quả số học.',
      },
    ],
    explanation: 'SGK Toán 6 Kết nối tri thức - Bài 7: Thứ tự ưu tiên: () rồi đến [] rồi đến {}. Trong mỗi tầng ngoặc: luỹ thừa -> nhân chia -> cộng trừ.',
  },
];

// =========================================================================
// 3. DỮ LIỆU ĐẤU TRÍ TRẮC NGHIỆM TỐC ĐỘ CÓ ĐỒNG HỒ (SPEED MATH QUIZ)
// =========================================================================
export const SPEED_QUIZ_QUESTIONS: SpeedQuizQuestion[] = [
  // LỚP 9
  {
    id: 'spq-9-1',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương III: Căn bậc hai',
    lesson: 'Bài 7: Căn bậc hai số học',
    prompt: 'Căn bậc hai số học của $(-7)^2$ là:',
    options: [
      { id: 'o1', text: '$7$', isCorrect: true },
      { id: 'o2', text: '$-7$', isCorrect: false },
      { id: 'o3', text: '$\\pm 7$', isCorrect: false },
      { id: 'o4', text: '$49$', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: '$(-7)^2 = 49$. Theo định nghĩa, căn bậc hai số học của 49 là số không âm bằng $7$.',
    textbookRef: 'Toán 9 KNTT - Bài 7: Căn bậc hai số học',
  },
  {
    id: 'spq-9-2',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương IV: Hệ thức lượng trong tam giác vuông',
    lesson: 'Bài 11: Tỉ số lượng giác',
    prompt: 'Cho tam giác $ABC$ vuông tại $A$ có $AB = 3\\text{ cm}, BC = 5\\text{ cm}$. Khi đó $\\cos B$ bằng:',
    options: [
      { id: 'o1', text: '$\\frac{3}{5}$', isCorrect: true },
      { id: 'o2', text: '$\\frac{4}{5}$', isCorrect: false },
      { id: 'o3', text: '$\\frac{3}{4}$', isCorrect: false },
      { id: 'o4', text: '$\\frac{4}{3}$', isCorrect: false },
    ],
    timeSecs: 25,
    points: 120,
    explanation: 'Tam giác vuông tại A có cạnh kề với góc B là AB = 3, cạnh huyền BC = 5 => cos B = AB / BC = 3/5.',
    textbookRef: 'Toán 9 KNTT - Bài 11: Tỉ số lượng giác của góc nhọn',
  },
  {
    id: 'spq-9-3',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương VI: Phương trình bậc hai & Viète',
    lesson: 'Bài 20: Định lí Viète',
    prompt: 'Phương trình $x^2 - 9x + 20 = 0$ có hai nghiệm $x_1, x_2$. Giá trị của $x_1^2 + x_2^2$ bằng:',
    options: [
      { id: 'o1', text: '$41$', isCorrect: true },
      { id: 'o2', text: '$81$', isCorrect: false },
      { id: 'o3', text: '$61$', isCorrect: false },
      { id: 'o4', text: '$121$', isCorrect: false },
    ],
    timeSecs: 30,
    points: 150,
    explanation: 'Theo Viète: $S = x_1 + x_2 = 9$ và $P = x_1 x_2 = 20$. Ta có $x_1^2 + x_2^2 = S^2 - 2P = 9^2 - 2(20) = 81 - 40 = 41$.',
    textbookRef: 'Toán 9 KNTT - Bài 20: Định lí Viète',
  },
  {
    id: 'spq-9-4',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương IX: Đường tròn',
    lesson: 'Bài 29: Tứ giác nội tiếp',
    prompt: 'Tứ giác $ABCD$ nội tiếp đường tròn. Biết $\\widehat{B} = 110^\\circ$, khi đó góc đối $\\widehat{D}$ bằng:',
    options: [
      { id: 'o1', text: '$70^\\circ$', isCorrect: true },
      { id: 'o2', text: '$110^\\circ$', isCorrect: false },
      { id: 'o3', text: '$80^\\circ$', isCorrect: false },
      { id: 'o4', text: '$90^\\circ$', isCorrect: false },
    ],
    timeSecs: 15,
    points: 100,
    explanation: 'Trong tứ giác nội tiếp, tổng hai góc đối bằng $180^\\circ$. Vậy $\\widehat{D} = 180^\\circ - 110^\\circ = 70^\\circ$.',
    textbookRef: 'Toán 9 KNTT - Bài 29: Tứ giác nội tiếp',
  },

  // LỚP 8
  {
    id: 'spq-8-1',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương II: Hằng đẳng thức đáng nhớ',
    lesson: 'Bài 6: Hiệu hai bình phương',
    prompt: 'Giá trị nhanh của biểu thức $99^2 - 1$ bằng:',
    options: [
      { id: 'o1', text: '$9800$', isCorrect: true },
      { id: 'o2', text: '$9900$', isCorrect: false },
      { id: 'o3', text: '$9700$', isCorrect: false },
      { id: 'o4', text: '$9801$', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: '$99^2 - 1^2 = (99 - 1)(99 + 1) = 98 \\times 100 = 9800$.',
    textbookRef: 'Toán 8 KNTT - Bài 6: Hiệu hai bình phương',
  },
  {
    id: 'spq-8-2',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương IV: Định lí Thalès',
    lesson: 'Bài 15: Định lí Thalès trong tam giác',
    prompt: 'Cho $\\Delta ABC$ có $MN \\parallel BC$ ($M \\in AB, N \\in AC$). Biết $AM = 2\\text{ cm}, MB = 4\\text{ cm}, AN = 3\\text{ cm}$. Độ dài $NC$ bằng:',
    options: [
      { id: 'o1', text: '$6\\text{ cm}$', isCorrect: true },
      { id: 'o2', text: '$5\\text{ cm}$', isCorrect: false },
      { id: 'o3', text: '$4\\text{ cm}$', isCorrect: false },
      { id: 'o4', text: '$8\\text{ cm}$', isCorrect: false },
    ],
    timeSecs: 25,
    points: 120,
    explanation: 'Theo Thalès: $\\frac{AM}{MB} = \\frac{AN}{NC} \\implies \\frac{2}{4} = \\frac{3}{NC} \\implies NC = 6\\text{ cm}$.',
    textbookRef: 'Toán 8 KNTT - Bài 15: Định lí Thalès',
  },
  {
    id: 'spq-8-3',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương VII: Phương trình bậc nhất',
    lesson: 'Bài 28: Hàm số bậc nhất',
    prompt: 'Đường thẳng $y = (2m - 4)x + 5$ song song với đường thẳng $y = 2x - 1$ khi:',
    options: [
      { id: 'o1', text: '$m = 3$', isCorrect: true },
      { id: 'o2', text: '$m = 2$', isCorrect: false },
      { id: 'o3', text: '$m = -3$', isCorrect: false },
      { id: 'o4', text: '$m = 4$', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: 'Hai đường thẳng $y = ax + b$ và $y = a\'x + b\'$ song song khi $a = a\'$ và $b \\ne b\'$. Ta có $2m - 4 = 2 \\implies 2m = 6 \\implies m = 3$.',
    textbookRef: 'Toán 8 KNTT - Bài 28: Vị trí tương đối của hai đường thẳng',
  },

  // LỚP 7
  {
    id: 'spq-7-1',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương I: Số hữu tỉ',
    lesson: 'Bài 3: Luỹ thừa của một số hữu tỉ',
    prompt: 'Kết quả của phép tính $(-0{,}5)^3$ bằng:',
    options: [
      { id: 'o1', text: '$-0{,}125$', isCorrect: true },
      { id: 'o2', text: '$0{,}125$', isCorrect: false },
      { id: 'o3', text: '$-0{,}25$', isCorrect: false },
      { id: 'o4', text: '$0{,}25$', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: '$(-0{,}5)^3 = (-0{,}5) \\times (-0{,}5) \\times (-0{,}5) = -0{,}125$ (luỹ thừa bậc lẻ của số âm mang dấu âm).',
    textbookRef: 'Toán 7 KNTT - Bài 3: Luỹ thừa số hữu tỉ',
  },
  {
    id: 'spq-7-2',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương IV: Tam giác bằng nhau',
    lesson: 'Bài 12: Tổng ba góc trong một tam giác',
    prompt: 'Cho $\\Delta ABC$ vuông tại $A$ có $\\widehat{B} = 35^\\circ$. Số đo của góc $\\widehat{C}$ là:',
    options: [
      { id: 'o1', text: '$55^\\circ$', isCorrect: true },
      { id: 'o2', text: '$45^\\circ$', isCorrect: false },
      { id: 'o3', text: '$65^\\circ$', isCorrect: false },
      { id: 'o4', text: '$35^\\circ$', isCorrect: false },
    ],
    timeSecs: 15,
    points: 100,
    explanation: 'Trong tam giác vuông, hai góc nhọn phụ nhau: $\\widehat{C} = 90^\\circ - 35^\\circ = 55^\\circ$.',
    textbookRef: 'Toán 7 KNTT - Bài 12: Tổng các góc của tam giác',
  },

  // LỚP 6
  {
    id: 'spq-6-1',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương II: Tính chia hết',
    lesson: 'Bài 9: Dấu hiệu chia hết',
    prompt: 'Số nào sau đây vừa chia hết cho 2, vừa chia hết cho 5 và vừa chia hết cho 9?',
    options: [
      { id: 'o1', text: '$270$', isCorrect: true },
      { id: 'o2', text: '$250$', isCorrect: false },
      { id: 'o3', text: '$195$', isCorrect: false },
      { id: 'o4', text: '$360$ (đúng nhưng chọn câu)', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: 'Số chia hết cho cả 2 và 5 phải có chữ số tận cùng là 0. Số 270 có tổng các chữ số là 2 + 7 + 0 = 9 nên chia hết cho 9.',
    textbookRef: 'Toán 6 KNTT - Bài 9: Dấu hiệu chia hết cho 2, 3, 5, 9',
  },
  {
    id: 'spq-6-2',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương III: Số nguyên',
    lesson: 'Bài 15: Quy tắc dấu ngoặc',
    prompt: 'Tính giá trị biểu thức: $-(25 - 40) + (-15)$:',
    options: [
      { id: 'o1', text: '$0$', isCorrect: true },
      { id: 'o2', text: '$30$', isCorrect: false },
      { id: 'o3', text: '$-30$', isCorrect: false },
      { id: 'o4', text: '$-10$', isCorrect: false },
    ],
    timeSecs: 20,
    points: 100,
    explanation: '$25 - 40 = -15$. Ta có $-(-15) + (-15) = 15 - 15 = 0$.',
    textbookRef: 'Toán 6 KNTT - Bài 15: Quy tắc dấu ngoặc',
  },
];
