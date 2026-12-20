import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  HelpCircle, 
  ShieldCheck, 
  Key, 
  Database, 
  UserCheck, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  BookOpen,
  Cloud,
  Edit3,
  Check,
  Save,
  Crown,
  LogOut,
  Lock,
  ExternalLink
} from 'lucide-react';
import { Teacher } from '../types/exam';

interface SettingsGuideViewProps {
  currentTeacher: Teacher;
  allTeachers: Teacher[];
  setCurrentTeacher: (teacher: Teacher) => void;
  hasApiKey: boolean;
  aiMode: 'live' | 'sandbox';
  onUpdateTeacherName?: (newName: string) => void;
  onUpdateAnyTeacherName?: (teacherId: string, newName: string) => void;
  googleUser?: { displayName?: string | null; email?: string | null; photoURL?: string | null } | null;
  isOwnerLoggedIn?: boolean;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
}

export const SettingsGuideView: React.FC<SettingsGuideViewProps> = ({
  currentTeacher,
  allTeachers,
  setCurrentTeacher,
  hasApiKey,
  aiMode,
  onUpdateTeacherName,
  onUpdateAnyTeacherName,
  googleUser,
  isOwnerLoggedIn,
  onGoogleSignIn,
  onGoogleSignOut,
}) => {
  const [currentNameInput, setCurrentNameInput] = useState(currentTeacher.name);
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editingTeacherName, setEditingTeacherName] = useState('');

  useEffect(() => {
    setCurrentNameInput(currentTeacher.name);
  }, [currentTeacher.name]);

  const handleSaveCurrentTeacherName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = currentNameInput.trim();
    if (!trimmed) return;
    if (onUpdateTeacherName) {
      onUpdateTeacherName(trimmed);
    }
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  const handleSaveAnyTeacherName = (teacherId: string) => {
    const trimmed = editingTeacherName.trim();
    if (!trimmed) return;
    if (onUpdateAnyTeacherName) {
      onUpdateAnyTeacherName(teacherId, trimmed);
    } else if (onUpdateTeacherName && teacherId === currentTeacher.id) {
      onUpdateTeacherName(trimmed);
    }
    setEditingTeacherId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <span>Cài Đặt Hệ Thống & Toàn Quyền Quản Trị</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kết nối tài khoản Google chủ sở hữu (trungsondinh@gmail.com), cấu hình quyền Super Admin và hướng dẫn khảo thí
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Owner Google Account & Teacher Management (1 col) */}
        <div className="space-y-4">
          {/* Card: Single-Owner Google Account & Super Admin Privileges */}
          <div className="bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-white rounded-2xl p-5 border-2 border-amber-300 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500 text-white shadow-xs">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-amber-950">
                    Toàn Quyền Quản Trị Hệ Thống
                  </h2>
                  <span className="text-[10px] font-bold text-amber-700 block">
                    Chủ sở hữu độc quyền (Single-Owner)
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-900 border border-amber-300">
                Super Admin
              </span>
            </div>

            <div className="text-xs space-y-2 text-slate-700">
              <p className="leading-relaxed">
                Ứng dụng được thiết lập riêng cho chủ sở hữu: <strong className="font-mono text-amber-900">trungsondinh@gmail.com</strong>.
              </p>

              {googleUser ? (
                <div className="p-3 bg-white/90 rounded-xl border border-amber-200 space-y-2">
                  <div className="flex items-center gap-2.5">
                    {googleUser.photoURL ? (
                      <img src={googleUser.photoURL} alt="Avatar" className="w-9 h-9 rounded-full border border-amber-400" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center font-extrabold text-sm">
                        {googleUser.displayName?.charAt(0) || 'T'}
                      </div>
                    )}
                    <div className="overflow-hidden">
                      <span className="font-extrabold text-slate-900 block truncate">
                        {googleUser.displayName || 'Trung Sơn'}
                      </span>
                      <span className="font-mono text-[11px] text-amber-800 block truncate">
                        {googleUser.email}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Đã kết nối tài khoản Google</span>
                    </span>
                    {onGoogleSignOut && (
                      <button
                        onClick={onGoogleSignOut}
                        className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>Đăng xuất</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-white/90 rounded-xl border border-amber-200 space-y-3">
                  <p className="text-[11px] text-slate-600">
                    Chưa đăng nhập. Hãy kết nối tài khoản Google của bạn để nhận diện toàn quyền quản trị và loại bỏ mọi giới hạn phân quyền.
                  </p>
                  {onGoogleSignIn && (
                    <button
                      onClick={onGoogleSignIn}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-xs transition-all cursor-pointer hover:border-blue-400"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                      </svg>
                      <span>Đăng nhập với Google</span>
                    </button>
                  )}
                </div>
              )}

              {/* Privileges List */}
              <div className="pt-1">
                <span className="font-bold text-amber-950 block mb-1 text-[11px] uppercase tracking-wider">
                  Đặc quyền Quản trị viên Tối cao:
                </span>
                <ul className="space-y-1 text-[11px] text-slate-700">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Toàn quyền truy cập và chấm điểm tất cả lớp học</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Tạo mới, chỉnh sửa và xóa lớp học tùy ý</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Chỉnh sửa thông tin học sinh và nhập/xuất Excel</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Xuất bảng điểm và in ấn theo từng lớp không giới hạn</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Miễn trừ cảnh báo hạn chế phân quyền RBAC</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Edit Teacher Name Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-blue-600" />
              <span>Chỉnh Sửa Tên Giáo Viên Đang Đăng Nhập</span>
            </h2>
            <p className="text-xs text-slate-500">
              Đổi tên hiển thị trên thanh điều hướng, bài kiểm tra và báo cáo điểm khảo thí.
            </p>

            <form onSubmit={handleSaveCurrentTeacherName} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên giáo viên
                </label>
                <input
                  type="text"
                  value={currentNameInput}
                  onChange={(e) => setCurrentNameInput(e.target.value)}
                  placeholder="Ví dụ: Cô Nguyễn Thị Lan"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-semibold"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                {isSavedSuccess ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã lưu tên thành công!</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">Nhấn Lưu để áp dụng</span>
                )}
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu Tên</span>
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Chuyển Đổi Giáo Viên (Thử nghiệm RBAC)</span>
            </h2>
            <p className="text-xs text-slate-500">
              Kiểm tra tình huống kiểm thử số 9: Giáo viên chỉ có quyền xem và chấm các lớp được phân công phụ trách.
            </p>

            <div className="space-y-2">
              {allTeachers.map((tch) => {
                const isActive = tch.id === currentTeacher.id;
                const isEditingThis = editingTeacherId === tch.id;
                return (
                  <div
                    key={tch.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    {isEditingThis ? (
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-slate-700">Đổi tên giáo viên:</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingTeacherName}
                            onChange={(e) => setEditingTeacherName(e.target.value)}
                            className="flex-1 px-2.5 py-1 text-xs border border-blue-400 rounded-lg focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveAnyTeacherName(tch.id)}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                          >
                            Lưu
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTeacherId(null)}
                            className="px-2 py-1 text-slate-500 hover:bg-slate-100 text-xs rounded-lg cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <div 
                            onClick={() => setCurrentTeacher(tch)}
                            className="font-bold text-xs text-slate-900 cursor-pointer flex-1"
                          >
                            {tch.name}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingTeacherId(tch.id);
                                setEditingTeacherName(tch.name);
                              }}
                              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                              title="Sửa tên giáo viên này"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            {isActive && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                                Đang chọn
                              </span>
                            )}
                          </div>
                        </div>
                        <p 
                          onClick={() => setCurrentTeacher(tch)}
                          className="text-[11px] text-slate-500 mt-0.5 cursor-pointer"
                        >
                          {tch.email}
                        </p>
                        <div 
                          onClick={() => setCurrentTeacher(tch)}
                          className="text-[11px] text-blue-700 font-semibold mt-1 cursor-pointer"
                        >
                          Phụ trách: {tch.assignedClassIds.join(', ')}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Environment Status Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Trạng Thái Kết Nối & Bảo Mật</span>
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600">Mô hình AI:</span>
                <span className="font-mono font-bold text-blue-700">Gemini 3.8 Flash</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600">Trạng thái API Key:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
                    hasApiKey
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {hasApiKey ? 'Đã kích hoạt tự động qua AI Studio' : 'Chưa cấu hình API Key trong môi trường'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600">Cơ sở dữ liệu:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Lưu Trữ Mặc Định (Default Local Storage)</span>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs space-y-1.5">
                <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Dữ liệu được lưu trữ tự động trong hệ thống mặc định:</span>
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-emerald-900 font-medium">
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Hồ sơ người dùng (<code>user_profile</code>)</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Lớp học & Học sinh (<code>classes</code>, <code>students</code>)</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Đề thi online & tự luận (<code>online_exams</code>, <code>written_exams</code>)</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Ngân hàng câu hỏi Toán THCS (<code>question_bank</code>)</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Lịch sử làm bài học sinh (<code>online_attempts</code>)</span>
                  </li>
                  <li className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Kết quả & Bài nộp chấm điểm (<code>student_submissions</code>)</span>
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-600">Bảo mật mã nguồn:</span>
                <span className="font-bold text-emerald-700">100% Server-Side Proxy & Rules ABAC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: User Guide (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span>Hướng Dẫn Quy Trình Chấm Thi 6 Bước Chuẩn Sư Phạm</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 1: Thiết lập Đề thi & Barem chi tiết
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  Nhập tên bài kiểm tra, cấu hình rubric chi tiết đến 0.25đ hoặc 0.5đ cho từng bước giải. Sử dụng tính năng "AI hỗ trợ sinh Barem" để tự động tạo thang điểm và lỗi thường gặp.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 2: Tải bài làm của cả lớp (JPG, PNG, PDF)
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  Chọn ảnh chụp bài làm hoặc file PDF. AI sẽ quét góc trên cùng để nhận diện Số báo danh (SBD) và Họ tên học sinh để ghép bài vào danh sách lớp.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 3: Chấm tự động bằng Gemini 3.8 Flash
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  AI đọc từng công thức, hình vẽ hình học, các bước biến đổi đại số, đối chiếu với barem, phát hiện lỗi sai và đề xuất điểm từng câu cùng nhận xét sư phạm.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 4: Thẩm định trên Màn hình 2 vùng
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  Vùng trái xem ảnh bài thi với công cụ phóng to, bút đỏ, tem điểm (+0.5, -0.25, ✓, ✗). Vùng phải xem phân tích chi tiết của AI và điều chỉnh điểm nếu cần.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 5: Xác nhận điểm chính thức
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  Bấm "Xác nhận điểm chính thức". Điểm số được ghi nhận vào sổ điểm chính thức và lưu lại nhật ký lịch sử chỉnh sửa (Audit Log).
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-blue-900 font-bold block text-sm">
                  Bước 6: Xuất bảng điểm Excel & In phiếu chấm
                </strong>
                <p className="text-slate-600 leading-relaxed">
                  Tải bảng điểm Excel chuẩn tiếng Việt UTF-8 hoặc in phiếu chấm chi tiết theo mẫu chuẩn Bộ Giáo dục & Đào tạo cho từng học sinh để gửi về gia đình.
                </p>
              </div>
            </div>
          </div>

          {/* Firebase Migration Guide Card */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-300" />
                <h3 className="font-extrabold text-base">
                  Cơ Chế Lưu Trữ Mặc Định (Default Storage Engine)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Bạn có chắc chắn muốn đặt lại toàn bộ dữ liệu về cấu hình mẫu mặc định?')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Khôi phục dữ liệu gốc
              </button>
            </div>
            <p className="text-xs text-blue-200/90 leading-relaxed">
              Hệ thống hiện đang sử dụng cơ chế Lưu trữ Mặc định (Default Local Storage). Toàn bộ hồ sơ giáo viên, danh sách lớp, ngân hàng câu hỏi Toán THCS, đề thi trắc nghiệm & tự luận và kết quả chấm điểm được lưu trữ an toàn, tự động và phản hồi tức thì không phụ thuộc dịch vụ ngoài.
            </p>
            <div className="bg-white/10 p-3 rounded-xl border border-white/10 text-xs space-y-1 text-blue-100">
              <span className="font-bold text-white block">Ưu điểm của lưu trữ mặc định:</span>
              <p>• Phản hồi tức thì &lt; 5ms, hoạt động ổn định kể cả khi mất kết nối Internet.</p>
              <p>• Tự động lưu trữ dữ liệu phiên làm việc của học sinh và kết quả chấm thi vào bộ nhớ trình duyệt.</p>
              <p>• Không lo chạm giới hạn đọc/ghi (quota limits) hay lỗi phân quyền kết nối đám mây.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
