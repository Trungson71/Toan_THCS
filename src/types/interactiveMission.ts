import { GradeLevel } from '../data/interactiveMathData';

export type MissionQuestionType = 'speed_quiz' | 'matching' | 'sequence';

export interface QuizOptionItem {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MatchingPairItem {
  id: string;
  concept: string;
  formula: string;
  explanation?: string;
}

export interface SequenceStepItem {
  id: string;
  content: string;
  correctOrder: number;
  hint?: string;
}

export interface TeacherMissionQuestion {
  id: string;
  type: MissionQuestionType;
  prompt: string;
  points: number;
  timeLimitSecs?: number;
  options?: QuizOptionItem[];
  pairs?: MatchingPairItem[];
  steps?: SequenceStepItem[];
  explanation?: string;
  textbookRef?: string;
}

export interface TeacherMissionRules {
  totalTimeMinutes: number;
  passingScorePercent: number; // e.g. 70 means >= 70% is Pass
  allowRetry: boolean;
  shuffleQuestions: boolean;
  showInstantFeedback: boolean;
  strictTimer: boolean;
}

export interface TeacherMission {
  id: string;
  title: string;
  description: string;
  gradeLevel: GradeLevel;
  chapter: string;
  lesson: string;
  rules: TeacherMissionRules;
  totalPoints: number;
  questions: TeacherMissionQuestion[];
  createdAt: string;
  updatedAt: string;
  authorName: string;
  isPublished: boolean;
}

export interface QuestionSubmissionResult {
  questionId: string;
  prompt: string;
  type: MissionQuestionType;
  pointsEarned: number;
  maxPoints: number;
  isCorrect: boolean;
  studentAnswer: any;
  correctAnswer: any;
  explanation?: string;
  textbookRef?: string;
}

export interface StudentMissionSubmission {
  id: string;
  missionId: string;
  missionTitle: string;
  studentName: string;
  studentCode: string;
  gradeLevel: GradeLevel;
  submittedAt: string;
  score: number;
  maxScore: number;
  scorePercent: number;
  isPassed: boolean;
  timeSpentSeconds: number;
  questionResults: QuestionSubmissionResult[];
}
