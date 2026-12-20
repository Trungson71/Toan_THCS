import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Search, 
  Clock, 
  Award, 
  RefreshCw,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import { StudentMissionSubmission } from '../types/interactiveMission';
import { GradeLevel } from '../data/interactiveMathData';
import { loadMissionSubmissionsFromStorage } from '../services/defaultStorage';

interface MissionLeaderboardTabProps {
  selectedGrade: GradeLevel;
}

export const MissionLeaderboardTab: React.FC<MissionLeaderboardTabProps> = ({
  selectedGrade,
}) => {
  const [submissions, setSubmissions] = useState<StudentMissionSubmission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedSubmission, setSelectedSubmission] = useState<StudentMissionSubmission | null>(null);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const data = await loadMissionSubmissionsFromStorage();
      setSubmissions(data);
    } catch (e) {
      console.error('Failed to load mission submissions:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [selectedGrade]);

  const filtered = submissions.filter((s) => {
    const matchesSearch = 
      s.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.studentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.missionTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Calculate statistics
  const totalCount = filtered.length;
  const passedCount = filtered.filter(s => s.isPassed).length;
  const passRate = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
  const avgScore = totalCount > 0 
    ? (filtered.reduce((acc, s) => acc + s.score, 0) / totalCount).toFixed(1)
    : '0';

  // Export to CSV
  const handleExportCSV = () => {
    if (filtered.length === 0) {
      alert('Chưa có kết quả nộp bài nào để xuất file!');
      return;
    }
    const headers = ['Mã Học Sinh', 'Họ Và Tên', 'Nhiệm Vụ', 'Khối Lớp', 'Điểm Đạt', 'Thang Điểm', 'Tỷ Lệ %', 'Kết Quả', 'Thời Gian Làm (Giây)', 'Thời Điểm Nộp'];
    const rows = filtered.map(s => [
      `"${s.studentCode}"`,
      `"${s.studentName}"`,
      `"${s.missionTitle}"`,
      `"${s.gradeLevel}"`,
      s.score,
      s.maxScore,
      `${s.scorePercent}%`,
      s.isPassed ? 'Đạt' : 'Chưa Đạt',
      s.timeSpentSeconds,
      `"${new Date(s.submittedAt).toLocaleString('vi-VN')}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ket_Qua_Nhiem_Vu_Toan_${selectedGrade.replace(' ', '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header and Summary Cards */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Bảng Tổng Hợp Kết Quả Nộp Bài Của Học Sinh</span>
            </h2>
            <p className="text-xs text-slate-500">
              Theo dõi điểm số, tỷ lệ đạt yêu cầu và lịch sử thực hiện nhiệm vụ theo đúng quy tắc giáo viên thiết lập
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchSubmissions}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Xuất Bảng Điểm (CSV)</span>
            </button>
          </div>
        </div>

        {/* 3 Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Tổng Lượt Nộp Bài</span>
            <span className="text-2xl font-black text-slate-900">{totalCount} lượt</span>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">Tỷ Lệ Đạt Yêu Cầu</span>
            <span className="text-2xl font-black text-emerald-700">{passRate}% ({passedCount}/{totalCount})</span>
          </div>
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">Điểm Trung Bình</span>
            <span className="text-2xl font-black text-blue-700">{avgScore} / 10đ</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-2xs">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm theo tên học sinh, số báo danh, hoặc tên nhiệm vụ..."
          className="w-full text-xs font-medium focus:outline-hidden"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="text-xs text-slate-400 hover:text-slate-600 font-bold">
            Xoá
          </button>
        )}
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Thí Sinh</th>
                <th className="py-3 px-4">Nhiệm Vụ</th>
                <th className="py-3 px-4 text-center">Điểm Số</th>
                <th className="py-3 px-4 text-center">Tỷ Lệ</th>
                <th className="py-3 px-4 text-center">Trạng Thái</th>
                <th className="py-3 px-4 text-center">Thời Gian Làm</th>
                <th className="py-3 px-4 text-right">Thời Điểm Nộp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    Đang tải dữ liệu kết quả...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    Chưa có học sinh nào nộp bài cho nhiệm vụ này.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-black text-[10px]">
                          {item.studentName.charAt(0)}
                        </span>
                        <div>
                          <span className="block">{item.studentName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{item.studentCode}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700 max-w-xs truncate">
                      {item.missionTitle}
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-sm text-slate-900">
                      {item.score} <span className="text-[10px] text-slate-400 font-normal">/ {item.maxScore}đ</span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                      {item.scorePercent}%
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        item.isPassed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {item.isPassed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>{item.isPassed ? 'ĐẠT' : 'CHƯA ĐẠT'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-500 font-mono text-[11px]">
                      {Math.floor(item.timeSpentSeconds / 60)}p {item.timeSpentSeconds % 60}s
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400 text-[11px]">
                      {new Date(item.submittedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} {' '}
                      {new Date(item.submittedAt).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
