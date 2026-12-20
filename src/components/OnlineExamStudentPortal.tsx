import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { 
  Lock, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowLeft, 
  ArrowRight, 
  Send, 
  ShieldCheck, 
  BookOpen, 
  GraduationCap, 
  Award, 
  X,
  HelpCircle,
  History,
  Cloud,
  Database,
  Search,
  RefreshCw,
  Gamepad2,
  Printer,
  FileText,
  Layers,
  LayoutGrid
} from 'lucide-react';
import { verifyOnlineExamStudentApi, saveOnlineExamAnswerApi, submitOnlineExamApi } from '../services/api';
import { MathRenderer, cleanOptionText } from './MathRenderer';
import { MathIllustration } from './MathIllustration';
import { saveOnlineAttemptToStorage, loadStudentAttemptsHistory, loadStudentMissionHistory } from '../services/defaultStorage';
import { ExamPaperSheet } from './ExamPaperSheet';

const InteractiveMathArena = React.lazy(() =>
  import('./InteractiveMathArena').then((m) => ({ default: m.InteractiveMathArena }))
);

interface OnlineExamStudentPortalProps {
  initialJoinCode?: string;
  onBackToTeacherApp?: () => void;
}

export const OnlineExamStudentPortal: React.FC<OnlineExamStudentPortalProps> = ({
  initialJoinCode = 'TOAN9A',
  onBackToTeacherApp,
}) => {
  // Verification Form State
  const [studentName, setStudentName] = useState('Nguyễn Văn An');
  const [studentCode, setStudentCode] = useState('HS-0902');
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Student Exam History Lookup State (Firestore)
  const [entryMode, setEntryMode] = useState<'take_exam' | 'history' | 'interactive_game'>('take_exam');
  const [historySearchCode, setHistorySearchCode] = useState('HS-0902');
  const [studentHistory, setStudentHistory] = useState<any[]>([]);
  const [studentMissions, setStudentMissions] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historySearched, setHistorySearched] = useState(false);

  const handleLookupHistory = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!historySearchCode.trim()) return;
    setIsLoadingHistory(true);
    setHistorySearched(true);
    try {
      const data = await loadStudentAttemptsHistory(historySearchCode.trim());
      setStudentHistory(data);
      const missionData = await loadStudentMissionHistory(historySearchCode.trim());
      setStudentMissions(missionData);
    } catch (err) {
      console.warn('Lookup student history failed:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Active Session State
  const [activeSession, setActiveSession] = useState<any | null>(null);
  const [sessionToken, setSessionToken] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);
  const [savedStatusText, setSavedStatusText] = useState<string>('Đã kết nối phòng thi');

  // Exam Display Mode: 'paper_sheet' (Mẫu Tờ Đề Thi In Học Sinh) or 'focus_single' (Tập trung từng câu)
  const [examDisplayMode, setExamDisplayMode] = useState<'paper_sheet' | 'focus_single'>('paper_sheet');
  const [submittedExamData, setSubmittedExamData] = useState<{
    session: any;
    answers: Record<string, string>;
  } | null>(null);

  // Completed Result State
  const [submissionResult, setSubmissionResult] = useState<{
    score: number;
    maxScore: number;
    totalQuestions: number;
    correctCount?: number;
    submittedAt: string;
    studentName: string;
    studentCode: string;
    examTitle: string;
  } | null>(null);

  // Remaining time in seconds and server clock offset
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [serverTimeOffset, setServerTimeOffset] = useState<number>(0);

  // Auto-restore attempt from sessionStorage on reload / page refresh
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('mathgrade_active_attempt');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.studentName && parsed.studentCode && parsed.joinCode) {
          setStudentName(parsed.studentName);
          setStudentCode(parsed.studentCode);
          setJoinCode(parsed.joinCode);
          setIsVerifying(true);
          verifyOnlineExamStudentApi({
            studentName: parsed.studentName,
            studentCode: parsed.studentCode,
            joinCode: parsed.joinCode,
          })
            .then((res) => {
              if (res.success && res.attempt) {
                setActiveSession(res.attempt);
                setSessionToken(res.sessionToken);
                setAnswers(res.attempt.savedAnswers || {});
                const serverTime = new Date(res.serverTime || res.attempt.serverCurrentTime || Date.now()).getTime();
                const offset = serverTime - Date.now();
                setServerTimeOffset(offset);
                const deadline = new Date(res.attempt.deadlineAt).getTime();
                const diffSecs = Math.max(0, Math.floor((deadline - (Date.now() + offset)) / 1000));
                setSecondsRemaining(diffSecs);
                setSavedStatusText('Đã khôi phục phiên làm bài từ máy chủ');
              }
            })
            .catch((err) => {
              if (err.submittedResult) {
                setSubmissionResult({
                  score: err.submittedResult.score,
                  maxScore: err.submittedResult.maxScore,
                  totalQuestions: err.submittedResult.totalQuestions,
                  submittedAt: err.submittedResult.submittedAt,
                  studentName: parsed.studentName,
                  studentCode: parsed.studentCode,
                  examTitle: 'Bài kiểm tra trắc nghiệm',
                });
                sessionStorage.removeItem('mathgrade_active_attempt');
              }
            })
            .finally(() => setIsVerifying(false));
        }
      }
    } catch (e) {
      console.warn('SessionStorage load error:', e);
    }
  }, []);

  // Server-Synchronized Countdown timer effect
  useEffect(() => {
    if (!activeSession || submissionResult) return;

    const timer = setInterval(() => {
      const deadline = new Date(activeSession.deadlineAt).getTime();
      const currentServerTime = Date.now() + serverTimeOffset;
      const diffSecs = Math.max(0, Math.floor((deadline - currentServerTime) / 1000));

      setSecondsRemaining(diffSecs);

      // Auto-submit when server time expires
      if (diffSecs <= 0 && !isSubmitting && !submissionResult) {
        clearInterval(timer);
        handleFinalSubmit(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSession?.deadlineAt, serverTimeOffset, isSubmitting, submissionResult]);

  // Student verification handler
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsVerifying(true);

    try {
      const res = await verifyOnlineExamStudentApi({
        studentName: studentName.trim(),
        studentCode: studentCode.trim().toUpperCase(),
        joinCode: joinCode.trim().toUpperCase(),
      });

      if (res.success && res.attempt) {
        setActiveSession(res.attempt);
        setSessionToken(res.sessionToken);
        setAnswers(res.attempt.savedAnswers || {});

        const serverTime = new Date(res.serverTime || res.attempt.serverCurrentTime || Date.now()).getTime();
        const offset = serverTime - Date.now();
        setServerTimeOffset(offset);

        const deadline = new Date(res.attempt.deadlineAt).getTime();
        const diffSecs = Math.max(0, Math.floor((deadline - (Date.now() + offset)) / 1000));
        setSecondsRemaining(diffSecs);

        // Persist session info to allow recovery on page refresh
        sessionStorage.setItem(
          'mathgrade_active_attempt',
          JSON.stringify({
            studentName: studentName.trim(),
            studentCode: studentCode.trim().toUpperCase(),
            joinCode: joinCode.trim().toUpperCase(),
          })
        );
      }
    } catch (err: any) {
      if (err.submittedResult) {
        setSubmissionResult({
          score: err.submittedResult.score,
          maxScore: err.submittedResult.maxScore,
          totalQuestions: err.submittedResult.totalQuestions,
          submittedAt: err.submittedResult.submittedAt,
          studentName,
          studentCode,
          examTitle: 'Bài kiểm tra trắc nghiệm',
        });
        sessionStorage.removeItem('mathgrade_active_attempt');
      } else {
        setAuthError(err.message || 'Xác thực không thành công.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  // Option select handler with instant server auto-save (stable callback)
  const attemptId = activeSession?.attemptId;
  const handleSelectOption = useCallback(async (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setSavedStatusText('Đang lưu về máy chủ...');

    try {
      await saveOnlineExamAnswerApi({
        attemptId,
        sessionToken,
        questionId,
        selectedOptionId: optionId,
      });
      setSavedStatusText(`Đã đồng bộ máy chủ lúc ${new Date().toLocaleTimeString('vi-VN')}`);
    } catch (err: any) {
      setSavedStatusText('Lưu tạm, sẽ đồng bộ khi nộp');
    }
  }, [attemptId, sessionToken]);

  // Submit handler
  const handleFinalSubmit = async (isAuto = false) => {
    setIsSubmitting(true);
    setShowSubmitConfirmModal(false);

    try {
      const res = await submitOnlineExamApi({
        attemptId: activeSession.attemptId,
        sessionToken,
        finalAnswers: answers,
      });

      if (res.success) {
        setSubmittedExamData({
          session: activeSession,
          answers: { ...answers },
        });

        setSubmissionResult({
          score: res.score,
          maxScore: res.maxScore,
          totalQuestions: res.totalQuestions,
          correctCount: res.correctCount,
          submittedAt: res.submittedAt,
          studentName: activeSession.studentName,
          studentCode: activeSession.studentCode,
          examTitle: activeSession.title,
        });

        // Persist attempt to Default Storage
        saveOnlineAttemptToStorage({
          attemptId: activeSession.attemptId,
          id: activeSession.attemptId,
          examId: activeSession.examId || activeSession.title,
          studentId: activeSession.studentCode,
          studentCode: activeSession.studentCode,
          studentName: activeSession.studentName,
          startedAt: activeSession.startedAt || new Date().toISOString(),
          deadlineAt: activeSession.deadlineAt || new Date().toISOString(),
          submittedAt: res.submittedAt,
          status: 'submitted',
          answers: answers,
          score: res.score,
          maxScore: res.maxScore,
        });

        setActiveSession(null);
        sessionStorage.removeItem('mathgrade_active_attempt');
      }
    } catch (err: any) {
      alert(err.message || 'Lỗi khi gửi bài thi. Vui lòng bấm thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // =========================================================================
  // VIEW 3: COMPLETED RESULT SCREEN (KẾT QUẢ ĐÃ NỘP - THEO MẪU TỜ ĐỀ THI)
  // =========================================================================
  if (submissionResult) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto p-4 sm:p-6 print:p-0 print:m-0 print:max-w-none">
        {/* Top Celebration Banner (Hidden when Printing) */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 text-white rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/30 shadow-inner">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/25 uppercase tracking-wider text-white">
                Bài thi đã nộp thành công & chấm tự động
              </span>
              <h2 className="text-lg sm:text-xl font-black mt-1">
                {submissionResult.examTitle}
              </h2>
              <p className="text-xs text-teal-100 mt-0.5">
                Thí sinh: <strong>{submissionResult.studentName}</strong> (SBD: {submissionResult.studentCode}) • Nộp lúc: {submissionResult.submittedAt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-teal-900 text-xs font-extrabold rounded-xl shadow-xs hover:bg-teal-50 transition cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>In Tờ Bài Thi Đã Chấm</span>
            </button>
            {onBackToTeacherApp && (
              <button
                type="button"
                onClick={onBackToTeacherApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                <span>Về Bảng Điều Khiển</span>
              </button>
            )}
          </div>
        </div>

        {/* Authentically Rendered Exam Paper Sheet Matching User Reference */}
        <ExamPaperSheet
          title={submissionResult.examTitle}
          subTitle={submissionResult.examTitle.includes('KỲ') ? submissionResult.examTitle : 'ĐỀ KIỂM TRA HỌC KỲ I –'}
          examCodeBadge="ĐỀ SỐ 01"
          schoolName="THCS Kết Nối Tri Thức"
          studentName={submissionResult.studentName}
          studentCode={submissionResult.studentCode}
          classNameStr={submittedExamData?.session?.className || '8'}
          gradeLevel={`Lớp ${submittedExamData?.session?.className?.replace(/\D/g, '') || '8'}`}
          durationMinutes={submittedExamData?.session?.durationMinutes || 60}
          subject="Toán học"
          questions={submittedExamData?.session?.questions || []}
          selectedAnswers={submittedExamData?.answers || answers}
          isReadOnly={true}
          scoreResult={{
            score: submissionResult.score,
            maxScore: submissionResult.maxScore,
            correctCount: submissionResult.correctCount,
            totalQuestions: submissionResult.totalQuestions,
            submittedAt: submissionResult.submittedAt,
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE TAKING EXAM (MÀN HÌNH LÀM BÀI TRỰC TUYẾN)
  // =========================================================================
  if (activeSession) {
    const currentQ = activeSession.questions[activeQuestionIndex];
    const totalQ = activeSession.questions.length;
    const answeredCount = Object.keys(answers).length;
    const isTimeUrgent = secondsRemaining < 120; // < 2 minutes

    return (
      <div className="space-y-4 max-w-5xl mx-auto p-3 sm:p-6 print:p-0 print:m-0 print:max-w-none">
        {/* Top Sticky Header Bar: Time, Mode Switch & Submit Actions */}
        <div className="sticky top-2 z-40 bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-md flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-mono">
                  {activeSession.className}
                </span>
                <h1 className="text-sm sm:text-base font-black text-slate-900 truncate max-w-[200px] sm:max-w-md">
                  {activeSession.title}
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Thí sinh: <strong className="text-slate-800">{activeSession.studentName}</strong> • SBD: <strong className="font-mono text-slate-800">{activeSession.studentCode}</strong>
              </p>
            </div>

            {/* Display Mode Toggle (Paper Sheet vs Single Focus) */}
            <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setExamDisplayMode('paper_sheet')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  examDisplayMode === 'paper_sheet'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Giao diện Tờ đề thi in chuẩn theo mẫu giáo dục"
              >
                <FileText className="w-3.5 h-3.5 text-amber-500" />
                <span>Mẫu Tờ Đề Thi</span>
              </button>
              <button
                type="button"
                onClick={() => setExamDisplayMode('focus_single')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  examDisplayMode === 'focus_single'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Chế độ làm từng câu tập trung"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                <span>Từng Câu</span>
              </button>
            </div>
          </div>

          {/* Countdown Clock with Server Time Synchronization & Submit Button */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Answered progress */}
            <span className="hidden sm:inline-block text-xs font-extrabold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
              Đã làm: {answeredCount}/{totalQ}
            </span>

            {/* Live Clock */}
            <div className="flex flex-col items-end">
              <div
                className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl font-mono text-sm sm:text-base font-black border shadow-2xs ${
                  isTimeUrgent
                    ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                    : 'bg-slate-900 text-emerald-400 border-slate-800'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            </div>

            {/* Quick Print Button */}
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden lg:inline-flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition cursor-pointer"
              title="In tờ đề thi này"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            {/* Submit Exam Button */}
            <button
              type="button"
              onClick={() => setShowSubmitConfirmModal(true)}
              className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
            >
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Nộp Bài</span>
            </button>
          </div>
        </div>

        {/* Mobile View Mode Switcher */}
        <div className="flex md:hidden items-center justify-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setExamDisplayMode('paper_sheet')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              examDisplayMode === 'paper_sheet'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            <span>Mẫu Tờ Đề Thi</span>
          </button>
          <button
            type="button"
            onClick={() => setExamDisplayMode('focus_single')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              examDisplayMode === 'focus_single'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
            <span>Từng Câu</span>
          </button>
        </div>

        {/* Mode 1 (Default): Authentic Exam Paper Sheet Matching User Reference */}
        {examDisplayMode === 'paper_sheet' ? (
          <div className="space-y-4">
            <ExamPaperSheet
              title={activeSession.title}
              subTitle={
                /HỌC K[ÌY]\s*(II|2)|HK2/i.test(activeSession.title)
                  ? 'ĐỀ ÔN TẬP HỌC KỲ II –'
                  : /HỌC K[ÌY]\s*(I|1)|HK1/i.test(activeSession.title)
                  ? 'ĐỀ ÔN TẬP HỌC KỲ I –'
                  : activeSession.title.toUpperCase().includes('KỲ') || activeSession.title.toUpperCase().includes('KÌ')
                  ? activeSession.title
                  : 'ĐỀ KIỂM TRA ĐỊNH KỲ –'
              }
              examCodeBadge={`ĐỀ SỐ ${activeSession.examCode || '01'}`}
              schoolName="THCS Kết Nối Tri Thức"
              studentName={activeSession.studentName}
              studentCode={activeSession.studentCode}
              classNameStr={activeSession.className || '8'}
              gradeLevel={`Lớp ${activeSession.className?.replace(/\D/g, '') || '8'}`}
              durationMinutes={activeSession.durationMinutes || 60}
              subject="Toán học"
              questions={activeSession.questions}
              selectedAnswers={answers}
              onSelectOption={handleSelectOption}
              isReadOnly={false}
              scoreResult={null}
            />

            {/* Bottom Floating Submit Bar for Paper Sheet Mode */}
            <div className="sticky bottom-4 z-30 max-w-lg mx-auto bg-slate-900/90 backdrop-blur-md text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-slate-700 flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Tiến độ: <strong className="text-emerald-400">{answeredCount}/{totalQ} câu</strong></span>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>Hoàn Thành & Nộp Bài</span>
              </button>
            </div>
          </div>
        ) : (
          /* Mode 2: Question Navigator & Single Question Focus */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Question Navigator Palette (Left 3 cols) */}
            <div className="lg:col-span-3 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-4 order-2 lg:order-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Bảng câu hỏi</span>
                <span className="text-blue-700">{answeredCount} / {totalQ} câu</span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {activeSession.questions.map((q: any, idx: number) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = activeQuestionIndex === idx;

                  return (
                    <button
                      key={q.id}
                      onClick={() => setActiveQuestionIndex(idx)}
                      className={`h-9 rounded-xl font-mono font-bold text-xs transition-all cursor-pointer ${
                        isCurrent
                          ? 'ring-2 ring-blue-600 bg-blue-600 text-white'
                          : isAnswered
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300 inline-block"></span>
                  <span>Đã trả lời</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 inline-block"></span>
                  <span>Chưa trả lời</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-blue-600 inline-block"></span>
                  <span>Đang chọn</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 text-center font-medium">
                {savedStatusText}
              </div>
            </div>

            {/* Current Question & Shuffled Options (Right 9 cols) */}
            <div className="lg:col-span-9 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col justify-between space-y-6 order-1 lg:order-2 min-h-[460px]">
              <div className="space-y-4">
                {/* Question Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    Câu hỏi {activeQuestionIndex + 1} / {totalQ}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">
                    {currentQ.points} điểm
                  </span>
                </div>

                {/* Question Prompt */}
                <div className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed pt-1">
                  <MathRenderer content={currentQ.prompt} />
                </div>

                {/* Question Illustration / Graph / Geometry / Uploaded Image */}
                {(currentQ.illustration || currentQ.imageUrl) && (
                  <div className="my-2">
                    <MathIllustration
                      illustration={currentQ.illustration}
                      imageUrl={currentQ.imageUrl}
                    />
                  </div>
                )}

                {/* Shuffled Options */}
                <div className="space-y-2.5 pt-2">
                  {currentQ.options.map((opt: any) => {
                    const isSelected = answers[currentQ.id] === opt.id;

                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectOption(currentQ.id, opt.id)}
                        className={`p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/70 shadow-xs ring-1 ring-blue-500'
                            : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {opt.label}
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed flex-1 min-w-0 overflow-x-auto">
                          <MathRenderer content={cleanOptionText(opt.text, opt.label)} allowZoom />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Bottom Controls */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
                  disabled={activeQuestionIndex === 0}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Câu Trước</span>
                </button>

                {activeQuestionIndex < totalQ - 1 ? (
                  <button
                    onClick={() => setActiveQuestionIndex((prev) => Math.min(totalQ - 1, prev + 1))}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <span>Câu Tiếp Theo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowSubmitConfirmModal(true)}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Hoàn Thành & Nộp Bài</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showSubmitConfirmModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Send className="w-5 h-5 text-emerald-600" />
                <span>Xác Nhận Nộp Bài Thi</span>
              </h3>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
                <p>Số câu đã trả lời: <strong className="text-emerald-700 font-bold">{answeredCount} / {totalQ} câu</strong></p>
                {answeredCount < totalQ && (
                  <p className="text-amber-700 font-medium">
                    ⚠️ Bạn vẫn còn {totalQ - answeredCount} câu chưa trả lời. Các câu chưa trả lời sẽ nhận 0 điểm.
                  </p>
                )}
                <p className="text-slate-500 italic mt-1">
                  Lưu ý: Sau khi nộp bài, bạn sẽ không thể chỉnh sửa đáp án hoặc làm lại bài thi.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowSubmitConfirmModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Quay Lại Làm Tiếp
                </button>
                <button
                  onClick={() => handleFinalSubmit(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  {isSubmitting ? 'Đang Nộp...' : 'Đồng Ý Nộp Bài'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (entryMode === 'interactive_game') {
    return (
      <div className="space-y-4 max-w-6xl mx-auto px-4 py-2">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setEntryMode('take_exam')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              ← Quay lại Đăng nhập Thi
            </button>
            <span className="text-xs font-extrabold text-amber-800 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200/60 flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4 text-amber-600" />
              <span>Đấu trường Toán tương tác SGK Kết nối tri thức</span>
            </span>
          </div>
          {onBackToTeacherApp && (
            <button
              onClick={onBackToTeacherApp}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
            >
              ← Về trang Quản lý Giáo viên
            </button>
          )}
        </div>
        <Suspense
          fallback={
            <div className="p-10 text-center text-xs font-semibold text-slate-500">
              Đang tải Đấu trường Toán tương tác...
            </div>
          }
        >
          <InteractiveMathArena />
        </Suspense>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: AUTHENTICATION / ROOM ENTRY FORM (ĐĂNG NHẬP PHÒNG THI)
  // =========================================================================
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-blue-500/20">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            Phòng Thi Trắc Nghiệm Toán THCS
          </h1>
          <p className="text-xs text-slate-500">
            Hệ thống khảo thí trực tuyến & Tra cứu kết quả lưu trữ đám mây
          </p>
        </div>

        {/* Tab Selector: Vào phòng thi vs Tra cứu lịch sử vs Đấu trường Game */}
        <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => setEntryMode('take_exam')}
            className={`py-2 rounded-lg transition-all cursor-pointer text-center ${
              entryMode === 'take_exam'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Vào thi
          </button>
          <button
            type="button"
            onClick={() => {
              setEntryMode('history');
              handleLookupHistory();
            }}
            className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
              entryMode === 'history'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span>Lịch sử</span>
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('interactive_game')}
            className="py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 text-amber-700 hover:text-amber-900 hover:bg-white/60"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-amber-500" />
            <span>Đấu trường</span>
          </button>
        </div>

        {entryMode === 'take_exam' ? (
          <>
            {/* Error message */}
            {authError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{authError}</p>
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên học sinh
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:border-blue-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số báo danh (Mã học sinh)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: HS-0902"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:border-blue-500 font-mono font-bold uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mã tham gia phòng thi (Join Code)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: TOAN9A"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-base font-black rounded-xl border-2 border-blue-500 text-blue-900 bg-blue-50/30 focus:outline-hidden text-center tracking-widest uppercase font-mono"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isVerifying ? 'Đang Kiểm Tra Hồ Sơ...' : 'Bắt Đầu Làm Bài Thi'}
              </button>
            </form>

            {/* Quick Testing Chips for evaluator convenience */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 block text-center">
                Gợi ý thông tin kiểm thử nhanh:
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setStudentName('Nguyễn Văn An');
                    setStudentCode('HS-0902');
                    setJoinCode('TOAN9A');
                  }}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 cursor-pointer"
                >
                  HS-0902 (9A1 - Đã nộp)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudentName('Phạm Thu Hà');
                    setStudentCode('HS-0904');
                    setJoinCode('TOAN9A');
                  }}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 cursor-pointer"
                >
                  HS-0904 (9A1 - Chưa làm)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudentName('Trần Thị Mai');
                    setStudentCode('HS-0801');
                    setJoinCode('TOAN9A');
                  }}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 cursor-pointer"
                  title="Thử học sinh lớp 8 vào phòng thi lớp 9"
                >
                  HS-0801 (Khác lớp - Test từ chối)
                </button>
              </div>
            </div>
          </>
        ) : (
          /* =========================================================================
             STUDENT EXAM HISTORY LOOKUP (LỊCH SỬ LÀM BÀI TỪ FIRESTORE)
             ========================================================================= */
          <div className="space-y-4">
            <form onSubmit={handleLookupHistory} className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Nhập Số Báo Danh (Mã Học Sinh) để tra cứu lịch sử:
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={historySearchCode}
                    onChange={(e) => setHistorySearchCode(e.target.value.toUpperCase())}
                    placeholder="VD: HS-0902"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 font-mono font-bold uppercase focus:outline-hidden focus:border-blue-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoadingHistory}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Tra cứu</span>
                </button>
              </div>
            </form>

            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between text-[11px] text-blue-900">
              <span className="flex items-center gap-1.5 font-semibold">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                <span>Nguồn dữ liệu: Hệ Thống Lưu Trữ Mặc Định</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>

            {/* Results List */}
            {isLoadingHistory ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl">
                <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
                <span className="text-xs font-semibold text-slate-600">Đang truy vấn lịch sử làm bài...</span>
              </div>
            ) : historySearched && studentHistory.length === 0 && studentMissions.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-1">
                <p className="text-xs font-bold text-slate-700">Chưa tìm thấy lịch sử làm bài</p>
                <p className="text-[11px] text-slate-500">Mã học sinh {historySearchCode} chưa nộp bài thi hoặc nhiệm vụ nào trên hệ thống.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {/* Section 1: Interactive Missions */}
                {studentMissions.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-1">
                      Nhiệm Vụ Toán Tương Tác ({studentMissions.length})
                    </span>
                    {studentMissions.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="p-3 bg-blue-50/40 rounded-xl border border-blue-200/80 hover:border-blue-400 transition-colors space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-blue-950 truncate max-w-[200px]">
                            {item.missionTitle}
                          </span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            item.isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.isPassed ? 'ĐẠT' : 'CHƯA ĐẠT'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-0.5">
                          <span className="text-[10px] text-slate-500">
                            {new Date(item.submittedAt).toLocaleString('vi-VN')}
                          </span>
                          <span className="font-black text-emerald-700 text-sm">
                            {item.score} <span className="text-[10px] text-slate-400 font-normal">/ {item.maxScore}đ ({item.scorePercent}%)</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Section 2: Room Exam Attempts */}
                {studentHistory.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-1">
                      Bài Thi Khảo Thí Trực Tuyến ({studentHistory.length})
                    </span>
                    {studentHistory.map((item, idx) => (
                      <div
                        key={item.attemptId || item.id || idx}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-slate-900">
                            {item.examTitle || item.examId}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {item.status === 'submitted' ? 'Đã nộp bài' : 'Tự động thu bài'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-[11px] text-slate-500">
                            {item.submittedAt ? new Date(item.submittedAt).toLocaleString('vi-VN') : 'Đang làm'}
                          </span>
                          {item.score !== undefined ? (
                            <span className="font-black text-emerald-700 text-sm">
                              {item.score.toFixed(1)} <span className="text-[10px] text-slate-400 font-normal">/ {item.maxScore || 10}đ</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">Chưa có điểm</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {onBackToTeacherApp && (
          <div className="text-center pt-2">
            <button
              onClick={onBackToTeacherApp}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
            >
              ← Quay lại Trang Quản Lý Của Giáo Viên
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
