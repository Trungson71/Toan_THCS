import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Plus, 
  Trash2, 
  Save, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Upload,
  Copy,
  Compass,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Calendar
} from 'lucide-react';
import { Exam, QuestionRubric, StepRubric, Classroom, QuestionIllustration } from '../types/exam';
import { requestAiRubric } from '../services/api';
import { MathRenderer } from './MathRenderer';
import { MathIllustration } from './MathIllustration';
import { QuestionIllustrationModal } from './QuestionIllustrationModal';
import { saveWrittenExamToStorage } from '../services/defaultStorage';

interface ExamSetupViewProps {
  exams: Exam[];
  setExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  currentExam: Exam;
  setCurrentExamId: (id: string) => void;
  classes: Classroom[];
  onOpenAiExamGenerator?: () => void;
  onOpenSemesterReview?: (semester: 1 | 2) => void;
}

export const ExamSetupView: React.FC<ExamSetupViewProps> = ({
  exams,
  setExams,
  currentExam,
  setCurrentExamId,
  classes,
  onOpenAiExamGenerator,
  onOpenSemesterReview,
}) => {
  const [examTitle, setExamTitle] = useState(currentExam.title);
  const [classId, setClassId] = useState(currentExam.classId);
  const [durationMinutes, setDurationMinutes] = useState(currentExam.durationMinutes);
  const [totalScore, setTotalScore] = useState(currentExam.totalScore);
  const [examContentText, setExamContentText] = useState(currentExam.examContentText || '');
  const [rubric, setRubric] = useState<QuestionRubric[]>(currentExam.rubric);

  const [isGeneratingAiRubric, setIsGeneratingAiRubric] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [editingIllQuestionId, setEditingIllQuestionId] = useState<string | null>(null);
  const [showFormulaPreview, setShowFormulaPreview] = useState<Record<string, boolean>>({});

  // Sync when currentExam prop changes
  React.useEffect(() => {
    setExamTitle(currentExam.title);
    setClassId(currentExam.classId);
    setDurationMinutes(currentExam.durationMinutes);
    setTotalScore(currentExam.totalScore);
    setExamContentText(currentExam.examContentText || '');
    setRubric(currentExam.rubric);
  }, [currentExam]);

  // AI Rubric Generation handler
  const handleGenerateAiRubric = async () => {
    if (!examContentText.trim()) {
      setAiError('Vui lòng nhập nội dung đề bài kiểm tra trước khi gọi AI sinh barem.');
      return;
    }
    setAiError(null);
    setIsGeneratingAiRubric(true);

    try {
      const res = await requestAiRubric({
        examTopic: examTitle,
        gradeLevel: currentExam.gradeLevel,
        questionText: examContentText,
      });

      if (res.success && res.rubric && Array.isArray(res.rubric)) {
        const formattedRubric: QuestionRubric[] = res.rubric.map((q: any, i: number) => ({
          id: q.id || `q-${i + 1}`,
          label: q.label || `Câu ${i + 1}`,
          type: 'tu_luan',
          maxScore: Number(q.maxScore) || 2.5,
          steps: (q.steps || []).map((s: any, sIdx: number) => ({
            stepIndex: s.stepIndex || sIdx + 1,
            content: s.content || '',
            points: Number(s.points) || 0.5,
          })),
          equivalentMethods: q.equivalentMethods || ['Chấp nhận các cách giải toán học tương đương'],
          commonMistakes: q.commonMistakes || ['Sai dấu, quên điều kiện xác định'],
        }));

        setRubric(formattedRubric);
        // compute total score
        const sum = formattedRubric.reduce((acc, curr) => acc + curr.maxScore, 0);
        setTotalScore(Number(sum.toFixed(2)));
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Không thể tạo barem AI lúc này.');
    } finally {
      setIsGeneratingAiRubric(false);
    }
  };

  const handleAddQuestion = () => {
    const newQ: QuestionRubric = {
      id: `q-${Date.now()}`,
      label: `Câu ${rubric.length + 1} (${2.0} điểm)`,
      type: 'tu_luan',
      maxScore: 2.0,
      steps: [
        { stepIndex: 1, content: 'Bước 1: Nêu điều kiện xác định hoặc phương hướng giải', points: 0.5 },
        { stepIndex: 2, content: 'Bước 2: Biến đổi đại số hoặc lập luận logic', points: 1.0 },
        { stepIndex: 3, content: 'Bước 3: Kết luận nghiệm và đối chiếu điều kiện', points: 0.5 },
      ],
      equivalentMethods: ['Chấp nhận cách giải tương đương'],
      commonMistakes: ['Sai tính toán (trừ 0.5đ bước đó, không trừ lặp bước sau)'],
    };
    setRubric([...rubric, newQ]);
  };

  const handleRemoveQuestion = (id: string) => {
    setRubric(rubric.filter((q) => q.id !== id));
  };

  const handleAddStep = (qId: string) => {
    setRubric(
      rubric.map((q) => {
        if (q.id === qId) {
          const nextIndex = q.steps.length + 1;
          const newStep: StepRubric = {
            stepIndex: nextIndex,
            content: `Bước ${nextIndex}: Lập luận toán học`,
            points: 0.5,
          };
          return { ...q, steps: [...q.steps, newStep] };
        }
        return q;
      })
    );
  };

  const handleRemoveStep = (qId: string, stepIndex: number) => {
    setRubric(
      rubric.map((q) => {
        if (q.id === qId) {
          const filtered = q.steps.filter((s) => s.stepIndex !== stepIndex);
          // Re-index steps
          return {
            ...q,
            steps: filtered.map((s, idx) => ({ ...s, stepIndex: idx + 1 })),
          };
        }
        return q;
      })
    );
  };

  const handleUpdateStep = (
    qId: string,
    stepIndex: number,
    field: 'content' | 'points',
    value: string | number
  ) => {
    setRubric(
      rubric.map((q) => {
        if (q.id === qId) {
          return {
            ...q,
            steps: q.steps.map((s) =>
              s.stepIndex === stepIndex ? { ...s, [field]: value } : s
            ),
          };
        }
        return q;
      })
    );
  };

  const handleSaveExamConfig = () => {
    const selectedClass = classes.find((c) => c.id === classId);
    const updatedExam: Exam = {
      ...currentExam,
      title: examTitle,
      classId,
      className: selectedClass ? selectedClass.name : currentExam.className,
      durationMinutes,
      totalScore,
      examContentText,
      rubric,
    };

    setExams(exams.map((e) => (e.id === currentExam.id ? updatedExam : e)));
    saveWrittenExamToStorage(updatedExam);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Calculate sum of question max scores
  const calculatedTotal = rubric.reduce((acc, q) => acc + q.maxScore, 0);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Thiết Lập Đề Thi & Barem Điểm Chi Tiết (Rubric)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quy định rõ từng bước giải, phương pháp giải tương đương và quy tắc trừ điểm để AI đối chiếu
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onOpenSemesterReview && (
            <>
              <button
                type="button"
                onClick={() => onOpenSemesterReview(1)}
                className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                title="Tạo Đề Ôn Tập Học Kì 1 chuẩn SGK Tập 1"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Ôn tập HK1</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSemesterReview(2)}
                className="flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                title="Tạo Đề Ôn Tập Học Kì 2 chuẩn SGK Tập 2"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Ôn tập HK2</span>
              </button>
            </>
          )}
          {onOpenAiExamGenerator && (
            <button
              type="button"
              onClick={onOpenAiExamGenerator}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
              title="Tự động tạo đề thi tự luận/kết hợp kèm barem điểm bằng AI chuẩn SGK Kết nối tri thức với cuộc sống"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Tạo Đề & Barem Bằng AI</span>
            </button>
          )}
          {savedSuccess && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Đã lưu cấu hình thành công!</span>
            </span>
          )}
          <button
            onClick={handleSaveExamConfig}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Lưu Cấu Hình Đề</span>
          </button>
        </div>
      </div>

      {/* Basic Exam Info */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span>Thông tin chung của bài kiểm tra</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Tên bài kiểm tra</label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-medium"
              placeholder="Ví dụ: Kiểm tra 1 tiết - Hệ hai phương trình bậc nhất hai ẩn"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Áp dụng cho Lớp</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-medium"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.grade})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Thời gian</label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 text-center font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tổng điểm</label>
              <input
                type="number"
                step="0.5"
                value={totalScore}
                onChange={(e) => setTotalScore(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 text-center font-bold text-blue-700"
              />
            </div>
          </div>
        </div>

        {/* Exam Question Content & AI Rubric Generator */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span>Nội dung đề bài kiểm tra (Văn bản hoặc câu hỏi):</span>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenAiExamGenerator && (
                <button
                  type="button"
                  onClick={onOpenAiExamGenerator}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 text-xs font-bold transition-all cursor-pointer"
                  title="Tự động tạo cả đề bài và barem điểm theo từng bài học SGK Kết nối tri thức với cuộc sống"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                  <span>Tạo Đề Bằng AI (SGK Kết Nối Tri Thức)</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleGenerateAiRubric}
                disabled={isGeneratingAiRubric}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAiRubric ? 'animate-spin' : ''}`} />
                <span>{isGeneratingAiRubric ? 'AI đang phân tích & sinh barem...' : 'AI hỗ trợ sinh Barem chi tiết'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={examContentText}
            onChange={(e) => setExamContentText(e.target.value)}
            placeholder="Dán hoặc gõ nội dung đề kiểm tra tại đây... Ví dụ: Câu 1: Rút gọn biểu thức P... Câu 2: Giải hệ phương trình..."
            className="w-full p-3 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 bg-slate-50/50"
          />

          {aiError && (
            <div className="mt-2 text-xs text-rose-600 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{aiError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Rubric Breakdown by Questions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Hướng dẫn chấm & Thang điểm từng câu ({rubric.length} câu)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tổng điểm các câu hiện tại: <strong className={calculatedTotal === totalScore ? 'text-emerald-700' : 'text-amber-600'}>{calculatedTotal.toFixed(2)}đ / {totalScore}đ</strong>
              {calculatedTotal !== totalScore && (
                <span className="text-amber-600 ml-2">(Chưa khớp với tổng điểm đề thi)</span>
              )}
            </p>
          </div>

          <button
            onClick={handleAddQuestion}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Câu Hỏi</span>
          </button>
        </div>

        {/* Questions Cards */}
        <div className="space-y-4">
          {rubric.map((q, qIndex) => (
            <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3">
              {/* Question Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                    C{qIndex + 1}
                  </span>
                  <input
                    type="text"
                    value={q.label}
                    onChange={(e) =>
                      setRubric(
                        rubric.map((item) =>
                          item.id === q.id ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className="text-xs font-bold text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200 flex-1"
                  />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Button Thêm / Sửa hình vẽ & đồ thị */}
                  <button
                    type="button"
                    onClick={() => setEditingIllQuestionId(q.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      q.illustration || q.imageUrl
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-300 hover:bg-indigo-100'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                    title="Đính kèm hoặc tạo hình vẽ hình học / đồ thị hàm số cho câu này"
                  >
                    {q.illustration || q.imageUrl ? (
                      <Compass className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span>{q.illustration || q.imageUrl ? 'Có hình minh họa' : '+ Hình vẽ / Đồ thị'}</span>
                  </button>

                  {/* Button Xem trước công thức */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowFormulaPreview((prev) => ({
                        ...prev,
                        [q.id]: !prev[q.id],
                      }))
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      showFormulaPreview[q.id]
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                    title="Xem trước công thức toán học (KaTeX)"
                  >
                    {showFormulaPreview[q.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{showFormulaPreview[q.id] ? 'Ẩn' : 'Xem công thức'}</span>
                  </button>

                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-slate-500 font-medium">Điểm tối đa:</span>
                    <input
                      type="number"
                      step="0.25"
                      value={q.maxScore}
                      onChange={(e) =>
                        setRubric(
                          rubric.map((item) =>
                            item.id === q.id
                              ? { ...item, maxScore: Number(e.target.value) }
                              : item
                          )
                        )
                      }
                      className="w-16 px-2 py-1 text-xs font-bold text-blue-700 bg-white border border-slate-200 rounded-lg text-center"
                    />
                  </div>
                  <button
                    onClick={() => handleRemoveQuestion(q.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Xóa câu hỏi này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Illustration Preview if attached */}
              {(q.illustration || q.imageUrl) && (
                <div className="p-3 rounded-xl bg-white border border-indigo-100 flex flex-col items-center relative group">
                  <div className="w-full flex items-center justify-between pb-1.5 mb-2 border-b border-slate-100 text-[11px] font-semibold text-indigo-900">
                    <span className="flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-indigo-600" />
                      Hình vẽ / Đồ thị câu hỏi (Toán THCS)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingIllQuestionId(q.id)}
                        className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-50 border border-indigo-200"
                      >
                        Đổi hình / Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRubric(
                            rubric.map((item) =>
                              item.id === q.id
                                ? { ...item, illustration: undefined, imageUrl: undefined }
                                : item
                            )
                          );
                        }}
                        className="text-rose-600 hover:text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-50 border border-rose-200"
                      >
                        Gỡ bỏ
                      </button>
                    </div>
                  </div>
                  <MathIllustration
                    illustration={q.illustration}
                    imageUrl={q.imageUrl}
                    maxHeight={200}
                  />
                </div>
              )}

              {/* Live Formula Preview Drawer */}
              {showFormulaPreview[q.id] && (
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    Hiển thị công thức trực quan (KaTeX):
                  </span>
                  <div className="font-bold text-slate-900 bg-white p-2.5 rounded-lg border border-indigo-100">
                    <MathRenderer content={q.label} />
                  </div>
                  <div className="space-y-1 bg-white p-2.5 rounded-lg border border-indigo-100 text-[11px]">
                    <span className="text-slate-500 font-semibold block mb-1">Barem các bước:</span>
                    {q.steps.map((st) => (
                      <div key={st.stepIndex} className="flex items-start justify-between gap-2 text-slate-800 py-0.5 border-b border-slate-50 last:border-0">
                        <span>
                          <strong>Bước {st.stepIndex}: </strong>
                          <MathRenderer content={st.content} />
                        </span>
                        <span className="font-bold text-emerald-700 shrink-0">+{st.points}đ</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step-by-step scoring list */}
              <div className="bg-white rounded-xl p-3 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Thang điểm chi tiết từng bước giải:</span>
                  <button
                    onClick={() => handleAddStep(q.id)}
                    className="text-blue-600 hover:text-blue-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm bước chấm</span>
                  </button>
                </div>

                {q.steps.map((st) => (
                  <div key={st.stepIndex} className="flex items-center gap-2 text-xs">
                    <span className="w-6 text-center font-bold text-slate-400">#{st.stepIndex}</span>
                    <input
                      type="text"
                      value={st.content}
                      onChange={(e) =>
                        handleUpdateStep(q.id, st.stepIndex, 'content', e.target.value)
                      }
                      className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400"
                    />
                    <input
                      type="number"
                      step="0.25"
                      value={st.points}
                      onChange={(e) =>
                        handleUpdateStep(q.id, st.stepIndex, 'points', Number(e.target.value))
                      }
                      className="w-16 px-2 py-1 text-xs font-bold text-emerald-700 border border-slate-200 rounded-lg text-center"
                    />
                    <span className="text-[11px] text-slate-500 font-bold">điểm</span>
                    <button
                      onClick={() => handleRemoveStep(q.id, st.stepIndex)}
                      className="p-1 text-slate-300 hover:text-rose-600 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Equivalent Methods & Common Mistakes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Equivalent Methods */}
                <div className="bg-emerald-50/50 rounded-xl p-3 border border-emerald-200/60">
                  <span className="font-bold text-emerald-800 block mb-1">
                    ✓ Cách giải tương đương được chấp nhận:
                  </span>
                  <input
                    type="text"
                    value={q.equivalentMethods.join(', ')}
                    onChange={(e) =>
                      setRubric(
                        rubric.map((item) =>
                          item.id === q.id
                            ? { ...item, equivalentMethods: e.target.value.split(',').map((s) => s.trim()) }
                            : item
                        )
                      )
                    }
                    placeholder="Ví dụ: Phương pháp thế, phương pháp cộng đại số..."
                    className="w-full text-xs p-2 rounded-lg border border-emerald-200 bg-white"
                  />
                </div>

                {/* Common Mistakes */}
                <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-200/60">
                  <span className="font-bold text-amber-800 block mb-1">
                    ⚠ Lỗi thường gặp & quy tắc trừ điểm:
                  </span>
                  <input
                    type="text"
                    value={q.commonMistakes.join(', ')}
                    onChange={(e) =>
                      setRubric(
                        rubric.map((item) =>
                          item.id === q.id
                            ? { ...item, commonMistakes: e.target.value.split(',').map((s) => s.trim()) }
                            : item
                        )
                      )
                    }
                    placeholder="Ví dụ: Quên ĐKXĐ trừ 0.25đ; sai tính toán chỉ trừ 0.5đ bước đó..."
                    className="w-full text-xs p-2 rounded-lg border border-amber-200 bg-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Question Illustration / Graph / Geometry Modal for Written Exam */}
      {editingIllQuestionId && (
        <QuestionIllustrationModal
          isOpen={!!editingIllQuestionId}
          onClose={() => setEditingIllQuestionId(null)}
          currentIllustration={rubric.find((q) => q.id === editingIllQuestionId)?.illustration}
          currentImageUrl={rubric.find((q) => q.id === editingIllQuestionId)?.imageUrl}
          questionLabel={rubric.find((q) => q.id === editingIllQuestionId)?.label || 'Câu hỏi'}
          onSave={(ill, img) => {
            setRubric(
              rubric.map((item) =>
                item.id === editingIllQuestionId
                  ? { ...item, illustration: ill, imageUrl: img }
                  : item
              )
            );
            setEditingIllQuestionId(null);
          }}
        />
      )}
    </div>
  );
};
