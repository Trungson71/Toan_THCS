import React from 'react';
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Layers, 
  Sparkles, 
  ArrowRight,
  Eye,
  FileCheck
} from 'lucide-react';
import { GradingJob, StudentSubmission } from '../types/exam';

interface JobTrackerViewProps {
  jobs: GradingJob[];
  submissions: StudentSubmission[];
  onSelectSubmission: (subId: string) => void;
  onRetryJob: (jobId: string) => void;
}

export const JobTrackerView: React.FC<JobTrackerViewProps> = ({
  jobs,
  submissions,
  onSelectSubmission,
  onRetryJob,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <span>Theo Dõi Tiến Độ Xử Lý Hàng Loạt (Grading Jobs)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản lý các đợt tải bài thi theo lô, kiểm soát trạng thái từng bài và cơ chế tự động thử lại khi lỗi mạng
          </p>
        </div>
      </div>

      {/* Jobs Cards */}
      <div className="space-y-4">
        {jobs.map((job) => {
          const jobSubmissions = submissions.filter((s) => s.jobId === job.id);
          const percent = job.totalSubmissions > 0
            ? Math.round((job.processedCount / job.totalSubmissions) * 100)
            : 0;

          return (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4"
            >
              {/* Job Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                      #{job.id}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900">{job.name}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Khởi tạo lúc: {job.createdAt}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      job.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : job.status === 'processing'
                        ? 'bg-blue-100 text-blue-800 animate-pulse'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {job.status === 'completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                    )}
                    <span>{job.status === 'completed' ? 'Hoàn thành' : 'Đang xử lý'}</span>
                  </span>

                  <button
                    onClick={() => onRetryJob(job.id)}
                    className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                    title="Thử lại các bài chưa chấm hoặc lỗi"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Tiến độ nhận diện & đối chiếu barem</span>
                  <span>{percent}% ({job.processedCount} / {job.totalSubmissions} bài)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>

              {/* Counts Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-500 block font-medium">Tổng bài trong lô</span>
                  <span className="text-lg font-extrabold text-slate-900">{job.totalSubmissions}</span>
                </div>

                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200/80">
                  <span className="text-indigo-700 block font-medium">Chờ GV duyệt</span>
                  <span className="text-lg font-extrabold text-indigo-900">{job.pendingApprovalCount}</span>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <span className="text-amber-700 block font-medium">Cần kiểm tra</span>
                  <span className="text-lg font-extrabold text-amber-900">{job.needsReviewCount}</span>
                </div>

                <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200/80">
                  <span className="text-rose-700 block font-medium">Lỗi / Hỏng file</span>
                  <span className="text-lg font-extrabold text-rose-900">{job.failedCount}</span>
                </div>
              </div>

              {/* Submissions in this job */}
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 block mb-2">
                  Danh sách bài thi thuộc lô này:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {jobSubmissions.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => onSelectSubmission(s.id)}
                      className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 bg-white cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-900">{s.studentName}</div>
                        <div className="text-[11px] text-slate-500">SBD: {s.studentCode}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-blue-700">{s.totalAiScore.toFixed(1)}đ</span>
                        <div className="text-[10px] text-slate-400">Xem bài →</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
