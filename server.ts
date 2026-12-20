import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize Gemini Client using environment variable injected by Google AI Studio
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// API: System Configuration & Health
app.get('/api/config', (req, res) => {
  res.json({
    hasApiKey: !!apiKey,
    model: 'gemini-3.8-flash',
    appName: 'MathGrade AI',
    version: '1.0.0',
    mode: apiKey ? 'live' : 'unconfigured',
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    geminiLive: !!ai 
  });
});

// API: AI Rubric Generator - Helps teachers create detailed Vietnamese math scoring rubrics
app.post('/api/generate-rubric', async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        success: false,
        error: 'GEMINI_API_KEY chưa được cấu hình tự động trong môi trường. Vui lòng kiểm tra lại cấu hình hệ thống.',
        configured: false,
      });
    }

    const { examTopic, gradeLevel, questionText } = req.body;
    if (!questionText || !questionText.trim()) {
      return res.status(400).json({ success: false, error: 'Thiếu nội dung câu hỏi đề thi.' });
    }

    const prompt = `Bạn là một chuyên gia khảo thí và giáo viên dạy Toán THCS xuất sắc tại Việt Nam (lớp 6, 7, 8, 9).
BỘ SÁCH GIÁO KHOA CHUẨN MỰC: Bộ sách giáo khoa TOÁN THCS "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - CHƯƠNG TRÌNH GDPT 2018 MỚI NHẤT).
Hãy xây dựng HƯỚNG DẪN CHẤM VÀ THANG ĐIỂM (RUBRIC) CHI TIẾT cho đề kiểm tra sau:
Chủ đề / Bài học: ${examTopic || 'Toán THCS'}
Khối lớp: ${gradeLevel || 'Lớp 9'}
Bộ sách: Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam)
Nội dung đề bài / các câu hỏi:
${questionText}

Yêu cầu quy chuẩn Việt Nam theo bộ sách Kết nối tri thức:
1. Thang điểm chi tiết đến 0.25đ hoặc 0.5đ cho từng bước giải logic toán học, đúng thuật ngữ và định lí của sách Kết nối tri thức.
2. Nêu rõ các cách giải tương đương được chấp nhận (ví dụ: thế vs cộng đại số, biến đổi tương đương, các BĐT cơ bản).
3. Nêu rõ các lỗi thường gặp và quy tắc trừ điểm (nguyên tắc sư phạm: KHÔNG trừ điểm 2 lần cho cùng một lỗi tính toán dây chuyền).
4. Trả về đúng định dạng JSON theo cấu trúc quy định.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              label: { type: Type.STRING },
              maxScore: { type: Type.NUMBER },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepIndex: { type: Type.INTEGER },
                    content: { type: Type.STRING },
                    points: { type: Type.NUMBER },
                  },
                  required: ['stepIndex', 'content', 'points'],
                },
              },
              equivalentMethods: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              commonMistakes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['id', 'label', 'maxScore', 'steps'],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    res.json({ success: true, rubric: parsed });
  } catch (error: any) {
    console.error('Error generating rubric:', error);
    res.status(500).json({ success: false, error: error.message || 'Lỗi khi gọi Gemini tạo barem' });
  }
});

// API: AI Secondary School Math Exam Generator (Toán THCS Lớp 6 - 9)
app.post('/api/generate-exam', async (req, res) => {
  try {
    const {
      gradeLevel = 'Lớp 9',
      examType = 'trac_nghiem',
      examScope = 'lesson',
      semester,
      includedChapters = [],
      semesterDomains = [],
      chapter = 'Chương 1: Căn bậc hai và Căn bậc ba',
      lesson = 'Bài 1: Căn bậc hai số học và Hằng đẳng thức',
      lessonKeyConcepts = [],
      lessonDescription = '',
      customTopic = '',
      durationMinutes = 15,
      totalQuestions = 10,
      difficultyRatio = { nhanBiet: 40, thongHieu: 30, vanDung: 20, vanDungCao: 10 },
      additionalNotes = '',
    } = req.body;

    const resolvedSemester: 1 | 2 | undefined =
      semester === 1 || semester === 2
        ? semester
        : examScope === 'review_hk1'
        ? 1
        : examScope === 'review_hk2'
        ? 2
        : undefined;
    const isSemesterReview = examScope === 'review_hk1' || examScope === 'review_hk2';
    const semRoman = resolvedSemester === 1 ? 'I' : 'II';
    const textbookVolume = resolvedSemester === 1 ? 'Tập 1 (Học kì I)' : 'Tập 2 (Học kì II)';

    const targetCount = Math.max(1, Math.min(50, Number(totalQuestions) || (examType === 'trac_nghiem' ? 10 : examType === 'tu_luan' ? 4 : 14)));
    const mcqCount = targetCount <= 3 ? Math.max(1, targetCount - 1) : Math.max(1, Math.round(targetCount * 0.7));
    const essayCount = Math.max(1, targetCount - mcqCount);

    const examTypeLabel =
      examType === 'trac_nghiem' ? `100% Trắc nghiệm 4 lựa chọn (A, B, C, D) - Đúng ${targetCount} câu` :
      examType === 'tu_luan' ? `100% Tự luận có barem từng bước giải chi tiết - Đúng ${targetCount} câu` :
      `Kết hợp (Trắc nghiệm khách quan ${mcqCount} câu + Tự luận ${essayCount} câu - Tổng cộng đúng ${targetCount} câu)`;

    if (!ai) {
      const { getCurriculumFallbackExam } = await import('./src/services/aiExamService.ts');
      const fallbackExam = getCurriculumFallbackExam({
        gradeLevel,
        examType,
        examScope,
        semester: resolvedSemester,
        includedChapters,
        semesterDomains,
        chapter,
        lesson,
        lessonKeyConcepts,
        lessonDescription,
        customTopic,
        durationMinutes,
        totalQuestions: targetCount,
        difficultyRatio,
        additionalNotes,
      });
      return res.json({ success: true, exam: fallbackExam, isFallback: true });
    }

    const scopePromptBlock = isSemesterReview && resolvedSemester
      ? `- LOẠI ĐỀ ĐẶC BIỆT: ĐỀ ÔN TẬP TỔNG HỢP HỌC KÌ ${semRoman} — ${textbookVolume}
- TIÊU ĐỀ BẮT BUỘC BẮT ĐẦU BẰNG: "Đề Ôn Tập Học Kì ${semRoman} - Môn Toán ${gradeLevel}"
- PHẠM VI CHƯƠNG TRÌNH ÔN TẬP HỌC KÌ ${semRoman} (${Array.isArray(includedChapters) ? includedChapters.length : 0} chương):
${Array.isArray(includedChapters) && includedChapters.length > 0 ? includedChapters.map((ch: string, idx: number) => `  ${idx + 1}. ${ch}`).join('\n') : `  Toàn bộ các chương thuộc Học kì ${semRoman} (${textbookVolume})`}
${Array.isArray(semesterDomains) && semesterDomains.length > 0 ? `- CÁC MẠCH KIẾN THỨC CẦN PHÂN BỔ ĐỒNG ĐỀU: ${semesterDomains.join(' • ')}` : ''}
${Array.isArray(lessonKeyConcepts) && lessonKeyConcepts.length > 0 ? `- KIẾN THỨC TRỌNG TÂM CẦN QUÉT ĐỦ: ${lessonKeyConcepts.slice(0, 24).join(' • ')}` : ''}`
      : `- Chương: ${chapter}
