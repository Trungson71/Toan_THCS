/**
 * THCS Mathematics Curriculum (Chương trình GDPT 2018 Môn Toán THCS)
 * BỘ SÁCH GIÁO KHOA: "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - MỚI NHẤT)
 * Toàn bộ Khối 6, 7, 8, 9 theo đúng tên chương, bài học, kiến thức trọng tâm của SGK hiện hành.
 */

export interface LessonItem {
  id: string;
  name: string;
  chapterId: string;
  description: string;
  keyConcepts: string[];
  suggestedQuestionTypes: ('trac_nghiem' | 'tu_luan' | 'ket_hop')[];
}

export interface ChapterItem {
  id: string;
  gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
  semester: 1 | 2;
  domain: 'Số học & Đại số' | 'Hình học & Đo lường' | 'Thống kê & Xác suất';
  title: string;
  description: string;
  lessons: LessonItem[];
}

export interface GradeCurriculum {
  gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
  textbook: string;
  publisher: string;
  title: string;
  description: string;
  chapters: ChapterItem[];
}

export const THCS_CURRICULUM: GradeCurriculum[] = [
  // =========================================================================
  // LỚP 6 - SÁCH "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM)
  // =========================================================================
  {
    gradeLevel: 'Lớp 6',
    textbook: 'Kết nối tri thức với cuộc sống',
    publisher: 'Nhà xuất bản Giáo dục Việt Nam',
    title: 'Toán 6 - Kết nối tri thức với cuộc sống (NXB GDVN)',
    description: 'Chương trình chuẩn GDPT 2018 gồm 9 chương: Tập hợp số tự nhiên, tính chia hết, số nguyên, hình phẳng thực tiễn, tính đối xứng, phân số, số thập phân, hình học cơ bản, dữ liệu và xác suất thực nghiệm.',
    chapters: [
      // --- TẬP 1 ---
      {
        id: 'kntt-6-c1',
        gradeLevel: 'Lớp 6',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương I: Tập hợp các số tự nhiên',
        description: 'Tập hợp, cách ghi số tự nhiên, thứ tự trong N, phép cộng, trừ, nhân, chia, lũy thừa và thứ tự thực hiện phép tính.',
        lessons: [
          {
            id: 'kntt-6-b1',
            chapterId: 'kntt-6-c1',
            name: 'Bài 1: Tập hợp',
            description: 'Khái niệm tập hợp, phần tử thuộc/không thuộc tập hợp, mô tả tập hợp bằng cách liệt kê hoặc nêu tính chất đặc trưng.',
            keyConcepts: ['Kí hiệu ∈, ∉', 'Tập hợp N và N*', 'Biểu diễn tập hợp', 'Số phần tử'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b2',
            chapterId: 'kntt-6-c1',
            name: 'Bài 2: Cách ghi số tự nhiên',
            description: 'Hệ thập phân, cấu tạo số tự nhiên, số La Mã.',
            keyConcepts: ['Chữ số La Mã', 'Giá trị chữ số theo vị trí', 'Hệ thập phân'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b3',
            chapterId: 'kntt-6-c1',
            name: 'Bài 3: Thứ tự trong tập hợp các số tự nhiên',
            description: 'So sánh hai số tự nhiên, biểu diễn số tự nhiên trên tia số.',
            keyConcepts: ['Kí hiệu <, >, ≤, ≥', 'Tia số', 'Số liền trước, số liền sau'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b4',
            chapterId: 'kntt-6-c1',
            name: 'Bài 4: Phép cộng và phép trừ số tự nhiên',
            description: 'Tính chất giao hoán, kết hợp, trừ hai số tự nhiên và tính nhẩm hợp lí.',
            keyConcepts: ['Giao hoán a + b = b + a', 'Kết hợp (a + b) + c', 'Tính toán hợp lí'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b5',
            chapterId: 'kntt-6-c1',
            name: 'Bài 5: Phép nhân và phép chia số tự nhiên',
            description: 'Nhân số tự nhiên, chia hết và chia có dư, tính chất phân phối của phép nhân đối với phép cộng.',
            keyConcepts: ['a . (b + c) = ab + ac', 'Phép chia có dư a = b.q + r (0 ≤ r < b)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b6',
            chapterId: 'kntt-6-c1',
            name: 'Bài 6: Luỹ thừa với số mũ tự nhiên',
            description: 'Khái niệm luỹ thừa a^n, nhân và chia hai luỹ thừa cùng cơ số.',
            keyConcepts: ['a^m . a^n = a^(m+n)', 'a^m : a^n = a^(m-n)', 'Quy ước a^0 = 1'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b7',
            chapterId: 'kntt-6-c1',
            name: 'Bài 7: Thứ tự thực hiện các phép tính',
            description: 'Thứ tự ưu tiên trong biểu thức không có ngoặc và có ngoặc (ngoặc tròn, vuông, nhọn).',
            keyConcepts: ['Luỹ thừa -> Nhân chia -> Cộng trừ', 'Ngoặc () -> [] -> {}'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-6-c2',
        gradeLevel: 'Lớp 6',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương II: Tính chia hết trong tập hợp các số tự nhiên',
        description: 'Quan hệ chia hết, dấu hiệu chia hết cho 2, 3, 5, 9, số nguyên tố, ước chung và bội chung.',
        lessons: [
          {
            id: 'kntt-6-b8',
            chapterId: 'kntt-6-c2',
            name: 'Bài 8: Quan hệ chia hết và tính chất',
            description: 'Khái niệm ước và bội, tính chất chia hết của một tổng/hiệu.',
            keyConcepts: ['Kí hiệu a ⋮ b', 'Tính chất chia hết của tổng: (a + b) ⋮ m'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b9',
            chapterId: 'kntt-6-c2',
            name: 'Bài 9: Dấu hiệu chia hết',
            description: 'Dấu hiệu nhận biết số chia hết cho 2, cho 5 (chữ số tận cùng) và cho 3, cho 9 (tổng các chữ số).',
            keyConcepts: ['Chia hết cho 2, 5', 'Chia hết cho 3, 9', 'Tìm chữ số thích hợp'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b10',
            chapterId: 'kntt-6-c2',
            name: 'Bài 10: Số nguyên tố',
            description: 'Số nguyên tố, hợp số, phân tích một số tự nhiên lớn hơn 1 ra thừa số nguyên tố.',
            keyConcepts: ['Số nguyên tố, hợp số', 'Phân tích ra thừa số nguyên tố bằng sơ đồ cột/cây'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b11',
            chapterId: 'kntt-6-c2',
            name: 'Bài 11: Ước chung. Ước chung lớn nhất',
            description: 'Tìm ước chung và ƯCLN qua phân tích ra thừa số nguyên tố, phân số tối giản.',
            keyConcepts: ['ƯCLN(a, b)', 'Hai số nguyên tố cùng nhau', 'Rút gọn phân số'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b12',
            chapterId: 'kntt-6-c2',
            name: 'Bài 12: Bội chung. Bội chung nhỏ nhất',
            description: 'Tìm bội chung và BCNN, quy đồng mẫu các phân số, giải bài toán thực tế.',
            keyConcepts: ['BCNN(a, b)', 'Quy đồng mẫu các phân số', 'Bài toán xếp hàng, chia nhóm'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-6-c3',
        gradeLevel: 'Lớp 6',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương III: Số nguyên',
        description: 'Tập hợp các số nguyên Z, biểu diễn trục số, số đối, cộng trừ nhân chia số nguyên, quy tắc dấu ngoặc.',
        lessons: [
          {
            id: 'kntt-6-b13',
            chapterId: 'kntt-6-c3',
            name: 'Bài 13: Tập hợp các số nguyên',
            description: 'Số nguyên âm trong thực tế (nhiệt độ, độ cao), trục số, so sánh hai số nguyên.',
            keyConcepts: ['Tập hợp Z = {..., -2, -1, 0, 1, 2, ...}', 'Trục số nguyên', 'Số đối'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b14',
            chapterId: 'kntt-6-c3',
            name: 'Bài 14: Phép cộng và phép trừ số nguyên',
            description: 'Quy tắc cộng hai số nguyên cùng dấu, khác dấu, phép trừ hai số nguyên.',
            keyConcepts: ['Cộng cùng dấu', 'Cộng khác dấu (lấy số lớn trừ số bé kèm dấu)', 'a - b = a + (-b)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b15',
            chapterId: 'kntt-6-c3',
            name: 'Bài 15: Quy tắc dấu ngoặc',
            description: 'Bỏ dấu ngoặc có dấu cộng hoặc dấu trừ đằng trước.',
            keyConcepts: ['Đổi dấu khi trước ngoặc là dấu trừ -(a - b + c) = -a + b - c'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b16',
            chapterId: 'kntt-6-c3',
            name: 'Bài 16: Phép nhân số nguyên',
            description: 'Nhân hai số nguyên cùng dấu, khác dấu, tính chất của phép nhân số nguyên.',
            keyConcepts: ['Nhân cùng dấu ra dương (+)', 'Nhân khác dấu ra âm (-)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b17',
            chapterId: 'kntt-6-c3',
            name: 'Bài 17: Phép chia hết. Ước và bội của một số nguyên',
            description: 'Quan hệ chia hết trong Z, tìm ước và bội của một số nguyên.',
            keyConcepts: ['Ước và bội nguyên', 'Tìm số nguyên x thỏa mãn chia hết'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-6-c4',
        gradeLevel: 'Lớp 6',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương IV: Một số hình phẳng trong thực tiễn',
        description: 'Tam giác đều, hình vuông, lục giác đều, hình chữ nhật, hình thoi, hình bình hành, hình thang cân, chu vi và diện tích.',
        lessons: [
          {
            id: 'kntt-6-b18',
            chapterId: 'kntt-6-c4',
            name: 'Bài 18: Tam giác đều. Hình vuông. Lục giác đều',
            description: 'Mô tả và nhận biết cạnh, góc, đường chéo của các hình phẳng đều.',
            keyConcepts: ['Tam giác đều 3 cạnh bằng nhau, 3 góc bằng nhau', 'Hình vuông', 'Lục giác đều'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b19',
            chapterId: 'kntt-6-c4',
            name: 'Bài 19: Hình chữ nhật. Hình thoi. Hình bình hành. Hình thang cân',
            description: 'Nhận biết đặc điểm cạnh, góc, đường chéo của các tứ giác đặc biệt.',
            keyConcepts: ['Cạnh đối song song và bằng nhau', 'Hai đường chéo cắt nhau tại trung điểm'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b20',
            chapterId: 'kntt-6-c4',
            name: 'Bài 20: Chu vi và diện tích của một số tứ giác đã học',
            description: 'Công thức tính chu vi và diện tích hình chữ nhật, vuông, thoi, bình hành, thang cân; bài toán thực tế.',
            keyConcepts: ['S_thoi = 1/2 . d1 . d2', 'S_hbh = a . h', 'S_thang = 1/2.(a + b).h'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-6-c5',
        gradeLevel: 'Lớp 6',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương V: Tính đối xứng của hình phẳng trong tự nhiên',
        description: 'Hình có trục đối xứng, hình có tâm đối xứng trong hình học và tự nhiên.',
        lessons: [
          {
            id: 'kntt-6-b21',
            chapterId: 'kntt-6-c5',
            name: 'Bài 21: Hình có trục đối xứng',
            description: 'Trục đối xứng của tam giác cân, hình chữ nhật, hình thoi, đường tròn và trong đời sống.',
            keyConcepts: ['Khái niệm trục đối xứng', 'Số trục đối xứng của các hình học'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b22',
            chapterId: 'kntt-6-c5',
            name: 'Bài 22: Hình có tâm đối xứng',
            description: 'Tâm đối xứng của hình bình hành, hình tròn, chữ cái và hình ảnh thực tế.',
            keyConcepts: ['Khái niệm tâm đối xứng', 'Hình vừa có trục vừa có tâm đối xứng'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
        ],
      },

      // --- TẬP 2 ---
      {
        id: 'kntt-6-c6',
        gradeLevel: 'Lớp 6',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VI: Phân số',
        description: 'Mở rộng khái niệm phân số, phân số bằng nhau, rút gọn, quy đồng, cộng trừ nhân chia phân số, hai bài toán về phân số.',
        lessons: [
          {
            id: 'kntt-6-b23',
            chapterId: 'kntt-6-c6',
            name: 'Bài 23: Mở rộng phân số. Phân số bằng nhau',
            description: 'Phân số a/b (a, b thuộc Z, b khác 0), điều kiện hai phân số bằng nhau a.d = b.c.',
            keyConcepts: ['Khái niệm phân số với tử mẫu nguyên', 'a/b = c/d <=> a.d = b.c'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b24',
            chapterId: 'kntt-6-c6',
            name: 'Bài 24: So sánh phân số. Hỗn số dương',
            description: 'Quy đồng mẫu số để so sánh phân số, phân số âm và dương, hỗn số.',
            keyConcepts: ['So sánh phân số', 'Chuyển đổi hỗn số sang phân số và ngược lại'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b25',
            chapterId: 'kntt-6-c6',
            name: 'Bài 25: Phép cộng và phép trừ phân số',
            description: 'Cộng trừ phân số cùng mẫu và khác mẫu, số đối của phân số, tính hợp lí.',
            keyConcepts: ['Quy đồng mẫu để cộng trừ', 'Tính chất giao hoán, kết hợp'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b26',
            chapterId: 'kntt-6-c6',
            name: 'Bài 26: Phép nhân và phép chia phân số',
            description: 'Nhân phân số, phân số nghịch đảo, chia hai phân số.',
            keyConcepts: ['a/b . c/d = (ac)/(bd)', 'Phân số nghịch đảo', 'Chia là nhân với nghịch đảo'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b27',
            chapterId: 'kntt-6-c6',
            name: 'Bài 27: Hai bài toán về phân số',
            description: 'Tìm giá trị phân số m/n của một số a, tìm một số biết giá trị phân số m/n của nó bằng b.',
            keyConcepts: ['Giá trị m/n của a: a . (m/n)', 'Tìm số: b : (m/n)', 'Ứng dụng toán thực tế'],
            suggestedQuestionTypes: ['tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-6-c7',
        gradeLevel: 'Lớp 6',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VII: Số thập phân',
        description: 'Số thập phân âm và dương, các phép tính với số thập phân, làm tròn, tỉ số và tỉ số phần trăm.',
        lessons: [
          {
            id: 'kntt-6-b28',
            chapterId: 'kntt-6-c7',
            name: 'Bài 28: Số thập phân',
            description: 'Phân số thập phân, số thập phân âm, so sánh hai số thập phân.',
            keyConcepts: ['Số thập phân âm', 'Thứ tự trong số thập phân'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b29',
            chapterId: 'kntt-6-c7',
            name: 'Bài 29: Tính toán với số thập phân',
            description: 'Cộng, trừ, nhân, chia số thập phân, quy tắc đặt dấu phẩy.',
            keyConcepts: ['Cộng trừ số thập phân', 'Nhân chia với 10, 100, 0.1, 0.01'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b30',
            chapterId: 'kntt-6-c7',
            name: 'Bài 30: Làm tròn và ước lượng',
            description: 'Quy tắc làm tròn số đến hàng chỉ định (hàng chục, phần mười, phần trăm), ước lượng kết quả.',
            keyConcepts: ['Quy tắc làm tròn (chữ số sau ≥ 5 hay < 5)', 'Ước lượng tính toán'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b31',
            chapterId: 'kntt-6-c7',
            name: 'Bài 31: Một số bài toán về tỉ số và tỉ số phần trăm',
            description: 'Tỉ số của hai số, tỉ số phần trăm, tính giá trị phần trăm của một số trong đời sống.',
            keyConcepts: ['Tỉ số phần trăm a/b . 100%', 'Bài toán lãi suất, giảm giá khuyến mãi'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-6-c8',
        gradeLevel: 'Lớp 6',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương VIII: Những hình hình học cơ bản',
        description: 'Điểm, đường thẳng, tia, đoạn thẳng, trung điểm, góc và số đo góc.',
        lessons: [
          {
            id: 'kntt-6-b32',
            chapterId: 'kntt-6-c8',
            name: 'Bài 32: Điểm và đường thẳng',
            description: 'Điểm thuộc/không thuộc đường thẳng, ba điểm thẳng hàng, hai đường thẳng cắt nhau, song song.',
            keyConcepts: ['Kí hiệu ∈, ∉', 'Ba điểm thẳng hàng', 'Vị trí tương đối của hai đường thẳng'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b33',
            chapterId: 'kntt-6-c8',
            name: 'Bài 33: Điểm nằm giữa hai điểm. Tia',
            description: 'Khái niệm điểm nằm giữa, khái niệm tia Ox, hai tia đối nhau.',
            keyConcepts: ['Điểm nằm giữa', 'Hai tia đối nhau chung gốc'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b34',
            chapterId: 'kntt-6-c8',
            name: 'Bài 34: Đoạn thẳng. Độ dài đoạn thẳng',
            description: 'Đoạn thẳng AB, đo độ dài đoạn thẳng, so sánh hai đoạn thẳng, khi nào AM + MB = AB.',
            keyConcepts: ['Đoạn thẳng AB', 'AM + MB = AB khi M nằm giữa A và B'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b35',
            chapterId: 'kntt-6-c8',
            name: 'Bài 35: Trung điểm của đoạn thẳng',
            description: 'Định nghĩa trung điểm, tính độ dài đoạn thẳng dựa vào trung điểm.',
            keyConcepts: ['M là trung điểm AB <=> MA = MB = AB / 2'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b36',
            chapterId: 'kntt-6-c8',
            name: 'Bài 36: Góc',
            description: 'Định nghĩa góc, đỉnh và cạnh của góc, điểm nằm trong góc.',
            keyConcepts: ['Kí hiệu góc', 'Đỉnh và hai cạnh của góc'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b37',
            chapterId: 'kntt-6-c8',
            name: 'Bài 37: Số đo góc',
            description: 'Đo góc bằng thước đo độ, góc nhọn, góc vuông, góc tù, góc bẹt.',
            keyConcepts: ['Góc nhọn (<90°), Vuông (90°), Tù (>90° và <180°), Bẹt (180°)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-6-c9',
        gradeLevel: 'Lớp 6',
        semester: 2,
        domain: 'Thống kê & Xác suất',
        title: 'Chương IX: Dữ liệu và xác suất thực nghiệm',
        description: 'Thu thập dữ liệu, biểu diễn qua bảng thống kê, biểu đồ tranh, biểu đồ cột, biểu đồ cột kép và xác suất thực nghiệm.',
        lessons: [
          {
            id: 'kntt-6-b38',
            chapterId: 'kntt-6-c9',
            name: 'Bài 38: Dữ liệu và thu thập dữ liệu',
            description: 'Dữ liệu là số (số liệu), dữ liệu không phải là số, phương pháp thu thập dữ liệu.',
            keyConcepts: ['Dữ liệu thống kê', 'Tính hợp lí của dữ liệu'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b39',
            chapterId: 'kntt-6-c9',
            name: 'Bài 39: Bảng thống kê và biểu đồ tranh',
            description: 'Đọc và hoàn thiện bảng thống kê, biểu đồ tranh với biểu tượng quy ước.',
            keyConcepts: ['Bảng số liệu', 'Biểu đồ tranh (mỗi biểu tượng ứng với k đối tượng)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-6-b40',
            chapterId: 'kntt-6-c9',
            name: 'Bài 40: Biểu đồ cột và Biểu đồ cột kép',
            description: 'Vẽ và đọc biểu đồ cột, biểu đồ cột kép so sánh hai tập dữ liệu.',
            keyConcepts: ['Biểu đồ cột', 'Biểu đồ cột kép so sánh', 'Phân tích xu hướng'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-6-b41',
            chapterId: 'kntt-6-c9',
            name: 'Bài 41: Kết quả có thể và sự kiện trong trò chơi, thí nghiệm',
            description: 'Các kết quả có thể xảy ra khi tung đồng xu, gieo xúc xắc, rút thẻ.',
            keyConcepts: ['Không gian kết quả', 'Sự kiện chắc chắn, không thể, có thể'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-6-b42',
            chapterId: 'kntt-6-c9',
            name: 'Bài 42: Xác suất thực nghiệm',
            description: 'Tính xác suất thực nghiệm của một sự kiện sau n lần thực hiện phép thử.',
            keyConcepts: ['P_thực_nghiệm = (số lần sự kiện xảy ra) / (tổng số lần thử)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LỚP 7 - SÁCH "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM)
  // =========================================================================
  {
    gradeLevel: 'Lớp 7',
    textbook: 'Kết nối tri thức với cuộc sống',
    publisher: 'Nhà xuất bản Giáo dục Việt Nam',
    title: 'Toán 7 - Kết nối tri thức với cuộc sống (NXB GDVN)',
    description: 'Chương trình chuẩn gồm 10 chương: Số hữu tỉ, số thực, góc và hai đường thẳng song song, tam giác bằng nhau, thu thập dữ liệu, tỉ lệ thức, đa thức một biến, xác suất biến cố, quan hệ trong tam giác, hình khối.',
    chapters: [
      // --- TẬP 1 ---
      {
        id: 'kntt-7-c1',
        gradeLevel: 'Lớp 7',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương I: Số hữu tỉ',
        description: 'Tập hợp các số hữu tỉ, cộng trừ nhân chia số hữu tỉ, luỹ thừa với số mũ tự nhiên, thứ tự thực hiện phép tính và quy tắc chuyển vế.',
        lessons: [
          {
            id: 'kntt-7-b1',
            chapterId: 'kntt-7-c1',
            name: 'Bài 1: Tập hợp các số hữu tỉ',
            description: 'Định nghĩa số hữu tỉ a/b, biểu diễn trên trục số, số đối.',
            keyConcepts: ['Tập hợp Q', 'Số đối của số hữu tỉ', 'Biểu diễn trên trục số'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b2',
            chapterId: 'kntt-7-c1',
            name: 'Bài 2: Cộng, trừ, nhân, chia số hữu tỉ',
            description: 'Quy tắc cộng, trừ, nhân, chia số hữu tỉ; tính chất giao hoán, kết hợp, phân phối.',
            keyConcepts: ['Phép toán trên Q', 'Tính nhanh, hợp lí'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-7-b3',
            chapterId: 'kntt-7-c1',
            name: 'Bài 3: Luỹ thừa với số mũ tự nhiên của một số hữu tỉ',
            description: 'Luỹ thừa của một tích, luỹ thừa của một thương, luỹ thừa của luỹ thừa.',
            keyConcepts: ['(x.y)^n = x^n.y^n', '(x^m)^n = x^(m.n)', 'So sánh luỹ thừa'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b4',
            chapterId: 'kntt-7-c1',
            name: 'Bài 4: Thứ tự thực hiện các phép tính. Quy tắc chuyển vế',
            description: 'Quy tắc chuyển vế: khi chuyển một số hạng từ vế này sang vế kia phải đổi dấu số hạng đó.',
            keyConcepts: ['Quy tắc chuyển vế: A + B = C <=> A = C - B', 'Tìm x'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-7-c2',
        gradeLevel: 'Lớp 7',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương II: Số thực',
        description: 'Số thập phân vô hạn tuần hoàn, số vô tỉ, căn bậc hai số học, tập hợp số thực, giá trị tuyệt đối.',
        lessons: [
          {
            id: 'kntt-7-b5',
            chapterId: 'kntt-7-c2',
            name: 'Bài 5: Làm quen với số thập phân vô hạn tuần hoàn',
            description: 'Số thập phân hữu hạn và số thập phân vô hạn tuần hoàn, chu kì.',
            keyConcepts: ['Chu kì của số thập phân', 'Điều kiện phân số tối giản viết được dưới dạng hữu hạn'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b6',
            chapterId: 'kntt-7-c2',
            name: 'Bài 6: Số vô tỉ. Căn bậc hai số học',
            description: 'Định nghĩa số vô tỉ I, căn bậc hai số học của một số a không âm.',
            keyConcepts: ['Số vô tỉ', 'Căn bậc hai số học: x = √a (x ≥ 0 và x² = a)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b7',
            chapterId: 'kntt-7-c2',
            name: 'Bài 7: Tập hợp các số thực',
            description: 'Tập hợp số thực R bao gồm số hữu tỉ và vô tỉ, so sánh hai số thực, giá trị tuyệt đối |x|.',
            keyConcepts: ['Tập hợp R = Q ∪ I', 'Trục số thực', 'Giá trị tuyệt đối |x|'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-7-c3',
        gradeLevel: 'Lớp 7',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương III: Góc và hai đường thẳng song song',
        description: 'Góc ở vị trí đặc biệt (kề bù, đối đỉnh), tia phân giác, dấu hiệu nhận biết hai đường thẳng song song, tiên đề Euclid, định lí.',
        lessons: [
          {
            id: 'kntt-7-b8',
            chapterId: 'kntt-7-c3',
            name: 'Bài 8: Góc ở vị trí đặc biệt. Tia phân giác của một góc',
            description: 'Hai góc kề nhau, bù nhau, kề bù, đối đỉnh; định nghĩa và tính chất tia phân giác.',
            keyConcepts: ['Hai góc đối đỉnh thì bằng nhau', 'Hai góc kề bù có tổng bằng 180°', 'Tia phân giác chia góc làm hai góc bằng nhau'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b9',
            chapterId: 'kntt-7-c3',
            name: 'Bài 9: Hai đường thẳng song song và dấu hiệu nhận biết',
            description: 'Các cặp góc so le trong, đồng vị, trong cùng phía; dấu hiệu nhận biết song song.',
            keyConcepts: ['So le trong bằng nhau', 'Đồng vị bằng nhau', 'Trong cùng phía bù nhau'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b10',
            chapterId: 'kntt-7-c3',
            name: 'Bài 10: Tiên đề Euclid. Tính chất của hai đường thẳng song song',
            description: 'Nội dung tiên đề Euclid, tính chất đường thẳng cắt hai đường thẳng song song.',
            keyConcepts: ['Tiên đề Euclid qua 1 điểm ngoài đường thẳng', 'Hai đường thẳng phân biệt cùng song song với đường thứ ba'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b11',
            chapterId: 'kntt-7-c3',
            name: 'Bài 11: Định lí và chứng minh định lí',
            description: 'Cấu trúc định lí: giả thiết (GT) và kết luận (KL); các bước lập luận chứng minh định lí.',
            keyConcepts: ['Giả thiết - Kết luận', 'Lập luận suy diễn hình học'],
            suggestedQuestionTypes: ['tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-7-c4',
        gradeLevel: 'Lớp 7',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương IV: Tam giác bằng nhau',
        description: 'Tổng 3 góc tam giác, 3 trường hợp bằng nhau của tam giác (c.c.c, c.g.c, g.c.g), tam giác vuông bằng nhau, tam giác cân, đường trung trực.',
        lessons: [
          {
            id: 'kntt-7-b12',
            chapterId: 'kntt-7-c4',
            name: 'Bài 12: Tổng các góc trong một tam giác',
            description: 'Định lí tổng 3 góc bằng 180°, góc ngoài của tam giác bằng tổng hai góc trong không kề.',
            keyConcepts: ['Tổng 3 góc = 180°', 'Góc ngoài = tổng 2 góc trong không kề'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b13',
            chapterId: 'kntt-7-c4',
            name: 'Bài 13: Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất (c.c.c)',
            description: 'Định nghĩa hai tam giác bằng nhau, trường hợp cạnh - cạnh - cạnh.',
            keyConcepts: ['Kí hiệu ΔABC = ΔA\'B\'C\'', 'Trường hợp c.c.c'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b14',
            chapterId: 'kntt-7-c4',
            name: 'Bài 14: Trường hợp bằng nhau thứ hai và thứ ba của tam giác',
            description: 'Trường hợp cạnh - góc - cạnh (c.g.c) và góc - cạnh - góc (g.c.g).',
            keyConcepts: ['Góc xen giữa hai cạnh (c.g.c)', 'Cạnh xen giữa hai góc (g.c.g)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-7-b15',
            chapterId: 'kntt-7-c4',
            name: 'Bài 15: Các trường hợp bằng nhau của tam giác vuông',
            description: 'Hai cạnh góc vuông, cạnh góc vuông - góc nhọn kề, cạnh huyền - góc nhọn, cạnh huyền - cạnh góc vuông.',
            keyConcepts: ['Cạnh huyền - góc nhọn', 'Cạnh huyền - cạnh góc vuông'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b16',
            chapterId: 'kntt-7-c4',
            name: 'Bài 16: Tam giác cân. Đường trung trực của đoạn thẳng',
            description: 'Định nghĩa tam giác cân, đều; tính chất góc ở đáy; đường trung trực của đoạn thẳng.',
            keyConcepts: ['Tam giác cân có 2 góc ở đáy bằng nhau', 'Tính chất điểm thuộc đường trung trực'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-7-c5',
        gradeLevel: 'Lớp 7',
        semester: 1,
        domain: 'Thống kê & Xác suất',
        title: 'Chương V: Thu thập và biểu diễn dữ liệu',
        description: 'Thu thập, phân loại dữ liệu, biểu đồ hình quạt tròn và biểu đồ đoạn thẳng.',
        lessons: [
          {
            id: 'kntt-7-b17',
            chapterId: 'kntt-7-c5',
            name: 'Bài 17: Thu thập và phân loại dữ liệu',
            description: 'Dữ liệu định tính, định lượng, tính đại diện của dữ liệu.',
            keyConcepts: ['Phân loại dữ liệu', 'Tính hợp lí của dữ liệu'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b18',
            chapterId: 'kntt-7-c5',
            name: 'Bài 18: Biểu đồ hình quạt tròn',
            description: 'Đọc và phân tích thông tin từ biểu đồ hình quạt tròn (tỉ lệ phần trăm).',
            keyConcepts: ['Biểu đồ quạt tròn', 'Tính giá trị tương ứng với phần trăm hình quạt'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b19',
            chapterId: 'kntt-7-c5',
            name: 'Bài 19: Biểu đồ đoạn thẳng',
            description: 'Đọc, vẽ và phân tích biểu đồ đoạn thẳng biểu diễn xu thế biến đổi theo thời gian.',
            keyConcepts: ['Biểu đồ đoạn thẳng', 'Xu hướng tăng/giảm theo mốc thời gian'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },

      // --- TẬP 2 ---
      {
        id: 'kntt-7-c6',
        gradeLevel: 'Lớp 7',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VI: Tỉ lệ thức và đại lượng tỉ lệ',
        description: 'Tỉ lệ thức, tính chất dãy tỉ số bằng nhau, đại lượng tỉ lệ thuận, đại lượng tỉ lệ nghịch.',
        lessons: [
          {
            id: 'kntt-7-b20',
            chapterId: 'kntt-7-c6',
            name: 'Bài 20: Tỉ lệ thức',
            description: 'Định nghĩa a/b = c/d, tính chất cơ bản ad = bc.',
            keyConcepts: ['a/b = c/d <=> a.d = b.c', 'Lập các tỉ lệ thức từ một đẳng thức tích'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b21',
            chapterId: 'kntt-7-c6',
            name: 'Bài 21: Tính chất của dãy tỉ số bằng nhau',
            description: 'a/b = c/d = (a+c)/(b+d) = (a-c)/(b-d); bài toán chia phần tỉ lệ.',
            keyConcepts: ['Dãy tỉ số bằng nhau', 'Bài toán tìm hai số, ba số tỉ lệ'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-7-b22',
            chapterId: 'kntt-7-c6',
            name: 'Bài 22: Đại lượng tỉ lệ thuận',
            description: 'Công thức y = kx (k ≠ 0), tính chất tỉ lệ thuận trong đời sống.',
            keyConcepts: ['Hệ số tỉ lệ thuận k', 'y1/x1 = y2/x2 = k'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b23',
            chapterId: 'kntt-7-c6',
            name: 'Bài 23: Đại lượng tỉ lệ nghịch',
            description: 'Công thức y = a/x (a ≠ 0) hay x.y = a, bài toán tỉ lệ nghịch năng suất lao động.',
            keyConcepts: ['Hệ số tỉ lệ nghịch a', 'x1.y1 = x2.y2 = a'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-7-c7',
        gradeLevel: 'Lớp 7',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VII: Biểu thức đại số và đa thức một biến',
        description: 'Biểu thức đại số, đa thức một biến, cộng trừ đa thức, nhân chia đa thức một biến, nghiệm của đa thức.',
        lessons: [
          {
            id: 'kntt-7-b24',
            chapterId: 'kntt-7-c7',
            name: 'Bài 24: Biểu thức đại số',
            description: 'Biểu thức chứa chữ, tính giá trị của biểu thức đại số tại giá trị của biến.',
            keyConcepts: ['Giá trị của biểu thức đại số', 'Biến số'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b25',
            chapterId: 'kntt-7-c7',
            name: 'Bài 25: Đa thức một biến',
            description: 'Thu gọn, sắp xếp đa thức theo luỹ thừa giảm dần, bậc, hệ số cao nhất, hệ số tự do, nghiệm.',
            keyConcepts: ['Bậc của đa thức', 'Hệ số cao nhất, hệ số tự do', 'Nghiệm của đa thức P(a) = 0'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b26',
            chapterId: 'kntt-7-c7',
            name: 'Bài 26: Phép cộng và phép trừ đa thức một biến',
            description: 'Cộng trừ theo hàng ngang hoặc đặt tính theo cột dọc.',
            keyConcepts: ['Cộng trừ đa thức theo cột', 'Thu gọn đơn thức đồng dạng'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-7-b27',
            chapterId: 'kntt-7-c7',
            name: 'Bài 27: Phép nhân đa thức một biến',
            description: 'Nhân đơn thức với đa thức, nhân hai đa thức một biến.',
            keyConcepts: ['A.(B + C) = AB + AC', '(A + B)(C + D) = AC + AD + BC + BD'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b28',
            chapterId: 'kntt-7-c7',
            name: 'Bài 28: Phép chia đa thức một biến',
            description: 'Chia đa thức cho đơn thức, chia hai đa thức một biến đã sắp xếp (chia hết và chia có dư).',
            keyConcepts: ['Đa thức bị chia = Đa thức chia . Thương + Dư'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-7-c8',
        gradeLevel: 'Lớp 7',
        semester: 2,
        domain: 'Thống kê & Xác suất',
        title: 'Chương VIII: Làm quen với biến cố và xác suất của biến cố',
        description: 'Biến cố chắc chắn, không thể, ngẫu nhiên; tính xác suất của biến cố trong các mô hình đơn giản.',
        lessons: [
          {
            id: 'kntt-7-b29',
            chapterId: 'kntt-7-c8',
            name: 'Bài 29: Làm quen với biến cố',
            description: 'Khái niệm biến cố ngẫu nhiên, biến cố chắc chắn, biến cố không thể.',
            keyConcepts: ['Biến cố ngẫu nhiên', 'Biến cố chắc chắn (xác suất = 1)', 'Biến cố không thể (xác suất = 0)'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b30',
            chapterId: 'kntt-7-c8',
            name: 'Bài 30: Làm quen với xác suất của biến cố',
            description: 'Xác suất của biến cố bằng tỉ số giữa số kết quả thuận lợi và số kết quả có thể.',
            keyConcepts: ['P = k / n', 'Các kết quả đồng khả năng'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-7-c9',
        gradeLevel: 'Lớp 7',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương IX: Quan hệ giữa các yếu tố trong một tam giác',
        description: 'Cạnh và góc đối diện, đường vuông góc và đường xiên, bất đẳng thức tam giác, các đường đồng quy trong tam giác.',
        lessons: [
          {
            id: 'kntt-7-b31',
            chapterId: 'kntt-7-c9',
            name: 'Bài 31: Quan hệ giữa góc và cạnh đối diện trong một tam giác',
            description: 'Trong tam giác, góc đối diện với cạnh lớn hơn là góc lớn hơn và ngược lại.',
            keyConcepts: ['Đối diện cạnh lớn hơn là góc lớn hơn'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b32',
            chapterId: 'kntt-7-c9',
            name: 'Bài 32: Quan hệ giữa đường vuông góc và đường xiên',
            description: 'Đoạn vuông góc là đoạn ngắn nhất từ một điểm đến đường thẳng.',
            keyConcepts: ['Đường vuông góc ngắn hơn đường xiên'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-7-b33',
            chapterId: 'kntt-7-c9',
            name: 'Bài 33: Quan hệ giữa ba cạnh của một tam giác. Bất đẳng thức tam giác',
            description: 'Tổng độ dài hai cạnh bất kì luôn lớn hơn độ dài cạnh còn lại: |b - c| < a < b + c.',
            keyConcepts: ['Bất đẳng thức tam giác: a + b > c', 'Điều kiện 3 đoạn thẳng tạo thành tam giác'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b34',
            chapterId: 'kntt-7-c9',
            name: 'Bài 34: Sự đồng quy của ba đường trung tuyến, ba đường phân giác',
            description: 'Trọng tâm G (cách mỗi đỉnh 2/3 độ dài đường trung tuyến), tâm đường tròn nội tiếp I.',
            keyConcepts: ['Trọng tâm G (tỉ lệ 2/3 và 1/3)', 'Giao điểm 3 đường phân giác cách đều 3 cạnh'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-7-b35',
            chapterId: 'kntt-7-c9',
            name: 'Bài 35: Sự đồng quy của ba đường trung trực, ba đường cao',
            description: 'Tâm đường tròn ngoại tiếp O (giao 3 đường trung trực), trực tâm H (giao 3 đường cao).',
            keyConcepts: ['Trực tâm H', 'Tâm ngoại tiếp O cách đều 3 đỉnh'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-7-c10',
        gradeLevel: 'Lớp 7',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương X: Một số hình khối trong thực tiễn',
        description: 'Hình hộp chữ nhật, hình lập phương, hình lăng trụ đứng tam giác và tứ giác.',
        lessons: [
          {
            id: 'kntt-7-b36',
            chapterId: 'kntt-7-c10',
            name: 'Bài 36: Hình hộp chữ nhật và hình lập phương',
            description: 'Diện tích xung quanh và thể tích hình hộp chữ nhật V = a.b.c, hình lập phương V = a³.',
            keyConcepts: ['S_xq = 2.(a + b).h', 'V = a.b.c'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-7-b37',
            chapterId: 'kntt-7-c10',
            name: 'Bài 37: Hình lăng trụ đứng tam giác và hình lăng trụ đứng tứ giác',
            description: 'Đặc điểm các mặt đáy, mặt bên; diện tích xung quanh Sxq = C_đáy . h và thể tích V = S_đáy . h.',
            keyConcepts: ['S_xq = C_đáy . h', 'V = S_đáy . h'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LỚP 8 - SÁCH "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM)
  // =========================================================================
  {
    gradeLevel: 'Lớp 8',
    textbook: 'Kết nối tri thức với cuộc sống',
    publisher: 'Nhà xuất bản Giáo dục Việt Nam',
    title: 'Toán 8 - Kết nối tri thức với cuộc sống (NXB GDVN)',
    description: 'Chương trình chuẩn gồm 10 chương: Đa thức, hằng đẳng thức đáng nhớ, tứ giác, định lí Thalès, dữ liệu biểu đồ, phân thức đại số, phương trình bậc nhất và hàm số bậc nhất, xác suất, tam giác đồng dạng, hình khối.',
    chapters: [
      // --- TẬP 1 ---
      {
        id: 'kntt-8-c1',
        gradeLevel: 'Lớp 8',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương I: Đa thức',
        description: 'Đơn thức, đa thức nhiều biến, cộng trừ đa thức, nhân đa thức, chia đa thức cho đơn thức.',
        lessons: [
          {
            id: 'kntt-8-b1',
            chapterId: 'kntt-8-c1',
            name: 'Bài 1: Đơn thức',
            description: 'Khái niệm đơn thức thu gọn, bậc của đơn thức, đơn thức đồng dạng.',
            keyConcepts: ['Bậc của đơn thức', 'Đơn thức đồng dạng'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-8-b2',
            chapterId: 'kntt-8-c1',
            name: 'Bài 2: Đa thức',
            description: 'Đa thức nhiều biến, thu gọn đa thức, bậc của đa thức.',
            keyConcepts: ['Thu gọn đa thức nhiều biến', 'Bậc của đa thức'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b3',
            chapterId: 'kntt-8-c1',
            name: 'Bài 3: Phép cộng và phép trừ đa thức',
            description: 'Cộng trừ đa thức nhiều biến, tính giá trị của đa thức.',
            keyConcepts: ['Cộng trừ đa thức', 'Tính giá trị tại x, y cho trước'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b4',
            chapterId: 'kntt-8-c1',
            name: 'Bài 4: Phép nhân đa thức',
            description: 'Nhân đơn thức với đa thức, nhân đa thức với đa thức nhiều biến.',
            keyConcepts: ['Nhân đa thức với đa thức', 'Rút gọn biểu thức chứa tích'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b5',
            chapterId: 'kntt-8-c1',
            name: 'Bài 5: Phép chia đa thức cho đơn thức',
            description: 'Điều kiện đơn thức A chia hết cho đơn thức B, quy tắc chia đa thức cho đơn thức.',
            keyConcepts: ['Chia đa thức cho đơn thức'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-8-c2',
        gradeLevel: 'Lớp 8',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương II: Hằng đẳng thức đáng nhớ và ứng dụng',
        description: 'Bình phương của tổng/hiệu, hiệu hai bình phương, lập phương tổng/hiệu, tổng/hiệu hai lập phương, phân tích đa thức thành nhân tử.',
        lessons: [
          {
            id: 'kntt-8-b6',
            chapterId: 'kntt-8-c2',
            name: 'Bài 6: Hiệu hai bình phương. Bình phương của một tổng hay một hiệu',
            description: '(A+B)² = A² + 2AB + B², (A-B)² = A² - 2AB + B², A² - B² = (A-B)(A+B).',
            keyConcepts: ['Bình phương của tổng/hiệu', 'Hiệu hai bình phương'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b7',
            chapterId: 'kntt-8-c2',
            name: 'Bài 7: Lập phương của một tổng. Lập phương của một hiệu',
            description: '(A+B)³ = A³ + 3A²B + 3AB² + B³, (A-B)³ = A³ - 3A²B + 3AB² - B³.',
            keyConcepts: ['Lập phương của tổng', 'Lập phương của hiệu'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b8',
            chapterId: 'kntt-8-c2',
            name: 'Bài 8: Tổng và hiệu hai lập phương',
            description: 'A³ + B³ = (A+B)(A² - AB + B²), A³ - B³ = (A-B)(A² + AB + B²).',
            keyConcepts: ['Tổng hai lập phương', 'Hiệu hai lập phương', 'Bình phương thiếu'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b9',
            chapterId: 'kntt-8-c2',
            name: 'Bài 9: Phân tích đa thức thành nhân tử',
            description: 'Phương pháp đặt nhân tử chung, dùng hằng đẳng thức, nhóm hạng tử và phối hợp nhiều phương pháp.',
            keyConcepts: ['Đặt nhân tử chung', 'Nhóm hạng tử', 'Dùng HĐT', 'Tìm x'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-8-c3',
        gradeLevel: 'Lớp 8',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương III: Tứ giác',
        description: 'Tứ giác lồi (tổng 4 góc bằng 360°), hình thang cân, hình bình hành, hình chữ nhật, hình thoi và hình vuông.',
        lessons: [
          {
            id: 'kntt-8-b10',
            chapterId: 'kntt-8-c3',
            name: 'Bài 10: Tứ giác',
            description: 'Định lí tổng 4 góc trong tứ giác bằng 360°.',
            keyConcepts: ['Tổng 4 góc = 360°', 'Tứ giác lồi'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b11',
            chapterId: 'kntt-8-c3',
            name: 'Bài 11: Hình thang cân',
            description: 'Định nghĩa, tính chất 2 cạnh bên bằng nhau, 2 đường chéo bằng nhau; dấu hiệu nhận biết hình thang cân.',
            keyConcepts: ['Hình thang có 2 góc kề 1 đáy bằng nhau', '2 đường chéo bằng nhau'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b12',
            chapterId: 'kntt-8-c3',
            name: 'Bài 12: Hình bình hành',
            description: 'Tính chất và 5 dấu hiệu nhận biết hình bình hành.',
            keyConcepts: ['Các cạnh đối song song/bằng nhau', 'Các góc đối bằng nhau', '2 đường chéo cắt nhau tại trung điểm'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b13',
            chapterId: 'kntt-8-c3',
            name: 'Bài 13: Hình chữ nhật',
            description: 'Định nghĩa tứ giác có 4 góc vuông, tính chất 2 đường chéo bằng nhau, 4 dấu hiệu nhận biết.',
            keyConcepts: ['Hình chữ nhật', 'Đường trung tuyến ứng với cạnh huyền tam giác vuông bằng nửa cạnh huyền'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b14',
            chapterId: 'kntt-8-c3',
            name: 'Bài 14: Hình thoi và hình vuông',
            description: 'Tính chất 2 đường chéo vuông góc, là phân giác; dấu hiệu nhận biết hình thoi và hình vuông.',
            keyConcepts: ['Hình thoi', 'Hình vuông', 'Mối liên hệ giữa các tứ giác đặc biệt'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-8-c4',
        gradeLevel: 'Lớp 8',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương IV: Định lí Thalès',
        description: 'Đoạn thẳng tỉ lệ, định lí Thalès thuận và đảo trong tam giác, đường trung bình của tam giác, tính chất đường phân giác.',
        lessons: [
          {
            id: 'kntt-8-b15',
            chapterId: 'kntt-8-c4',
            name: 'Bài 15: Định lí Thalès trong tam giác',
            description: 'Định lí Thalès và định lí đảo: đường thẳng song song một cạnh cắt hai cạnh còn lại tạo các đoạn thẳng tỉ lệ.',
            keyConcepts: ['Định lí Thalès thuận & đảo', 'Tính độ dài đoạn thẳng'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b16',
            chapterId: 'kntt-8-c4',
            name: 'Bài 16: Đường trung bình của tam giác',
            description: 'Định nghĩa đoạn thẳng nối trung điểm 2 cạnh, tính chất song song cạnh thứ 3 và bằng nửa cạnh đó.',
            keyConcepts: ['Đường trung bình song song và bằng 1/2 cạnh thứ ba'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b17',
            chapterId: 'kntt-8-c4',
            name: 'Bài 17: Tính chất đường phân giác của tam giác',
            description: 'Đường phân giác trong/ngoài chia cạnh đối diện thành hai đoạn thẳng tỉ lệ với hai cạnh kề: DB/DC = AB/AC.',
            keyConcepts: ['DB / DC = AB / AC', 'Tính độ dài đoạn thẳng dựa vào đường phân giác'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-8-c5',
        gradeLevel: 'Lớp 8',
        semester: 1,
        domain: 'Thống kê & Xác suất',
        title: 'Chương V: Dữ liệu và biểu đồ',
        description: 'Thu thập và phân loại dữ liệu, biểu diễn dữ liệu bằng bảng và biểu đồ thích hợp, phân tích số liệu thống kê.',
        lessons: [
          {
            id: 'kntt-8-b18',
            chapterId: 'kntt-8-c5',
            name: 'Bài 18: Thu thập và phân loại dữ liệu',
            description: 'Dữ liệu số (rời rạc, liên tục), dữ liệu không phải là số.',
            keyConcepts: ['Dữ liệu rời rạc vs liên tục', 'Thu thập dữ liệu đáng tin cậy'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-8-b19',
            chapterId: 'kntt-8-c5',
            name: 'Bài 19: Biểu diễn dữ liệu bằng bảng, biểu đồ',
            description: 'Lựa chọn dạng biểu đồ thích hợp (cột kép, quạt tròn, đoạn thẳng) để biểu diễn.',
            keyConcepts: ['Lựa chọn biểu đồ phù hợp mục đích'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b20',
            chapterId: 'kntt-8-c5',
            name: 'Bài 20: Phân tích số liệu thống kê dựa vào biểu đồ',
            description: 'Rút ra kết luận và dự đoán xu thế từ các biểu đồ thống kê.',
            keyConcepts: ['Nhận định xu thế', 'Phát hiện dữ liệu bất thường'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },

      // --- TẬP 2 ---
      {
        id: 'kntt-8-c6',
        gradeLevel: 'Lớp 8',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VI: Phân thức đại số',
        description: 'Khái niệm phân thức A/B, tính chất cơ bản, rút gọn, quy đồng mẫu thức, các phép tính cộng, trừ, nhân, chia phân thức.',
        lessons: [
          {
            id: 'kntt-8-b21',
            chapterId: 'kntt-8-c6',
            name: 'Bài 21: Phân thức đại số',
            description: 'Định nghĩa phân thức A/B (B ≠ 0), điều kiện xác định của phân thức, hai phân thức bằng nhau.',
            keyConcepts: ['Điều kiện xác định B ≠ 0', 'A/B = C/D <=> A.D = B.C'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b22',
            chapterId: 'kntt-8-c6',
            name: 'Bài 22: Tính chất cơ bản của phân thức đại số',
            description: 'Nhân/chia cả tử và mẫu với cùng đa thức khác 0, quy tắc đổi dấu, rút gọn phân thức.',
            keyConcepts: ['Rút gọn phân thức đại số', 'Quy tắc đổi dấu: -A / -B = A / B'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b23',
            chapterId: 'kntt-8-c6',
            name: 'Bài 23: Phép cộng và phép trừ phân thức đại số',
            description: 'Quy đồng mẫu thức nhiều phân thức, cộng trừ phân thức cùng mẫu và khác mẫu.',
            keyConcepts: ['Mẫu thức chung (MTC)', 'Cộng trừ phân thức đại số'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b24',
            chapterId: 'kntt-8-c6',
            name: 'Bài 24: Phép nhân và phép chia phân thức đại số',
            description: 'Nhân phân thức, phân thức nghịch đảo, chia phân thức, rút gọn biểu thức tổng hợp.',
            keyConcepts: ['Nhân phân thức', 'Chia phân thức', 'Rút gọn biểu thức và tính giá trị nguyên'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-8-c7',
        gradeLevel: 'Lớp 8',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VII: Phương trình bậc nhất và hàm số bậc nhất',
        description: 'Phương trình bậc nhất một ẩn ax + b = 0, giải bài toán bằng cách lập phương trình, khái niệm hàm số và đồ thị, hàm số bậc nhất y = ax + b, hệ số góc.',
        lessons: [
          {
            id: 'kntt-8-b25',
            chapterId: 'kntt-8-c7',
            name: 'Bài 25: Phương trình bậc nhất một ẩn',
            description: 'Phương trình dạng ax + b = 0 (a ≠ 0), quy tắc chuyển vế và nhân với một số, nghiệm x = -b/a.',
            keyConcepts: ['Phương trình ax + b = 0', 'Quy tắc biến đổi tương đương'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b26',
            chapterId: 'kntt-8-c7',
            name: 'Bài 26: Giải bài toán bằng cách lập phương trình',
            description: 'Các bước lập phương trình: chọn ẩn, đặt điều kiện, lập phương trình, giải và đối chiếu điều kiện.',
            keyConcepts: ['Bài toán chuyển động s = v.t', 'Bài toán năng suất công việc', 'Bài toán tỉ số phần trăm'],
            suggestedQuestionTypes: ['tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b27',
            chapterId: 'kntt-8-c7',
            name: 'Bài 27: Khái niệm hàm số và đồ thị của hàm số',
            description: 'Định nghĩa hàm số y = f(x), mặt phẳng toạ độ Oxy, toạ độ một điểm, đồ thị hàm số.',
            keyConcepts: ['Mặt phẳng toạ độ Oxy', 'Biểu diễn điểm (x; y)', 'Giá trị của hàm số f(x0)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b28',
            chapterId: 'kntt-8-c7',
            name: 'Bài 28: Hàm số bậc nhất y = ax + b (a ≠ 0)',
            description: 'Tính chất đồng biến khi a > 0, nghịch biến khi a < 0; cách vẽ đồ thị đường thẳng.',
            keyConcepts: ['Đồng biến (a > 0), nghịch biến (a < 0)', 'Vẽ đường thẳng qua 2 điểm trên trục toạ độ'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b29',
            chapterId: 'kntt-8-c7',
            name: 'Bài 29: Hệ số góc của đường thẳng',
            description: 'Hệ số góc a trong y = ax + b, vị trí tương đối giữa hai đường thẳng (song song, cắt nhau, trùng nhau).',
            keyConcepts: ['Song song: a = a\' và b ≠ b\'', 'Cắt nhau: a ≠ a\'', 'Hệ số góc a = tan α'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-8-c8',
        gradeLevel: 'Lớp 8',
        semester: 2,
        domain: 'Thống kê & Xác suất',
        title: 'Chương VIII: Mở đầu về tính xác suất của biến cố',
        description: 'Kết quả thuận lợi, tính xác suất bằng tỉ số, liên hệ giữa xác suất thực nghiệm và lí thuyết.',
        lessons: [
          {
            id: 'kntt-8-b30',
            chapterId: 'kntt-8-c8',
            name: 'Bài 30: Kết quả có thể và kết quả thuận lợi',
            description: 'Xác định số kết quả có thể và số kết quả thuận lợi cho một biến cố.',
            keyConcepts: ['Kết quả có thể', 'Kết quả thuận lợi'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-8-b31',
            chapterId: 'kntt-8-c8',
            name: 'Bài 31: Cách tính xác suất của biến cố bằng tỉ số',
            description: 'Công thức P(E) = n(E) / n(Ω) trong các mô hình đồng khả năng.',
            keyConcepts: ['P = (số kết quả thuận lợi) / (tổng số kết quả có thể)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b32',
            chapterId: 'kntt-8-c8',
            name: 'Bài 32: Mối liên hệ giữa xác suất thực nghiệm và xác suất lí thuyết',
            description: 'Khi số lần thử nghiệm đủ lớn, xác suất thực nghiệm xấp xỉ xác suất lí thuyết.',
            keyConcepts: ['Quy luật số lớn', 'Ước lượng xác suất'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
        ],
      },
      {
        id: 'kntt-8-c9',
        gradeLevel: 'Lớp 8',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương IX: Tam giác đồng dạng',
        description: 'Hai tam giác đồng dạng, 3 trường hợp đồng dạng (c.c.c, c.g.c, g.g), định lí Pythagore, đồng dạng tam giác vuông, hình đồng dạng.',
        lessons: [
          {
            id: 'kntt-8-b33',
            chapterId: 'kntt-8-c9',
            name: 'Bài 33: Hai tam giác đồng dạng',
            description: 'Định nghĩa tỉ số đồng dạng k, tính chất của tam giác đồng dạng.',
            keyConcepts: ['Kí hiệu ΔABC ∽ ΔA\'B\'C\'', 'Tỉ số đồng dạng k', 'Tỉ số diện tích bằng k²'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b34',
            chapterId: 'kntt-8-c9',
            name: 'Bài 34: Ba trường hợp đồng dạng của hai tam giác',
            description: 'Trường hợp cạnh - cạnh - cạnh (c.c.c), cạnh - góc - cạnh (c.g.c), góc - góc (g.g).',
            keyConcepts: ['Trường hợp góc - góc (g.g)', 'Trường hợp c.g.c', 'Ứng dụng chứng minh hình học'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b35',
            chapterId: 'kntt-8-c9',
            name: 'Bài 35: Định lí Pythagore và ứng dụng',
            description: 'Định lí Pythagore thuận a² + b² = c² và đảo; tính độ dài cạnh trong tam giác vuông.',
            keyConcepts: ['Định lí Pythagore: BC² = AB² + AC²', 'Tam giác vuông đảo'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-8-b36',
            chapterId: 'kntt-8-c9',
            name: 'Bài 36: Các trường hợp đồng dạng của hai tam giác vuông',
            description: 'Một góc nhọn bằng nhau, hai cạnh góc vuông tỉ lệ, cạnh huyền và cạnh góc vuông tỉ lệ.',
            keyConcepts: ['Đồng dạng tam giác vuông', 'Hệ thức liên quan đường cao'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b37',
            chapterId: 'kntt-8-c9',
            name: 'Bài 37: Hình đồng dạng',
            description: 'Khái niệm hình đồng dạng trong thực tế, hình đồng dạng phối cảnh.',
            keyConcepts: ['Hình đồng dạng', 'Tâm phối cảnh'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
        ],
      },
      {
        id: 'kntt-8-c10',
        gradeLevel: 'Lớp 8',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương X: Một số hình khối trong thực tiễn',
        description: 'Hình chóp tam giác đều và hình chóp tứ giác đều (diện tích xung quanh và thể tích).',
        lessons: [
          {
            id: 'kntt-8-b38',
            chapterId: 'kntt-8-c10',
            name: 'Bài 38: Hình chóp tam giác đều',
            description: 'Đỉnh, mặt đáy (tam giác đều), mặt bên (tam giác cân bằng nhau), đường cao, diện tích xung quanh và thể tích V = 1/3 . S_đáy . h.',
            keyConcepts: ['S_xq = tổng diện tích các mặt bên', 'V = 1/3 . S_đáy . h'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-8-b39',
            chapterId: 'kntt-8-c10',
            name: 'Bài 39: Hình chóp tứ giác đều',
            description: 'Mặt đáy là hình vuông, các mặt bên là tam giác cân; tính diện tích xung quanh và thể tích.',
            keyConcepts: ['Đáy là hình vuông', 'V = 1/3 . a² . h'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LỚP 9 - SÁCH "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - MỚI NHẤT)
  // =========================================================================
  {
    gradeLevel: 'Lớp 9',
    textbook: 'Kết nối tri thức với cuộc sống',
    publisher: 'Nhà xuất bản Giáo dục Việt Nam',
    title: 'Toán 9 - Kết nối tri thức với cuộc sống (NXB GDVN - Mới nhất)',
    description: 'Chương trình chuẩn GDPT 2018 mới nhất gồm 10 chương: Hệ hai phương trình bậc nhất hai ẩn, phương trình và bất phương trình bậc nhất một ẩn, căn bậc hai và căn bậc ba, hệ thức lượng tam giác vuông, đường tròn, hàm số y = ax² và phương trình bậc hai (Viète), tần số thống kê, xác suất, đường tròn ngoại tiếp - nội tiếp - tứ giác nội tiếp, hình khối thực tiễn.',
    chapters: [
      // --- TẬP 1 ---
      {
        id: 'kntt-9-c1',
        gradeLevel: 'Lớp 9',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương I: Phương trình và hệ hai phương trình bậc nhất hai ẩn',
        description: 'Khái niệm phương trình và hệ hai phương trình bậc nhất hai ẩn, giải hệ bằng phương pháp thế và cộng đại số, giải bài toán bằng cách lập hệ phương trình.',
        lessons: [
          {
            id: 'kntt-9-b1',
            chapterId: 'kntt-9-c1',
            name: 'Bài 1: Khái niệm phương trình và hệ hai phương trình bậc nhất hai ẩn',
            description: 'Dạng tổng quát ax + by = c (a, b không đồng thời bằng 0), nghiệm (x0; y0), biểu diễn hình học tập nghiệm là một đường thẳng.',
            keyConcepts: ['Phương trình ax + by = c', 'Hệ phương trình bậc nhất hai ẩn', 'Ý nghĩa hình học (giao điểm hai đường thẳng)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b2',
            chapterId: 'kntt-9-c1',
            name: 'Bài 2: Giải hệ hai phương trình bậc nhất hai ẩn',
            description: 'Phương pháp thế (rút một ẩn thay vào phương trình kia), phương pháp cộng đại số (nhân hệ số rồi cộng/trừ triệt tiêu một ẩn).',
            keyConcepts: ['Phương pháp thế', 'Phương pháp cộng đại số', 'Hệ có nghiệm duy nhất, vô nghiệm, vô số nghiệm'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b3',
            chapterId: 'kntt-9-c1',
            name: 'Bài 3: Giải bài toán bằng cách lập hệ phương trình',
            description: 'Toán chuyển động ngược chiều/cùng chiều, toán năng suất làm chung làm riêng, toán tìm số có hai chữ số, toán kinh tế tỉ lệ phần trăm.',
            keyConcepts: ['Chọn 2 ẩn x, y và đặt điều kiện', 'Lập 2 phương trình độc lập', 'Đối chiếu điều kiện và kết luận'],
            suggestedQuestionTypes: ['tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-9-c2',
        gradeLevel: 'Lớp 9',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương II: Phương trình và bất phương trình bậc nhất một ẩn',
        description: 'Phương trình tích A(x).B(x) = 0, phương trình chứa ẩn ở mẫu, bất đẳng thức và tính chất liên hệ thứ tự, bất phương trình bậc nhất một ẩn.',
        lessons: [
          {
            id: 'kntt-9-b4',
            chapterId: 'kntt-9-c2',
            name: 'Bài 4: Phương trình quy về phương trình bậc nhất một ẩn',
            description: 'Giải phương trình tích A(x).B(x) = 0 <=> A(x) = 0 hoặc B(x) = 0; phương trình chứa ẩn ở mẫu thức.',
            keyConcepts: ['Phương trình tích', 'ĐKXĐ của phương trình chứa ẩn ở mẫu', 'Quy đồng khử mẫu và thử lại'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b5',
            chapterId: 'kntt-9-c2',
            name: 'Bài 5: Bất đẳng thức và tính chất',
            description: 'Khái niệm bất đẳng thức a < b, a ≤ b; liên hệ giữa thứ tự với phép cộng và phép nhân (đổi chiều khi nhân số âm).',
            keyConcepts: ['Tính chất cộng cùng một số: a < b => a + c < b + c', 'Nhân số âm phải đổi chiều BĐT: c < 0 => ac > bc'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b6',
            chapterId: 'kntt-9-c2',
            name: 'Bài 6: Bất phương trình bậc nhất một ẩn',
            description: 'Dạng ax + b < 0, ax + b > 0 (a ≠ 0); quy tắc chuyển vế và nhân với một số; biểu diễn tập nghiệm trên trục số.',
            keyConcepts: ['Giải bất phương trình ax + b > 0', 'Biểu diễn tập nghiệm trên trục số (ngoặc tròn, ngoặc vuông)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-9-c3',
        gradeLevel: 'Lớp 9',
        semester: 1,
        domain: 'Số học & Đại số',
        title: 'Chương III: Căn bậc hai và căn bậc ba',
        description: 'Căn bậc hai số học, hằng đẳng thức √(A²) = |A|, liên hệ phép nhân/chia và phép khai phương, khử mẫu, trục căn thức, rút gọn biểu thức, căn bậc ba.',
        lessons: [
          {
            id: 'kntt-9-b7',
            chapterId: 'kntt-9-c3',
            name: 'Bài 7: Căn bậc hai và căn thức bậc hai',
            description: 'Định nghĩa căn bậc hai số học, điều kiện xác định của √A là A ≥ 0, hằng đẳng thức √(A²) = |A|.',
            keyConcepts: ['Điều kiện có nghĩa A ≥ 0', '√(A²) = |A|', 'Rút gọn biểu thức chứa biến'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b8',
            chapterId: 'kntt-9-c3',
            name: 'Bài 8: Khai căn bậc hai với phép nhân và phép chia',
            description: '√(A.B) = √A . √B (với A ≥ 0, B ≥ 0) và √(A/B) = √A / √B (với A ≥ 0, B > 0).',
            keyConcepts: ['Khai phương một tích', 'Khai phương một thương', 'Đưa thừa số vào trong/ra ngoài dấu căn'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b9',
            chapterId: 'kntt-9-c3',
            name: 'Bài 9: Biến đổi đơn giản và rút gọn biểu thức chứa căn thức bậc hai',
            description: 'Trục căn thức ở mẫu bằng lượng liên hợp, bài toán rút gọn P và các câu hỏi phụ (tìm x để P nguyên, P > m, P cực trị).',
            keyConcepts: ['Nhân lượng liên hợp (√A - √B)(√A + √B)', 'Rút gọn biểu thức tổng hợp', 'Tìm x để biểu thức đạt giá trị nguyên'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b10',
            chapterId: 'kntt-9-c3',
            name: 'Bài 10: Căn bậc ba và căn thức bậc ba',
            description: 'Định nghĩa ∛a với mọi số thực a, tính chất ∛(a³) = a, các phép toán căn bậc ba.',
            keyConcepts: ['Căn bậc ba xác định với mọi số thực', '∛(a.b) = ∛a . ∛b'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-9-c4',
        gradeLevel: 'Lớp 9',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương IV: Hệ thức lượng trong tam giác vuông',
        description: 'Tỉ số lượng giác sin, cos, tan, cot của góc nhọn; bảng lượng giác; một số hệ thức giữa cạnh và góc trong tam giác vuông; ứng dụng đo đạc thực tế.',
        lessons: [
          {
            id: 'kntt-9-b11',
            chapterId: 'kntt-9-c4',
            name: 'Bài 11: Tỉ số lượng giác của góc nhọn',
            description: 'Định nghĩa sin = đối/huyền, cos = kề/huyền, tan = đối/kề, cot = kề/đối; tỉ số lượng giác hai góc phụ nhau; sin²α + cos²α = 1.',
            keyConcepts: ['sin, cos, tan, cot của góc nhọn', 'Hai góc phụ nhau: sin α = cos β, tan α = cot β', 'Hằng đẳng thức lượng giác cơ bản'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b12',
            chapterId: 'kntt-9-c4',
            name: 'Bài 12: Một số hệ thức giữa cạnh, góc trong tam giác vuông và ứng dụng',
            description: 'b = a.sin B = a.cos C; b = c.tan B = c.cot C; giải tam giác vuông; ứng dụng đo chiều cao ngọn tháp, độ rộng con sông.',
            keyConcepts: ['Giải tam giác vuông', 'Tính cạnh qua cạnh góc vuông và góc nhọn', 'Bài toán đo chiều cao cây, toà nhà thực tế'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-9-c5',
        gradeLevel: 'Lớp 9',
        semester: 1,
        domain: 'Hình học & Đo lường',
        title: 'Chương V: Đường tròn',
        description: 'Sự xác định đường tròn, tính đối xứng, mối quan hệ giữa đường kính và dây cung, độ dài cung tròn, diện tích hình quạt tròn và hình vành khuyên, vị trí tương đối của đường thẳng và đường tròn, tiếp tuyến của đường tròn.',
        lessons: [
          {
            id: 'kntt-9-b13',
            chapterId: 'kntt-9-c5',
            name: 'Bài 13: Mở đầu về đường tròn',
            description: 'Tập hợp các điểm cách đều tâm O một khoảng R, đường kính là dây lớn nhất, tính đối xứng tâm và trục của đường tròn.',
            keyConcepts: ['Đường kính = 2R', 'Tâm đối xứng O', 'Mọi đường kính là trục đối xứng'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-9-b14',
            chapterId: 'kntt-9-c5',
            name: 'Bài 14: Cung và dây của một đường tròn',
            description: 'Đường kính vuông góc với dây thì đi qua trung điểm của dây đó; hai dây bằng nhau thì cách đều tâm.',
            keyConcepts: ['Đường kính vuông góc với dây', 'Liên hệ giữa dây và khoảng cách từ tâm đến dây'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b15',
            chapterId: 'kntt-9-c5',
            name: 'Bài 15: Độ dài của cung tròn. Diện tích hình quạt tròn và hình vành khuyên',
            description: 'Công thức tính chu vi C = 2πR, độ dài cung l = (πRn)/180, diện tích hình tròn S = πR², hình quạt tròn S_q = (πR²n)/360, hình vành khuyên.',
            keyConcepts: ['Độ dài cung tròn: l = πRn/180', 'Diện tích quạt tròn: S = πR²n/360', 'Hình vành khuyên S = π(R² - r²)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b16',
            chapterId: 'kntt-9-c5',
            name: 'Bài 16: Vị trí tương đối của đường thẳng và đường tròn',
            description: 'Cắt nhau (d < R), tiếp xúc nhau (d = R - tiếp tuyến vuông góc với bán kính tại tiếp điểm), không giao nhau (d > R); tính chất hai tiếp tuyến cắt nhau.',
            keyConcepts: ['Dấu hiệu nhận biết tiếp tuyến', 'Tính chất hai tiếp tuyến cắt nhau (MA = MB, MO là phân giác)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b17',
            chapterId: 'kntt-9-c5',
            name: 'Bài 17: Vị trí tương đối của hai đường tròn',
            description: 'Hai đường tròn cắt nhau, tiếp xúc trong, tiếp xúc ngoài, ở ngoài nhau, đựng nhau; tính chất đường nối tâm.',
            keyConcepts: ['Hệ thức d với R và r', 'Đường nối tâm là trục đối xứng'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },

      // --- TẬP 2 ---
      {
        id: 'kntt-9-c6',
        gradeLevel: 'Lớp 9',
        semester: 2,
        domain: 'Số học & Đại số',
        title: 'Chương VI: Hàm số y = ax² (a ≠ 0). Phương trình bậc hai một ẩn',
        description: 'Hàm số parabol y = ax², đồ thị và tính chất; phương trình bậc hai một ẩn ax² + bx + c = 0, công thức nghiệm Δ và Δ\', định lí Viète và ứng dụng, giải bài toán bằng cách lập phương trình.',
        lessons: [
          {
            id: 'kntt-9-b18',
            chapterId: 'kntt-9-c6',
            name: 'Bài 18: Hàm số y = ax² (a ≠ 0)',
            description: 'Tập xác định, tính đồng biến/nghịch biến, đồ thị là đường parabol nhận Oy làm trục đối xứng, toạ độ đỉnh O(0; 0).',
            keyConcepts: ['Đỉnh O(0; 0)', 'a > 0 parabol quay bề lõm lên trên (y ≥ 0)', 'a < 0 parabol quay bề lõm xuống dưới (y ≤ 0)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b19',
            chapterId: 'kntt-9-c6',
            name: 'Bài 19: Phương trình bậc hai một ẩn',
            description: 'Dạng ax² + bx + c = 0 (a ≠ 0), công thức nghiệm với biệt thức Δ = b² - 4ac và biệt thức thu gọn Δ\' = b\'² - ac.',
            keyConcepts: ['Δ > 0 có 2 nghiệm phân biệt', 'Δ = 0 có nghiệm kép x = -b/(2a)', 'Δ < 0 phương trình vô nghiệm'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b20',
            chapterId: 'kntt-9-c6',
            name: 'Bài 20: Định lí Viète và ứng dụng',
            description: 'Hệ thức Viète x1 + x2 = -b/a, x1.x2 = c/a; nhẩm nghiệm (a + b + c = 0 hoặc a - b + c = 0); tìm hai số biết tổng S và tích P; tìm m để nghiệm thoả mãn biểu thức.',
            keyConcepts: ['S = -b/a, P = c/a', 'Nhẩm nghiệm: a+b+c=0 => x1=1, x2=c/a', 'Biểu thức đối xứng x1² + x2² = S² - 2P'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b21',
            chapterId: 'kntt-9-c6',
            name: 'Bài 21: Giải bài toán bằng cách lập phương trình',
            description: 'Giải các bài toán thực tế bằng phương trình bậc hai (hình học diện tích, bài toán chuyển động, toán năng suất).',
            keyConcepts: ['Lập phương trình bậc hai', 'Loại nghiệm không thoả mãn điều kiện thực tế'],
            suggestedQuestionTypes: ['tu_luan', 'ket_hop'],
          },
        ],
      },
      {
        id: 'kntt-9-c7',
        gradeLevel: 'Lớp 9',
        semester: 2,
        domain: 'Thống kê & Xác suất',
        title: 'Chương VII: Tần số và tần số tương đối',
        description: 'Bảng tần số và biểu đồ tần số, bảng tần số tương đối và biểu đồ tần số tương đối, bảng tần số ghép nhóm.',
        lessons: [
          {
            id: 'kntt-9-b22',
            chapterId: 'kntt-9-c7',
            name: 'Bài 22: Bảng tần số và biểu đồ tần số',
            description: 'Khái niệm tần số m_i, lập bảng tần số, biểu diễn bằng biểu đồ đoạn thẳng hoặc biểu đồ cột tần số.',
            keyConcepts: ['Tần số của giá trị', 'Biểu đồ tần số'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b23',
            chapterId: 'kntt-9-c7',
            name: 'Bài 23: Bảng tần số tương đối và biểu đồ tần số tương đối',
            description: 'Tần số tương đối f_i = (m_i / N) . 100%, biểu diễn bằng biểu đồ hình quạt tròn hoặc biểu đồ cột tỉ lệ.',
            keyConcepts: ['Tần số tương đối %', 'Biểu đồ quạt tròn tần số tương đối'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b24',
            chapterId: 'kntt-9-c7',
            name: 'Bài 24: Bảng tần số, tần số tương đối ghép nhóm và biểu đồ',
            description: 'Ghép nhóm dữ liệu theo các khoảng [a; b), xác định tần số ghép nhóm, vẽ biểu đồ tần số ghép nhóm.',
            keyConcepts: ['Ghép nhóm số liệu', 'Khoảng nửa mở [a; b)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-9-c8',
        gradeLevel: 'Lớp 9',
        semester: 2,
        domain: 'Thống kê & Xác suất',
        title: 'Chương VIII: Xác suất của biến cố trong một số mô hình xác suất đơn giản',
        description: 'Phép thử ngẫu nhiên, không gian mẫu, xác định biến cố, tính xác suất của biến cố bằng phương pháp liệt kê và sơ đồ hình cây.',
        lessons: [
          {
            id: 'kntt-9-b25',
            chapterId: 'kntt-9-c8',
            name: 'Bài 25: Phép thử ngẫu nhiên và không gian mẫu',
            description: 'Mô tả không gian mẫu Ω của phép thử hai bước (tung đồng xu 2 lần, chọn 2 bạn trong nhóm).',
            keyConcepts: ['Không gian mẫu Ω', 'Sơ đồ hình cây biểu diễn kết quả'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
          {
            id: 'kntt-9-b26',
            chapterId: 'kntt-9-c8',
            name: 'Bài 26: Xác suất của biến cố liên quan tới phép thử',
            description: 'Tính xác suất của biến cố trong các mô hình xác suất đơn giản.',
            keyConcepts: ['P(A) = n(A) / n(Ω)'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
        ],
      },
      {
        id: 'kntt-9-c9',
        gradeLevel: 'Lớp 9',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương IX: Đường tròn ngoại tiếp và đường tròn nội tiếp',
        description: 'Góc nội tiếp chắn cung, đường tròn ngoại tiếp và nội tiếp của một tam giác, tứ giác nội tiếp (tính chất và dấu hiệu nhận biết trọng tâm thi vào 10), đa giác đều.',
        lessons: [
          {
            id: 'kntt-9-b27',
            chapterId: 'kntt-9-c9',
            name: 'Bài 27: Góc nội tiếp',
            description: 'Định nghĩa góc nội tiếp, định lí số đo góc nội tiếp bằng nửa số đo góc ở tâm cùng chắn một cung, góc nội tiếp chắn nửa đường tròn là góc vuông.',
            keyConcepts: ['Góc nội tiếp = 1/2 góc ở tâm cùng chắn cung', 'Góc nội tiếp chắn nửa đường tròn = 90°'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b28',
            chapterId: 'kntt-9-c9',
            name: 'Bài 28: Đường tròn ngoại tiếp và đường tròn nội tiếp của một tam giác',
            description: 'Tâm đường tròn ngoại tiếp (giao 3 đường trung trực), tâm đường tròn nội tiếp (giao 3 đường phân giác trong); bán kính R và r.',
            keyConcepts: ['Đường tròn ngoại tiếp tam giác', 'Đường tròn nội tiếp tam giác'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b29',
            chapterId: 'kntt-9-c9',
            name: 'Bài 29: Tứ giác nội tiếp',
            description: 'Định nghĩa tứ giác có 4 đỉnh thuộc một đường tròn, định lí tổng 2 góc đối nhau bằng 180°, các dấu hiệu nhận biết tứ giác nội tiếp (trọng tâm đề thi tuyển sinh vào lớp 10).',
            keyConcepts: ['Tổng hai góc đối = 180°', 'Hai đỉnh kề cùng nhìn một cạnh dưới hai góc bằng nhau', 'Góc ngoài bằng góc trong đỉnh đối diện', 'Bốn đỉnh cách đều một điểm cố định'],
            suggestedQuestionTypes: ['tu_luan', 'ket_hop'],
          },
          {
            id: 'kntt-9-b30',
            chapterId: 'kntt-9-c9',
            name: 'Bài 30: Đa giác đều',
            description: 'Khái niệm đa giác đều, tâm của đa giác đều, vẽ tam giác đều, hình vuông, lục giác đều nội tiếp đường tròn.',
            keyConcepts: ['Đa giác đều nội tiếp', 'Góc ở tâm của đa giác đều'],
            suggestedQuestionTypes: ['trac_nghiem'],
          },
        ],
      },
      {
        id: 'kntt-9-c10',
        gradeLevel: 'Lớp 9',
        semester: 2,
        domain: 'Hình học & Đo lường',
        title: 'Chương X: Một số hình khối trong thực tiễn',
        description: 'Hình trụ, hình nón, hình cầu; công thức diện tích xung quanh, diện tích toàn phần và thể tích ứng dụng thực tế.',
        lessons: [
          {
            id: 'kntt-9-b31',
            chapterId: 'kntt-9-c10',
            name: 'Bài 31: Hình trụ và hình nón',
            description: 'Hình trụ: S_xq = 2πrh, V = πr²h. Hình nón: đường sinh l = √(r² + h²), S_xq = πrl, V = 1/3 πr²h.',
            keyConcepts: ['Hình trụ: V = πr²h, Sxq = 2πrh', 'Hình nón: V = 1/3 πr²h, Sxq = πrl'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan'],
          },
          {
            id: 'kntt-9-b32',
            chapterId: 'kntt-9-c10',
            name: 'Bài 32: Hình cầu',
            description: 'Diện tích mặt cầu S = 4πR², thể tích hình cầu V = 4/3 πR³; bài toán mô hình quả bóng, bồn chứa khí thực tế.',
            keyConcepts: ['S_mặt_cầu = 4πR²', 'V_hình_cầu = 4/3 πR³'],
            suggestedQuestionTypes: ['trac_nghiem', 'tu_luan', 'ket_hop'],
          },
        ],
      },
    ],
  },
];

/**
 * Trích xuất toàn bộ danh sách chương theo khối lớp thuộc bộ sách Kết nối tri thức
 */
export function getChaptersByGrade(gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9'): ChapterItem[] {
  const grade = THCS_CURRICULUM.find(g => g.gradeLevel === gradeLevel);
  return grade ? grade.chapters : [];
}

/**
 * Trích xuất danh sách chương theo khối lớp và học kì (1 = Tập 1, 2 = Tập 2)
 */
export function getChaptersByGradeAndSemester(
  gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9',
  semester: 1 | 2
): ChapterItem[] {
  return getChaptersByGrade(gradeLevel).filter(c => c.semester === semester);
}

/**
 * Tổng hợp phạm vi kiến thức, mạch nội dung và khái niệm cốt lõi của cả Học kì I hoặc Học kì II
 */
export function getSemesterSummary(
  gradeLevel: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9',
  semester: 1 | 2,
  selectedChapterIds?: string[]
) {
  const allSemesterChapters = getChaptersByGradeAndSemester(gradeLevel, semester);
  const chapters =
    selectedChapterIds && selectedChapterIds.length > 0
      ? allSemesterChapters.filter(c => selectedChapterIds.includes(c.id))
      : allSemesterChapters;

  const domains = Array.from(new Set(chapters.map(c => c.domain)));
  const totalLessons = chapters.reduce((sum, c) => sum + c.lessons.length, 0);
  const keyConcepts = Array.from(
    new Set(
      chapters.flatMap(c => c.lessons.flatMap(l => l.keyConcepts)).filter(Boolean)
    )
  );
  const chapterTitles = chapters.map(c => c.title);

  return {
    semester,
    semesterRoman: semester === 1 ? 'I' : 'II',
    textbookVolume: semester === 1 ? 'Tập 1' : 'Tập 2',
    chapters,
    chapterTitles,
    domains,
    totalLessons,
    keyConcepts,
  };
}

/**
 * Lấy danh sách bài học theo mã chương
 */
export function getLessonsByChapter(chapterId: string): LessonItem[] {
  for (const grade of THCS_CURRICULUM) {
    const foundChapter = grade.chapters.find(c => c.id === chapterId);
    if (foundChapter) return foundChapter.lessons;
  }
  return [];
}

/**
 * Lấy chi tiết thông tin bộ sách
 */
export function getTextbookInfo(gradeLevel: string) {
  return {
    name: 'Kết nối tri thức với cuộc sống',
    publisher: 'Nhà xuất bản Giáo dục Việt Nam',
    curriculumYear: 'Chương trình GDPT 2018 (Mới nhất)',
    fullTitle: `Toán ${gradeLevel.replace('Lớp ', '')} - Bộ sách Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam)`,
  };
}

export interface ExamMatrixPreset {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  defaultQuestionsCount: number;
  defaultType: 'trac_nghiem' | 'tu_luan' | 'ket_hop';
  scope?: 'lesson' | 'review_hk1' | 'review_hk2';
  levelsRatio: {
    nhanBiet: number;
    thongHieu: number;
    vanDung: number;
    vanDungCao: number;
  };
}

export const EXAM_MATRIX_PRESETS: ExamMatrixPreset[] = [
  {
    id: 'preset-review-hk1',
    name: 'Đề Ôn tập Học kì 1 (90 phút - Chuẩn SGK Tập 1)',
    description: 'Tổng hợp đầy đủ các chương Học kì I (Số học/Đại số, Hình học, Thống kê) gồm trắc nghiệm & tự luận có barem.',
    durationMinutes: 90,
    defaultQuestionsCount: 16,
    defaultType: 'ket_hop',
    scope: 'review_hk1',
    levelsRatio: { nhanBiet: 30, thongHieu: 40, vanDung: 20, vanDungCao: 10 }
  },
  {
    id: 'preset-review-hk2',
    name: 'Đề Ôn tập Học kì 2 (90 phút - Chuẩn SGK Tập 2)',
    description: 'Tổng hợp toàn bộ các chương Học kì II bộ sách Kết nối tri thức Tập 2, phân hóa chuẩn thi cuối năm.',
    durationMinutes: 90,
    defaultQuestionsCount: 16,
    defaultType: 'ket_hop',
    scope: 'review_hk2',
    levelsRatio: { nhanBiet: 30, thongHieu: 40, vanDung: 20, vanDungCao: 10 }
  },
  {
    id: 'preset-15m-mcq',
    name: 'Kiểm tra 15 phút (100% Trắc nghiệm)',
    description: '10 câu hỏi ngắn gọn, kiểm tra mức độ nắm kiến thức bài học theo sách Kết nối tri thức.',
    durationMinutes: 15,
    defaultQuestionsCount: 10,
    defaultType: 'trac_nghiem',
    scope: 'lesson',
    levelsRatio: { nhanBiet: 50, thongHieu: 40, vanDung: 10, vanDungCao: 0 }
  },
  {
    id: 'preset-15m-essay',
    name: 'Kiểm tra 15 phút (Tự luận ngắn)',
    description: '2-3 câu tự luận rèn kỹ năng biến đổi toán học và lập luận chuẩn sách Kết nối tri thức.',
    durationMinutes: 15,
    defaultQuestionsCount: 2,
    defaultType: 'tu_luan',
    scope: 'lesson',
    levelsRatio: { nhanBiet: 40, thongHieu: 40, vanDung: 20, vanDungCao: 0 }
  },
  {
    id: 'preset-45m-mixed-70-30',
    name: 'Kiểm tra 1 tiết / 45 phút (70% Trắc nghiệm + 30% Tự luận)',
    description: '14 câu trắc nghiệm (7.0đ) + 2 câu tự luận (3.0đ) chuẩn ma trận GDPT 2018 sách Kết nối tri thức.',
    durationMinutes: 45,
    defaultQuestionsCount: 16,
    defaultType: 'ket_hop',
    scope: 'lesson',
    levelsRatio: { nhanBiet: 40, thongHieu: 30, vanDung: 20, vanDungCao: 10 }
  },
  {
    id: 'preset-45m-essay',
    name: 'Kiểm tra 1 tiết / 45 phút (100% Tự luận có barem)',
    description: '4-5 câu tự luận có đầy đủ các bước giải chi tiết và phân loại học sinh.',
    durationMinutes: 45,
    defaultQuestionsCount: 4,
    defaultType: 'tu_luan',
    scope: 'lesson',
    levelsRatio: { nhanBiet: 30, thongHieu: 40, vanDung: 20, vanDungCao: 10 }
  },
  {
    id: 'preset-90m-semester',
    name: 'Kiểm tra Học kỳ / Khảo sát nhanh (20 câu - 90 phút)',
    description: 'Đề khảo sát tổng hợp 20 câu theo bộ sách Kết nối tri thức, kết hợp trắc nghiệm khách quan và tự luận nâng cao.',
    durationMinutes: 90,
    defaultQuestionsCount: 20,
    defaultType: 'ket_hop',
    levelsRatio: { nhanBiet: 30, thongHieu: 40, vanDung: 20, vanDungCao: 10 }
  }
];


