import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  ExternalLink, 
  RefreshCw, 
  Plus, 
  Link as LinkIcon, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Users, 
  BookOpen, 
  GraduationCap, 
  BarChart3, 
  Copy, 
  Check, 
  Download, 
  Clock, 
  Database,
  ArrowUpDown,
  Filter,
  Layers,
  ChevronRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { 
  GoogleSheetConfig, 
  getSavedSheetConfig, 
  saveSheetConfig, 
  clearSheetConfig,
  extractSpreadsheetId, 
  verifySpreadsheetAccess, 
  createMasterSpreadsheet, 
  syncAllToGoogleSheet, 
  fetchAllFromGoogleSheet,
  SheetStudentRow,
  SheetQuestionRow,
  SheetResultRow,
  SheetClassStatRow
} from '../services/googleSheetsService';
import { 
  Student, 
  Classroom, 
  QuestionBankEntry, 
  OnlineExam, 
  Exam, 
  StudentSubmission, 
  OnlineExamAttempt,
  Teacher 
} from '../types/exam';
import { getAccessToken, googleSignIn } from '../services/googleAuth';
import { MathRenderer } from './MathRenderer';
import { User } from 'firebase/auth';

interface GoogleSheetsViewProps {
  currentTeacher: Teacher;
  googleUser: User | null;
  onGoogleSignIn: () => Promise<void>;
  students: Student[];
  classes: Classroom[];
  questionBank: QuestionBankEntry[];
  onlineExams: OnlineExam[];
  writtenExams: Exam[];
  submissions: StudentSubmission[];
  onlineAttempts: OnlineExamAttempt[];
  onRefreshData?: () => void;
}

type TabType = 'students' | 'questions' | 'results' | 'stats';