- Bài học / Trọng tâm: ${lesson}
${lessonDescription ? `- Yêu cầu cần đạt & nội dung bài học theo SGK KNTT: ${lessonDescription}` : ''}
${Array.isArray(lessonKeyConcepts) && lessonKeyConcepts.length > 0 ? `- Khái niệm cốt lõi & định lí bài học KNTT: ${lessonKeyConcepts.join(' • ')}` : ''}`;

    const semesterStrictRule = isSemesterReview && resolvedSemester
      ? `\n6. QUY TẮC BẮT BUỘC CHO ĐỀ ÔN TẬP HỌC KÌ ${semRoman}:
   - PHÂN BỔ CÂU HỎI ĐỀU KHẮP TẤT CẢ CÁC CHƯƠNG VÀ CÁC MẠCH KIẾN THỨC (Số học/Đại số, Hình học & Đo lường, Thống kê/Xác suất nếu có trong HK${resolvedSemester}) của SGK Toán ${gradeLevel} Kết nối tri thức ${textbookVolume}.
   - ${resolvedSemester === 1 ? 'TUYỆT ĐỐI KHÔNG đưa kiến thức của Học kì II (Tập 2) vào Đề ôn tập Học kì I.' : 'TẬP TRUNG TRỌNG TÂM vào kiến thức của Học kì II (Tập 2); không lặp lại phần lớn nội dung Học kì I.'}
   - Các câu tự luận nên phủ đủ cả Đại số/Số học và Hình học (kèm 1 bài toán thực tế hoặc nâng cao phân hóa theo đúng cấu trúc đề kiểm tra cuối Học kì ${semRoman} tại Việt Nam).`
      : '';

    const prompt = `Bạn là Chuyên gia Khảo thí và Tổ trưởng chuyên môn Toán cấp THCS (Trung học Cơ sở - Lớp 6, 7, 8, 9) tại Việt Nam theo Chương trình Giáo dục Phổ thông 2018.
BỘ SÁCH GIÁO KHOA BẮT BUỘC: BỘ SÁCH GIÁO KHOA TOÁN THCS "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" (NXB GIÁO DỤC VIỆT NAM - BỘ MỚI NHẤT HIỆN NAY).
Hãy biên soạn MỘT ${isSemesterReview ? `ĐỀ ÔN TẬP HỌC KÌ ${semRoman}` : 'ĐỀ KIỂM TRA'} MÔN TOÁN CHUẨN MỰC, ĐÚNG KIẾN THỨC, ĐÚNG CHƯƠNG TRÌNH THEO BỘ SÁCH KẾT NỐI TRI THỨC VỚI CUỘC SỐNG:

- Khối lớp: ${gradeLevel}
- Bộ sách giáo khoa: Kết nối tri thức với cuộc sống (Nhà xuất bản Giáo dục Việt Nam)
- Dạng bài kiểm tra: ${examTypeLabel} (mã: ${examType})
${scopePromptBlock}
${customTopic ? `- Yêu cầu bổ sung của giáo viên: ${customTopic}` : ''}
- Thời lượng làm bài: ${durationMinutes} phút
- SỐ LƯỢNG CÂU HỎI BẮT BUỘC: ĐÚNG ${targetCount} CÂU HỎI
- Tỉ lệ mức độ nhận thức:
  + Nhận biết: ${difficultyRatio?.nhanBiet || 40}%
  + Thông hiểu: ${difficultyRatio?.thongHieu || 30}%
  + Vận dụng: ${difficultyRatio?.vanDung || 20}%
  + Vận dụng cao: ${difficultyRatio?.vanDungCao || 10}%
${additionalNotes ? `- Ghi chú thêm: ${additionalNotes}` : ''}

QUY TẮC BẮT BUỘC QUAN TRỌNG NHẤT VỀ SỐ LƯỢNG CÂU HỎI:
1. BẮT BUỘC TẠO CHÍNH XÁC ĐÚNG ${targetCount} CÂU HỎI trong mảng "questions" của JSON (không được ít hơn hay nhiều hơn ${targetCount}).
2. MẢNG "questions" PHẢI CÓ CHÍNH XÁC ${targetCount} PHẦN TỬ. TUYỆT ĐỐI KHÔNG ĐƯỢC TẠO THIẾU (Không được dừng lại ở 4 hay 5 câu khi người dùng yêu cầu ${targetCount} câu).
${examType === 'ket_hop' ? `3. Với dạng đề Kết hợp, BẮT BUỘC tạo đúng ${mcqCount} câu trắc nghiệm (options, correctOptionIndex) và đúng ${essayCount} câu tự luận (có steps barem chấm), tổng cộng đúng ${targetCount} câu.` : ''}
4. Đánh số nhãn lần lượt từ "Câu 1" đến "Câu ${targetCount}".
5. Tổng điểm của toàn bộ ${targetCount} câu hỏi phải cộng lại đúng bằng 10.0 điểm.

QUY TẮC BẮT BUỘC VỀ TOÁN HỌC VÀ KHẢO THÍ THEO SÁCH KẾT NỐI TRI THỨC:
1. ĐÚNG CHƯƠNG TRÌNH VÀ BÀI HỌC KẾT NỐI TRI THỨC: Kiến thức hỏi phải nằm đúng trong phạm vi đã chỉ định thuộc bộ sách "Kết nối tri thức với cuộc sống" của NXB Giáo Dục Việt Nam. Sử dụng đúng định nghĩa, quy ước, kí hiệu toán học (như Kí hiệu tập hợp, luỹ thừa, căn thức, tỉ số lượng giác, hệ thức Viète, tứ giác nội tiếp...).
2. Đảm bảo ngôn ngữ thuần Việt, diễn đạt rõ ràng, mạch lạc, chính xác tuyệt đối về ký hiệu toán học (ví dụ: √x, x ≥ 0, y = ax + b, x², Δ...).
3. Nếu là dạng 'trac_nghiem':
   - Mỗi câu phải có 4 lựa chọn A, B, C, D rõ ràng, không mập mờ, chỉ có DUY NHẤT một đáp án đúng.
   - Các phương án nhiễu phải phản ánh các lỗi sai kinh điển của học sinh THCS.
   - Cung cấp 'explanation' (lời giải thích ngắn gọn vì sao đáp án đó đúng) và 'correctOptionIndex' (0 cho A, 1 cho B, 2 cho C, 3 cho D).
