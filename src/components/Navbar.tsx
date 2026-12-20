import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileSpreadsheet, 
  UploadCloud, 
  CheckSquare, 
  BarChart3, 
  Printer, 
  Sparkles,
  BookOpen,
  HelpCircle,
  Layers,
  Settings,
  UserCheck,
  ExternalLink,
  Edit3,
  X,
  ShieldCheck,
  LogOut,
  Crown,
  Database,
  Cloud,
  Gamepad2
} from 'lucide-react';
import { Exam, Teacher } from '../types/exam';

export type ActiveTab = 
  | 'dashboard' 
  | 'classes' 
  | 'exam_setup' 
  | 'question_bank'
  | 'google_sheets'
  | 'upload_batch' 
  | 'job_tracker'
  | 'grading' 
  | 'interactive_arena'
  | 'statistics' 
  | 'reports'
  | 'online_exam'
  | 'settings';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  exams: Exam[];
  selectedExamId: string;
  setSelectedExamId: (id: string) => void;
  pendingCount: number;
  reviewCount: number;
  aiMode: 'live' | 'sandbox';
  currentTeacher: Teacher;
  onShowGuide: () => void;
  onOpenStudentPortal?: () => void;
  onUpdateTeacherName?: (newName: string) => void;
  googleUser?: { displayName?: string | null; email?: string | null; photoURL?: string | null } | null;
  isOwnerLoggedIn?: boolean;
  onGoogleSignIn?: () => void;
  onGoogleSignOut?: () => void;
  onOpenAiExamGenerator?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  exams,
  selectedExamId,
  setSelectedExamId,
  pendingCount,
  reviewCount,
  aiMode,
  currentTeacher,
  onShowGuide,
  onOpenStudentPortal,
  onUpdateTeacherName,
  googleUser,
  isOwnerLoggedIn,
  onGoogleSignIn,
  onGoogleSignOut,
  onOpenAiExamGenerator,
}) => {
  const [isEditTeacherModalOpen, setIsEditTeacherModalOpen] = useState(false);
  const [tempTeacherName, setTempTeacherName] = useState(currentTeacher.name);
  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'classes' as ActiveTab, label: 'Lớp & Học sinh', icon: Users },
    { id: 'exam_setup' as ActiveTab, label: 'Đề & Barem', icon: BookOpen },
    { id: 'question_bank' as ActiveTab, label: 'Ngân hàng câu hỏi', icon: Database },
    { id: 'google_sheets' as ActiveTab, label: 'Google Sheets', icon: FileSpreadsheet },
    { 
      id: 'upload_batch' as ActiveTab, 
      label: 'Tải bài', 
      icon: UploadCloud,
      badge: pendingCount > 0 ? pendingCount : undefined 
    },
    { id: 'job_tracker' as ActiveTab, label: 'Tiến độ lô', icon: Layers },
    { 
      id: 'grading' as ActiveTab, 
      label: 'Thẩm định điểm', 
      icon: CheckSquare,
      badge: reviewCount > 0 ? reviewCount : undefined,
      badgeColor: 'bg-amber-500' 
    },
    { id: 'online_exam' as ActiveTab, label: 'Thi Online (Trắc nghiệm)', icon: Sparkles },
    { id: 'interactive_arena' as ActiveTab, label: 'Toán tương tác & Game', icon: Gamepad2 },
    { id: 'statistics' as ActiveTab, label: 'Thống kê', icon: BarChart3 },
    { id: 'reports' as ActiveTab, label: 'Bảng điểm & In phiếu', icon: Printer },
    { id: 'settings' as ActiveTab, label: 'Cài đặt & HD', icon: Settings },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <span className="font-extrabold text-lg tracking-wider">M∑</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold bg-gradient-to-r from-blue-800 to-indigo-700 bg-clip-text text-transparent">
                  MathGrade AI
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                  THCS Việt Nam
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Hệ thống chấm thi Toán tự luận & trắc nghiệm thông minh
              </p>
            </div>
          </div>

          {/* Exam Switcher & Teacher Status */}
          <div className="flex items-center gap-3">
            {/* Active Exam Dropdown */}
            <div className="hidden xl:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
              <span className="text-slate-500 font-medium">Đề đang chọn:</span>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer max-w-[180px] truncate"
              >
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title} ({exam.className})
                  </option>
                ))}
              </select>
            </div>

            {/* Google Authentication & Super Admin Status */}
            {googleUser ? (
              <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-50 to-orange-50/80 border border-amber-300 rounded-xl p-1 shadow-2xs">
                {googleUser.photoURL ? (
                  <img
                    src={googleUser.photoURL}
                    alt="Avatar"
                    className="w-6 h-6 rounded-full border border-amber-400 object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-extrabold">
                    {googleUser.displayName?.charAt(0) || 'A'}
                  </div>
                )}
                <div className="hidden sm:flex flex-col text-left leading-tight pl-0.5 pr-1.5">
                  <div className="flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-600 shrink-0" />
                    <span className="text-[11px] font-extrabold text-amber-950">
                      Super Admin
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold truncate max-w-[100px]">
                      ({googleUser.displayName?.split(' ')[0] || 'Trung Sơn'})
                    </span>
                  </div>
                  <span className="text-[9px] text-amber-800 font-mono truncate max-w-[140px]">
                    {googleUser.email}
                  </span>
                </div>
                {onGoogleSignOut && (
                  <button
                    onClick={onGoogleSignOut}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Đăng xuất tài khoản Google"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              onGoogleSignIn && (
                <button
                  onClick={onGoogleSignIn}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-2xs transition-all cursor-pointer hover:border-blue-400"
                  title="Đăng nhập tài khoản Google để kích hoạt quyền Quản trị viên Tối cao"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  </svg>
                  <span className="hidden sm:inline">Đăng nhập Google (Admin)</span>
                  <span className="sm:hidden">Google</span>
                </button>
              )
            )}

            {/* Teacher Badge with Quick Edit */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-0.5">
              <button
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
                title="Xem cài đặt hồ sơ giáo viên & Phân quyền RBAC"
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>{currentTeacher.name}</span>
              </button>
              {onUpdateTeacherName && (
                <button
                  onClick={() => {
                    setTempTeacherName(currentTeacher.name);
                    setIsEditTeacherModalOpen(true);
                  }}
                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                  title="Chỉnh sửa tên giáo viên"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* AI Status Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>Gemini 3.8 Flash</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>

            {/* AI Secondary Math Exam Generator Button */}
            {onOpenAiExamGenerator && (
              <button
                onClick={onOpenAiExamGenerator}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-extrabold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Tạo đề thi tự động bằng AI theo chương trình môn Toán THCS (Lớp 6, 7, 8, 9)"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span className="hidden md:inline">Tạo Đề AI (Toán THCS)</span>
                <span className="md:hidden">Tạo Đề AI</span>
              </button>
            )}

            {/* Google Sheets Header Shortcut */}
            <button
              onClick={() => setActiveTab('google_sheets')}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold shadow-2xs transition-all cursor-pointer ${
                activeTab === 'google_sheets'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
              title="Lưu trữ & Truy xuất dữ liệu từ Google Sheets"
            >
              <FileSpreadsheet className={`w-3.5 h-3.5 ${activeTab === 'google_sheets' ? 'text-white' : 'text-emerald-600'}`} />
              <span>Google Sheets</span>
            </button>

            {/* Student Portal Switcher */}
            {onOpenStudentPortal && (
              <button
                onClick={onOpenStudentPortal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                title="Mở cổng làm bài thi dành cho học sinh (Student Portal)"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Cổng Học Sinh</span>
                <span className="sm:hidden">Thi Online</span>
              </button>
            )}

            {/* Quick Guide Button */}
            <button
              onClick={onShowGuide}
              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Hướng dẫn quy trình 6 bước chuẩn khảo thí"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-50/70 border-t border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                      item.badgeColor
                        ? `${item.badgeColor} text-white`
                        : isActive
                        ? 'bg-white text-blue-700'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Edit Teacher Name Modal */}
      {isEditTeacherModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-blue-600" />
                <span>Chỉnh Sửa Tên Giáo Viên</span>
              </h3>
              <button
                onClick={() => setIsEditTeacherModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tempTeacherName.trim()) return;
                if (onUpdateTeacherName) {
                  onUpdateTeacherName(tempTeacherName.trim());
                }
                setIsEditTeacherModalOpen(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên giáo viên
                </label>
                <input
                  type="text"
                  value={tempTeacherName}
                  onChange={(e) => setTempTeacherName(e.target.value)}
                  placeholder="Ví dụ: Cô Nguyễn Thị Lan"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-semibold"
                  required
                  autoFocus
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 space-y-1">
                <div><span className="font-semibold text-slate-700">Email:</span> {currentTeacher.email}</div>
                <div><span className="font-semibold text-slate-700">Đơn vị:</span> {currentTeacher.school}</div>
                <div><span className="font-semibold text-slate-700">Lớp phụ trách:</span> {currentTeacher.assignedClassIds.join(', ')}</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditTeacherModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs"
                >
                  Lưu Tên Mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
