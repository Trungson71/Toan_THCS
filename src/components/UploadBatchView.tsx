import React, { useState } from 'react';
import { 
  UploadCloud, 
  Sparkles, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ArrowRight,
  Eye,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Exam, StudentSubmission, Student } from '../types/exam';
import { requestAiGrading } from '../services/api';

interface UploadBatchViewProps {
  currentExam: Exam;
  submissions: StudentSubmission[];
  setSubmissions: React.Dispatch<React.SetStateAction<StudentSubmission[]>>;
  students: Student[];
  onSelectSubmissionForGrading: (subId: string) => void;
  onReloadSampleCases: () => void;
}

export const UploadBatchView: React.FC<UploadBatchViewProps> = ({
  currentExam,
  submissions,
  setSubmissions,
  students,
  onSelectSubmissionForGrading,
  onReloadSampleCases,
}) => {
  const [isGradingBatch, setIsGradingBatch] = useState(false);
  const [gradingProgress, setGradingProgress] = useState<{ current: number; total: number; currentName: string } | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [manualStudentName, setManualStudentName] = useState('');
  const [manualStudentCode, setManualStudentCode] = useState('');

  const currentSubmissions = submissions.filter((s) => s.examId === currentExam.id);
  const pendingOrGradedSubmissions = currentSubmissions.filter((s) => s.status !== 'confirmed');

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target?.result as string;
        if (!base64Url) return;

        // Associate with student if selected, or default
        const matchedStudent = students.find((s) => s.id === selectedStudentId);
        const name = manualStudentName.trim() || matchedStudent?.name || `Học sinh bài ${currentSubmissions.length + index + 1}`;
        const code = manualStudentCode.trim() || matchedStudent?.code || `HS-09${String(currentSubmissions.length + index + 10).padStart(2, '0')}`;

        const newSub: StudentSubmission = {
          id: `sub-${Date.now()}-${index}`,
          examId: currentExam.id,
          studentCode: code,
          studentName: name,
          gender: matchedStudent?.gender || 'Nam',
          className: currentExam.className,
          pages: [base64Url],
          pageCount: 1,
          submissionTime: new Date().toLocaleString('vi-VN'),
          status: 'not_graded',
          aiConfidence: 'medium',
          totalAiScore: 0,
          isTeacherConfirmed: false,
          isSample: false,
          questionScores: currentExam.rubric.map((q) => ({
            questionId: q.id,
            questionLabel: q.label,
            maxScore: q.maxScore,
            aiScore: 0,
            teacherScore: 0,
            status: 'partial',
            recognizedSteps: ['Chờ AI phân tích hình ảnh bài thi'],
            errorsDetected: [],
            feedback: 'Chưa chấm',
          })),
          scoreHistory: [],
        };

        setSubmissions((prev) => [newSub, ...prev]);
      };
      reader.readAsDataURL(file);
    });

    // Reset inputs
    setManualStudentName('');
    setManualStudentCode('');
    setSelectedStudentId('');
    e.target.value = '';
  };

  // Batch AI Grading trigger
  const handleStartBatchGrading = async () => {
    const unfinalized = currentSubmissions.filter((s) => s.status !== 'confirmed');
    if (unfinalized.length === 0) return;

    setIsGradingBatch(true);

    for (let i = 0; i < unfinalized.length; i++) {
      const sub = unfinalized[i];
      setGradingProgress({
        current: i + 1,
        total: unfinalized.length,
        currentName: sub.studentName,
      });

      try {
        // Call Gemini server endpoint
        const res = await requestAiGrading({
          studentExamId: sub.id,
          studentNameHint: sub.studentName,
          studentCodeHint: sub.studentCode,
          examTitle: currentExam.title,
          rubric: currentExam.rubric,
          images: sub.pages,
        });

        if (res.success && res.data) {
          const aiData = res.data;
          setSubmissions((prev) =>
            prev.map((item) => {
              if (item.id === sub.id) {
                return {
                  ...item,
                  status: aiData.needsReview ? 'needs_review' : 'graded_ai',
                  aiConfidence: aiData.confidence || 'high',
                  reviewReason: aiData.reviewReason || '',
                  overallSummary: aiData.overallSummary || '',
                  totalAiScore: Number(aiData.totalAiScore) || sub.totalAiScore,
                  studentName: aiData.studentNameDetected || item.studentName,
                  studentCode: aiData.studentCodeDetected || item.studentCode,
                  questionScores: (aiData.questions || []).map((q: any) => ({
                    questionId: q.questionId,
                    questionLabel: q.questionLabel,
                    maxScore: Number(q.maxScore) || 2.0,
                    aiScore: Number(q.aiScore) || 0,
                    teacherScore: Number(q.aiScore) || 0,
                    status: q.status || 'correct',
                    recognizedSteps: q.recognizedSteps || [],
                    correctSteps: q.correctSteps || [],
                    errorsDetected: q.errorsDetected || [],
                    feedback: q.feedback || '',
                  })),
                  scoreHistory: [
                    ...item.scoreHistory,
                    {
                      timestamp: new Date().toLocaleTimeString('vi-VN'),
                      author: 'MathGrade AI (Gemini 3.8 Flash)',
                      action: 'Chấm bài tự động theo barem',
                      newScore: Number(aiData.totalAiScore) || 0,
                    },
                  ],
                };
              }
              return item;
            })
          );
        } else {
          throw new Error(res.error || 'Gemini phản hồi không thành công');
        }
      } catch (err: any) {
        console.error('Error grading sub:', sub.id, err);
        setSubmissions((prev) =>
          prev.map((item) =>
            item.id === sub.id
              ? {
                  ...item,
                  status: 'failed',
                  reviewReason: err.message || 'Lỗi xử lý khi kết nối Gemini API',
                }
              : item
          )
        );
      }

      // Small pause for realistic batch animation
      await new Promise((r) => setTimeout(r, 600));
    }

    setIsGradingBatch(false);
    setGradingProgress(null);
  };

  const handleDeleteSubmission = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa bài nộp này?')) {
      setSubmissions(submissions.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-600" />
            <span>Tải Bài Làm Học Sinh & Chấm Điểm Hàng Loạt Bằng AI</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Hỗ trợ ảnh chụp điện thoại (JPG, PNG) và tệp PDF. AI nhận diện chữ viết tay, công thức và đối chiếu barem.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onReloadSampleCases}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            title="Nạp lại 6 bộ bài thi kiểm thử thực tế"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Nạp lại 6 bài mẫu</span>
          </button>

          <button
            onClick={handleStartBatchGrading}
            disabled={isGradingBatch || currentSubmissions.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${isGradingBatch ? 'animate-spin' : ''}`} />
            <span>{isGradingBatch ? 'Đang chấm hàng loạt...' : 'Chấm AI toàn bộ lô'}</span>
          </button>
        </div>
      </div>

      {/* Progress Banner if grading in progress */}
      {isGradingBatch && gradingProgress && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-blue-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 animate-spin" />
              <span>
                Gemini 3.8 Flash đang chấm bài: <strong>{gradingProgress.currentName}</strong> ({gradingProgress.current}/{gradingProgress.total})
              </span>
            </span>
            <span className="text-xs font-bold text-blue-700">
              {Math.round((gradingProgress.current / gradingProgress.total) * 100)}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-blue-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(gradingProgress.current / gradingProgress.total) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Upload Dropzone & Student Mapping */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Zone */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border-2 border-dashed border-blue-200 hover:border-blue-400 transition-colors shadow-xs">
          <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UploadCloud className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Kéo thả ảnh bài thi hoặc bấm để tải lên
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Chấp nhận ảnh chụp bài làm JPG, PNG (tối đa 50MB/ảnh) hoặc PDF bài kiểm tra nhiều trang
              </p>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>Chọn ảnh hoặc file từ thiết bị</span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Student Assignment Info */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Ghép bài thi với học sinh</span>
          </h3>

          <p className="text-xs text-slate-500">
            Chọn học sinh trước khi tải ảnh để tự động gán tên, hoặc để trống để AI tự nhận diện họ tên trên đầu bài:
          </p>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Chọn từ danh sách lớp ({currentExam.className}):
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                const s = students.find((st) => st.id === e.target.value);
                if (s) {
                  setManualStudentName(s.name);
                  setManualStudentCode(s.code);
                }
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
            >
              <option value="">-- Để AI tự động nhận diện tên --</option>
              {students
                .filter((s) => s.classId === currentExam.classId)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Số báo danh</label>
              <input
                type="text"
                placeholder="HS-09..."
                value={manualStudentCode}
                onChange={(e) => setManualStudentCode(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Họ tên</label>
              <input
                type="text"
                placeholder="Nguyễn Văn..."
                value={manualStudentName}
                onChange={(e) => setManualStudentName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Batch Submissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Danh sách bài làm trong lô ({currentSubmissions.length} bài)
            </h2>
            <p className="text-xs text-slate-500">
              Kiểm tra tình trạng nhận diện và kết quả chấm AI trước khi giáo viên thẩm định
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-10 text-center">STT</th>
                <th className="py-3 px-4">Bài thi (Xem ảnh)</th>
                <th className="py-3 px-4">Mã HS (SBD)</th>
                <th className="py-3 px-4">Họ và tên</th>
                <th className="py-3 px-4">Số trang</th>
                <th className="py-3 px-4">Điểm AI đề xuất</th>
                <th className="py-3 px-4">Độ tin cậy</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {currentSubmissions.map((sub, idx) => {
                const isConfirmed = sub.status === 'confirmed';
                const isNeedsReview = sub.status === 'needs_review';
                const isNotGraded = sub.status === 'not_graded';

                return (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-center font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="w-10 h-14 rounded-md border border-slate-200 bg-slate-100 overflow-hidden shadow-2xs flex items-center justify-center">
                        {sub.pages[0] ? (
                          <img
                            src={sub.pages[0]}
                            alt="Bài thi"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{sub.studentCode}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{sub.studentName}</div>
                      {sub.testCaseCategory && (
                        <div className="text-[10px] text-blue-600 font-semibold">{sub.testCaseCategory}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{sub.pages.length} trang</td>
                    <td className="py-3 px-4">
                      {isNotGraded ? (
                        <span className="text-slate-400 italic">Chưa chấm</span>
                      ) : (
                        <span className="font-extrabold text-blue-700 text-sm">
                          {sub.totalAiScore.toFixed(1)} <span className="text-xs text-slate-400 font-normal">/ 10</span>
                        </span>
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
                            : isNotGraded
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {isConfirmed && <CheckCircle2 className="w-3 h-3 text-emerald-700" />}
                        {isNeedsReview && <AlertTriangle className="w-3 h-3 text-amber-700" />}
                        {!isConfirmed && !isNeedsReview && !isNotGraded && <Clock className="w-3 h-3 text-indigo-700" />}
                        <span>
                          {isConfirmed
                            ? 'Đã duyệt'
                            : isNeedsReview
                            ? 'Cần kiểm tra'
                            : isNotGraded
                            ? 'Chờ chấm'
                            : 'AI đề xuất'}
                        </span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSelectSubmissionForGrading(sub.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold transition-all cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Mở bài chấm</span>
                        </button>
                        <button
                          onClick={() => handleDeleteSubmission(sub.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