4. Nếu là dạng 'tu_luan':
   - Câu hỏi có cấu trúc bài thi tự luận chuẩn THCS.
   - Bắt buộc có 'steps' (barem từng bước giải chi tiết chấm đến 0.25đ hoặc 0.5đ).
   - Nêu 'equivalentMethods' (các cách giải khác được chấp nhận) và 'commonMistakes' (các lỗi học sinh hay mắc).
5. Trả về định dạng JSON đúng theo schema quy định.${semesterStrictRule}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            gradeLevel: { type: Type.STRING },
            subject: { type: Type.STRING },
            examType: { type: Type.STRING },
            durationMinutes: { type: Type.INTEGER },
            totalScore: { type: Type.NUMBER },
            matrixSummary: { type: Type.STRING },
            chapter: { type: Type.STRING },
            lesson: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  label: { type: Type.STRING },
                  prompt: { type: Type.STRING },
                  points: { type: Type.NUMBER },
                  level: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        text: { type: Type.STRING },
                      },
                      required: ['label', 'text'],
                    },
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  correctChoice: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepIndex: { type: Type.INTEGER },
                        content: { type: Type.STRING },
                        points: { type: Type.NUMBER },
                      },
                      required: ['stepIndex', 'content', 'points'],
                    },
                  },
                  equivalentMethods: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  commonMistakes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['id', 'type', 'label', 'prompt', 'points', 'level'],
              },
            },
          },
          required: ['title', 'gradeLevel', 'subject', 'examType', 'durationMinutes', 'totalScore', 'questions'],
        },
      },
    });

    let parsed = JSON.parse(response.text || '{}');
    const { normalizeExamQuestions, getCurriculumFallbackExam } = await import('./src/services/aiExamService.ts');

    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      parsed = getCurriculumFallbackExam({
        gradeLevel,
        examType,
        examScope,
        semester: resolvedSemester,
        includedChapters,
        semesterDomains,
        chapter,
        lesson,
        durationMinutes,
        totalQuestions: targetCount,
        difficultyRatio,
        additionalNotes,
      });
    } else {
      // Strictly enforce targetCount, correct sequential labels, and 10.0 total points
      parsed.questions = normalizeExamQuestions(
        parsed.questions,
        targetCount,
        examType,
        gradeLevel,
        chapter,
        lesson,
        resolvedSemester
      );
      parsed.totalScore = 10.0;
      parsed.examScope = examScope;
      parsed.semester = resolvedSemester;
      parsed.matrixSummary = isSemesterReview && resolvedSemester
        ? `Đề ôn tập tổng hợp Học kì ${semRoman} môn Toán ${gradeLevel} gồm đúng ${parsed.questions.length} câu bám sát chuẩn kiến thức kỹ năng SGK "Kết nối tri thức với cuộc sống" (${textbookVolume} - GDPT 2018).`
        : `Đề thi môn Toán ${gradeLevel} gồm đúng ${parsed.questions.length} câu bám sát chuẩn kiến thức kỹ năng SGK "Kết nối tri thức với cuộc sống" (NXB Giáo Dục Việt Nam - GDPT 2018).`;
    }

    res.json({ success: true, exam: parsed });
  } catch (error: any) {
    console.error('Error generating exam with Gemini:', error);
    const { getCurriculumFallbackExam } = await import('./src/services/aiExamService.ts');
    const targetCount = Math.max(1, Math.min(50, Number(req.body.totalQuestions) || 10));
    const fallbackExam = getCurriculumFallbackExam({
      ...req.body,
      totalQuestions: targetCount,
    });
    res.json({ success: true, exam: fallbackExam, isFallback: true, warning: error.message });
  }
});

