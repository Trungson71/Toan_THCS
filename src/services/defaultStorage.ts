/**
 * Hệ thống Lưu trữ Mặc định (Default Local & In-Memory Storage)
 * Thay thế hoàn toàn lưu trữ Firestore, bảo đảm dữ liệu luôn sẵn sàng,
 * tải tức thì và tự động lưu bền vững trong trình duyệt (localStorage).
 */

import { 
  OnlineExam, 
  OnlineExamAttempt, 
  Exam, 
  StudentSubmission, 
  Classroom, 
  Student, 
  Teacher,
  GradingAuditLog,
  QuestionIllustration,
  QuestionBankEntry
} from '../types/exam';
import { TeacherMission, StudentMissionSubmission } from '../types/interactiveMission';

import { initialExams } from '../data/sampleExams';
import { initialSubmissions } from '../data/sampleSubmissions';
import { initialClasses, initialStudents, initialTeachers } from '../data/sampleClasses';

// Storage Keys
const STORAGE_KEYS = {
  USER_PROFILE: 'mathgrade_user_profile',
  CLASSES: 'mathgrade_classes',
  STUDENTS: 'mathgrade_students',
  ONLINE_EXAMS: 'mathgrade_online_exams',
  ONLINE_ATTEMPTS: 'mathgrade_online_attempts',
  WRITTEN_EXAMS: 'mathgrade_written_exams',
  SUBMISSIONS: 'mathgrade_student_submissions',
  QUESTION_BANK: 'mathgrade_question_bank',
  AUDIT_LOGS: 'mathgrade_audit_logs',
  CUSTOM_MISSIONS: 'mathgrade_custom_missions',
  MISSION_SUBMISSIONS: 'mathgrade_mission_submissions',
};

// In-memory fallback if localStorage is disabled or fails
const memoryCache: Record<string, any> = {};

function safeGetItem<T>(key: string, defaultValue: T): T {
  if (memoryCache[key] !== undefined) {
    return memoryCache[key] as T;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored) as T;
        memoryCache[key] = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`[DefaultStorage] Failed to read key ${key} from localStorage, using memory:`, err);
  }
  return defaultValue;
}

function safeSetItem<T>(key: string, value: T): void {
  memoryCache[key] = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (err) {
    console.warn(`[DefaultStorage] Failed to write key ${key} to localStorage:`, err);
  }
}

// ==========================================
// 1. HỒ SƠ NGƯỜI DÙNG & LỚP HỌC (PROFILES & ROSTERS)
// ==========================================

export async function saveUserProfile(user: Teacher): Promise<void> {
  const users = safeGetItem<Record<string, Teacher>>(STORAGE_KEYS.USER_PROFILE, {});
  users[user.id] = {
    ...user,
  };
  safeSetItem(STORAGE_KEYS.USER_PROFILE, users);
}

export async function loadUserProfile(userId: string): Promise<Teacher | null> {
  const users = safeGetItem<Record<string, Teacher>>(STORAGE_KEYS.USER_PROFILE, {});
  if (users[userId]) {
    return users[userId];
  }
  const found = initialTeachers.find(t => t.id === userId);
  return found || null;
}

export async function saveClassroomToStorage(classroom: Classroom): Promise<void> {
  const list = await loadClassroomsFromStorage();
  const idx = list.findIndex(c => c.id === classroom.id);
  if (idx >= 0) {
    list[idx] = classroom;
  } else {
    list.push(classroom);
  }
  safeSetItem(STORAGE_KEYS.CLASSES, list);
}

export async function loadClassroomsFromStorage(): Promise<Classroom[]> {
  return safeGetItem<Classroom[]>(STORAGE_KEYS.CLASSES, initialClasses);
}

export async function saveStudentToStorage(student: Student): Promise<void> {
  const list = await loadStudentsFromStorage();
  const idx = list.findIndex(s => s.id === student.id);
  if (idx >= 0) {
    list[idx] = student;
  } else {
    list.push(student);
  }
  safeSetItem(STORAGE_KEYS.STUDENTS, list);
}

