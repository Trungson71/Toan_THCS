import React from 'react';
import { MathRenderer, cleanOptionText } from './MathRenderer';
import { MathIllustration } from './MathIllustration';
import { Printer, Check } from 'lucide-react';

/**
 * Cute Smiley Flower Badge (Exactly matches user reference image top-left decoration)
 */
export const SmileyFlowerIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg className={`${className} drop-shadow-sm select-none`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* 5 Sunny Yellow Petals */}
    <circle cx="50" cy="22" r="19" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
    <circle cx="76.6" cy="41.3" r="19" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
    <circle cx="66.5" cy="72.7" r="19" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
    <circle cx="33.5" cy="72.7" r="19" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
    <circle cx="23.4" cy="41.3" r="19" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
    {/* Flower Center */}
    <circle cx="50" cy="50" r="22" fill="#FDE047" stroke="#EAB308" strokeWidth="2.5" />
    {/* Smiling Eyes */}
    <ellipse cx="43" cy="46" rx="2.5" ry="3.5" fill="#713F12" />
    <ellipse cx="57" cy="46" rx="2.5" ry="3.5" fill="#713F12" />
    {/* Rosy Cheeks */}
    <circle cx="38" cy="53" r="3" fill="#FB7185" opacity="0.65" />
    <circle cx="62" cy="53" r="3" fill="#FB7185" opacity="0.65" />
    {/* Smile Arc */}
    <path d="M43 53 C46 60, 54 60, 57 53" stroke="#713F12" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export interface ExamPaperSheetProps {
  title?: string;
  subTitle?: string;
  examCodeBadge?: string; // e.g. "ĐỀ SỐ 01"
  schoolName?: string;
  studentName?: string;
  studentCode?: string;
  classNameStr?: string;
  gradeLevel?: string;
  durationMinutes?: number;
  subject?: string;
  academicYear?: string;
  referenceNote?: string;
  questions: any[];
  selectedAnswers?: Record<string, string>;
  onSelectOption?: (questionId: string, optionId: string) => void;
  isReadOnly?: boolean;
  scoreResult?: {
    score: number;
    maxScore: number;
    correctCount?: number;
    totalQuestions?: number;
    teacherComment?: string;
    submittedAt?: string;
  } | null;
  onPrint?: () => void;
}

