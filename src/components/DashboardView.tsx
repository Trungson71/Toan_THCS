import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Award, 
  ArrowRight, 
  Sparkles, 
  BookOpen, 
  UploadCloud, 
  FileCheck, 
  TrendingUp,
  HelpCircle,
  Eye,
  Calendar
} from 'lucide-react';
import { Exam, StudentSubmission } from '../types/exam';
import { ActiveTab } from './Navbar';

interface DashboardViewProps {
  currentExam: Exam;
  submissions: StudentSubmission[];
  setActiveTab: (tab: ActiveTab) => void;
  onSelectSubmissionForGrading: (subId: string) => void;
  onOpenSemesterReview?: (semester: 1 | 2) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentExam,
  submissions,
  setActiveTab,
  onSelectSubmissionForGrading,
  onOpenSemesterReview,
}) => {
  const currentSubmissions = submissions.filter((s) => s.examId === currentExam.id);
  
  const totalCount = currentSubmissions.length;
  const confirmedCount = currentSubmissions.filter((s) => s.status === 'confirmed').length;
  const gradedAiCount = currentSubmissions.filter((s) => s.status === 'graded_ai').length;
  const needsReviewCount = currentSubmissions.filter((s) => s.status === 'needs_review').length;

  // Calculate average confirmed score or average AI score
  const confirmedScores = currentSubmissions
    .filter((s) => s.status === 'confirmed' && s.totalTeacherScore !== undefined)
    .map((s) => s.totalTeacherScore as number);
  
  const avgConfirmedScore = confirmedScores.length > 0
    ? (confirmedScores.reduce((a, b) => a + b, 0) / confirmedScores.length).toFixed(1)
    : '--';

  const avgAiScore = currentSubmissions.length > 0
    ? (currentSubmissions.reduce((a, b) => a + b.totalAiScore, 0) / currentSubmissions.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      {/* Welcome & Exam Overview Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Khảo thí Toán THCS Chuẩn Bộ Giáo dục & Đào tạo</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {currentExam.title}
            </h1>
            <p className="text-sm text-blue-200/80 mt-1 flex flex-wrap items-center gap-3">
              <span>Lớp: <strong className="text-white">{currentExam.className}</strong></span>
              <span>•</span>
              <span>Thời gian: <strong className="text-white">{currentExam.durationMinutes} phút</strong></span>
              <span>•</span>
              <span>Thang điểm: <strong className="text-white">{currentExam.totalScore} điểm</strong></span>
              <span>•</span>
              <span>Số câu trong barem: <strong className="text-white">{currentExam.rubric.length} câu</strong></span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveTab('upload_batch')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Tải bài làm & Chấm AI</span>
            </button>
            <button
              onClick={() => setActiveTab('online_exam')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Phòng Thi Online</span>
            </button>
            <button
              onClick={() => setActiveTab('exam_setup')}
              className="flex items-center gap-2 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold rounded-xl border border-white/20 transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Xem Barem</span>
            </button>
          </div>
        </div>

        {/* Quick Semester Review Exam Bar (HK1 & HK2) */}
        {onOpenSemesterReview && (
          <div className="relative z-10 mt-5 pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-blue-100">
              <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                <strong className="text-white">Tạo nhanh Đề Ôn Tập Học Kì:</strong> Tổng hợp chuẩn SGK Toán THCS Kết nối tri thức (Lớp 6–9)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenSemesterReview(1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-xs transition cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tạo Đề Ôn Tập Học Kì 1</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSemesterReview(2)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs font-extrabold shadow-xs transition cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tạo Đề Ôn Tập Học Kì 2</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng bài nộp */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng số bài nộp</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{totalCount}</span>
            <span className="text-xs text-slate-500">bài làm</span>
          </div>
          <p className="text-xs text-blue-600 mt-2 font-medium">100% đã được số hóa</p>
        </div>

        {/* Card 2: Đã duyệt chính thức */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đã duyệt chính thức</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700">{confirmedCount}</span>
            <span className="text-xs text-slate-500">/ {totalCount} bài</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Điểm TB đã duyệt: <strong className="text-emerald-700">{avgConfirmedScore}</strong>
          </p>
        </div>

        {/* Card 3: AI đã chấm (Chờ duyệt) */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI đề xuất (Chờ duyệt)</span>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-700">{gradedAiCount}</span>
            <span className="text-xs text-slate-500">bài</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Điểm TB dự kiến: <strong className="text-indigo-700">{avgAiScore}</strong>
          </p>
        </div>

        {/* Card 4: Cần giáo viên kiểm tra */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cần giáo viên duyệt kỹ</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">{needsReviewCount}</span>
            <span className="text-xs text-slate-500">bài</span>
          </div>
          <p className="text-xs text-amber-600 mt-2 font-medium">Ảnh mờ hoặc cách giải mới lạ</p>
        </div>
      </div>

      {/* 6 Mandatory Test Cases Showcase Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Bộ 6 Tình Huống Kiểm Thử Toán THCS Thực Tế
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Thiết kế chuyên sâu để kiểm tra đầy đủ tính năng thẩm định của AI theo yêu cầu khảo thí. Nhấp vào để xem ngay bài làm và cách AI xử lý:
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 w-fit">
            Đầy đủ 6 trường hợp
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-4">
          {submissions.map((sub) => {
            const isConfirmed = sub.status === 'confirmed';
            const isNeedsReview = sub.status === 'needs_review';
            
            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubmissionForGrading(sub.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                  isNeedsReview
                    ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                    : isConfirmed
                    ? 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-300'
                    : 'border-slate-200 bg-white hover:border-blue-400'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-sm">
                    {sub.testCaseCategory || 'Trường hợp mẫu'}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isConfirmed
                        ? 'bg-emerald-100 text-emerald-800'
                        : isNeedsReview
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {isConfirmed ? 'Đã duyệt' : isNeedsReview ? 'Cần kiểm tra' : 'AI đề xuất'}
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="font-bold text-sm text-slate-900">{sub.studentName}</h3>
                  <p className="text-xs text-slate-500">SBD: {sub.studentCode} • Lớp: {sub.className}</p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-slate-500">Điểm AI: </span>
                    <strong className="text-sm font-extrabold text-blue-700">{sub.totalAiScore.toFixed(1)}</strong>
                    <span className="text-slate-400">/10</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
                    <span>Xem chấm bài</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submissions List with Quick Grading Jump */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Danh sách bài nộp gần đây</h2>
            <p className="text-xs text-slate-500">Thao tác thẩm định điểm trực tiếp trên màn hình 2 vùng</p>
          </div>
          <button
            onClick={() => setActiveTab('reports')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Xem toàn bộ bảng điểm</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Mã HS</th>
                <th className="py-3 px-4">Họ và tên</th>
                <th className="py-3 px-4">Lớp</th>
                <th className="py-3 px-4">Điểm AI</th>
                <th className="py-3 px-4">Điểm chính thức</th>
                <th className="py-3 px-4">Độ tin cậy</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {currentSubmissions.map((sub) => {
                const isConfirmed = sub.status === 'confirmed';
                const isNeedsReview = sub.status === 'needs_review';

                return (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{sub.studentCode}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{sub.studentName}</td>
                    <td className="py-3 px-4">{sub.className}</td>
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-blue-700">{sub.totalAiScore.toFixed(1)}</span>
                      <span className="text-slate-400">/10</span>
                    </td>
                    <td className="py-3 px-4">
                      {isConfirmed && sub.totalTeacherScore !== undefined ? (
                        <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {sub.totalTeacherScore.toFixed(1)} đ
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Chưa duyệt</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          sub.aiConfidence === 'high'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : sub.aiConfidence === 'medium'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {sub.aiConfidence === 'high' ? 'Cao' : sub.aiConfidence === 'medium' ? 'Trung bình' : 'Thấp (Cần duyệt)'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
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
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectSubmissionForGrading(sub.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Thẩm định</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
