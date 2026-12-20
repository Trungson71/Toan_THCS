import React, { useState, useRef } from 'react';
import { 
  Users, 
  Plus, 
  GraduationCap, 
  Search, 
  Trash2, 
  Edit3, 
  UserPlus, 
  Upload, 
  Check,
  AlertTriangle,
  X,
  CheckCircle2,
  FileSpreadsheet,
  FileDown,
  UploadCloud,
  FileText,
  AlertCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { Classroom, Student } from '../types/exam';
import { 
  exportStudentTemplateExcel, 
  parseStudentsFromExcel, 
  ParsedStudentRow 
} from '../services/excelUtils';

interface ClassesViewProps {
  classes: Classroom[];
  setClasses: React.Dispatch<React.SetStateAction<Classroom[]>>;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  onDeleteClass?: (classId: string) => void;
  onOpenGoogleSheets?: () => void;
}

export const ClassesView: React.FC<ClassesViewProps> = ({
  classes,
  setClasses,
  students,
  setStudents,
  onDeleteClass,
  onOpenGoogleSheets,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [isBatchImportModalOpen, setIsBatchImportModalOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState<Classroom | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

  // Edit Student State
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [editStudentCode, setEditStudentCode] = useState('');
  const [editStudentName, setEditStudentName] = useState('');
  const [editStudentGender, setEditStudentGender] = useState<'Nam' | 'Nữ'>('Nam');
  const [editStudentBirthDate, setEditStudentBirthDate] = useState('01/01/2012');
  const [editStudentScore, setEditStudentScore] = useState<string>('8.0');

  // Excel Import State
  const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [excelError, setExcelError] = useState<string | null>(null);
  const [parsedExcelResult, setParsedExcelResult] = useState<{
    students: ParsedStudentRow[];
    totalRows: number;
    validCount: number;
    errorsCount: number;
  } | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Class Form State
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('Lớp 9');
  const [newClassTeacher, setNewClassTeacher] = useState('');

  // New Student Form State
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentGender, setNewStudentGender] = useState<'Nam' | 'Nữ'>('Nam');

  // Batch import text
  const [batchText, setBatchText] = useState('');

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classStudents = students.filter(
    (s) =>
      s.classId === selectedClassId &&
      (s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newClass: Classroom = {
      id: `class-${Date.now()}`,
      name: newClassName.trim(),
      grade: newClassGrade,
      academicYear: '2026 - 2027',
      studentCount: 0,
      homeroomTeacher: newClassTeacher.trim() || 'Chưa phân công',
    };

    setClasses([...classes, newClass]);
    setSelectedClassId(newClass.id);
    setNewClassName('');
    setNewClassTeacher('');
    setIsAddClassModalOpen(false);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentCode.trim()) return;

    const newStudent: Student = {
      id: `st-${Date.now()}`,
      code: newStudentCode.trim(),
      name: newStudentName.trim(),
      classId: selectedClassId,
      gender: newStudentGender,
      birthDate: '01/01/2012',
      avgMathScore: 8.0,
    };

    setStudents([...students, newStudent]);
    // update class count
    setClasses(
      classes.map((c) =>
        c.id === selectedClassId ? { ...c, studentCount: c.studentCount + 1 } : c
      )
    );
    setNewStudentCode('');
    setNewStudentName('');
    setIsAddStudentModalOpen(false);
  };

  const handleBatchImport = () => {
    if (!batchText.trim()) return;

    const lines = batchText.split('\n');
    const newAdded: Student[] = [];

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      let code = `HS-${String(students.length + idx + 1).padStart(4, '0')}`;
      let name = trimmed;

      if (trimmed.includes('-')) {
        const parts = trimmed.split('-');
        code = parts[0].trim();
        name = parts.slice(1).join('-').trim();
      } else if (trimmed.includes(',')) {
        const parts = trimmed.split(',');
        code = parts[0].trim();
        name = parts.slice(1).join(',').trim();
      }

      newAdded.push({
        id: `st-${Date.now()}-${idx}`,
        code,
        name,
        classId: selectedClassId,
        gender: idx % 2 === 0 ? 'Nam' : 'Nữ',
        birthDate: '15/05/2012',
        avgMathScore: 8.0,
      });
    });

    if (newAdded.length > 0) {
      setStudents([...students, ...newAdded]);
      setClasses(
        classes.map((c) =>
          c.id === selectedClassId
            ? { ...c, studentCount: c.studentCount + newAdded.length }
            : c
        )
      );
      setBatchText('');
      setIsBatchImportModalOpen(false);
    }
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa học sinh này khỏi danh sách lớp?')) {
      setStudents(students.filter((s) => s.id !== id));
      setClasses(
        classes.map((c) =>
          c.id === selectedClassId ? { ...c, studentCount: Math.max(0, c.studentCount - 1) } : c
        )
      );
    }
  };

  const handleOpenEditStudent = (st: Student) => {
    setStudentToEdit(st);
    setEditStudentCode(st.code);
    setEditStudentName(st.name);
    setEditStudentGender(st.gender);
    setEditStudentBirthDate(st.birthDate || '01/01/2012');
    setEditStudentScore(st.avgMathScore !== undefined ? String(st.avgMathScore) : '8.0');
  };

  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentToEdit || !editStudentCode.trim() || !editStudentName.trim()) return;

    const parsedScore = editStudentScore.trim() === '' ? undefined : Number(editStudentScore);

    const updatedStudent: Student = {
      ...studentToEdit,
      code: editStudentCode.trim().toUpperCase(),
      name: editStudentName.trim(),
      gender: editStudentGender,
      birthDate: editStudentBirthDate.trim() || '01/01/2012',
      avgMathScore: !isNaN(parsedScore as number) ? parsedScore : undefined,
    };

    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );

    setStudentToEdit(null);
    setNotificationMessage(
      `Đã cập nhật thông tin học sinh ${updatedStudent.name} (${updatedStudent.code}) thành công!`
    );
    setTimeout(() => setNotificationMessage(null), 4000);
  };

  const handleExportTemplate = () => {
    try {
      exportStudentTemplateExcel(selectedClass?.name || 'Lớp 9A1', selectedClass?.grade || 'Lớp 9');
      setNotificationMessage(`Đã xuất file Excel mẫu danh sách học sinh cho ${selectedClass?.name || 'lớp'}!`);
      setTimeout(() => setNotificationMessage(null), 4000);
    } catch (err: any) {
      alert('Không thể tạo file Excel mẫu: ' + err.message);
    }
  };

  const handleExcelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setExcelFile(file);
    setExcelError(null);
    setIsParsingExcel(true);
    setParsedExcelResult(null);

    try {
      const result = await parseStudentsFromExcel(file);
      setParsedExcelResult(result);
    } catch (err: any) {
      setExcelError(err.message || 'Lỗi khi đọc file Excel.');
    } finally {
      setIsParsingExcel(false);
    }
  };

  const handleConfirmExcelImport = () => {
    if (!parsedExcelResult || parsedExcelResult.validCount === 0) return;

    const validRows = parsedExcelResult.students.filter((r) => r.isValid);
    const newStudents: Student[] = validRows.map((r, idx) => ({
      id: `st-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      code: r.code,
      name: r.name,
      classId: selectedClassId,
      gender: r.gender,
      birthDate: r.birthDate,
      avgMathScore: r.avgMathScore !== undefined ? r.avgMathScore : 8.0,
    }));

    if (importMode === 'replace') {
      // Replace only students in the current class, keep other classes intact
      setStudents((prev) => [
        ...prev.filter((s) => s.classId !== selectedClassId),
        ...newStudents,
      ]);
      setClasses((prev) =>
        prev.map((c) =>
          c.id === selectedClassId ? { ...c, studentCount: newStudents.length } : c
        )
      );
    } else {
      // Append mode: merge into existing class, update by student code if already exists
      setStudents((prev) => {
        const existingClassStudents = prev.filter((s) => s.classId === selectedClassId);
        const otherStudents = prev.filter((s) => s.classId !== selectedClassId);

        const merged = [...existingClassStudents];
        newStudents.forEach((newSt) => {
          const existingIdx = merged.findIndex((s) => s.code.toUpperCase() === newSt.code.toUpperCase());
          if (existingIdx !== -1) {
            merged[existingIdx] = { ...merged[existingIdx], ...newSt, id: merged[existingIdx].id };
          } else {
            merged.push(newSt);
          }
        });

        return [...otherStudents, ...merged];
      });

      // Update studentCount
      setClasses((prev) =>
        prev.map((c) => {
          if (c.id === selectedClassId) {
            const count = students.filter((s) => s.classId === selectedClassId).length + newStudents.length;
            return { ...c, studentCount: count };
          }
          return c;
        })
      );
    }

    setIsExcelImportModalOpen(false);
    setExcelFile(null);
    setParsedExcelResult(null);
    setNotificationMessage(
      `Đã nhập thành công ${newStudents.length} học sinh từ file Excel vào ${selectedClass.name}!`
    );
    setTimeout(() => setNotificationMessage(null), 4000);
  };

  const handleConfirmDeleteClass = () => {
    if (!classToDelete) return;
    const deletedId = classToDelete.id;
    const deletedName = classToDelete.name;

    const remainingClasses = classes.filter((c) => c.id !== deletedId);
    setClasses(remainingClasses);
    setStudents((prev) => prev.filter((s) => s.classId !== deletedId));

    if (onDeleteClass) {
      onDeleteClass(deletedId);
    }

    if (selectedClassId === deletedId) {
      setSelectedClassId(remainingClasses.length > 0 ? remainingClasses[0].id : '');
    }

    setClassToDelete(null);
    setNotificationMessage(`Đã xóa thành công ${deletedName} cùng toàn bộ danh sách học sinh.`);
    setTimeout(() => {
      setNotificationMessage(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notificationMessage && (
        <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notificationMessage}</span>
          </div>
          <button
            onClick={() => setNotificationMessage(null)}
            className="p-1 text-emerald-600 hover:text-emerald-800 rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Quản Lý Lớp Học & Danh Sách Học Sinh</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Thiết lập danh sách lớp, số báo danh để AI tự động nhận diện và ghép bài kiểm tra
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onOpenGoogleSheets && (
            <button
              onClick={onOpenGoogleSheets}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
              title="Xem và đồng bộ danh sách học sinh lên Google Sheets"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Google Sheets</span>
            </button>
          )}
          <button
            onClick={() => setIsAddClassModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Lớp Mới</span>
          </button>
        </div>
      </div>

      {/* Class Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((c) => {
          const isSelected = c.id === selectedClassId;
          const currentCount = students.filter((s) => s.classId === c.id).length;
          return (
            <div
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                isSelected
                  ? 'bg-blue-50/50 border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-white border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-base">
                  {c.name.replace('Lớp ', '')}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {c.grade}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setClassToDelete(c);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title={`Xóa ${c.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h2 className="font-extrabold text-base text-slate-900 mt-3">{c.name}</h2>
              <p className="text-xs text-slate-500 mt-1">GVCN: {c.homeroomTeacher}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Sĩ số danh sách:</span>
                <span className="font-extrabold text-blue-700">{currentCount} học sinh</span>
              </div>
            </div>
          );
        })}
        {classes.length === 0 && (
          <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 text-xs">
            Hiện chưa có lớp học nào trong hệ thống. Hãy bấm <strong>"Thêm Lớp Mới"</strong> để bắt đầu.
          </div>
        )}
      </div>

      {/* Student List Section */}
      {selectedClass && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-slate-900">
                  Danh sách học sinh {selectedClass.name}
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {classStudents.length} học sinh
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Mã số học sinh (SBD) dùng để tự động nhận diện bài kiểm tra viết tay
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc SBD..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 w-52"
                />
              </div>

              {/* Actions Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Export Excel Template Button */}
                <button
                  type="button"
                  onClick={handleExportTemplate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                  title="Tải file Excel mẫu chuẩn Bộ GD&ĐT để nhập danh sách học sinh"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Xuất Excel Mẫu</span>
                </button>

                {/* Import from Excel Button */}
                <button
                  type="button"
                  onClick={() => {
                    setExcelFile(null);
                    setParsedExcelResult(null);
                    setExcelError(null);
                    setIsExcelImportModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-300 bg-blue-50/90 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                  title="Nhập danh sách học sinh từ file Excel (.xlsx, .xls, .csv)"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
                  <span>Nhập từ Excel</span>
                </button>

                {/* Batch Text Import */}
                <button
                  type="button"
                  onClick={() => setIsBatchImportModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                  title="Nhập nhanh bằng cách dán văn bản"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Dán văn bản</span>
                </button>

                {/* Add Single Student */}
                <button
                  type="button"
                  onClick={() => setIsAddStudentModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Thêm học sinh</span>
                </button>

                {/* Delete Current Class Button */}
                <button
                  type="button"
                  onClick={() => setClassToDelete(selectedClass)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold transition-colors cursor-pointer"
                  title={`Xóa ${selectedClass.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span className="hidden lg:inline">Xóa Lớp Này</span>
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">STT</th>
                  <th className="py-3 px-4">Số Báo Danh (Mã HS)</th>
                  <th className="py-3 px-4">Họ và Tên</th>
                  <th className="py-3 px-4">Giới tính</th>
                  <th className="py-3 px-4">Ngày sinh</th>
                  <th className="py-3 px-4">Điểm TB Toán gần nhất</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {classStudents.map((st, idx) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-center font-bold text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">{st.code}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{st.name}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          st.gender === 'Nữ'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {st.gender}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{st.birthDate}</td>
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-slate-800">
                        {st.avgMathScore !== undefined ? st.avgMathScore.toFixed(1) : '--'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEditStudent(st)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Chỉnh sửa thông tin học sinh"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(st.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Xóa học sinh"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {classStudents.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Chưa có học sinh nào trong danh sách. Hãy thêm học sinh hoặc nhập nhanh từ file văn bản.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {isAddClassModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Tạo Lớp Học Mới</h3>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên lớp</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Lớp 9A3"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Khối lớp</label>
                <select
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="Lớp 6">Lớp 6</option>
                  <option value="Lớp 7">Lớp 7</option>
                  <option value="Lớp 8">Lớp 8</option>
                  <option value="Lớp 9">Lớp 9</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Giáo viên chủ nhiệm</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Thầy Hoàng Văn Đạt"
                  value={newClassTeacher}
                  onChange={(e) => setNewClassTeacher(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddClassModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs"
                >
                  Lưu Lớp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Single Student Modal */}
      {isAddStudentModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Thêm Học Sinh Vào {selectedClass?.name}
            </h3>
            <form onSubmit={handleCreateStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mã học sinh / Số báo danh</label>
                <input
                  type="text"
                  placeholder="Ví dụ: HS-0915"
                  value={newStudentCode}
                  onChange={(e) => setNewStudentCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Hoàng Thị Ánh Tuyết"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Giới tính</label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={newStudentGender === 'Nam'}
                      onChange={() => setNewStudentGender('Nam')}
                    />
                    <span>Nam</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={newStudentGender === 'Nữ'}
                      onChange={() => setNewStudentGender('Nữ')}
                    />
                    <span>Nữ</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddStudentModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs"
                >
                  Thêm Học Sinh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Import Students Modal */}
      {isBatchImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Dán Nhanh Danh Sách Học Sinh ({selectedClass?.name})
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Mỗi học sinh một dòng. Có thể viết dạng: <code>HS-0911 - Nguyễn Văn C</code> hoặc chỉ cần gõ tên học sinh:
            </p>

            <textarea
              rows={8}
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
              placeholder={`HS-0909 - Hoàng Văn Nam\nHS-0910 - Đỗ Thị Lan\nHS-0911 - Phạm Quốc Cường`}
              className="w-full p-3 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
            />

            <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsBatchImportModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleBatchImport}
                className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs"
              >
                Nhập Vào Lớp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Class Confirmation Modal */}
      {classToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-extrabold text-slate-900">
                  Xác nhận xóa lớp học
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bạn có chắc chắn muốn xóa lớp học này khỏi hệ thống không?
                </p>
              </div>
              <button
                onClick={() => setClassToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1.5 text-xs text-rose-900">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-rose-700">Tên lớp:</span>
                <span className="font-extrabold text-rose-950">{classToDelete.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-rose-700">Khối lớp:</span>
                <span className="font-bold text-rose-950">{classToDelete.grade}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-rose-700">Sĩ số học sinh bị xóa kèm:</span>
                <span className="font-black text-rose-600 px-2 py-0.5 rounded-md bg-white border border-rose-200">
                  {students.filter((s) => s.classId === classToDelete.id).length} học sinh
                </span>
              </div>
              <div className="pt-2 border-t border-rose-200/60 text-[11px] text-rose-700 font-medium">
                ⚠️ Cảnh báo: Việc xóa lớp sẽ đồng thời xóa toàn bộ danh sách học sinh thuộc lớp này. Thao tác không thể khôi phục.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setClassToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteClass}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xác Nhận Xóa Lớp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {studentToEdit && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                <span>Chỉnh Sửa Thông Tin Học Sinh</span>
              </h3>
              <button
                type="button"
                onClick={() => setStudentToEdit(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mã học sinh / Số báo danh (SBD) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editStudentCode}
                  onChange={(e) => setEditStudentCode(e.target.value)}
                  placeholder="Ví dụ: HS-0901"
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên học sinh <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editStudentName}
                  onChange={(e) => setEditStudentName(e.target.value)}
                  placeholder="Ví dụ: Bùi Gia Bảo"
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Giới tính</label>
                  <div className="flex items-center gap-4 mt-2">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="editGender"
                        checked={editStudentGender === 'Nam'}
                        onChange={() => setEditStudentGender('Nam')}
                      />
                      <span>Nam</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="editGender"
                        checked={editStudentGender === 'Nữ'}
                        onChange={() => setEditStudentGender('Nữ')}
                      />
                      <span>Nữ</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Điểm TB Toán gần nhất
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={editStudentScore}
                    onChange={(e) => setEditStudentScore(e.target.value)}
                    placeholder="8.5"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ngày sinh (DD/MM/YYYY)</label>
                <input
                  type="text"
                  value={editStudentBirthDate}
                  onChange={(e) => setEditStudentBirthDate(e.target.value)}
                  placeholder="12/03/2012"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStudentToEdit(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Lưu Thông Tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import from Excel Modal */}
      {isExcelImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Nhập Danh Sách Học Sinh Từ File Excel
                  </h3>
                  <p className="text-xs text-slate-500">
                    Nhập danh sách học sinh vào <strong className="text-blue-700">{selectedClass.name}</strong> ({selectedClass.grade})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsExcelImportModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick helper banner: Download sample template */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Chưa có file danh sách chuẩn mẫu?</span>
              </div>
              <button
                type="button"
                onClick={handleExportTemplate}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Tải File Excel Mẫu (.xlsx)</span>
              </button>
            </div>

            {/* File Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                excelFile
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : 'border-slate-300 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleExcelFileChange}
                className="hidden"
              />
              <UploadCloud className="w-10 h-10 mx-auto text-blue-600 mb-2" />
              {excelFile ? (
                <div>
                  <p className="font-extrabold text-sm text-emerald-800">{excelFile.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {(excelFile.size / 1024).toFixed(1)} KB • Bấm để chọn file khác
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-bold text-sm text-slate-800">
                    Bấm để tải lên hoặc kéo thả file Excel tại đây
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Hỗ trợ định dạng .xlsx, .xls hoặc .csv (tự động nhận diện cột SBD, Họ tên, Giới tính, Ngày sinh, Điểm TB)
                  </p>
                </div>
              )}
            </div>

            {/* Parsing spinner or error */}
            {isParsingExcel && (
              <div className="flex items-center justify-center gap-2 p-4 text-xs font-semibold text-blue-700 bg-blue-50 rounded-xl">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                <span>Đang phân tích dữ liệu bảng tính Excel...</span>
              </div>
            )}

            {excelError && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{excelError}</span>
              </div>
            )}

            {/* Preview Section */}
            {parsedExcelResult && (
              <div className="space-y-3 flex-1 overflow-hidden flex flex-col min-h-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-800">
                      Xem trước dữ liệu ({parsedExcelResult.validCount}/{parsedExcelResult.totalRows} hợp lệ):
                    </span>
                    {parsedExcelResult.errorsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px]">
                        {parsedExcelResult.errorsCount} dòng thiếu thông tin
                      </span>
                    )}
                  </div>

                  {/* Mode radio */}
                  <div className="flex items-center gap-3 bg-slate-100 p-1 rounded-xl">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-2 py-0.5 rounded-lg cursor-pointer">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === 'append'}
                        onChange={() => setImportMode('append')}
                      />
                      <span>Bổ sung / Cập nhật</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-2 py-0.5 rounded-lg cursor-pointer">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === 'replace'}
                        onChange={() => setImportMode('replace')}
                      />
                      <span>Ghi đè cả lớp</span>
                    </label>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0">
                      <tr>
                        <th className="py-2 px-3">STT</th>
                        <th className="py-2 px-3">Số Báo Danh</th>
                        <th className="py-2 px-3">Họ và Tên</th>
                        <th className="py-2 px-3">Giới tính</th>
                        <th className="py-2 px-3">Ngày sinh</th>
                        <th className="py-2 px-3">Điểm TB</th>
                        <th className="py-2 px-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {parsedExcelResult.students.map((st, idx) => (
                        <tr key={idx} className={st.isValid ? 'hover:bg-slate-50' : 'bg-rose-50/50'}>
                          <td className="py-1.5 px-3 text-slate-400">{idx + 1}</td>
                          <td className="py-1.5 px-3 font-mono font-bold text-blue-700">{st.code}</td>
                          <td className="py-1.5 px-3 font-bold text-slate-900">{st.name}</td>
                          <td className="py-1.5 px-3">{st.gender}</td>
                          <td className="py-1.5 px-3 text-slate-500">{st.birthDate}</td>
                          <td className="py-1.5 px-3 font-bold text-slate-800">
                            {st.avgMathScore !== undefined ? st.avgMathScore : '--'}
                          </td>
                          <td className="py-1.5 px-3">
                            {st.isValid ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                Hợp lệ
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                                {st.errorReason || 'Không hợp lệ'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 mt-auto">
              <button
                type="button"
                onClick={() => setIsExcelImportModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                disabled={!parsedExcelResult || parsedExcelResult.validCount === 0}
                onClick={handleConfirmExcelImport}
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>
                  Xác Nhận Nhập {parsedExcelResult?.validCount || 0} Học Sinh
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
