/**
 * Default Storage Provider
 * Thay thế hoàn toàn Firestore bằng cơ chế Lưu Trữ Mặc Định (Default Storage).
 * Đảm bảo tương thích ngược 100% với các hàm gọi hiện tại, không phụ thuộc Firestore Cloud.
 */

import { 
  saveUserProfile as saveUserDefault,
  loadUserProfile as loadUserDefault,
  saveClassroomToStorage,
  loadClassroomsFromStorage,
  saveStudentToStorage,
  loadStudentsFromStorage,
  saveOnlineExamToStorage,
  loadOnlineExamsFromStorage,
  saveWrittenExamToStorage,
  loadWrittenExamsFromStorage,
  saveOnlineAttemptToStorage,
  loadOnlineAttemptsFromStorage,
  loadStudentAttemptsHistory as loadHistoryDefault,
  saveStudentSubmissionToStorage,
  loadStudentSubmissionsFromStorage,
  saveQuestionToBank as saveQBankDefault,
  deleteQuestionFromBank as deleteQBankDefault,
  loadQuestionBank as loadQBankDefault,
  seedQuestionBankIfEmpty as seedQBankDefault,
  saveAuditLogToStorage,
  getDefaultStorageStatus,
  resetAllDataToDefault,
  QuestionBankEntry as QBankEntryType
} from './defaultStorage';

import { 
  Teacher, 
  Classroom, 
  Student, 
  OnlineExam, 
  Exam, 
  OnlineExamAttempt, 
  StudentSubmission, 
  GradingAuditLog 
} from '../types/exam';

export type QuestionBankEntry = QBankEntryType;

// ==========================================
// MOCK / NOOP AUTH & DB EXPORTS (FOR SAFETY)
// ==========================================
export const db = null as any;
export const auth = null as any;

export async function testFirestoreConnection(): Promise<boolean> {
  console.log('[Storage] Đang sử dụng hệ thống Lưu Trữ Mặc Định (Default Storage).');
  return true;
}

export function getFirestoreSyncStatus(): boolean {
  return true;
}

export { getDefaultStorageStatus, resetAllDataToDefault };

// ==========================================
// 1. HỒ SƠ NGƯỜI DÙNG & LỚP HỌC
// ==========================================
export const saveUserProfile = saveUserDefault;
export const loadUserProfile = loadUserDefault;

export async function saveClassroomToFirestore(classroom: Classroom): Promise<void> {
  return saveClassroomToStorage(classroom);
}

export async function loadClassroomsFromFirestore(): Promise<Classroom[]> {
  return loadClassroomsFromStorage();
}

export async function saveStudentToFirestore(student: Student): Promise<void> {
  return saveStudentToStorage(student);
}

export async function loadStudentsFromFirestore(): Promise<Student[]> {
  return loadStudentsFromStorage();
}

// ==========================================
// 2. NGÂN HÀNG CÂU HỎI
// ==========================================
export const saveQuestionToBank = saveQBankDefault;
export const deleteQuestionFromBank = deleteQBankDefault;
export const loadQuestionBank = loadQBankDefault;
export const seedQuestionBankIfEmpty = seedQBankDefault;

// ==========================================
// 3. ĐỀ THI
// ==========================================
export async function saveOnlineExamToFirestore(exam: OnlineExam): Promise<void> {
  return saveOnlineExamToStorage(exam);
}

export async function loadOnlineExamsFromFirestore(): Promise<OnlineExam[]> {
  return loadOnlineExamsFromStorage();
}

export async function saveWrittenExamToFirestore(exam: Exam): Promise<void> {
  return saveWrittenExamToStorage(exam);
}

export async function loadWrittenExamsFromFirestore(): Promise<Exam[]> {
  return loadWrittenExamsFromStorage();
}

// ==========================================
// 4. LỊCH SỬ LÀM BÀI
// ==========================================
export async function saveOnlineAttemptToFirestore(
  attempt: Partial<OnlineExamAttempt> & { attemptId?: string; id?: string }
): Promise<void> {
  return saveOnlineAttemptToStorage(attempt);
}

export async function loadOnlineAttemptsFromFirestore(examId?: string): Promise<OnlineExamAttempt[]> {
  return loadOnlineAttemptsFromStorage(examId);
}

export const loadStudentAttemptsHistory = loadHistoryDefault;

// ==========================================
// 5. KẾT QUẢ CHẤM ĐIỂM
// ==========================================
export async function saveStudentSubmissionToFirestore(submission: StudentSubmission): Promise<void> {
  return saveStudentSubmissionToStorage(submission);
}

export async function loadStudentSubmissionsFromFirestore(examId?: string): Promise<StudentSubmission[]> {
  return loadStudentSubmissionsFromStorage(examId);
}

export async function saveAuditLogToFirestore(log: GradingAuditLog): Promise<void> {
  return saveAuditLogToStorage(log);
}
