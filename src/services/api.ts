export interface ConfigResponse {
  hasApiKey: boolean;
  model: string;
  appName: string;
  version: string;
  mode: 'live' | 'sandbox';
}

export interface GenerateRubricRequest {
  examTopic: string;
  gradeLevel: string;
  questionText: string;
}

export interface GradeRequest {
  studentExamId?: string;
  studentNameHint?: string;
  studentCodeHint?: string;
  examTitle: string;
  rubric: any;
  images: Array<string | { data: string; mimeType?: string }>;
}

export async function fetchAppConfig(): Promise<ConfigResponse> {
  try {
    const res = await fetch('/api/config');
    if (!res.ok) throw new Error('Failed to fetch config');
    return await res.json();
  } catch (err) {
    console.warn('API config fetch failed, using fallback:', err);
    return {
      hasApiKey: false,
      model: 'gemini-3.8-flash',
      appName: 'MathGrade AI',
      version: '1.0.0',
      mode: 'sandbox',
    };
  }
}

export async function requestAiRubric(req: GenerateRubricRequest) {
  const res = await fetch('/api/generate-rubric', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Lỗi khi gọi API tạo barem');
  }
  return await res.json();
}

export async function requestAiGrading(req: GradeRequest) {
  const res = await fetch('/api/grade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Lỗi khi gọi AI chấm bài');
  }
  return await res.json();
}

// Online Exam Subsystem Client APIs
export async function fetchOnlineExams(teacherId?: string) {
  const url = teacherId ? `/api/online-exams?teacherId=${encodeURIComponent(teacherId)}` : '/api/online-exams';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Không thể tải danh sách bài thi online.');
  return await res.json();
}

export async function createOnlineExamApi(data: any) {
  const res = await fetch('/api/online-exams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi tạo đề thi online.');
  return json;
}

export async function toggleOnlineExamApi(id: string) {
  const res = await fetch(`/api/online-exams/${encodeURIComponent(id)}/toggle`, {
    method: 'PATCH',
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi bật/tắt đề thi.');
  return json;
}

export async function fetchOnlineExamAttemptsApi(id: string) {
  const res = await fetch(`/api/online-exams/${encodeURIComponent(id)}/attempts`);
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi tải danh sách lượt làm bài.');
  return json;
}

export async function verifyOnlineExamStudentApi(payload: {
  studentName: string;
  studentCode: string;
  joinCode: string;
}) {
  const res = await fetch('/api/online-exam/verify-student', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    const err: any = new Error(json.error || 'Xác thực học sinh thất bại.');
    err.code = json.code;
    err.submittedResult = json.submittedResult;
    throw err;
  }
  return json;
}

export async function saveOnlineExamAnswerApi(payload: {
  attemptId: string;
  sessionToken: string;
  questionId: string;
  selectedOptionId: string;
}) {
  const res = await fetch('/api/online-exam/save-answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi lưu đáp án.');
  return json;
}

export async function submitOnlineExamApi(payload: {
  attemptId: string;
  sessionToken: string;
  finalAnswers: Record<string, string>;
}) {
  const res = await fetch('/api/online-exam/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi nộp bài.');
  return json;
}

export async function reopenOnlineExamAttemptApi(payload: {
  teacherId: string;
  attemptId: string;
  reason: string;
}) {
  const res = await fetch('/api/online-exam/teacher/reopen-attempt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Lỗi khi mở lại lượt làm bài.');
  return json;
}

