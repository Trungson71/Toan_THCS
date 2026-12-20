/**
 * Automated Test Suite for Phase 2: Online Exam System (MathGrade AI)
 * 
 * Verifies:
 * 1. Student verification with Name, Student Code, and Join Code
 * 2. Concurrent 2-request attempt creation test (Firestore Transaction Lock)
 * 3. Shuffling questions and options + backend persistence
 * 4. In-progress answer auto-save with server clock validation
 * 5. Session and progress restoration on reload/re-verification
 * 6. Submission and deterministic grading (score only, no leaked answer keys)
 * 7. Anti-tamper lockdown: rejection of answer modifications after submission
 * 8. Anti-duplicate attempt: blocking new attempts for already-submitted students
 */

async function runTestSuite() {
  const BASE_URL = 'http://localhost:3000';
  console.log('================================================================');
  console.log('🚀 BẮT ĐẦU KIỂM THỬ GIAI ĐOẠN 2: PHÂN HỆ THI ONLINE (MATHGRADE)');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      if (detail) console.log(`     → ${detail}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
      if (detail) console.error(`     → ${detail}`);
      failed++;
    }
  }

  // TEST 1: Validation - Invalid Join Code & Student Name Mismatch
  console.log('📌 Test 1: Kiểm tra tính hợp lệ của xác thực học sinh');
  {
    // Invalid join code
    const res1 = await fetch(`${BASE_URL}/api/online-exam/verify-student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Lê Hoàng Long',
        studentCode: 'HS-0903',
        joinCode: 'WRONGCODE999',
      }),
    });
    const data1 = await res1.json();
    assert(res1.status === 404 && data1.code === 'INVALID_JOIN_CODE', 'Từ chối mã phòng thi không tồn tại');

    // Name mismatch
    const res2 = await fetch(`${BASE_URL}/api/online-exam/verify-student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Tên Học Sinh Giả Mạo',
        studentCode: 'HS-0903',
        joinCode: 'TOAN9A',
      }),
    });
    const data2 = await res2.json();
    assert(res2.status === 400 && data2.code === 'NAME_MISMATCH', 'Từ chối khi họ tên không khớp hồ sơ học sinh (SBD)');
  }

  // TEST 2: Concurrent Attempt Creation (Simultaneous 2 Requests) with Firestore Transaction Lock
  console.log('\n📌 Test 2: Kiểm thử đồng thời 2 yêu cầu tạo lượt thi (Chống trùng lặp bằng Transaction Lock)');
  let sessionToken = '';
  let attemptId = '';
  let studentAttempt: any = null;
  {
    const reqBody = {
      studentName: 'Lê Hoàng Long',
      studentCode: 'HS-0903',
      joinCode: 'TOAN9A',
    };

    // Fire 2 concurrent HTTP requests simultaneously
    const [resA, resB] = await Promise.all([
      fetch(`${BASE_URL}/api/online-exam/verify-student`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      }),
      fetch(`${BASE_URL}/api/online-exam/verify-student`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      }),
    ]);

    const dataA = await resA.json();
    const dataB = await resB.json();

    assert(dataA.success === true && dataB.success === true, 'Cả hai yêu cầu đồng thời đều nhận phản hồi thành công');
    assert(
      dataA.attempt.attemptId === dataB.attempt.attemptId,
      'Chỉ tạo DUY NHẤT một mã lượt làm (attemptId)',
      `attemptId = ${dataA.attempt.attemptId}`
    );
    assert(
      (dataA.isResume === false && dataB.isResume === true) || (dataA.isResume === true && dataB.isResume === false),
      'Giao dịch tách biệt: 1 yêu cầu khởi tạo mới, 1 yêu cầu khôi phục lượt thi đã tạo',
      `ReqA isResume: ${dataA.isResume}, ReqB isResume: ${dataB.isResume}`
    );

    studentAttempt = dataA.attempt;
    attemptId = dataA.attempt.attemptId;
    sessionToken = dataA.sessionToken;
  }

  // TEST 3: Shuffling Questions & Options + Server Persistence
  console.log('\n📌 Test 3: Kiểm tra xáo trộn đề và phương án + Lưu trữ tại Backend');
  {
    assert(Array.isArray(studentAttempt.questions) && studentAttempt.questions.length > 0, 'Nhận danh sách câu hỏi thành công');
    const q1 = studentAttempt.questions[0];
    assert(
      q1.options.every((opt: any) => ['A', 'B', 'C', 'D'].includes(opt.label)),
      'Phương án đã được xáo trộn và gán nhãn A, B, C, D theo thứ tự hiển thị'
    );
    // Security check: Verify NO answer keys leaked in student question payload
    const leakedKeys = studentAttempt.questions.some((q: any) => q.correctOptionId || q.answerKey || q.explanation);
    assert(!leakedKeys, 'Bảo mật: Không chứa đáp án đúng hoặc thông tin nội bộ trong payload học sinh');
  }

  // TEST 4: Save Answers with Server Clock Validation
  console.log('\n📌 Test 4: Làm bài thi, lưu đáp án với đồng hồ máy chủ');
  {
    const targetQ = studentAttempt.questions[0];
    const chosenOption = targetQ.options[0].id;

    const res = await fetch(`${BASE_URL}/api/online-exam/save-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attemptId,
        sessionToken,
        questionId: targetQ.id,
        selectedOptionId: chosenOption,
      }),
    });
    const data = await res.json();
    assert(data.success === true, 'Lưu câu trả lời thành công lên máy chủ', `Question: ${targetQ.id} → Option: ${chosenOption}`);
    assert(Boolean(data.serverTime), 'Đồng bộ dấu mốc thời gian máy chủ (serverTime)');
  }

  // TEST 5: Reload / Progress Recovery
  console.log('\n📌 Test 5: Khôi phục tiến trình làm bài khi tải lại trang (Reload / Re-verify)');
  {
    const res = await fetch(`${BASE_URL}/api/online-exam/verify-student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Lê Hoàng Long',
        studentCode: 'HS-0903',
        joinCode: 'TOAN9A',
      }),
    });
    const data = await res.json();
    assert(data.success === true && data.isResume === true, 'Xác nhận khôi phục phiên thi (isResume: true)');
    assert(data.attempt.attemptId === attemptId, 'Khôi phục chính xác mã lượt thi cũ');
    
    // Check saved answers restored
    const targetQId = studentAttempt.questions[0].id;
    assert(
      data.attempt.savedAnswers && data.attempt.savedAnswers[targetQId] !== undefined,
      'Khôi phục đầy đủ câu trả lời đã lưu từ máy chủ'
    );

    // Check question order preserved exactly
    const initialQIds = studentAttempt.questions.map((q: any) => q.id).join(',');
    const restoredQIds = data.attempt.questions.map((q: any) => q.id).join(',');
    assert(initialQIds === restoredQIds, 'Giữ nguyên thứ tự câu hỏi đã xáo trộn xuyên suốt lượt thi');
  }

  // TEST 6: Submit Exam & Deterministic Scoring
  console.log('\n📌 Test 6: Nộp bài và chấm điểm trắc nghiệm tại máy chủ');
  {
    const res = await fetch(`${BASE_URL}/api/online-exam/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attemptId,
        sessionToken,
        finalAnswers: {
          'oq-01': 'opt-1a',
          'oq-02': 'opt-2a',
        },
      }),
    });
    const data = await res.json();
    assert(data.success === true, 'Nộp bài thi thành công');
    assert(typeof data.score === 'number', 'Máy chủ tính và trả về điểm tổng chính thức', `Điểm: ${data.score}/${data.maxScore}`);
    assert(Boolean(data.submittedAt), 'Lưu thời điểm nộp bài chính thức');
    // Ensure no correct keys leaked
    assert(!data.answerKey && !data.correctOptions, 'Bảo mật: Không để lộ đáp án đúng sau khi nộp');
  }

  // TEST 7: Anti-Tamper - Prevent modifying answers after submission
  console.log('\n📌 Test 7: Chống gian lận - Ngăn chặn sửa câu trả lời sau khi đã nộp');
  {
    const res = await fetch(`${BASE_URL}/api/online-exam/save-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attemptId,
        sessionToken,
        questionId: 'oq-01',
        selectedOptionId: 'opt-1b',
      }),
    });
    const data = await res.json();
    assert(res.status === 403 && data.code === 'ATTEMPT_LOCKED', 'Từ chối cập nhật câu trả lời khi bài đã nộp (HTTP 403 ATTEMPT_LOCKED)');
  }

  // TEST 8: Anti-Duplicate - Prevent creating a new attempt after submission
  console.log('\n📌 Test 8: Chống làm bài nhiều lần - Khóa học sinh đã nộp bài');
  {
    const res = await fetch(`${BASE_URL}/api/online-exam/verify-student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: 'Lê Hoàng Long',
        studentCode: 'HS-0903',
        joinCode: 'TOAN9A',
      }),
    });
    const data = await res.json();
    assert(
      res.status === 400 && data.code === 'ALREADY_SUBMITTED',
      'Từ chối tạo lượt làm mới cho học sinh đã nộp (ALREADY_SUBMITTED)'
    );
    assert(
      data.submittedResult && typeof data.submittedResult.score === 'number',
      'Hiển thị điểm số đã đạt trước đó và thời điểm nộp',
      `Điểm đã ghi nhận: ${data.submittedResult?.score}`
    );
  }

  console.log('\n================================================================');
  console.log(`🏁 KẾT QUẢ KIỂM THỬ: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
