import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Eye, 
  FileSpreadsheet, 
  GraduationCap, 
  X,
  FileText,
  Users,
  Layers,
  ChevronDown,
  Sparkles,
  Check,
  Award,
  BookOpen,
  Calendar,
  Building
} from 'lucide-react';
import { Exam, StudentSubmission, Classroom, Student, Teacher } from '../types/exam';

interface ReportsViewProps {
  currentExam: Exam;
  exams?: Exam[];
  setCurrentExamId?: (examId: string) => void;
  classes?: Classroom[];
  students?: Student[];
  currentTeacher?: Teacher;
  submissions: StudentSubmission[];
  onSelectSubmissionForGrading: (subId: string) => void;
}

// Academic classification according to Vietnam MOET secondary school standards
const getAcademicRanking = (score: number) => {
  if (score >= 8.0) return { label: 'Giỏi', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
  if (score >= 6.5) return { label: 'Khá', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
  if (score >= 5.0) return { label: 'Trung bình', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
  return { label: 'Yếu', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' };
};

export const ReportsView: React.FC<ReportsViewProps> = ({
  currentExam,
  exams = [currentExam],
  setCurrentExamId,
  classes = [],
  students = [],
  currentTeacher,
  submissions,
  onSelectSubmissionForGrading,
}) => {
  // Navigation & Filter States
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [selectedExamId, setSelectedExamId] = useState<string>(currentExam.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'needs_review' | 'graded_ai'>('all');

  // Modals
  const [selectedPrintSub, setSelectedPrintSub] = useState<StudentSubmission | null>(null);
  const [isClassGradebookModalOpen, setIsClassGradebookModalOpen] = useState(false);
  const [isBatchScorecardsModalOpen, setIsBatchScorecardsModalOpen] = useState(false);
  const [isExportOptionsModalOpen, setIsExportOptionsModalOpen] = useState(false);
  
  // Export Modal configuration
  const [exportModalClassId, setExportModalClassId] = useState<string>('all');
  const [exportOnlyConfirmed, setExportOnlyConfirmed] = useState(false);
  const [exportIncludeStats, setExportIncludeStats] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Determine active exam
  const activeExam = exams.find((e) => e.id === selectedExamId) || currentExam;

  // Build the list of available classes
  // Combine classes from props and any class names present in submissions
  const submissionClassNames = Array.from(new Set(submissions.map((s) => s.className).filter(Boolean)));
  const allClassesList: Array<{ id: string; name: string; grade: string; studentCount?: number; teacher?: string }> = [
    ...classes.map((c) => ({
      id: c.id,
      name: c.name,
      grade: c.grade,
      studentCount: c.studentCount,
      teacher: c.homeroomTeacher,
    })),
  ];

  // If there are classes in submissions not in classes list, add them
  submissionClassNames.forEach((clsName) => {
    if (!allClassesList.some((c) => c.name.toLowerCase() === clsName.toLowerCase())) {
      allClassesList.push({
        id: `cls-${clsName.toLowerCase()}`,
        name: clsName,
        grade: clsName.startsWith('8') ? 'Lớp 8' : 'Lớp 9',
      });
    }
  });

  // Active selected class object (if not 'all')
  const activeClassObj = allClassesList.find((c) => c.id === selectedClassId);

  // Filter submissions by exam
  const examSubmissions = submissions.filter((s) => s.examId === activeExam.id);

  // Filter submissions by class
  const classSubmissions = selectedClassId === 'all'
    ? examSubmissions
    : examSubmissions.filter((s) => {
        if (!activeClassObj) return true;
        const subClassNorm = (s.className || '').trim().toLowerCase();
        const activeNameNorm = activeClassObj.name.trim().toLowerCase();
        return subClassNorm === activeNameNorm || subClassNorm.includes(activeNameNorm) || activeNameNorm.includes(subClassNorm);
      });

  // Filtered list by search & status
  const filteredSubmissions = classSubmissions.filter((sub) => {
    const matchesSearch =
      sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.studentCode.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'confirmed'
        ? sub.status === 'confirmed' || sub.status === 'approved'
        : statusFilter === 'needs_review'
        ? sub.status === 'needs_review'
        : sub.status === 'graded_ai' || sub.status === 'graded_pending_approval';

    return matchesSearch && matchesStatus;
  });

  // Calculate statistics for the current class view
  const scoresForStats = classSubmissions.map((s) =>
    s.isTeacherConfirmed && s.totalTeacherScore !== undefined ? s.totalTeacherScore : s.totalAiScore
  );

  const totalSubs = classSubmissions.length;
  const confirmedCount = classSubmissions.filter((s) => s.isTeacherConfirmed || s.status === 'confirmed' || s.status === 'approved').length;
  const avgScore = totalSubs > 0 ? scoresForStats.reduce((a, b) => a + b, 0) / totalSubs : 0;
  const maxScore = totalSubs > 0 ? Math.max(...scoresForStats) : 0;
  const minScore = totalSubs > 0 ? Math.min(...scoresForStats) : 0;

  const countGioi = scoresForStats.filter((sc) => sc >= 8.0).length;
  const countKha = scoresForStats.filter((sc) => sc >= 6.5 && sc < 8.0).length;
  const countTB = scoresForStats.filter((sc) => sc >= 5.0 && sc < 6.5).length;
  const countYeu = scoresForStats.filter((sc) => sc < 5.0).length;

  // Helper: Generate CSV content for a specific list of submissions and class name
  const generateClassCsvContent = (
    targetClassName: string,
    targetSubs: StudentSubmission[],
    includeStats: boolean = true
  ) => {
    const lines: string[] = [];
    
    // Title block in Vietnamese
    lines.push(`"BẢNG ĐIỂM KIỂM TRA ĐỊNH KỲ - MÔN TOÁN"`);
    lines.push(`"Trường:","Trường THCS Nguyễn Du","Năm học:","2026 - 2027"`);
    lines.push(`"Lớp học:","${targetClassName}","Bài kiểm tra:","${activeExam.title}"`);
    lines.push(`"Giáo viên phụ trách:","${currentTeacher?.name || 'Cô Nguyễn Thị Lan'}","Thời điểm xuất:","${new Date().toLocaleString('vi-VN')}"`);
    lines.push(`""`); // Empty line

    // Header row
    const headers = [
      'STT',
      'Mã Học Sinh (SBD)',
      'Họ và Tên',
      'Giới tính',
      'Lớp',
      ...activeExam.rubric.map((q) => `"${q.label.split(':')[0].trim()} (${q.maxScore}đ)"`),
      'Tổng Điểm AI Đề Xuất',
      'Điểm Chính Thức Đã Duyệt',
      'Xếp Loại Học Lực',
      'Trạng Thái Duyệt',
      'Lời Phê / Nhận Xét Của Giáo Viên',
    ];
    lines.push(headers.join(','));

    // Rows
    targetSubs.forEach((sub, idx) => {
      const qScores = activeExam.rubric.map((q) => {
        const found = sub.questionScores.find((qs) => qs.questionId === q.id);
        const score = found ? (sub.isTeacherConfirmed ? found.teacherScore : found.aiScore) : 0;
        return score;
      });

      const officialScoreVal = sub.isTeacherConfirmed && sub.totalTeacherScore !== undefined
        ? sub.totalTeacherScore
        : sub.totalAiScore;

      const officialScoreText = sub.isTeacherConfirmed && sub.totalTeacherScore !== undefined
        ? sub.totalTeacherScore.toFixed(1)
        : 'Chưa duyệt';

      const rank = getAcademicRanking(officialScoreVal).label;

      const statusText =
        sub.status === 'confirmed' || sub.status === 'approved'
          ? 'Đã duyệt chính thức'
          : sub.status === 'needs_review'
          ? 'Cần giáo viên kiểm tra'
          : 'AI đề xuất';

      const feedback = (sub.teacherNotes || sub.overallSummary || 'Làm bài nghiêm túc').replace(/"/g, '""');

      const row = [
        idx + 1,
        `"${sub.studentCode}"`,
        `"${sub.studentName}"`,
        `"${sub.gender || 'Nam'}"`,
        `"${sub.className}"`,
        ...qScores,
        sub.totalAiScore.toFixed(1),
        officialScoreText,
        `"${rank}"`,
        `"${statusText}"`,
        `"${feedback}"`,
      ];
      lines.push(row.join(','));
    });

    // Statistical Summary Block at the bottom
    if (includeStats && targetSubs.length > 0) {
      lines.push(`""`);
      lines.push(`"--- THỐNG KÊ KẾT QUẢ KIỂM TRA LỚP ${targetClassName.toUpperCase()} ---"`);
      lines.push(`"Tổng số bài thi:","${targetSubs.length}"`);
      lines.push(`"Số bài đã duyệt chính thức:","${targetSubs.filter((s) => s.isTeacherConfirmed || s.status === 'confirmed' || s.status === 'approved').length}"`);
      
      const calcScores = targetSubs.map((s) => s.isTeacherConfirmed && s.totalTeacherScore !== undefined ? s.totalTeacherScore : s.totalAiScore);
      const subAvg = calcScores.reduce((a, b) => a + b, 0) / calcScores.length;
      const subMax = Math.max(...calcScores);
      const subMin = Math.min(...calcScores);
      
      const subG = calcScores.filter((s) => s >= 8.0).length;
      const subK = calcScores.filter((s) => s >= 6.5 && s < 8.0).length;
      const subTB = calcScores.filter((s) => s >= 5.0 && s < 6.5).length;
      const subY = calcScores.filter((s) => s < 5.0).length;

      lines.push(`"Điểm trung bình lớp:","${subAvg.toFixed(2)}"`);
      lines.push(`"Điểm cao nhất:","${subMax.toFixed(1)}"`);
      lines.push(`"Điểm thấp nhất:","${subMin.toFixed(1)}"`);
      lines.push(`"Xếp loại Giỏi (≥ 8.0đ):","${subG} học sinh","${((subG / targetSubs.length) * 100).toFixed(1)}%"`);
      lines.push(`"Xếp loại Khá (6.5 - 7.9đ):","${subK} học sinh","${((subK / targetSubs.length) * 100).toFixed(1)}%"`);
      lines.push(`"Xếp loại Trung bình (5.0 - 6.4đ):","${subTB} học sinh","${((subTB / targetSubs.length) * 100).toFixed(1)}%"`);
      lines.push(`"Xếp loại Yếu (< 5.0đ):","${subY} học sinh","${((subY / targetSubs.length) * 100).toFixed(1)}%"`);
      lines.push(`""`);
      lines.push(`"Giáo viên bộ môn ký tên:","${currentTeacher?.name || 'Cô Nguyễn Thị Lan'}"`);
    }

    return '\uFEFF' + lines.join('\r\n');
  };

  // Trigger download helper
  const triggerDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export for single class (or current filtered class)
  const handleExportSingleClass = (targetClassId: string) => {
    let targetClassName = 'Tat_Ca_Cac_Lop';
    let targetSubs = examSubmissions;

    if (targetClassId !== 'all') {
      const clsObj = allClassesList.find((c) => c.id === targetClassId);
      if (clsObj) {
        targetClassName = clsObj.name;
        targetSubs = examSubmissions.filter((s) => {
          const sName = (s.className || '').trim().toLowerCase();
          const tName = clsObj.name.trim().toLowerCase();
          return sName === tName || sName.includes(tName) || tName.includes(sName);
        });
      }
    } else if (selectedClassId !== 'all' && activeClassObj) {
      targetClassName = activeClassObj.name;
      targetSubs = classSubmissions;
    }

    if (exportOnlyConfirmed) {
      targetSubs = targetSubs.filter((s) => s.isTeacherConfirmed || s.status === 'confirmed' || s.status === 'approved');
    }

    if (targetSubs.length === 0) {
      alert(`Lớp ${targetClassName} hiện chưa có bài thi nào để xuất bảng điểm.`);
      return;
    }

    const cleanExamTitle = activeExam.title.replace(/[\\/:*?"<>|\s]+/g, '_');
    const cleanClassName = targetClassName.replace(/[\\/:*?"<>|\s]+/g, '_');
    const filename = `Bang_Diem_${cleanClassName}_${cleanExamTitle}.csv`;

    const csvContent = generateClassCsvContent(targetClassName, targetSubs, exportIncludeStats);
    triggerDownload(filename, csvContent);
    showToast(`Đã xuất thành công bảng điểm cho ${targetClassName} (${targetSubs.length} học sinh)`);
  };

  // Export batch: Each class as its own individual CSV file
  const handleExportAllClassesSeparately = () => {
    // Find all distinct classes that have submissions
    const distinctClassNames = Array.from(new Set(examSubmissions.map((s) => s.className).filter(Boolean)));

    if (distinctClassNames.length === 0) {
      alert('Chưa có bài thi nào thuộc đề kiểm tra này để xuất theo lớp.');
      return;
    }

    let exportedCount = 0;
    distinctClassNames.forEach((clsName, index) => {
      let subs = examSubmissions.filter((s) => (s.className || '').trim().toLowerCase() === clsName.trim().toLowerCase());
      if (exportOnlyConfirmed) {
        subs = subs.filter((s) => s.isTeacherConfirmed || s.status === 'confirmed' || s.status === 'approved');
      }

      if (subs.length > 0) {
        setTimeout(() => {
          const cleanExamTitle = activeExam.title.replace(/[\\/:*?"<>|\s]+/g, '_');
          const cleanClassName = clsName.replace(/[\\/:*?"<>|\s]+/g, '_');
          const filename = `Bang_Diem_Lop_${cleanClassName}_${cleanExamTitle}.csv`;
          const csvContent = generateClassCsvContent(clsName, subs, exportIncludeStats);
          triggerDownload(filename, csvContent);
        }, index * 250); // slight stagger so browser doesn't block parallel downloads
        exportedCount++;
      }
    });

    setIsExportOptionsModalOpen(false);
    showToast(`Đang tải xuống ${exportedCount} file bảng điểm Excel tương ứng cho từng lớp!`);
  };

  // Handle individual scorecard modal
  const handlePrintScorecard = (sub: StudentSubmission) => {
    setSelectedPrintSub(sub);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow-xl animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-slate-900">
              Bảng Điểm & In Theo Từng Lớp Học
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Xuất file Excel tiếng Việt (.CSV UTF-8) theo từng lớp, in ấn bảng tổng hợp điểm định kỳ và in hàng loạt phiếu chấm chi tiết theo chuẩn Bộ GD&ĐT.
          </p>
        </div>

        {/* Action Buttons: Export & Print by Class */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Export Current Filtered Class */}
          <button
            onClick={() => handleExportSingleClass(selectedClassId)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            title="Xuất nhanh bảng điểm Excel cho lớp đang chọn"
          >
            <Download className="w-4 h-4" />
            <span>Xuất Excel {selectedClassId !== 'all' && activeClassObj ? activeClassObj.name : 'Lớp'}</span>
          </button>

          {/* Export Options Modal (Export by Class) */}
          <button
            onClick={() => {
              setExportModalClassId(selectedClassId);
              setIsExportOptionsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-emerald-700" />
            <span>Tùy chọn xuất theo lớp...</span>
          </button>

          {/* Print Class Official Gradebook */}
          <button
            onClick={() => setIsClassGradebookModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>In Bảng Điểm Lớp</span>
          </button>

          {/* Batch Print All Student Scorecards of Class */}
          <button
            onClick={() => setIsBatchScorecardsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>In cả lớp ({classSubmissions.length} phiếu)</span>
          </button>
        </div>
      </div>

      {/* Class Selector Ribbon & Exam Switcher */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          {/* Exam Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>Đề kiểm tra:</span>
            </span>
            <select
              value={selectedExamId}
              onChange={(e) => {
                setSelectedExamId(e.target.value);
                if (setCurrentExamId) setCurrentExamId(e.target.value);
              }}
              className="px-3 py-1.5 text-xs font-bold text-slate-800 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-blue-500 max-w-xs sm:max-w-md truncate"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.className})
                </option>
              ))}
            </select>
          </div>

          {/* Teacher Assignment Indicator */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>Giáo viên: <strong className="text-slate-800">{currentTeacher?.name || 'Cô Nguyễn Thị Lan'}</strong></span>
          </div>
        </div>

        {/* Class Selection Tabs */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Chọn Lớp Học Cần Xem & Xuất Điểm:</span>
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Hiển thị: {selectedClassId === 'all' ? 'Tất cả các lớp' : activeClassObj?.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* All classes button */}
            <button
              onClick={() => setSelectedClassId('all')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedClassId === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>Tất cả các lớp</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                selectedClassId === 'all' ? 'bg-blue-800 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {examSubmissions.length}
              </span>
            </button>

            {/* Individual class buttons */}
            {allClassesList.map((cls) => {
              const countInClass = examSubmissions.filter((s) => {
                const sCls = (s.className || '').trim().toLowerCase();
                const target = cls.name.trim().toLowerCase();
                return sCls === target || sCls.includes(target) || target.includes(sCls);
              }).length;

              const isSelected = selectedClassId === cls.id;

              return (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{cls.name}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isSelected ? 'bg-blue-800 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {countInClass} bài
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Class Overview Statistics Card */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Sĩ số bài nộp</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-slate-900">{totalSubs}</span>
              <span className="text-xs text-slate-500">bài</span>
            </div>
            <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
              {confirmedCount}/{totalSubs} đã duyệt
            </span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
            <span className="text-[11px] font-bold text-blue-800 uppercase block">Điểm trung bình</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-blue-900">{avgScore.toFixed(2)}</span>
              <span className="text-xs text-blue-600">/ 10</span>
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
              Max: {maxScore.toFixed(1)} • Min: {minScore.toFixed(1)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 uppercase block">Giỏi (≥ 8.0đ)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-emerald-900">{countGioi}</span>
              <span className="text-xs text-emerald-700">hs</span>
            </div>
            <span className="text-[10px] text-emerald-700 font-bold mt-0.5 block">
              {totalSubs > 0 ? ((countGioi / totalSubs) * 100).toFixed(0) : 0}% lớp
            </span>
          </div>

          <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-200">
            <span className="text-[11px] font-bold text-blue-800 uppercase block">Khá (6.5 - 7.9)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-blue-900">{countKha}</span>
              <span className="text-xs text-blue-700">hs</span>
            </div>
            <span className="text-[10px] text-blue-700 font-bold mt-0.5 block">
              {totalSubs > 0 ? ((countKha / totalSubs) * 100).toFixed(0) : 0}% lớp
            </span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 uppercase block">Trung bình (5 - 6.4)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-amber-900">{countTB}</span>
              <span className="text-xs text-amber-700">hs</span>
            </div>
            <span className="text-[10px] text-amber-700 font-bold mt-0.5 block">
              {totalSubs > 0 ? ((countTB / totalSubs) * 100).toFixed(0) : 0}% lớp
            </span>
          </div>

          <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200">
            <span className="text-[11px] font-bold text-rose-800 uppercase block">Yếu (&lt; 5.0đ)</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-extrabold text-rose-900">{countYeu}</span>
              <span className="text-xs text-rose-700">hs</span>
            </div>
            <span className="text-[10px] text-rose-700 font-bold mt-0.5 block">
              {totalSubs > 0 ? ((countYeu / totalSubs) * 100).toFixed(0) : 0}% lớp
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Tìm theo tên học sinh hoặc SBD..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 w-64"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({classSubmissions.length})
            </button>
            <button
              onClick={() => setStatusFilter('confirmed')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'confirmed' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đã duyệt ({classSubmissions.filter((s) => s.status === 'confirmed' || s.status === 'approved').length})
            </button>
            <button
              onClick={() => setStatusFilter('needs_review')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'needs_review' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cần kiểm tra ({classSubmissions.filter((s) => s.status === 'needs_review').length})
            </button>
            <button
              onClick={() => setStatusFilter('graded_ai')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'graded_ai' ? 'bg-white text-indigo-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chờ duyệt ({classSubmissions.filter((s) => s.status === 'graded_ai' || s.status === 'graded_pending_approval').length})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Đang lọc: <strong>{filteredSubmissions.length}</strong> bài làm</span>
          {selectedClassId !== 'all' && activeClassObj && (
            <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-bold">
              {activeClassObj.name}
            </span>
          )}
        </div>
      </div>

      {/* Master Gradebook Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3 w-10 text-center">STT</th>
                <th className="py-3 px-3">Mã HS (SBD)</th>
                <th className="py-3 px-3">Họ và Tên</th>
                <th className="py-3 px-3 text-center">Lớp</th>
                {activeExam.rubric.map((q, idx) => (
                  <th key={q.id} className="py-3 px-2 text-center">
                    C{idx + 1} ({q.maxScore}đ)
                  </th>
                ))}
                <th className="py-3 px-3 text-center">Tổng AI</th>
                <th className="py-3 px-3 text-center bg-blue-50/50">Điểm Chính Thức (GV)</th>
                <th className="py-3 px-3 text-center">Xếp Loại</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3 text-right">In phiếu / Thẩm định</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={9 + activeExam.rubric.length} className="py-12 text-center text-slate-400">
                    <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600">Không tìm thấy bài làm nào phù hợp điều kiện lọc</p>
                    <p className="text-xs mt-1 text-slate-400">
                      Hãy chuyển sang lớp khác hoặc thay đổi từ khóa tìm kiếm
                    </p>
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub, idx) => {
                  const isConfirmed = sub.status === 'confirmed' || sub.status === 'approved';
                  const isNeedsReview = sub.status === 'needs_review';
                  const currentScore = isConfirmed && sub.totalTeacherScore !== undefined ? sub.totalTeacherScore : sub.totalAiScore;
                  const rankInfo = getAcademicRanking(currentScore);

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 text-center font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-3 font-mono font-bold text-blue-700">{sub.studentCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{sub.studentName}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                          {sub.className}
                        </span>
                      </td>
                      
                      {/* Score per question */}
                      {activeExam.rubric.map((q) => {
                        const qDetail = sub.questionScores.find((qs) => qs.questionId === q.id);
                        const displayScore = qDetail
                          ? isConfirmed
                            ? qDetail.teacherScore
                            : qDetail.aiScore
                          : '--';

                        return (
                          <td key={q.id} className="py-3 px-2 text-center font-mono">
                            <span
                              className={
                                displayScore === q.maxScore
                                  ? 'text-emerald-700 font-bold'
                                  : Number(displayScore) === 0
                                  ? 'text-rose-600 font-bold'
                                  : 'text-slate-800'
                              }
                            >
                              {displayScore}
                            </span>
                          </td>
                        );
                      })}

                      {/* AI Proposed Total */}
                      <td className="py-3 px-3 text-center font-bold text-slate-500">
                        {sub.totalAiScore.toFixed(1)} đ
                      </td>

                      {/* Official Teacher Confirmed Score */}
                      <td className="py-3 px-3 text-center bg-blue-50/30">
                        {isConfirmed && sub.totalTeacherScore !== undefined ? (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold text-sm border border-emerald-300">
                            {sub.totalTeacherScore.toFixed(1)} đ
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Chưa duyệt</span>
                        )}
                      </td>

                      {/* Academic Ranking */}
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[11px] border ${rankInfo.bg} ${rankInfo.text} ${rankInfo.border}`}>
                          {rankInfo.label}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            isConfirmed
                              ? 'bg-emerald-100 text-emerald-800'
                              : isNeedsReview
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {isConfirmed && <CheckCircle2 className="w-3 h-3 text-emerald-700" />}
                          {isNeedsReview && <AlertTriangle className="w-3 h-3 text-amber-700" />}
                          {!isConfirmed && !isNeedsReview && <Clock className="w-3 h-3 text-indigo-700" />}
                          <span>{isConfirmed ? 'Đã duyệt' : isNeedsReview ? 'Cần kiểm tra' : 'AI đề xuất'}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handlePrintScorecard(sub)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-all cursor-pointer"
                            title="In phiếu chấm chi tiết cho học sinh này"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-500" />
                            <span>In phiếu</span>
                          </button>
                          <button
                            onClick={() => onSelectSubmissionForGrading(sub.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold transition-all cursor-pointer"
                            title="Mở màn hình chấm bài và duyệt điểm"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Thẩm định</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: EXPORT OPTIONS DIALOG (Xuất Bảng Điểm Theo Từng Lớp)               */}
      {/* ========================================================================= */}
      {isExportOptionsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Xuất Bảng Điểm Excel Theo Từng Lớp
                  </h3>
                  <p className="text-xs text-slate-500">Định dạng .CSV UTF-8 chuẩn Tiếng Việt có dấu</p>
                </div>
              </div>
              <button
                onClick={() => setIsExportOptionsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Select target class */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Chọn lớp cần xuất file:
                </label>
                <select
                  value={exportModalClassId}
                  onChange={(e) => setExportModalClassId(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">-- Tất cả các lớp (Gộp chung trong 1 file) --</option>
                  {allClassesList.map((cls) => {
                    const count = examSubmissions.filter((s) => (s.className || '').trim().toLowerCase() === cls.name.trim().toLowerCase()).length;
                    return (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({count} bài thi) - {cls.teacher || 'GV Bộ môn'}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Options checkboxes */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <span className="font-bold text-slate-800 block">Tùy chọn dữ liệu đính kèm:</span>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={exportIncludeStats}
                    onChange={(e) => setExportIncludeStats(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-0"
                  />
                  <span>Kèm bảng phân tích chất lượng & phổ điểm xếp loại của lớp (Giỏi, Khá, TB, Yếu)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={exportOnlyConfirmed}
                    onChange={(e) => setExportOnlyConfirmed(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-0"
                  />
                  <span>Chỉ xuất danh sách học sinh đã được giáo viên duyệt điểm chính thức</span>
                </label>
              </div>

              {/* Batch Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    handleExportSingleClass(exportModalClassId);
                    setIsExportOptionsModalOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Tải File Excel Của {exportModalClassId === 'all' ? 'Tất Cả Lớp' : allClassesList.find((c) => c.id === exportModalClassId)?.name}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleExportAllClassesSeparately}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 font-extrabold rounded-xl transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-blue-700" />
                  <span>Xuất Hàng Loạt: Tải Mỗi Lớp 1 File Riêng Biệt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: IN BẢNG ĐIỂM TỔNG HỢP LỚP (Official Class Grade Sheet Print View) */}
      {/* ========================================================================= */}
      {isClassGradebookModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Actions */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <Printer className="w-4 h-4 text-blue-600" />
                <span>Xem Trước Bảng Tổng Hợp Điểm Lớp (Chuẩn Bộ GD&ĐT)</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>In Ra Giấy / Lưu PDF (A4 Ngang)</span>
                </button>
                <button
                  onClick={() => setIsClassGradebookModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Sheet */}
            <div className="p-8 border border-slate-300 rounded-xl bg-white space-y-6 text-slate-900 font-sans print:border-none print:p-0">
              {/* Official Header */}
              <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4">
                <div className="text-center w-72">
                  <h4 className="font-bold text-xs uppercase">PHÒNG GIÁO DỤC VÀ ĐÀO TẠO</h4>
                  <h3 className="font-extrabold text-sm uppercase">TRƯỜNG THCS NGUYỄN DU</h3>
                  <p className="text-xs text-slate-600 font-medium">TỔ CHUYÊN MÔN: TOÁN - TIN</p>
                </div>
                <div className="text-center w-80">
                  <h4 className="font-extrabold text-xs uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
                  <p className="font-bold text-xs">Độc lập - Tự do - Hạnh phúc</p>
                  <div className="w-24 h-0.5 bg-slate-800 mx-auto mt-1"></div>
                </div>
              </div>

              {/* Title */}
              <div className="text-center space-y-1">
                <h2 className="text-lg font-extrabold uppercase text-blue-900 tracking-wide">
                  BẢNG TỔNG HỢP KẾT QUẢ ĐIỂM KIỂM TRA ĐỊNH KỲ
                </h2>
                <p className="text-xs font-bold text-slate-800">
                  LỚP: {selectedClassId !== 'all' && activeClassObj ? activeClassObj.name : 'TẤT CẢ CÁC LỚP'} • MÔN: TOÁN HỌC
                </p>
                <p className="text-xs text-slate-600 italic">
                  Bài kiểm tra: {activeExam.title} (Năm học: 2026 - 2027)
                </p>
              </div>

              {/* Roster Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-slate-400 text-xs">
                  <thead className="bg-slate-100 font-bold text-slate-800 text-center">
                    <tr>
                      <th className="border border-slate-400 p-2 w-10">STT</th>
                      <th className="border border-slate-400 p-2 w-24">Mã HS (SBD)</th>
                      <th className="border border-slate-400 p-2 text-left">Họ và Tên</th>
                      <th className="border border-slate-400 p-2 w-16">Lớp</th>
                      {activeExam.rubric.map((q, i) => (
                        <th key={q.id} className="border border-slate-400 p-2 w-14">
                          C{i + 1}
                        </th>
                      ))}
                      <th className="border border-slate-400 p-2 w-20">Điểm AI</th>
                      <th className="border border-slate-400 p-2 w-24 bg-blue-50">Điểm GV</th>
                      <th className="border border-slate-400 p-2 w-20">Xếp loại</th>
                      <th className="border border-slate-400 p-2 text-left">Lời phê của giáo viên</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classSubmissions.map((sub, idx) => {
                      const isConfirmed = sub.isTeacherConfirmed || sub.status === 'confirmed' || sub.status === 'approved';
                      const finalScore = isConfirmed && sub.totalTeacherScore !== undefined ? sub.totalTeacherScore : sub.totalAiScore;
                      const rank = getAcademicRanking(finalScore);

                      return (
                        <tr key={sub.id} className="text-center">
                          <td className="border border-slate-400 p-1.5 font-bold">{idx + 1}</td>
                          <td className="border border-slate-400 p-1.5 font-mono font-bold text-blue-900">{sub.studentCode}</td>
                          <td className="border border-slate-400 p-1.5 text-left font-bold text-slate-900">{sub.studentName}</td>
                          <td className="border border-slate-400 p-1.5 font-bold">{sub.className}</td>
                          {activeExam.rubric.map((q) => {
                            const found = sub.questionScores.find((qs) => qs.questionId === q.id);
                            const sc = found ? (isConfirmed ? found.teacherScore : found.aiScore) : 0;
                            return (
                              <td key={q.id} className="border border-slate-400 p-1.5 font-mono">
                                {sc}
                              </td>
                            );
                          })}
                          <td className="border border-slate-400 p-1.5 font-mono text-slate-600">
                            {sub.totalAiScore.toFixed(1)}
                          </td>
                          <td className="border border-slate-400 p-1.5 font-mono font-extrabold text-blue-900 bg-blue-50/50">
                            {isConfirmed && sub.totalTeacherScore !== undefined ? sub.totalTeacherScore.toFixed(1) : `${sub.totalAiScore.toFixed(1)}*`}
                          </td>
                          <td className="border border-slate-400 p-1.5 font-bold">
                            <span className={rank.text}>{rank.label}</span>
                          </td>
                          <td className="border border-slate-400 p-1.5 text-left italic text-[11px] text-slate-700">
                            {sub.teacherNotes || sub.overallSummary || 'Bài làm nghiêm túc'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Statistics Quality Block */}
              <div className="border border-slate-400 rounded-lg p-4 bg-slate-50 text-xs space-y-2">
                <h4 className="font-extrabold uppercase text-slate-800">
                  THỐNG KÊ CHẤT LƯỢNG BỘ MÔN LỚP:
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p>Tổng số bài kiểm tra: <strong>{totalSubs} bài</strong></p>
                    <p>Điểm trung bình lớp: <strong>{avgScore.toFixed(2)} / 10</strong></p>
                  </div>
                  <div>
                    <p>Điểm cao nhất: <strong>{maxScore.toFixed(1)} đ</strong></p>
                    <p>Điểm thấp nhất: <strong>{minScore.toFixed(1)} đ</strong></p>
                  </div>
                  <div>
                    <p>Loại Giỏi (≥ 8.0đ): <strong>{countGioi} HS ({totalSubs > 0 ? ((countGioi/totalSubs)*100).toFixed(1) : 0}%)</strong></p>
                    <p>Loại Khá (6.5 - 7.9đ): <strong>{countKha} HS ({totalSubs > 0 ? ((countKha/totalSubs)*100).toFixed(1) : 0}%)</strong></p>
                  </div>
                  <div>
                    <p>Loại TB (5.0 - 6.4đ): <strong>{countTB} HS ({totalSubs > 0 ? ((countTB/totalSubs)*100).toFixed(1) : 0}%)</strong></p>
                    <p>Loại Yếu (&lt; 5.0đ): <strong>{countYeu} HS ({totalSubs > 0 ? ((countYeu/totalSubs)*100).toFixed(1) : 0}%)</strong></p>
                  </div>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-6 grid grid-cols-3 text-center text-xs">
                <div>
                  <span className="font-bold block uppercase">GIÁO VIÊN BỘ MÔN</span>
                  <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16 flex items-end justify-center">
                    <span className="font-bold font-serif text-slate-800">
                      {currentTeacher?.name || 'Cô Nguyễn Thị Lan'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="font-bold block uppercase">GIÁO VIÊN CHỦ NHIỆM</span>
                  <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16 flex items-end justify-center">
                    <span className="font-bold font-serif text-slate-800">
                      {activeClassObj?.teacher || 'Cô Nguyễn Thị Lan'}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="italic text-slate-500 mb-1">Ngày 15 tháng 10 năm 2026</p>
                  <span className="font-bold block uppercase">BAN GIÁM HIỆU DUYỆT</span>
                  <p className="text-[10px] text-slate-400 italic">(Ký và đóng dấu)</p>
                  <div className="h-16"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: IN HÀNG LOẠT TOÀN BỘ PHIẾU CHẤM CỦA LỚP (Batch Scorecards Print)  */}
      {/* ========================================================================= */}
      {isBatchScorecardsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Actions */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>In Hàng Loạt Phiếu Chấm Lớp {selectedClassId !== 'all' && activeClassObj ? activeClassObj.name : 'Tất Cả Lớp'} ({classSubmissions.length} phiếu)</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>In Toàn Bộ {classSubmissions.length} Phiếu Ra Giấy</span>
                </button>
                <button
                  onClick={() => setIsBatchScorecardsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* List of Printable Student Scorecards */}
            <div className="space-y-8">
              {classSubmissions.map((sub, sIdx) => {
                const isConfirmed = sub.isTeacherConfirmed || sub.status === 'confirmed' || sub.status === 'approved';

                return (
                  <div
                    key={sub.id}
                    className="p-8 border-2 border-slate-800 rounded-xl bg-white space-y-6 text-slate-900 font-sans print:border-none print:p-0 print:mb-12 page-break"
                    style={{ breakAfter: 'page', pageBreakAfter: 'always' }}
                  >
                    {/* Header Box */}
                    <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4">
                      <div>
                        <h4 className="font-extrabold text-xs uppercase">PHÒNG GD&ĐT QUẬN / HUYỆN</h4>
                        <h3 className="font-extrabold text-sm uppercase">TRƯỜNG THCS NGUYỄN DU</h3>
                        <p className="text-xs text-slate-500 italic mt-0.5">Năm học: 2026 - 2027</p>
                      </div>
                      <div className="text-right">
                        <h2 className="font-extrabold text-base uppercase text-blue-900">PHIẾU CHẤM BÀI KIỂM TRA</h2>
                        <p className="text-xs font-bold text-slate-700">{activeExam.title}</p>
                        <p className="text-xs text-slate-500 italic">Môn: Toán học • Lớp: {sub.className}</p>
                      </div>
                    </div>

                    {/* Student Metadata Table */}
                    <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>
                        <p>Họ và tên học sinh: <strong className="text-blue-900 font-bold text-sm">{sub.studentName}</strong></p>
                        <p className="mt-1">Số báo danh (Mã HS): <strong className="font-mono">{sub.studentCode}</strong></p>
                      </div>
                      <div>
                        <p>Lớp: <strong>{sub.className}</strong></p>
                        <p className="mt-1">Ngày nộp bài: <span>{sub.submissionTime}</span></p>
                      </div>
                    </div>

                    {/* Score Breakdown Table */}
                    <div>
                      <h4 className="font-bold text-xs uppercase mb-2">1. Bảng Điểm Chi Tiết Từng Câu:</h4>
                      <table className="w-full border-collapse border border-slate-300 text-xs">
                        <thead className="bg-slate-100 font-bold">
                          <tr>
                            <th className="border border-slate-300 p-2 text-center w-12">STT</th>
                            <th className="border border-slate-300 p-2">Nội dung câu hỏi / Yêu cầu</th>
                            <th className="border border-slate-300 p-2 text-center w-24">Điểm Tối Đa</th>
                            <th className="border border-slate-300 p-2 text-center w-24">Điểm Đạt Được</th>
                            <th className="border border-slate-300 p-2">Nhận xét chi tiết</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sub.questionScores.map((qs, i) => (
                            <tr key={qs.questionId}>
                              <td className="border border-slate-300 p-2 text-center font-bold">{i + 1}</td>
                              <td className="border border-slate-300 p-2 font-medium">{qs.questionLabel}</td>
                              <td className="border border-slate-300 p-2 text-center font-mono">{qs.maxScore}đ</td>
                              <td className="border border-slate-300 p-2 text-center font-mono font-bold text-blue-900">
                                {isConfirmed ? qs.teacherScore : qs.aiScore}đ
                              </td>
                              <td className="border border-slate-300 p-2 text-[11px] text-slate-700 italic">
                                {qs.teacherFeedback || qs.feedback || 'Tốt'}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50 font-bold">
                            <td colSpan={3} className="border border-slate-300 p-2.5 text-right uppercase">
                              TỔNG ĐIỂM CHÍNH THỨC:
                            </td>
                            <td className="border border-slate-300 p-2.5 text-center text-base text-emerald-800 font-mono">
                              {isConfirmed && sub.totalTeacherScore !== undefined
                                ? `${sub.totalTeacherScore.toFixed(1)} / 10`
                                : `${sub.totalAiScore.toFixed(1)} (Chờ duyệt)`}
                            </td>
                            <td className="border border-slate-300 p-2.5 text-xs text-slate-500">
                              {isConfirmed ? 'Đã duyệt chính thức' : 'Điểm tạm tính AI'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Teacher Remarks & Signature */}
                    <div className="border border-slate-300 rounded-lg p-3 text-xs space-y-1">
                      <span className="font-bold uppercase text-[11px] text-slate-600 block">2. Nhận Xét Chung Của Giáo Viên:</span>
                      <p className="italic text-slate-800">
                        "{sub.teacherNotes || sub.overallSummary || 'Học sinh làm bài nghiêm túc, phát huy tốt kiến thức đã học.'}"
                      </p>
                    </div>

                    {/* Signatures */}
                    <div className="pt-4 flex justify-between items-start text-xs">
                      <div className="text-center w-48">
                        <span className="font-bold block">Ý KIẾN PHỤ HUYNH</span>
                        <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                        <div className="h-16"></div>
                      </div>

                      <div className="text-center w-56">
                        <p className="italic text-slate-500 mb-1">Ngày 15 tháng 10 năm 2026</p>
                        <span className="font-bold block">GIÁO VIÊN BỘ MÔN TOÁN</span>
                        <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                        <div className="h-16 flex items-end justify-center">
                          <span className="font-bold text-slate-800 font-serif">
                            {currentTeacher?.name || 'Cô Nguyễn Thị Lan'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: IN PHIẾU CHẤM CÁ NHÂN HỌC SINH (Single Student Scorecard)         */}
      {/* ========================================================================= */}
      {selectedPrintSub && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Actions */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Xem Trước Phiếu Chấm Điểm Học Sinh
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Ra Giấy / Lưu PDF</span>
                </button>
                <button
                  onClick={() => setSelectedPrintSub(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Scorecard Box */}
            <div className="p-8 border-2 border-slate-800 rounded-xl bg-white space-y-6 text-slate-900 font-sans print:border-none print:p-0">
              {/* Header Box */}
              <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4">
                <div>
                  <h4 className="font-extrabold text-xs uppercase">PHÒNG GD&ĐT QUẬN / HUYỆN</h4>
                  <h3 className="font-extrabold text-sm uppercase">TRƯỜNG THCS NGUYỄN DU</h3>
                  <p className="text-xs text-slate-500 italic mt-0.5">Năm học: 2026 - 2027</p>
                </div>
                <div className="text-right">
                  <h2 className="font-extrabold text-base uppercase text-blue-900">PHIẾU CHẤM BÀI KIỂM TRA</h2>
                  <p className="text-xs font-bold text-slate-700">{activeExam.title}</p>
                  <p className="text-xs text-slate-500 italic">Môn: Toán học • Lớp: {selectedPrintSub.className}</p>
                </div>
              </div>

              {/* Student Metadata Table */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <p>Họ và tên học sinh: <strong className="text-blue-900 font-bold text-sm">{selectedPrintSub.studentName}</strong></p>
                  <p className="mt-1">Số báo danh (Mã HS): <strong className="font-mono">{selectedPrintSub.studentCode}</strong></p>
                </div>
                <div>
                  <p>Lớp: <strong>{selectedPrintSub.className}</strong></p>
                  <p className="mt-1">Ngày nộp bài: <span>{selectedPrintSub.submissionTime}</span></p>
                </div>
              </div>

              {/* Score Breakdown Table */}
              <div>
                <h4 className="font-bold text-xs uppercase mb-2">1. Bảng Điểm Chi Tiết Từng Câu:</h4>
                <table className="w-full border-collapse border border-slate-300 text-xs">
                  <thead className="bg-slate-100 font-bold">
                    <tr>
                      <th className="border border-slate-300 p-2 text-center w-12">STT</th>
                      <th className="border border-slate-300 p-2">Nội dung câu hỏi / Yêu cầu</th>
                      <th className="border border-slate-300 p-2 text-center w-24">Điểm Tối Đa</th>
                      <th className="border border-slate-300 p-2 text-center w-24">Điểm Đạt Được</th>
                      <th className="border border-slate-300 p-2">Nhận xét chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedPrintSub.questionScores.map((qs, i) => (
                      <tr key={qs.questionId}>
                        <td className="border border-slate-300 p-2 text-center font-bold">{i + 1}</td>
                        <td className="border border-slate-300 p-2 font-medium">{qs.questionLabel}</td>
                        <td className="border border-slate-300 p-2 text-center font-mono">{qs.maxScore}đ</td>
                        <td className="border border-slate-300 p-2 text-center font-mono font-bold text-blue-900">
                          {selectedPrintSub.isTeacherConfirmed ? qs.teacherScore : qs.aiScore}đ
                        </td>
                        <td className="border border-slate-300 p-2 text-[11px] text-slate-700 italic">
                          {qs.teacherFeedback || qs.feedback || 'Tốt'}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 p-2.5 text-right uppercase">
                        TỔNG ĐIỂM CHÍNH THỨC:
                      </td>
                      <td className="border border-slate-300 p-2.5 text-center text-base text-emerald-800 font-mono">
                        {selectedPrintSub.isTeacherConfirmed && selectedPrintSub.totalTeacherScore !== undefined
                          ? `${selectedPrintSub.totalTeacherScore.toFixed(1)} / 10`
                          : `${selectedPrintSub.totalAiScore.toFixed(1)} (Chờ duyệt)`}
                      </td>
                      <td className="border border-slate-300 p-2.5 text-xs text-slate-500">
                        {selectedPrintSub.isTeacherConfirmed ? 'Đã duyệt chính thức' : 'Điểm tạm tính AI'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Teacher Remarks & Signature */}
              <div className="border border-slate-300 rounded-lg p-3 text-xs space-y-1">
                <span className="font-bold uppercase text-[11px] text-slate-600 block">2. Nhận Xét Chung Của Giáo Viên:</span>
                <p className="italic text-slate-800">
                  "{selectedPrintSub.teacherNotes || selectedPrintSub.overallSummary || 'Học sinh làm bài nghiêm túc, phát huy tốt kiến thức đã học.'}"
                </p>
              </div>

              {/* Signatures */}
              <div className="pt-4 flex justify-between items-start text-xs">
                <div className="text-center w-48">
                  <span className="font-bold block">Ý KIẾN PHỤ HUYNH</span>
                  <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16"></div>
                </div>

                <div className="text-center w-56">
                  <p className="italic text-slate-500 mb-1">Ngày 15 tháng 10 năm 2026</p>
                  <span className="font-bold block">GIÁO VIÊN BỘ MÔN TOÁN</span>
                  <p className="text-[10px] text-slate-400 italic">(Ký và ghi rõ họ tên)</p>
                  <div className="h-16 flex items-end justify-center">
                    <span className="font-bold text-slate-800 font-serif">
                      {currentTeacher?.name || 'Cô Nguyễn Thị Lan'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
