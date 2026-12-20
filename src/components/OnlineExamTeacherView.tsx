import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Copy, 
  Check, 
  ExternalLink, 
  Cloud,
  Database,
  Power, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Share2, 
  RefreshCw, 
  Eye, 
  FileSpreadsheet,
  X,
  HelpCircle,
  Shuffle,
  ShieldCheck,
  Lock,
  RotateCcw,
  Trash2,
  Upload,
  Download,
  FileText,
  AlertCircle,
  BookOpen,
  ChevronUp,
  ChevronDown,
  CheckCheck,
  FileUp,
  ListPlus,
  Sigma,
  Image as ImageIcon,
  TrendingUp,
  Compass,
  EyeOff,
  Printer,
  Calendar
} from 'lucide-react';
import { 
  OnlineExam, 
  OnlineExamAttempt, 
  OnlineExamAuditLog, 
  Teacher, 
  Classroom, 
  Student,
  QuestionIllustration 
} from '../types/exam';
import { toggleOnlineExamApi, createOnlineExamApi, reopenOnlineExamAttemptApi } from '../services/api';
import { 
  exportQuestionsTemplateExcel, 
  parseQuestionsFromFile, 
  parseQuestionsFromTextContent, 
  ParsedQuestionItem 
} from '../services/excelUtils';
import { MathRenderer, cleanOptionText } from './MathRenderer';
import { MathIllustration } from './MathIllustration';
import { MathFormulaToolbar } from './MathFormulaToolbar';
import { QuestionIllustrationModal } from './QuestionIllustrationModal';
import { 
  saveOnlineExamToStorage, 
  loadOnlineAttemptsFromStorage, 
  saveOnlineAttemptToStorage 
} from '../services/defaultStorage';
import { ExamPaperSheet } from './ExamPaperSheet';

interface OnlineExamTeacherViewProps {
  onlineExams: OnlineExam[];
  setOnlineExams: React.Dispatch<React.SetStateAction<OnlineExam[]>>;
  currentTeacher: Teacher;
  classes: Classroom[];
  students: Student[];
  onOpenStudentPortal: (examJoinCode?: string) => void;
  onOpenAiExamGenerator?: () => void;
  onOpenSemesterReview?: (semester: 1 | 2) => void;
}

