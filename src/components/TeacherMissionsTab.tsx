import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Plus, 
  Trash2, 
  Play, 
  RotateCcw, 
  BookOpen, 
  ArrowLeft, 
  ArrowRight, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle,
  FileCheck,
  Check,
  ChevronRight,
  User
} from 'lucide-react';
import { 
  TeacherMission, 
  TeacherMissionQuestion, 
  StudentMissionSubmission, 
  QuestionSubmissionResult 
} from '../types/interactiveMission';
import { GradeLevel } from '../data/interactiveMathData';
import { MathRenderer } from './MathRenderer';
import { soundEffects } from '../utils/soundEffects';
import { saveMissionSubmissionToStorage } from '../services/defaultStorage';

interface TeacherMissionsTabProps {
  selectedGrade: GradeLevel;
  missions: TeacherMission[];
  isSmartboardMode: boolean;
  soundEnabled: boolean;
  onOpenEditor: (mission: TeacherMission) => void;
  onCreateNewMission: () => void;
  onDeleteMission: (missionId: string) => void;
}

export const TeacherMissionsTab: React.FC<TeacherMissionsTabProps> = ({
  selectedGrade,
  missions,
  isSmartboardMode,
  soundEnabled,
  onOpenEditor,
  onCreateNewMission,
  onDeleteMission,
}) => {
  const filteredMissions = missions.filter((m) => m.gradeLevel === selectedGrade);
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    filteredMissions[0]?.id || missions[0]?.id || ''
  );

  useEffect(() => {
    if (filteredMissions.length > 0 && !filteredMissions.some(m => m.id === selectedMissionId)) {
      setSelectedMissionId(filteredMissions[0].id);
    }
  }, [selectedGrade, missions]);

  const activeMission = missions.find((m) => m.id === selectedMissionId) || filteredMissions[0];

  // Student Task Execution State
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('Nguyễn Văn An');
  const [studentCode, setStudentCode] = useState<string>('HS-0902');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(600);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, any>>({});
  const [submissionResult, setSubmissionResult] = useState<StudentMissionSubmission | null>(null);

  // Per-question interactive states during execution
  // For matching question inside mission
  const [matchingSelectedLeft, setMatchingSelectedLeft] = useState<{ id: string; concept: string } | null>(null);
  const [matchingMatchedIds, setMatchingMatchedIds] = useState<string[]>([]);
  // For sequence question inside mission
  const [currentSequenceOrder, setCurrentSequenceOrder] = useState<any[]>([]);

  // Start Mission
  const handleStartMission = () => {
    if (!activeMission) return;
    if (!studentName.trim() || !studentCode.trim()) {
      alert('Vui lòng nhập họ tên và mã học sinh trước khi bắt đầu nhiệm vụ!');
      return;
    }

    soundEffects.playClick();
    setIsExecuting(true);
    setSubmissionResult(null);
    setCurrentQuestionIndex(0);
    setStudentAnswers({});
    setMatchingSelectedLeft(null);
    setMatchingMatchedIds([]);

    const totalSeconds = (activeMission.rules.totalTimeMinutes || 15) * 60;
    setTimeRemainingSeconds(totalSeconds);

    // Init first question state if needed
    initQuestionInteractiveState(activeMission.questions[0]);
  };

  const initQuestionInteractiveState = (q?: TeacherMissionQuestion) => {
    if (!q) return;
    if (q.type === 'matching' && q.pairs) {
      setMatchingSelectedLeft(null);
      setMatchingMatchedIds([]);
    } else if (q.type === 'sequence' && q.steps) {
      // Shuffle sequence steps for student
      const shuffled = [...q.steps].sort(() => Math.random() - 0.5);
      setCurrentSequenceOrder(shuffled);
    }
  };

  // Timer Countdown Effect
  useEffect(() => {
    if (!isExecuting || submissionResult) return;

    const timer = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Auto submit when time expires
          handleSubmitMission(true);
          return 0;
        }
        if (prev === 10 && soundEnabled) {
          soundEffects.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isExecuting, submissionResult]);

  // Handle speed quiz option selection
  const handleSelectQuizOption = (qId: string, optId: string) => {
    soundEffects.playClick();
    setStudentAnswers((prev) => ({
      ...prev,
      [qId]: optId,
    }));
  };

  // Handle sequence step movement
  const handleMoveSequenceStep = (index: number, direction: -1 | 1) => {
    soundEffects.playClick();
    const target = index + direction;
    if (target < 0 || target >= currentSequenceOrder.length) return;
    const nextOrder = [...currentSequenceOrder];
    const temp = nextOrder[index];
    nextOrder[index] = nextOrder[target];
    nextOrder[target] = temp;
    setCurrentSequenceOrder(nextOrder);

    // Save student sequence
    const currentQ = activeMission.questions[currentQuestionIndex];
    if (currentQ) {
      setStudentAnswers((prev) => ({
        ...prev,
        [currentQ.id]: nextOrder.map(s => s.id),
      }));
    }
  };

  // Handle matching pair clicks
  const handleMatchingLeftClick = (item: { id: string; concept: string }) => {
    soundEffects.playClick();
    if (matchingMatchedIds.includes(item.id)) return;
    setMatchingSelectedLeft(item);
  };

  const handleMatchingRightClick = (item: { id: string; formula: string }) => {
    if (!matchingSelectedLeft || matchingMatchedIds.includes(item.id)) return;

    if (matchingSelectedLeft.id === item.id) {
      // Match success!
      soundEffects.playCorrect();
      const updated = [...matchingMatchedIds, item.id];
      setMatchingMatchedIds(updated);
      setMatchingSelectedLeft(null);

      const currentQ = activeMission.questions[currentQuestionIndex];
      if (currentQ) {
        setStudentAnswers((prev) => ({
          ...prev,
          [currentQ.id]: updated,
        }));
      }
    } else {
      // Match failed!
      soundEffects.playWrong();
      setMatchingSelectedLeft(null);
    }
  };

  // Navigation between questions
  const goToQuestion = (idx: number) => {
    soundEffects.playClick();
    setCurrentQuestionIndex(idx);
    initQuestionInteractiveState(activeMission.questions[idx]);
  };

  // Submit Mission and Grade according to Teacher Rules
  const handleSubmitMission = async (isAutoTimeUp = false) => {
    if (!activeMission) return;

    let totalEarned = 0;
    const questionResults: QuestionSubmissionResult[] = [];

    activeMission.questions.forEach((q) => {
      const studentAns = studentAnswers[q.id];
      const maxPts = q.points || 2.5;
      let earned = 0;
      let isCorrect = false;

      if (q.type === 'speed_quiz') {
        const correctOpt = q.options?.find(o => o.isCorrect);
        isCorrect = studentAns === correctOpt?.id;
        earned = isCorrect ? maxPts : 0;
        questionResults.push({
          questionId: q.id,
          prompt: q.prompt,
          type: 'speed_quiz',
          pointsEarned: earned,
          maxPoints: maxPts,
          isCorrect,
          studentAnswer: q.options?.find(o => o.id === studentAns)?.text || 'Chưa chọn',
          correctAnswer: correctOpt?.text || '',
          explanation: q.explanation,
          textbookRef: q.textbookRef,
        });
      } else if (q.type === 'matching') {
        const matchedList: string[] = Array.isArray(studentAns) ? studentAns : [];
        const totalPairs = q.pairs?.length || 1;
        const correctCount = matchedList.length;
        const ratio = correctCount / totalPairs;
        earned = Number((maxPts * ratio).toFixed(1));
        isCorrect = correctCount === totalPairs;
        questionResults.push({
          questionId: q.id,
          prompt: q.prompt,
          type: 'matching',
          pointsEarned: earned,
          maxPoints: maxPts,
          isCorrect,
          studentAnswer: `Ghép đúng ${correctCount}/${totalPairs} cặp`,
          correctAnswer: 'Ghép chính xác tất cả các cặp',
          explanation: q.explanation,
          textbookRef: q.textbookRef,
        });
      } else if (q.type === 'sequence') {
        const stepIds: string[] = Array.isArray(studentAns) 
          ? studentAns 
          : currentSequenceOrder.map(s => s.id);
        const originalSteps = q.steps || [];
        let correctStepsCount = 0;
        stepIds.forEach((id, i) => {
          if (originalSteps[i]?.id === id) {
            correctStepsCount++;
          }
        });
        const ratio = correctStepsCount / originalSteps.length;
        earned = Number((maxPts * ratio).toFixed(1));
        isCorrect = correctStepsCount === originalSteps.length;
        questionResults.push({
          questionId: q.id,
          prompt: q.prompt,
          type: 'sequence',
          pointsEarned: earned,
          maxPoints: maxPts,
          isCorrect,
          studentAnswer: `Sắp xếp đúng ${correctStepsCount}/${originalSteps.length} bước`,
          correctAnswer: 'Thứ tự chuẩn barem',
          explanation: q.explanation,
          textbookRef: q.textbookRef,
        });
      }

      totalEarned += earned;
    });

    const maxScore = activeMission.totalPoints || 10;
    const finalScore = Number(totalEarned.toFixed(1));
    const scorePct = Math.round((finalScore / maxScore) * 100);
    const passingPct = activeMission.rules.passingScorePercent || 70;
    const isPassed = scorePct >= passingPct;
    const timeSpent = (activeMission.rules.totalTimeMinutes * 60) - timeRemainingSeconds;

    const submission: StudentMissionSubmission = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      missionId: activeMission.id,
      missionTitle: activeMission.title,
      studentName: studentName.trim(),
      studentCode: studentCode.trim().toUpperCase(),
      gradeLevel: activeMission.gradeLevel,
      submittedAt: new Date().toISOString(),
      score: finalScore,
      maxScore,
      scorePercent: scorePct,
      isPassed,
      timeSpentSeconds: Math.max(1, timeSpent),
      questionResults,
    };

    // Save to default persistent storage
    await saveMissionSubmissionToStorage(submission);

    if (isPassed) {
      soundEffects.playVictory();
    } else {
      soundEffects.playWrong();
    }

    setSubmissionResult(submission);
    setIsExecuting(false);
  };

  // Format Timer mm:ss
  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // =========================================================================
  // RENDER: VIEW 1 - SUBMISSION RESULT SCORECARD
  // =========================================================================
  if (submissionResult) {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Certificate / Result Header Banner */}
        <div className={`p-6 sm:p-8 rounded-3xl text-white shadow-xl text-center relative overflow-hidden ${
          submissionResult.isPassed
            ? 'bg-gradient-to-br from-emerald-600 via-teal-700 to-blue-800'
            : 'bg-gradient-to-br from-amber-600 via-orange-700 to-rose-800'
        }`}>
          <div className="max-w-2xl mx-auto space-y-3 relative z-10">
            <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-white/20 inline-block">
              {submissionResult.isPassed ? '🎉 HOÀN THÀNH XUẤT SẮC NHIỆM VỤ' : '⚠️ CẦN TIẾP TỤC RÈN LUYỆN'}
            </span>

            <h2 className="text-2xl sm:text-4xl font-black">
              {submissionResult.studentName} ({submissionResult.studentCode})
            </h2>

            <p className="text-sm opacity-90 font-medium">
              Bài tập: <strong>{submissionResult.missionTitle}</strong>
            </p>

            <div className="inline-flex items-center gap-6 bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 my-2">
              <div>
                <span className="text-[11px] uppercase tracking-wider block opacity-80">Điểm Số Đạt Được</span>
                <span className="text-3xl sm:text-4xl font-black">{submissionResult.score} / {submissionResult.maxScore}đ</span>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <span className="text-[11px] uppercase tracking-wider block opacity-80">Tỷ Lệ Đạt Chuẩn</span>
                <span className="text-3xl sm:text-4xl font-black">{submissionResult.scorePercent}%</span>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <span className="text-[11px] uppercase tracking-wider block opacity-80">Quy Tắc Giáo Viên</span>
                <span className="text-sm font-black px-2 py-1 rounded-lg bg-white/20">
                  Ngưỡng đạt: {activeMission?.rules.passingScorePercent || 70}%
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/90">
              {submissionResult.isPassed
                ? 'Chúc mừng bạn đã đạt tiêu chuẩn barem kiến thức của giáo viên! Kết quả đã được lưu vào hệ thống.'
                : 'Bạn chưa đạt ngưỡng điểm yêu cầu của giáo viên. Hãy xem kỹ phần giải thích SGK bên dưới để ôn lại nhé!'}
            </p>
          </div>
        </div>

        {/* Detailed Question Review Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-blue-600" />
              <span>Báo Cáo Chi Tiết Từng Câu Hỏi & Đối Chiếu Barem SGK</span>
            </h3>
            <span className="text-xs text-slate-500 font-bold">
              Đúng {submissionResult.questionResults.filter(q => q.isCorrect).length} / {submissionResult.questionResults.length} câu
            </span>
          </div>

          <div className="space-y-4">
            {submissionResult.questionResults.map((qr, idx) => (
              <div
                key={qr.questionId || idx}
                className={`p-4 rounded-2xl border transition-all ${
                  qr.isCorrect
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0 ${
                      qr.isCorrect ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900">
                      {qr.type === 'speed_quiz' ? 'Trắc nghiệm tốc độ' : qr.type === 'matching' ? 'Ghép nối khái niệm' : 'Sắp xếp bước giải'}
                    </span>
                  </div>

                  <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                    qr.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {qr.pointsEarned} / {qr.maxPoints} điểm
                  </span>
                </div>

                <div className="text-xs sm:text-sm font-semibold text-slate-800 mb-3 pl-8">
                  <MathRenderer content={qr.prompt} />
                </div>

                <div className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-2">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Phương án học sinh làm:</span>
                    <span className={`font-bold ${qr.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                      <MathRenderer content={qr.studentAnswer} />
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Đáp án đúng chuẩn barem:</span>
                    <span className="font-bold text-emerald-700">
                      <MathRenderer content={qr.correctAnswer} />
                    </span>
                  </div>
                </div>

                {qr.explanation && (
                  <div className="pl-8 pt-2 text-[11px] text-slate-600 leading-relaxed border-t border-slate-200/60 mt-2">
                    <div className="flex items-center gap-1.5 font-bold text-blue-900 mb-0.5">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                      <span>{qr.textbookRef || 'SGK Toán Kết Nối Tri Thức'}</span>
                    </div>
                    <MathRenderer content={qr.explanation} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => {
                setSubmissionResult(null);
                setIsExecuting(false);
              }}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              ← Trở Về Danh Sách Nhiệm Vụ
            </button>

            {activeMission?.rules.allowRetry && (
              <button
                onClick={handleStartMission}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm Lại Nhiệm Vụ Này</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: VIEW 2 - LIVE MISSION EXECUTION SCREEN (HỌC SINH ĐANG LÀM BÀI)
  // =========================================================================
  if (isExecuting && activeMission) {
    const currentQ = activeMission.questions[currentQuestionIndex];
    const isLastQ = currentQuestionIndex === activeMission.questions.length - 1;
    const isUrgentTime = timeRemainingSeconds <= 60;

    return (
      <div className={`space-y-4 ${isSmartboardMode ? 'max-w-5xl mx-auto' : ''}`}>
        {/* Top Floating Dashboard Bar */}
        <div className={`bg-white rounded-2xl border p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 ${
          isUrgentTime ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">
              {currentQuestionIndex + 1}
            </span>
            <div>
              <span className="text-xs font-black text-slate-900 block truncate max-w-xs">
                {activeMission.title}
              </span>
              <span className="text-[11px] text-slate-500 font-semibold">
                Thí sinh: {studentName} ({studentCode}) • Khối {activeMission.gradeLevel}
              </span>
            </div>
          </div>

          {/* Big Countdown Timer */}
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-black ${
              isUrgentTime
                ? 'bg-rose-100 text-rose-700 animate-pulse text-xl'
                : 'bg-slate-100 text-slate-900 text-lg'
            }`}>
              <Clock className="w-5 h-5 text-rose-600" />
              <span>{formatTimer(timeRemainingSeconds)}</span>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Bạn có chắc chắn muốn nộp bài nhiệm vụ ngay bây giờ không?')) {
                  handleSubmitMission(false);
                }
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Nộp Bài</span>
            </button>
          </div>
        </div>

        {/* Question Stepper Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {activeMission.questions.map((q, idx) => {
            const isAnswered = studentAnswers[q.id] !== undefined;
            const isCurrent = idx === currentQuestionIndex;
            return (
              <button
                key={q.id || idx}
                onClick={() => goToQuestion(idx)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isAnswered
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>Câu {idx + 1}</span>
                {isAnswered && <Check className="w-3 h-3 text-emerald-600" />}
              </button>
            );
          })}
        </div>

        {/* Question Card Box */}
        {currentQ && (
          <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 ${
            isSmartboardMode ? 'text-lg' : ''
          }`}>
            {/* Question Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-lg">
                  Câu hỏi {currentQuestionIndex + 1} / {activeMission.questions.length}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {currentQ.type === 'speed_quiz' ? 'Trắc nghiệm tốc độ' : currentQ.type === 'matching' ? 'Ghép nối cặp đôi' : 'Sắp xếp bước giải'}
                </span>
              </div>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg">
                Điểm: {currentQ.points}đ
              </span>
            </div>

            {/* Question Prompt */}
            <div className={`font-extrabold text-slate-900 leading-relaxed ${
              isSmartboardMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
            }`}>
              <MathRenderer content={currentQ.prompt} />
            </div>

            {/* Interactive Body based on Question Type */}
            {currentQ.type === 'speed_quiz' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {currentQ.options?.map((opt, oIdx) => {
                  const isSelected = studentAnswers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id || oIdx}
                      onClick={() => handleSelectQuizOption(currentQ.id, opt.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.01]'
                          : 'bg-slate-50/80 hover:bg-blue-50/50 hover:border-blue-300 border-slate-200 text-slate-800'
                      } ${isSmartboardMode ? 'min-h-[75px] text-lg' : 'min-h-[58px] text-sm font-semibold'}`}
                    >
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                        isSelected ? 'bg-white text-blue-700' : 'bg-white border border-slate-200 text-slate-600'
                      }`}>
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="flex-1 font-bold">
                        <MathRenderer content={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'matching' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 font-semibold">
                  Nhấp chọn 1 khái niệm bên trái, sau đó chọn công thức tương ứng bên phải để ghép:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Left Column */}
                  <div className="space-y-2">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Cột Khái Niệm</span>
                    {currentQ.pairs?.map((p) => {
                      const isMatched = matchingMatchedIds.includes(p.id);
                      const isSelected = matchingSelectedLeft?.id === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleMatchingLeftClick(p)}
                          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${
                            isMatched
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-60'
                              : isSelected
                              ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs ring-2 ring-blue-300'
                              : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <MathRenderer content={p.concept} />
                          {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column */}
                  <div className="space-y-2">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Cột Công Thức</span>
                    {currentQ.pairs?.map((p) => {
                      const isMatched = matchingMatchedIds.includes(p.id);
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleMatchingRightClick(p)}
                          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${
                            isMatched
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-60'
                              : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <MathRenderer content={p.formula} />
                          {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {currentQ.type === 'sequence' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 font-semibold">
                  Dùng các mũi tên lên/xuống để sắp xếp các bước giải theo đúng trình tự chuẩn barem:
                </p>
                <div className="space-y-2">
                  {currentSequenceOrder.map((step, sIdx) => (
                    <div
                      key={step.id || sIdx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-black shrink-0">
                          {sIdx + 1}
                        </span>
                        <span>{step.content}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleMoveSequenceStep(sIdx, -1)}
                          disabled={sIdx === 0}
                          className="px-2 py-1 rounded bg-white border border-slate-200 text-xs font-bold hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          ▲ Lên
                        </button>
                        <button
                          onClick={() => handleMoveSequenceStep(sIdx, 1)}
                          disabled={sIdx === currentSequenceOrder.length - 1}
                          className="px-2 py-1 rounded bg-white border border-slate-200 text-xs font-bold hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          ▼ Xuống
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Stepper Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={() => goToQuestion(currentQuestionIndex - 1)}
                disabled={currentQuestionIndex === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Câu Trước</span>
              </button>

              {isLastQ ? (
                <button
                  onClick={() => handleSubmitMission(false)}
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Hoàn Thành & Nộp Bài</span>
                </button>
              ) : (
                <button
                  onClick={() => goToQuestion(currentQuestionIndex + 1)}
                  className="flex items-center gap-1.5 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                >
                  <span>Câu Tiếp Theo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: VIEW 3 - MISSION DASHBOARD & SELECTION (GIÁO VIÊN & HỌC SINH)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Teacher Actions & Mission Cards Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Nhiệm Vụ Toán Học Theo Quy Tắc Giáo Viên ({selectedGrade})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Giáo viên soạn thảo câu hỏi, điểm số, thời gian. Học sinh làm nhiệm vụ và nhận kết quả đối chiếu chuẩn SGK Kết Nối Tri Thức.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeMission && (
            <button
              onClick={() => onOpenEditor(activeMission)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Chỉnh Sửa Câu Hỏi & Barem</span>
            </button>
          )}

          <button
            onClick={onCreateNewMission}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tạo Nhiệm Vụ Mới</span>
          </button>
        </div>
      </div>

      {/* Mission Cards Carousel / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMissions.map((m) => {
          const isSelected = m.id === selectedMissionId;
          return (
            <div
              key={m.id}
              onClick={() => setSelectedMissionId(m.id)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-50/60 border-blue-400 shadow-md ring-2 ring-blue-300/50'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs">
                    {m.gradeLevel}
                  </span>
                  <span className="text-xs font-black text-emerald-700">
                    Tổng: {m.totalPoints} điểm
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">
                  {m.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {m.description}
                </p>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] text-slate-600 font-semibold">
                  <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {m.rules.totalTimeMinutes} phút
                  </span>
                  <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded">
                    <Award className="w-3 h-3 text-amber-600" />
                    Đạt: {m.rules.passingScorePercent}%
                  </span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded">
                    {m.questions.length} câu hỏi
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 truncate max-w-[150px]">
                  Tác giả: {m.authorName}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEditor(m);
                    }}
                    className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                    title="Chỉnh sửa nhiệm vụ này"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {missions.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Bạn có chắc chắn muốn xoá nhiệm vụ "${m.title}"?`)) {
                          onDeleteMission(m.id);
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Xoá nhiệm vụ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Mission Execution Launchpad */}
      {activeMission && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-black text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full">
                  Nhiệm vụ đang chọn
                </span>
                <span className="text-xs text-slate-500 font-bold">{activeMission.chapter}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                {activeMission.title}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onOpenEditor(activeMission)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                <Edit3 className="w-4 h-4 text-blue-600" />
                <span>Chỉnh Sửa Câu Hỏi, Đáp Án, Thời Gian</span>
              </button>
            </div>
          </div>

          {/* Student Profile Input for the Mission */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-blue-600" />
              <span>Thông Tin Thí Sinh Vào Làm Nhiệm Vụ:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên học sinh:</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white font-bold focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số báo danh (Mã HS):</label>
                <input
                  type="text"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: HS-0902"
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white font-mono font-bold uppercase focus:border-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Launch Button */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-slate-500 font-semibold space-y-0.5">
                <div>• Thời gian: <strong>{activeMission.rules.totalTimeMinutes} phút</strong> (tự động nộp bài khi hết giờ).</div>
                <div>• Ngưỡng điểm đạt: <strong>{activeMission.rules.passingScorePercent}%</strong> (tương đương {(activeMission.totalPoints * activeMission.rules.passingScorePercent / 100).toFixed(1)} / {activeMission.totalPoints}đ).</div>
              </div>

              <button
                onClick={handleStartMission}
                className={`flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-blue-500/25 transition-all cursor-pointer active:scale-95 ${
                  isSmartboardMode ? 'text-lg py-4 px-10' : ''
                }`}
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Bắt Đầu Làm Nhiệm Vụ Ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
