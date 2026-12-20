import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Plus, 
  Trash2, 
  Clock, 
  Award, 
  CheckCircle2, 
  Sparkles, 
  HelpCircle, 
  BookOpen, 
  ArrowUp, 
  ArrowDown, 
  Eye, 
  AlertCircle,
  Settings2,
  Copy,
  ChevronRight
} from 'lucide-react';
import { 
  TeacherMission, 
  TeacherMissionQuestion, 
  MissionQuestionType, 
  QuizOptionItem,
  MatchingPairItem,
  SequenceStepItem
} from '../types/interactiveMission';
import { GradeLevel } from '../data/interactiveMathData';
import { MathRenderer } from './MathRenderer';

interface TeacherMissionEditorModalProps {
  mission: TeacherMission;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedMission: TeacherMission) => void;
}

export const TeacherMissionEditorModal: React.FC<TeacherMissionEditorModalProps> = ({
  mission,
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<TeacherMission>({ ...mission });
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'questions' | 'rules'>('questions');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentQ = formData.questions[activeQuestionIdx] || formData.questions[0];

  // Helper to update root mission field
  const updateMissionField = <K extends keyof TeacherMission>(field: K, value: TeacherMission[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Helper to update mission rules
  const updateRulesField = <K extends keyof TeacherMission['rules']>(field: K, value: TeacherMission['rules'][K]) => {
    setFormData(prev => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: value
      }
    }));
  };

  // Helper to update question field
  const updateCurrentQuestion = (updates: Partial<TeacherMissionQuestion>) => {
    setFormData(prev => {
      const qs = [...prev.questions];
      if (qs[activeQuestionIdx]) {
        qs[activeQuestionIdx] = { ...qs[activeQuestionIdx], ...updates };
      }
      // Re-calculate total points
      const totalPts = qs.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
      return { ...prev, questions: qs, totalPoints: Number(totalPts.toFixed(1)) };
    });
  };

  // Add a new question
  const handleAddQuestion = (type: MissionQuestionType) => {
    const newId = `q-custom-${Date.now()}`;
    let newQ: TeacherMissionQuestion;

    if (type === 'speed_quiz') {
      newQ = {
        id: newId,
        type: 'speed_quiz',
        prompt: 'Đề bài câu hỏi mới (ví dụ: Cho tam giác vuông... $a^2 + b^2 = c^2$)',
        points: 2.5,
        timeLimitSecs: 45,
        options: [
          { id: 'opt-1', text: 'Đáp án A (Đúng)', isCorrect: true },
          { id: 'opt-2', text: 'Đáp án B', isCorrect: false },
          { id: 'opt-3', text: 'Đáp án C', isCorrect: false },
          { id: 'opt-4', text: 'Đáp án D', isCorrect: false },
        ],
        explanation: 'Giải thích chi tiết các bước tính toán theo chuẩn SGK Kết nối tri thức.',
        textbookRef: `SGK Toán ${formData.gradeLevel.replace('Lớp ', '')} - Chương I`,
      };
    } else if (type === 'matching') {
      newQ = {
        id: newId,
        type: 'matching',
        prompt: 'Ghép nối khái niệm và công thức tương ứng:',
        points: 2.5,
        pairs: [
          { id: 'p-1', concept: 'Khái niệm 1', formula: 'Công thức 1 ($x_1 + x_2 = -b/a$)' },
          { id: 'p-2', concept: 'Khái niệm 2', formula: 'Công thức 2 ($x_1 \\cdot x_2 = c/a$)' },
          { id: 'p-3', concept: 'Khái niệm 3', formula: 'Công thức 3' },
          { id: 'p-4', concept: 'Khái niệm 4', formula: 'Công thức 4' },
        ],
        explanation: 'Ghi nhớ công thức bài học.',
        textbookRef: `SGK Toán ${formData.gradeLevel.replace('Lớp ', '')}`,
      };
    } else {
      newQ = {
        id: newId,
        type: 'sequence',
        prompt: 'Sắp xếp quy trình giải toán theo đúng thứ tự chuẩn:',
        points: 2.5,
        steps: [
          { id: 'st-1', correctOrder: 1, content: 'Bước 1: Chọn ẩn và đặt điều kiện thích hợp.' },
          { id: 'st-2', correctOrder: 2, content: 'Bước 2: Biểu diễn đại lượng chưa biết qua ẩn.' },
          { id: 'st-3', correctOrder: 3, content: 'Bước 3: Lập phương trình và giải phương trình.' },
          { id: 'st-4', correctOrder: 4, content: 'Bước 4: Kiểm tra điều kiện và kết luận bài toán.' },
        ],
        explanation: 'Quy trình chuẩn các bước.',
        textbookRef: `SGK Toán ${formData.gradeLevel.replace('Lớp ', '')}`,
      };
    }

    setFormData(prev => {
      const qs = [...prev.questions, newQ];
      const totalPts = qs.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
      return { ...prev, questions: qs, totalPoints: Number(totalPts.toFixed(1)) };
    });
    setActiveQuestionIdx(formData.questions.length);
  };

  // Delete a question
  const handleDeleteQuestion = (idx: number) => {
    if (formData.questions.length <= 1) {
      alert('Nhiệm vụ phải có ít nhất 1 câu hỏi/thử thách!');
      return;
    }
    setFormData(prev => {
      const qs = prev.questions.filter((_, i) => i !== idx);
      const totalPts = qs.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
      return { ...prev, questions: qs, totalPoints: Number(totalPts.toFixed(1)) };
    });
    if (activeQuestionIdx >= formData.questions.length - 1) {
      setActiveQuestionIdx(Math.max(0, formData.questions.length - 2));
    }
  };

  // Move question
  const handleMoveQuestion = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= formData.questions.length) return;
    setFormData(prev => {
      const qs = [...prev.questions];
      const temp = qs[idx];
      qs[idx] = qs[target];
      qs[target] = temp;
      return { ...prev, questions: qs };
    });
    setActiveQuestionIdx(target);
  };

  // Math symbol quick insert
  const insertMathSymbol = (sym: string) => {
    if (!currentQ) return;
    updateCurrentQuestion({ prompt: currentQ.prompt + ' ' + sym });
  };

  const handleSave = () => {
    onSave(formData);
    setSaveSuccessMsg('Đã lưu nhiệm vụ và quy tắc thành công!');
    setTimeout(() => {
      setSaveSuccessMsg(null);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 font-black">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Soạn Thảo Nhiệm Vụ & Barem Chấm Điểm Của Giáo Viên
                </h2>
                <span className="text-[11px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  SGK Kết Nối Tri Thức
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Tự do tùy chỉnh đề bài, đáp án đúng, điểm số, thời gian và các quy tắc khảo thí
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu Nhiệm Vụ</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="bg-emerald-500 text-white px-6 py-2 text-xs font-bold text-center flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Tab switch: Danh sách câu hỏi vs Thiết lập quy tắc */}
        <div className="px-6 pt-3 border-b border-slate-100 flex items-center justify-between bg-white text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('questions')}
              className={`pb-3 font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'questions'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Nội Dung Câu Hỏi & Điểm Số ({formData.questions.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`pb-3 font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'rules'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Quy Tắc Làm Bài & Đạt Yêu Cầu</span>
            </button>
          </div>

          <div className="pb-2 text-xs font-bold text-slate-600 flex items-center gap-3">
            <span>Tổng điểm: <strong className="text-emerald-600 text-sm">{formData.totalPoints}đ</strong></span>
            <span>Thời gian: <strong className="text-blue-600">{formData.rules.totalTimeMinutes} phút</strong></span>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
          {activeTab === 'rules' ? (
            /* =========================================================
               TAB: THIẾT LẬP QUY TẮC GIÁO VIÊN
               ========================================================= */
            <div className="max-w-2xl mx-auto space-y-5 bg-white p-6 rounded-2xl border border-slate-200">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                  Thông tin chung nhiệm vụ
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Đặt tên bài tập và liên kết bài học trong SGK Kết Nối Tri Thức Với Cuộc Sống
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tên nhiệm vụ / Bài tập
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => updateMissionField('title', e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold focus:border-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Khối Lớp THCS
                      </label>
                      <select
                        value={formData.gradeLevel}
                        onChange={(e) => updateMissionField('gradeLevel', e.target.value as GradeLevel)}
                        className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-hidden"
                      >
                        <option value="Lớp 6">Lớp 6</option>
                        <option value="Lớp 7">Lớp 7</option>
                        <option value="Lớp 8">Lớp 8</option>
                        <option value="Lớp 9">Lớp 9</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Chương SGK Kết Nối Tri Thức
                      </label>
                      <input
                        type="text"
                        value={formData.chapter}
                        onChange={(e) => updateMissionField('chapter', e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mô tả mục tiêu sư phạm
                    </label>
                    <textarea
                      rows={2}
                      value={formData.description}
                      onChange={(e) => updateMissionField('description', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                  Quy tắc thời gian & Điểm đạt
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Học sinh sẽ làm bài và nộp kết quả đối chiếu đúng theo các quy tắc này
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      Thời gian làm bài toàn nhiệm vụ (Phút):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={formData.rules.totalTimeMinutes}
                        onChange={(e) => updateRulesField('totalTimeMinutes', Number(e.target.value))}
                        className="w-24 px-3 py-1.5 text-sm font-black rounded-lg border border-slate-300 bg-white"
                      />
                      <span className="text-xs text-slate-600 font-semibold">phút</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Khi hết giờ hệ thống sẽ tự động thu bài và chấm điểm.
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      Ngưỡng điểm Đạt Yêu Cầu (%):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={10}
                        max={100}
                        step={5}
                        value={formData.rules.passingScorePercent}
                        onChange={(e) => updateRulesField('passingScorePercent', Number(e.target.value))}
                        className="w-24 px-3 py-1.5 text-sm font-black text-emerald-700 rounded-lg border border-slate-300 bg-white"
                      />
                      <span className="text-xs text-slate-600 font-semibold">% (Tương đương {(formData.totalPoints * formData.rules.passingScorePercent / 100).toFixed(1)}đ)</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Nếu học sinh đạt trên ngưỡng này, hệ thống sẽ cấp chứng nhận Đạt.
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.rules.allowRetry}
                      onChange={(e) => updateRulesField('allowRetry', e.target.checked)}
                      className="rounded-sm text-blue-600 focus:ring-blue-500"
                    />
                    <span>Cho phép học sinh làm lại để cải thiện điểm số</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.rules.showInstantFeedback}
                      onChange={(e) => updateRulesField('showInstantFeedback', e.target.checked)}
                      className="rounded-sm text-blue-600 focus:ring-blue-500"
                    />
                    <span>Hiển thị lời giải và đối chiếu SGK chi tiết ngay sau khi nộp bài</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.rules.shuffleQuestions}
                      onChange={(e) => updateRulesField('shuffleQuestions', e.target.checked)}
                      className="rounded-sm text-blue-600 focus:ring-blue-500"
                    />
                    <span>Đảo ngẫu nhiên thứ tự các câu hỏi khi học sinh vào làm</span>
                  </label>
                </div>
              </div>
            </div>
          ) : (
            /* =========================================================
               TAB: NỘI DUNG CÂU HỎI & BẢNG ĐIỂM
               ========================================================= */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Question Sidebar */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700 uppercase">
                    Danh Sách Câu Hỏi ({formData.questions.length})
                  </span>
                  
                  {/* Dropdown Add */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleAddQuestion('speed_quiz')}
                      className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[11px] font-bold cursor-pointer"
                      title="Thêm trắc nghiệm tốc độ"
                    >
                      + Trắc nghiệm
                    </button>
                    <button
                      onClick={() => handleAddQuestion('matching')}
                      className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-[11px] font-bold cursor-pointer"
                      title="Thêm ghép đôi"
                    >
                      + Ghép nối
                    </button>
                    <button
                      onClick={() => handleAddQuestion('sequence')}
                      className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-bold cursor-pointer"
                      title="Thêm sắp xếp bước giải"
                    >
                      + Sắp xếp
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
                  {formData.questions.map((q, idx) => {
                    const isActive = idx === activeQuestionIdx;
                    return (
                      <div
                        key={q.id || idx}
                        onClick={() => setActiveQuestionIdx(idx)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                          isActive
                            ? 'bg-blue-50/80 border-blue-400 text-blue-950 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                            isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {idx + 1}
                          </span>
                          <div className="truncate">
                            <span className="font-extrabold truncate block">
                              {q.type === 'speed_quiz' ? 'Trắc nghiệm' : q.type === 'matching' ? 'Ghép nối' : 'Sắp xếp bước'}
                            </span>
                            <span className="text-[10px] text-slate-400 truncate block">
                              {q.prompt.replace(/\$/g, '')}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="font-bold text-emerald-700 text-[11px] bg-emerald-50 px-1.5 py-0.5 rounded-md">
                            {q.points}đ
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveQuestion(idx, -1);
                            }}
                            disabled={idx === 0}
                            className="p-1 hover:bg-slate-100 rounded-sm disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3 text-slate-500" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveQuestion(idx, 1);
                            }}
                            disabled={idx === formData.questions.length - 1}
                            className="p-1 hover:bg-slate-100 rounded-sm disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3 text-slate-500" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuestion(idx);
                            }}
                            className="p-1 hover:bg-rose-50 text-rose-500 rounded-sm cursor-pointer"
                            title="Xoá câu hỏi"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Question Detail Editor */}
              {currentQ && (
                <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                  {/* Top Bar of current question */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-blue-700 bg-blue-100/60 px-2.5 py-1 rounded-lg">
                        Câu {activeQuestionIdx + 1} / {formData.questions.length}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Loại: {currentQ.type === 'speed_quiz' ? 'Trắc nghiệm tốc độ' : currentQ.type === 'matching' ? 'Ghép cặp khái niệm' : 'Sắp xếp bước giải'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <label className="text-xs font-bold text-slate-600">Điểm số:</label>
                        <input
                          type="number"
                          step={0.5}
                          min={0.5}
                          max={10}
                          value={currentQ.points}
                          onChange={(e) => updateCurrentQuestion({ points: Number(e.target.value) })}
                          className="w-16 px-2 py-1 text-xs font-black text-emerald-700 rounded-lg border border-slate-300 text-center"
                        />
                        <span className="text-xs text-slate-500">đ</span>
                      </div>

                      {currentQ.type === 'speed_quiz' && (
                        <div className="flex items-center gap-1.5">
                          <label className="text-xs font-bold text-slate-600">Giây:</label>
                          <input
                            type="number"
                            step={5}
                            min={10}
                            max={300}
                            value={currentQ.timeLimitSecs || 30}
                            onChange={(e) => updateCurrentQuestion({ timeLimitSecs: Number(e.target.value) })}
                            className="w-16 px-2 py-1 text-xs font-black text-rose-700 rounded-lg border border-slate-300 text-center"
                          />
                          <span className="text-xs text-slate-500">s</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Math Symbols Toolbar */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700">
                        Đề bài câu hỏi (Hỗ trợ công thức LaTeX $...$):
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {['\\sqrt{x}', 'x^2', '\\Delta', '\\frac{a}{b}', '\\le', '\\ge', '\\pi', '\\alpha', '\\beta'].map(sym => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => insertMathSymbol(`$${sym}$`)}
                            className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded border border-slate-200 cursor-pointer"
                          >
                            ${sym}$
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={currentQ.prompt}
                      onChange={(e) => updateCurrentQuestion({ prompt: e.target.value })}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-medium focus:border-blue-500 focus:outline-hidden"
                      placeholder="Nhập nội dung câu hỏi toán..."
                    />

                    {/* Live Formula Preview */}
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Xem trước công thức (KaTeX Live):</span>
                      <MathRenderer content={currentQ.prompt || 'Chưa có nội dung đề bài'} />
                    </div>
                  </div>

                  {/* Options Editor (Speed Quiz) */}
                  {currentQ.type === 'speed_quiz' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Phương án lựa chọn (Chọn nút tròn để đánh dấu đáp án ĐÚNG):
                        </label>
                      </div>

                      <div className="space-y-2">
                        {currentQ.options?.map((opt, oIdx) => (
                          <div
                            key={opt.id || oIdx}
                            className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors ${
                              opt.isCorrect
                                ? 'bg-emerald-50/80 border-emerald-400 text-emerald-950'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`correct-opt-${currentQ.id}`}
                              checked={opt.isCorrect}
                              onChange={() => {
                                const newOpts = currentQ.options?.map((o, i) => ({
                                  ...o,
                                  isCorrect: i === oIdx,
                                }));
                                updateCurrentQuestion({ options: newOpts });
                              }}
                              className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                            />
                            <span className="text-xs font-extrabold text-slate-500 w-5">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) => {
                                const newOpts = [...(currentQ.options || [])];
                                newOpts[oIdx] = { ...newOpts[oIdx], text: e.target.value };
                                updateCurrentQuestion({ options: newOpts });
                              }}
                              className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white font-medium"
                              placeholder={`Phương án ${String.fromCharCode(65 + oIdx)}...`}
                            />
                            {opt.isCorrect && (
                              <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                                Đáp Án Đúng
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Pairs Editor */}
                  {currentQ.type === 'matching' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Các cặp ghép đôi (Khái niệm ↔ Công thức tương ứng):
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const newPairs = [
                              ...(currentQ.pairs || []),
                              { id: `p-${Date.now()}`, concept: 'Khái niệm mới', formula: 'Công thức mới' },
                            ];
                            updateCurrentQuestion({ pairs: newPairs });
                          }}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          + Thêm cặp ghép
                        </button>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {currentQ.pairs?.map((pair, pIdx) => (
                          <div key={pair.id || pIdx} className="grid grid-cols-2 gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                            <div>
                              <span className="text-[10px] font-bold text-slate-500 block mb-0.5">Khái niệm {pIdx + 1}:</span>
                              <input
                                type="text"
                                value={pair.concept}
                                onChange={(e) => {
                                  const n = [...(currentQ.pairs || [])];
                                  n[pIdx] = { ...n[pIdx], concept: e.target.value };
                                  updateCurrentQuestion({ pairs: n });
                                }}
                                className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white"
                              />
                            </div>
                            <div className="relative">
                              <span className="text-[10px] font-bold text-slate-500 block mb-0.5">Công thức tương ứng:</span>
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={pair.formula}
                                  onChange={(e) => {
                                    const n = [...(currentQ.pairs || [])];
                                    n[pIdx] = { ...n[pIdx], formula: e.target.value };
                                    updateCurrentQuestion({ pairs: n });
                                  }}
                                  className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white"
                                />
                                {currentQ.pairs && currentQ.pairs.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const n = currentQ.pairs!.filter((_, i) => i !== pIdx);
                                      updateCurrentQuestion({ pairs: n });
                                    }}
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sequence Steps Editor */}
                  {currentQ.type === 'sequence' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Thứ tự các bước giải chuẩn (Học sinh sẽ cần kéo thả sắp xếp lại):
                        </label>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {currentQ.steps?.map((st, sIdx) => (
                          <div key={st.id || sIdx} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                              {sIdx + 1}
                            </span>
                            <input
                              type="text"
                              value={st.content}
                              onChange={(e) => {
                                const n = [...(currentQ.steps || [])];
                                n[sIdx] = { ...n[sIdx], content: e.target.value };
                                updateCurrentQuestion({ steps: n });
                              }}
                              className="flex-1 px-2.5 py-1 text-xs rounded border border-slate-200 bg-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Explanation & SGK Ref */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Giải thích sư phạm / Barem chấm:
                      </label>
                      <textarea
                        rows={2}
                        value={currentQ.explanation || ''}
                        onChange={(e) => updateCurrentQuestion({ explanation: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-hidden"
                        placeholder="Giải thích từng bước..."
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Bài học tham chiếu SGK Kết Nối Tri Thức:
                      </label>
                      <input
                        type="text"
                        value={currentQ.textbookRef || ''}
                        onChange={(e) => updateCurrentQuestion({ textbookRef: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-hidden"
                        placeholder="VD: SGK Toán 9 Tập 1 - Bài 7 (Trang 48)"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between bg-white">
          <span className="text-xs text-slate-500">
            Mọi chỉnh sửa của giáo viên sẽ được áp dụng trực tiếp ngay vào phiên làm bài của học sinh.
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu & Cập Nhật Nhiệm Vụ</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
