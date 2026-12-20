import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  BookOpen, 
  GraduationCap, 
  Lightbulb,
  ArrowRight
} from 'lucide-react';
import { Exam, StudentSubmission } from '../types/exam';

interface StatisticsViewProps {
  currentExam: Exam;
  submissions: StudentSubmission[];
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  currentExam,
  submissions,
}) => {
  const currentSubmissions = submissions.filter((s) => s.examId === currentExam.id);
  const total = currentSubmissions.length;

  if (total === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs">
        <p className="text-slate-500 font-medium">Chưa có bài thi nào trong đề kiểm tra này để thống kê.</p>
      </div>
    );
  }

  // Use teacher confirmed score if confirmed, otherwise AI score for provisional insight
  const scores = currentSubmissions.map((s) =>
    s.isTeacherConfirmed && s.totalTeacherScore !== undefined ? s.totalTeacherScore : s.totalAiScore
  );

  const highest = Math.max(...scores);
  const lowest = Math.min(...scores);
  const average = Number((scores.reduce((a, b) => a + b, 0) / total).toFixed(2));
  const passCount = scores.filter((sc) => sc >= 5.0).length;
  const passRate = Math.round((passCount / total) * 100);

  // Grade bands:
  // Giỏi: 8.0 - 10
  // Khá: 6.5 - 7.9
  // Trung bình: 5.0 - 6.4
  // Yếu / Kém: Dưới 5.0
  const bandGioi = scores.filter((sc) => sc >= 8.0).length;
  const bandKha = scores.filter((sc) => sc >= 6.5 && sc < 8.0).length;
  const bandTB = scores.filter((sc) => sc >= 5.0 && sc < 6.5).length;
  const bandYeu = scores.filter((sc) => sc < 5.0).length;

  const confirmedCount = currentSubmissions.filter((s) => s.status === 'confirmed').length;

  // Question error statistics
  const questionErrorMap: Record<string, { label: string; maxScore: number; countErrors: number; sampleErrors: string[] }> = {};

  currentExam.rubric.forEach((q) => {
    questionErrorMap[q.id] = {
      label: q.label,
      maxScore: q.maxScore,
      countErrors: 0,
      sampleErrors: [],
    };
  });

  currentSubmissions.forEach((sub) => {
    sub.questionScores?.forEach((qs) => {
      if (qs.errorsDetected && qs.errorsDetected.length > 0) {
        if (questionErrorMap[qs.questionId]) {
          questionErrorMap[qs.questionId].countErrors += 1;
          qs.errorsDetected.forEach((err) => {
            if (!questionErrorMap[qs.questionId].sampleErrors.includes(err)) {
              questionErrorMap[qs.questionId].sampleErrors.push(err);
            }
          });
        }
      }
    });
  });

  const questionStats = Object.values(questionErrorMap);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span>Thống Kê Kết Quả & Phân Tích Lỗi Học Sinh</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Phân bố phổ điểm, xếp loại học lực và danh sách câu hỏi cần củng cố kiến thức cho lớp {currentExam.className}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
          <span>Tiến độ thẩm định: </span>
          <strong className="text-emerald-700 font-extrabold">{confirmedCount} / {total} bài</strong>
        </div>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Sĩ số bài nộp</span>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{total} bài</div>
          <span className="text-[11px] text-blue-600 font-medium">Lớp {currentExam.className}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Điểm trung bình</span>
          <div className="mt-2 text-2xl font-extrabold text-blue-700">{average} đ</div>
          <span className="text-[11px] text-slate-500">Toàn lớp</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Điểm cao nhất</span>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700">{highest} đ</div>
          <span className="text-[11px] text-emerald-600 font-medium">Xuất sắc</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Điểm thấp nhất</span>
          <div className="mt-2 text-2xl font-extrabold text-rose-700">{lowest} đ</div>
          <span className="text-[11px] text-rose-600 font-medium">Cần bổ trợ</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Tỉ lệ đạt yêu cầu</span>
          <div className="mt-2 text-2xl font-extrabold text-indigo-700">{passRate}%</div>
          <span className="text-[11px] text-indigo-600 font-medium">{passCount} / {total} học sinh (≥ 5.0đ)</span>
        </div>
      </div>

      {/* Grade Distribution Spectrum (Phổ điểm) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <span>Phân bố phổ điểm & Xếp loại học lực</span>
        </h2>

        {/* Visual Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          {/* Giỏi */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
              <span>Giỏi (8.0 - 10.0đ)</span>
              <span>{Math.round((bandGioi / total) * 100)}%</span>
            </div>
            <div className="text-2xl font-extrabold text-emerald-700">{bandGioi} học sinh</div>
            <div className="w-full h-2 bg-emerald-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full"
                style={{ width: `${(bandGioi / total) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Khá */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-blue-800">
              <span>Khá (6.5 - 7.9đ)</span>
              <span>{Math.round((bandKha / total) * 100)}%</span>
            </div>
            <div className="text-2xl font-extrabold text-blue-700">{bandKha} học sinh</div>
            <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${(bandKha / total) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Trung bình */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-800">
              <span>Trung bình (5.0 - 6.4đ)</span>
              <span>{Math.round((bandTB / total) * 100)}%</span>
            </div>
            <div className="text-2xl font-extrabold text-amber-700">{bandTB} học sinh</div>
            <div className="w-full h-2 bg-amber-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full"
                style={{ width: `${(bandTB / total) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Yếu */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-rose-800">
              <span>Chưa đạt (&lt; 5.0đ)</span>
              <span>{Math.round((bandYeu / total) * 100)}%</span>
            </div>
            <div className="text-2xl font-extrabold text-rose-700">{bandYeu} học sinh</div>
            <div className="w-full h-2 bg-rose-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-600 rounded-full"
                style={{ width: `${(bandYeu / total) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Question Error Analysis */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Phân tích câu hỏi có nhiều học sinh mắc lỗi nhất</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hệ thống tổng hợp các sai sót toán học phổ biến để thầy cô chuẩn bị cho tiết trả bài
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {questionStats.map((qs, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900">{qs.label}</span>
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  {qs.countErrors} học sinh mắc lỗi
                </span>
              </div>

              {qs.sampleErrors.length > 0 ? (
                <div className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200/80 space-y-1">
                  <span className="font-bold text-slate-500 text-[11px] block">Các lỗi điển hình ghi nhận:</span>
                  <ul className="list-disc list-inside space-y-0.5 font-mono text-slate-800">
                    {qs.sampleErrors.map((err, eIdx) => (
                      <li key={eIdx}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-emerald-700 font-medium">Hầu hết học sinh làm tốt câu này.</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pedagogical Recommendations Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 text-white rounded-2xl p-6 shadow-md space-y-3">
        <h3 className="font-extrabold text-base flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          <span>Khuyến nghị sư phạm cho tiết ôn tập tiếp theo</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-blue-100">
          <div className="bg-white/10 p-3.5 rounded-xl border border-white/10">
            <strong className="text-white block font-bold mb-1">1. Kỹ năng biến đổi dấu & ĐKXĐ:</strong>
            Nhắc nhở học sinh luôn kiểm tra điều kiện xác định trước khi thay số và cẩn thận khi chuyển vế đổi dấu trong giải hệ phương trình.
          </div>
          <div className="bg-white/10 p-3.5 rounded-xl border border-white/10">
            <strong className="text-white block font-bold mb-1">2. Lập luận Hình học:</strong>
            Rèn luyện cách chứng minh tam giác đồng dạng và sử dụng hệ thức lượng; tránh ngộ nhận góc hoặc tỉ số khi chưa có chứng minh.
          </div>
          <div className="bg-white/10 p-3.5 rounded-xl border border-white/10">
            <strong className="text-white block font-bold mb-1">3. Khuyến khích cách giải mới:</strong>
            Tuyên dương các học sinh sử dụng phương pháp cộng đại số linh hoạt hoặc cách đặt 1 ẩn trong bài toán thực tế.
          </div>
        </div>
      </div>
    </div>
  );
};
