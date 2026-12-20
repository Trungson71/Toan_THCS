import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Copy, 
  Check, 
  Sparkles, 
  Cloud, 
  Database, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Compass,
  ArrowRight,
  Eye,
  RefreshCw,
  Edit2,
  FileSpreadsheet
} from 'lucide-react';
import { 
  QuestionBankEntry, 
  loadQuestionBank, 
  saveQuestionToBank, 
  deleteQuestionFromBank, 
  seedQuestionBankIfEmpty 
} from '../services/defaultStorage';
import { getChaptersByGrade } from '../data/thcsCurriculum';
import { MathRenderer, cleanOptionText } from './MathRenderer';
import { MathIllustration } from './MathIllustration';
import { MathFormulaToolbar } from './MathFormulaToolbar';
import { QuestionIllustrationModal } from './QuestionIllustrationModal';
import { QuestionIllustration, OnlineExam, Exam } from '../types/exam';

interface QuestionBankViewProps {
  onlineExams: OnlineExam[];
  setOnlineExams: React.Dispatch<React.SetStateAction<OnlineExam[]>>;
  writtenExams: Exam[];
  setWrittenExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  onOpenAiExamGenerator?: () => void;
  onOpenGoogleSheets?: () => void;
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  onlineExams,
  setOnlineExams,
  writtenExams,
  setWrittenExams,
  onOpenAiExamGenerator,
  onOpenGoogleSheets
}) => {
  const [questions, setQuestions] = useState<QuestionBankEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedGrade, setSelectedGrade] = useState<string>('Tất cả');
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<string>('Tất cả');
  const [selectedLevel, setSelectedLevel] = useState<string>('Tất cả');
  const [selectedType, setSelectedType] = useState<string>('Tất cả');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Modal create/edit question
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [promptText, setPromptText] = useState<string>('');
  const [gradeLevel, setGradeLevel] = useState<string>('Lớp 9');
  const [chapter, setChapter] = useState<string>('Chương I: Phương trình và hệ hai phương trình bậc nhất hai ẩn');
  const [lesson, setLesson] = useState<string>('Bài 1: Khái niệm phương trình và hệ hai phương trình bậc nhất hai ẩn');
  const [isCustomChapter, setIsCustomChapter] = useState<boolean>(false);
  const [level, setLevel] = useState<string>('Thông hiểu');
  const [qType, setQType] = useState<'trac_nghiem' | 'tu_luan'>('trac_nghiem');
  const [points, setPoints] = useState<number>(1.0);
  const [options, setOptions] = useState<Array<{ label: string; text: string }>>([
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' },
  ]);
  const [correctOptionIndex, setCorrectOptionIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState<string>('');
  const [illustration, setIllustration] = useState<QuestionIllustration | undefined>(undefined);
  const [isIllustrationModalOpen, setIsIllustrationModalOpen] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Target exam to insert
  const [insertModalQuestion, setInsertModalQuestion] = useState<QuestionBankEntry | null>(null);
  const [selectedOnlineExamId, setSelectedOnlineExamId] = useState<string>(onlineExams[0]?.id || '');

  // Load questions on mount
  useEffect(() => {
    loadData();
  }, [selectedGrade]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await seedQuestionBankIfEmpty();
      if (selectedGrade !== 'Tất cả') {
        const filtered = await loadQuestionBank(selectedGrade);
        setQuestions(filtered.length > 0 ? filtered : data.filter(q => q.gradeLevel === selectedGrade));
      } else {
        setQuestions(data);
      }
    } catch (err) {
      console.error('Error loading question bank:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleOpenCreateModal = () => {
    const targetGrade = (selectedGrade !== 'Tất cả' ? selectedGrade : 'Lớp 9') as 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
    const chaps = getChaptersByGrade(targetGrade);
    setEditingId(null);
    setPromptText('');
    setGradeLevel(targetGrade);
    setChapter(chaps[0]?.title || 'Chương I: Phương trình và hệ hai phương trình bậc nhất hai ẩn');
    setLesson(chaps[0]?.lessons[0]?.name || 'Bài 1: Khái niệm phương trình và hệ hai phương trình bậc nhất hai ẩn');
    setIsCustomChapter(false);
    setLevel('Thông hiểu');
    setQType('trac_nghiem');
    setPoints(1.0);
    setOptions([
      { label: 'A', text: '' },
      { label: 'B', text: '' },
      { label: 'C', text: '' },
      { label: 'D', text: '' },
    ]);
    setCorrectOptionIndex(0);
    setExplanation('');
    setIllustration(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (q: QuestionBankEntry) => {
    const qGrade = (q.gradeLevel || 'Lớp 9') as 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
    const chaps = getChaptersByGrade(qGrade);
    const isStandardChap = chaps.some(c => c.title === q.chapter);

    setEditingId(q.id);
    setPromptText(q.prompt);
    setGradeLevel(q.gradeLevel || 'Lớp 9');
    setChapter(q.chapter || chaps[0]?.title || '');
    setLesson(q.lesson || chaps[0]?.lessons[0]?.name || '');
    setIsCustomChapter(!isStandardChap);
    setLevel(q.level || 'Thông hiểu');
    setQType(q.type || 'trac_nghiem');
    setPoints(q.points || 1.0);
    setOptions(q.options || [
      { label: 'A', text: '' },
      { label: 'B', text: '' },
      { label: 'C', text: '' },
      { label: 'D', text: '' },
    ]);
    setCorrectOptionIndex(q.correctOptionIndex ?? 0);
    setExplanation(q.explanation || '');
    setIllustration(q.illustration);
    setIsModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;

    setIsSaving(true);
    const newEntry: QuestionBankEntry = {
      id: editingId || `qb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      gradeLevel,
      chapter,
      lesson,
      prompt: promptText,
      points,
      level,
      type: qType,
      options: qType === 'trac_nghiem' ? options : undefined,
      correctOptionIndex: qType === 'trac_nghiem' ? correctOptionIndex : undefined,
      explanation: explanation || undefined,
      illustration,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveQuestionToBank(newEntry);
      setQuestions((prev) => {
        const idx = prev.findIndex((q) => q.id === newEntry.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = newEntry;
          return updated;
        }
        return [newEntry, ...prev];
      });
      setIsModalOpen(false);
      showToast('Đã lưu câu hỏi thành công vào Ngân hàng lưu trữ mặc định!');
    } catch (err) {
      console.error('Save question failed:', err);
      showToast('Không thể lưu câu hỏi. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi Ngân hàng câu hỏi?')) return;
    try {
      await deleteQuestionFromBank(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      showToast('Đã xóa câu hỏi khỏi Ngân hàng lưu trữ mặc định.');
    } catch (err) {
      console.error('Delete failed:', err);
      showToast('Lỗi khi xóa câu hỏi.');
    }
  };

  const handleInsertToOnlineExam = (q: QuestionBankEntry) => {
    if (!selectedOnlineExamId) return;
    setOnlineExams((prev) =>
      prev.map((exam) => {
        if (exam.id === selectedOnlineExamId) {
          const formattedOptions = (q.options || [
            { label: 'A', text: '' },
            { label: 'B', text: '' },
            { label: 'C', text: '' },
            { label: 'D', text: '' },
          ]).map((opt, i) => ({
            id: `opt-${['a', 'b', 'c', 'd'][i] || i}`,
            label: opt.label,
            text: opt.text,
          }));

          const newQ = {
            id: `oq-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
            examId: exam.id,
            orderIndex: exam.questions.length + 1,
            prompt: q.prompt,
            points: q.points || 1.0,
            options: formattedOptions,
            correctOptionId: q.options ? `opt-${['a', 'b', 'c', 'd'][q.correctOptionIndex || 0]}` : undefined,
            illustration: q.illustration,
          };
          return {
            ...exam,
            questions: [...exam.questions, newQ],
          };
        }
        return exam;
      })
    );
    setInsertModalQuestion(null);
    showToast(`Đã thêm câu hỏi vào đề thi trực tuyến!`);
  };

  // Filtered questions
  const filteredQuestions = questions.filter((q) => {
    if (selectedGrade !== 'Tất cả' && q.gradeLevel !== selectedGrade) return false;
    if (selectedChapterFilter !== 'Tất cả' && q.chapter && !q.chapter.toLowerCase().includes(selectedChapterFilter.toLowerCase())) return false;
    if (selectedLevel !== 'Tất cả' && q.level !== selectedLevel) return false;
    if (selectedType !== 'Tất cả' && q.type !== selectedType) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchPrompt = q.prompt.toLowerCase().includes(query);
      const matchChapter = q.chapter?.toLowerCase().includes(query);
      const matchLesson = q.lesson?.toLowerCase().includes(query);
      return matchPrompt || matchChapter || matchLesson;
    }
    return true;
  });

  const gradeChapters = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].includes(selectedGrade)
    ? getChaptersByGrade(selectedGrade as 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9')
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Feedback */}
      {feedbackMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-blue-100 text-xs font-semibold">
                <Database className="w-3.5 h-3.5 text-blue-200" />
                <span>Lưu Trữ Mặc Định Tự Động</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-xs">
                SGK Kết Nối Tri Thức Với Cuộc Sống
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ngân Hàng Câu Hỏi Toán THCS (Lớp 6 - 9)
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              Biên soạn chuẩn theo bộ sách giáo khoa <strong>"Kết nối tri thức với cuộc sống"</strong> của Nhà xuất bản Giáo dục Việt Nam (Chương trình GDPT 2018 mới nhất). Phân loại chính xác theo từng Khối lớp, Chương học và Bài học trọng tâm. Hỗ trợ đầy đủ công thức toán học KaTeX và hình vẽ trực quan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-800 hover:bg-blue-50 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Soạn Câu Hỏi Mới</span>
            </button>

            {onOpenAiExamGenerator && (
              <button
                onClick={onOpenAiExamGenerator}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500/80 hover:bg-indigo-500 text-white border border-indigo-300/40 rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Sinh Đề Bằng AI</span>
              </button>
            )}

            {onOpenGoogleSheets && (
              <button
                onClick={onOpenGoogleSheets}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
                title="Đồng bộ ngân hàng câu hỏi lên Google Sheets"
              >
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>Google Sheets</span>
              </button>
            )}

            <button
              onClick={loadData}
              title="Làm mới danh sách câu hỏi"
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm nội dung câu hỏi, chương, bài toán..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
            />
          </div>

          {/* Grade Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['Tất cả', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].map((g) => (
              <button
                key={g}
                onClick={() => {
                  setSelectedGrade(g);
                  setSelectedChapterFilter('Tất cả');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedGrade === g
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Chapter Filter by KNTT */}
        {gradeChapters.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="font-bold text-slate-700 shrink-0 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Chương SGK Kết Nối Tri Thức ({gradeChapters.length} chương):</span>
            </span>
            <select
              value={selectedChapterFilter}
              onChange={(e) => setSelectedChapterFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 max-w-full sm:max-w-xl"
            >
              <option value="Tất cả">Tất cả các chương của {selectedGrade}</option>
              {gradeChapters.map((c) => (
                <option key={c.id} value={c.title}>
                  [{c.domain}] {c.title} (HK{c.semester})
                </option>
              ))}
            </select>
            {selectedChapterFilter !== 'Tất cả' && (
              <button
                onClick={() => setSelectedChapterFilter('Tất cả')}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold underline cursor-pointer"
              >
                Bỏ lọc chương
              </button>
            )}
          </div>
        )}

        {/* Level and Type Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500">Mức độ:</span>
            {['Tất cả', 'Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-indigo-100 text-indigo-800 font-bold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500">Dạng:</span>
            {['Tất cả', 'trac_nghiem', 'tu_luan'].map((tp) => (
              <button
                key={tp}
                onClick={() => setSelectedType(tp)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedType === tp
                    ? 'bg-blue-100 text-blue-800 font-bold'
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                {tp === 'Tất cả' ? 'Tất cả' : tp === 'trac_nghiem' ? 'Trắc nghiệm' : 'Tự luận'}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-medium text-slate-400 ml-auto">
            Hiển thị <strong>{filteredQuestions.length}</strong> câu hỏi
          </span>
        </div>
      </div>

      {/* Questions Grid */}
      {isLoading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Đang tải ngân hàng câu hỏi...</p>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">Chưa tìm thấy câu hỏi phù hợp với bộ lọc</p>
          <p className="text-xs text-slate-400">Bạn có thể tạo câu hỏi mới hoặc sử dụng AI để tạo ngân hàng câu hỏi</p>
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Soạn câu hỏi ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
            >
              {/* Question Meta Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {q.gradeLevel}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {q.level}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {q.type === 'trac_nghiem' ? 'Trắc nghiệm' : 'Tự luận'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(q)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Chỉnh sửa câu hỏi này"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setInsertModalQuestion(q)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                      title="Chèn câu hỏi này vào đề thi online"
                    >
                      <ArrowRight className="w-3 h-3" />
                      <span>Đưa vào đề</span>
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Xóa câu hỏi khỏi ngân hàng"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-900 border border-amber-200/80 font-bold">
                    SGK KNTT
                  </span>
                  <span>{q.chapter}</span>
                  {q.lesson && <span>• {q.lesson}</span>}
                </div>

                {/* Question Prompt with MathRenderer */}
                <div className="font-semibold text-slate-900 text-sm leading-relaxed pt-1">
                  <MathRenderer content={q.prompt} />
                </div>

                {/* Mathematical Illustration / Graph / Geometry */}
                {(q.illustration || q.imageUrl) && (
                  <div className="my-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                    <MathIllustration
                      illustration={q.illustration}
                      imageUrl={q.imageUrl}
                      maxHeight={180}
                    />
                  </div>
                )}

                {/* Options if Trắc nghiệm */}
                {q.type === 'trac_nghiem' && q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = q.correctOptionIndex === oIdx;
                      return (
                        <div
                          key={opt.label}
                          className={`p-2 rounded-xl text-xs flex items-start gap-1.5 border ${
                            isCorrect
                              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-medium'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <strong className={isCorrect ? 'text-emerald-700 font-extrabold shrink-0' : 'text-slate-500 shrink-0'}>
                            {opt.label}.
                          </strong>
                          <span className="flex-1 min-w-0 overflow-x-auto">
                            <MathRenderer content={cleanOptionText(opt.text, opt.label)} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Explanation */}
                {q.explanation && (
                  <div className="mt-2 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
                    <strong className="font-bold block text-amber-950 mb-0.5">Lời giải / Hướng dẫn:</strong>
                    <MathRenderer content={q.explanation} />
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Database className="w-3 h-3 text-slate-400" />
                  ID: <code className="font-mono text-[10px]">{q.id}</code>
                </span>
                <span className="font-bold text-slate-600">{q.points} điểm</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Insert to Exam */}
      {insertModalQuestion && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-extrabold text-base text-slate-900">
              Đưa Câu Hỏi Vào Đề Thi Online
            </h3>
            <p className="text-xs text-slate-500">
              Chọn đề thi trắc nghiệm trực tuyến để thêm câu hỏi này:
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Đề thi mục tiêu:</label>
              <select
                value={selectedOnlineExamId}
                onChange={(e) => setSelectedOnlineExamId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                {onlineExams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title} ({exam.className} - {exam.questions.length} câu)
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="font-bold text-slate-800 block mb-1">Nội dung câu hỏi:</span>
              <MathRenderer content={insertModalQuestion.prompt} />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setInsertModalQuestion(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={() => handleInsertToOnlineExam(insertModalQuestion)}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Xác nhận thêm vào đề
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create/Edit Question */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-base text-slate-900">
                  {editingId ? 'Chỉnh Sửa Câu Hỏi' : 'Soạn Câu Hỏi Mới Vào Ngân Hàng Mặc Định'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              {/* Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Khối lớp:</label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Lớp 6">Lớp 6</option>
                    <option value="Lớp 7">Lớp 7</option>
                    <option value="Lớp 8">Lớp 8</option>
                    <option value="Lớp 9">Lớp 9</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Mức độ:</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Nhận biết">Nhận biết</option>
                    <option value="Thông hiểu">Thông hiểu</option>
                    <option value="Vận dụng">Vận dụng</option>
                    <option value="Vận dụng cao">Vận dụng cao</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Dạng câu hỏi:</label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as any)}
                    className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="trac_nghiem">Trắc nghiệm 4 phương án</option>
                    <option value="tu_luan">Tự luận / Từng bước</option>
                  </select>
                </div>
              </div>

              {/* Chapter & Lesson tied to KNTT */}
              {(() => {
                const targetGrade = (['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'].includes(gradeLevel) ? gradeLevel : 'Lớp 9') as 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
                const modalChaps = getChaptersByGrade(targetGrade);
                const currentChapObj = modalChaps.find(c => c.title === chapter) || modalChaps[0];
                const currentLessonObj = currentChapObj?.lessons.find(l => l.name === lesson) || currentChapObj?.lessons[0];

                return (
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                        <span>Chương & Bài học SGK "Kết nối tri thức với cuộc sống" ({gradeLevel}):</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsCustomChapter(!isCustomChapter)}
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                      >
                        {isCustomChapter ? 'Chọn từ danh mục SGK KNTT' : 'Tự nhập chương/bài khác'}
                      </button>
                    </div>

                    {!isCustomChapter ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">
                            Chương học ({modalChaps.length} chương):
                          </label>
                          <select
                            value={chapter}
                            onChange={(e) => {
                              const newChapTitle = e.target.value;
                              setChapter(newChapTitle);
                              const found = modalChaps.find(c => c.title === newChapTitle);
                              if (found && found.lessons.length > 0) {
                                setLesson(found.lessons[0].name);
                              }
                            }}
                            className="w-full p-2 text-xs bg-white border border-slate-300 rounded-xl font-medium focus:border-blue-500"
                          >
                            {modalChaps.map(c => (
                              <option key={c.id} value={c.title}>
                                [{c.domain}] {c.title} (HK{c.semester})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">
                            Bài học trong chương:
                          </label>
                          <select
                            value={lesson}
                            onChange={(e) => setLesson(e.target.value)}
                            className="w-full p-2 text-xs bg-white border border-slate-300 rounded-xl font-medium focus:border-blue-500"
                          >
                            {currentChapObj?.lessons.map(l => (
                              <option key={l.id} value={l.name}>
                                {l.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Chương / Chuyên đề:</label>
                          <input
                            type="text"
                            value={chapter}
                            onChange={(e) => setChapter(e.target.value)}
                            placeholder="VD: Chương I: Căn bậc hai và căn bậc ba"
                            className="w-full p-2 text-xs bg-white border border-slate-300 rounded-xl font-medium"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Bài học:</label>
                          <input
                            type="text"
                            value={lesson}
                            onChange={(e) => setLesson(e.target.value)}
                            placeholder="VD: Bài 7: Căn bậc hai và căn thức bậc hai"
                            className="w-full p-2 text-xs bg-white border border-slate-300 rounded-xl font-medium"
                          />
                        </div>
                      </div>
                    )}

                    {!isCustomChapter && currentLessonObj && (
                      <div className="text-[11px] text-blue-900 bg-blue-100/60 p-2 rounded-lg leading-relaxed">
                        <strong className="font-bold">Khái niệm cốt lõi (SGK KNTT):</strong> {currentLessonObj.keyConcepts.join(' • ')}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Math Formula Toolbar for Question Prompt */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Nội dung câu hỏi (Hỗ trợ LaTeX công thức toán $...$):
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsIllustrationModalOpen(true)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{illustration ? 'Sửa Đồ thị / Hình vẽ' : '+ Thêm Đồ thị / Hình vẽ'}</span>
                  </button>
                </div>

                <MathFormulaToolbar
                  onInsert={(snippet) => setPromptText((prev) => prev + snippet)}
                />

                <textarea
                  rows={3}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi. Ví dụ: Cho phương trình $x^2 - 4x + 3 = 0$, nghiệm của phương trình là..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono text-slate-800"
                  required
                />

                {/* Live Preview */}
                {promptText && (
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs">
                    <span className="text-[10px] uppercase font-bold text-blue-700 block mb-1">
                      Xem trước công thức hiển thị:
                    </span>
                    <MathRenderer content={promptText} />
                  </div>
                )}
              </div>

              {/* Illustration Preview if attached */}
              {illustration && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Đồ thị / Hình vẽ đính kèm:</span>
                    <button
                      type="button"
                      onClick={() => setIllustration(undefined)}
                      className="text-xs text-rose-600 hover:underline cursor-pointer"
                    >
                      Gỡ bỏ
                    </button>
                  </div>
                  <MathIllustration illustration={illustration} maxHeight={160} />
                </div>
              )}

              {/* Multiple Choice Options */}
              {qType === 'trac_nghiem' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-800 block">
                    Các phương án A, B, C, D (Chọn nút tròn để đặt đáp án đúng):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {options.map((opt, idx) => (
                      <div key={opt.label} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              name="qb_correct_opt"
                              checked={correctOptionIndex === idx}
                              onChange={() => setCorrectOptionIndex(idx)}
                              className="text-emerald-600 focus:ring-emerald-500"
                            />
                            <span className="font-extrabold text-xs text-blue-800">Phương án {opt.label}</span>
                          </label>
                          {correctOptionIndex === idx && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-sm">
                              Đáp án đúng
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => {
                            const updated = [...options];
                            updated[idx].text = e.target.value;
                            setOptions(updated);
                          }}
                          placeholder={`Nội dung ${opt.label} (hỗ trợ $...$)`}
                          className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg font-mono"
                        />
                        {opt.text && (
                          <div className="text-[11px] text-slate-700 pt-0.5">
                            <MathRenderer content={opt.text} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Explanation */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-800 block">
                  Lời giải chi tiết / Hướng dẫn:
                </label>
                <textarea
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Nhập lời giải hoặc căn cứ chấm điểm..."
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Đang lưu vào bộ nhớ...' : 'Lưu Câu Hỏi Vào Bộ Nhớ Mặc Định'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Illustration Builder Modal */}
      <QuestionIllustrationModal
        isOpen={isIllustrationModalOpen}
        currentIllustration={illustration}
        onSave={(newIll, newImg) => {
          setIllustration(newIll);
          setIsIllustrationModalOpen(false);
        }}
        onClose={() => setIsIllustrationModalOpen(false)}
      />
    </div>
  );
};