export const OnlineExamTeacherView: React.FC<OnlineExamTeacherViewProps> = ({
  onlineExams,
  setOnlineExams,
  currentTeacher,
  classes,
  students,
  onOpenStudentPortal,
  onOpenAiExamGenerator,
  onOpenSemesterReview,
}) => {
  const [selectedExamId, setSelectedExamId] = useState<string>(onlineExams[0]?.id || '');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [paperSheetPreviewExam, setPaperSheetPreviewExam] = useState<OnlineExam | null>(null);

  // Reopen attempt modal
  const [reopenModalData, setReopenModalData] = useState<{ attempt: OnlineExamAttempt; exam: OnlineExam } | null>(null);
  const [reopenReason, setReopenReason] = useState('Học sinh gặp sự cố mất kết nối mạng, giáo viên cho phép làm lại');

  // Firestore Student Attempts & Exam History State
  const [examAttempts, setExamAttempts] = useState<OnlineExamAttempt[]>([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState<boolean>(false);

  const loadExamAttempts = async (examId: string) => {
    if (!examId) return;
    setIsLoadingAttempts(true);
    try {
      const data = await loadOnlineAttemptsFromStorage(examId);
      setExamAttempts(data);
    } catch (err) {
      console.warn('Load exam attempts failed:', err);
    } finally {
      setIsLoadingAttempts(false);
    }
  };

  useEffect(() => {
    if (selectedExamId) {
      loadExamAttempts(selectedExamId);
    }
  }, [selectedExamId]);

  // New Exam Form State
  const [newTitle, setNewTitle] = useState('');
  const [newClassId, setNewClassId] = useState(classes[0]?.id || 'class-9a1');
  const [newDuration, setNewDuration] = useState(15);
  const [newJoinCode, setNewJoinCode] = useState('TOAN9A');
  const [newShuffleQ, setNewShuffleQ] = useState(true);
  const [newShuffleOpt, setNewShuffleOpt] = useState(true);
  const [newShowScore, setNewShowScore] = useState(true);
  const [newQuestions, setNewQuestions] = useState<
    Array<{
      prompt: string;
      points: number;
      options: Array<{ label: string; text: string }>;
      correctOptionIndex: number;
      imageUrl?: string;
      illustration?: QuestionIllustration;
    }>
  >([
    {
      prompt: 'Căn bậc hai số học của 49 là:',
      points: 2.5,
      options: [
        { label: 'A', text: '$7$' },
        { label: 'B', text: '$-7$' },
        { label: 'C', text: '$\\pm 7$' },
        { label: 'D', text: '$49$' },
      ],
      correctOptionIndex: 0,
    },
    {
      prompt: 'Biểu thức $\\sqrt{x - 3}$ xác định khi và chỉ khi:',
      points: 2.5,
      options: [
        { label: 'A', text: '$x \\ge 3$' },
        { label: 'B', text: '$x > 3$' },
        { label: 'C', text: '$x \\le 3$' },
        { label: 'D', text: '$x \\ge -3$' },
      ],
      correctOptionIndex: 0,
    },
  ]);

  // Illustration & Math Formula States for Question Editing
  const [editingIllIndex, setEditingIllIndex] = useState<number | null>(null);
  const [activeMathToolbarIdx, setActiveMathToolbarIdx] = useState<number | null>(null);
  const [showFormulaPreviewIdx, setShowFormulaPreviewIdx] = useState<Record<number, boolean>>({});

  // Import Questions State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('append');
  const [parsedImportQuestions, setParsedImportQuestions] = useState<ParsedQuestionItem[]>([]);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [importFileName, setImportFileName] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [rawTextImport, setRawTextImport] = useState('');
  const [activeImportTab, setActiveImportTab] = useState<'file' | 'text'>('file');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Question Management Handlers
  const handleAddQuestion = () => {
    const nextIdx = newQuestions.length + 1;
    setNewQuestions((prev) => [
      ...prev,
      {
        prompt: `Câu hỏi ${nextIdx}: `,
        points: 1.0,
        options: [
          { label: 'A', text: '' },
          { label: 'B', text: '' },
          { label: 'C', text: '' },
          { label: 'D', text: '' },
        ],
        correctOptionIndex: 0,
      },
    ]);
    showToast(`Đã thêm Câu hỏi ${nextIdx} vào danh sách.`);
  };

  const handleMoveQuestion = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      setNewQuestions((prev) => {
        const updated = [...prev];
        const temp = updated[index];
        updated[index] = updated[index - 1];
        updated[index - 1] = temp;
        return updated;
      });
    } else if (direction === 'down' && index < newQuestions.length - 1) {
      setNewQuestions((prev) => {
        const updated = [...prev];
        const temp = updated[index];
        updated[index] = updated[index + 1];
        updated[index + 1] = temp;
        return updated;
      });
    }
  };

  const handleDeleteQuestion = (index: number) => {
    if (newQuestions.length <= 1) {
      alert('Đề thi phải có ít nhất 1 câu hỏi.');
      return;
    }
    const removedIdx = index + 1;
    setNewQuestions((prev) => prev.filter((_, i) => i !== index));
    showToast(`Đã xóa câu hỏi ${removedIdx}.`);
  };

  const handleDuplicateQuestion = (index: number) => {
    const target = newQuestions[index];
    const copy = {
      ...target,
      prompt: `${target.prompt} (Bản sao)`,
      options: target.options.map((o) => ({ ...o })),
    };
    const updated = [...newQuestions];
    updated.splice(index + 1, 0, copy);
    setNewQuestions(updated);
    showToast(`Đã nhân bản câu hỏi ${index + 1}.`);
  };

  const handleDropFile = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setImportError(null);
    setImportFileName(file.name);

    try {
      const res = await parseQuestionsFromFile(file);
      if (res.error) {
        setImportError(res.error);
        setParsedImportQuestions([]);
      } else if (res.questions.length === 0) {
        setImportError('Không tìm thấy câu hỏi hợp lệ nào trong file. Vui lòng kiểm tra định dạng hoặc tải file mẫu.');
        setParsedImportQuestions([]);
      } else {
        setParsedImportQuestions(res.questions);
      }
    } catch (err: any) {
      console.error('Lỗi khi đọc file câu hỏi:', err);
      setImportError('Lỗi đọc file: ' + (err.message || 'Định dạng file không hỗ trợ'));
      setParsedImportQuestions([]);
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setImportError(null);
    setImportFileName(file.name);

    try {
      const res = await parseQuestionsFromFile(file);
      if (res.error) {
        setImportError(res.error);
        setParsedImportQuestions([]);
      } else if (res.questions.length === 0) {
        setImportError('Không tìm thấy câu hỏi hợp lệ nào trong file. Vui lòng kiểm tra định dạng hoặc tải file mẫu.');
        setParsedImportQuestions([]);
      } else {
        setParsedImportQuestions(res.questions);
      }
    } catch (err: any) {
      console.error('Lỗi khi đọc file câu hỏi:', err);
      setImportError('Lỗi đọc file: ' + (err.message || 'Định dạng file không hỗ trợ'));
      setParsedImportQuestions([]);
    } finally {
      setIsParsingFile(false);
      // Reset input value so same file can be selected again
      e.target.value = '';
    }
  };

  const handleParseRawText = () => {
    if (!rawTextImport.trim()) return;
    setImportError(null);
    const parsed = parseQuestionsFromTextContent(rawTextImport);
    if (parsed.length === 0) {
      setImportError('Không nhận diện được câu hỏi nào từ văn bản. Hãy đảm bảo định dạng dạng "Câu 1: ... A. ... B. ... Đáp án: A".');
    } else {
      setParsedImportQuestions(parsed);
    }
  };

  const handleApplyImport = () => {
    if (parsedImportQuestions.length === 0) return;

    if (importMode === 'replace') {
      setNewQuestions(parsedImportQuestions);
    } else {
      setNewQuestions((prev) => [...prev, ...parsedImportQuestions]);
    }

    setIsImportModalOpen(false);
    showToast(`Đã thêm thành công ${parsedImportQuestions.length} câu hỏi vào đề thi!`);
    // Reset import state
    setParsedImportQuestions([]);
    setImportFileName(null);
    setImportError(null);
    setRawTextImport('');
  };

  const selectedExam = onlineExams.find((e) => e.id === selectedExamId) || onlineExams[0];

  // Copy helper
  const handleCopy = (text: string, type: 'code' | 'link') => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(text);
      setTimeout(() => setCopiedCode(null), 2000);
    } else {
      setCopiedLink(text);
      setTimeout(() => setCopiedLink(null), 2000);
    }
  };

  // Toggle open/close
  const handleToggleExam = async (examId: string) => {
    try {
      const res = await toggleOnlineExamApi(examId);
      setOnlineExams((prev) =>
        prev.map((e) => (e.id === examId ? { ...e, isOpen: res.isOpen } : e))
      );
    } catch (err: any) {
      alert(err.message || 'Lỗi khi cập nhật trạng thái đề thi.');
    }
  };

  // Create exam
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const selectedCls = classes.find((c) => c.id === newClassId);

    const questionsPayload = newQuestions.map((q, idx) => {
      const qId = `oq-new-${Date.now()}-${idx}`;
      const options = q.options.map((opt, oIdx) => ({
        id: `opt-${qId}-${oIdx}`,
        label: String.fromCharCode(65 + oIdx),
        text: opt.text,
      }));

      return {
        id: qId,
        prompt: q.prompt,
        points: q.points,
        options,
        correctOptionId: options[q.correctOptionIndex]?.id || options[0].id,
        imageUrl: q.imageUrl,
        illustration: q.illustration,
      };
    });

    try {
      const res = await createOnlineExamApi({
        teacherId: currentTeacher.id,
        title: newTitle.trim(),
        gradeLevel: selectedCls?.grade || 'Lớp 9',
        classId: newClassId,
        className: selectedCls?.name || '9A1',
        durationMinutes: newDuration,
        totalScore: questionsPayload.reduce((sum, q) => sum + q.points, 0),
        joinCode: newJoinCode.trim().toUpperCase(),
        shuffleQuestions: newShuffleQ,
        shuffleOptions: newShuffleOpt,
        showScoreImmediately: newShowScore,
        questions: questionsPayload,
      });

      if (res.success && res.exam) {
        setOnlineExams([res.exam, ...onlineExams]);
        saveOnlineExamToStorage(res.exam);
        setSelectedExamId(res.exam.id);
        setIsCreateModalOpen(false);
        // Reset form
        setNewTitle('');
      }
    } catch (err: any) {
      alert(err.message || 'Lỗi khi tạo đề thi mới.');
    }
  };

  // Reopen attempt handler
  const handleConfirmReopen = async () => {
    if (!reopenModalData) return;
    try {
      await reopenOnlineExamAttemptApi({
        teacherId: currentTeacher.id,
        attemptId: reopenModalData.attempt.attemptId,
        reason: reopenReason,
      });
      await saveOnlineAttemptToStorage({
        attemptId: reopenModalData.attempt.attemptId,
        id: reopenModalData.attempt.attemptId,
        status: 'in_progress',
        submittedAt: undefined,
      });
      alert(`Đã mở lại lượt làm bài cho học sinh ${reopenModalData.attempt.studentName}. Học sinh có thể đăng nhập lại để làm tiếp!`);
      setReopenModalData(null);
      if (selectedExamId) {
        loadExamAttempts(selectedExamId);
      }
    } catch (err: any) {
      alert(err.message || 'Lỗi khi mở lại lượt làm bài.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Phân Hệ Thi Trắc Nghiệm Trực Tuyến Chống Gian Lận</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Quản Lý Phòng Thi & Đề Thi Trắc Nghiệm Online
            </h1>
            <p className="text-sm text-blue-200/80 mt-1 max-w-2xl">
              Tạo mã tham gia (Join Code), xáo trộn câu hỏi và phương án độc lập cho từng học sinh, chấm điểm tự động tại máy chủ bằng đáp án chuẩn bảo mật.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onOpenStudentPortal(selectedExam?.joinCode)}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Vào Cổng Thi Của Học Sinh</span>
            </button>

            {onOpenSemesterReview && (
              <>
                <button
                  onClick={() => onOpenSemesterReview(1)}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
                  title="Tạo Đề Ôn Tập Học Kì 1 trắc nghiệm trực tuyến chuẩn SGK Tập 1"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đề Ôn Tập HK1</span>
                </button>
                <button
                  onClick={() => onOpenSemesterReview(2)}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-lg shadow-teal-500/20 transition-all cursor-pointer active:scale-95"
                  title="Tạo Đề Ôn Tập Học Kì 2 trắc nghiệm trực tuyến chuẩn SGK Tập 2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đề Ôn Tập HK2</span>
                </button>
              </>
            )}

            {onOpenAiExamGenerator && (
              <button
                onClick={onOpenAiExamGenerator}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-lg shadow-purple-600/20 transition-all cursor-pointer active:scale-95"
                title="Tạo đề thi trắc nghiệm tự động bằng AI chuẩn bộ sách giáo khoa Toán THCS Kết nối tri thức với cuộc sống"
              >
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>Tạo Đề AI (SGK Kết Nối Tri Thức)</span>
              </button>
            )}

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Đề Thi Mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* Online Exams List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {onlineExams.map((exam) => {
          const isSelected = exam.id === selectedExamId;
          const shareUrl = `${window.location.origin}${window.location.pathname}?join=${exam.joinCode}`;

          return (
            <div
              key={exam.id}
              onClick={() => setSelectedExamId(exam.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer relative bg-white ${
                isSelected
                  ? 'border-blue-500 shadow-md ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-blue-300 shadow-xs'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {exam.className} • {exam.durationMinutes} phút
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleExam(exam.id);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    exam.isOpen
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 border border-slate-300 hover:bg-slate-200'
                  }`}
                  title={exam.isOpen ? 'Nhấp để ĐÓNG phòng thi' : 'Nhấp để MỞ phòng thi'}
                >
                  <Power className="w-3 h-3" />
                  <span>{exam.isOpen ? 'Đang mở' : 'Đã đóng'}</span>
                </button>
              </div>

              {/* Title */}
              <h3 className="font-extrabold text-base text-slate-900 mt-3 line-clamp-2">
                {exam.title}
              </h3>

              {/* Join Code Box */}
              <div className="mt-3.5 p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">
                    Mã Tham Gia (Join Code)
                  </span>
                  <span className="font-mono text-lg font-black text-blue-900 tracking-wider">
                    {exam.joinCode}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(exam.joinCode, 'code');
                    }}
                    className="p-2 rounded-lg bg-white border border-blue-200 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                    title="Sao chép mã phòng thi"
                  >
                    {copiedCode === exam.joinCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(shareUrl, 'link');
                    }}
                    className="p-2 rounded-lg bg-white border border-blue-200 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                    title="Sao chép link làm bài"
                  >
                    {copiedLink === shareUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Security Badges */}
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold text-slate-600">
                {exam.shuffleQuestions && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100">
                    <Shuffle className="w-3 h-3 text-indigo-600" />
                    <span>Xáo câu hỏi</span>
                  </span>
                )}
                {exam.shuffleOptions && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100">
                    <Shuffle className="w-3 h-3 text-cyan-600" />
                    <span>Xáo đáp án</span>
                  </span>
                )}
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100">
                  <Lock className="w-3 h-3 text-amber-600" />
                  <span>1 lượt/HS</span>
                </span>
              </div>

              {/* Footer Stats */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Số câu hỏi: <strong className="text-slate-800">{exam.questions.length} câu</strong></span>
                <span className="font-bold text-blue-700">Thang {exam.totalScore} điểm</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Exam Detailed Monitoring & Attempts Panel */}
      {selectedExam && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-6 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800">
                  {selectedExam.joinCode}
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {selectedExam.title} ({selectedExam.className})
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Theo dõi trực tiếp lượt làm bài của học sinh, điểm số được chấm tức thì tại máy chủ khi học sinh nộp
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaperSheetPreviewExam(selectedExam)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-900 hover:bg-amber-100 rounded-xl text-xs font-bold border border-amber-200 transition-colors cursor-pointer shadow-2xs"
                title="Xem và in tờ đề thi học sinh theo mẫu chuẩn"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>Xem Tờ Đề Thi (Mẫu chuẩn)</span>
              </button>

              <button
                onClick={() => onOpenStudentPortal(selectedExam.joinCode)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Thử nghiệm làm bài (Học sinh)</span>
              </button>
            </div>
          </div>

          {/* Questions Preview Accordion */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase text-slate-500 tracking-wider">
              Danh Sách Câu Hỏi Trong Đề ({selectedExam.questions.length} câu)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedExam.questions.map((q, idx) => (
                <div key={q.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-blue-900">Câu {idx + 1} ({q.points} điểm)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800">
                      Đáp án bí mật lưu tại Backend
                    </span>
                  </div>
                  
                  {/* Question Prompt with MathRenderer */}
                  <div className="font-medium text-slate-900 leading-relaxed">
                    <MathRenderer content={q.prompt} />
                  </div>

                  {/* Question Illustration / Graph / Geometry / Uploaded Image */}
                  {(q.illustration || q.imageUrl) && (
                    <div className="my-2">
                      <MathIllustration
                        illustration={q.illustration}
                        imageUrl={q.imageUrl}
                        maxHeight={200}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-slate-700">
                    {q.options.map((opt) => (
                      <div key={opt.id} className="p-1.5 rounded-lg bg-white border border-slate-200 flex items-start gap-1">
                        <strong className="text-blue-700 shrink-0">{opt.label}.</strong>
                        <span><MathRenderer content={opt.text} /></span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Student Attempts & Live Results from Firestore */}
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                    Lịch Sử Làm Bài & Bảng Điểm Học Sinh
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <Database className="w-3 h-3 text-blue-600" />
                    <span>Lưu Trữ Mặc Định</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dữ liệu bài nộp được lưu trữ và cập nhật tự động trong hệ thống lưu trữ mặc định
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => loadExamAttempts(selectedExam.id)}
                  disabled={isLoadingAttempts}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  title="Tải lại kết quả nộp bài"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAttempts ? 'animate-spin' : ''}`} />
                  <span>Làm mới kết quả</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                <span className="text-[10px] uppercase font-bold text-blue-700 block">Lượt nộp bài</span>
                <span className="text-lg font-black text-blue-900">
                  {examAttempts.filter(a => a.status === 'submitted' || a.status === 'auto_submitted').length}
                </span>
                <span className="text-[10px] text-blue-600 block">học sinh</span>
              </div>

              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                <span className="text-[10px] uppercase font-bold text-emerald-700 block">Điểm trung bình</span>
                <span className="text-lg font-black text-emerald-900">
                  {examAttempts.filter(a => a.score !== undefined).length > 0
                    ? (
                        examAttempts
                          .filter(a => a.score !== undefined)
                          .reduce((acc, a) => acc + (a.score || 0), 0) /
                        examAttempts.filter(a => a.score !== undefined).length
                      ).toFixed(1)
                    : '---'}
                </span>
                <span className="text-[10px] text-emerald-600 block">trên thang {selectedExam.totalScore}đ</span>
              </div>

              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100">
                <span className="text-[10px] uppercase font-bold text-amber-700 block">Điểm cao nhất</span>
                <span className="text-lg font-black text-amber-900">
                  {examAttempts.filter(a => a.score !== undefined).length > 0
                    ? Math.max(...examAttempts.filter(a => a.score !== undefined).map(a => a.score || 0)).toFixed(1)
                    : '---'}
                </span>
                <span className="text-[10px] text-amber-600 block">điểm</span>
              </div>

              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                <span className="text-[10px] uppercase font-bold text-indigo-700 block">Đang làm bài</span>
                <span className="text-lg font-black text-indigo-900">
                  {examAttempts.filter(a => a.status === 'in_progress').length}
                </span>
                <span className="text-[10px] text-indigo-600 block">học sinh</span>
              </div>
            </div>

            {/* Table of Attempts */}
            {isLoadingAttempts ? (
              <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-200">
                <RefreshCw className="w-5 h-5 text-blue-600 animate-spin mx-auto mb-2" />
                <span className="text-xs font-semibold text-slate-600">Đang truy vấn lịch sử làm bài...</span>
              </div>
            ) : examAttempts.length === 0 ? (
              <div className="text-center py-8 bg-slate-50/60 rounded-xl border border-dashed border-slate-300 space-y-1.5">
                <Users className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-700">Chưa ghi nhận lượt nộp bài nào</p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  Hãy gửi mã tham gia <strong className="font-mono text-blue-700">{selectedExam.joinCode}</strong> cho học sinh lớp {selectedExam.className} để làm bài.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-3.5 py-2.5 font-bold">Mã HS (SBD)</th>
                      <th className="px-3.5 py-2.5 font-bold">Họ và tên</th>
                      <th className="px-3.5 py-2.5 font-bold">Bắt đầu</th>
                      <th className="px-3.5 py-2.5 font-bold">Nộp bài</th>
                      <th className="px-3.5 py-2.5 font-bold text-right">Điểm số</th>
                      <th className="px-3.5 py-2.5 font-bold text-center">Trạng thái</th>
                      <th className="px-3.5 py-2.5 font-bold text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {examAttempts.map((att) => {
                      const isSubmitted = att.status === 'submitted' || att.status === 'auto_submitted';
                      return (
                        <tr key={att.attemptId || att.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3.5 py-2.5 font-mono font-bold text-blue-900">
                            {att.studentCode}
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                            {att.studentName}
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-500 text-[11px]">
                            {att.startedAt ? new Date(att.startedAt).toLocaleTimeString('vi-VN') : '---'}
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-500 text-[11px]">
                            {att.submittedAt ? new Date(att.submittedAt).toLocaleTimeString('vi-VN') : 'Đang làm...'}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-extrabold text-sm">
                            {att.score !== undefined ? (
                              <span className={att.score >= (att.maxScore || selectedExam.totalScore) * 0.5 ? 'text-emerald-700' : 'text-rose-700'}>
                                {att.score.toFixed(1)} <span className="text-[10px] text-slate-400 font-normal">/ {att.maxScore || selectedExam.totalScore}đ</span>
                              </span>
                            ) : (
                              <span className="text-slate-400 font-normal">---</span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                att.status === 'submitted'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : att.status === 'auto_submitted'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800 animate-pulse'
                              }`}
                            >
                              {att.status === 'submitted' ? (
                                <>
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  <span>Đã nộp</span>
                                </>
                              ) : att.status === 'auto_submitted' ? (
                                <>
                                  <Clock className="w-2.5 h-2.5" />
                                  <span>Hết giờ</span>
                                </>
                              ) : (
                                <span>Đang thi</span>
                              )}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            {isSubmitted && (
                              <button
                                onClick={() =>
                                  setReopenModalData({
                                    attempt: att,
                                    exam: selectedExam,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
                                title="Cho phép học sinh làm lại nếu gặp sự cố kết nối"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Mở lại</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Security Rules Notice */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-slate-700">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold text-slate-900">Chính sách bảo mật khảo thí bắt buộc:</strong>
              <p className="mt-0.5 text-slate-600 leading-relaxed">
                Học sinh chỉ được cấp 1 lượt làm duy nhất. Đáp án chuẩn được lưu riêng trên máy chủ và không bao giờ được gửi về máy học sinh. Sau khi nộp bài, học sinh chỉ xem được điểm tổng kết mà không xem được đáp án đúng nhằm bảo mật đề thi chung của khối.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Online Exam Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                Tạo Bài Thi Trắc Nghiệm Online Mới
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiêu đề bài kiểm tra</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Kiểm tra 15 phút: Giải bài toán bằng cách lập hệ phương trình"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lớp áp dụng</label>
                  <select
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-medium"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.grade})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Thời gian làm bài (phút)</label>
                  <input
                    type="number"
                    min="5"
                    max="90"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-bold text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mã tham gia (Join Code)</label>
                  <input
                    type="text"
                    value={newJoinCode}
                    onChange={(e) => setNewJoinCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-mono font-bold text-center uppercase text-blue-700"
                    required
                  />
                </div>
              </div>

              {/* Shuffling and Visibility Options */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-slate-800 block">Cấu hình chống gian lận & hiển thị điểm:</span>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={newShuffleQ}
                    onChange={(e) => setNewShuffleQ(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span>Xáo trộn thứ tự các câu hỏi cho từng học sinh</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={newShuffleOpt}
                    onChange={(e) => setNewShuffleOpt(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span>Xáo trộn thứ tự các phương án A, B, C, D độc lập cho từng câu</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={newShowScore}
                    onChange={(e) => setNewShowScore(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span>Cho học sinh xem điểm tổng ngay sau khi nộp (Không hiển thị đáp án đúng)</span>
                </label>
              </div>

              {/* Question list editor */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-slate-800">
                        Danh Sách Câu Hỏi & Đáp Án Chuẩn ({newQuestions.length} câu)
                      </span>
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                        Tổng điểm: {newQuestions.reduce((sum, q) => sum + (Number(q.points) || 0), 0).toFixed(1)}đ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Chọn nút tròn tương ứng để xác định đáp án đúng của từng câu hỏi.
                    </p>
                  </div>

                  {/* The requested Action Buttons */}
                  <div className="flex items-center gap-2">
                    {/* Nút Tạo câu hỏi bằng AI */}
                    {onOpenAiExamGenerator && (
                      <button
                        type="button"
                        onClick={onOpenAiExamGenerator}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-300 rounded-xl transition shadow-2xs cursor-pointer active:scale-95"
                        title="Tự động tạo câu hỏi trắc nghiệm bằng AI chuẩn SGK Kết nối tri thức với cuộc sống"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                        <span>Tạo Đề AI (SGK Kết Nối Tri Thức)</span>
                      </button>
                    )}

                    {/* Nút Nhập câu hỏi từ file */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsImportModalOpen(true);
                        setImportError(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition shadow-2xs cursor-pointer active:scale-95"
                      title="Nhập câu hỏi từ file Excel (.xlsx), CSV, hoặc Text (.txt)"
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Nhập câu hỏi từ file</span>
                    </button>

                    {/* Nút Thêm câu hỏi */}
                    <button
                      type="button"
                      onClick={handleAddQuestion}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-xs cursor-pointer active:scale-95"
                      title="Thêm một câu hỏi trắc nghiệm mới vào cuối đề"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm câu hỏi</span>
                    </button>
                  </div>
                </div>

                {newQuestions.map((q, idx) => {
                  const hasIll = !!(q.illustration || q.imageUrl);
                  const isFormulaToolbarOpen = activeMathToolbarIdx === idx;
                  const isPreviewOpen = !!showFormulaPreviewIdx[idx];

                  return (
                    <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5 text-xs shadow-2xs hover:border-slate-300 transition">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                            Câu {idx + 1}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            (Đáp án đúng: <strong className="text-emerald-700">{q.options[q.correctOptionIndex]?.label || 'A'}</strong>)
                          </span>
                        </div>

                        {/* Top action buttons per question */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Button Thêm / Sửa hình vẽ & đồ thị */}
                          <button
                            type="button"
                            onClick={() => setEditingIllIndex(idx)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                              hasIll
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-300 hover:bg-indigo-100'
                                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                            title="Tải lên ảnh hoặc tạo đồ thị hàm số / hình học cho câu này"
                          >
                            {hasIll ? (
                              <Compass className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                            ) : (
                              <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                            )}
                            <span>{hasIll ? 'Đã có hình vẽ / đồ thị' : '+ Hình vẽ / Đồ thị'}</span>
                          </button>

                          {/* Button Chèn ký hiệu Toán (LaTeX) */}
                          <button
                            type="button"
                            onClick={() => setActiveMathToolbarIdx(isFormulaToolbarOpen ? null : idx)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                              isFormulaToolbarOpen
                                ? 'bg-purple-600 text-white'
                                : 'bg-slate-50 text-purple-700 border border-purple-200 hover:bg-purple-50'
                            }`}
                            title="Mở thanh công cụ chèn nhanh ký hiệu và công thức toán học"
                          >
                            <Sigma className="w-3.5 h-3.5" />
                            <span>Ký hiệu Toán</span>
                          </button>

                          {/* Button Xem trước công thức */}
                          <button
                            type="button"
                            onClick={() =>
                              setShowFormulaPreviewIdx((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                              isPreviewOpen
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }`}
                            title="Xem trước công thức toán học đã nhập"
                          >
                            {isPreviewOpen ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{isPreviewOpen ? 'Ẩn' : 'Xem trước'}</span>
                          </button>

                          {/* Điểm số */}
                          <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                            <span className="text-slate-500 font-medium">Điểm:</span>
                            <input
                              type="number"
                              step="0.25"
                              min="0.25"
                              max="10"
                              value={q.points}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setNewQuestions((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, points: val } : item))
                                );
                              }}
                              className="w-12 px-1 py-0.5 rounded bg-white border border-slate-200 text-center font-bold text-blue-800"
                            />
                          </div>

                          {/* Reorder Up */}
                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-slate-100 cursor-pointer"
                            title="Di chuyển lên trên"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>

                          {/* Reorder Down */}
                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(idx, 'down')}
                            disabled={idx === newQuestions.length - 1}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-slate-100 cursor-pointer"
                            title="Di chuyển xuống dưới"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>

                          {/* Duplicate */}
                          <button
                            type="button"
                            onClick={() => handleDuplicateQuestion(idx)}
                            className="p-1 text-slate-400 hover:text-blue-600 rounded hover:bg-blue-50 cursor-pointer"
                            title="Nhân bản câu hỏi này"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                            title="Xóa câu hỏi này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Math Formula Toolbar Drawer */}
                      {isFormulaToolbarOpen && (
                        <MathFormulaToolbar
                          onInsert={(snippet) => {
                            setNewQuestions((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, prompt: item.prompt + ' ' + snippet } : item
                              )
                            );
                          }}
                          previewText={q.prompt}
                        />
                      )}

                      {/* Illustration Preview if attached */}
                      {hasIll && (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-indigo-100 flex flex-col items-center relative group">
                          <div className="w-full flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-200/60 text-[11px] font-semibold text-indigo-900">
                            <span className="flex items-center gap-1.5">
                              <Compass className="w-3.5 h-3.5 text-indigo-600" />
                              Hình minh họa / Đồ thị đính kèm
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingIllIndex(idx)}
                                className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-indigo-200"
                              >
                                Đổi hình / Chỉnh sửa
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewQuestions((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, illustration: undefined, imageUrl: undefined }
                                        : item
                                    )
                                  );
                                }}
                                className="text-rose-600 hover:text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-rose-200"
                              >
                                Gỡ bỏ
                              </button>
                            </div>
                          </div>
                          <MathIllustration
                            illustration={q.illustration}
                            imageUrl={q.imageUrl}
                            maxHeight={180}
                          />
                        </div>
                      )}

                      {/* Question Prompt input */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Nội dung đề bài / Câu hỏi (Hỗ trợ ký hiệu LaTeX như $...$ hoặc $$...$$):
                        </label>
                        <input
                          type="text"
                          placeholder="Nhập nội dung câu hỏi (VD: Cho hàm số y = 2x - 3 hoặc Rút gọn biểu thức $\sqrt{x-2}$...)"
                          value={q.prompt}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewQuestions((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, prompt: val } : item))
                            );
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-medium text-slate-900 focus:outline-none focus:border-blue-500"
                          required
                        />
                      </div>

                      {/* Live Formula Preview */}
                      {isPreviewOpen && (
                        <div className="p-2.5 rounded-lg bg-indigo-50/60 border border-indigo-200 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                            Xem trước hiển thị công thức (Toán THCS):
                          </span>
                          <div className="text-xs font-semibold text-slate-900 bg-white p-2 rounded border border-indigo-100">
                            <MathRenderer content={q.prompt} />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5 pt-1">
                        <span className="text-[11px] font-bold text-slate-600 block">
                          Các lựa chọn (Tích chọn vào đáp án ĐÚNG, hỗ trợ công thức toán $...$):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isCorrect = q.correctOptionIndex === oIdx;
                            return (
                              <div 
                                key={oIdx} 
                                className={`flex items-center gap-2 p-1.5 rounded-lg border transition ${
                                  isCorrect 
                                    ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-400' 
                                    : 'bg-white border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`correct-${idx}`}
                                  checked={isCorrect}
                                  onChange={() => {
                                    setNewQuestions((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, correctOptionIndex: oIdx } : item))
                                    );
                                  }}
                                  className="w-4 h-4 text-emerald-600 focus:ring-0 cursor-pointer shrink-0 ml-1"
                                />
                                <span className={`font-extrabold w-4 text-center ${isCorrect ? 'text-emerald-700' : 'text-slate-700'}`}>
                                  {opt.label}.
                                </span>
                                <input
                                  type="text"
                                  placeholder={`Nội dung lựa chọn ${opt.label}...`}
                                  value={opt.text}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setNewQuestions((prev) =>
                                      prev.map((item, i) => {
                                        if (i === idx) {
                                          const opts = [...item.options];
                                          opts[oIdx] = { ...opts[oIdx], text: val };
                                          return { ...item, options: opts };
                                        }
                                        return item;
                                      })
                                    );
                                  }}
                                  className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white font-medium text-xs focus:outline-none focus:border-blue-400"
                                  required
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Bottom Quick Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddQuestion}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg transition shadow-2xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-600" />
                      <span>+ Thêm câu hỏi thứ {newQuestions.length + 1}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsImportModalOpen(true);
                        setImportError(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-white hover:bg-emerald-50 border border-emerald-200 rounded-lg transition shadow-2xs cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Nhập câu hỏi từ file</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => exportQuestionsTemplateExcel()}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs cursor-pointer"
                    title="Tải mẫu Excel chuẩn Bộ GD&ĐT để soạn đề"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Tải file mẫu Excel (.xlsx)</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer active:scale-95"
                >
                  Lưu & Xuất Bản Đề Thi ({newQuestions.length} câu)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Nhập câu hỏi từ file hoặc văn bản */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Nhập Danh Sách Câu Hỏi Trắc Nghiệm Từ File
                  </h3>
                  <p className="text-xs text-slate-500">
                    Hỗ trợ tải lên file Excel (.xlsx, .xls), CSV (.csv), file Text (.txt) hoặc dán văn bản trực tiếp
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsImportModalOpen(false);
                  setParsedImportQuestions([]);
                  setImportError(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode selection tabs */}
            <div className="flex border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveImportTab('file')}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 cursor-pointer transition ${
                  activeImportTab === 'file'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Từ file Excel / CSV / TXT</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveImportTab('text')}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 cursor-pointer transition ${
                  activeImportTab === 'text'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Dán văn bản trực tiếp (Text / Word)</span>
              </button>
            </div>

            {/* Tab 1: File Upload */}
            {activeImportTab === 'file' && (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDropFile}
                  className="border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-2xl p-6 text-center bg-slate-50/50 hover:bg-blue-50/20 transition cursor-pointer relative"
                >
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.txt"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                      <FileUp className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Kéo thả file vào đây hoặc <span className="text-blue-600 underline">bấm để chọn file</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Định dạng hỗ trợ: Microsoft Excel (.xlsx, .xls), CSV (.csv), Plain Text (.txt)
                      </p>
                    </div>
                    {importFileName && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã nạp file: {importFileName}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-600" />
                    <span className="text-slate-700">Chưa có file mẫu chuẩn? Tải mẫu Excel có sẵn câu hỏi tham khảo:</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportQuestionsTemplateExcel()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg shadow-2xs transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải file Excel mẫu (.xlsx)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Raw Text Paste */}
            {activeImportTab === 'text' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Dán nội dung các câu hỏi theo cú pháp chuẩn:
                  </label>
                  <textarea
                    rows={8}
                    value={rawTextImport}
                    onChange={(e) => setRawTextImport(e.target.value)}
                    placeholder={`Câu 1: Cho tam giác ABC vuông tại A có AB = 3cm, AC = 4cm. Độ dài cạnh BC là:
A. 5cm
B. 7cm
C. 12cm
D. 1cm
Đáp án: A
Điểm: 2.5

Câu 2: Hệ phương trình 2x + y = 5 và x - y = 1 có nghiệm (x; y) là:
A. (2; 1)
B. (1; 3)
C. (3; -1)
D. (0; 5)
Đáp án: A
Điểm: 2.5`}
                    className="w-full p-3 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 leading-relaxed"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-500">
                    Hỗ trợ định dạng có từ khóa "Câu X:", "A.", "B.", "C.", "D." và "Đáp án: A/B/C/D"
                  </span>
                  <button
                    type="button"
                    onClick={handleParseRawText}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Phân tích văn bản</span>
                  </button>
                </div>
              </div>
            )}

            {/* Mode selection: Append or Replace */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Phương thức nhập vào bài thi:</span>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="radio"
                    name="importMode"
                    value="append"
                    checked={importMode === 'append'}
                    onChange={() => setImportMode('append')}
                    className="text-blue-600 cursor-pointer"
                  />
                  <span>
                    Nối tiếp vào sau danh sách hiện có (Hiện có <strong className="text-blue-700">{newQuestions.length} câu</strong>)
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="text-rose-600 cursor-pointer"
                  />
                  <span>Ghi đè, thay thế toàn bộ câu hỏi hiện tại</span>
                </label>
              </div>
            </div>

            {/* Parsing feedback or error */}
            {isParsingFile && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                <span>Đang phân tích dữ liệu các câu hỏi từ file...</span>
              </div>
            )}

            {importError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Lỗi khi đọc file/văn bản:</strong>
                  <p className="mt-0.5 text-rose-700">{importError}</p>
                </div>
              </div>
            )}

            {/* Parsed questions preview */}
            {parsedImportQuestions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-emerald-900">
                      Đã nhận diện thành công {parsedImportQuestions.length} câu hỏi hợp lệ:
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Tổng điểm nhận diện: {parsedImportQuestions.reduce((s, q) => s + q.points, 0).toFixed(1)}đ
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  {parsedImportQuestions.map((pq, pIdx) => (
                    <div key={pIdx} className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-blue-900">
                          Câu {pIdx + 1}: <MathRenderer content={pq.prompt} />
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            ĐA: {pq.options[pq.correctOptionIndex]?.label || 'A'}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">{pq.points}đ</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-600">
                        {pq.options.map((opt, oIdx) => (
                          <div 
                            key={oIdx} 
                            className={`px-1.5 py-0.5 rounded flex items-center gap-1 min-w-0 ${oIdx === pq.correctOptionIndex ? 'bg-emerald-50 text-emerald-800 font-bold' : ''}`}
                          >
                            <span className="shrink-0">{opt.label}.</span>
                            <span className="flex-1 min-w-0 overflow-x-auto">
                              <MathRenderer content={cleanOptionText(opt.text, opt.label)} />
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal footer */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setParsedImportQuestions([]);
                  setImportError(null);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleApplyImport}
                disabled={parsedImportQuestions.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl shadow-xs cursor-pointer active:scale-95 transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  Áp dụng {parsedImportQuestions.length > 0 ? `(${parsedImportQuestions.length} câu)` : ''} vào đề thi
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Illustration / Graph / Geometry Modal */}
      {editingIllIndex !== null && (
        <QuestionIllustrationModal
          isOpen={editingIllIndex !== null}
          onClose={() => setEditingIllIndex(null)}
          currentIllustration={newQuestions[editingIllIndex]?.illustration}
          currentImageUrl={newQuestions[editingIllIndex]?.imageUrl}
          questionLabel={`Câu ${editingIllIndex + 1}`}
          onSave={(ill, img) => {
            setNewQuestions((prev) =>
              prev.map((item, i) =>
                i === editingIllIndex
                  ? { ...item, illustration: ill, imageUrl: img }
                  : item
              )
            );
            setEditingIllIndex(null);
            setToastMessage(`Đã cập nhật hình vẽ / đồ thị cho Câu ${editingIllIndex + 1}`);
            setTimeout(() => setToastMessage(null), 3000);
          }}
        />
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[70] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce print:hidden">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Exam Paper Sheet Preview & Print Modal */}
      {paperSheetPreviewExam && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-5 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
          <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] print:max-h-none print:border-none print:shadow-none">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0 print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold">Xem Trước & In Tờ Đề Thi Học Sinh (Theo Mẫu Chuẩn)</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Tờ Đề (Khổ A4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaperSheetPreviewExam(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Authentic Exam Paper */}
            <div className="p-3 sm:p-5 overflow-y-auto flex-1 bg-slate-100/70 print:p-0 print:bg-white">
              <ExamPaperSheet
                title={paperSheetPreviewExam.title}
                subTitle={paperSheetPreviewExam.title.includes('KỲ') ? paperSheetPreviewExam.title : 'ĐỀ KIỂM TRA HỌC KỲ I –'}
                examCodeBadge={`ĐỀ SỐ ${paperSheetPreviewExam.joinCode || '01'}`}
                schoolName="THCS Kết Nối Tri Thức"
                classNameStr={paperSheetPreviewExam.className}
                gradeLevel={`Lớp ${paperSheetPreviewExam.className?.replace(/\D/g, '') || '8'}`}
                durationMinutes={paperSheetPreviewExam.durationMinutes}
                subject="Toán học"
                questions={paperSheetPreviewExam.questions}
                isReadOnly={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
