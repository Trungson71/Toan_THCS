/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';

// Lazy-loaded tab views and modals for fast initial load across PC, tablet, and mobile
const ClassesView = lazy(() => import('./components/ClassesView').then((m) => ({ default: m.ClassesView })));
const ExamSetupView = lazy(() => import('./components/ExamSetupView').then((m) => ({ default: m.ExamSetupView })));
const UploadBatchView = lazy(() => import('./components/UploadBatchView').then((m) => ({ default: m.UploadBatchView })));
const JobTrackerView = lazy(() => import('./components/JobTrackerView').then((m) => ({ default: m.JobTrackerView })));
const GradingSplitScreen = lazy(() => import('./components/GradingSplitScreen').then((m) => ({ default: m.GradingSplitScreen })));
const StatisticsView = lazy(() => import('./components/StatisticsView').then((m) => ({ default: m.StatisticsView })));
const ReportsView = lazy(() => import('./components/ReportsView').then((m) => ({ default: m.ReportsView })));
const SettingsGuideView = lazy(() => import('./components/SettingsGuideView').then((m) => ({ default: m.SettingsGuideView })));
const OnlineExamTeacherView = lazy(() => import('./components/OnlineExamTeacherView').then((m) => ({ default: m.OnlineExamTeacherView })));
const OnlineExamStudentPortal = lazy(() => import('./components/OnlineExamStudentPortal').then((m) => ({ default: m.OnlineExamStudentPortal })));
const AiExamGeneratorModal = lazy(() => import('./components/AiExamGeneratorModal').then((m) => ({ default: m.AiExamGeneratorModal })));
const QuestionBankView = lazy(() => import('./components/QuestionBankView').then((m) => ({ default: m.QuestionBankView })));
const GoogleSheetsView = lazy(() => import('./components/GoogleSheetsView').then((m) => ({ default: m.GoogleSheetsView })));
const InteractiveMathArena = lazy(() => import('./components/InteractiveMathArena').then((m) => ({ default: m.InteractiveMathArena })));

import { initialExams } from './data/sampleExams';
import { initialSubmissions, initialGradingJobs } from './data/sampleSubmissions';
import { initialClasses, initialStudents, initialTeachers } from './data/sampleClasses';
import { 
  Exam, 
  StudentSubmission, 
  Classroom, 
  Student, 
  Teacher, 
  GradingJob, 
  OnlineExam, 
  QuestionRubric,
  OnlineExamAttempt,
  QuestionBankEntry 
} from './types/exam';
import type { GeneratedExamResponse, ExamScope } from './services/aiExamService';
import { fetchAppConfig, ConfigResponse } from './services/api';
import { ShieldAlert, BookOpen, X, CheckCircle2, ArrowLeft, Crown } from 'lucide-react';
import type { User } from 'firebase/auth';
import { 
  saveUserProfile, 
  loadClassroomsFromStorage, 
  saveClassroomToStorage,
  loadStudentsFromStorage,
  saveStudentToStorage,
  loadOnlineExamsFromStorage,
  loadWrittenExamsFromStorage,
  saveWrittenExamToStorage,
  loadStudentSubmissionsFromStorage,
  saveStudentSubmissionToStorage,
  loadOnlineAttemptsFromStorage,
  loadQuestionBank,
  saveOnlineExamToStorage
} from './services/defaultStorage';

const OWNER_ADMIN_EMAIL = 'trungsondinh@gmail.com';
const isOwnerAdmin = (email?: string | null): boolean =>
  Boolean(email && email.trim().toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase());

