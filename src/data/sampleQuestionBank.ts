import { QuestionBankEntry } from '../types/exam';

/**
 * Ngân hàng câu hỏi mẫu Toán THCS chuẩn Bộ sách giáo khoa
 * "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - MỚI NHẤT)
 * Toàn bộ câu hỏi được phân loại chính xác theo từng Khối lớp, Chương và Bài học.
 */
export const initialQuestionBank: QuestionBankEntry[] = [
  // --- LỚP 9: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG ---
  {
    id: 'qb-01',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương III: Căn bậc hai và căn bậc ba',
    lesson: 'Bài 7: Căn bậc hai và căn thức bậc hai',
    prompt: 'Giá trị của biểu thức $P = \\sqrt{(2 - \\sqrt{5})^2} + \\sqrt{5}$ bằng:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$2$' },
      { label: 'B', text: '$2\\sqrt{5} - 2$' },
      { label: 'C', text: '$-2$' },
      { label: 'D', text: '$4$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Ta có $\\sqrt{(2 - \\sqrt{5})^2} = |2 - \\sqrt{5}| = \\sqrt{5} - 2$ (do $2 < \\sqrt{5}$). Do đó $P = \\sqrt{5} - 2 + \\sqrt{5} = 2\\sqrt{5} - 2$. (Sách Toán 9 KNTT - Bài 7: Hằng đẳng thức $\\sqrt{A^2} = |A|$).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-02',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương I: Phương trình và hệ hai phương trình bậc nhất hai ẩn',
    lesson: 'Bài 2: Giải hệ hai phương trình bậc nhất hai ẩn',
    prompt: 'Nghiệm $(x; y)$ của hệ phương trình $\\begin{cases} 2x + y = 5 \\\\ x - y = 1 \\end{cases}$ là:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$(2; 1)$' },
      { label: 'B', text: '$(1; 2)$' },
      { label: 'C', text: '$(3; -1)$' },
      { label: 'D', text: '$(0; 5)$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Cộng từng vế hai phương trình: $3x = 6 \\implies x = 2$. Thay $x = 2$ vào $x - y = 1 \\implies 2 - y = 1 \\implies y = 1$. Vậy hệ có nghiệm duy nhất $(2; 1)$. (Sách Toán 9 KNTT - Bài 2: Phương pháp cộng đại số).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-03',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương IV: Hệ thức lượng trong tam giác vuông',
    lesson: 'Bài 12: Một số hệ thức giữa cạnh, góc trong tam giác vuông và ứng dụng',
    prompt: 'Cho tam giác $ABC$ vuông tại $A$, đường cao $AH$. Biết $AB = 6\\text{ cm}$, $AC = 8\\text{ cm}$. Độ dài đường cao $AH$ bằng:',
    points: 1.5,
    level: 'Vận dụng',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$4{,}8\\text{ cm}$' },
      { label: 'B', text: '$5\\text{ cm}$' },
      { label: 'C', text: '$4\\text{ cm}$' },
      { label: 'D', text: '$5{,}2\\text{ cm}$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Cạnh huyền $BC = \\sqrt{AB^2 + AC^2} = \\sqrt{6^2 + 8^2} = 10\\text{ cm}$. Áp dụng hệ thức lượng $AH \\cdot BC = AB \\cdot AC \\implies AH = \\frac{6 \\times 8}{10} = 4{,}8\\text{ cm}$. (Sách Toán 9 KNTT - Bài 12: Hệ thức lượng).',
    illustration: {
      type: 'geometry',
      geometryConfig: {
        type: 'right_triangle',
        title: 'Tam giác ABC vuông tại A có đường cao AH',
        labels: { A: 'A', B: 'B', C: 'C', H: 'H' },
        notes: 'AB = 6cm, AC = 8cm'
      },
      caption: 'Tam giác ABC vuông tại A với đường cao AH'
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-04',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương VI: Hàm số y = ax² (a ≠ 0). Phương trình bậc hai một ẩn',
    lesson: 'Bài 18: Hàm số y = ax² (a ≠ 0)',
    prompt: 'Cho parabol $(P): y = x^2$ và đường thẳng $(d): y = 2x + 3$. Tọa độ các giao điểm của $(P)$ và $(d)$ là:',
    points: 2.0,
    level: 'Vận dụng cao',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$M(-1; 1)$ và $N(3; 9)$' },
      { label: 'B', text: '$M(1; 1)$ và $N(-3; 9)$' },
      { label: 'C', text: '$M(-1; -1)$ và $N(3; -9)$' },
      { label: 'D', text: '$M(2; 4)$ và $N(-1; 1)$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Phương trình hoành độ giao điểm: $x^2 = 2x + 3 \\iff x^2 - 2x - 3 = 0$. Có $a - b + c = 1 - (-2) - 3 = 0 \\implies x_1 = -1; x_2 = 3$. Với $x = -1 \\implies y = 1$; với $x = 3 \\implies y = 9$. (Sách Toán 9 KNTT - Bài 18 & 19).',
    illustration: {
      type: 'graph',
      graphConfig: {
        type: 'system',
        a: 1,
        lineA: 2,
        lineB: 3,
        title: 'Tương giao Parabol y = x^2 và đường thẳng y = 2x + 3',
        showGrid: true,
        highlightPoints: [
          { x: -1, y: 1, label: 'M(-1;1)' },
          { x: 3, y: 9, label: 'N(3;9)' }
        ]
      },
      caption: 'Tương giao giữa parabol (P): y = x^2 và đường thẳng (d): y = 2x + 3'
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-09',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương IX: Đường tròn ngoại tiếp và đường tròn nội tiếp',
    lesson: 'Bài 29: Tứ giác nội tiếp',
    prompt: 'Cho tứ giác $ABCD$ nội tiếp đường tròn $(O)$. Biết $\\widehat{A} = 75^\\circ$. Số đo góc đối diện $\\widehat{C}$ bằng:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$105^\\circ$' },
      { label: 'B', text: '$115^\\circ$' },
      { label: 'C', text: '$75^\\circ$' },
      { label: 'D', text: '$90^\\circ$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Theo tính chất tứ giác nội tiếp: tổng hai góc đối nhau bằng $180^\\circ$. Do đó $\\widehat{C} = 180^\\circ - 75^\\circ = 105^\\circ$. (Sách Toán 9 KNTT - Bài 29: Tứ giác nội tiếp).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 8: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG ---
  {
    id: 'qb-05',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương II: Hằng đẳng thức đáng nhớ và ứng dụng',
    lesson: 'Bài 6: Hiệu hai bình phương. Bình phương của một tổng hay một hiệu',
    prompt: 'Rút gọn biểu thức $A = (2x + 3)^2 - (2x - 3)^2$ ta được kết quả:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$24x$' },
      { label: 'B', text: '$12x$' },
      { label: 'C', text: '$8x^2 + 18$' },
      { label: 'D', text: '$0$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Áp dụng $a^2 - b^2 = (a - b)(a + b)$: $A = [(2x+3) - (2x-3)][(2x+3) + (2x-3)] = 6 \\cdot 4x = 24x$. (Sách Toán 8 KNTT - Bài 6: Hằng đẳng thức).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-06',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương IV: Định lí Thalès',
    lesson: 'Bài 15: Định lí Thalès trong tam giác',
    prompt: 'Cho tam giác $ABC$, đường thẳng $d \\parallel BC$ cắt $AB, AC$ lần lượt tại $D, E$. Biết $AD = 4\\text{ cm}, DB = 2\\text{ cm}, AE = 6\\text{ cm}$. Độ dài đoạn $EC$ bằng:',
    points: 1.5,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$3\\text{ cm}$' },
      { label: 'B', text: '$4\\text{ cm}$' },
      { label: 'C', text: '$2\\text{ cm}$' },
      { label: 'D', text: '$5\\text{ cm}$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Theo định lý Thalès trong tam giác $ABC$ có $DE \\parallel BC$: $\\frac{AD}{DB} = \\frac{AE}{EC} \\implies \\frac{4}{2} = \\frac{6}{EC} \\implies EC = 3\\text{ cm}$. (Sách Toán 8 KNTT - Bài 15: Định lí Thalès trong tam giác).',
    illustration: {
      type: 'geometry',
      geometryConfig: {
        type: 'thales_triangle',
        title: 'Đoạn thẳng DE song song BC',
        labels: { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E' },
        notes: 'DE // BC'
      },
      caption: 'Đoạn thẳng DE song song với cạnh BC trong tam giác ABC'
    },
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-10',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương VII: Phương trình bậc nhất và hàm số bậc nhất',
    lesson: 'Bài 28: Hàm số bậc nhất y = ax + b (a ≠ 0)',
    prompt: 'Cho đường thẳng $(d): y = 2x - 4$. Giao điểm của $(d)$ với trục hoành $Ox$ và trục tung $Oy$ lần lượt là:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$A(2; 0)$ và $B(0; -4)$' },
      { label: 'B', text: '$A(-2; 0)$ và $B(0; 4)$' },
      { label: 'C', text: '$A(0; 2)$ và $B(-4; 0)$' },
      { label: 'D', text: '$A(4; 0)$ và $B(0; 2)$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Cho $y = 0 \\implies 2x - 4 = 0 \\implies x = 2 \\implies A(2; 0)$. Cho $x = 0 \\implies y = -4 \\implies B(0; -4)$. (Sách Toán 8 KNTT - Bài 28: Đồ thị hàm số bậc nhất).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 7: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG ---
  {
    id: 'qb-07',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương IV: Tam giác bằng nhau',
    lesson: 'Bài 12: Tổng các góc trong một tam giác',
    prompt: 'Cho $\\Delta ABC = \\Delta DEF$. Biết $\\widehat{A} = 65^\\circ$ và $\\widehat{E} = 45^\\circ$. Số đo góc $\\widehat{C}$ là:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$70^\\circ$' },
      { label: 'B', text: '$65^\\circ$' },
      { label: 'C', text: '$45^\\circ$' },
      { label: 'D', text: '$80^\\circ$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Vì $\\Delta ABC = \\Delta DEF \\implies \\widehat{B} = \\widehat{E} = 45^\\circ$. Trong $\\Delta ABC$: $\\widehat{C} = 180^\\circ - (65^\\circ + 45^\\circ) = 70^\\circ$. (Sách Toán 7 KNTT - Bài 12: Tổng các góc trong tam giác).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-11',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương I: Số hữu tỉ',
    lesson: 'Bài 2: Cộng, trừ, nhân, chia số hữu tỉ',
    prompt: 'Giá trị của biểu thức $C = \\left(-\\frac{2}{3}\\right) + \\frac{5}{6}$ bằng:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$\\frac{1}{6}$' },
      { label: 'B', text: '$-\\frac{1}{6}$' },
      { label: 'C', text: '$\\frac{3}{6}$' },
      { label: 'D', text: '$\\frac{7}{6}$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Quy đồng mẫu số: $-\\frac{2}{3} + \\frac{5}{6} = -\\frac{4}{6} + \\frac{5}{6} = \\frac{1}{6}$. (Sách Toán 7 KNTT - Bài 2: Phép cộng số hữu tỉ).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 6: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG ---
  {
    id: 'qb-08',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương I: Tập hợp các số tự nhiên',
    lesson: 'Bài 7: Thứ tự thực hiện các phép tính',
    prompt: 'Tính giá trị biểu thức: $B = 2^3 \\cdot 5 - 3^2 + 10$ ta được:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$41$' },
      { label: 'B', text: '$31$' },
      { label: 'C', text: '$21$' },
      { label: 'D', text: '$51$' }
    ],
    correctOptionIndex: 0,
    explanation: '$B = 8 \\cdot 5 - 9 + 10 = 40 - 9 + 10 = 41$. (Sách Toán 6 KNTT - Bài 7: Thứ tự thực hiện phép tính).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-12',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương II: Tính chia hết trong tập hợp các số tự nhiên',
    lesson: 'Bài 11: Ước chung. Ước chung lớn nhất',
    prompt: 'Ước chung lớn nhất của $24$ và $36$ là:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$12$' },
      { label: 'B', text: '$6$' },
      { label: 'C', text: '$24$' },
      { label: 'D', text: '$72$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Phân tích ra thừa số nguyên tố: $24 = 2^3 \\cdot 3$ và $36 = 2^2 \\cdot 3^2$. Do đó $\\text{ƯCLN}(24, 36) = 2^2 \\cdot 3 = 12$. (Sách Toán 6 KNTT - Bài 11: Ước chung lớn nhất).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-06-13',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương III: Số nguyên',
    lesson: 'Bài 14: Phép cộng và phép trừ số nguyên',
    prompt: 'Tính giá trị của biểu thức $M = (-18) + 25 - (-10)$:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$17$' },
      { label: 'B', text: '$-3$' },
      { label: 'C', text: '$-17$' },
      { label: 'D', text: '$33$' }
    ],
    correctOptionIndex: 0,
    explanation: '$M = (-18) + 25 + 10 = 7 + 10 = 17$. (Sách Toán 6 KNTT - Bài 14: Phép trừ số nguyên $a - (-b) = a + b$).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-06-14',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương IV: Một số hình phẳng trong thực tiễn',
    lesson: 'Bài 19: Hình chữ nhật. Hình thoi. Hình bình hành. Hình thang cân',
    prompt: 'Một mảnh bìa hình thoi có độ dài hai đường chéo lần lượt là $8\\text{ cm}$ và $10\\text{ cm}$. Diện tích của mảnh bìa hình thoi đó là:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$40\\text{ cm}^2$' },
      { label: 'B', text: '$80\\text{ cm}^2$' },
      { label: 'C', text: '$36\\text{ cm}^2$' },
      { label: 'D', text: '$20\\text{ cm}^2$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Diện tích hình thoi có hai đường chéo $d_1, d_2$ là $S = \\frac{1}{2} d_1 d_2 = \\frac{1}{2} \\cdot 8 \\cdot 10 = 40\\text{ cm}^2$. (Sách Toán 6 KNTT - Bài 19: Diện tích hình thoi).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-06-15',
    gradeLevel: 'Lớp 6',
    chapter: 'Chương VI: Phân số',
    lesson: 'Bài 25: Phép cộng và phép trừ phân số',
    prompt: 'Kết quả của phép tính $\\frac{-5}{12} + \\frac{3}{8}$ bằng:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$-\\frac{1}{24}$' },
      { label: 'B', text: '$\\frac{1}{24}$' },
      { label: 'C', text: '$-\\frac{2}{20}$' },
      { label: 'D', text: '$-\\frac{1}{12}$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Quy đồng mẫu số chung là $24$: $\\frac{-5}{12} = \\frac{-10}{24}$ và $\\frac{3}{8} = \\frac{9}{24}$. Do đó $\\frac{-10 + 9}{24} = -\\frac{1}{24}$. (Sách Toán 6 KNTT - Bài 25).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 7: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG (BỔ SUNG) ---
  {
    id: 'qb-07-13',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương II: Số thực',
    lesson: 'Bài 6: Số vô tỉ. Căn bậc hai số học',
    prompt: 'Căn bậc hai số học của số $49$ là:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$7$' },
      { label: 'B', text: '$-7$' },
      { label: 'C', text: '$\\pm 7$' },
      { label: 'D', text: '$2401$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Theo định nghĩa, căn bậc hai số học của $a \\ge 0$ là số không âm $x$ sao cho $x^2 = a$. Căn bậc hai số học của $49$ là $\\sqrt{49} = 7$. (Sách Toán 7 KNTT - Bài 6).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-07-14',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương III: Góc và hai đường thẳng song song',
    lesson: 'Bài 9: Hai đường thẳng song song và dấu hiệu nhận biết',
    prompt: 'Nếu đường thẳng $c$ cắt hai đường thẳng phân biệt $a$ và $b$ thỏa mãn có một cặp góc so le trong bằng nhau thì:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$a \\parallel b$' },
      { label: 'B', text: '$a \\perp b$' },
      { label: 'C', text: '$a$ cắt $b$' },
      { label: 'D', text: '$a$ trùng với $b$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Dấu hiệu nhận biết hai đường thẳng song song: Nếu một đường thẳng cắt hai đường thẳng và trong các góc tạo thành có một cặp góc so le trong bằng nhau thì hai đường thẳng đó song song. (Sách Toán 7 KNTT - Bài 9).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-07-15',
    gradeLevel: 'Lớp 7',
    chapter: 'Chương VII: Biểu thức đại số và đa thức một biến',
    lesson: 'Bài 26: Đa thức một biến',
    prompt: 'Cho đa thức $P(x) = 4x^3 - 2x^5 + 7x - 9 + 2x^5$. Bậc và hệ số cao nhất của đa thức $P(x)$ lần lượt là:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: 'Bậc $3$, hệ số cao nhất là $4$' },
      { label: 'B', text: 'Bậc $5$, hệ số cao nhất là $2$' },
      { label: 'C', text: 'Bậc $5$, hệ số cao nhất là $-2$' },
      { label: 'D', text: 'Bậc $3$, hệ số cao nhất là $7$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Thu gọn đa thức: $P(x) = (-2x^5 + 2x^5) + 4x^3 + 7x - 9 = 4x^3 + 7x - 9$. Bậc của $P(x)$ là số mũ cao nhất của biến ($3$), hệ số cao nhất tương ứng với $x^3$ là $4$. (Sách Toán 7 KNTT - Bài 26).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 8: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG (BỔ SUNG) ---
  {
    id: 'qb-08-13',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương I: Đa thức',
    lesson: 'Bài 3: Phép cộng và phép trừ đa thức',
    prompt: 'Thu gọn đa thức $M = (3x^2y - 2xy^2 + 5) + (2x^2y + 2xy^2 - 1)$ ta được:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$5x^2y + 4$' },
      { label: 'B', text: '$5x^2y - 4xy^2 + 4$' },
      { label: 'C', text: '$5x^2y + 4xy^2 + 6$' },
      { label: 'D', text: '$x^2y + 4$' }
    ],
    correctOptionIndex: 0,
    explanation: '$M = (3x^2y + 2x^2y) + (-2xy^2 + 2xy^2) + (5 - 1) = 5x^2y + 0 + 4 = 5x^2y + 4$. (Sách Toán 8 KNTT - Bài 3).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-08-14',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương III: Tứ giác',
    lesson: 'Bài 11: Hình bình hành',
    prompt: 'Khẳng định nào sau đây là SAI về tính chất của hình bình hành?',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: 'Hai đường chéo bằng nhau' },
      { label: 'B', text: 'Các cạnh đối bằng nhau' },
      { label: 'C', text: 'Các góc đối bằng nhau' },
      { label: 'D', text: 'Hai đường chéo cắt nhau tại trung điểm của mỗi đường' }
    ],
    correctOptionIndex: 0,
    explanation: 'Hình bình hành nói chung không có hai đường chéo bằng nhau; chỉ khi hình bình hành là hình chữ nhật thì hai đường chéo mới bằng nhau. (Sách Toán 8 KNTT - Bài 11: Hình bình hành).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-08-15',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương VI: Phân thức đại số',
    lesson: 'Bài 22: Tính chất cơ bản của phân thức đại số',
    prompt: 'Rút gọn phân thức $A = \\frac{x^2 - 4}{x^2 - 4x + 4}$ với $x \\ne 2$ ta được:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$\\frac{x + 2}{x - 2}$' },
      { label: 'B', text: '$\\frac{x - 2}{x + 2}$' },
      { label: 'C', text: '$\\frac{1}{-4x}$' },
      { label: 'D', text: '$x + 2$' }
    ],
    correctOptionIndex: 0,
    explanation: '$A = \\frac{(x - 2)(x + 2)}{(x - 2)^2} = \\frac{x + 2}{x - 2}$. (Sách Toán 8 KNTT - Bài 22: Rút gọn phân thức đại số).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-08-16',
    gradeLevel: 'Lớp 8',
    chapter: 'Chương IX: Tam giác đồng dạng',
    lesson: 'Bài 34: Ba trường hợp đồng dạng của hai tam giác',
    prompt: 'Nếu tam giác $ABC$ có $AB = 3\\text{ cm}, AC = 6\\text{ cm}, \\widehat{A} = 60^\\circ$ và tam giác $MNP$ có $MN = 6\\text{ cm}, MP = 12\\text{ cm}, \\widehat{M} = 60^\\circ$ thì:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$\\Delta ABC \\backsim \\Delta MNP$ (c-g-c)' },
      { label: 'B', text: '$\\Delta ABC = \\Delta MNP$' },
      { label: 'C', text: '$\\Delta ABC \\backsim \\Delta MPN$ (c-c-c)' },
      { label: 'D', text: 'Hai tam giác không đồng dạng' }
    ],
    correctOptionIndex: 0,
    explanation: 'Có $\\frac{AB}{MN} = \\frac{3}{6} = \\frac{1}{2}$, $\\frac{AC}{MP} = \\frac{6}{12} = \\frac{1}{2}$ và $\\widehat{A} = \\widehat{M} = 60^\\circ$. Vậy $\\Delta ABC \\backsim \\Delta MNP$ theo trường hợp cạnh-góc-cạnh (c-g-c). (Sách Toán 8 KNTT - Bài 34).',
    createdAt: new Date().toISOString()
  },

  // --- LỚP 9: KẾT NỐI TRI THỨC VỚI CUỘC SỐNG (BỔ SUNG) ---
  {
    id: 'qb-09-13',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương II: Phương trình và bất phương trình bậc nhất một ẩn',
    lesson: 'Bài 4: Phương trình quy về phương trình bậc nhất một ẩn',
    prompt: 'Tập nghiệm của phương trình $(2x - 6)(x + 4) = 0$ là:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$S = \\{3; -4\\}$' },
      { label: 'B', text: '$S = \\{-3; 4\\}$' },
      { label: 'C', text: '$S = \\{3; 4\\}$' },
      { label: 'D', text: '$S = \\{-3; -4\\}$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Phương trình tích: $2x - 6 = 0 \\iff x = 3$ hoặc $x + 4 = 0 \\iff x = -4$. Vậy $S = \\{3; -4\\}$. (Sách Toán 9 KNTT - Bài 4).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-09-14',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương V: Đường tròn',
    lesson: 'Bài 14: Cung và dây của một đường tròn',
    prompt: 'Trong một đường tròn, đường kính vuông góc với một dây thì:',
    points: 1.0,
    level: 'Nhận biết',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: 'Đi qua trung điểm của dây đó và đi qua điểm chính giữa của cung bị căng' },
      { label: 'B', text: 'Song song với dây đó' },
      { label: 'C', text: 'Bằng một nửa độ dài dây đó' },
      { label: 'D', text: 'Có độ dài gấp đôi dây đó' }
    ],
    correctOptionIndex: 0,
    explanation: 'Định lí cơ bản: Trong một đường tròn, đường kính vuông góc với một dây thì đi qua trung điểm của dây ấy. (Sách Toán 9 KNTT - Bài 14).',
    createdAt: new Date().toISOString()
  },
  {
    id: 'qb-09-15',
    gradeLevel: 'Lớp 9',
    chapter: 'Chương VI: Hàm số y = ax² (a ≠ 0). Phương trình bậc hai một ẩn',
    lesson: 'Bài 20: Định lí Viète',
    prompt: 'Gọi $x_1, x_2$ là hai nghiệm của phương trình $2x^2 - 7x + 3 = 0$. Giá trị của biểu thức $T = x_1 + x_2 + x_1 x_2$ là:',
    points: 1.0,
    level: 'Thông hiểu',
    type: 'trac_nghiem',
    options: [
      { label: 'A', text: '$5$' },
      { label: 'B', text: '$\\frac{7}{2}$' },
      { label: 'C', text: '$\\frac{3}{2}$' },
      { label: 'D', text: '$-2$' }
    ],
    correctOptionIndex: 0,
    explanation: 'Theo định lí Viète: $x_1 + x_2 = -\\frac{b}{a} = \\frac{7}{2}$ và $x_1 x_2 = \\frac{c}{a} = \\frac{3}{2}$. Do đó $T = \\frac{7}{2} + \\frac{3}{2} = \\frac{10}{2} = 5$. (Sách Toán 9 KNTT - Bài 20: Định lí Viète).',
    createdAt: new Date().toISOString()
  }
];