// API: AI Grading Engine for Student Submissions
app.post('/api/grade', async (req, res) => {
  try {
    const {
      studentExamId,
      studentNameHint,
      studentCodeHint,
      examTitle,
      examType = 'tu_luan',
      rubric,
      images, // array of base64 data URLs or strings
    } = req.body;

    if (!images || images.length === 0) {
      return res.status(400).json({ success: false, error: 'Không tìm thấy hình ảnh bài thi của học sinh' });
    }

    if (!ai) {
      // Per user prompt requirement #6: "Nếu môi trường chưa tự cấu hình được Gemini API, hãy hoàn thiện các chức năng không cần AI trước và hướng dẫn rõ bước cấu hình còn thiếu. Không giả lập rằng AI đã hoạt động."
      return res.status(503).json({
        success: false,
        error: 'GEMINI_API_KEY chưa được cấu hình tự động trong môi trường máy chủ. Vui lòng kiểm tra lại biến môi trường của Google AI Studio.',
        configured: false,
      });
    }

    // Process parts for Gemini Multimodal & Math Text
    const contentParts: any[] = [];

    for (const img of images) {
      if (typeof img === 'string') {
        if (img.startsWith('data:image/svg+xml')) {
          // If it is an SVG data URL, decode and send as formatted SVG text for high-precision math OCR
          try {
            const rawSvg = decodeURIComponent(img.replace(/^data:image\/svg\+xml;?(utf8)?,?/, ''));
            contentParts.push({
              text: `[NỘI DUNG TRANG BÀI THI DẠNG SVG (BAO GỒM CHỮ VIẾT TAY, CÔNG THỨC VÀ HÌNH HỌC)]:\n${rawSvg}\n`,
            });
          } catch (e) {
            contentParts.push({ text: `[DỮ LIỆU BÀI THI]:\n${img.slice(0, 500)}...\n` });
          }
        } else {
          // Raster image (JPG, PNG)
          let mimeType = 'image/jpeg';
          let data = img;
          const matches = img.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
          if (matches) {
            mimeType = matches[1];
            data = matches[2];
          }
          contentParts.push({
            inlineData: {
              mimeType,
              data,
            },
          });
        }
      } else if (img && img.data) {
        contentParts.push({
          inlineData: {
            mimeType: img.mimeType || 'image/jpeg',
            data: img.data.replace(/^data:image\/[a-zA-Z+]+;base64,/, ''),
          },
        });
      }
    }

    const rubricText = typeof rubric === 'string' ? rubric : JSON.stringify(rubric, null, 2);

    const promptText = `Bạn là một giám khảo chấm thi môn Toán THCS kỳ cựu và nghiêm cẩn tại Việt Nam, tuân thủ tuyệt đối quy chế chấm thi của Bộ Giáo dục và Đào tạo.
Nhiệm vụ của bạn là kiểm tra bài thi viết tay của học sinh được đính kèm và chấm điểm theo đúng barem của giáo viên.

THÔNG TIN BÀI THI:
- Tên bài kiểm tra: ${examTitle || 'Kiểm tra Toán THCS'}
- Gợi ý tên học sinh (nếu đọc được trên đầu bài): ${studentNameHint || 'Chưa rõ'}
- Gợi ý mã số học sinh (SBD): ${studentCodeHint || 'Chưa rõ'}
- Loại bài thi: ${examType}

HƯỚNG DẪN CHẤM & BAREM ĐIỂM CỦA GIÁO VIÊN:
${rubricText}

QUY TẮC CHẤM TỰ LUẬN BẮT BUỘC (TUÂN THỦ NGHIÊM NGẶT):
1. Đọc kỹ từng chữ viết tay, công thức đại số, ký hiệu toán học và hình vẽ hình học của học sinh.
2. Tách rõ từng câu, từng ý và đối chiếu với barem.
3. Chấp nhận các cách giải tương đương nếu lập luận toán học đúng (ví dụ phương pháp thế thay vì cộng đại số, hoặc dùng BĐT khác nhưng suy luận đúng).
4. KHÔNG trừ điểm 2 lần cho cùng một lỗi: Nếu học sinh tính sai ở bước đầu nhưng các bước sau biến đổi và lập luận hoàn toàn đúng theo kết quả sai đó thì chỉ trừ điểm bước đầu, không trừ tiếp ở các bước sau nếu barem không bắt buộc.
5. Phân biệt rõ: Lỗi lập luận (thiếu căn cứ logic), Lỗi tính toán (cộng trừ nhân chia sai), và Lỗi trình bày (thiếu kết luận, thiếu ĐKXĐ).
6. KHÔNG coi ảnh mờ hoặc chữ khó đọc là sai. Nếu mờ hoặc nghi ngờ, hãy đánh dấu "needsReview": true và giải thích lý do cụ thể.
7. Đối với bài hình học: Xét cả hình vẽ, giả thiết, kết luận và lập luận; không chỉ nhìn hình minh họa.
8. Kiểm tra phép cộng điểm: Tổng điểm các câu phải bằng đúng tổng điểm AI đề xuất, không vượt quá điểm tối đa.

Hãy xuất kết quả phân tích theo đúng cấu trúc JSON sau:`;

    contentParts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: contentParts,
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            studentNameDetected: { type: Type.STRING },
            studentCodeDetected: { type: Type.STRING },
            overallSummary: { type: Type.STRING },
            confidence: {
              type: Type.STRING,
              description: "high, medium, or low",
            },
            needsReview: { type: Type.BOOLEAN },
            reviewReason: { type: Type.STRING },
            totalAiScore: { type: Type.NUMBER },
            totalMaxScore: { type: Type.NUMBER },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionId: { type: Type.STRING },
                  questionLabel: { type: Type.STRING },
                  maxScore: { type: Type.NUMBER },
                  aiScore: { type: Type.NUMBER },
                  recognizedSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  errorsDetected: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  feedback: { type: Type.STRING },
                  status: {
                    type: Type.STRING,
                    description: "correct, partial, or incorrect",
                  },
                },
                required: [
                  'questionId',
                  'questionLabel',
                  'maxScore',
                  'aiScore',
                  'recognizedSteps',
                  'errorsDetected',
                  'feedback',
                  'status',
                ],
              },
            },
          },
          required: [
            'studentNameDetected',
            'overallSummary',
            'confidence',
            'needsReview',
            'totalAiScore',
            'totalMaxScore',
            'questions',
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');

    // Server-Side Mathematical Validation & Bounding (Section F):
    // 1. Every question score must be >= 0 and <= question.maxScore
    // 2. Total score must be the exact sum of questions, bounded by totalMaxScore
    let calculatedSum = 0;
    if (Array.isArray(parsedData.questions)) {
      parsedData.questions = parsedData.questions.map((q: any) => {
        const maxScore = Number(q.maxScore) || 2.0;
        let aiScore = Number(q.aiScore) || 0;
        aiScore = Math.max(0, Math.min(aiScore, maxScore));
        aiScore = Number(aiScore.toFixed(2));
        calculatedSum += aiScore;
        return {
          ...q,
          maxScore,
          aiScore,
        };
      });
    }

    const totalMax = Number(parsedData.totalMaxScore) || 10.0;
    parsedData.totalAiScore = Number(Math.min(calculatedSum, totalMax).toFixed(2));

    res.json({
      success: true,
      source: 'gemini-3.8-flash-live',
      data: parsedData,
    });
  } catch (err: any) {
    console.error('Error in /api/grade:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Lỗi xử lý Gemini AI khi chấm bài',
    });
  }
});

// =========================================================================
// PHÂN HỆ THI TRẮC NGHIỆM ONLINE (ONLINE EXAM SUBSYSTEM SERVER ENDPOINTS)
// =========================================================================

// In-Memory Cloud Firestore Ready Collections
interface OnlineExamData {
  id: string;
  teacherId: string;
  title: string;
  gradeLevel: string;
  classId: string;
  className: string;
  subject: string;
  durationMinutes: number;
  totalScore: number;
  joinCode: string;
  isOpen: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showScoreImmediately: boolean;
  createdAt: string;
  questions: Array<{
    id: string;
    examId: string;
    orderIndex: number;
    prompt: string;
    options: Array<{ id: string; label: string; text: string }>;
    points: number;
  }>;
}

const onlineExamsDb: OnlineExamData[] = [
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
          { id: 'opt-1a', label: 'A', text: '9' },
          { id: 'opt-1b', label: 'B', text: '-9' },
          { id: 'opt-1c', label: 'C', text: '±9' },
          { id: 'opt-1d', label: 'D', text: '81' },
        ],
      },
      {
        id: 'oq-02',
        examId: 'oexam-01',
        orderIndex: 2,
        prompt: 'Biểu thức √(2x - 4) có nghĩa (xác định) khi và chỉ khi:',
        points: 2.0,
        options: [
          { id: 'opt-2a', label: 'A', text: 'x ≥ 2' },
          { id: 'opt-2b', label: 'B', text: 'x > 2' },
          { id: 'opt-2c', label: 'C', text: 'x ≤ 2' },
          { id: 'opt-2d', label: 'D', text: 'x ≥ -2' },
        ],
      },
      {
        id: 'oq-03',
        examId: 'oexam-01',
        orderIndex: 3,
        prompt: 'Rút gọn biểu thức √((3 - √10)²) ta được kết quả là:',
        points: 2.0,
        options: [
          { id: 'opt-3a', label: 'A', text: '√10 - 3' },
          { id: 'opt-3b', label: 'B', text: '3 - √10' },
          { id: 'opt-3c', label: 'C', text: '±(3 - √10)' },
          { id: 'opt-3d', label: 'D', text: '1' },
        ],
      },
      {
        id: 'oq-04',
        examId: 'oexam-01',
        orderIndex: 4,
        prompt: 'Cho tam giác ABC vuông tại A có AB = 6 cm, AC = 8 cm. Độ dài đường cao AH ứng với cạnh huyền BC là:',
        points: 2.0,
        options: [
          { id: 'opt-4a', label: 'A', text: '4,8 cm' },
          { id: 'opt-4b', label: 'B', text: '5,0 cm' },
          { id: 'opt-4c', label: 'C', text: '4,2 cm' },
          { id: 'opt-4d', label: 'D', text: '3,6 cm' },
        ],
      },
      {
        id: 'oq-05',
        examId: 'oexam-01',
        orderIndex: 5,
        prompt: 'Giá trị của biểu thức P = sin 30° + cos 60° bằng:',
        points: 2.0,
        options: [
          { id: 'opt-5a', label: 'A', text: '1' },
          { id: 'opt-5b', label: 'B', text: '√3' },
          { id: 'opt-5c', label: 'C', text: '√3 / 2' },
          { id: 'opt-5d', label: 'D', text: '1/2' },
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
        prompt: 'Hai tam giác đồng dạng với nhau theo tỉ số k thì tỉ số diện tích tương ứng bằng:',
        points: 2.5,
        options: [
          { id: 'opt-9a', label: 'A', text: 'k²' },
          { id: 'opt-9b', label: 'B', text: 'k' },
          { id: 'opt-9c', label: 'C', text: '2k' },
          { id: 'opt-9d', label: 'D', text: '√k' },
        ],
      },
    ],
  },
];

