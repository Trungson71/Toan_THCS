import { Exam } from '../types/exam';

export const initialExams: Exam[] = [
  {
    id: 'exam-01',
    title: 'Kiểm tra 1 tiết - Đại số & Hình học 9 (Chương III & IV)',
    gradeLevel: 'Lớp 9',
    classId: 'class-9a1',
    className: '9A1',
    subject: 'Toán học',
    durationMinutes: 45,
    totalScore: 10.0,
    createdAt: '2026-10-10',
    status: 'active',
    examContentText: `ĐỀ KIỂM TRA ĐẠI SỐ & HÌNH HỌC 9
Thời gian làm bài: 45 phút

Câu 1 (2.5 điểm): Rút gọn biểu thức P = [(√x + 1)/(√x - 1) - (√x - 1)/(√x + 1)] : (4√x / (x - 1)) với x > 0 và x ≠ 1. Tính giá trị của P khi x = 4.
Câu 2 (2.0 điểm): Giải hệ phương trình:
    { 2x + y = 5
    { 3x - 2y = 4
Câu 3 (2.0 điểm): Một đội xe dự định điều một số xe cùng loại để chuyển 70 tấn hàng. Thực tế có 15 xe gồm hai loại A (chở 4 tấn) và B (chở 6 tấn). Tính số xe mỗi loại biết tổng số hàng chở vừa hết 70 tấn.
Câu 4 (3.5 điểm): Cho đường tròn (O; R) và điểm A nằm ngoài đường tròn. Từ A kẻ hai tiếp tuyến AB, AC với đường tròn (B, C là hai tiếp điểm).
  a) Chứng minh tứ giác ABOC nội tiếp (1.5 điểm).
  b) Đoạn OA cắt BC tại H. Chứng minh OA vuông góc với BC tại H (1.0 điểm).
  c) Kẻ cát tuyến ADE không đi qua O. Chứng minh AD.AE = AH.AO (1.0 điểm).`,
    rubric: [
      {
        id: 'q1',
        label: 'Câu 1 (2.5đ): Rút gọn biểu thức & tính giá trị',
        type: 'tu_luan',
        maxScore: 2.5,
        steps: [
          { stepIndex: 1, content: 'ĐKXĐ: x > 0 và x ≠ 1', points: 0.25 },
          { stepIndex: 2, content: 'Quy đồng tử số ngoặc thứ nhất: (√x+1)² - (√x-1)² = 4√x', points: 1.0 },
          { stepIndex: 3, content: 'Thực hiện phép chia nhân nghịch đảo: (4√x / (x-1)) * ((x-1) / 4√x) = 1', points: 0.75 },
          { stepIndex: 4, content: 'Khi x = 4 (thỏa mãn ĐK), giá trị P = 1', points: 0.5 },
        ],
        equivalentMethods: ['Có thể trục căn thức trước hoặc biến đổi hiệu hai bình phương'],
        commonMistakes: [
          'Quên đối chiếu ĐKXĐ trước khi kết luận (trừ 0.25đ)',
          'Sai dấu khi khai triển hằng đẳng thức (√x-1)² (trừ 0.5đ)',
        ],
      },
      {
        id: 'q2',
        label: 'Câu 2 (2.0đ): Giải hệ phương trình bậc nhất hai ẩn',
        type: 'tu_luan',
        maxScore: 2.0,
        steps: [
          { stepIndex: 1, content: 'Biến đổi đưa về một ẩn (phương pháp cộng đại số hoặc thế)', points: 0.75 },
          { stepIndex: 2, content: 'Tìm được nghiệm x = 2', points: 0.5 },
          { stepIndex: 3, content: 'Thay x = 2 tìm được y = 1', points: 0.5 },
          { stepIndex: 4, content: 'Kết luận tập nghiệm (x; y) = (2; 1)', points: 0.25 },
        ],
        equivalentMethods: [
          'Chấp nhận phương pháp thế: từ PT(1) rút y = 5 - 2x thế vào PT(2)',
          'Chấp nhận phương pháp cộng đại số: nhân 2 vào PT(1) được 4x + 2y = 10 rồi cộng',
        ],
        commonMistakes: [
          'Sai dấu khi trừ hai phương trình (trừ 0.5đ bước đó, bước sau không trừ lặp)',
          'Không kết luận nghiệm của hệ (trừ 0.25đ)',
        ],
      },
      {
        id: 'q3',
        label: 'Câu 3 (2.0đ): Bài toán thực tế lập hệ phương trình',
        type: 'tu_luan',
        maxScore: 2.0,
        steps: [
          { stepIndex: 1, content: 'Gọi ẩn x, y là số xe loại A và B, đặt điều kiện x, y ∈ N*, x, y < 15', points: 0.5 },
          { stepIndex: 2, content: 'Lập được hệ phương trình: x + y = 15 và 4x + 6y = 70', points: 0.75 },
          { stepIndex: 3, content: 'Giải hệ tìm được x = 10, y = 5', points: 0.5 },
          { stepIndex: 4, content: 'Đối chiếu điều kiện và kết luận: 10 xe loại A và 5 xe loại B', points: 0.25 },
        ],
        equivalentMethods: ['Có thể giải bằng cách lập một phương trình ẩn x (số xe loại B là 15 - x)'],
        commonMistakes: ['Thiếu điều kiện ẩn hoặc thiếu đơn vị (xe) (trừ 0.25đ)'],
      },
      {
        id: 'q4',
        label: 'Câu 4 (3.5đ): Hình học - Tiếp tuyến và tứ giác nội tiếp',
        type: 'tu_luan',
        maxScore: 3.5,
        steps: [
          { stepIndex: 1, content: 'Vẽ hình đúng đến câu a, có đánh dấu tiếp tuyến vuông góc', points: 0.5 },
          { stepIndex: 2, content: 'Câu a: Chứng minh ∠ABO = ∠ACO = 90° => ∠ABO + ∠ACO = 180° => tứ giác ABOC nội tiếp', points: 1.0 },
          { stepIndex: 3, content: 'Câu b: AB = AC (t/c tiếp tuyến), OB = OC = R => OA là đường trung trực của BC => OA ⊥ BC tại H', points: 1.0 },
          { stepIndex: 4, content: 'Câu c: Chứng minh tam giác đồng dạng ABD và AEB => AD.AE = AB²; tam giác vuông ABO có AB² = AH.AO => AD.AE = AH.AO', points: 1.0 },
        ],
        equivalentMethods: ['Câu b có thể chứng minh qua tam giác cân ABC có phân giác AO'],
        commonMistakes: [
          'Vẽ hình sai điểm hoặc thiếu ký hiệu vuông góc (trừ 0.5đ)',
          'Lập luận câu c ngộ nhận tỉ số khi chưa chứng minh tam giác đồng dạng (trừ 0.5đ)',
        ],
      },
    ],
  },
  {
    id: 'exam-02',
    title: 'Kiểm tra Giữa kỳ II - Trắc nghiệm Khách quan Toán 8',
    gradeLevel: 'Lớp 8',
    classId: 'class-8b1',
    className: '8B1',
    subject: 'Toán học',
    durationMinutes: 45,
    totalScore: 10.0,
    createdAt: '2026-10-12',
    status: 'active',
    examContentText: `ĐỀ KIỂM TRA TRẮC NGHIỆM KHÁCH QUAN TOÁN 8 (10 CÂU - MỖI CÂU 1.0 ĐIỂM)
Đáp án chuẩn:
Câu 1: A | Câu 2: C | Câu 3: B | Câu 4: D | Câu 5: A
Câu 6: B | Câu 7: C | Câu 8: A | Câu 9: D | Câu 10: B`,
    rubric: [
      {
        id: 'tn-1',
        label: 'Câu 1-10: Trắc nghiệm khách quan (Mỗi câu 1.0 điểm)',
        type: 'trac_nghiem',
        maxScore: 10.0,
        steps: [
          { stepIndex: 1, content: 'Đáp án: 1-A, 2-C, 3-B, 4-D, 5-A, 6-B, 7-C, 8-A, 9-D, 10-B', points: 10.0 }
        ],
        equivalentMethods: [],
        commonMistakes: ['Tô mờ hoặc khoanh 2 đáp án (0 điểm câu đó)'],
      }
    ]
  }
];