const TabLoadingFallback: React.FC<{ label?: string }> = ({ label = 'Đang tải giao diện...' }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-xs animate-pulse">
    <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin mx-auto" />
    <p className="text-xs font-bold text-slate-500">{label}</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [currentTeacher, setCurrentTeacher] = useState<Teacher>(initialTeachers[0]);
  const [allTeachers, setAllTeachers] = useState<Teacher[]>(initialTeachers);
  const [googleUser, setGoogleUser] = useState<User | null>(null);

  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [selectedExamId, setSelectedExamId] = useState<string>(initialExams[0].id);

  const [classes, setClasses] = useState<Classroom[]>(initialClasses);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>(initialSubmissions);
  const [gradingJobs, setGradingJobs] = useState<GradingJob[]>(initialGradingJobs);
  const [onlineExams, setOnlineExams] = useState<OnlineExam[]>([]);
  const [onlineAttempts, setOnlineAttempts] = useState<OnlineExamAttempt[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionBankEntry[]>([]);

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>(initialSubmissions[0].id);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);
  const [isStudentPortalOpen, setIsStudentPortalOpen] = useState<boolean>(false);
  const [studentPortalJoinCode, setStudentPortalJoinCode] = useState<string>('TOAN9A');
  const [isAiExamModalOpen, setIsAiExamModalOpen] = useState<boolean>(false);
  const [aiExamInitialType, setAiExamInitialType] = useState<'trac_nghiem' | 'tu_luan' | 'ket_hop'>('trac_nghiem');
  const [aiExamInitialGrade, setAiExamInitialGrade] = useState<'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9'>('Lớp 9');
  const [aiExamInitialScope, setAiExamInitialScope] = useState<ExamScope>('lesson');
  const [apiConfig, setApiConfig] = useState<ConfigResponse>({
    hasApiKey: false,
    model: 'gemini-3.8-flash',
    appName: 'MathGrade AI',
    version: '1.0.0',
    mode: 'sandbox',
  });

  // Load app configuration from server and defer Google Auth listener until after first paint
  useEffect(() => {
    let isCancelled = false;
    let unsubscribe: (() => void) | undefined;

    fetchAppConfig().then((cfg) => {
      if (!isCancelled) setApiConfig(cfg);
    });

    const loadAuthLazy = () => {
      import('./services/googleAuth').then(({ initAuth }) => {
        if (isCancelled) return;
        unsubscribe = initAuth(
          (user) => {
            setGoogleUser(user);
            if (isOwnerAdmin(user.email)) {
              const adminProfile: Teacher = {
                id: 'admin-owner',
                name: user.displayName || 'Thầy Trung Sơn (Super Admin)',
                email: user.email || OWNER_ADMIN_EMAIL,
                school: 'Trường THCS Nguyễn Du',
                role: 'admin',
                assignedClassIds: ['*'], // Full access to all classes
              };
              setCurrentTeacher(adminProfile);
              setAllTeachers((prev) => {
                if (!prev.some((t) => t.id === 'admin-owner')) {
                  return [adminProfile, ...prev];
                }
                return prev.map((t) => (t.id === 'admin-owner' ? adminProfile : t));
              });
            }
          },
          () => {
            setGoogleUser(null);
          }
        );
      }).catch((err) => console.warn('Lazy auth init warning:', err));
    };

    const timer = window.setTimeout(loadAuthLazy, 50);

    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Sync and load data with Default Storage (LocalStorage / In-Memory)
  useEffect(() => {
    async function initDefaultStorageData() {
      try {
        const [
          remoteOnlineExams, 
          remoteWrittenExams, 
          remoteClasses, 
          remoteStudents, 
          remoteSubmissions,
          remoteAttempts,
          remoteQBank
        ] = await Promise.all([
          loadOnlineExamsFromStorage(),
          loadWrittenExamsFromStorage(),
          loadClassroomsFromStorage(),
          loadStudentsFromStorage(),
          loadStudentSubmissionsFromStorage(),
          loadOnlineAttemptsFromStorage(),
          loadQuestionBank(),
        ]);

        if (remoteOnlineExams && remoteOnlineExams.length > 0) {
          setOnlineExams(remoteOnlineExams);
        }

        if (remoteWrittenExams && remoteWrittenExams.length > 0) {
          setExams(remoteWrittenExams);
        } else {
          initialExams.forEach((e) => saveWrittenExamToStorage(e));
        }

        if (remoteClasses && remoteClasses.length > 0) {
          setClasses(remoteClasses);
        } else {
          initialClasses.forEach((c) => saveClassroomToStorage(c));
        }

        if (remoteStudents && remoteStudents.length > 0) {
          setStudents(remoteStudents);
        } else {
          initialStudents.forEach((s) => saveStudentToStorage(s));
        }

        if (remoteSubmissions && remoteSubmissions.length > 0) {
          setSubmissions(remoteSubmissions);
        } else {
          initialSubmissions.forEach((sub) => saveStudentSubmissionToStorage(sub));
        }

        if (remoteAttempts && remoteAttempts.length > 0) {
          setOnlineAttempts(remoteAttempts);
        }

        if (remoteQBank && remoteQBank.length > 0) {
          setQuestionBank(remoteQBank);
        }

        // Save current teacher profile
        saveUserProfile(currentTeacher);
      } catch (err) {
        console.warn('Default storage init warning:', err);
      }
    }

    initDefaultStorageData();
  }, []);

  // Google sign in / sign out handlers (lazy-loads Firebase Auth module)
  const handleGoogleSignIn = async () => {
    try {
      const { googleSignIn } = await import('./services/googleAuth');
      const res = await googleSignIn();
      if (res?.user) {
        setGoogleUser(res.user);
        if (isOwnerAdmin(res.user.email)) {
          const adminProfile: Teacher = {
            id: 'admin-owner',
            name: res.user.displayName || 'Thầy Trung Sơn (Super Admin)',
            email: res.user.email || OWNER_ADMIN_EMAIL,
            school: 'Trường THCS Nguyễn Du',
            role: 'admin',
            assignedClassIds: ['*'],
          };
          setCurrentTeacher(adminProfile);
          setAllTeachers((prev) => {
            if (!prev.some((t) => t.id === 'admin-owner')) {
              return [adminProfile, ...prev];
            }
            return prev.map((t) => (t.id === 'admin-owner' ? adminProfile : t));
          });
        }
      }
    } catch (err: any) {
      console.error('Google sign in error:', err);
      alert('Không thể kết nối tài khoản Google: ' + (err.message || 'Lỗi không xác định'));
    }
  };

  const handleGoogleSignOut = async () => {
    const { googleSignOut } = await import('./services/googleAuth');
    await googleSignOut();
    setGoogleUser(null);
    setCurrentTeacher(initialTeachers[0]);
  };

  // Update teacher name handler
  const handleUpdateTeacherName = (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCurrentTeacher((prev) => ({ ...prev, name: trimmed }));
    setAllTeachers((prev) =>
      prev.map((t) => (t.id === currentTeacher.id ? { ...t, name: trimmed } : t))
    );
    setClasses((prev) =>
      prev.map((c) =>
        c.teacherId === currentTeacher.id || c.homeroomTeacher === currentTeacher.name
          ? { ...c, homeroomTeacher: trimmed }
          : c
      )
    );
  };

  const handleUpdateAnyTeacherName = (teacherId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setAllTeachers((prev) =>
      prev.map((t) => (t.id === teacherId ? { ...t, name: trimmed } : t))
    );
    if (currentTeacher.id === teacherId) {
      setCurrentTeacher((prev) => ({ ...prev, name: trimmed }));
    }
    setClasses((prev) =>
      prev.map((c) =>
        c.teacherId === teacherId ? { ...c, homeroomTeacher: trimmed } : c
      )
    );
  };

  const handleDeleteClass = (classId: string) => {
    const remainingExams = exams.filter((e) => e.classId !== classId);
    if (currentExam.classId === classId && remainingExams.length > 0) {
      setSelectedExamId(remainingExams[0].id);
    }
  };

  // Open AI Exam Generator modal
  const handleOpenAiExamGenerator = (
    type: 'trac_nghiem' | 'tu_luan' | 'ket_hop' = 'trac_nghiem',
    grade?: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9',
    scope: ExamScope = 'lesson'
  ) => {
    setAiExamInitialType(type);
    setAiExamInitialScope(scope);
    if (grade) {
      setAiExamInitialGrade(grade);
    } else if (currentExam?.gradeLevel && ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].includes(currentExam.gradeLevel)) {
      setAiExamInitialGrade(currentExam.gradeLevel as any);
    }
    setIsAiExamModalOpen(true);
  };

  // One-click apply AI generated exam to Online Exam subsystem
  const handleApplyAiExamToOnlineExam = (genExam: GeneratedExamResponse) => {
    const newId = `online-exam-ai-${Date.now()}`;
    const randomCode = `TOAN${Math.floor(10 + Math.random() * 90)}`;
    const matchedClass = classes.find((c) => c.grade === genExam.gradeLevel) || classes[0];

    const newOnlineExam: OnlineExam = {
      id: newId,
      teacherId: currentTeacher.id,
      title: genExam.title,
      gradeLevel: genExam.gradeLevel,
      classId: matchedClass?.id || 'class-9a1',
      className: matchedClass?.name || '9A1',
      subject: 'Toán học',
      durationMinutes: genExam.durationMinutes,
      totalScore: genExam.totalScore,
      joinCode: randomCode,
      isOpen: true,
      createdAt: new Date().toLocaleDateString('vi-VN'),
      shuffleQuestions: true,
      shuffleOptions: true,
      showScoreImmediately: true,
      questions: genExam.questions.map((q, idx) => {
        const qId = `oq-ai-${Date.now()}-${idx}`;
        const options = (q.options && q.options.length > 0 ? q.options : [
          { label: 'A' as const, text: 'Phương án A' },
          { label: 'B' as const, text: 'Phương án B' },
          { label: 'C' as const, text: 'Phương án C' },
          { label: 'D' as const, text: 'Phương án D' },
        ]).map((opt, oIdx) => ({
          id: `opt-${qId}-${oIdx}`,
          label: opt.label,
          text: opt.text,
        }));

        const correctIdx = q.correctOptionIndex ?? (q.correctChoice ? q.correctChoice.charCodeAt(0) - 65 : 0);

        return {
          id: qId,
          examId: newId,
          orderIndex: idx + 1,
          prompt: q.prompt,
          points: q.points,
          options,
          correctOptionId: options[correctIdx]?.id || options[0].id,
          imageUrl: q.imageUrl,
          illustration: q.illustration,
        };
      }),
    };

    setOnlineExams((prev) => [newOnlineExam, ...prev]);
    saveOnlineExamToStorage(newOnlineExam);
    setActiveTab('online_exam');
  };

  // One-click apply AI generated exam to Written Exam & Rubric subsystem
  const handleApplyAiExamToWrittenExam = (genExam: GeneratedExamResponse) => {
    const newExamId = `exam-ai-${Date.now()}`;
    const matchedClass = classes.find((c) => c.grade === genExam.gradeLevel) || classes[0];

    let examContentText = `${genExam.title.toUpperCase()}\n`;
    examContentText += `Môn: Toán học ${genExam.gradeLevel} | Thời gian: ${genExam.durationMinutes} phút | Tổng điểm: ${genExam.totalScore} điểm\n`;
    examContentText += `Chương trình: ${genExam.chapter} - ${genExam.lesson}\n`;
    examContentText += `==================================================\n\n`;

    genExam.questions.forEach((q, idx) => {
      examContentText += `${q.label || `Câu ${idx + 1}`} (${q.points} điểm) [${q.level}]:\n${q.prompt}\n`;
      if (q.options && q.options.length > 0) {
        q.options.forEach((opt) => {
          examContentText += `  ${opt.label}. ${opt.text}\n`;
        });
      }
      examContentText += `\n`;
    });

    const rubric: QuestionRubric[] = genExam.questions.map((q, idx) => ({
      id: q.id || `q-rubric-${idx + 1}`,
      label: `${q.label || `Câu ${idx + 1}`} (${q.points} điểm)`,
      type: q.type === 'trac_nghiem' ? 'trac_nghiem' : 'tu_luan',
      maxScore: q.points,
      steps: (q.steps && q.steps.length > 0)
        ? q.steps.map((s) => ({
            stepIndex: s.stepIndex,
            content: s.content,
            points: s.points,
          }))
        : [
            { stepIndex: 1, content: 'Bước 1: Nêu điều kiện xác định hoặc phương hướng giải', points: Number((q.points * 0.3).toFixed(2)) },
            { stepIndex: 2, content: 'Bước 2: Lập luận toán học và biến đổi chính xác', points: Number((q.points * 0.5).toFixed(2)) },
            { stepIndex: 3, content: 'Bước 3: Kết luận nghiệm và đối chiếu điều kiện', points: Number((q.points * 0.2).toFixed(2)) },
          ],
      correctChoice: q.correctChoice,
      equivalentMethods: q.equivalentMethods || ['Chấp nhận các cách giải tương đương'],
      commonMistakes: q.commonMistakes || ['Sai dấu, nhầm lẫn công thức toán học'],
    }));

    const newExam: Exam = {
      id: newExamId,
      title: genExam.title,
      gradeLevel: genExam.gradeLevel,
      classId: matchedClass?.id || 'class-9a1',
      className: matchedClass?.name || '9A1',
      subject: 'Toán học',
      durationMinutes: genExam.durationMinutes,
      totalScore: genExam.totalScore,
      createdAt: new Date().toLocaleDateString('vi-VN'),
      status: 'active',
      type: genExam.examType,
      examContentText,
      rubric,
    };

    setExams((prev) => [newExam, ...prev]);
    saveWrittenExamToStorage(newExam);
    setSelectedExamId(newExamId);
    setActiveTab('exam_setup');
  };

  // Find currently selected exam
  const currentExam = exams.find((e) => e.id === selectedExamId) || exams[0];

  // RBAC Check: Check if teacher or owner has access to this exam's class
  const isOwnerLoggedIn = isOwnerAdmin(googleUser?.email);
  const isAuthorizedForExam =
    isOwnerLoggedIn ||
    currentTeacher.role === 'admin' ||
    currentTeacher.assignedClassIds.includes('*') ||
    currentTeacher.assignedClassIds.includes(currentExam.classId);

  // Filter submissions by exam
  const currentExamSubmissions = submissions.filter((s) => s.examId === currentExam.id);
  const pendingCount = currentExamSubmissions.filter((s) => s.status !== 'approved').length;
  const reviewCount = currentExamSubmissions.filter((s) => s.status === 'needs_review').length;

  const handleSelectSubmissionForGrading = (subId: string) => {
    setSelectedSubmissionId(subId);
    setActiveTab('grading');
  };

  const handleUpdateSubmission = (updated: StudentSubmission) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  const handleReloadSampleCases = () => {
    setSubmissions(initialSubmissions);
    setGradingJobs(initialGradingJobs);
  };

  const handleRetryJob = (jobId: string) => {
    alert(`Đang khởi động lại quy trình chấm cho Job #${jobId}...`);
  };

  if (isStudentPortalOpen) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
        {/* Top Floating Return Banner for Test / Review Mode */}
        <div className="bg-indigo-950 text-white px-4 sm:px-6 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-lg sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <span className="font-black px-2 py-0.5 rounded-md bg-indigo-700 text-indigo-100 uppercase tracking-wider text-[11px]">
              Chế Độ Học Sinh
            </span>
            <span className="text-slate-300 hidden sm:inline">
              Đang mô phỏng giao diện phòng thi trắc nghiệm trực tuyến MathGrade AI.
            </span>
          </div>
          <button
            onClick={() => setIsStudentPortalOpen(false)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all cursor-pointer border border-white/20 hover:border-white/40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Bảng Giáo Viên</span>
          </button>
        </div>

        {/* The Student Exam Portal */}
        <Suspense fallback={<div className="p-10 text-center text-xs font-semibold text-slate-500">Đang tải Cổng Thi Học Sinh...</div>}>
          <OnlineExamStudentPortal
            initialJoinCode={studentPortalJoinCode}
            onBackToTeacherApp={() => setIsStudentPortalOpen(false)}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-800 flex flex-col">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        exams={exams}
        selectedExamId={selectedExamId}
        setSelectedExamId={setSelectedExamId}
        pendingCount={pendingCount}
        reviewCount={reviewCount}
        aiMode={apiConfig.mode}
        currentTeacher={currentTeacher}
        onShowGuide={() => setIsGuideModalOpen(true)}
        onOpenStudentPortal={() => setIsStudentPortalOpen(true)}
        onUpdateTeacherName={handleUpdateTeacherName}
        googleUser={googleUser}
        isOwnerLoggedIn={isOwnerLoggedIn}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        onOpenAiExamGenerator={() => handleOpenAiExamGenerator('trac_nghiem')}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {/* Super Admin Welcome Banner */}
        {isOwnerLoggedIn && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border-2 border-amber-400 text-amber-950 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500 text-white shadow-xs">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm uppercase">Chế Độ Toàn Quyền Quản Trị Hệ Thống (Super Admin)</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 border border-amber-300">
                    Chủ sở hữu: {googleUser?.email}
                  </span>
                </div>
                <p className="text-xs text-amber-900 mt-0.5">
                  Bạn có toàn quyền kiểm soát hệ thống: Quản lý toàn bộ các lớp (9A1, 9A2, 8B1...), chỉnh sửa đề thi, barem, duyệt điểm và xuất dữ liệu không giới hạn.
                </p>
              </div>
            </div>
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-amber-900 px-3 py-1 bg-white/80 rounded-xl border border-amber-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Miễn trừ mọi giới hạn</span>
            </span>
          </div>
        )}

        {/* RBAC Access Warning Banner (Test Case 9) */}
        {!isAuthorizedForExam && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 shadow-xs flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm uppercase">Cảnh Báo Phân Quyền (RBAC Test Case 9)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-800">
                  Không có quyền truy cập
                </span>
              </div>
              <p className="text-xs text-rose-800 mt-1">
                Tài khoản <strong>{currentTeacher.name}</strong> chỉ được phân công phụ trách: [
                {currentTeacher.assignedClassIds.join(', ')}]. Đề thi này thuộc lớp <strong>{currentExam.className}</strong>.
                Hệ thống chỉ cho phép xem thông tin hạn chế, không cho phép thay đổi điểm của lớp khác.
              </p>
            </div>
          </div>
        )}

        {/* Tab 1: Dashboard View (Loaded immediately for instant FCP) */}
        {activeTab === 'dashboard' && (
          <DashboardView
            currentExam={currentExam}
            submissions={submissions}
            setActiveTab={setActiveTab}
            onSelectSubmissionForGrading={handleSelectSubmissionForGrading}
            onOpenSemesterReview={(semester) =>
              handleOpenAiExamGenerator('ket_hop', undefined, semester === 1 ? 'review_hk1' : 'review_hk2')
            }
          />
        )}

        {/* Lazy-loaded Tabs */}
        <Suspense fallback={<TabLoadingFallback />}>
          {/* Tab 2: Classes and Students View */}
          {activeTab === 'classes' && (
            <ClassesView
              classes={classes}
              setClasses={setClasses}
              students={students}
              setStudents={setStudents}
              onDeleteClass={handleDeleteClass}
              onOpenGoogleSheets={() => setActiveTab('google_sheets')}
            />
          )}

          {/* Tab 3: Exam and Rubric Setup View */}
          {activeTab === 'exam_setup' && (
            <ExamSetupView
              exams={exams}
              setExams={setExams}
              currentExam={currentExam}
              setCurrentExamId={setSelectedExamId}
              classes={classes}
              onOpenAiExamGenerator={() => handleOpenAiExamGenerator('tu_luan')}
              onOpenSemesterReview={(semester) =>
                handleOpenAiExamGenerator('ket_hop', undefined, semester === 1 ? 'review_hk1' : 'review_hk2')
              }
            />
          )}

          {/* Tab: Question Bank View (Default Storage) */}
          {activeTab === 'question_bank' && (
            <QuestionBankView
              onlineExams={onlineExams}
              setOnlineExams={setOnlineExams}
              writtenExams={exams}
              setWrittenExams={setExams}
              onOpenAiExamGenerator={() => handleOpenAiExamGenerator('trac_nghiem')}
              onOpenGoogleSheets={() => setActiveTab('google_sheets')}
            />
          )}

          {/* Tab: Google Sheets View (Lưu Trữ & Truy Xuất Nhanh) */}
          {activeTab === 'google_sheets' && (
            <GoogleSheetsView
              currentTeacher={currentTeacher}
              googleUser={googleUser}
              onGoogleSignIn={handleGoogleSignIn}
              students={students}
              classes={classes}
              questionBank={questionBank}
              onlineExams={onlineExams}
              writtenExams={exams}
              submissions={submissions}
              onlineAttempts={onlineAttempts}
              onRefreshData={() => {
                loadStudentsFromStorage().then(setStudents);
                loadQuestionBank().then(setQuestionBank);
                loadStudentSubmissionsFromStorage().then(setSubmissions);
                loadOnlineAttemptsFromStorage().then(setOnlineAttempts);
              }}
            />
          )}

          {/* Tab 4: Batch Upload View */}
          {activeTab === 'upload_batch' && (
            <UploadBatchView
              currentExam={currentExam}
              submissions={submissions}
              setSubmissions={setSubmissions}
              students={students}
              onSelectSubmissionForGrading={handleSelectSubmissionForGrading}
              onReloadSampleCases={handleReloadSampleCases}
            />
          )}

          {/* Tab 5: Job Tracker View */}
          {activeTab === 'job_tracker' && (
            <JobTrackerView
              jobs={gradingJobs}
              submissions={submissions}
              onSelectSubmission={handleSelectSubmissionForGrading}
              onRetryJob={handleRetryJob}
            />
          )}

          {/* Tab 6: Interactive Split-View Grading Screen */}
          {activeTab === 'grading' && (
            <GradingSplitScreen
              currentExam={currentExam}
              submissions={submissions}
              selectedSubmissionId={selectedSubmissionId}
              setSelectedSubmissionId={setSelectedSubmissionId}
              onUpdateSubmission={handleUpdateSubmission}
            />
          )}

          {/* Tab 7: Online MCQ Exam Subsystem */}
          {activeTab === 'online_exam' && (
            <OnlineExamTeacherView
              onlineExams={onlineExams}
              setOnlineExams={setOnlineExams}
              currentTeacher={currentTeacher}
              classes={classes}
              students={students}
              onOpenStudentPortal={(joinCode) => {
                if (joinCode) setStudentPortalJoinCode(joinCode);
                setIsStudentPortalOpen(true);
              }}
              onOpenAiExamGenerator={() => handleOpenAiExamGenerator('trac_nghiem')}
              onOpenSemesterReview={(semester) =>
                handleOpenAiExamGenerator('trac_nghiem', undefined, semester === 1 ? 'review_hk1' : 'review_hk2')
              }
            />
          )}

          {/* Tab: Interactive Math Arena & Games */}
          {activeTab === 'interactive_arena' && (
            <InteractiveMathArena
              initialGrade="Lớp 9"
              onOpenExamSetup={() => setActiveTab('exam_setup')}
            />
          )}

          {/* Tab 8: Statistics and Error Breakdown View */}
          {activeTab === 'statistics' && (
            <StatisticsView
              currentExam={currentExam}
              submissions={submissions}
            />
          )}

          {/* Tab 8: Master Gradebook & Scorecard Print View */}
          {activeTab === 'reports' && (
            <ReportsView
              currentExam={currentExam}
              exams={exams}
              setCurrentExamId={setSelectedExamId}
              classes={classes}
              students={students}
              currentTeacher={currentTeacher}
              submissions={submissions}
              onSelectSubmissionForGrading={handleSelectSubmissionForGrading}
            />
          )}

          {/* Tab 9: Settings & Guide View */}
          {activeTab === 'settings' && (
            <SettingsGuideView
              currentTeacher={currentTeacher}
              allTeachers={allTeachers}
              setCurrentTeacher={setCurrentTeacher}
              hasApiKey={apiConfig.hasApiKey}
              aiMode={apiConfig.mode}
              onUpdateTeacherName={handleUpdateTeacherName}
              onUpdateAnyTeacherName={handleUpdateAnyTeacherName}
              googleUser={googleUser}
              isOwnerLoggedIn={isOwnerLoggedIn}
              onGoogleSignIn={handleGoogleSignIn}
              onGoogleSignOut={handleGoogleSignOut}
            />
          )}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-blue-700">MathGrade AI</span>
            <span>• Nền tảng khảo thí Toán học THCS Chuẩn Bộ GD&ĐT Việt Nam</span>
          </div>
          <div>
            <span>Mô hình AI: <strong>Gemini 3.8 Flash</strong> (Multimodal OCR & Math Rubric Engine)</span>
          </div>
        </div>
      </footer>

      {/* Guide & Workflow Modal */}
      {isGuideModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span>Quy Trình Chấm Thi MathGrade AI Cho Giáo Viên</span>
              </h3>
              <button
                onClick={() => setIsGuideModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 space-y-0.5">
                <span className="font-bold text-blue-900 block">1. Nhập đề & Thang điểm (Rubric):</span>
                <span>Nhập từng bước giải, số điểm thành phần và quy tắc trừ điểm (không trừ lặp).</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 space-y-0.5">
                <span className="font-bold text-blue-900 block">2. Tải bài cả lớp & Chấm lô:</span>
                <span>Tải ảnh hoặc PDF; AI quét và đối chiếu bước giải với barem.</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 space-y-0.5">
                <span className="font-bold text-blue-900 block">3. Thẩm định trên Màn hình 2 vùng:</span>
                <span>Giáo viên dùng bút đỏ, tem điểm, xem phân tích và điều chỉnh điểm số.</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5 text-emerald-900">
                <span className="font-bold block">4. Xác nhận điểm chính thức:</span>
                <span>Điểm AI chỉ là đề xuất. Cột điểm chính thức chỉ lưu sau khi giáo viên duyệt!</span>
              </div>
            </div>

            <button
              onClick={() => setIsGuideModalOpen(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Đã hiểu & Bắt đầu sử dụng
            </button>
          </div>
        </div>
      )}

      {/* AI Secondary School Math Exam Generator Modal (only loaded when opened) */}
      {isAiExamModalOpen && (
        <Suspense fallback={null}>
          <AiExamGeneratorModal
            isOpen={isAiExamModalOpen}
            onClose={() => setIsAiExamModalOpen(false)}
            initialGradeLevel={aiExamInitialGrade}
            initialExamType={aiExamInitialType}
            initialScope={aiExamInitialScope}
            onApplyToOnlineExam={handleApplyAiExamToOnlineExam}
            onApplyToWrittenExam={handleApplyAiExamToWrittenExam}
          />
        </Suspense>
      )}
    </div>
  );
}
