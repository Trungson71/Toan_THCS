import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, 
  Trophy, 
  Timer, 
  Sparkles, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  ArrowUpDown, 
  Flame, 
  Volume2, 
  VolumeX, 
  Download, 
  Award, 
  Zap, 
  BookOpen, 
  HelpCircle, 
  ChevronRight, 
  Share2,
  Play,
  Pause,
  Shuffle,
  Maximize2,
  Minimize2,
  Settings2,
  Users,
  Monitor,
  Edit3,
  Plus
} from 'lucide-react';
import { 
  MATCHING_CHALLENGES, 
  STEP_SEQUENCE_CHALLENGES, 
  SPEED_QUIZ_QUESTIONS, 
  GradeLevel, 
  MatchingChallenge, 
  StepSequenceChallenge, 
  SpeedQuizQuestion 
} from '../data/interactiveMathData';
import { TeacherMission } from '../types/interactiveMission';
import { 
  loadTeacherMissionsFromStorage, 
  saveTeacherMissionToStorage, 
  deleteTeacherMissionFromStorage 
} from '../services/defaultStorage';
import { TeacherMissionEditorModal } from './TeacherMissionEditorModal';
import { TeacherMissionsTab } from './TeacherMissionsTab';
import { MissionLeaderboardTab } from './MissionLeaderboardTab';
import { MathRenderer } from './MathRenderer';
import { soundEffects } from '../utils/soundEffects';

interface InteractiveMathArenaProps {
  initialGrade?: GradeLevel;
  onOpenExamSetup?: () => void;
}

