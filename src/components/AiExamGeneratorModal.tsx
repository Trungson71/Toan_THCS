import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  X, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Download, 
  Check, 
  ArrowRight, 
  RefreshCw,
  Zap,
  ListOrdered,
  FileCheck,
  Calendar,
  CheckSquare,
  Square,
  GraduationCap
} from 'lucide-react';
import { 
  THCS_CURRICULUM, 
  EXAM_MATRIX_PRESETS, 
  GradeCurriculum, 
  ChapterItem, 
  LessonItem,
  getChaptersByGradeAndSemester,
  getSemesterSummary
} from '../data/thcsCurriculum';
import { 
  generateAiExam, 
  GeneratedExamResponse, 
  GenerateExamParams,
  ExamScope
} from '../services/aiExamService';
import { MathRenderer } from './MathRenderer';
import { MathIllustration } from './MathIllustration';

interface AiExamGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGradeLevel?: 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
  initialExamType?: 'trac_nghiem' | 'tu_luan' | 'ket_hop';
  initialScope?: ExamScope;
  onApplyToOnlineExam?: (exam: GeneratedExamResponse) => void;
  onApplyToWrittenExam?: (exam: GeneratedExamResponse) => void;
}

export const AiExamGeneratorModal: React.FC<AiExamGeneratorModalProps> = ({
  isOpen,
  onClose,
  initialGradeLevel = 'Lớp 9',
  initialExamType = 'trac_nghiem',
  initialScope = 'lesson',
  onApplyToOnlineExam,
  onApplyToWrittenExam,
}) => {
  // Curriculum Selection State
  const [gradeLevel, setGradeLevel] = useState<'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9'>(initialGradeLevel);
  const [examScope, setExamScope] = useState<ExamScope>(initialScope);
  const [examType, setExamType] = useState<'trac_nghiem' | 'tu_luan' | 'ket_hop'>(initialExamType);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [selectedSemesterChapterIds, setSelectedSemesterChapterIds] = useState<string[]>([]);
  const [customTopic] = useState('');

  // Exam Matrix & Configuration
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [totalQuestions, setTotalQuestions] = useState<number>(10);
  const [nhanBiet, setNhanBiet] = useState<number>(40);
  const [thongHieu, setThongHieu] = useState<number>(30);
  const [vanDung, setVanDung] = useState<number>(20);
  const [vanDungCao, setVanDungCao] = useState<number>(10);
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Generation & Results State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(1);
  const [generatedExam, setGeneratedExam] = useState<GeneratedExamResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<'questions' | 'rubric'>('questions');

  const isSemesterReview = examScope === 'review_hk1' || examScope === 'review_hk2';
  const activeSemester: 1 | 2 | undefined =
    examScope === 'review_hk1' ? 1 : examScope === 'review_hk2' ? 2 : undefined;

  // Sync props when opening
  useEffect(() => {
    if (isOpen) {
      setGradeLevel(initialGradeLevel);
      setExamScope(initialScope);
      setExamType(initialExamType);
      setErrorMsg(null);

      if (initialScope === 'review_hk1' || initialScope === 'review_hk2') {
        setDurationMinutes(90);
        setTotalQuestions(initialExamType === 'trac_nghiem' ? 20 : initialExamType === 'tu_luan' ? 5 : 16);
        setNhanBiet(30);
        setThongHieu(40);
        setVanDung(20);
        setVanDungCao(10);
      } else if (initialExamType === 'trac_nghiem') {
        setDurationMinutes(15);
        setTotalQuestions(10);
        setNhanBiet(40);
        setThongHieu(40);
        setVanDung(20);
        setVanDungCao(0);
      } else if (initialExamType === 'tu_luan') {
        setDurationMinutes(45);
        setTotalQuestions(4);
        setNhanBiet(20);
        setThongHieu(30);
        setVanDung(35);
        setVanDungCao(15);
      } else {
        setDurationMinutes(45);
        setTotalQuestions(14);
        setNhanBiet(30);
        setThongHieu(40);
        setVanDung(20);
        setVanDungCao(10);
      }
    }
  }, [isOpen, initialGradeLevel, initialExamType, initialScope]);

  // Current Grade curriculum
  const currentGradeData: GradeCurriculum =
    THCS_CURRICULUM.find((g) => g.gradeLevel === gradeLevel) || THCS_CURRICULUM[3];

  // Semester chapters & summary when in HK1 / HK2 review mode
  const semesterChapters = useMemo(
    () => (activeSemester ? getChaptersByGradeAndSemester(gradeLevel, activeSemester) : []),
    [gradeLevel, activeSemester]
  );

  const semesterSummary = useMemo(
    () =>
      activeSemester
        ? getSemesterSummary(gradeLevel, activeSemester, selectedSemesterChapterIds)
        : null,
    [gradeLevel, activeSemester, selectedSemesterChapterIds]
  );

  // Set default chapter and lesson when grade changes
  useEffect(() => {
    if (currentGradeData && currentGradeData.chapters.length > 0) {
      const firstChapter = currentGradeData.chapters[0];
      setSelectedChapterId(firstChapter.id);
      if (firstChapter.lessons.length > 0) {
        setSelectedLessonId(firstChapter.lessons[0].id);
      }
    }
  }, [gradeLevel]);

  // Auto-select all chapters of the active semester when grade or semester changes
  useEffect(() => {
    if (activeSemester) {
      const chaps = getChaptersByGradeAndSemester(gradeLevel, activeSemester);
      setSelectedSemesterChapterIds(chaps.map((c) => c.id));
    }
  }, [gradeLevel, activeSemester]);

  // Current Chapter
  const currentChapter: ChapterItem | undefined =
    currentGradeData?.chapters.find((c) => c.id === selectedChapterId) || currentGradeData?.chapters[0];

  // Current Lesson
  const currentLesson: LessonItem | undefined =
    currentChapter?.lessons.find((l) => l.id === selectedLessonId) || currentChapter?.lessons[0];

  // Update lesson when chapter changes
  const handleChapterChange = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    const chap = currentGradeData.chapters.find((c) => c.id === chapterId);
    if (chap && chap.lessons.length > 0) {
      setSelectedLessonId(chap.lessons[0].id);
    }
  };

  // Scope Switcher Handler
  const handleScopeChange = (nextScope: ExamScope) => {
    const wasReview = examScope === 'review_hk1' || examScope === 'review_hk2';
    setExamScope(nextScope);
    if ((nextScope === 'review_hk1' || nextScope === 'review_hk2') && !wasReview) {
      setDurationMinutes(90);
      setNhanBiet(30);
      setThongHieu(40);
      setVanDung(20);
      setVanDungCao(10);
      if (examType === 'trac_nghiem') {
        setTotalQuestions(20);
      } else if (examType === 'tu_luan') {
        setTotalQuestions(5);
      } else {
        setExamType('ket_hop');
        setTotalQuestions(16);
      }
    }
  };

  // Toggle chapter inclusion for Semester Review
  const handleToggleSemesterChapter = (chapterId: string) => {
    setSelectedSemesterChapterIds((prev) => {
      if (prev.includes(chapterId)) {
        if (prev.length <= 1) return prev; // Keep at least 1 chapter selected
        return prev.filter((id) => id !== chapterId);
      }
      return [...prev, chapterId];
    });
  };

  // Preset Selection Handler
  const handleSelectPreset = (presetId: string) => {
    const preset = EXAM_MATRIX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setExamScope(preset.scope || 'lesson');
    setExamType(preset.defaultType);
    setDurationMinutes(preset.durationMinutes);
    setTotalQuestions(preset.defaultQuestionsCount);
    setNhanBiet(preset.levelsRatio.nhanBiet);
    setThongHieu(preset.levelsRatio.thongHieu);
    setVanDung(preset.levelsRatio.vanDung);
    setVanDungCao(preset.levelsRatio.vanDungCao);
  };

  // Call AI Exam Generator
  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setGenerationStep(1);

    // Simulate animated step indicators
    const t1 = setTimeout(() => setGenerationStep(2), 1200);
    const t2 = setTimeout(() => setGenerationStep(3), 2600);

    try {
      const params: GenerateExamParams =
        isSemesterReview && activeSemester && semesterSummary
          ? {
              gradeLevel,
              examType,
              examScope,
              semester: activeSemester,
              includedChapters: semesterSummary.chapterTitles,
              semesterDomains: semesterSummary.domains,
              chapter: `Học kì ${semesterSummary.semesterRoman} (${semesterSummary.textbookVolume}) - ${semesterSummary.chapters.length} chương`,
              lesson: `Ôn tập tổng hợp Học kì ${semesterSummary.semesterRoman} - ${gradeLevel}`,
              lessonKeyConcepts: semesterSummary.keyConcepts,
              lessonDescription: `Đề ôn tập tổng hợp Học kì ${semesterSummary.semesterRoman} gồm ${semesterSummary.chapters.length} chương (${semesterSummary.totalLessons} bài học) thuộc các mạch kiến thức: ${semesterSummary.domains.join(', ')}.`,
              textbook: `Toán THCS - Kết nối tri thức với cuộc sống (${semesterSummary.textbookVolume} - NXB Giáo dục Việt Nam)`,
              customTopic: customTopic.trim() || undefined,
              durationMinutes,
              totalQuestions,
              difficultyRatio: {
                nhanBiet,
                thongHieu,
                vanDung,
                vanDungCao,
              },
              additionalNotes: additionalNotes.trim() || undefined,
            }
          : {
              gradeLevel,
              examType,
              examScope: 'lesson',
              chapter: currentChapter?.title || 'Chương 1',
              lesson: currentLesson?.name || 'Bài học trọng tâm',
              lessonKeyConcepts: currentLesson?.keyConcepts || [],
              lessonDescription: currentLesson?.description || '',
              textbook: 'Toán THCS - Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam)',
              customTopic: customTopic.trim() || undefined,
              durationMinutes,
              totalQuestions,
              difficultyRatio: {
                nhanBiet,
                thongHieu,
                vanDung,
                vanDungCao,
              },
              additionalNotes: additionalNotes.trim() || undefined,
            };

      const result = await generateAiExam(params);
      setGeneratedExam(result);
      if (result.examType === 'tu_luan') {
        setActiveResultTab('rubric');
      } else {
        setActiveResultTab('questions');
      }
    } catch (err: any) {
      console.error('Lỗi khi tạo đề thi AI:', err);
      setErrorMsg(err.message || 'Không thể tạo đề thi tự động lúc này. Vui lòng thử lại.');
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsGenerating(false);
    }
  };

  // Copy full exam content
  const handleCopyExamText = () => {
    if (!generatedExam) return;

    let text = `${generatedExam.title.toUpperCase()}\n`;
    text += `Môn: Toán học ${generatedExam.gradeLevel} | Thời gian: ${generatedExam.durationMinutes} phút | Tổng điểm: ${generatedExam.totalScore}đ\n`;
    text += `Chương trình: ${generatedExam.chapter} - ${generatedExam.lesson}\n`;
    text += `--------------------------------------------------\n\n`;

    text += `I. NỘI DUNG ĐỀ THI:\n\n`;
    generatedExam.questions.forEach((q, idx) => {
      text += `${q.label || `Câu ${idx + 1}`} (${q.points} điểm) [${q.level}]: ${q.prompt}\n`;
      if (q.options && q.options.length > 0) {
        q.options.forEach((opt) => {
          text += `   ${opt.label}. ${opt.text}\n`;
        });
      }
      text += `\n`;
    });

    text += `\n--------------------------------------------------\n`;
    text += `II. ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM BAREM CHI TIẾT:\n\n`;
    generatedExam.questions.forEach((q, idx) => {
      text += `${q.label || `Câu ${idx + 1}`}:\n`;
      if (q.correctChoice) {
        text += `+ Đáp án đúng: ${q.correctChoice}\n`;
        if (q.explanation) text += `+ Giải thích: ${q.explanation}\n`;
      }
      if (q.steps && q.steps.length > 0) {
        q.steps.forEach((s) => {
          text += `  * Bước ${s.stepIndex} (${s.points}đ): ${s.content}\n`;
        });
      }
      if (q.equivalentMethods && q.equivalentMethods.length > 0) {
        text += `  * Cách giải tương đương: ${q.equivalentMethods.join('; ')}\n`;
      }
      text += `\n`;
    });

    navigator.clipboard.writeText(text);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  // Download exam as text file
  const handleDownloadFile = () => {
    if (!generatedExam) return;
    const element = document.createElement('a');
    let text = `${generatedExam.title}\nThời gian: ${generatedExam.durationMinutes} phút\n\n`;
    generatedExam.questions.forEach((q) => {
      text += `${q.label}: ${q.prompt}\n`;
      if (q.options) {
        q.options.forEach((opt) => {
          text += `  ${opt.label}. ${opt.text}\n`;
        });
        text += `  => Đáp án: ${q.correctChoice || 'A'}\n`;
      }
      if (q.steps) {
        text += `  Hướng dẫn chấm:\n`;
        q.steps.forEach((s) => {
          text += `    - Bước ${s.stepIndex} (${s.points}đ): ${s.content}\n`;
        });
      }
      text += `\n`;
    });

    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    const scopePrefix =
      generatedExam.examScope === 'review_hk1'
        ? 'De_On_Tap_HK1'
        : generatedExam.examScope === 'review_hk2'
        ? 'De_On_Tap_HK2'
        : 'De_Thi';
    element.download = `${scopePrefix}_${generatedExam.gradeLevel}_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 text-amber-300 shadow-xs">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-wide text-white">
                  Biên Soạn Đề Thi Toán THCS Bằng AI
                </h2>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 uppercase tracking-wider shadow-xs">
                  Sách Kết Nối Tri Thức
                </span>
              </div>
              <p className="text-xs text-blue-100/95 mt-0.5 font-medium">
                Bộ sách giáo khoa "Kết nối tri thức với cuộc sống" (NXB Giáo dục Việt Nam) - Chuẩn bài học, đúng chương trình
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Split View (Config on Left, Preview on Right) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* LEFT COLUMN: Configuration Controls (col-span-5) */}
          <div className="lg:col-span-5 p-5 space-y-4 bg-slate-50/70 overflow-y-auto max-h-[calc(94vh-140px)]">
            {/* Textbook Banner */}
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                  SGK
                </div>
                <div className="text-xs">
                  <div className="font-extrabold text-blue-950">
                    Toán {gradeLevel.replace('Lớp ', '')} - Kết nối tri thức với cuộc sống
                  </div>
                  <div className="text-[11px] text-blue-700">
                    NXB Giáo Dục Việt Nam • {currentGradeData.chapters.length} Chương chuẩn
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                Mới nhất
              </span>
            </div>

            {/* Step 1: Chọn Khối lớp */}
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                1. Khối lớp học:
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeLevel(g)}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border transition cursor-pointer text-center ${
                      gradeLevel === g
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Phạm vi đề thi (Theo Bài / Ôn tập HK1 / Ôn tập HK2) */}
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                2. Phạm vi đề thi:
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleScopeChange('lesson')}
                  className={`py-2 px-2 rounded-xl border transition cursor-pointer text-center ${
                    examScope === 'lesson'
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="block text-xs font-bold">Theo Bài / Chương</span>
                  <span className={`block text-[10px] mt-0.5 ${examScope === 'lesson' ? 'text-slate-300' : 'text-slate-400'}`}>
                    15p / 45p
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange('review_hk1')}
                  className={`py-2 px-2 rounded-xl border transition cursor-pointer text-center ${
                    examScope === 'review_hk1'
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-white text-slate-700 border-amber-200 hover:border-amber-400'
                  }`}
                >
                  <span className="block text-xs font-bold">Ôn tập Học kì 1</span>
                  <span className={`block text-[10px] mt-0.5 ${examScope === 'review_hk1' ? 'text-amber-100' : 'text-amber-600'}`}>
                    SGK Tập 1
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange('review_hk2')}
                  className={`py-2 px-2 rounded-xl border transition cursor-pointer text-center ${
                    examScope === 'review_hk2'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white text-slate-700 border-teal-200 hover:border-teal-400'
                  }`}
                >
                  <span className="block text-xs font-bold">Ôn tập Học kì 2</span>
                  <span className={`block text-[10px] mt-0.5 ${examScope === 'review_hk2' ? 'text-teal-100' : 'text-teal-600'}`}>
                    SGK Tập 2
                  </span>
                </button>
              </div>
            </div>

            {/* Step 3: Dạng bài kiểm tra */}
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                3. Dạng bài kiểm tra:
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setExamType('trac_nghiem');
                    if (isSemesterReview) setTotalQuestions(20);
                    else if (durationMinutes === 15) setTotalQuestions(10);
                  }}
                  className={`py-2 px-2 text-xs font-bold rounded-xl border transition cursor-pointer text-center ${
                    examType === 'trac_nghiem'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Trắc nghiệm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExamType('tu_luan');
                    if (isSemesterReview) setTotalQuestions(5);
                    else if (durationMinutes === 15) setTotalQuestions(2);
                    else setTotalQuestions(4);
                  }}
                  className={`py-2 px-2 text-xs font-bold rounded-xl border transition cursor-pointer text-center ${
                    examType === 'tu_luan'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Tự luận
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExamType('ket_hop');
                    setTotalQuestions(isSemesterReview ? 16 : 14);
                  }}
                  className={`py-2 px-2 text-xs font-bold rounded-xl border transition cursor-pointer text-center ${
                    examType === 'ket_hop'
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Kết hợp (TN + TL)
                </button>
              </div>
            </div>

            {/* Step 4: Chọn Chương & Bài học HOẶC Phạm vi Ôn tập Học kì */}
            {isSemesterReview && semesterSummary ? (
              <div className={`space-y-2.5 p-3 rounded-xl border shadow-2xs ${
                activeSemester === 1
                  ? 'bg-amber-50/60 border-amber-200'
                  : 'bg-teal-50/60 border-teal-200'
              }`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className={`w-4 h-4 shrink-0 ${activeSemester === 1 ? 'text-amber-600' : 'text-teal-600'}`} />
                    <span className={`text-xs font-extrabold ${activeSemester === 1 ? 'text-amber-950' : 'text-teal-950'}`}>
                      Phạm vi Ôn tập Học kì {semesterSummary.semesterRoman} ({semesterSummary.textbookVolume})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      activeSemester === 1
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-teal-100 text-teal-800 border border-teal-200'
                    }`}>
                      {semesterSummary.chapters.length}/{semesterChapters.length} chương • {semesterSummary.totalLessons} bài
                    </span>
                    {selectedSemesterChapterIds.length < semesterChapters.length && (
                      <button
                        type="button"
                        onClick={() => setSelectedSemesterChapterIds(semesterChapters.map((c) => c.id))}
                        className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        Chọn tất cả
                      </button>
                    )}
                  </div>
                </div>

                {/* Domains covered */}
                <div className="flex flex-wrap gap-1">
                  {semesterSummary.domains.map((domain) => (
                    <span
                      key={domain}
                      className="px-2 py-0.5 rounded-md bg-white text-slate-700 text-[10px] font-semibold border border-slate-200 shadow-2xs"
                    >
                      {domain}
                    </span>
                  ))}
                </div>

                {/* Toggleable chapter checklist */}
                <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                  {semesterChapters.map((chap) => {
                    const checked = selectedSemesterChapterIds.includes(chap.id);
                    return (
                      <button
                        key={chap.id}
                        type="button"
                        onClick={() => handleToggleSemesterChapter(chap.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 transition cursor-pointer ${
                          checked
                            ? 'bg-white border-slate-300 text-slate-900 font-semibold shadow-2xs'
                            : 'bg-slate-100/70 border-slate-200 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {checked ? (
                            <CheckSquare className={`w-3.5 h-3.5 shrink-0 ${activeSemester === 1 ? 'text-amber-600' : 'text-teal-600'}`} />
                          ) : (
                            <Square className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          )}
                          <span className="truncate">{chap.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {chap.lessons.length} bài
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chương học ({currentGradeData.chapters.length} chương):
                  </label>
                  <select
                    value={selectedChapterId}
                    onChange={(e) => handleChapterChange(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 bg-white"
                  >
                    {currentGradeData.chapters.map((chap) => (
                      <option key={chap.id} value={chap.id}>
                        [{chap.domain}] {chap.title} (HK{chap.semester})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bài học trọng tâm:
                  </label>
                  <select
                    value={selectedLessonId}
                    onChange={(e) => setSelectedLessonId(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 bg-white"
                  >
                    {currentChapter?.lessons.map((les) => (
                      <option key={les.id} value={les.id}>
                        {les.name}
                      </option>
                    ))}
                  </select>
                </div>

                {currentLesson && (
                  <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-blue-800">
                      <span>Chuẩn kiến thức bài học (SGK Kết nối tri thức):</span>
                      <span className="px-2 py-0.5 rounded bg-blue-200/70 text-blue-900 text-[10px]">
                        {currentChapter?.domain}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 leading-snug">
                      {currentLesson.description}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {currentLesson.keyConcepts.map((concept, idx) => (
                        <span key={idx} className="inline-block px-1.5 py-0.5 rounded-md bg-white text-blue-800 text-[10px] font-medium border border-blue-200 shadow-2xs">
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Ma trận đề thi mẫu (Presets) */}
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5 uppercase tracking-wider">
                4. Ma trận đề chuẩn (Chọn nhanh):
              </label>
              <div className="space-y-1.5">
                {EXAM_MATRIX_PRESETS.map((p) => {
                  const presetScope = p.scope || 'lesson';
                  const isMatch =
                    presetScope === examScope &&
                    durationMinutes === p.durationMinutes &&
                    examType === p.defaultType;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`w-full text-left p-2 rounded-xl border text-xs transition cursor-pointer flex items-center justify-between ${
                        isMatch 
                          ? 'bg-blue-50/80 border-blue-400 text-blue-950 font-bold' 
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-[10px] text-slate-500">{p.description}</span>
                      </div>
                      <span className="text-[11px] font-mono shrink-0 ml-2 text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {p.durationMinutes}p
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 5: Tùy chỉnh chi tiết (Thời lượng, Số câu, Tỉ lệ mức độ) */}
            <div className="space-y-3 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Thời lượng (phút)
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 text-center"
                  >
                    <option value={15}>15 phút</option>
                    <option value={45}>45 phút (1 tiết)</option>
                    <option value={60}>60 phút</option>
                    <option value={90}>90 phút (Học kỳ)</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">
                      Số lượng câu hỏi:
                    </label>
                    <span className="text-[11px] font-extrabold text-blue-600">
                      {totalQuestions} câu
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
                    className="w-full px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 text-center focus:border-blue-500 focus:outline-none"
                  />
                  {/* Quick count chips */}
                  <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                    {[4, 8, 10, 14, 15, 20, 25].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setTotalQuestions(cnt)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition cursor-pointer ${
                          totalQuestions === cnt
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {cnt} câu
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cognitive level breakdown */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
                  <span>Ma trận mức độ nhận thức:</span>
                  <span className="text-blue-700 font-mono">
                    NB:{nhanBiet}% | TH:{thongHieu}% | VD:{vanDung}% | VDC:{vanDungCao}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-200">
                  <div style={{ width: `${nhanBiet}%` }} className="bg-sky-400" title={`Nhận biết: ${nhanBiet}%`} />
                  <div style={{ width: `${thongHieu}%` }} className="bg-emerald-400" title={`Thông hiểu: ${thongHieu}%`} />
                  <div style={{ width: `${vanDung}%` }} className="bg-amber-400" title={`Vận dụng: ${vanDung}%`} />
                  <div style={{ width: `${vanDungCao}%` }} className="bg-rose-400" title={`Vận dụng cao: ${vanDungCao}%`} />
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" /> Nhận biết</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Thông hiểu</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Vận dụng</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" /> Vận dụng cao</span>
                </div>
              </div>

              {/* Extra prompt / custom topic */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Yêu cầu sư phạm bổ sung (tùy chọn):
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Có 1 bài toán thực tế, có câu phân loại điểm 10..."
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 font-medium"
                />
              </div>
            </div>

            {/* Generate Action Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full py-3 px-4 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-70 ${
                examScope === 'review_hk1'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
                  : examScope === 'review_hk2'
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Đang soạn thảo đúng {totalQuestions} câu hỏi bằng AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>
                    {examScope === 'review_hk1'
                      ? `TẠO ĐỀ ÔN TẬP HỌC KÌ 1 (${totalQuestions} CÂU)`
                      : examScope === 'review_hk2'
                      ? `TẠO ĐỀ ÔN TẬP HỌC KÌ 2 (${totalQuestions} CÂU)`
                      : `BẮT ĐẦU TẠO ĐỀ (${totalQuestions} CÂU) BẰNG AI`}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* RIGHT COLUMN: Exam Preview & One-Click Actions (col-span-7) */}
          <div className="lg:col-span-7 p-5 flex flex-col bg-white overflow-y-auto max-h-[calc(94vh-140px)]">
            {/* If Generating: Animation Screen */}
            {isGenerating && (
              <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 text-center space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-3xl bg-blue-50 border-2 border-blue-200 flex items-center justify-center shadow-lg animate-pulse">
                    <Sparkles className="w-10 h-10 text-blue-600 animate-spin" style={{ animationDuration: '4s' }} />
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-1 bg-amber-400 text-slate-900 rounded-full shadow-xs">
                    <Zap className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-2 max-w-md">
                  <h3 className="font-extrabold text-base text-slate-900">
                    {isSemesterReview && activeSemester
                      ? `AI Đang Biên Soạn Đề Ôn Tập Học Kì ${activeSemester === 1 ? 'I' : 'II'} - ${gradeLevel}`
                      : `AI Đang Xây Dựng Đề Thi Môn Toán ${gradeLevel}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isSemesterReview && semesterSummary ? (
                      <>
                        Đang tổng hợp kiến thức <strong>{semesterSummary.chapters.length} chương ({semesterSummary.textbookVolume})</strong> và biên soạn chính xác <strong>{totalQuestions} câu hỏi</strong> chuẩn SGK Kết nối tri thức...
                      </>
                    ) : (
                      <>
                        Đang phân tích bài học <strong>{currentLesson?.name}</strong> và biên soạn chính xác <strong>{totalQuestions} câu hỏi</strong> chuẩn SGK Kết nối tri thức...
                      </>
                    )}
                  </p>
                </div>

                {/* Progress steps */}
                <div className="space-y-2.5 w-full max-w-sm text-left">
                  <div className={`flex items-center gap-2.5 p-2 rounded-xl text-xs ${generationStep >= 1 ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${generationStep >= 1 ? 'text-blue-600' : 'text-slate-300'}`} />
                    <span>1. Tra cứu ma trận kiến thức kỹ năng môn Toán {gradeLevel}</span>
                  </div>
                  <div className={`flex items-center gap-2.5 p-2 rounded-xl text-xs ${generationStep >= 2 ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${generationStep >= 2 ? 'text-indigo-600' : 'text-slate-300'}`} />
                    <span>2. Soạn thảo các câu hỏi, phương án nhiễu & thang điểm chuẩn</span>
                  </div>
                  <div className={`flex items-center gap-2.5 p-2 rounded-xl text-xs ${generationStep >= 3 ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${generationStep >= 3 ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>3. Thẩm định tính chính xác của đáp án toán học và barem giải</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMsg && !isGenerating && (
              <div className="p-4 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Không thể tạo đề thi:</strong>
                  <p className="mt-0.5">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* If Not Generated Yet: Guide Card */}
            {!generatedExam && !isGenerating && !errorMsg && (
              <div className="flex-1 flex flex-col items-center justify-center py-10 px-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div className="max-w-md space-y-1.5">
                  <h3 className="font-extrabold text-base text-slate-800">
                    Sẵn Sàng Tạo Đề Kiểm Tra & Đề Ôn Tập Học Kì
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Chọn khối lớp (6–9), phạm vi <strong>Theo Bài / Ôn tập Học kì 1 / Ôn tập Học kì 2</strong> và dạng đề ở cột bên trái, sau đó nhấn nút tạo đề để hệ thống biên soạn đề thi hoàn chỉnh kèm barem đáp án.
                  </p>
                </div>

                {/* Quick Semester Review Launchers inside Empty Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md w-full pt-2 text-left">
                  <button
                    type="button"
                    onClick={() => handleScopeChange('review_hk1')}
                    className={`p-3 rounded-xl border text-xs transition cursor-pointer text-left ${
                      examScope === 'review_hk1'
                        ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-300'
                        : 'bg-amber-50/50 border-amber-200 hover:border-amber-400'
                    }`}
                  >
                    <span className="font-extrabold text-amber-900 flex items-center gap-1.5 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      Ôn tập Học kì 1 ({gradeLevel})
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Tổng hợp toàn bộ chương trình SGK Tập 1 (90 phút, chuẩn ma trận cuối kì).
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScopeChange('review_hk2')}
                    className={`p-3 rounded-xl border text-xs transition cursor-pointer text-left ${
                      examScope === 'review_hk2'
                        ? 'bg-teal-50 border-teal-400 ring-1 ring-teal-300'
                        : 'bg-teal-50/50 border-teal-200 hover:border-teal-400'
                    }`}
                  >
                    <span className="font-extrabold text-teal-900 flex items-center gap-1.5 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-teal-600" />
                      Ôn tập Học kì 2 ({gradeLevel})
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Tổng hợp toàn bộ chương trình SGK Tập 2 (90 phút, chuẩn ma trận cuối năm).
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 max-w-md w-full text-left">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-slate-900 block mb-1">Trắc Nghiệm Online</span>
                    <span className="text-[11px] text-slate-500">Tự động sinh 4 phương án, đáp án đúng và lời giải thích chi tiết.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-slate-900 block mb-1">Tự Luận & Barem</span>
                    <span className="text-[11px] text-slate-500">Kèm barem từng bước giải chi tiết đến 0.25đ chuẩn Bộ GD&ĐT.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Generated Exam Preview */}
            {generatedExam && !isGenerating && (
              <div className="space-y-4 flex-1 flex flex-col">
                {/* Exam Title & Meta Banner */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 via-indigo-50/50 to-slate-50 border border-blue-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {generatedExam.examScope === 'review_hk1' && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-amber-500 text-white uppercase tracking-wide">
                          Ôn tập Học kì I
                        </span>
                      )}
                      {generatedExam.examScope === 'review_hk2' && (
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-teal-600 text-white uppercase tracking-wide">
                          Ôn tập Học kì II
                        </span>
                      )}
                      <h3 className="font-extrabold text-sm sm:text-base text-blue-950">
                        {generatedExam.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow-2xs">
                        {generatedExam.totalScore} Điểm
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-800">
                        {generatedExam.durationMinutes} phút
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span><strong>Khối:</strong> {generatedExam.gradeLevel}</span>
                    <span><strong>Dạng:</strong> {generatedExam.examType === 'trac_nghiem' ? 'Trắc nghiệm' : generatedExam.examType === 'tu_luan' ? 'Tự luận' : 'Kết hợp'}</span>
                    <span><strong>Số lượng:</strong> <span className="font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded text-[11px]">{generatedExam.questions.length} câu (Chuẩn {generatedExam.questions.length}/{totalQuestions} câu)</span></span>
                  </div>
                  {generatedExam.matrixSummary && (
                    <p className="text-[11px] text-slate-500 italic">
                      {generatedExam.matrixSummary}
                    </p>
                  )}
                </div>

                {/* View Tabs: Nội dung đề / Barem đáp án */}
                <div className="flex border-b border-slate-200">
                  <button
                    type="button"
                    onClick={() => setActiveResultTab('questions')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 cursor-pointer transition ${
                      activeResultTab === 'questions'
                        ? 'border-blue-600 text-blue-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ListOrdered className="w-4 h-4" />
                    <span>Nội dung Đề thi ({generatedExam.questions.length} câu)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveResultTab('rubric')}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold border-b-2 cursor-pointer transition ${
                      activeResultTab === 'rubric'
                        ? 'border-blue-600 text-blue-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>Barem Chấm & Đáp Án Chi Tiết</span>
                  </button>
                </div>

                {/* Questions List */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[360px]">
                  {generatedExam.questions.map((q, idx) => (
                    <div 
                      key={q.id || idx}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs shadow-2xs hover:border-blue-200 transition"
                    >
                      {/* Question Header */}
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                            {q.label || `Câu ${idx + 1}`}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {q.level}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500">
                            ({q.type === 'trac_nghiem' ? 'Trắc nghiệm' : 'Tự luận'})
                          </span>
                        </div>
                        <span className="font-bold text-blue-700">{q.points} điểm</span>
                      </div>

                      {/* Prompt */}
                      <div className="font-medium text-slate-900 leading-relaxed pt-0.5">
                        <MathRenderer content={q.prompt} />
                      </div>

                      {/* Question Illustration / Graph / Geometry */}
                      {(q.illustration || q.imageUrl) && (
                        <div className="my-2">
                          <MathIllustration
                            illustration={q.illustration}
                            imageUrl={q.imageUrl}
                            maxHeight={190}
                          />
                        </div>
                      )}

                      {/* If Multiple Choice Options */}
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.options.map((opt) => {
                            const isCorrect = q.correctChoice === opt.label || q.correctOptionIndex === (opt.label.charCodeAt(0) - 65);
                            return (
                              <div
                                key={opt.label}
                                className={`p-2 rounded-lg border flex items-start gap-2 transition ${
                                  activeResultTab === 'rubric' && isCorrect
                                    ? 'bg-emerald-50 border-emerald-300 font-bold text-emerald-950 ring-1 ring-emerald-400'
                                    : 'bg-slate-50/50 border-slate-200 text-slate-800'
                                }`}
                              >
                                <span className={`font-extrabold shrink-0 w-4 ${isCorrect && activeResultTab === 'rubric' ? 'text-emerald-700' : 'text-blue-700'}`}>
                                  {opt.label}.
                                </span>
                                <span><MathRenderer content={opt.text} /></span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Explanation (Shown in Rubric Tab) */}
                      {activeResultTab === 'rubric' && q.explanation && (
                        <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-900 leading-relaxed">
                          <strong className="font-bold">Lời giải thích: </strong> 
                          <MathRenderer content={q.explanation} />
                        </div>
                      )}

                      {/* Essay Rubric Steps (Shown in Rubric Tab) */}
                      {activeResultTab === 'rubric' && q.steps && q.steps.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-slate-100">
                          <span className="text-[11px] font-bold text-slate-700 block">
                            Barem điểm từng bước giải:
                          </span>
                          <div className="space-y-1 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            {q.steps.map((s) => (
                              <div key={s.stepIndex} className="flex items-start justify-between text-[11px] text-slate-800 gap-2">
                                <span>
                                  <strong>Bước {s.stepIndex}: </strong> 
                                  <MathRenderer content={s.content} />
                                </span>
                                <span className="font-bold text-blue-700 shrink-0">
                                  +{s.points}đ
                                </span>
                              </div>
                            ))}
                          </div>
                          {q.equivalentMethods && q.equivalentMethods.length > 0 && (
                            <p className="text-[10px] text-slate-500 italic">
                              * Cách giải tương đương: {q.equivalentMethods.join('; ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Bottom Action Buttons */}
                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyExamText}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
                    >
                      {copiedSuccess ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Đã sao chép!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép đề thi</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadFile}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải file đề (.txt)</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Apply to Online Exam Button */}
                    {onApplyToOnlineExam && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyToOnlineExam(generatedExam);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition cursor-pointer active:scale-95"
                        title="Tạo bài thi trong phân hệ Thi Trắc Nghiệm Online"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Áp dụng vào Thi Online</span>
                      </button>
                    )}

                    {/* Apply to Written Exam Button */}
                    {onApplyToWrittenExam && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyToWrittenExam(generatedExam);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition cursor-pointer active:scale-95"
                        title="Đưa vào phân hệ Đề & Barem chấm bài"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Áp dụng vào Đề & Barem</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