// Secret Master Answer Keys - NEVER SENT TO STUDENT CLIENT
const onlineAnswerKeysDb: Record<string, string> = {
  'oq-01': 'opt-1a',
  'oq-02': 'opt-2a',
  'oq-03': 'opt-3a',
  'oq-04': 'opt-4a',
  'oq-05': 'opt-5a',
  'oq-06': 'opt-6a',
  'oq-07': 'opt-7a',
  'oq-08': 'opt-8a',
  'oq-09': 'opt-9a',
};

// Registered students roster for validation
const registeredStudentsDb: Array<{ id: string; code: string; name: string; classId: string }> = [
  { id: 'st-01', code: 'HS-0901', name: 'Bùi Gia Bảo', classId: 'class-9a1' },
  { id: 'st-02', code: 'HS-0902', name: 'Nguyễn Văn An', classId: 'class-9a1' },
  { id: 'st-03', code: 'HS-0903', name: 'Lê Hoàng Long', classId: 'class-9a1' },
  { id: 'st-04', code: 'HS-0904', name: 'Phạm Thu Hà', classId: 'class-9a1' },
  { id: 'st-05', code: 'HS-0905', name: 'Vũ Minh Khôi', classId: 'class-9a1' },
  { id: 'st-06', code: 'HS-0906', name: 'Đặng Quốc Tuấn', classId: 'class-9a1' },
  { id: 'st-07', code: 'HS-0907', name: 'Hoàng Minh Châu', classId: 'class-9a1' },
  { id: 'st-08', code: 'HS-0908', name: 'Trần Đình Trọng', classId: 'class-9a1' },
  { id: 'st-09', code: 'HS-0801', name: 'Trần Thị Mai', classId: 'class-8b1' },
  { id: 'st-10', code: 'HS-0802', name: 'Ngô Đức Thắng', classId: 'class-8b1' },
];

interface OnlineAttemptData {
  attemptId: string;
  examId: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  className: string;
  status: 'in_progress' | 'submitted' | 'auto_submitted' | 'rejected' | 'invalidated';
  startedAt: string;
  deadlineAt: string;
  submittedAt?: string;
  questionOrder: string[];
  shuffledOptions: Record<string, string[]>;
  answers: Record<string, string>;
  score?: number;
  maxScore: number;
  correctCount?: number;
  createdAt: string;
  updatedAt: string;
  sessionToken: string;
}

const onlineAttemptsDb: OnlineAttemptData[] = [
  {
    attemptId: 'att-01',
    examId: 'oexam-01',
    studentId: 'st-02',
    studentCode: 'HS-0902',
    studentName: 'Nguyễn Văn An',
    className: '9A1',
    status: 'submitted',
    startedAt: '15/10/2026 08:00:00',
    deadlineAt: '15/10/2026 08:15:00',
    submittedAt: '15/10/2026 08:12:30',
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
    createdAt: '15/10/2026 08:00:00',
    updatedAt: '15/10/2026 08:12:30',
    sessionToken: 'token-att-01-sample',
  },
];

const onlineAuditLogsDb: Array<{
  id: string;
  examId: string;
  attemptId?: string;
  studentId?: string;
  teacherId?: string;
  action: string;
  reason?: string;
  timestamp: string;
}> = [
  {
    id: 'log-01',
    examId: 'oexam-01',
    teacherId: 'tch-01',
    action: 'Tạo phòng thi trắc nghiệm trực tuyến',
    reason: 'Khởi tạo đề kiểm tra 15 phút',
    timestamp: '15/10/2026 07:30',
  },
];

// Helper: Shuffle array
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// =========================================================================
// FIRESTORE TRANSACTION MANAGER (ACID Isolation & Concurrency Lock)
// Simulates Firestore document-level atomic transaction locks to guarantee
// that concurrent requests for the exact same [examId, studentCode] cannot
// create duplicate attempts under high concurrency.
// =========================================================================
const attemptLockQueues = new Map<string, Promise<any>>();

async function runInAttemptTransaction<T>(key: string, fn: () => Promise<T> | T): Promise<T> {
  const previous = attemptLockQueues.get(key) || Promise.resolve();
  let release: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  attemptLockQueues.set(key, current);

  try {
    await previous;
    return await fn();
  } finally {
    release!();
    if (attemptLockQueues.get(key) === current) {
      attemptLockQueues.delete(key);
    }
  }
}

// 1. GET /api/online-exams (Teacher List Online Exams with Attempt Stats)
app.get('/api/online-exams', (req, res) => {
  const teacherId = req.query.teacherId as string;
  let exams = onlineExamsDb;

  // RBAC: If teacherId is provided, filter exams accessible to that teacher
  if (teacherId) {
    exams = exams.filter((e) => e.teacherId === teacherId);
  }

  // Calculate stats for each exam
  const result = exams.map((exam) => {
    const attempts = onlineAttemptsDb.filter((a) => a.examId === exam.id);
    const inProgressCount = attempts.filter((a) => a.status === 'in_progress').length;
    const submittedCount = attempts.filter((a) => a.status === 'submitted' || a.status === 'auto_submitted').length;
    
    const submittedScores = attempts
      .filter((a) => (a.status === 'submitted' || a.status === 'auto_submitted') && a.score !== undefined)
      .map((a) => a.score as number);
    
    const avgScore = submittedScores.length > 0
      ? Number((submittedScores.reduce((acc, s) => acc + s, 0) / submittedScores.length).toFixed(1))
      : 0;

    return {
      ...exam,
      stats: {
        totalAttempts: attempts.length,
        inProgressCount,
        submittedCount,
        avgScore,
      },
    };
  });

  res.json({ success: true, exams: result });
});