export async function loadStudentsFromStorage(): Promise<Student[]> {
  return safeGetItem<Student[]>(STORAGE_KEYS.STUDENTS, initialStudents);
}

// ==========================================
// 2. NGÂN HÀNG CÂU HỎI TOÁN THCS (QUESTION BANK)
// ==========================================

export type { QuestionBankEntry };

export async function saveQuestionToBank(item: QuestionBankEntry): Promise<void> {
  const list = await loadQuestionBank();
  const idx = list.findIndex(q => q.id === item.id);
  if (idx >= 0) {
    list[idx] = item;
  } else {
    list.unshift(item);
  }
  safeSetItem(STORAGE_KEYS.QUESTION_BANK, list);
}

export async function deleteQuestionFromBank(questionId: string): Promise<void> {
  const list = await loadQuestionBank();
  const filtered = list.filter(q => q.id !== questionId);
  safeSetItem(STORAGE_KEYS.QUESTION_BANK, filtered);
}

export async function loadQuestionBank(gradeLevel?: string): Promise<QuestionBankEntry[]> {
  let list = safeGetItem<QuestionBankEntry[] | null>(STORAGE_KEYS.QUESTION_BANK, null);
  if (!list) {
    const { initialQuestionBank } = await import('../data/sampleQuestionBank');
    list = initialQuestionBank;
    safeSetItem(STORAGE_KEYS.QUESTION_BANK, list);
  }
  if (gradeLevel && gradeLevel !== 'Tất cả') {
    return list.filter(q => q.gradeLevel === gradeLevel);
  }
  return list;
}

export async function seedQuestionBankIfEmpty(): Promise<QuestionBankEntry[]> {
  const existing = safeGetItem<QuestionBankEntry[]>(STORAGE_KEYS.QUESTION_BANK, []);
  const { initialQuestionBank } = await import('../data/sampleQuestionBank');
  if (!existing || existing.length === 0) {
    safeSetItem(STORAGE_KEYS.QUESTION_BANK, initialQuestionBank);
    return initialQuestionBank;
  }
  const existingIds = new Set(existing.map(q => q.id));
  const missing = initialQuestionBank.filter(q => !existingIds.has(q.id));
  if (missing.length > 0) {
    const merged = [...existing, ...missing];
    safeSetItem(STORAGE_KEYS.QUESTION_BANK, merged);
    return merged;
  }
  return existing;
}

// ==========================================
// 3. ĐỀ THI TRỰC TUYẾN & TỰ LUẬN (ONLINE & WRITTEN EXAMS)
// ==========================================

export async function saveOnlineExamToStorage(exam: OnlineExam): Promise<void> {
  const list = await loadOnlineExamsFromStorage();
  const idx = list.findIndex(e => e.id === exam.id);
  if (idx >= 0) {
    list[idx] = exam;
  } else {
    list.unshift(exam);
  }
  safeSetItem(STORAGE_KEYS.ONLINE_EXAMS, list);
}

export async function loadOnlineExamsFromStorage(): Promise<OnlineExam[]> {
  const stored = safeGetItem<OnlineExam[] | null>(STORAGE_KEYS.ONLINE_EXAMS, null);
  if (stored && stored.length > 0) {
    return stored;
  }
  const { initialOnlineExams } = await import('../data/sampleOnlineExams');
  safeSetItem(STORAGE_KEYS.ONLINE_EXAMS, initialOnlineExams);
  return initialOnlineExams;
}

export async function saveWrittenExamToStorage(exam: Exam): Promise<void> {
  const list = await loadWrittenExamsFromStorage();
  const idx = list.findIndex(e => e.id === exam.id);
  if (idx >= 0) {
    list[idx] = exam;
  } else {
    list.unshift(exam);
  }
  safeSetItem(STORAGE_KEYS.WRITTEN_EXAMS, list);
}

export async function loadWrittenExamsFromStorage(): Promise<Exam[]> {
  return safeGetItem<Exam[]>(STORAGE_KEYS.WRITTEN_EXAMS, initialExams);
}