export const GoogleSheetsView: React.FC<GoogleSheetsViewProps> = ({
  currentTeacher,
  googleUser,
  onGoogleSignIn,
  students,
  classes,
  questionBank,
  onlineExams,
  writtenExams,
  submissions,
  onlineAttempts,
  onRefreshData,
}) => {
  const [sheetConfig, setSheetConfig] = useState<GoogleSheetConfig | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');
  
  // Status & loading
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Connect existing modal
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [customSheetInput, setCustomSheetInput] = useState('');
  const [isVerifyingCustomSheet, setIsVerifyingCustomSheet] = useState(false);

  // Confirmation modal for destructive/mutating operations (as required by Workspace Skill)
  const [isConfirmSyncOpen, setIsConfirmSyncOpen] = useState(false);

  // Local state for fetched Sheet rows (if pulled from Google Sheets)
  const [pulledData, setPulledData] = useState<{
    students: SheetStudentRow[];
    questions: SheetQuestionRow[];
    results: SheetResultRow[];
    classStats: SheetClassStatRow[];
  } | null>(null);

  useEffect(() => {
    const config = getSavedSheetConfig();
    if (config) {
      setSheetConfig(config);
    }
  }, []);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Helper to ensure OAuth token
  const ensureAccessToken = async (): Promise<string> => {
    let token = await getAccessToken();
    if (!token) {
      const res = await googleSignIn();
      if (!res?.accessToken) {
        throw new Error('Cần cấp quyền đăng nhập Google để thao tác với Google Sheets.');
      }
      token = res.accessToken;
    }
    return token;
  };

  // Create new master spreadsheet
  const handleCreateSheet = async () => {
    try {
      setIsCreating(true);
      const token = await ensureAccessToken();
      const newConfig = await createMasterSpreadsheet(
        token, 
        `MathGrade AI - Quản lý Học sinh & Đề thi (${currentTeacher.name})`
      );
      setSheetConfig(newConfig);
      
      // Immediately populate initial data into the new sheet
      await syncAllToGoogleSheet(token, newConfig.spreadsheetId, {
        students,
        classes,
        questionBank,
        onlineExams,
        writtenExams,
        submissions,
        onlineAttempts,
      });

      showNotification('success', `Đã tạo Google Sheet mới thành công và đồng bộ dữ liệu ban đầu!`);
    } catch (err: any) {
      console.error('Create sheet error:', err);
      showNotification('error', err.message || 'Lỗi khi tạo Google Sheet');
    } finally {
      setIsCreating(false);
    }
  };

  // Verify and connect to existing sheet
  const handleConnectExistingSheet = async () => {
    if (!customSheetInput.trim()) return;
    try {
      setIsVerifyingCustomSheet(true);
      const spreadsheetId = extractSpreadsheetId(customSheetInput);
      const token = await ensureAccessToken();
      const { title } = await verifySpreadsheetAccess(token, spreadsheetId);

      const config: GoogleSheetConfig = {
        spreadsheetId,
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
        title,
        lastSyncedAt: new Date().toISOString(),
      };

      saveSheetConfig(config);
      setSheetConfig(config);
      setIsConnectModalOpen(false);
      setCustomSheetInput('');
      showNotification('success', `Đã kết nối thành công với "${title}"!`);
    } catch (err: any) {
      console.error('Connect sheet error:', err);
      showNotification('error', err.message || 'Không thể kết nối đến Google Sheet này');
    } finally {
      setIsVerifyingCustomSheet(false);
    }
  };

  // Confirmation before pushing/updating Google Sheet
  const handleInitiateSync = () => {
    if (!sheetConfig) {
      handleCreateSheet();
      return;
    }
    setIsConfirmSyncOpen(true);
  };

  // Execute sync to Google Sheet after user confirmed
  const handleConfirmSync = async () => {
    if (!sheetConfig) return;
    setIsConfirmSyncOpen(false);
    try {
      setIsSyncing(true);
      const token = await ensureAccessToken();
      const res = await syncAllToGoogleSheet(token, sheetConfig.spreadsheetId, {
        students,
        classes,
        questionBank,
        onlineExams,
        writtenExams,
        submissions,
        onlineAttempts,
      });

      const updatedConfig = {
        ...sheetConfig,
        lastSyncedAt: new Date().toISOString(),
      };
      saveSheetConfig(updatedConfig);
      setSheetConfig(updatedConfig);

      showNotification('success', `Đã cập nhật thành công ${res.rowsUpdated} dòng dữ liệu lên Google Sheets!`);
    } catch (err: any) {
      console.error('Sync error:', err);
      showNotification('error', err.message || 'Lỗi khi đồng bộ dữ liệu lên Google Sheet');
    } finally {
      setIsSyncing(false);
    }
  };

  // Pull data from Google Sheet to view
  const handlePullData = async () => {
    if (!sheetConfig) return;
    try {
      setIsPulling(true);
      const token = await ensureAccessToken();
      const fetched = await fetchAllFromGoogleSheet(token, sheetConfig.spreadsheetId);
      setPulledData(fetched);
      showNotification('success', `Đã tải ${fetched.students.length} học sinh, ${fetched.questions.length} câu hỏi và ${fetched.results.length} kết quả từ Google Sheet!`);
    } catch (err: any) {
      console.error('Pull error:', err);
      showNotification('error', err.message || 'Không thể tải dữ liệu từ Google Sheet');
    } finally {
      setIsPulling(false);
    }
  };

  const copySheetUrl = () => {
    if (!sheetConfig) return;
    navigator.clipboard.writeText(sheetConfig.spreadsheetUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Map class names
  const classNameMap = new Map<string, string>();
  classes.forEach(c => classNameMap.set(c.id, c.name));

  // Prepare Fast Retrieval Data (either from live local state or pulled sheet state)
  const displayStudents = pulledData?.students || students.map((s, idx) => ({
    stt: idx + 1,
    studentCode: s.code || s.id,
    fullName: s.name,
    className: classNameMap.get(s.classId) || s.classId || 'Chưa rõ',
    gender: s.gender || 'Chưa rõ',
    dob: s.birthDate || '--',
    status: 'Đang học',
    lastUpdated: 'Mới nhất',
  }));

  const displayQuestions = pulledData?.questions || [
    ...questionBank.map((q: any) => ({
      code: q.id,
      gradeLevel: q.gradeLevel || 'Lớp 9',
      topic: `${q.chapter || ''} - ${q.lesson || ''}`.trim().replace(/^-|-$/g, ''),
      questionType: q.type === 'trac_nghiem' || q.type === 'multiple_choice' ? 'Trắc nghiệm' : 'Tự luận',
      difficulty: q.level || q.difficulty || 'Thông hiểu',
      content: q.prompt || q.content || '',
      correctAnswer: q.options && q.correctOptionIndex !== undefined && q.options[q.correctOptionIndex]
        ? `${q.options[q.correctOptionIndex].label}. ${q.options[q.correctOptionIndex].text}`
        : (Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : (q.correctAnswer || '')),
      solution: q.explanation || 'Xem hướng dẫn trong barem',
      rubric: `${q.points || 1.0} điểm`,
    })),
    ...onlineExams.flatMap(exam => exam.questions.map((q: any, idx) => ({
      code: `${exam.id}-${q.id || idx + 1}`,
      gradeLevel: `Lớp ${exam.gradeLevel || '9'}`,
      topic: `Đề: ${exam.title}`,
      questionType: 'Trắc nghiệm Online',
      difficulty: q.difficulty || q.level || 'Thông hiểu',
      content: q.prompt || q.content || '',
      correctAnswer: q.correctOptionId ? `Đáp án ${q.correctOptionId.replace('opt-', '').toUpperCase()}` : '',
      solution: q.explanation || '',
      rubric: `${q.points || 1.0} điểm`,
    })))
  ];

  const displayResults = pulledData?.results || [
    ...submissions.map(sub => {
      const exam = writtenExams.find(e => e.id === sub.examId);
      const student = students.find(s => s.id === sub.studentId || s.code === sub.studentCode);
      const score = sub.totalTeacherScore ?? sub.totalAiScore ?? 0;
      const timeStr = sub.confirmedAt || sub.submissionTime || '--';
      return {
        submissionId: sub.id,
        studentCode: sub.studentCode || student?.code || sub.studentId,
        studentName: student?.name || sub.studentName || 'Học sinh',
        className: student ? (classNameMap.get(student.classId) || '9A1') : '9A1',
        examTitle: exam?.title || sub.examId,
        examType: 'Tự luận giấy (AI Chấm)',
        score,
        correctCount: 'Chấm tự luận AI',
        submittedAt: timeStr !== '--' ? new Date(timeStr).toLocaleDateString('vi-VN') : '--',
        status: sub.status === 'needs_review' ? 'Cần xem xét' : 'Đã duyệt',
        feedback: sub.teacherNotes || sub.overallSummary || 'Đạt yêu cầu',
      };
    }),
    ...onlineAttempts.map(att => {
      const exam = onlineExams.find(e => e.id === att.examId);
      return {
        submissionId: att.attemptId || att.id || 'att',
        studentCode: att.studentCode || att.studentId,
        studentName: att.studentName || 'Học sinh',
        className: att.className || '9A1',
        examTitle: exam?.title || att.examId,
        examType: 'Trắc nghiệm Online',
        score: att.score ?? 0,
        correctCount: att.correctCount !== undefined ? `${att.correctCount}/${exam?.questions.length || 10}` : '--',
        submittedAt: att.submittedAt ? new Date(att.submittedAt).toLocaleDateString('vi-VN') : '--',
        status: 'Đã hoàn thành',
        feedback: `Điểm đạt: ${att.score}/${att.maxScore || 10}`,
      };
    })
  ];

  // Filtering
  const filteredStudents = displayStudents.filter(st => {
    const matchSearch = !searchQuery || 
      st.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      st.studentCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchClass = selectedClassFilter === 'ALL' || st.className === selectedClassFilter;
    return matchSearch && matchClass;
  });

  const filteredQuestions = displayQuestions.filter(q => {
    const matchSearch = !searchQuery || 
      q.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
      q.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchGrade = selectedGradeFilter === 'ALL' || q.gradeLevel.includes(selectedGradeFilter);
    return matchSearch && matchGrade;
  });

  const filteredResults = displayResults.filter(r => {
    const matchSearch = !searchQuery || 
      (r.studentName || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
      (r.studentCode || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.examTitle || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchClass = selectedClassFilter === 'ALL' || r.className === selectedClassFilter;
    return matchSearch && matchClass;
  });

  const uniqueClasses = Array.from(new Set(displayStudents.map(s => s.className).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Top Banner / Notification */}
      {notification && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-sm shadow-sm transition-all ${
          notification.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : notification.type === 'error'
            ? 'bg-rose-50 text-rose-800 border border-rose-200'
            : 'bg-blue-50 text-blue-800 border border-blue-200'
        }`}>
          <div className="flex items-center gap-3">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            ) : (
              <FileSpreadsheet className="w-5 h-5 text-blue-600 shrink-0" />
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-xs font-semibold underline hover:opacity-80"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main Connection Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
                <FileSpreadsheet className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold">Lưu Trữ & Đồng Bộ Google Sheets</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                    Chính Thức
                  </span>
                </div>
                <p className="text-sm text-emerald-100/90 mt-1 max-w-2xl">
                  Lưu trữ trực tiếp và an toàn thông tin học sinh, ngân hàng đề thi toán THCS, kết quả bài làm lên Google Sheets. Giáo viên truy xuất nhanh chóng mọi lúc mọi nơi.
                </p>
              </div>
            </div>

            {/* Connection Status Badge */}
            <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
              {sheetConfig ? (
                <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 rounded-xl text-xs font-medium">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>Đã kết nối Google Sheet</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-amber-400/20 border border-amber-300/30 px-3 py-1.5 rounded-xl text-xs font-medium text-amber-100">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Chưa kết nối bảng tính</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controls & Spreadsheet details */}
        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Sheet Metadata */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-slate-400" />
                Bảng tính Google Sheet hiện hành
              </div>
              {sheetConfig ? (
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-800 text-base">{sheetConfig.title}</span>
                    <a 
                      href={sheetConfig.spreadsheetUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold border border-emerald-200 transition-colors"
                    >
                      <span>Mở Google Sheets</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button 
                      onClick={copySheetUrl}
                      className="p-1 text-slate-400 hover:text-slate-600 rounded"
                      title="Sao chép liên kết bảng tính"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Lần đồng bộ gần nhất: {sheetConfig.lastSyncedAt ? new Date(sheetConfig.lastSyncedAt).toLocaleString('vi-VN') : 'Vừa tạo'}
                    </span>
                    <span>•</span>
                    <span className="font-mono text-slate-400 text-[11px]">ID: {sheetConfig.spreadsheetId}</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-600">
                  Bạn chưa có bảng tính Google Sheets liên kết. Hãy tạo mới tự động hoặc nhập liên kết bảng tính có sẵn bên dưới.
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!sheetConfig ? (
                <>
                  <button
                    onClick={handleCreateSheet}
                    disabled={isCreating}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-sm shadow-sm transition-all disabled:opacity-50"
                  >
                    {isCreating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>Tạo Google Sheet Tự Động</span>
                  </button>
                  <button
                    onClick={() => setIsConnectModalOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm transition-all shadow-2xs"
                  >
                    <LinkIcon className="w-4 h-4 text-slate-500" />
                    <span>Kết nối bảng tính có sẵn</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleInitiateSync}
                    disabled={isSyncing}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-sm shadow-sm transition-all disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ lên Google Sheet'}</span>
                  </button>

                  <button
                    onClick={handlePullData}
                    disabled={isPulling}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm transition-all shadow-2xs disabled:opacity-50"
                  >
                    <Download className={`w-4 h-4 text-slate-500 ${isPulling ? 'animate-spin' : ''}`} />
                    <span>{isPulling ? 'Đang tải...' : 'Tải dữ liệu từ Sheet'}</span>
                  </button>

                  <button
                    onClick={() => setIsConnectModalOpen(true)}
                    className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    title="Đổi hoặc kết nối bảng tính khác"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 4 Standard Sheets Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-t border-slate-200 divide-x divide-y md:divide-y-0 divide-slate-100 bg-white">
          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
              1
            </div>
            <div>
              <div className="text-xs text-slate-500">Sheet Học sinh</div>
              <div className="text-sm font-bold text-slate-800">{students.length} Học sinh</div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
              2
            </div>
            <div>
              <div className="text-xs text-slate-500">Sheet Ngân hàng đề</div>
              <div className="text-sm font-bold text-slate-800">{questionBank.length + onlineExams.reduce((s, e) => s + e.questions.length, 0)} Câu hỏi / Đề</div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm shrink-0">
              3
            </div>
            <div>
              <div className="text-xs text-slate-500">Sheet Kết quả bài làm</div>
              <div className="text-sm font-bold text-slate-800">{submissions.length + onlineAttempts.length} Bài thi đã chấm</div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm shrink-0">
              4
            </div>
            <div>
              <div className="text-xs text-slate-500">Sheet Thống kê lớp</div>
              <div className="text-sm font-bold text-slate-800">{classes.length} Lớp học</div>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK RETRIEVAL HUB (BỘ TRUY XUẤT NHANH CHO GIÁO VIÊN) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-600" />
              Bộ Truy Xuất Nhanh Cho Giáo Viên
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tra cứu nhanh chóng thông tin học sinh, câu hỏi đề thi và kết quả làm bài trực tiếp từ cơ sở dữ liệu Google Sheets
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'students'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Học sinh & Lớp ({displayStudents.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('questions')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'questions'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Ngân hàng đề ({displayQuestions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('results')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'results'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Kết quả bài làm ({displayResults.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'stats'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-600" />
              <span>Tổng hợp lớp</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'students' 
                  ? 'Tìm kiếm theo tên học sinh, số báo danh (SBD)...' 
                  : activeTab === 'questions'
                  ? 'Tìm kiếm theo công thức toán, dạng bài, chủ đề...'
                  : 'Tìm kiếm theo tên học sinh, mã bài, kỳ thi...'
              }
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
            />
          </div>

          {activeTab === 'students' || activeTab === 'results' ? (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">Tất cả các lớp</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>Lớp {cls}</option>
                ))}
              </select>
            </div>
          ) : activeTab === 'questions' ? (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={selectedGradeFilter}
                onChange={(e) => setSelectedGradeFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">Tất cả khối lớp</option>
                <option value="6">Lớp 6</option>
                <option value="7">Lớp 7</option>
                <option value="8">Lớp 8</option>
                <option value="9">Lớp 9</option>
              </select>
            </div>
          ) : null}
        </div>

        {/* Tab 1: Danh sách học sinh */}
        {activeTab === 'students' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">STT</th>
                  <th className="py-3 px-4">Mã HS (SBD)</th>
                  <th className="py-3 px-4">Họ và tên</th>
                  <th className="py-3 px-4">Lớp</th>
                  <th className="py-3 px-4">Giới tính</th>
                  <th className="py-3 px-4">Ngày sinh</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((st, idx) => (
                    <tr key={st.studentCode || idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 text-center text-slate-400 font-mono text-xs">{idx + 1}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-blue-700">{st.studentCode}</td>
                      <td className="py-3 px-4 font-medium text-slate-900">{st.fullName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                          {st.className}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{st.gender}</td>
                      <td className="py-3 px-4 text-slate-600">{st.dob}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {st.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSearchQuery(st.studentCode);
                            setActiveTab('results');
                          }}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline"
                        >
                          Xem bài làm
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Không tìm thấy học sinh nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Ngân hàng đề thi */}
        {activeTab === 'questions' && (
          <div className="space-y-4">
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map((q, idx) => (
                <div key={q.code || idx} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white space-y-3 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {q.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {q.gradeLevel}
                      </span>
                      <span className="text-xs text-slate-500">
                        {q.topic}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                        q.difficulty === 'Nhận biết' ? 'bg-slate-100 text-slate-700' :
                        q.difficulty === 'Thông hiểu' ? 'bg-blue-50 text-blue-700' :
                        q.difficulty === 'Vận dụng' ? 'bg-amber-50 text-amber-700' :
                        'bg-purple-50 text-purple-700'
                      }`}>
                        {q.difficulty}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        {q.rubric}
                      </span>
                    </div>
                  </div>

                  {/* Math Content */}
                  <div className="text-slate-800 text-sm font-medium leading-relaxed">
                    <MathRenderer content={q.content} />
                  </div>

                  {/* Answer & Explanation */}
                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-600">Đáp án chuẩn:</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                        {q.correctAnswer || 'Xem barem'}
                      </span>
                    </div>
                    {q.solution && (
                      <div className="text-slate-500 truncate max-w-md">
                        <span className="font-medium text-slate-600">Lời giải: </span>
                        {q.solution}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                Không tìm thấy câu hỏi hoặc đề thi nào phù hợp.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Kết quả bài làm */}
        {activeTab === 'results' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">SBD</th>
                  <th className="py-3 px-4">Tên học sinh</th>
                  <th className="py-3 px-4">Lớp</th>
                  <th className="py-3 px-4">Kỳ thi / Bài tập</th>
                  <th className="py-3 px-4">Hình thức</th>
                  <th className="py-3 px-4 text-center">Điểm số</th>
                  <th className="py-3 px-4 text-center">Đúng/Tổng</th>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4">Nhận xét của GV/AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredResults.length > 0 ? (
                  filteredResults.map((r, idx) => {
                    const score = r.score;
                    const scoreColor = score >= 8.0 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : score >= 6.5
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : score >= 5.0
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';

                    return (
                      <tr key={r.submissionId || idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-blue-700">{r.studentCode}</td>
                        <td className="py-3 px-4 font-medium text-slate-900">{r.studentName}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-xs text-slate-700">
                            {r.className}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-800">{r.examTitle}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{r.examType}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-lg font-bold text-sm border ${scoreColor}`}>
                            {score.toFixed(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center text-xs font-mono text-slate-600">{r.correctCount}</td>
                        <td className="py-3 px-4 text-xs text-slate-500">{r.submittedAt}</td>
                        <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate" title={r.feedback}>
                          {r.feedback}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      Không tìm thấy kết quả làm bài nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Thống kê tổng hợp lớp */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((cls) => {
                const classStudents = students.filter(s => s.classId === cls.id);
                const classResults = displayResults.filter(r => r.className === cls.name);
                const avgScore = classResults.length > 0
                  ? (classResults.reduce((a, b) => a + b.score, 0) / classResults.length).toFixed(1)
                  : '--';

                const excellent = classResults.filter(r => r.score >= 8.0).length;
                const good = classResults.filter(r => r.score >= 6.5 && r.score < 8.0).length;
                const avg = classResults.filter(r => r.score >= 5.0 && r.score < 6.5).length;
                const belowAvg = classResults.filter(r => r.score < 5.0).length;

                return (
                  <div key={cls.id} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                          {cls.name}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900">Lớp {cls.name}</h3>
                          <div className="text-xs text-slate-500">GVCN: {cls.homeroomTeacher || currentTeacher.name}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-400 font-medium">Điểm TB</div>
                        <div className="text-xl font-black text-emerald-600">{avgScore}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-slate-500">Sĩ số:</span> <span className="font-bold text-slate-800">{classStudents.length} HS</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Đã nộp bài:</span> <span className="font-bold text-slate-800">{classResults.length} lượt</span>
                      </div>
                    </div>

                    {/* Distribution Pills */}
                    <div className="space-y-1.5 text-xs">
                      <div className="text-slate-500 font-medium">Phân loại học lực:</div>
                      <div className="grid grid-cols-4 gap-1 text-center font-semibold">
                        <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <div>{excellent}</div>
                          <div className="text-[10px] font-normal text-emerald-600">Giỏi</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                          <div>{good}</div>
                          <div className="text-[10px] font-normal text-blue-600">Khá</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
                          <div>{avg}</div>
                          <div className="text-[10px] font-normal text-amber-600">TB</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
                          <div>{belowAvg}</div>
                          <div className="text-[10px] font-normal text-rose-600">Yếu</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* CONFIRMATION MODAL FOR DESTRUCTIVE / MUTATING OPERATION (WORKSPACE SKILL REQUIREMENT) */}
      {isConfirmSyncOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Xác nhận cập nhật Google Sheets</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thao tác này sẽ ghi đè và đồng bộ toàn bộ dữ liệu mới nhất lên bảng tính của bạn.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
              <div className="font-semibold text-slate-900">Dữ liệu sẽ được đồng bộ lên Google Sheets:</div>
              <div className="flex justify-between">
                <span>• Danh sách học sinh:</span>
                <span className="font-bold text-blue-600">{students.length} học sinh</span>
              </div>
              <div className="flex justify-between">
                <span>• Ngân hàng đề thi & câu hỏi:</span>
                <span className="font-bold text-indigo-600">{questionBank.length + onlineExams.reduce((s, e) => s + e.questions.length, 0)} câu hỏi</span>
              </div>
              <div className="flex justify-between">
                <span>• Kết quả bài làm & lịch sử thi:</span>
                <span className="font-bold text-emerald-600">{submissions.length + onlineAttempts.length} bài thi</span>
              </div>
              <div className="flex justify-between">
                <span>• Bảng tổng hợp các lớp:</span>
                <span className="font-bold text-amber-600">{classes.length} lớp học</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsConfirmSyncOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmSync}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-xs transition-colors"
              >
                Xác nhận đồng bộ ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONNECT EXISTING SHEET MODAL */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <LinkIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Kết nối Google Sheet có sẵn</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dán đường dẫn (URL) hoặc mã ID của bảng tính Google Sheet bạn muốn sử dụng.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Link hoặc ID Google Sheet</label>
              <input
                type="text"
                value={customSheetInput}
                onChange={(e) => setCustomSheetInput(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
              <p className="text-[11px] text-slate-400">
                Lưu ý: Bảng tính cần thuộc quyền sở hữu của tài khoản Google bạn đã đăng nhập.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setIsConnectModalOpen(false);
                  setCustomSheetInput('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleConnectExistingSheet}
                disabled={isVerifyingCustomSheet || !customSheetInput.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-50"
              >
                {isVerifyingCustomSheet && <RefreshCw className="w-4 h-4 animate-spin" />}
                <span>Kết nối bảng tính</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