// 2. POST /api/online-exams (Teacher Create Online Exam)
app.post('/api/online-exams', (req, res) => {
  try {
    const {
      teacherId,
      title,
      gradeLevel = 'Lớp 9',
      classId,
      className,
      durationMinutes = 15,
      totalScore = 10.0,
      joinCode,
      shuffleQuestions = true,
      shuffleOptions = true,
      showScoreImmediately = true,
      questions = [],
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Tiêu đề đề thi không được để trống.' });
    }

    if (!joinCode || !joinCode.trim()) {
      return res.status(400).json({ success: false, error: 'Mã tham gia phòng thi không được để trống.' });
    }

    const examId = `oexam-${Date.now()}`;
    const cleanJoinCode = joinCode.trim().toUpperCase();

    // Check duplicate join code among open exams
    const duplicate = onlineExamsDb.find((e) => e.isOpen && e.joinCode === cleanJoinCode);
    if (duplicate) {
      return res.status(400).json({ success: false, error: `Mã tham gia ${cleanJoinCode} đã được dùng cho bài thi khác.` });
    }

    // Process questions and separate secret answer keys
    const processedQuestions: any[] = [];
    questions.forEach((q: any, idx: number) => {
      const qId = q.id || `oq-${Date.now()}-${idx}`;
      processedQuestions.push({
        id: qId,
        examId,
        orderIndex: idx + 1,
        prompt: q.prompt,
        points: Number(q.points) || (totalScore / Math.max(1, questions.length)),
        options: (q.options || []).map((opt: any, oIdx: number) => ({
          id: opt.id || `opt-${qId}-${oIdx}`,
          label: opt.label || String.fromCharCode(65 + oIdx),
          text: opt.text,
        })),
      });

      // Secure answer key in backend storage
      if (q.correctOptionId) {
        onlineAnswerKeysDb[qId] = q.correctOptionId;
      }
    });

    const newExam: OnlineExamData = {
      id: examId,
      teacherId: teacherId || 'tch-01',
      title: title.trim(),
      gradeLevel,
      classId: classId || 'class-9a1',
      className: className || '9A1',
      subject: 'Toán học',
      durationMinutes: Number(durationMinutes) || 15,
      totalScore: Number(totalScore) || 10.0,
      joinCode: cleanJoinCode,
      isOpen: true,
      shuffleQuestions: !!shuffleQuestions,
      shuffleOptions: !!shuffleOptions,
      showScoreImmediately: !!showScoreImmediately,
      createdAt: new Date().toLocaleDateString('vi-VN'),
      questions: processedQuestions,
    };

    onlineExamsDb.unshift(newExam);

    onlineAuditLogsDb.unshift({
      id: `log-${Date.now()}`,
      examId,
      teacherId: teacherId || 'tch-01',
      action: 'Tạo bài thi trắc nghiệm online mới',
      reason: `Tiêu đề: ${title}, Số câu: ${processedQuestions.length}`,
      timestamp: new Date().toLocaleString('vi-VN'),
    });

    res.json({ success: true, exam: newExam });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Lỗi khi tạo đề thi online.' });
  }
});

// 3. PATCH /api/online-exams/:id/toggle (Toggle open/close exam)
app.patch('/api/online-exams/:id/toggle', (req, res) => {
  const { id } = req.params;
  const exam = onlineExamsDb.find((e) => e.id === id);
  if (!exam) {
    return res.status(404).json({ success: false, error: 'Không tìm thấy bài thi.' });
  }

  exam.isOpen = !exam.isOpen;

  onlineAuditLogsDb.unshift({
    id: `log-${Date.now()}`,
    examId: id,
    action: exam.isOpen ? 'Mở bài thi cho học sinh làm bài' : 'Đóng bài thi',
    timestamp: new Date().toLocaleString('vi-VN'),
  });

  res.json({ success: true, isOpen: exam.isOpen });
});

// 4. GET /api/online-exams/:id/attempts (Teacher view all attempts for an exam)
app.get('/api/online-exams/:id/attempts', (req, res) => {
  const { id } = req.params;
  const exam = onlineExamsDb.find((e) => e.id === id);
  if (!exam) {
    return res.status(404).json({ success: false, error: 'Không tìm thấy bài thi.' });
  }

  const attempts = onlineAttemptsDb.filter((a) => a.examId === id);
  const auditLogs = onlineAuditLogsDb.filter((l) => l.examId === id);

  res.json({ success: true, exam, attempts, auditLogs });
});