// ==========================================
// 4. LỊCH SỬ LÀM BÀI & PHIÊN THI (EXAM ATTEMPTS & HISTORY)
// ==========================================

export async function saveOnlineAttemptToStorage(
  attempt: Partial<OnlineExamAttempt> & { attemptId?: string; id?: string }
): Promise<void> {
  const docId = attempt.attemptId || attempt.id || `att-${Date.now()}`;
  const list = await loadOnlineAttemptsFromStorage();
  const fullAttempt: OnlineExamAttempt = {
    attemptId: docId,
    id: docId,
    examId: attempt.examId || '',
    studentId: attempt.studentId || attempt.studentCode || '',
    studentCode: attempt.studentCode || '',
    studentName: attempt.studentName || '',
    className: attempt.className || '',
    status: attempt.status || 'submitted',
    startedAt: attempt.startedAt || new Date().toISOString(),
    deadlineAt: attempt.deadlineAt || new Date().toISOString(),
    submittedAt: attempt.submittedAt || new Date().toISOString(),
    questionOrder: attempt.questionOrder || [],
    shuffledOptions: attempt.shuffledOptions || {},
    answers: attempt.answers || {},
    score: attempt.score,
    maxScore: attempt.maxScore || 10,
    correctCount: attempt.correctCount,
    createdAt: attempt.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...attempt
  };

  const idx = list.findIndex(a => a.attemptId === docId || a.id === docId);
  if (idx >= 0) {
    list[idx] = fullAttempt;
  } else {
    list.unshift(fullAttempt);
  }
  safeSetItem(STORAGE_KEYS.ONLINE_ATTEMPTS, list);
}

export async function loadOnlineAttemptsFromStorage(examId?: string): Promise<OnlineExamAttempt[]> {
  const list = safeGetItem<OnlineExamAttempt[]>(STORAGE_KEYS.ONLINE_ATTEMPTS, [
    {
      attemptId: 'att-sample-1',
      id: 'att-sample-1',
      examId: 'oexam-01',
      studentId: 'HS-0902',
      studentCode: 'HS-0902',
      studentName: 'Nguyễn Văn An',
      className: '9A1',
      status: 'submitted',
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      deadlineAt: new Date(Date.now() - 900000).toISOString(),
      submittedAt: new Date(Date.now() - 1000000).toISOString(),
      questionOrder: ['oq-01', 'oq-02', 'oq-03', 'oq-04'],
      shuffledOptions: {},
      answers: { 'oq-01': 'opt-1a', 'oq-02': 'opt-2a', 'oq-03': 'opt-3a', 'oq-04': 'opt-4a' },
      score: 9.0,
      maxScore: 10,
      correctCount: 4,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      updatedAt: new Date(Date.now() - 1000000).toISOString(),
    }
  ]);
  if (examId) {
    return list.filter(a => a.examId === examId);
  }
  return list;
}

export async function loadStudentAttemptsHistory(studentCode: string): Promise<OnlineExamAttempt[]> {
  const list = await loadOnlineAttemptsFromStorage();
  const normalized = studentCode.trim().toUpperCase();
  return list.filter(a => a.studentCode?.trim().toUpperCase() === normalized);
}

// ==========================================
// 5. KẾT QUẢ CHẤM & BÀI THI HỌC SINH (RESULTS & SUBMISSIONS)
// ==========================================

export async function saveStudentSubmissionToStorage(submission: StudentSubmission): Promise<void> {
  const list = await loadStudentSubmissionsFromStorage();
  const idx = list.findIndex(s => s.id === submission.id);
  if (idx >= 0) {
    list[idx] = submission;
  } else {
    list.unshift(submission);
  }
  safeSetItem(STORAGE_KEYS.SUBMISSIONS, list);
}

export async function loadStudentSubmissionsFromStorage(examId?: string): Promise<StudentSubmission[]> {
  const list = safeGetItem<StudentSubmission[]>(STORAGE_KEYS.SUBMISSIONS, initialSubmissions);
  if (examId) {
    return list.filter(s => s.examId === examId);
  }
  return list;
}