export const InteractiveMathArena: React.FC<InteractiveMathArenaProps> = ({
  initialGrade = 'Lớp 9',
  onOpenExamSetup,
}) => {
  // Top Level Arena Navigation (Nhiệm vụ giáo viên vs Đấu trường tự do vs Bảng điểm)
  const [arenaTab, setArenaTab] = useState<'teacher_missions' | 'practice' | 'leaderboard'>('teacher_missions');
  const [isSmartboardMode, setIsSmartboardMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Teacher Missions State
  const [missions, setMissions] = useState<TeacherMission[]>([]);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState<boolean>(false);
  const [missionToEdit, setMissionToEdit] = useState<TeacherMission | null>(null);

  // Load Missions from Default Storage
  useEffect(() => {
    loadTeacherMissionsFromStorage().then(setMissions);
  }, []);

  // Fullscreen Handler for Classroom Smartboards
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(() => {});
      }
    }
  };

  // Save Mission Handler
  const handleSaveMission = async (updated: TeacherMission) => {
    await saveTeacherMissionToStorage(updated);
    const refreshed = await loadTeacherMissionsFromStorage();
    setMissions(refreshed);
  };

  // Delete Mission Handler
  const handleDeleteMission = async (missionId: string) => {
    await deleteTeacherMissionFromStorage(missionId);
    const refreshed = await loadTeacherMissionsFromStorage();
    setMissions(refreshed);
  };

  // Create New Mission Template
  const handleCreateNewMission = () => {
    const newMission: TeacherMission = {
      id: `mission-custom-${Date.now()}`,
      title: `Nhiệm vụ kiểm tra Toán ${selectedGrade}`,
      description: 'Nhiệm vụ rèn luyện kiến thức toán THCS theo chuẩn SGK Kết nối tri thức với cuộc sống.',
      gradeLevel: selectedGrade,
      chapter: 'Chương I: Đại số & Hình học',
      lesson: 'Bài học trọng tâm',
      rules: {
        totalTimeMinutes: 15,
        passingScorePercent: 70,
        allowRetry: true,
        shuffleQuestions: false,
        showInstantFeedback: true,
        strictTimer: true,
      },
      totalPoints: 10,
      authorName: 'Giáo viên THCS',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: true,
      questions: [
        {
          id: `q-${Date.now()}-1`,
          type: 'speed_quiz',
          prompt: 'Cho tam giác vuông có hai cạnh góc vuông $3$ và $4$. Độ dài cạnh huyền là:',
          points: 5,
          timeLimitSecs: 45,
          options: [
            { id: 'opt-1', text: '$5$', isCorrect: true },
            { id: 'opt-2', text: '$7$', isCorrect: false },
            { id: 'opt-3', text: '$\\sqrt{7}$', isCorrect: false },
            { id: 'opt-4', text: '$25$', isCorrect: false },
          ],
          explanation: 'Theo định lí Pythagore: $c = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = 5$.',
          textbookRef: 'SGK Toán THCS Kết nối tri thức',
        },
        {
          id: `q-${Date.now()}-2`,
          type: 'matching',
          prompt: 'Ghép hằng đẳng thức với công thức tương ứng:',
          points: 5,
          pairs: [
            { id: 'p-1', concept: '$(A+B)^2$', formula: '$A^2 + 2AB + B^2$' },
            { id: 'p-2', concept: '$A^2 - B^2$', formula: '$(A-B)(A+B)$' },
          ],
          explanation: 'Các hằng đẳng thức cơ bản.',
          textbookRef: 'SGK Toán THCS Kết nối tri thức',
        },
      ],
    };
    setMissionToEdit(newMission);
    setIsEditorModalOpen(true);
  };

  // Game Configuration State
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(initialGrade);
  const [gameMode, setGameMode] = useState<'matching' | 'sequence' | 'speed_quiz'>('matching');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Active Challenge Selection
  const availableMatching = MATCHING_CHALLENGES.filter((c) => c.gradeLevel === selectedGrade);
  const availableSequence = STEP_SEQUENCE_CHALLENGES.filter((c) => c.gradeLevel === selectedGrade);
  const availableQuiz = SPEED_QUIZ_QUESTIONS.filter((c) => c.gradeLevel === selectedGrade);

  const [activeMatchingIndex, setActiveMatchingIndex] = useState<number>(0);
  const [activeSequenceIndex, setActiveSequenceIndex] = useState<number>(0);

  // Global Game Metrics
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(90);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);

  // Mode 1: Matching Game State
  const [matchingCards, setMatchingCards] = useState<Array<{
    id: string;
    pairId: string;
    text: string;
    type: 'concept' | 'formula';
    state: 'idle' | 'selected' | 'matched' | 'wrong';
  }>>([]);
  const [firstSelectedCard, setFirstSelectedCard] = useState<string | null>(null);
  const [matchedPairsCount, setMatchedPairsCount] = useState<number>(0);

  // Mode 2: Step Sequence State
  const [currentStepsOrder, setCurrentStepsOrder] = useState<Array<{
    id: string;
    correctOrder: number;
    content: string;
    hint: string;
  }>>([]);
  const [sequenceSubmitted, setSequenceSubmitted] = useState<boolean>(false);
  const [sequenceResult, setSequenceResult] = useState<{
    correctCount: number;
    total: number;
    isPerfect: boolean;
  } | null>(null);
  const [draggedStepId, setDraggedStepId] = useState<string | null>(null);

  // Mode 3: Speed Quiz State
  const [quizQuestionIndex, setQuizQuestionIndex] = useState<number>(0);
  const [quizSelectedOptionId, setQuizSelectedOptionId] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);
  const [quizCorrectAnswersCount, setQuizCorrectAnswersCount] = useState<number>(0);
  const [quizHistory, setQuizHistory] = useState<Array<{
    question: SpeedQuizQuestion;
    selectedId: string;
    isCorrect: boolean;
  }>>([]);

  // Sync sound manager
  useEffect(() => {
    soundEffects.enabled = soundEnabled;
  }, [soundEnabled]);

  // Reset & Initialize Game when Grade or Mode changes
  useEffect(() => {
    resetGameSession();
  }, [selectedGrade, gameMode, activeMatchingIndex, activeSequenceIndex]);

  // Main Timer Countdown Loop
  useEffect(() => {
    if (isGameOver || isTimerPaused) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeExpire();
          return 0;
        }
        if (prev <= 10 && prev > 0) {
          soundEffects.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isGameOver, isTimerPaused]);

  const handleTimeExpire = () => {
    setIsGameOver(true);
    soundEffects.playWrong();
  };

  const resetGameSession = () => {
    setIsGameOver(false);
    setIsTimerPaused(false);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setFirstSelectedCard(null);
    setMatchedPairsCount(0);
    setSequenceSubmitted(false);
    setSequenceResult(null);
    setQuizQuestionIndex(0);
    setQuizSelectedOptionId(null);
    setQuizAnswered(false);
    setQuizCorrectAnswersCount(0);
    setQuizHistory([]);

    if (gameMode === 'matching') {
      const challenge = availableMatching[activeMatchingIndex] || availableMatching[0] || MATCHING_CHALLENGES[0];
      setTimeRemaining(challenge.timeLimitSecs || 90);

      // Create and shuffle cards
      const cards: Array<{
        id: string;
        pairId: string;
        text: string;
        type: 'concept' | 'formula';
        state: 'idle' | 'selected' | 'matched' | 'wrong';
      }> = [];

      challenge.pairs.forEach((p, idx) => {
        cards.push({
          id: `concept-${idx}`,
          pairId: p.id,
          text: p.concept,
          type: 'concept',
          state: 'idle',
        });
        cards.push({
          id: `formula-${idx}`,
          pairId: p.id,
          text: p.formula,
          type: 'formula',
          state: 'idle',
        });
      });

      // Shuffle using Fisher-Yates
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }

      setMatchingCards(cards);
    } else if (gameMode === 'sequence') {
      const challenge = availableSequence[activeSequenceIndex] || availableSequence[0] || STEP_SEQUENCE_CHALLENGES[0];
      setTimeRemaining(120);

      // Shuffle steps
      const shuffled = [...challenge.steps].sort(() => Math.random() - 0.5);
      setCurrentStepsOrder(shuffled);
    } else if (gameMode === 'speed_quiz') {
      const questions = availableQuiz.length > 0 ? availableQuiz : SPEED_QUIZ_QUESTIONS;
      setTimeRemaining(questions[0]?.timeSecs || 25);
    }
  };

  // =========================================================================
  // LOGIC: MODE 1 - MATCHING PAIRS
  // =========================================================================
  const handleCardClick = (cardId: string) => {
    if (isGameOver) return;
    const card = matchingCards.find((c) => c.id === cardId);
    if (!card || card.state === 'matched' || card.state === 'selected') return;

    soundEffects.playClick();

    if (!firstSelectedCard) {
      // First card chosen
      setFirstSelectedCard(cardId);
      setMatchingCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, state: 'selected' } : c))
      );
    } else {
      // Second card chosen
      const firstCard = matchingCards.find((c) => c.id === firstSelectedCard);
      if (!firstCard) return;

      if (firstCard.pairId === card.pairId && firstCard.id !== card.id) {
        // MATCH SUCCESS!
        soundEffects.playCorrect();
        const newStreak = streak + 1;
        setStreak(newStreak);
        if (newStreak > maxStreak) setMaxStreak(newStreak);

        // Score bonus: base + streak multiplier + time bonus
        const streakMultiplier = newStreak >= 3 ? 2.0 : newStreak >= 2 ? 1.5 : 1.0;
        const addedScore = Math.round(150 * streakMultiplier + timeRemaining * 2);
        setScore((prev) => prev + addedScore);

        setMatchingCards((prev) =>
          prev.map((c) =>
            c.id === firstSelectedCard || c.id === cardId
              ? { ...c, state: 'matched' }
              : c
          )
        );

        const newMatchedCount = matchedPairsCount + 1;
        setMatchedPairsCount(newMatchedCount);
        setFirstSelectedCard(null);

        const challenge = availableMatching[activeMatchingIndex] || availableMatching[0];
        if (newMatchedCount >= challenge.pairs.length) {
          // Finished all pairs!
          setTimeout(() => {
            setIsGameOver(true);
            soundEffects.playVictory();
          }, 400);
        }
      } else {
        // MATCH FAILED
        soundEffects.playWrong();
        setStreak(0);
        setMatchingCards((prev) =>
          prev.map((c) =>
            c.id === firstSelectedCard || c.id === cardId
              ? { ...c, state: 'wrong' }
              : c
          )
        );

        setTimeout(() => {
          setMatchingCards((prev) =>
            prev.map((c) =>
              c.id === firstSelectedCard || c.id === cardId
                ? { ...c, state: 'idle' }
                : c
            )
          );
          setFirstSelectedCard(null);
        }, 600);
      }
    }
  };

  // =========================================================================
  // LOGIC: MODE 2 - DRAG & DROP STEP SEQUENCING
  // =========================================================================
  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    if (sequenceSubmitted) return;
    const newOrder = [...currentStepsOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;

    soundEffects.playClick();
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    setCurrentStepsOrder(newOrder);
  };

  const handleDragStart = (id: string) => {
    setDraggedStepId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedStepId || draggedStepId === targetId || sequenceSubmitted) return;

    const fromIndex = currentStepsOrder.findIndex((s) => s.id === draggedStepId);
    const toIndex = currentStepsOrder.findIndex((s) => s.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const newOrder = [...currentStepsOrder];
    const [moved] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, moved);
    setCurrentStepsOrder(newOrder);
  };

  const handleCheckSequence = () => {
    let correct = 0;
    currentStepsOrder.forEach((step, idx) => {
      if (step.correctOrder === idx + 1) correct++;
    });

    const isPerfect = correct === currentStepsOrder.length;
    setSequenceSubmitted(true);
    setSequenceResult({
      correctCount: correct,
      total: currentStepsOrder.length,
      isPerfect,
    });

    if (isPerfect) {
      soundEffects.playVictory();
      const points = Math.round(500 + timeRemaining * 3);
      setScore((prev) => prev + points);
    } else {
      soundEffects.playWrong();
      const partialPoints = Math.round((correct / currentStepsOrder.length) * 300);
      setScore((prev) => prev + partialPoints);
    }
  };

  // =========================================================================
  // LOGIC: MODE 3 - SPEED QUIZ
  // =========================================================================
  const questions = availableQuiz.length > 0 ? availableQuiz : SPEED_QUIZ_QUESTIONS;
  const currentQuizQ = questions[quizQuestionIndex] || questions[0];

  const handleSelectQuizOption = (optionId: string) => {
    if (quizAnswered || isGameOver) return;
    setQuizSelectedOptionId(optionId);
    setQuizAnswered(true);

    const chosenOpt = currentQuizQ.options.find((o) => o.id === optionId);
    const isCorrect = !!chosenOpt?.isCorrect;

    if (isCorrect) {
      soundEffects.playCorrect();
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);
      setQuizCorrectAnswersCount((prev) => prev + 1);

      const streakBonus = newStreak * 20;
      const timeBonus = Math.round(timeRemaining * 5);
      const earned = (currentQuizQ.points || 100) + streakBonus + timeBonus;
      setScore((prev) => prev + earned);
    } else {
      soundEffects.playWrong();
      setStreak(0);
    }

    setQuizHistory((prev) => [
      ...prev,
      {
        question: currentQuizQ,
        selectedId: optionId,
        isCorrect,
      },
    ]);
  };

  const handleNextQuizQuestion = () => {
    if (quizQuestionIndex + 1 < questions.length) {
      setQuizQuestionIndex((prev) => prev + 1);
      setQuizSelectedOptionId(null);
      setQuizAnswered(false);
      setTimeRemaining(questions[quizQuestionIndex + 1]?.timeSecs || 25);
    } else {
      setIsGameOver(true);
      soundEffects.playVictory();
    }
  };

  // Standalone HTML Exporter Handler (lazy-loaded on click)
  const handleExportHtml = async () => {
    const { exportStandaloneInteractiveGameHtml } = await import('../utils/exportInteractiveHtml');
    if (gameMode === 'matching') {
      const challenge = availableMatching[activeMatchingIndex] || availableMatching[0];
      exportStandaloneInteractiveGameHtml({
        title: challenge.title,
        gradeLevel: selectedGrade,
        chapter: challenge.chapter,
        lesson: challenge.lesson,
        gameType: 'matching',
        data: challenge,
      });
    } else if (gameMode === 'speed_quiz') {
      exportStandaloneInteractiveGameHtml({
        title: `Đấu Trí Toán Học ${selectedGrade} - Đề Tốc Độ`,
        gradeLevel: selectedGrade,
        chapter: 'Tổng hợp các chương',
        lesson: 'Chuẩn SGK Kết nối tri thức',
        gameType: 'speed_quiz',
        data: questions,
      });
    } else {
      const challenge = availableSequence[activeSequenceIndex] || availableSequence[0];
      exportStandaloneInteractiveGameHtml({
        title: challenge.title,
        gradeLevel: selectedGrade,
        chapter: challenge.chapter,
        lesson: challenge.lesson,
        gameType: 'sequence',
        data: challenge,
      });
    }
  };

  // Performance calculations
  const totalItemsCount =
    gameMode === 'matching'
      ? (availableMatching[activeMatchingIndex] || availableMatching[0])?.pairs.length || 6
      : gameMode === 'sequence'
      ? currentStepsOrder.length
      : questions.length;

  const currentSolvedCount =
    gameMode === 'matching'
      ? matchedPairsCount
      : gameMode === 'sequence'
      ? sequenceResult?.correctCount || 0
      : quizCorrectAnswersCount;

  const accuracyPct = Math.round(
    totalItemsCount > 0 ? (currentSolvedCount / totalItemsCount) * 100 : 0
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-xs font-bold">
                <Gamepad2 className="w-3.5 h-3.5 text-amber-300" />
                <span>Toán Học Tương Tác & Trò Chơi</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-xs">
                SGK Kết Nối Tri Thức Với Cuộc Sống
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Đấu Trường Toán Học THCS (Lớp 6 - 9)
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              Trò chơi ghép đôi khái niệm, kéo thả sắp xếp bước giải chuẩn barem, trắc nghiệm tốc độ với đồng hồ bấm giờ, chuỗi combo và phản hồi học tập chi tiết theo từng bài học SGK.
            </p>
          </div>

          {/* Quick Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsSmartboardMode(!isSmartboardMode)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                isSmartboardMode
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md font-extrabold'
                  : 'bg-white/20 hover:bg-white/30 text-white border-white/30'
              }`}
              title="Bật/Tắt giao diện phóng to cho Màn hình cảm ứng & Bảng thông minh tương tác (phông chữ to, nút bấm lớn)"
            >
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">{isSmartboardMode ? 'Bảng thông minh: Bật' : 'Bảng thông minh: Tắt'}</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl border border-white/30 transition-all cursor-pointer"
              title="Toàn màn hình trình chiếu lớp học"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                soundEnabled
                  ? 'bg-white/20 hover:bg-white/30 text-white border-white/30'
                  : 'bg-black/20 text-white/60 border-white/10'
              }`}
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-300" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
            </button>

            <button
              onClick={handleExportHtml}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-extrabold text-xs sm:text-sm shadow-md transition-all cursor-pointer active:scale-95"
              title="Xuất file HTML hoàn chỉnh có thể mở chơi và làm bài offline ngay trên bất kỳ máy tính/điện thoại nào"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Xuất File HTML Chơi Ngay</span>
            </button>

            <button
              onClick={resetGameSession}
              className="p-2.5 bg-white/15 hover:bg-white/25 text-white rounded-xl transition cursor-pointer"
              title="Chơi lại từ đầu"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3 Main Tabs Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setArenaTab('teacher_missions')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              arenaTab === 'teacher_missions'
                ? 'bg-white text-blue-700 shadow-xs font-black'
                : 'hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Nhiệm Vụ & Barem Giáo Viên</span>
          </button>

          <button
            onClick={() => setArenaTab('practice')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              arenaTab === 'practice'
                ? 'bg-white text-indigo-700 shadow-xs font-black'
                : 'hover:text-slate-900'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-indigo-600" />
            <span>Đấu Trường Luyện Tập Tự Do</span>
          </button>

          <button
            onClick={() => setArenaTab('leaderboard')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              arenaTab === 'leaderboard'
                ? 'bg-white text-amber-700 shadow-xs font-black'
                : 'hover:text-slate-900'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Bảng Điểm Học Sinh</span>
          </button>
        </div>

        {/* Grade Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">Khối lớp:</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'] as GradeLevel[]).map((grade) => (
              <button
                key={grade}
                onClick={() => setSelectedGrade(grade)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedGrade === grade
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* VIEW A: TEACHER MISSIONS TAB */}
      {arenaTab === 'teacher_missions' && (
        <TeacherMissionsTab
          selectedGrade={selectedGrade}
          missions={missions}
          isSmartboardMode={isSmartboardMode}
          soundEnabled={soundEnabled}
          onOpenEditor={(m) => {
            setMissionToEdit(m);
            setIsEditorModalOpen(true);
          }}
          onCreateNewMission={handleCreateNewMission}
          onDeleteMission={handleDeleteMission}
        />
      )}

      {/* VIEW B: MISSION LEADERBOARD TAB */}
      {arenaTab === 'leaderboard' && (
        <MissionLeaderboardTab selectedGrade={selectedGrade} />
      )}

      {/* VIEW C: PRACTICE GAME ARENA (MATCHING, SEQUENCE, SPEED QUIZ) */}
      {arenaTab === 'practice' && (
        <>
          {/* Control Panel: Mode Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Chọn chế độ luyện tập tự do ({selectedGrade}):
              </span>
              <div className="text-xs text-slate-500 font-medium">
                Bộ SGK: <strong>Kết nối tri thức với cuộc sống</strong> (NXB Giáo Dục Việt Nam)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-100">
          <button
            onClick={() => setGameMode('matching')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
              gameMode === 'matching'
                ? 'bg-blue-50/80 border-blue-500 text-blue-950 font-bold shadow-xs'
                : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/60 text-slate-700'
            }`}
          >
            <div className={`p-2 rounded-lg ${gameMode === 'matching' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold">1. Ghép Đôi Khái Niệm & Công Thức</div>
              <div className="text-[11px] text-slate-500 font-normal">Nối công thức, định lý & quy tắc</div>
            </div>
          </button>

          <button
            onClick={() => setGameMode('sequence')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
              gameMode === 'sequence'
                ? 'bg-indigo-50/80 border-indigo-500 text-indigo-950 font-bold shadow-xs'
                : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/60 text-slate-700'
            }`}
          >
            <div className={`p-2 rounded-lg ${gameMode === 'sequence' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              <ArrowUpDown className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold">2. Kéo Thả Sắp Xếp Bước Giải</div>
              <div className="text-[11px] text-slate-500 font-normal">Chuẩn hóa các bước giải theo barem</div>
            </div>
          </button>

          <button
            onClick={() => setGameMode('speed_quiz')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
              gameMode === 'speed_quiz'
                ? 'bg-purple-50/80 border-purple-500 text-purple-950 font-bold shadow-xs'
                : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/60 text-slate-700'
            }`}
          >
            <div className={`p-2 rounded-lg ${gameMode === 'speed_quiz' ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold">3. Trắc Nghiệm Tốc Độ & Đồng Hồ</div>
              <div className="text-[11px] text-slate-500 font-normal">Đếm ngược, streak combo & điểm thưởng</div>
            </div>
          </button>
        </div>
      </div>

      {/* Live Dashboard Bar: Score, Timer, Streak, Progress */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Score */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Điểm Số</div>
            <div className="text-xl font-extrabold text-slate-900">{score.toLocaleString('vi-VN')} đ</div>
          </div>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              timeRemaining <= 10
                ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse'
                : 'bg-blue-50 text-blue-600 border-blue-200'
            }`}
          >
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Đồng Hồ Đếm Ngược</div>
            <div className={`text-xl font-extrabold font-mono ${timeRemaining <= 10 ? 'text-rose-600' : 'text-slate-900'}`}>
              {String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:{String(timeRemaining % 60).padStart(2, '0')}
            </div>
          </div>
        </div>

        {/* Streak Combo */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-200">
            <Flame className={`w-5 h-5 ${streak >= 2 ? 'animate-bounce text-orange-500' : ''}`} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Chuỗi Đúng (Combo)</div>
            <div className="text-xl font-extrabold text-orange-600 flex items-center gap-1">
              <span>{streak}x</span>
              {streak >= 3 && <span className="text-[11px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-bold">Thưởng ×2</span>}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase">Tiến Độ</div>
            <div className="text-xl font-extrabold text-emerald-700">
              {currentSolvedCount}/{totalItemsCount} ({accuracyPct}%)
            </div>
          </div>
        </div>
      </div>

      {/* GAME ARENA VIEW */}
      {gameMode === 'matching' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          {/* Challenge header */}
          {(() => {
            const ch = availableMatching[activeMatchingIndex] || availableMatching[0];
            return (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-extrabold">
                      {ch.chapter}
                    </span>
                    <span className="text-xs text-slate-500">{ch.lesson}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">{ch.title}</h2>
                  <p className="text-xs text-slate-500">{ch.description}</p>
                </div>

                {availableMatching.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {availableMatching.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveMatchingIndex(idx)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                          activeMatchingIndex === idx
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {matchingCards.map((card) => {
              const isSelected = card.state === 'selected';
              const isMatched = card.state === 'matched';
              const isWrong = card.state === 'wrong';

              return (
                <button
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  disabled={isMatched}
                  className={`min-h-[90px] p-4 rounded-2xl border-2 text-center flex items-center justify-center font-semibold text-xs sm:text-sm transition-all cursor-pointer relative shadow-2xs ${
                    isMatched
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-60 cursor-default'
                      : isWrong
                      ? 'bg-rose-50 border-rose-400 text-rose-800 animate-shake'
                      : isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-900 ring-4 ring-blue-500/20 shadow-md scale-102'
                      : 'bg-slate-50/70 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800 hover:shadow-xs'
                  }`}
                >
                  <div className="w-full">
                    <MathRenderer content={card.text} />
                  </div>
                  {isMatched && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute top-2 right-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Educational Notes & Feedback */}
          {matchedPairsCount > 0 && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-950 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-700" />
                <span>Ghi chú kiến thức SGK Kết nối tri thức:</span>
              </div>
              <p className="text-[11px] text-blue-900/90 leading-relaxed">
                {(availableMatching[activeMatchingIndex] || availableMatching[0]).pairs[0]?.explanation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: STEP SEQUENCING */}
      {gameMode === 'sequence' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          {(() => {
            const ch = availableSequence[activeSequenceIndex] || availableSequence[0];
            return (
              <div className="pb-4 border-b border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold">
                    {ch.chapter} • {ch.lesson}
                  </span>
                  <span className="text-xs text-slate-500">Kéo thả hoặc dùng mũi tên để đổi vị trí</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{ch.title}</h2>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800">
                  <MathRenderer content={ch.prompt} />
                </div>
                <p className="text-xs text-slate-500 italic">
                  <strong>Yêu cầu:</strong> Sắp xếp các bước giải dưới đây theo thứ tự logic toán học chuẩn mực của đề thi THCS.
                </p>
              </div>
            );
          })()}

          {/* Sequence items list */}
          <div className="space-y-2.5">
            {currentStepsOrder.map((step, idx) => {
              const isCorrectOrder = sequenceSubmitted && step.correctOrder === idx + 1;
              const isIncorrectOrder = sequenceSubmitted && step.correctOrder !== idx + 1;

              return (
                <div
                  key={step.id}
                  draggable={!sequenceSubmitted}
                  onDragStart={() => handleDragStart(step.id)}
                  onDragOver={(e) => handleDragOver(e, step.id)}
                  className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                    isCorrectOrder
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : isIncorrectOrder
                      ? 'bg-rose-50 border-rose-300 text-rose-950'
                      : 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                        isCorrectOrder
                          ? 'bg-emerald-600 text-white'
                          : isIncorrectOrder
                          ? 'bg-rose-600 text-white'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="text-xs sm:text-sm font-medium leading-relaxed flex-1">
                      <MathRenderer content={step.content} />
                    </div>
                  </div>

                  {/* Up / Down Controls */}
                  {!sequenceSubmitted && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleMoveStep(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Di chuyển lên"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => handleMoveStep(idx, 'down')}
                        disabled={idx === currentStepsOrder.length - 1}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Di chuyển xuống"
                      >
                        ▼
                      </button>
                    </div>
                  )}

                  {sequenceSubmitted && (
                    <div className="text-xs font-bold shrink-0">
                      {isCorrectOrder ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Đúng bước {step.correctOrder}
                        </span>
                      ) : (
                        <span className="text-rose-600 flex items-center gap-1">
                          <XCircle className="w-4 h-4 text-rose-600" /> Phải là bước {step.correctOrder}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Button & Results */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div>
              {sequenceResult && (
                <div className="text-xs font-bold text-slate-700">
                  Kết quả: {sequenceResult.correctCount} / {sequenceResult.total} bước đúng
                  {sequenceResult.isPerfect && (
                    <span className="ml-2 text-emerald-600 font-extrabold">🎉 Hoàn hảo! +500 điểm</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!sequenceSubmitted ? (
                <button
                  onClick={handleCheckSequence}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition cursor-pointer"
                >
                  Kiểm Tra & Chấm Điểm
                </button>
              ) : (
                <button
                  onClick={resetGameSession}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-extrabold shadow-sm transition cursor-pointer"
                >
                  Thử Lại Bài Này
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: SPEED QUIZ */}
      {gameMode === 'speed_quiz' && !isGameOver && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          {/* Question Counter & Meta */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
            <span className="font-extrabold text-blue-600">
              Câu hỏi {quizQuestionIndex + 1} / {questions.length}
            </span>
            <span className="text-slate-500 font-medium">{currentQuizQ.textbookRef}</span>
          </div>

          {/* Question Prompt */}
          <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            <MathRenderer content={currentQuizQ.prompt} />
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuizQ.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = quizSelectedOptionId === opt.id;
              const isCorrect = opt.isCorrect;

              let style = 'bg-slate-50/70 border-slate-200 hover:border-blue-400 text-slate-800';
              if (quizAnswered) {
                if (isCorrect) {
                  style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold';
                } else if (isSelected && !isCorrect) {
                  style = 'bg-rose-50 border-rose-400 text-rose-950 font-bold';
                } else {
                  style = 'opacity-40 bg-slate-50 border-slate-200 text-slate-600';
                }
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectQuizOption(opt.id)}
                  disabled={quizAnswered}
                  className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer ${style}`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                      quizAnswered && isCorrect
                        ? 'bg-emerald-600 text-white'
                        : quizAnswered && isSelected && !isCorrect
                        ? 'bg-rose-600 text-white'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    {letter}
                  </span>
                  <div className="text-xs sm:text-sm flex-1 pt-0.5">
                    <MathRenderer content={opt.text} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explanation if Answered */}
          {quizAnswered && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1 animate-in fade-in">
              <strong className="text-slate-900 block font-bold">Giải thích chi tiết:</strong>
              <div className="leading-relaxed">
                <MathRenderer content={currentQuizQ.explanation} />
              </div>
            </div>
          )}

          {/* Next Button */}
          {quizAnswered && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextQuizQuestion}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <span>{quizQuestionIndex + 1 < questions.length ? 'Câu Tiếp Theo' : 'Xem Kết Quả Chung Cuộc'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME OVER & SUMMARY MODAL / BANNER */}
      {isGameOver && (
        <div className="bg-gradient-to-b from-emerald-50/90 to-white rounded-3xl border-2 border-emerald-300 p-8 shadow-xl text-center space-y-6 animate-in zoom-in-95">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-100 text-emerald-700 shadow-xs">
            <Trophy className="w-10 h-10 animate-bounce" />
          </div>

          <div>
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest">
              Đấu Trường Hoàn Thành!
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {accuracyPct >= 80 ? '🎉 Xuất Sắc! Danh Hiệu Chiến Thần Toán Học' : accuracyPct >= 50 ? '👏 Rất Tốt! Hãy Tiếp Tục Rèn Luyện' : '💪 Cần Cố Gắng Hơn Ở Lần Sau'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mt-1">
              Bộ sách giáo khoa Toán THCS "Kết nối tri thức với cuộc sống" - NXB Giáo Dục Việt Nam
            </p>
          </div>

          {/* Big Scorecard */}
          <div className="max-w-md mx-auto grid grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-emerald-200 shadow-2xs">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Tổng Điểm</div>
              <div className="text-2xl font-black text-emerald-600">{score}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Độ Chính Xác</div>
              <div className="text-2xl font-black text-blue-600">{accuracyPct}%</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Chuỗi Cao Nhất</div>
              <div className="text-2xl font-black text-orange-600">{maxStreak}x</div>
            </div>
          </div>

          {/* Pedagogical Feedback Box */}
          <div className="max-w-2xl mx-auto bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 text-left text-xs text-emerald-950 space-y-2">
            <div className="font-extrabold flex items-center gap-2 text-emerald-900">
              <BookOpen className="w-4 h-4 text-emerald-700" />
              <span>Phản hồi học tập & Đề xuất bài học cần ôn lại:</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-slate-700 leading-relaxed text-[11px]">
              <li>
                <strong>Điểm mạnh:</strong> Bạn phản xạ tốt với các dạng bài nhận biết công thức toán học và chuyển vế đại số.
              </li>
              <li>
                <strong>Điểm cần lưu ý:</strong> Chú ý điều kiện xác định (<MathRenderer content="$A \ge 0, B > 0$" />) khi trục căn thức và dấu của nghiệm trong định lí Viète.
              </li>
              <li>
                <strong>SGK tham chiếu:</strong> Ôn lại các bài tập trong SGK Toán {selectedGrade.replace('Lớp ', '')} "Kết nối tri thức với cuộc sống" (Chương I & III) để đạt điểm tối đa ở các kỳ thi sắp tới.
              </li>
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={resetGameSession}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi Lại Trận Mới</span>
            </button>

            <button
              onClick={handleExportHtml}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Xuất File HTML Trò Chơi (Offline)</span>
            </button>
          </div>
        </div>
      )}
    </>
  )}

      {/* Teacher Mission Editor Modal */}
      {isEditorModalOpen && missionToEdit && (
        <TeacherMissionEditorModal
          mission={missionToEdit}
          isOpen={isEditorModalOpen}
          onClose={() => {
            setIsEditorModalOpen(false);
            setMissionToEdit(null);
          }}
          onSave={handleSaveMission}
        />
      )}
    </div>
  );
};