// 5. POST /api/online-exam/verify-student (Public Student Verification & Attempt Creation with Firestore Transaction Isolation)
app.post('/api/online-exam/verify-student', async (req, res) => {
  try {
    const { studentName, studentCode, joinCode } = req.body;

    if (!studentName || !studentName.trim() || !studentCode || !studentCode.trim() || !joinCode || !joinCode.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Vui lòng nhập đầy đủ Họ và tên, Mã học sinh (SBD) và Mã tham gia phòng thi.',
      });
    }

    const cleanCode = studentCode.trim().toUpperCase();
    const cleanJoinCode = joinCode.trim().toUpperCase();
    const cleanName = studentName.trim().toLowerCase();

    // 1. Check if exam exists with joinCode
    const exam = onlineExamsDb.find((e) => e.joinCode.toUpperCase() === cleanJoinCode);
    if (!exam) {
      return res.status(404).json({
        success: false,
        code: 'INVALID_JOIN_CODE',
        error: `Mã tham gia "${cleanJoinCode}" không tồn tại hoặc đã bị thu hồi.`,
      });
    }

    // 2. Check if exam is open
    if (!exam.isOpen) {
      return res.status(403).json({
        success: false,
        code: 'EXAM_CLOSED',
        error: `Bài thi "${exam.title}" hiện đang đóng bởi giáo viên bộ môn.`,
      });
    }

    // 3. Match studentCode in assigned class roster
    const matchedStudent = registeredStudentsDb.find(
      (s) => s.code.toUpperCase() === cleanCode && s.classId === exam.classId
    );

    if (!matchedStudent) {
      return res.status(403).json({
        success: false,
        code: 'STUDENT_NOT_IN_CLASS',
        error: `Học sinh có mã "${cleanCode}" không thuộc danh sách lớp ${exam.className} được phép làm bài kiểm tra này.`,
      });
    }

    // 4. Validate Student Name matches record
    const studentDbName = matchedStudent.name.toLowerCase();
    if (!studentDbName.includes(cleanName) && !cleanName.includes(studentDbName)) {
      return res.status(400).json({
        success: false,
        code: 'NAME_MISMATCH',
        error: `Họ tên "${studentName}" không khớp với hồ sơ học sinh (SBD: ${cleanCode}). Vui lòng kiểm tra lại.`,
      });
    }

    // 5. ATOMIC FIRESTORE TRANSACTION: Lock on attempt document key `${examId}_${cleanCode}`
    const attemptDocKey = `${exam.id}_${cleanCode}`;

    const txResult = await runInAttemptTransaction(attemptDocKey, async () => {
      const serverNow = new Date();
      const existingAttempt = onlineAttemptsDb.find(
        (a) => a.examId === exam.id && a.studentCode.toUpperCase() === cleanCode
      );

      if (existingAttempt) {
        // If already submitted, return recorded official score and reject new attempt
        if (existingAttempt.status === 'submitted' || existingAttempt.status === 'auto_submitted') {
          return {
            status: 400,
            body: {
              success: false,
              code: 'ALREADY_SUBMITTED',
              error: `Học sinh ${matchedStudent.name} đã hoàn thành và nộp bài thi này. Mỗi học sinh chỉ có duy nhất 1 lượt làm bài hợp lệ.`,
              submittedResult: {
                score: existingAttempt.score,
                maxScore: existingAttempt.maxScore,
                submittedAt: existingAttempt.submittedAt,
                totalQuestions: exam.questions.length,
              },
            },
          };
        }

        // Check server deadline
        const deadline = new Date(existingAttempt.deadlineAt);
        if (serverNow > deadline) {
          // Auto-close expired attempt
          existingAttempt.status = 'auto_submitted';
          existingAttempt.submittedAt = deadline.toLocaleString('vi-VN');
          
          let score = 0;
          let correctCount = 0;
          exam.questions.forEach((q) => {
            const selected = existingAttempt.answers[q.id];
            const correct = onlineAnswerKeysDb[q.id];
            if (selected && selected === correct) {
              score += q.points;
              correctCount++;
            }
          });
          existingAttempt.score = Number(Math.min(score, exam.totalScore).toFixed(2));
          existingAttempt.correctCount = correctCount;

          return {
            status: 400,
            body: {
              success: false,
              code: 'DEADLINE_EXPIRED',
              error: 'Thời gian làm bài đã kết thúc theo giờ máy chủ. Bài làm đã được tự động chốt và nộp.',
              submittedResult: {
                score: existingAttempt.score,
                maxScore: existingAttempt.maxScore,
                submittedAt: existingAttempt.submittedAt,
                totalQuestions: exam.questions.length,
              },
            },
          };
        }

        // Resume existing in_progress attempt: preserves exact question order, option order, and saved answers
        const payloadQuestions = assembleStudentQuestions(exam, existingAttempt.questionOrder, existingAttempt.shuffledOptions);
        const secondsRemaining = Math.max(0, Math.floor((deadline.getTime() - serverNow.getTime()) / 1000));

        return {
          status: 200,
          body: {
            success: true,
            isResume: true,
            message: 'Khôi phục tiến trình làm bài đang dang dở của bạn.',
            serverTime: serverNow.toISOString(),
            attempt: {
              attemptId: existingAttempt.attemptId,
              docId: attemptDocKey,
              examId: exam.id,
              title: exam.title,
              className: exam.className,
              studentName: matchedStudent.name,
              studentCode: matchedStudent.code,
              startedAt: existingAttempt.startedAt,
              deadlineAt: existingAttempt.deadlineAt,
              serverCurrentTime: serverNow.toISOString(),
              secondsRemaining,
              durationMinutes: exam.durationMinutes,
              totalScore: exam.totalScore,
              questions: payloadQuestions,
              savedAnswers: existingAttempt.answers,
            },
            sessionToken: existingAttempt.sessionToken,
          },
        };
      }

      // 6. Create New Attempt atomically inside transaction
      const attemptId = `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const deadlineAt = new Date(serverNow.getTime() + exam.durationMinutes * 60 * 1000);

      // Shuffle questions if enabled
      const questionOrder = exam.shuffleQuestions
        ? shuffle(exam.questions.map((q) => q.id))
        : exam.questions.map((q) => q.id);

      // Shuffle options for each question if enabled
      const shuffledOptions: Record<string, string[]> = {};
      exam.questions.forEach((q) => {
        shuffledOptions[q.id] = exam.shuffleOptions
          ? shuffle(q.options.map((opt) => opt.id))
          : q.options.map((opt) => opt.id);
      });

      const sessionToken = `sess-${attemptId}-${Math.random().toString(36).slice(2, 10)}`;

      const newAttempt: OnlineAttemptData = {
        attemptId,
        examId: exam.id,
        studentId: matchedStudent.id,
        studentCode: matchedStudent.code,
        studentName: matchedStudent.name,
        className: exam.className,
        status: 'in_progress',
        startedAt: serverNow.toISOString(),
        deadlineAt: deadlineAt.toISOString(),
        questionOrder,
        shuffledOptions,
        answers: {},
        maxScore: exam.totalScore,
        createdAt: serverNow.toISOString(),
        updatedAt: serverNow.toISOString(),
        sessionToken,
      };

      onlineAttemptsDb.push(newAttempt);

      onlineAuditLogsDb.unshift({
        id: `log-${Date.now()}`,
        examId: exam.id,
        attemptId,
        studentId: matchedStudent.id,
        action: `[Giao dịch Firestore] Khởi tạo lượt thi cho học sinh ${matchedStudent.name} (${matchedStudent.code})`,
        reason: `Mã phòng ${exam.joinCode}, thời lượng ${exam.durationMinutes}p, thời gian máy chủ: ${serverNow.toLocaleTimeString('vi-VN')}`,
        timestamp: serverNow.toLocaleString('vi-VN'),
      });

      const payloadQuestions = assembleStudentQuestions(exam, questionOrder, shuffledOptions);
      const secondsRemaining = exam.durationMinutes * 60;

      return {
        status: 200,
        body: {
          success: true,
          isResume: false,
          serverTime: serverNow.toISOString(),
          attempt: {
            attemptId,
            docId: attemptDocKey,
            examId: exam.id,
            title: exam.title,
            className: exam.className,
            studentName: matchedStudent.name,
            studentCode: matchedStudent.code,
            startedAt: newAttempt.startedAt,
            deadlineAt: newAttempt.deadlineAt,
            serverCurrentTime: serverNow.toISOString(),
            secondsRemaining,
            durationMinutes: exam.durationMinutes,
            totalScore: exam.totalScore,
            questions: payloadQuestions,
            savedAnswers: {},
          },
          sessionToken,
        },
      };
    });

    return res.status(txResult.status).json(txResult.body);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Lỗi xác thực học sinh.' });
  }
});

// Helper: Build questions payload in student's assigned shuffled order, omitting answer keys
function assembleStudentQuestions(exam: OnlineExamData, questionOrder: string[], shuffledOptions: Record<string, string[]>) {
  return questionOrder.map((qId, qIdx) => {
    const originalQ = exam.questions.find((q) => q.id === qId)!;
    const optionIds = shuffledOptions[qId] || originalQ.options.map((o) => o.id);
    
    const assembledOptions = optionIds.map((optId, oIdx) => {
      const origOpt = originalQ.options.find((o) => o.id === optId)!;
      return {
        id: origOpt.id,
        label: String.fromCharCode(65 + oIdx), // Relabel A, B, C, D in shuffled order
        text: origOpt.text,
      };
    });

    return {
      id: originalQ.id,
      orderIndex: qIdx + 1,
      prompt: originalQ.prompt,
      points: originalQ.points,
      options: assembledOptions,
    };
  });
}

// 6. POST /api/online-exam/save-answer (Auto-save student's answer with Server Clock & Lockdown Validation)
app.post('/api/online-exam/save-answer', async (req, res) => {
  try {
    const { attemptId, sessionToken, questionId, selectedOptionId } = req.body;

    const attempt = onlineAttemptsDb.find((a) => a.attemptId === attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy phiên làm bài.' });
    }

    if (attempt.sessionToken !== sessionToken) {
      return res.status(403).json({ success: false, error: 'Phiên làm bài không hợp lệ hoặc đã hết hạn.' });
    }

    // ANTI-TAMPER: Strictly reject modifications once submitted or locked
    if (attempt.status !== 'in_progress') {
      return res.status(403).json({ 
        success: false, 
        code: 'ATTEMPT_LOCKED',
        error: 'Bài làm đã nộp hoặc bị khóa. Không được phép chỉnh sửa câu trả lời.' 
      });
    }

    // SERVER CLOCK VALIDATION: Verify against server deadline
    const serverNow = new Date();
    if (serverNow > new Date(attempt.deadlineAt)) {
      return res.status(403).json({ 
        success: false, 
        code: 'DEADLINE_EXPIRED',
        error: 'Đã hết giờ làm bài theo đồng hồ máy chủ. Không thể lưu thêm câu trả lời.' 
      });
    }

    // QUESTION VALIDATION: Ensure question belongs to this attempt
    if (!attempt.questionOrder.includes(questionId)) {
      return res.status(400).json({ success: false, error: 'Câu hỏi không thuộc đề kiểm tra này.' });
    }

    attempt.answers[questionId] = selectedOptionId;
    attempt.updatedAt = serverNow.toISOString();

    res.json({ 
      success: true, 
      savedAt: attempt.updatedAt,
      serverTime: serverNow.toISOString(),
      questionId,
      selectedOptionId,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Lỗi khi lưu đáp án.' });
  }
});

// 7. POST /api/online-exam/submit (Submit Exam with Firestore Transaction Isolation & Deterministic Grading)
app.post('/api/online-exam/submit', async (req, res) => {
  try {
    const { attemptId, sessionToken, finalAnswers } = req.body;

    const attempt = onlineAttemptsDb.find((a) => a.attemptId === attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy phiên làm bài.' });
    }

    if (attempt.sessionToken !== sessionToken) {
      return res.status(403).json({ success: false, error: 'Phiên làm bài không hợp lệ.' });
    }

    const attemptDocKey = `${attempt.examId}_${attempt.studentCode.toUpperCase()}`;

    const txResult = await runInAttemptTransaction(attemptDocKey, async () => {
      // Idempotent & Anti-Tamper: If already submitted, return recorded official score
      if (attempt.status === 'submitted' || attempt.status === 'auto_submitted') {
        return {
          success: true,
          alreadySubmitted: true,
          score: attempt.score,
          maxScore: attempt.maxScore,
          correctCount: attempt.correctCount,
          submittedAt: attempt.submittedAt,
          message: 'Bài thi đã được nộp trước đó. Điểm số chính thức không thể chỉnh sửa.',
        };
      }

      // Update with final answers if provided
      if (finalAnswers && typeof finalAnswers === 'object') {
        Object.assign(attempt.answers, finalAnswers);
      }

      const exam = onlineExamsDb.find((e) => e.id === attempt.examId)!;

      // DETERMINISTIC SERVER-SIDE GRADING (NO GEMINI CALL FOR FIXED MC QUESTIONS)
      let totalScore = 0;
      let correctCount = 0;

      exam.questions.forEach((q) => {
        const studentChosenOptionId = attempt.answers[q.id];
        const masterCorrectOptionId = onlineAnswerKeysDb[q.id];

        if (studentChosenOptionId && studentChosenOptionId === masterCorrectOptionId) {
          totalScore += q.points;
          correctCount++;
        }
      });

      // Bound check
      totalScore = Math.max(0, Math.min(totalScore, exam.totalScore));
      totalScore = Number(totalScore.toFixed(2));

      const serverSubmittedAt = new Date().toLocaleString('vi-VN');
      attempt.status = 'submitted';
      attempt.score = totalScore;
      attempt.correctCount = correctCount;
      attempt.submittedAt = serverSubmittedAt;
      attempt.updatedAt = new Date().toISOString();

      onlineAuditLogsDb.unshift({
        id: `log-${Date.now()}`,
        examId: exam.id,
        attemptId,
        studentId: attempt.studentId,
        action: `[Giao dịch Hoàn tất] Học sinh ${attempt.studentName} nộp bài thành công`,
        reason: `Đạt ${totalScore}/${exam.totalScore}đ (${correctCount}/${exam.questions.length} câu đúng)`,
        timestamp: serverSubmittedAt,
      });

      // Return student result: ONLY total score and submission time.
      // Strictly NO answer keys, correct choices, or internal details returned!
      return {
        success: true,
        score: totalScore,
        maxScore: exam.totalScore,
        totalQuestions: exam.questions.length,
        correctCount: exam.showScoreImmediately ? correctCount : undefined,
        submittedAt: serverSubmittedAt,
        message: 'Bài thi trắc nghiệm của bạn đã được ghi nhận thành công vào cơ sở dữ liệu.',
      };
    });

    res.json(txResult);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Lỗi khi nộp bài.' });
  }
});

// 8. POST /api/online-exam/teacher/reopen-attempt (Teacher Reopen Attempt with Audit Log)
app.post('/api/online-exam/teacher/reopen-attempt', (req, res) => {
  const { teacherId, attemptId, reason } = req.body;

  const attempt = onlineAttemptsDb.find((a) => a.attemptId === attemptId);
  if (!attempt) {
    return res.status(404).json({ success: false, error: 'Không tìm thấy lượt làm bài.' });
  }

  const exam = onlineExamsDb.find((e) => e.id === attempt.examId);
  if (!exam) {
    return res.status(404).json({ success: false, error: 'Không tìm thấy bài thi.' });
  }

  // Extend deadline by 15 minutes and set status back to in_progress
  const newDeadline = new Date(Date.now() + 15 * 60 * 1000);
  attempt.status = 'in_progress';
  attempt.deadlineAt = newDeadline.toISOString();
  attempt.submittedAt = undefined;

  onlineAuditLogsDb.unshift({
    id: `log-${Date.now()}`,
    examId: exam.id,
    attemptId,
    teacherId: teacherId || 'tch-01',
    action: `Giáo viên mở lại lượt làm bài cho học sinh ${attempt.studentName}`,
    reason: reason || 'Mở lại làm bài do sự cố mạng',
    timestamp: new Date().toLocaleString('vi-VN'),
  });

  res.json({ success: true, message: 'Đã mở lại lượt làm bài thành công.' });
});

// Setup Vite or Static File Serving
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`MathGrade AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