export async function saveAuditLogToStorage(log: GradingAuditLog): Promise<void> {
  const list = safeGetItem<GradingAuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  const docId = log.id || `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  list.unshift({ ...log, id: docId });
  safeSetItem(STORAGE_KEYS.AUDIT_LOGS, list.slice(0, 100)); // Keep last 100 logs
}

export async function loadAuditLogsFromStorage(): Promise<GradingAuditLog[]> {
  return safeGetItem<GradingAuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
}

// ==========================================
// 8. NHIỆM VỤ & BÀI TẬP TƯƠNG TÁC (TEACHER MISSIONS & RESULTS)
// ==========================================

export async function loadTeacherMissionsFromStorage(): Promise<TeacherMission[]> {
  const missions = safeGetItem<TeacherMission[]>(STORAGE_KEYS.CUSTOM_MISSIONS, []);
  if (missions.length === 0) {
    // Seed with initial authentic missions from SGK Kết Nối Tri Thức
    const { INITIAL_TEACHER_MISSIONS } = await import('../data/sampleTeacherMissions');
    safeSetItem(STORAGE_KEYS.CUSTOM_MISSIONS, INITIAL_TEACHER_MISSIONS);
    return INITIAL_TEACHER_MISSIONS;
  }
  return missions;
}

export async function saveTeacherMissionToStorage(mission: TeacherMission): Promise<void> {
  const missions = await loadTeacherMissionsFromStorage();
  const index = missions.findIndex(m => m.id === mission.id);
  const now = new Date().toISOString();
  const updatedMission: TeacherMission = {
    ...mission,
    updatedAt: now,
    createdAt: mission.createdAt || now,
  };

  if (index >= 0) {
    missions[index] = updatedMission;
  } else {
    missions.unshift(updatedMission);
  }
  safeSetItem(STORAGE_KEYS.CUSTOM_MISSIONS, missions);
}

export async function deleteTeacherMissionFromStorage(missionId: string): Promise<void> {
  const missions = await loadTeacherMissionsFromStorage();
  const filtered = missions.filter(m => m.id !== missionId);
  safeSetItem(STORAGE_KEYS.CUSTOM_MISSIONS, filtered);
}

export async function loadMissionSubmissionsFromStorage(missionId?: string): Promise<StudentMissionSubmission[]> {
  const list = safeGetItem<StudentMissionSubmission[]>(STORAGE_KEYS.MISSION_SUBMISSIONS, []);
  if (missionId) {
    return list.filter(s => s.missionId === missionId);
  }
  return list;
}

export async function saveMissionSubmissionToStorage(submission: StudentMissionSubmission): Promise<void> {
  const list = safeGetItem<StudentMissionSubmission[]>(STORAGE_KEYS.MISSION_SUBMISSIONS, []);
  const docId = submission.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const finalSub = { ...submission, id: docId };
  list.unshift(finalSub);
  safeSetItem(STORAGE_KEYS.MISSION_SUBMISSIONS, list);
}

export async function loadStudentMissionHistory(studentCode: string): Promise<StudentMissionSubmission[]> {
  const list = await loadMissionSubmissionsFromStorage();
  return list.filter(s => s.studentCode.toUpperCase().trim() === studentCode.toUpperCase().trim());
}

// ==========================================
// RESET & DIAGNOSTICS
// ==========================================

export function resetAllDataToDefault(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      Object.values(STORAGE_KEYS).forEach(k => window.localStorage.removeItem(k));
    }
  } catch (e) {
    console.error('Reset error:', e);
  }
}

export function getDefaultStorageStatus() {
  return {
    type: 'default_local_storage',
    isReady: true,
    storageEngine: typeof window !== 'undefined' && window.localStorage ? 'LocalStorage' : 'InMemory',
    statusText: 'Hệ thống lưu trữ mặc định hoạt động ổn định',
  };
}
