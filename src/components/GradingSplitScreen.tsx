import React, { useState, useRef, useEffect } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  PenTool, 
  History, 
  Save, 
  MessageSquare,
  HelpCircle,
  FileCheck,
  RotateCcw,
  Eraser
} from 'lucide-react';
import { StudentSubmission, QuestionGradingDetail, Exam, CanvasAnnotation } from '../types/exam';

interface GradingSplitScreenProps {
  currentExam: Exam;
  submissions: StudentSubmission[];
  selectedSubmissionId: string;
  setSelectedSubmissionId: (id: string) => void;
  onUpdateSubmission: (updated: StudentSubmission) => void;
}

export const GradingSplitScreen: React.FC<GradingSplitScreenProps> = ({
  currentExam,
  submissions,
  selectedSubmissionId,
  setSelectedSubmissionId,
  onUpdateSubmission,
}) => {
  const currentSubmissions = submissions.filter((s) => s.examId === currentExam.id);
  const currentSubIndex = currentSubmissions.findIndex((s) => s.id === selectedSubmissionId);
  const submission = currentSubmissions[currentSubIndex] || currentSubmissions[0];

  // Viewer state for Left Panel
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [activeTool, setActiveTool] = useState<'move' | 'red_pen' | 'blue_pen' | 'tick' | 'cross' | 'stamp_plus' | 'stamp_minus'>('move');
  const [annotations, setAnnotations] = useState<CanvasAnnotation[]>(submission?.annotations || []);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);

  // Right Panel state - local copy of grading details
  const [questionScores, setQuestionScores] = useState<QuestionGradingDetail[]>(submission?.questionScores || []);
  const [teacherNotes, setTeacherNotes] = useState<string>(submission?.teacherNotes || '');
  const [activeQuestionTab, setActiveQuestionTab] = useState<string>(submission?.questionScores?.[0]?.questionId || '');
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [confirmedSuccessToast, setConfirmedSuccessToast] = useState<boolean>(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Sync state when submission selection changes
  useEffect(() => {
    if (submission) {
      setQuestionScores(submission.questionScores || []);
      setTeacherNotes(submission.teacherNotes || '');
      setAnnotations(submission.annotations || []);
      setActivePageIndex(0);
      setZoomLevel(1);
      setRotationAngle(0);
      if (submission.questionScores?.length > 0) {
        setActiveQuestionTab(submission.questionScores[0].questionId);
      }
    }
  }, [submission?.id]);

  if (!submission) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
        <p className="text-slate-500 font-medium">Chưa chọn bài thi nào để chấm.</p>
      </div>
    );
  }

  // Calculate current sum of scores
  const totalTeacherScoreCalculated = Number(
    questionScores.reduce((acc, q) => acc + (Number(q.teacherScore) || 0), 0).toFixed(2)
  );

  const totalMaxScoreCalculated = Number(
    questionScores.reduce((acc, q) => acc + (Number(q.maxScore) || 0), 0).toFixed(2)
  );

  // Navigation handlers
  const handlePrevSubmission = () => {
    if (currentSubIndex > 0) {
      setSelectedSubmissionId(currentSubmissions[currentSubIndex - 1].id);
    }
  };

  const handleNextSubmission = () => {
    if (currentSubIndex < currentSubmissions.length - 1) {
      setSelectedSubmissionId(currentSubmissions[currentSubIndex + 1].id);
    }
  };

  // Score override handler
  const handleScoreChange = (qId: string, newScore: number) => {
    const clampedScore = Math.max(0, Math.min(newScore, 10));
    setQuestionScores((prev) =>
      prev.map((q) => (q.questionId === qId ? { ...q, teacherScore: clampedScore } : q))
    );
  };

  // Feedback override handler
  const handleFeedbackChange = (qId: string, feedback: string) => {
    setQuestionScores((prev) =>
      prev.map((q) => (q.questionId === qId ? { ...q, teacherFeedback: feedback } : q))
    );
  };

  // Accept AI suggestion for a specific question
  const handleAcceptAiScore = (qId: string) => {
    setQuestionScores((prev) =>
      prev.map((q) => (q.questionId === qId ? { ...q, teacherScore: q.aiScore } : q))
    );
  };

  // Re-grade flag
  const handleFlagForRegrade = () => {
    const updated: StudentSubmission = {
      ...submission,
      status: 'needs_review',
      reviewReason: 'Giáo viên yêu cầu kiểm tra lại bước giải chi tiết.',
    };
    onUpdateSubmission(updated);
  };

  // Official Teacher Confirmation
  const handleConfirmOfficialScore = () => {
    const updated: StudentSubmission = {
      ...submission,
      questionScores,
      totalTeacherScore: totalTeacherScoreCalculated,
      isTeacherConfirmed: true,
      status: 'confirmed',
      confirmedAt: new Date().toLocaleString('vi-VN'),
      teacherNotes,
      annotations,
      scoreHistory: [
        ...submission.scoreHistory,
        {
          timestamp: new Date().toLocaleString('vi-VN'),
          author: 'Giáo viên bộ môn Toán',
          action: 'Xác nhận điểm chính thức vào sổ điểm',
          prevScore: submission.totalTeacherScore ?? submission.totalAiScore,
          newScore: totalTeacherScoreCalculated,
        },
      ],
    };

    onUpdateSubmission(updated);
    setConfirmedSuccessToast(true);
    setTimeout(() => setConfirmedSuccessToast(false), 3000);
  };

  // Canvas Image Click to add stamps or tick/cross annotations
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool === 'move') return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    let newAnno: CanvasAnnotation | null = null;

    if (activeTool === 'tick') {
      newAnno = {
        id: `anno-${Date.now()}`,
        pageIndex: activePageIndex,
        type: 'tick',
        color: '#16a34a',
        x,
        y,
        text: '✓',
      };
    } else if (activeTool === 'cross') {
      newAnno = {
        id: `anno-${Date.now()}`,
        pageIndex: activePageIndex,
        type: 'cross',
        color: '#dc2626',
        x,
        y,
        text: '✗',
      };
    } else if (activeTool === 'stamp_plus') {
      newAnno = {
        id: `anno-${Date.now()}`,
        pageIndex: activePageIndex,
        type: 'score',
        color: '#2563eb',
        x,
        y,
        text: '+0.5',
      };
    } else if (activeTool === 'stamp_minus') {
      newAnno = {
        id: `anno-${Date.now()}`,
        pageIndex: activePageIndex,
        type: 'score',
        color: '#dc2626',
        x,
        y,
        text: '-0.25',
      };
    }

    if (newAnno) {
      setAnnotations([...annotations, newAnno]);
    }
  };

  const handleClearAnnotations = () => {
    setAnnotations([]);
  };

  const currentPageImage = submission.pages[activePageIndex] || submission.pages[0];

  return (
    <div className="space-y-4">
      {/* Top Banner Navigation Bar between Students */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevSubmission}
            disabled={currentSubIndex === 0}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 cursor-pointer"
            title="Bài làm học sinh trước (Phím tắt: Mũi tên trái)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                {submission.studentName}
              </h2>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                {submission.studentCode}
              </span>
              <span className="text-xs text-slate-500">• {submission.className}</span>
              {submission.testCaseCategory && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {submission.testCaseCategory}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Học sinh {currentSubIndex + 1} / {currentSubmissions.length} • Thời gian nộp: {submission.submissionTime}
            </p>
          </div>

          <button
            onClick={handleNextSubmission}
            disabled={currentSubIndex === currentSubmissions.length - 1}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 cursor-pointer"
            title="Bài làm học sinh tiếp theo (Phím tắt: Mũi tên phải)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Status and Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              submission.status === 'confirmed'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : submission.status === 'needs_review'
                ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
            }`}
          >
            {submission.status === 'confirmed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
            {submission.status === 'needs_review' && <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />}
            <span>
              {submission.status === 'confirmed'
                ? 'Đã duyệt chính thức'
                : submission.status === 'needs_review'
                ? 'Cần giáo viên kiểm tra'
                : 'AI đã đề xuất (Chờ duyệt)'}
            </span>
          </span>

          {/* History Log Button */}
          <button
            onClick={() => setShowHistoryModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Lịch sử ({submission.scoreHistory.length})</span>
          </button>

          {/* Confirm Button */}
          <button
            onClick={handleConfirmOfficialScore}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Xác nhận điểm chính thức ({totalTeacherScoreCalculated}đ)</span>
          </button>
        </div>
      </div>

      {/* Confirmation Success Toast */}
      {confirmedSuccessToast && (
        <div className="bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            <span>Đã xác nhận điểm {totalTeacherScoreCalculated} điểm cho học sinh {submission.studentName}. Điểm đã được ghi vào sổ điểm chính thức!</span>
          </div>
          <button onClick={() => setConfirmedSuccessToast(false)} className="text-white hover:text-emerald-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Split-View Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[750px]">
        {/* LEFT COLUMN: Student Exam Paper Viewer with Tools (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {/* Viewer Toolbar */}
          <div className="p-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            {/* Zoom & Rotate */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))}
                className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono font-bold text-[11px] w-12 text-center text-slate-700">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(2.5, Number((z + 0.2).toFixed(1))))}
                className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setZoomLevel(1);
                  setRotationAngle(0);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                title="Đặt lại kích thước gốc"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRotationAngle((r) => (r + 90) % 360)}
                className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                title="Xoay 90 độ"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>

            {/* Red Pen & Annotation Stamps */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
              <button
                onClick={() => setActiveTool('move')}
                className={`px-2 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                  activeTool === 'move' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Di chuyển
              </button>
              <button
                onClick={() => setActiveTool('tick')}
                className={`px-2 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-0.5 ${
                  activeTool === 'tick' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
                }`}
                title="Đánh dấu Đúng ✓"
              >
                <span>✓</span>
              </button>
              <button
                onClick={() => setActiveTool('cross')}
                className={`px-2 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-0.5 ${
                  activeTool === 'cross' ? 'bg-rose-600 text-white' : 'text-rose-700 hover:bg-rose-50'
                }`}
                title="Đánh dấu Sai ✗"
              >
                <span>✗</span>
              </button>
              <button
                onClick={() => setActiveTool('stamp_plus')}
                className={`px-2 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                  activeTool === 'stamp_plus' ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'
                }`}
                title="Tem cộng điểm +0.5"
              >
                +0.5
              </button>
              <button
                onClick={() => setActiveTool('stamp_minus')}
                className={`px-2 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                  activeTool === 'stamp_minus' ? 'bg-amber-600 text-white' : 'text-amber-700 hover:bg-amber-50'
                }`}
                title="Tem trừ điểm -0.25"
              >
                -0.25
              </button>
              {annotations.length > 0 && (
                <button
                  onClick={handleClearAnnotations}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                  title="Xóa hết ghi chú trên bài"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Multi-page switcher if multiple pages */}
            {submission.pages.length > 1 && (
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-xl border border-slate-200">
                <span className="text-slate-500 font-medium">Trang:</span>
                {submission.pages.map((_, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => setActivePageIndex(pIdx)}
                    className={`w-6 h-6 rounded-md font-bold text-xs ${
                      activePageIndex === pIdx
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {pIdx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Exam Canvas Viewer Area */}
          <div
            ref={imageContainerRef}
            className="flex-1 bg-slate-100 overflow-auto p-4 flex items-center justify-center relative select-none"
            style={{ maxHeight: '720px' }}
          >
            <div
              onClick={handleImageClick}
              className="relative shadow-2xl rounded-sm transition-transform duration-100 origin-center bg-white cursor-crosshair"
              style={{
                transform: `scale(${zoomLevel}) rotate(${rotationAngle}deg)`,
                width: '680px',
                minHeight: '880px',
              }}
            >
              <img
                src={currentPageImage}
                alt={`Bài làm trang ${activePageIndex + 1}`}
                className="w-full h-auto pointer-events-none rounded-sm"
              />

              {/* Render User / Teacher Canvas Annotations */}
              {annotations
                .filter((a) => a.pageIndex === activePageIndex)
                .map((a) => (
                  <div
                    key={a.id}
                    className="absolute font-extrabold select-none pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${a.x}%`,
                      top: `${a.y}%`,
                      color: a.color,
                      fontSize: a.type === 'tick' || a.type === 'cross' ? '28px' : '18px',
                      textShadow: '0 1px 3px rgba(255,255,255,0.9)',
                    }}
                  >
                    {a.text}
                  </div>
                ))}
            </div>
          </div>

          {/* Viewer Footer Note */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500">
            Mẹo: Chọn tem ✓, ✗ hoặc +0.5 rồi nhấp trực tiếp vào bài thi để chấm bút đỏ như trên giấy thật
          </div>
        </div>

        {/* RIGHT COLUMN: Rubric, AI Recognition & Teacher Override (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          {/* Overall AI Summary & Audit Card */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Nhận định tổng quan từ Gemini 3.8 Flash</span>
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  submission.aiConfidence === 'high'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : submission.aiConfidence === 'medium'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                }`}
              >
                Độ tin cậy: {submission.aiConfidence === 'high' ? 'Cao' : submission.aiConfidence === 'medium' ? 'Trung bình' : 'Thấp'}
              </span>
            </div>

            <p className="text-xs text-slate-700 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 leading-relaxed font-medium">
              {submission.overallSummary || 'Đã đối chiếu với barem chuẩn của giáo viên.'}
            </p>

            {submission.reviewReason && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Lý do cần kiểm tra:</strong>
                  <p className="mt-0.5">{submission.reviewReason}</p>
                </div>
              </div>
            )}
          </div>

          {/* Total Score Summary Bar */}
          <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block font-medium">Tổng điểm chính thức</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-extrabold text-emerald-400">
                  {totalTeacherScoreCalculated}
                </span>
                <span className="text-slate-400 text-xs">/ {totalMaxScoreCalculated} điểm</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block font-medium">AI đề xuất</span>
              <span className="text-xl font-bold text-blue-300">
                {submission.totalAiScore.toFixed(1)} đ
              </span>
            </div>
          </div>

          {/* Question Details Tabs & Accordion */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex-1 flex flex-col overflow-hidden">
            {/* Tabs for Questions */}
            <div className="p-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1 overflow-x-auto scrollbar-none">
              {questionScores.map((q, idx) => {
                const isActive = activeQuestionTab === q.questionId;
                const isFull = q.teacherScore >= q.maxScore;
                const isZero = q.teacherScore === 0;

                return (
                  <button
                    key={q.questionId}
                    onClick={() => setActiveQuestionTab(q.questionId)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <span>C{idx + 1}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : isFull
                          ? 'bg-emerald-100 text-emerald-800'
                          : isZero
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {q.teacherScore}đ
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Question Grading Body */}
            <div className="p-4 overflow-y-auto space-y-4 flex-1" style={{ maxHeight: '480px' }}>
              {questionScores
                .filter((q) => q.questionId === activeQuestionTab)
                .map((q) => (
                  <div key={q.questionId} className="space-y-4">
                    {/* Header of Question */}
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{q.questionLabel}</h3>
                        <span className="text-xs text-slate-500">
                          Điểm tối đa: <strong className="text-slate-700">{q.maxScore}đ</strong>
                        </span>
                      </div>

                      {/* Teacher Score Input Field */}
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase">
                            Điểm GV duyệt
                          </label>
                          <input
                            type="number"
                            step="0.25"
                            min="0"
                            max={q.maxScore}
                            value={q.teacherScore}
                            onChange={(e) => handleScoreChange(q.questionId, Number(e.target.value))}
                            className="w-20 px-2 py-1 text-base font-extrabold text-center rounded-xl border-2 border-blue-500 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                        </div>

                        {q.teacherScore !== q.aiScore && (
                          <button
                            onClick={() => handleAcceptAiScore(q.questionId)}
                            className="p-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded-lg font-bold border border-blue-200 cursor-pointer"
                            title="Khôi phục lại điểm AI đề xuất"
                          >
                            AI: {q.aiScore}đ
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Step-by-Step Recognition */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-800 block">
                        Các bước giải nhận diện được từ bài viết tay:
                      </span>
                      <div className="space-y-1.5">
                        {q.recognizedSteps.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-slate-800 leading-relaxed"
                          >
                            <span className="font-bold text-blue-700 mr-1.5">•</span>
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Errors Detected Section */}
                    {q.errorsDetected && q.errorsDetected.length > 0 && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                        <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Sai sót đã phát hiện:</span>
                        </span>
                        <ul className="text-xs text-rose-900 list-disc list-inside space-y-1 font-medium">
                          {q.errorsDetected.map((err, eIdx) => (
                            <li key={eIdx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Pedagogical AI Feedback */}
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1">
                      <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                        <span>Nhận xét sư phạm của AI:</span>
                      </span>
                      <p className="text-xs text-slate-700 italic leading-relaxed">
                        "{q.feedback}"
                      </p>
                    </div>

                    {/* Teacher Feedback Override */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Lời phê của giáo viên cho câu này (In ra phiếu chấm):
                      </label>
                      <input
                        type="text"
                        placeholder="Thêm lời khen ngợi hoặc nhắc nhở học sinh..."
                        value={q.teacherFeedback || ''}
                        onChange={(e) => handleFeedbackChange(q.questionId, e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 bg-white"
                      />
                    </div>
                  </div>
                ))}
            </div>

            {/* Overall Teacher Notes Field */}
            <div className="p-3 bg-slate-50 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Lời phê tổng quát của thầy cô cho cả bài thi:
              </label>
              <textarea
                rows={2}
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                placeholder="Ví dụ: Bài làm cẩn thận, cần chú ý đối chiếu điều kiện ở câu 1..."
                className="w-full p-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* History Log Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                <span>Lịch Sử Chấm & Chỉnh Sửa Điểm</span>
              </h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {submission.scoreHistory.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>{item.author}</span>
                    <span className="text-slate-400 font-normal">{item.timestamp}</span>
                  </div>
                  <p className="text-slate-600">{item.action}</p>
                  <div className="font-extrabold text-blue-700">
                    Điểm số: {item.newScore} đ {item.prevScore !== undefined && `(Trước đó: ${item.prevScore}đ)`}
                  </div>
                </div>
              ))}
              {submission.scoreHistory.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">Chưa có lịch sử chỉnh sửa.</p>
              )}
            </div>

            <button
              onClick={() => setShowHistoryModal(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