export const ExamPaperSheet: React.FC<ExamPaperSheetProps> = React.memo(({
  title = 'ĐỀ KIỂM TRA ĐỊNH KỲ',
  subTitle = 'ĐỀ KIỂM TRA HỌC KỲ I –',
  examCodeBadge = 'ĐỀ SỐ 01',
  schoolName = 'THCS ....................................................',
  studentName = '........................................................',
  studentCode = '',
  classNameStr = '8',
  gradeLevel = 'Lớp 8',
  durationMinutes = 60,
  subject = 'Toán học',
  academicYear = 'Năm học 2026 – 2027',
  referenceNote,
  questions = [],
  selectedAnswers = {},
  onSelectOption,
  isReadOnly = false,
  scoreResult = null,
  onPrint,
}) => {
  // Separate MCQ and Essay questions if any
  const mcqQuestions = questions.filter((q) => q.type === 'trac_nghiem' || (q.options && q.options.length > 0));
  const essayQuestions = questions.filter((q) => q.type === 'tu_luan' && (!q.options || q.options.length === 0));

  const mcqTotalScore = mcqQuestions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
  const essayTotalScore = essayQuestions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
  const avgMcqPoint = mcqQuestions.length > 0 ? (mcqTotalScore / mcqQuestions.length).toFixed(2).replace(/\.00$/, '') : '0,25';

  const formatScore = (val: number) => {
    return Number.isInteger(val) ? val.toString() : val.toFixed(1).replace('.', ',');
  };

  // Automated or provided teacher commentary based on score
  const getTeacherComment = () => {
    if (!scoreResult) return null;
    if (scoreResult.teacherComment) return scoreResult.teacherComment;
    const s = scoreResult.score;
    if (s >= 9.0) return 'Bài làm xuất sắc! Em nắm rất vững kiến thức và tính toán chính xác tuyệt đối. Tiếp tục phát huy nhé!';
    if (s >= 8.0) return 'Bài làm rất tốt, lập luận rõ ràng, hiểu bài sâu sắc. Cần cẩn thận hơn một vài chi tiết nhỏ!';
    if (s >= 6.5) return 'Nắm được các kiến thức trọng tâm. Cần chú ý rèn luyện thêm kỹ năng tính nhẩm và kiểm tra lại bài!';
    if (s >= 5.0) return 'Đã đạt yêu cầu cơ bản. Cần dành thêm thời gian ôn tập lý thuyết và bài tập về nhà!';
    return 'Cần cố gắng nhiều hơn, xem lại các kiến thức cơ bản trong SGK và hỏi thêm thầy cô khi chưa hiểu nhé!';
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <div className="relative bg-white rounded-3xl border-2 border-dashed border-sky-400 p-5 sm:p-8 md:p-10 shadow-xl max-w-4xl mx-auto my-3 text-slate-800 transition-all font-sans print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none">
      {/* 1. TOP-LEFT SMILING FLOWER DECORATION (Exact Match With Reference) */}
      <div className="absolute -top-4 -left-4 sm:-top-5 sm:-left-5 z-20 print:top-0 print:left-0">
        <SmileyFlowerIcon className="w-11 h-11 sm:w-13 sm:h-13" />
      </div>

      {/* Quick Print Button (Hidden in Print) */}
      <div className="absolute top-4 right-4 z-20 print:hidden flex items-center gap-2">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold rounded-xl border border-sky-300 transition cursor-pointer shadow-2xs active:scale-95"
          title="In tờ đề thi này theo khổ giấy A4"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>In Đề Thi</span>
        </button>
      </div>

      {/* 2. TOP INFORMATION BOX: 2-COLUMN PASTEL CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 pt-1 sm:pt-0">
        {/* Left Box: Pastel Light Blue (Trường, Họ và tên, Lớp) */}
        <div className="bg-sky-50/85 border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-center space-y-2.5 text-xs sm:text-sm text-slate-900 shadow-2xs">
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold uppercase tracking-wide text-slate-900 shrink-0">
              TRƯỜNG:
            </span>
            <span className="font-semibold text-blue-900 border-b border-dotted border-slate-400 flex-1 pb-0.5 truncate">
              {schoolName}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-slate-900 shrink-0">
              Họ và tên:
            </span>
            <span className="font-extrabold text-blue-950 border-b border-dotted border-slate-400 flex-1 pb-0.5 truncate">
              {studentName} {studentCode ? `(${studentCode})` : ''}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-slate-900 shrink-0">
              Lớp:
            </span>
            <span className="font-extrabold text-blue-950 border-b border-dotted border-slate-400 w-36 pb-0.5">
              {classNameStr}
            </span>
          </div>
        </div>

        {/* Right Box: Pastel Light Pink / Rose (Tên đề thi, Đề số, Môn học, Thời gian) */}
        <div className="bg-pink-50/75 border border-pink-200 rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center space-y-1.5 text-xs sm:text-sm shadow-2xs">
          <div className="font-extrabold uppercase text-slate-800 text-xs tracking-wider">
            {subTitle}
          </div>

          {/* Yellow Banner Badge: ĐỀ SỐ 01 */}
          <div className="bg-amber-300 text-slate-950 font-black px-6 py-1 rounded-sm text-xs sm:text-sm uppercase tracking-wider shadow-2xs my-0.5 inline-block">
            {examCodeBadge}
          </div>

          <div className="font-bold text-slate-800 text-xs sm:text-sm">
            Môn: {subject} – {gradeLevel} ({academicYear})
          </div>

          <div className="italic text-xs text-slate-600">
            Thời gian làm bài:{' '}
            <span className="font-bold not-italic text-blue-950 font-mono underline decoration-dotted decoration-slate-400 px-1">
              {durationMinutes}
            </span>{' '}
            phút
          </div>
        </div>
      </div>

      {/* 3. TEACHER GRADING & REMARKS TABLE ("Điểm" & "Lời phê của cô giáo") */}
      <div className="border-2 border-slate-900 rounded-2xl overflow-hidden mt-4 bg-white shadow-xs">
        {/* Table Header Row: Warm Amber/Cream Background */}
        <div className="grid grid-cols-12 bg-amber-100/75 border-b-2 border-slate-900 text-center font-extrabold text-slate-900 text-xs sm:text-sm py-2">
          <div className="col-span-4 border-r-2 border-slate-900">
            Điểm
          </div>
          <div className="col-span-8">
            Lời phê của cô giáo
          </div>
        </div>

        {/* Table Body Row */}
        <div className="grid grid-cols-12 min-h-[85px] sm:min-h-[95px] bg-white text-slate-700">
          {/* Left Score Cell */}
          <div className="col-span-4 border-r-2 border-slate-900 flex flex-col items-center justify-center p-3 text-center">
            {scoreResult ? (
              <div className="space-y-0.5 animate-fadeIn">
                <div className="text-3xl sm:text-4xl font-black text-rose-600 font-mono tracking-tight drop-shadow-2xs">
                  {formatScore(scoreResult.score)}
                </div>
                <div className="text-[11px] font-bold text-slate-500">
                  / {formatScore(scoreResult.maxScore || 10)} điểm
                </div>
                {scoreResult.correctCount !== undefined && scoreResult.totalQuestions && (
                  <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Đúng {scoreResult.correctCount}/{scoreResult.totalQuestions} câu
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-300 italic text-xs space-y-1">
                <span>(Ô chấm điểm)</span>
              </div>
            )}
          </div>

          {/* Right Remarks Cell with Dotted Lines */}
          <div className="col-span-8 p-3.5 flex flex-col justify-around text-xs text-slate-600">
            {scoreResult ? (
              <div className="space-y-1 font-medium text-slate-800 leading-relaxed italic text-xs sm:text-sm py-1">
                <p className="text-blue-950 font-semibold">
                  "{getTeacherComment()}"
                </p>
                {scoreResult.submittedAt && (
                  <span className="text-[10px] text-slate-400 not-italic block">
                    Đã chấm bài lúc: {scoreResult.submittedAt}
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 py-1">
                <div className="border-b border-dotted border-slate-400 w-full"></div>
                <div className="border-b border-dotted border-slate-400 w-full"></div>
                <div className="border-b border-dotted border-slate-400 w-full"></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. REFERENCE / NOTE BANNER (Khung vàng ghi chú / công thức tham khảo) */}
      <div className="bg-amber-50/85 border border-amber-300 rounded-2xl p-3 sm:p-3.5 text-xs italic font-medium text-amber-950 mt-4 leading-relaxed shadow-2xs">
        {referenceNote ? (
          <MathRenderer content={referenceNote} />
        ) : (
          <p>
            <strong>Ghi chú & Hướng dẫn làm bài:</strong> Thí sinh làm bài trực tiếp vào phiếu đề thi này. Khoanh tròn vào chữ cái A, B, C hoặc D đặt trước phương án trả lời đúng. Được sử dụng máy tính cầm tay theo danh mục quy định của Bộ Giáo Dục & Đào Tạo.
          </p>
        )}
      </div>

      {/* 5. PHẦN I: TRẮC NGHIỆM */}
      {mcqQuestions.length > 0 && (
        <div className="mt-5 space-y-3">
          {/* Section Banner: Soft Sky Blue Pill */}
          <div className="bg-sky-100/90 border border-sky-200 text-sky-950 font-black px-4 py-2.5 rounded-xl text-xs sm:text-sm uppercase tracking-wide flex items-center justify-between shadow-2xs">
            <span>
              PHẦN I: TRẮC NGHIỆM ({formatScore(mcqTotalScore)} điểm – Mỗi câu {avgMcqPoint} điểm)
            </span>
            <span className="text-[11px] font-bold text-sky-800 lowercase">
              ({mcqQuestions.length} câu)
            </span>
          </div>

          <p className="text-xs italic text-slate-600 pl-1 font-serif">
            Khoanh vào chữ cái đặt trước câu trả lời đúng:
          </p>

          {/* List of MCQ Questions */}
          <div className="space-y-4 pt-1">
            {mcqQuestions.map((q, idx) => {
              const currentAnswer = selectedAnswers[q.id];

              return (
                <div 
                  key={q.id || idx}
                  className="space-y-2.5 py-2.5 border-b border-slate-100 last:border-none"
                >
                  {/* Question Prompt Line */}
                  <div className="text-xs sm:text-sm text-slate-900 leading-relaxed font-normal">
                    {/* Pink Question Badge: Câu 1. */}
                    <span className="bg-pink-100 text-pink-700 font-extrabold px-2.5 py-0.5 rounded-md border border-pink-200 text-xs inline-block mr-2 shadow-2xs">
                      {q.label ? (q.label.includes('Câu') ? q.label : `Câu ${idx + 1}`) : `Câu ${idx + 1}.`}
                    </span>
                    <span className="text-xs text-slate-500 italic mr-2 font-serif">
                      ({formatScore(q.points || 0.25)} điểm)
                    </span>
                    <span className="font-semibold text-slate-900">
                      <MathRenderer content={q.prompt} />
                    </span>
                  </div>

                  {/* Question Illustration / Image if present */}
                  {(q.illustration || q.imageUrl) && (
                    <div className="my-2 max-w-md">
                      <MathIllustration illustration={q.illustration} imageUrl={q.imageUrl} />
                    </div>
                  )}

                  {/* 4 Options Grid (A, B, C, D) inside light-blue dashed border cards */}
                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                      {q.options.map((opt: any) => {
                        const isSelected = currentAnswer === opt.id || currentAnswer === opt.label;
                        
                        return (
                          <div
                            key={opt.id || opt.label}
                            onClick={() => {
                              if (!isReadOnly && onSelectOption) {
                                onSelectOption(q.id, opt.id || opt.label);
                              }
                            }}
                            className={`p-2.5 rounded-xl transition-all flex items-center gap-2.5 text-xs sm:text-sm select-none ${
                              isReadOnly ? 'cursor-default' : 'cursor-pointer active:scale-98'
                            } ${
                              isSelected
                                ? 'border-2 border-blue-600 bg-blue-100/90 text-blue-950 font-extrabold shadow-xs ring-2 ring-blue-300/40'
                                : 'border border-dashed border-sky-300 bg-sky-50/40 hover:bg-sky-100/70 text-slate-800'
                            }`}
                          >
                            {/* Circle with option letter A, B, C, D */}
                            <span 
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-300'
                              }`}
                            >
                              {opt.label}.
                            </span>

                            {/* Option Math Content */}
                            <span className="leading-snug flex-1 min-w-0 overflow-x-auto">
                              <MathRenderer content={cleanOptionText(opt.text, opt.label)} allowZoom />
                            </span>

                            {/* Checked mark icon when selected */}
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-blue-700 shrink-0 ml-auto" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. PHẦN II: TỰ LUẬN (NẾU ĐỀ CÓ CÂU HỎI TỰ LUẬN) */}
      {essayQuestions.length > 0 && (
        <div className="mt-7 space-y-4">
          <div className="bg-purple-100/90 border border-purple-200 text-purple-950 font-black px-4 py-2.5 rounded-xl text-xs sm:text-sm uppercase tracking-wide flex items-center justify-between shadow-2xs">
            <span>
              PHẦN II: TỰ LUẬN ({formatScore(essayTotalScore)} điểm)
            </span>
            <span className="text-[11px] font-bold text-purple-800 lowercase">
              ({essayQuestions.length} câu)
            </span>
          </div>

          <p className="text-xs italic text-slate-600 pl-1 font-serif">
            Học sinh trình bày chi tiết các bước biến đổi và bài giải vào ô bên dưới:
          </p>

          <div className="space-y-5 pt-1">
            {essayQuestions.map((q, idx) => (
              <div 
                key={q.id || idx}
                className="space-y-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/50"
              >
                <div className="text-xs sm:text-sm text-slate-900 leading-relaxed">
                  <span className="bg-purple-100 text-purple-800 font-extrabold px-2.5 py-0.5 rounded-md border border-purple-200 text-xs inline-block mr-2 shadow-2xs">
                    {q.label ? q.label : `Câu ${mcqQuestions.length + idx + 1}. (Tự luận)`}
                  </span>
                  <span className="text-xs text-slate-500 italic mr-2 font-serif">
                    ({formatScore(q.points || 1.0)} điểm)
                  </span>
                  <span className="font-semibold text-slate-900">
                    <MathRenderer content={q.prompt} />
                  </span>
                </div>

                {/* Steps / Rubrics if in Review mode */}
                {isReadOnly && q.steps && q.steps.length > 0 && (
                  <div className="p-3 bg-white rounded-xl border border-blue-200 text-xs space-y-1.5">
                    <span className="font-bold text-blue-900 block">Hướng dẫn chấm & Barem điểm:</span>
                    {q.steps.map((st: any) => (
                      <div key={st.stepIndex} className="flex items-start justify-between gap-2 text-slate-700">
                        <span>• Bước {st.stepIndex}: {st.content}</span>
                        <span className="font-bold text-blue-700 shrink-0">+{st.points}đ</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Dotted Lines for Handwriting / Answer Sheet Space */}
                <div className="space-y-3.5 py-2 bg-white p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 italic block">Phần bài làm của học sinh:</span>
                  <div className="border-b border-dotted border-slate-300 w-full h-4"></div>
                  <div className="border-b border-dotted border-slate-300 w-full h-4"></div>
                  <div className="border-b border-dotted border-slate-300 w-full h-4"></div>
                  <div className="border-b border-dotted border-slate-300 w-full h-4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOTER OF EXAM PAPER */}
      <div className="mt-8 pt-4 border-t border-dashed border-slate-300 text-center text-xs text-slate-400 italic font-serif">
        --- HẾT ---
        <p className="text-[10px] text-slate-400 not-italic font-sans mt-0.5">
          (Cán bộ coi thi không giải thích gì thêm • Học sinh không được sử dụng tài liệu)
        </p>
      </div>
    </div>
  );
});

ExamPaperSheet.displayName = 'ExamPaperSheet';
