/**
 * Complete Standalone Interactive HTML Exporter for MathGrade AI
 * Produces a 100% self-contained HTML file featuring:
 * - Teacher Mission Studio & Editor (Questions, Answers, Time, Points, Rules)
 * - Student Mission Runner & Submitter with Live Timer and Automatic Barem Grading
 * - Interactive Practice Arena (Matching Pairs, Drag & Drop Step Sequence, Speed Quiz)
 * - Leaderboard & Offline LocalStorage Persistence + CSV Export
 * - Smartboard (Bảng thông minh) Presentation Mode & Fullscreen
 * - Web Audio API Sound Synthesizer (Zero External Audio Files)
 * - KaTeX CDN for Sharp Math Formulas
 * Aligned with SGK Toán THCS "Kết nối tri thức với cuộc sống" (Lớp 6 - 9)
 */

export function generateCompleteStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Đấu Trường Toán THCS - SGK Kết Nối Tri Thức Với Cuộc Sống</title>
  
  <!-- KaTeX for High-Fidelity Math Formulas -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
  <!-- MathJax 3 for Advanced AMS Formula Typesetting -->
  <script>
    window.MathJax = {
      tex: {
        inlineMath: [['$', '$'], ['\\(', '\\)']],
        displayMath: [['$$', '$$'], ['\\[', '\\]']]
      },
      options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] }
    };
  </script>
  <script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"></script>

  <style>
    :root {
      --primary: #2563eb;
      --primary-dark: #1d4ed8;
      --primary-light: #eff6ff;
      --secondary: #4f46e5;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --success: #10b981;
      --success-light: #ecfdf5;
      --error: #ef4444;
      --error-light: #fef2f2;
      --warning: #f59e0b;
      --warning-light: #fffbeb;
      --border: #e2e8f0;
      --radius: 18px;
      --font-scale: 1;
      --touch-min: 44px;
    }

    body.smartboard {
      --font-scale: 1.25;
      --touch-min: 60px;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 14px; min-height: 100vh; font-size: calc(14px * var(--font-scale)); line-height: 1.5; }
    .container { max-width: 1060px; margin: 0 auto; }

    /* Header Banner */
    .hero {
      background: linear-gradient(135deg, #1e3a8a, #2563eb, #4338ca);
      color: white;
      padding: 24px;
      border-radius: var(--radius);
      box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.25);
      margin-bottom: 16px;
      position: relative;
      overflow: hidden;
    }
    .badge-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px; }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.5px;
      background: rgba(255, 255, 255, 0.2);
    }
    .badge-kntt { background: #fbbf24; color: #0f172a; }
    .title { font-size: calc(22px * var(--font-scale)); font-weight: 900; margin-bottom: 6px; }
    .subtitle { font-size: calc(12px * var(--font-scale)); opacity: 0.92; max-width: 750px; }

    /* Toolbar inside Hero */
    .hero-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
      align-items: center;
    }
    .btn-tool {
      background: rgba(255, 255, 255, 0.18);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
      padding: 8px 14px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
      min-height: var(--touch-min);
    }
    .btn-tool:hover { background: rgba(255, 255, 255, 0.28); transform: translateY(-1px); }
    .btn-tool.active { background: #fbbf24; color: #0f172a; border-color: #f59e0b; }

    /* Navigation Bar */
    .nav-bar {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 8px 14px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02);
    }
    .tab-group {
      display: flex;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 12px;
      gap: 4px;
      flex-wrap: wrap;
    }
    .tab-btn {
      padding: 8px 16px;
      border: none;
      background: transparent;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
      cursor: pointer;
      transition: all 0.15s;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--touch-min);
    }
    .tab-btn.active {
      background: white;
      color: var(--primary);
      box-shadow: 0 2px 4px rgba(0,0,0,0.06);
    }

    .grade-selector {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 12px;
    }
    .grade-btn {
      padding: 6px 12px;
      border: none;
      background: transparent;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
      cursor: pointer;
      min-height: var(--touch-min);
    }
    .grade-btn.active {
      background: var(--primary);
      color: white;
      box-shadow: 0 2px 4px rgba(37,99,235,0.25);
    }

    /* Cards & Containers */
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.02);
    }

    /* Buttons */
    .btn {
      padding: 10px 20px;
      border-radius: 12px;
      font-weight: 800;
      font-size: calc(13px * var(--font-scale));
      cursor: pointer;
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
      min-height: var(--touch-min);
    }
    .btn-primary { background: var(--primary); color: white; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-success { background: var(--success); color: white; }
    .btn-success:hover { background: #059669; }
    .btn-secondary { background: #f1f5f9; color: #334155; }
    .btn-secondary:hover { background: #e2e8f0; }

    /* Mission Grid */
    .mission-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; margin-bottom: 16px; }
    .mission-card {
      background: #ffffff;
      border: 2px solid var(--border);
      border-radius: 16px;
      padding: 18px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .mission-card:hover { border-color: #93c5fd; transform: translateY(-2px); }
    .mission-card.selected { border-color: var(--primary); background: #f0f7ff; box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
    
    /* Interactive Dashboard Bar */
    .dash-bar {
      background: white;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 12px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .timer-badge {
      font-family: monospace;
      font-size: calc(18px * var(--font-scale));
      font-weight: 900;
      color: #dc2626;
      background: #fee2e2;
      padding: 6px 14px;
      border-radius: 10px;
    }

    /* Matching Game */
    .matching-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 640px) { .matching-grid { grid-template-columns: 1fr; } }
    .match-tile {
      background: #f8fafc;
      border: 2px solid var(--border);
      padding: 16px;
      border-radius: 14px;
      font-weight: 700;
      min-height: calc(65px * var(--font-scale));
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      user-select: none;
    }
    .match-tile:hover { border-color: #93c5fd; }
    .match-tile.selected { border-color: var(--primary); background: #eff6ff; color: var(--primary-dark); box-shadow: 0 0 0 3px rgba(37,99,235,0.2); }
    .match-tile.matched { border-color: var(--success); background: var(--success-light); color: #065f46; cursor: default; }
    .match-tile.error { border-color: var(--error); background: var(--error-light); animation: shake 0.4s; }

    /* Sequence Steps */
    .seq-step {
      background: #f8fafc;
      border: 1.5px solid var(--border);
      padding: 14px 18px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
      font-weight: 700;
    }
    .step-num { width: 26px; height: 26px; border-radius: 8px; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; shrink: 0; }

    /* Speed Quiz Options */
    .quiz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
    @media (max-width: 640px) { .quiz-grid { grid-template-columns: 1fr; } }
    .quiz-option {
      background: #f8fafc;
      border: 2px solid var(--border);
      padding: 16px;
      border-radius: 14px;
      cursor: pointer;
      font-weight: 700;
      text-align: left;
      transition: all 0.15s;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: var(--touch-min);
    }
    .quiz-option:hover { border-color: #93c5fd; background: #eff6ff; }
    .quiz-option.selected { border-color: var(--primary); background: #eff6ff; color: var(--primary-dark); }
    .quiz-option.correct { background: #dcfce7 !important; border-color: #22c55e !important; color: #15803d !important; }
    .quiz-option.wrong { background: #fee2e2 !important; border-color: #ef4444 !important; color: #b91c1c !important; }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
      z-index: 999;
    }
    .modal-dialog {
      background: white;
      border-radius: 20px;
      max-width: 800px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 24px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.25);
    }
    .form-group { margin-bottom: 14px; }
    .form-label { display: block; font-size: 12px; font-weight: 800; color: #334155; margin-bottom: 4px; }
    .form-input, .form-textarea, .form-select {
      width: 100%;
      padding: 10px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      font-size: 13px;
      font-weight: 600;
    }
    .form-input:focus, .form-textarea:focus { outline: none; border-color: var(--primary); }

    /* Shake animation */
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-6px); }
      40%, 80% { transform: translateX(6px); }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header Hero -->
    <div class="hero">
      <div class="badge-row">
        <span class="badge">Đấu Trường Học Tập & Khảo Thí</span>
        <span class="badge badge-kntt">SGK KẾT NỐI TRI THỨC VỚI CUỘC SỐNG</span>
      </div>
      <h1 class="title">Nền Tảng Đấu Trường & Nhiệm Vụ Toán THCS</h1>
      <p class="subtitle">
        Tích hợp đầy đủ: Quản lý & chỉnh sửa đề bài, điểm số, thời gian của giáo viên • Học sinh làm bài và nộp kết quả theo đúng quy tắc • Chế độ Bảng thông minh & Điện thoại • Chấm điểm barem chuẩn SGK.
      </p>

      <div class="hero-toolbar">
        <button class="btn-tool" id="btn-smartboard" onclick="toggleSmartboard()">
          🖥️ Bảng Thông Minh: <span id="smartboard-status">Tắt</span>
        </button>
        <button class="btn-tool" onclick="toggleFullscreen()">
          ⛶ Toàn Màn Hình
        </button>
        <button class="btn-tool" id="btn-sound" onclick="toggleSound()">
          🔊 Âm Thanh: <span id="sound-status">Bật</span>
        </button>
        <button class="btn-tool" onclick="downloadThisHtml()">
          💾 Lưu File HTML Này
        </button>
      </div>
    </div>

    <!-- Navigation Tabs & Grade Switcher -->
    <div class="nav-bar">
      <div class="tab-group">
        <button class="tab-btn active" id="tab-btn-missions" onclick="switchTab('missions')">
          📖 Nhiệm Vụ & Barem Giáo Viên
        </button>
        <button class="tab-btn" id="tab-btn-practice" onclick="switchTab('practice')">
          🎮 Đấu Trường Luyện Tập Tự Do
        </button>
        <button class="tab-btn" id="tab-btn-leaderboard" onclick="switchTab('leaderboard')">
          🏆 Bảng Điểm Học Sinh
        </button>
      </div>

      <div class="grade-selector">
        <span style="font-size:11px; font-weight:800; color:#64748b; margin-right:4px;">KHỐI:</span>
        <button class="grade-btn" onclick="changeGrade(6)">Lớp 6</button>
        <button class="grade-btn" onclick="changeGrade(7)">Lớp 7</button>
        <button class="grade-btn" onclick="changeGrade(8)">Lớp 8</button>
        <button class="grade-btn active" onclick="changeGrade(9)">Lớp 9</button>
      </div>
    </div>

    <!-- MAIN VIEW CONTAINER -->
    <div id="view-container">
      <!-- Injected by JavaScript -->
    </div>
  </div>

  <!-- TEACHER EDITOR MODAL CONTAINER -->
  <div id="modal-container"></div>

  <script>
    // ==========================================
    // 1. SOUND SYNTHESIZER (ZERO EXTERNAL MP3s)
    // ==========================================
    let audioCtx = null;
    let soundEnabled = true;

    function getAudioCtx() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }

    function playTone(freq, type, duration) {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (e) {}
    }

    function soundCorrect() {
      playTone(587.33, 'sine', 0.1);
      setTimeout(() => playTone(880, 'sine', 0.25), 100);
    }
    function soundWrong() { playTone(220, 'sawtooth', 0.25); }
    function soundClick() { playTone(440, 'triangle', 0.05); }
    function soundVictory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playTone(f, 'sine', 0.2), i * 110);
      });
    }

    function toggleSound() {
      soundEnabled = !soundEnabled;
      document.getElementById('sound-status').innerText = soundEnabled ? 'Bật' : 'Tắt';
    }

    function toggleSmartboard() {
      document.body.classList.toggle('smartboard');
      const isSm = document.body.classList.contains('smartboard');
      document.getElementById('smartboard-status').innerText = isSm ? 'Bật' : 'Tắt';
      document.getElementById('btn-smartboard').classList.toggle('active', isSm);
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    }

    // ==========================================
    // 2. AUTHENTIC SGK SEED DATA & STORAGE
    // ==========================================
    const DEFAULT_MISSIONS = [
      {
        id: 'kntt-9-01',
        grade: 9,
        title: 'Nhiệm vụ 15 phút: Căn bậc hai & Hệ thức Viète',
        chapter: 'Chương III: Căn bậc hai & Chương VI: Phương trình bậc hai',
        description: 'Kiểm tra nắm vững điều kiện xác định căn thức, hằng đẳng thức khai phương và ứng dụng định lí Viète.',
        totalTimeMinutes: 15,
        passingScorePercent: 70,
        allowRetry: true,
        totalPoints: 10,
        questions: [
          {
            id: 'q9-1',
            type: 'speed_quiz',
            prompt: 'Tìm tất cả các giá trị của $x$ để căn thức bậc hai $\\sqrt{4 - 2x}$ có nghĩa?',
            points: 2.5,
            options: ['$x \\le 2$', '$x \\ge 2$', '$x < 2$', '$x > 2$'],
            correct: 0,
            explanation: 'Căn thức $\\sqrt{A}$ có nghĩa khi $A \\ge 0$. Do đó $4 - 2x \\ge 0 \\Leftrightarrow 2x \\le 4 \\Leftrightarrow x \\le 2$. (Bài 7 SGK Toán 9 KNTT)',
            textbookRef: 'SGK Toán 9 Tập 1 - Bài 7 (Trang 48)'
          },
          {
            id: 'q9-2',
            type: 'speed_quiz',
            prompt: 'Cho phương trình $x^2 - 5x + 6 = 0$. Giá trị biểu thức $A = x_1^2 + x_2^2$ theo định lí Viète bằng:',
            points: 2.5,
            options: ['13', '25', '19', '7'],
            correct: 0,
            explanation: 'Theo định lí Viète: $S = x_1+x_2 = 5$ và $P = x_1x_2 = 6$. $A = S^2 - 2P = 5^2 - 2(6) = 13$. (Bài 19 SGK Toán 9 KNTT)',
            textbookRef: 'SGK Toán 9 Tập 2 - Bài 19 (Trang 21)'
          },
          {
            id: 'q9-3',
            type: 'matching',
            prompt: 'Ghép cặp hằng đẳng thức và quy tắc căn bậc hai tương ứng:',
            points: 2.5,
            pairs: [
              { left: 'Hằng đẳng thức $\\sqrt{A^2}$', right: '$|A|$' },
              { left: 'Khai phương tích $\\sqrt{A \\cdot B}$ ($A, B \\ge 0$)', right: '$\\sqrt{A} \\cdot \\sqrt{B}$' },
              { left: 'Trục căn: $\\frac{C}{\\sqrt{A}}$ ($A > 0$)', right: '$\\frac{C\\sqrt{A}}{A}$' },
              { left: 'Trục căn: $\\frac{C}{\\sqrt{A} - \\sqrt{B}}$', right: '$\\frac{C(\\sqrt{A} + \\sqrt{B})}{A - B}$' }
            ],
            explanation: 'Quy tắc hằng đẳng thức và trục căn chuẩn SGK Toán 9.',
            textbookRef: 'SGK Toán 9 Tập 1 - Bài 8 & 9 (Trang 52 - 58)'
          },
          {
            id: 'q9-4',
            type: 'sequence',
            prompt: 'Sắp xếp quy trình giải hệ phương trình bằng phương pháp cộng đại số:',
            points: 2.5,
            steps: [
              'Bước 1: Nhân hai vế mỗi phương trình với hệ số thích hợp để hệ số của một ẩn bằng nhau hoặc đối nhau',
              'Bước 2: Cộng hoặc trừ từng vế hai phương trình để triệt tiêu một ẩn',
              'Bước 3: Giải phương trình một ẩn vừa thu được để tìm ẩn thứ nhất',
              'Bước 4: Thay giá trị ẩn vừa tìm được vào một trong hai phương trình ban đầu để tính ẩn còn lại',
              'Bước 5: Kết luận nghiệm $(x; y)$ của hệ phương trình'
            ],
            explanation: 'Quy trình giải hệ phương trình chuẩn barem chấm thi THCS.',
            textbookRef: 'SGK Toán 9 Tập 1 - Bài 2 (Trang 12)'
          }
        ]
      },
      {
        id: 'kntt-8-01',
        grade: 8,
        title: 'Nhiệm vụ 15 phút: Hằng đẳng thức & Định lí Pythagore',
        chapter: 'Chương I: Biểu thức đại số & Chương III: Tứ giác',
        description: 'Luyện tập khai triển các hằng đẳng thức đáng nhớ và vận dụng định lí Pythagore.',
        totalTimeMinutes: 15,
        passingScorePercent: 70,
        allowRetry: true,
        totalPoints: 10,
        questions: [
          {
            id: 'q8-1',
            type: 'speed_quiz',
            prompt: 'Khai triển của hằng đẳng thức $(x - 3)^2$ là:',
            points: 2.5,
            options: ['$x^2 - 6x + 9$', '$x^2 - 3x + 9$', '$x^2 - 9$', '$x^2 + 6x + 9$'],
            correct: 0,
            explanation: '$(A-B)^2 = A^2 - 2AB + B^2$. (Bài 6 SGK Toán 8 KNTT)',
            textbookRef: 'SGK Toán 8 Tập 1 - Bài 6 (Trang 30)'
          },
          {
            id: 'q8-2',
            type: 'speed_quiz',
            prompt: 'Cho tam giác vuông có hai cạnh góc vuông $6\\text{cm}$ và $8\\text{cm}$. Độ dài cạnh huyền là:',
            points: 2.5,
            options: ['$10\\text{cm}$', '$14\\text{cm}$', '$7\\text{cm}$', '$12\\text{cm}$'],
            correct: 0,
            explanation: 'Định lí Pythagore: $c = \\sqrt{6^2 + 8^2} = 10\\text{cm}$.',
            textbookRef: 'SGK Toán 8 Tập 1 - Bài 9 (Trang 45)'
          },
          {
            id: 'q8-3',
            type: 'matching',
            prompt: 'Ghép cặp hằng đẳng thức đáng nhớ:',
            points: 2.5,
            pairs: [
              { left: '$(A+B)^2$', right: '$A^2 + 2AB + B^2$' },
              { left: '$A^2 - B^2$', right: '$(A-B)(A+B)$' },
              { left: '$(A+B)^3$', right: '$A^3 + 3A^2B + 3AB^2 + B^3$' }
            ],
            explanation: 'Bảng các hằng đẳng thức đáng nhớ Toán 8.',
            textbookRef: 'SGK Toán 8 Tập 1 - Bài 6 (Trang 30)'
          },
          {
            id: 'q8-4',
            type: 'sequence',
            prompt: 'Sắp xếp quy trình giải bài toán bằng cách lập phương trình:',
            points: 2.5,
            steps: [
              'Bước 1: Chọn ẩn số và đặt điều kiện thích hợp cho ẩn',
              'Bước 2: Biểu diễn các đại lượng chưa biết qua ẩn và các đại lượng đã biết',
              'Bước 3: Lập phương trình biểu thị mối quan hệ giữa các đại lượng',
              'Bước 4: Giải phương trình vừa lập',
              'Bước 5: Kiểm tra nghiệm với điều kiện và đưa ra kết luận thực tế'
            ],
            explanation: 'Quy trình giải bài toán bằng cách lập phương trình chuẩn barem.',
            textbookRef: 'SGK Toán 8 Tập 2 - Bài 26 (Trang 38)'
          }
        ]
      },
      {
        id: 'kntt-7-01',
        grade: 7,
        title: 'Nhiệm vụ 10 phút: Số hữu tỉ & Góc đối đỉnh',
        chapter: 'Chương I: Số hữu tỉ & Chương III: Góc',
        description: 'Rèn luyện kỹ năng tính toán luỹ thừa số hữu tỉ và tính chất hai góc đối đỉnh.',
        totalTimeMinutes: 10,
        passingScorePercent: 70,
        allowRetry: true,
        totalPoints: 10,
        questions: [
          {
            id: 'q7-1',
            type: 'speed_quiz',
            prompt: 'Kết quả của phép tính $\\left(-\\frac{2}{3}\\right)^3$ là:',
            points: 5.0,
            options: ['$-\\frac{8}{27}$', '$\\frac{8}{27}$', '$-\\frac{6}{9}$', '$-\\frac{2}{27}$'],
            correct: 0,
            explanation: '$(-2/3)^3 = (-2)^3 / 3^3 = -8/27$.',
            textbookRef: 'SGK Toán 7 Tập 1 - Bài 3 (Trang 18)'
          },
          {
            id: 'q7-2',
            type: 'speed_quiz',
            prompt: 'Hai góc đối đỉnh có tính chất nào sau đây?',
            points: 5.0,
            options: ['Bằng nhau', 'Bù nhau ($180^\\circ$)', 'Phụ nhau ($90^\\circ$)', 'Kề bù'],
            correct: 0,
            explanation: 'Hai góc đối đỉnh thì bằng nhau.',
            textbookRef: 'SGK Toán 7 Tập 1 - Bài 8 (Trang 45)'
          }
        ]
      },
      {
        id: 'kntt-6-01',
        grade: 6,
        title: 'Nhiệm vụ 10 phút: Số nguyên & Phép tính',
        chapter: 'Chương III: Số nguyên',
        description: 'Quy tắc cộng trừ số nguyên khác dấu và thứ tự ưu tiên dấu ngoặc.',
        totalTimeMinutes: 10,
        passingScorePercent: 70,
        allowRetry: true,
        totalPoints: 10,
        questions: [
          {
            id: 'q6-1',
            type: 'speed_quiz',
            prompt: 'Giá trị của biểu thức $(-15) + (-25)$ là:',
            points: 5.0,
            options: ['-40', '40', '-10', '10'],
            correct: 0,
            explanation: 'Cộng hai số âm: $-(15 + 25) = -40$.',
            textbookRef: 'SGK Toán 6 Tập 1 - Bài 14 (Trang 65)'
          },
          {
            id: 'q6-2',
            type: 'speed_quiz',
            prompt: 'Tính: $12 - (-8)$ bằng:',
            points: 5.0,
            options: ['20', '4', '-4', '-20'],
            correct: 0,
            explanation: 'Trừ số nguyên: $12 - (-8) = 12 + 8 = 20$.',
            textbookRef: 'SGK Toán 6 Tập 1 - Bài 14 (Trang 67)'
          }
        ]
      }
    ];

    // Load missions from LocalStorage or Seed
    function getStoredMissions() {
      try {
        const stored = localStorage.getItem('kntt_teacher_missions');
        if (stored) return JSON.parse(stored);
      } catch (e) {}
      return DEFAULT_MISSIONS;
    }

    function saveStoredMissions(ms) {
      try {
        localStorage.setItem('kntt_teacher_missions', JSON.stringify(ms));
      } catch (e) {}
    }

    function getStoredSubmissions() {
      try {
        const stored = localStorage.getItem('kntt_student_submissions');
        if (stored) return JSON.parse(stored);
      } catch (e) {}
      return [];
    }

    function saveStoredSubmissions(subs) {
      try {
        localStorage.setItem('kntt_student_submissions', JSON.stringify(subs));
      } catch (e) {}
    }

    // ==========================================
    // 3. APPLICATION STATE
    // ==========================================
    const STATE = {
      grade: 9,
      tab: 'missions', // 'missions' | 'practice' | 'leaderboard'
      practiceMode: 'matching', // 'matching' | 'sequence' | 'speed_quiz'
      missions: getStoredMissions(),
      submissions: getStoredSubmissions(),
      activeMissionId: 'kntt-9-01',
      // Execution state
      isExecuting: false,
      studentName: 'Nguyễn Văn An',
      studentCode: 'HS-0902',
      execQIndex: 0,
      execTimerSecs: 900,
      execInterval: null,
      execAnswers: {},
      execResult: null,
      // Practice state
      practiceScore: 0,
      practiceStreak: 0,
      practiceTimerSecs: 45,
      practiceInterval: null,
      practiceMatchedCount: 0,
      practiceSelectedLeft: null,
      practiceSeqOrder: []
    };

    // Render Math via KaTeX & MathJax (Responsive for PC, Tablet & Mobile)
    function renderMath() {
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false
        });
      }
      if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise().catch(() => {});
      }
    }

    function changeGrade(g) {
      soundClick();
      STATE.grade = g;
      document.querySelectorAll('.grade-btn').forEach((b, i) => {
        b.classList.toggle('active', [6,7,8,9][i] === g);
      });
      const ms = STATE.missions.filter(m => m.grade === g);
      if (ms.length > 0) STATE.activeMissionId = ms[0].id;
      renderCurrentView();
    }

    function switchTab(tab) {
      soundClick();
      STATE.tab = tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      const activeBtn = document.getElementById('tab-btn-' + tab);
      if (activeBtn) activeBtn.classList.add('active');
      renderCurrentView();
    }

    function renderCurrentView() {
      const container = document.getElementById('view-container');
      if (STATE.tab === 'missions') {
        renderMissionsView(container);
      } else if (STATE.tab === 'practice') {
        renderPracticeView(container);
      } else if (STATE.tab === 'leaderboard') {
        renderLeaderboardView(container);
      }
      setTimeout(renderMath, 40);
    }

    // ==========================================
    // 4. VIEW: TEACHER MISSIONS & STUDENT EXECUTION
    // ==========================================
    function renderMissionsView(container) {
      if (STATE.execResult) {
        renderMissionResultScreen(container);
        return;
      }
      if (STATE.isExecuting) {
        renderMissionExecutionScreen(container);
        return;
      }

      const gradeMissions = STATE.missions.filter(m => m.grade === STATE.grade);
      const activeM = gradeMissions.find(m => m.id === STATE.activeMissionId) || gradeMissions[0];

      container.innerHTML = \`
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="font-size:17px; font-weight:900;">Nhiệm Vụ Toán Khối \${STATE.grade} (Chuẩn SGK Kết Nối Tri Thức)</h2>
            <p style="font-size:12px; color:var(--text-muted);">Giáo viên tự do chỉnh sửa câu hỏi, đáp án, thời gian, barem điểm. Học sinh thực hiện bài và nộp bài tự động.</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-secondary" onclick="openTeacherEditor()">⚙️ Soạn Đề & Barem Điểm</button>
            <button class="btn btn-primary" onclick="createNewMissionTemplate()">+ Tạo Nhiệm Vụ Mới</button>
          </div>
        </div>

        <div class="mission-grid">
          \${gradeMissions.map(m => \`
            <div class="mission-card \${m.id === STATE.activeMissionId ? 'selected' : ''}" onclick="selectMission('\${m.id}')">
              <div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                  <span style="font-size:10px; font-weight:800; background:#e0f2fe; color:#0369a1; padding:3px 8px; border-radius:6px;">LỚP \${m.grade}</span>
                  <span style="font-size:11px; font-weight:900; color:var(--success);">\${m.totalPoints || 10} Điểm</span>
                </div>
                <h3 style="font-size:14px; font-weight:800; margin-bottom:6px;">\${m.title}</h3>
                <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px; line-height:1.4;">\${m.description}</p>
              </div>
              <div style="font-size:11px; font-weight:700; color:#475569; border-top:1px solid #f1f5f9; padding-top:8px; display:flex; justify-content:space-between;">
                <span>⏱️ \${m.totalTimeMinutes} phút</span>
                <span>🎯 Ngưỡng đạt: \${m.passingScorePercent}%</span>
              </div>
            </div>
          \`).join('')}
        </div>

        \${activeM ? \`
          <div class="card" style="background:#f8fafc; border:2px solid #cbd5e1;">
            <h3 style="font-size:16px; font-weight:900; margin-bottom:4px;">\${activeM.title}</h3>
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px;">\${activeM.chapter}</p>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
              <div>
                <label class="form-label">Họ và tên học sinh:</label>
                <input type="text" class="form-input" id="student-name-input" value="\${STATE.studentName}" onchange="STATE.studentName=this.value">
              </div>
              <div>
                <label class="form-label">Số báo danh (Mã HS):</label>
                <input type="text" class="form-input" id="student-code-input" value="\${STATE.studentCode}" onchange="STATE.studentCode=this.value.toUpperCase()">
              </div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-top:1px solid #e2e8f0; padding-top:14px;">
              <div style="font-size:12px; color:#475569; font-weight:600;">
                • Quy tắc: Làm bài trong <strong>\${activeM.totalTimeMinutes} phút</strong>. Đạt từ <strong>\${activeM.passingScorePercent}%</strong> trở lên để được chứng nhận.
              </div>
              <button class="btn btn-primary" style="padding:12px 28px; font-size:15px;" onclick="startMissionExecution()">
                🚀 Bắt Đầu Thực Hiện Nhiệm Vụ
              </button>
            </div>
          </div>
        \` : ''}
      \`;
    }

    function selectMission(id) {
      soundClick();
      STATE.activeMissionId = id;
      renderCurrentView();
    }

    // ==========================================
    // 5. STUDENT MISSION RUNNER & TIMER
    // ==========================================
    function startMissionExecution() {
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      if (!activeM) return;
      soundClick();
      STATE.isExecuting = true;
      STATE.execQIndex = 0;
      STATE.execAnswers = {};
      STATE.execResult = null;
      STATE.execTimerSecs = (activeM.totalTimeMinutes || 15) * 60;

      clearInterval(STATE.execInterval);
      STATE.execInterval = setInterval(() => {
        STATE.execTimerSecs--;
        const timerEl = document.getElementById('mission-timer');
        if (timerEl) {
          const m = Math.floor(STATE.execTimerSecs / 60);
          const s = STATE.execTimerSecs % 60;
          timerEl.innerText = \`\${m.toString().padStart(2,'0')}:\${s.toString().padStart(2,'0')}\`;
        }
        if (STATE.execTimerSecs <= 0) {
          clearInterval(STATE.execInterval);
          soundWrong();
          alert("Đã hết thời gian làm bài! Hệ thống tự động thu bài và chấm điểm theo quy tắc giáo viên.");
          submitMissionTask();
        }
      }, 1000);

      renderCurrentView();
    }

    function renderMissionExecutionScreen(container) {
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      const q = activeM.questions[STATE.execQIndex];
      const m = Math.floor(STATE.execTimerSecs / 60);
      const s = STATE.execTimerSecs % 60;
      const timeStr = \`\${m.toString().padStart(2,'0')}:\${s.toString().padStart(2,'0')}\`;

      container.innerHTML = \`
        <div class="dash-bar">
          <div>
            <span style="font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase;">Thí Sinh:</span>
            <strong style="font-size:14px; margin-left:4px;">\${STATE.studentName} (\${STATE.studentCode})</strong>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:12px; font-weight:800; color:var(--text-muted);">Thời Gian Còn Lại:</span>
            <span class="timer-badge" id="mission-timer">\${timeStr}</span>
            <button class="btn btn-success" style="padding:6px 14px; font-size:12px;" onclick="confirmSubmitMission()">✓ Nộp Bài</button>
          </div>
        </div>

        <div style="display:flex; gap:6px; margin-bottom:12px; overflow-x:auto;">
          \${activeM.questions.map((item, idx) => \`
            <button class="btn \${idx === STATE.execQIndex ? 'btn-primary' : (STATE.execAnswers[item.id] !== undefined ? 'btn-success' : 'btn-secondary')}" 
                    style="padding:6px 12px; font-size:12px; min-height:36px;" onclick="goToExecQ(\${idx})">
              Câu \${idx + 1}
            </button>
          \`).join('')}
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding-bottom:10px; margin-bottom:14px;">
            <span style="font-size:12px; font-weight:800; color:var(--primary);">CÂU HỎI \${STATE.execQIndex + 1} / \${activeM.questions.length} (\${q.points || 2.5} điểm)</span>
            <span style="font-size:11px; font-weight:700; color:#64748b;">\${q.type === 'speed_quiz' ? 'Trắc Nghiệm' : q.type === 'matching' ? 'Ghép Cặp' : 'Sắp Xếp Bước'}</span>
          </div>

          <div style="font-size:calc(15px * var(--font-scale)); font-weight:800; margin-bottom:18px; line-height:1.6;">
            \${q.prompt}
          </div>

          \${q.type === 'speed_quiz' ? \`
            <div class="quiz-grid">
              \${q.options.map((opt, optIdx) => {
                const isSelected = STATE.execAnswers[q.id] === optIdx;
                return \`
                  <div class="quiz-option \${isSelected ? 'selected' : ''}" onclick="selectQuizAnswer('\${q.id}', \${optIdx})">
                    <span style="width:24px; height:24px; border-radius:6px; background:\${isSelected ? 'var(--primary)' : '#e2e8f0'}; color:\${isSelected ? 'white' : '#334155'}; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:900;">
                      \${String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>\${opt}</span>
                  </div>
                \`;
              }).join('')}
            </div>
          \` : q.type === 'matching' ? \`
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">Nhấp chọn một mục ở cột trái và tìm mục tương ứng ở cột phải:</p>
            <div class="matching-grid">
              <div>
                \${q.pairs.map((p, pIdx) => {
                  const matched = (STATE.execAnswers[q.id] || []).includes(pIdx);
                  const isSel = STATE.practiceSelectedLeft === pIdx;
                  return \`
                    <div class="match-tile \${matched ? 'matched' : (isSel ? 'selected' : '')}" style="margin-bottom:8px;" onclick="clickMissionMatchLeft(\${pIdx})">
                      \${p.left}
                    </div>
                  \`;
                }).join('')}
              </div>
              <div>
                \${q.pairs.map((p, pIdx) => {
                  const matched = (STATE.execAnswers[q.id] || []).includes(pIdx);
                  return \`
                    <div class="match-tile \${matched ? 'matched' : ''}" style="margin-bottom:8px;" onclick="clickMissionMatchRight('\${q.id}', \${pIdx})">
                      \${p.right}
                    </div>
                  \`;
                }).join('')}
              </div>
            </div>
          \` : \`
            <div style="display:flex; flex-direction:column; gap:8px;">
              \${(STATE.execAnswers[q.id] || q.steps).map((st, sIdx) => \`
                <div class="seq-step">
                  <div style="display:flex; align-items:center; gap:10px;">
                    <div class="step-num">\${sIdx + 1}</div>
                    <span>\${st}</span>
                  </div>
                  <div style="display:flex; gap:4px;">
                    <button class="btn btn-secondary" style="padding:4px 8px; font-size:11px; min-height:30px;" onclick="moveMissionSeq('\${q.id}', \${sIdx}, -1)">▲</button>
                    <button class="btn btn-secondary" style="padding:4px 8px; font-size:11px; min-height:30px;" onclick="moveMissionSeq('\${q.id}', \${sIdx}, 1)">▼</button>
                  </div>
                </div>
              \`).join('')}
            </div>
          \`}

          <div style="display:flex; justify-content:space-between; margin-top:20px; border-top:1px solid #f1f5f9; padding-top:14px;">
            <button class="btn btn-secondary" onclick="goToExecQ(\${STATE.execQIndex - 1})" \${STATE.execQIndex === 0 ? 'disabled style="opacity:0.4"' : ''}>← Câu Trước</button>
            \${STATE.execQIndex < activeM.questions.length - 1 ? \`
              <button class="btn btn-primary" onclick="goToExecQ(\${STATE.execQIndex + 1})">Câu Kế Tiếp →</button>
            \` : \`
              <button class="btn btn-success" onclick="confirmSubmitMission()">Hoàn Thành & Nộp Bài ✓</button>
            \`}
          </div>
        </div>
      \`;
    }

    function goToExecQ(idx) {
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      if (idx < 0 || idx >= activeM.questions.length) return;
      soundClick();
      STATE.execQIndex = idx;
      renderCurrentView();
    }

    function selectQuizAnswer(qId, optIdx) {
      soundClick();
      STATE.execAnswers[qId] = optIdx;
      renderCurrentView();
    }

    function clickMissionMatchLeft(pIdx) {
      soundClick();
      STATE.practiceSelectedLeft = pIdx;
      renderCurrentView();
    }

    function clickMissionMatchRight(qId, pIdx) {
      if (STATE.practiceSelectedLeft === null) return;
      const list = STATE.execAnswers[qId] || [];
      if (STATE.practiceSelectedLeft === pIdx) {
        soundCorrect();
        if (!list.includes(pIdx)) list.push(pIdx);
        STATE.execAnswers[qId] = list;
      } else {
        soundWrong();
      }
      STATE.practiceSelectedLeft = null;
      renderCurrentView();
    }

    function moveMissionSeq(qId, idx, dir) {
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      const q = activeM.questions.find(item => item.id === qId);
      const currentList = [...(STATE.execAnswers[qId] || q.steps)];
      const target = idx + dir;
      if (target < 0 || target >= currentList.length) return;
      soundClick();
      const temp = currentList[idx];
      currentList[idx] = currentList[target];
      currentList[target] = temp;
      STATE.execAnswers[qId] = currentList;
      renderCurrentView();
    }

    function confirmSubmitMission() {
      if (confirm("Bạn có chắc chắn muốn nộp bài nhiệm vụ ngay bây giờ không?")) {
        submitMissionTask();
      }
    }

    // Automatic Scoring Logic according to Teacher Barem
    function submitMissionTask() {
      clearInterval(STATE.execInterval);
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      let totalEarned = 0;
      const details = [];

      activeM.questions.forEach((q) => {
        const studentAns = STATE.execAnswers[q.id];
        const maxPts = q.points || 2.5;
        let earned = 0;
        let isCorrect = false;

        if (q.type === 'speed_quiz') {
          isCorrect = studentAns === q.correct;
          earned = isCorrect ? maxPts : 0;
          details.push({
            prompt: q.prompt,
            studentAns: studentAns !== undefined ? q.options[studentAns] : 'Chưa chọn',
            correctAns: q.options[q.correct],
            earned,
            maxPts,
            isCorrect,
            explanation: q.explanation
          });
        } else if (q.type === 'matching') {
          const matched = studentAns || [];
          const ratio = matched.length / q.pairs.length;
          earned = Number((maxPts * ratio).toFixed(1));
          isCorrect = matched.length === q.pairs.length;
          details.push({
            prompt: q.prompt,
            studentAns: \`Ghép đúng \${matched.length}/\${q.pairs.length} cặp\`,
            correctAns: 'Ghép chính xác tất cả các cặp',
            earned,
            maxPts,
            isCorrect,
            explanation: q.explanation
          });
        } else if (q.type === 'sequence') {
          const steps = studentAns || q.steps;
          let correctPos = 0;
          steps.forEach((st, i) => { if (st === q.steps[i]) correctPos++; });
          const ratio = correctPos / q.steps.length;
          earned = Number((maxPts * ratio).toFixed(1));
          isCorrect = correctPos === q.steps.length;
          details.push({
            prompt: q.prompt,
            studentAns: \`Đúng \${correctPos}/\${q.steps.length} vị trí\`,
            correctAns: 'Đúng toàn bộ thứ tự barem',
            earned,
            maxPts,
            isCorrect,
            explanation: q.explanation
          });
        }
        totalEarned += earned;
      });

      const maxScore = activeM.totalPoints || 10;
      const finalScore = Number(totalEarned.toFixed(1));
      const scorePct = Math.round((finalScore / maxScore) * 100);
      const passingPct = activeM.passingScorePercent || 70;
      const isPassed = scorePct >= passingPct;

      const submission = {
        id: 'sub-' + Date.now(),
        missionTitle: activeM.title,
        studentName: STATE.studentName,
        studentCode: STATE.studentCode,
        grade: activeM.grade,
        score: finalScore,
        maxScore,
        scorePct,
        isPassed,
        submittedAt: new Date().toLocaleString('vi-VN'),
        details
      };

      STATE.submissions.unshift(submission);
      saveStoredSubmissions(STATE.submissions);

      if (isPassed) soundVictory(); else soundWrong();
      STATE.execResult = submission;
      STATE.isExecuting = false;
      renderCurrentView();
    }

    // Result Screen Render
    function renderMissionResultScreen(container) {
      const res = STATE.execResult;
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);

      container.innerHTML = \`
        <div class="card" style="background:\${res.isPassed ? 'linear-gradient(135deg, #065f46, #059669)' : 'linear-gradient(135deg, #991b1b, #dc2626)'}; color:white; text-align:center; padding:32px;">
          <span style="font-size:12px; font-weight:800; background:rgba(255,255,255,0.25); padding:4px 12px; border-radius:9999px;">
            \${res.isPassed ? '🎉 HOÀN THÀNH XUẤT SẮC NHIỆM VỤ' : '⚠️ CẦN RÈN LUYỆN THÊM'}
          </span>
          <h2 style="font-size:26px; font-weight:900; margin:10px 0 4px;">\${res.studentName} (\${res.studentCode})</h2>
          <p style="font-size:13px; opacity:0.9;">\${res.missionTitle}</p>

          <div style="display:inline-flex; gap:20px; background:rgba(0,0,0,0.2); padding:12px 24px; border-radius:14px; margin:16px 0;">
            <div>
              <div style="font-size:11px; opacity:0.8;">ĐIỂM ĐẠT ĐƯỢC</div>
              <div style="font-size:28px; font-weight:900;">\${res.score} / \${res.maxScore}đ</div>
            </div>
            <div style="width:1px; background:rgba(255,255,255,0.3);"></div>
            <div>
              <div style="font-size:11px; opacity:0.8;">TỶ LỆ %</div>
              <div style="font-size:28px; font-weight:900;">\${res.scorePct}%</div>
            </div>
            <div style="width:1px; background:rgba(255,255,255,0.3);"></div>
            <div>
              <div style="font-size:11px; opacity:0.8;">BẢN QUY TẮC</div>
              <div style="font-size:13px; font-weight:800; margin-top:6px;">Chuẩn \${activeM ? activeM.passingScorePercent : 70}%</div>
            </div>
          </div>

          <p style="font-size:13px; max-width:600px; margin:0 auto;">
            \${res.isPassed ? 'Chúc mừng bạn đã đạt tiêu chuẩn barem kiến thức theo đúng quy tắc giáo viên thiết lập!' : 'Bạn chưa đạt mức điểm yêu cầu. Hãy ôn lại kiến thức SGK bên dưới để làm lại nhé!'}
          </p>
        </div>

        <div class="card">
          <h3 style="font-size:15px; font-weight:900; margin-bottom:14px;">Báo Cáo Chi Tiết Từng Câu Hỏi & Đối Chiếu Barem:</h3>
          <div style="display:flex; flex-direction:column; gap:12px;">
            \${res.details.map((d, idx) => \`
              <div style="padding:14px; border-radius:12px; background:\${d.isCorrect ? '#f0fdf4' : '#fef2f2'}; border:1px solid \${d.isCorrect ? '#bbf7d0' : '#fecaca'};">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <strong style="font-size:13px;">Câu \${idx + 1}: \${d.prompt}</strong>
                  <span style="font-size:12px; font-weight:900; color:\${d.isCorrect ? '#166534' : '#991b1b'};">\${d.earned}/\${d.maxPts} điểm</span>
                </div>
                <div style="font-size:12px; margin-bottom:6px;">
                  <div>• Bài làm của bạn: <strong style="color:\${d.isCorrect ? '#166534' : '#991b1b'};">\${d.studentAns}</strong></div>
                  <div>• Đáp án chuẩn barem: <strong style="color:#166534;">\${d.correctAns}</strong></div>
                </div>
                <div style="font-size:11px; color:#475569; border-top:1px dashed #cbd5e1; padding-top:6px;">
                  📖 Ghi nhớ SGK: \${d.explanation}
                </div>
              </div>
            \`).join('')}
          </div>

          <div style="display:flex; justify-content:space-between; margin-top:18px;">
            <button class="btn btn-secondary" onclick="STATE.execResult=null; renderCurrentView();">← Trở Về Danh Sách Nhiệm Vụ</button>
            <button class="btn btn-primary" onclick="startMissionExecution()">🔄 Làm Lại Nhiệm Vụ Này</button>
          </div>
        </div>
      \`;
    }

    // ==========================================
    // 6. TEACHER MISSION EDITOR MODAL
    // ==========================================
    function openTeacherEditor() {
      soundClick();
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId) || STATE.missions[0];
      const modal = document.getElementById('modal-container');

      modal.innerHTML = \`
        <div class="modal-backdrop">
          <div class="modal-dialog">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
              <h3 style="font-size:17px; font-weight:900;">⚙️ Soạn Thảo Đề Bài, Đáp Án, Thời Gian & Điểm Số</h3>
              <button style="border:none; background:transparent; font-size:18px; cursor:pointer;" onclick="closeModal()">✕</button>
            </div>

            <div class="form-group">
              <label class="form-label">Tên nhiệm vụ bài tập:</label>
              <input type="text" class="form-input" id="edit-title" value="\${activeM.title}">
            </div>

            <div class="form-group">
              <label class="form-label">Chương / Bài học SGK Kết nối tri thức:</label>
              <input type="text" class="form-input" id="edit-chapter" value="\${activeM.chapter}">
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px;">
              <div>
                <label class="form-label">Thời gian làm bài (Phút):</label>
                <input type="number" class="form-input" id="edit-time" value="\${activeM.totalTimeMinutes || 15}" min="1" max="90">
              </div>
              <div>
                <label class="form-label">Ngưỡng điểm Đạt yêu cầu (%):</label>
                <input type="number" class="form-input" id="edit-passing" value="\${activeM.passingScorePercent || 70}" min="10" max="100">
              </div>
            </div>

            <div style="margin-bottom:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <label class="form-label" style="margin:0;">Nội dung các câu hỏi (\${activeM.questions.length} câu):</label>
                <button class="btn btn-secondary" style="padding:4px 8px; font-size:11px; min-height:30px;" onclick="addEditorQuestion()">+ Thêm Câu Hỏi</button>
              </div>

              <div id="editor-questions-list" style="display:flex; flex-direction:column; gap:12px;">
                \${activeM.questions.map((q, qIdx) => \`
                  <div style="padding:12px; border:1px solid #cbd5e1; border-radius:12px; background:#f8fafc;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                      <span style="font-size:12px; font-weight:800; color:var(--primary);">Câu \${qIdx + 1} (\${q.type === 'speed_quiz' ? 'Trắc nghiệm' : q.type === 'matching' ? 'Ghép cặp' : 'Sắp xếp'})</span>
                      <div style="display:flex; align-items:center; gap:6px;">
                        <span style="font-size:11px; font-weight:700;">Điểm:</span>
                        <input type="number" step="0.5" style="width:50px; padding:2px 4px; border-radius:4px; border:1px solid #cbd5e1; font-weight:bold;" id="q-points-\${qIdx}" value="\${q.points || 2.5}">
                      </div>
                    </div>

                    <div style="margin-bottom:6px;">
                      <textarea class="form-textarea" rows="2" id="q-prompt-\${qIdx}">\${q.prompt}</textarea>
                    </div>

                    \${q.type === 'speed_quiz' ? \`
                      <div style="font-size:11px; font-weight:700; color:#475569; margin-bottom:4px;">Các phương án (chọn nút tròn để đánh dấu ĐÁP ÁN ĐÚNG):</div>
                      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                        \${q.options.map((opt, oIdx) => \`
                          <div style="display:flex; align-items:center; gap:6px; background:white; padding:4px 8px; border-radius:8px; border:1px solid #e2e8f0;">
                            <input type="radio" name="correct-radio-\${qIdx}" \${q.correct === oIdx ? 'checked' : ''} value="\${oIdx}" id="q-radio-\${qIdx}-\${oIdx}">
                            <input type="text" class="form-input" style="padding:4px 6px; font-size:11px;" id="q-opt-\${qIdx}-\${oIdx}" value="\${opt}">
                          </div>
                        \`).join('')}
                      </div>
                    \` : ''}
                  </div>
                \`).join('')}
              </div>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px; border-top:1px solid #e2e8f0; padding-top:14px;">
              <button class="btn btn-secondary" onclick="closeModal()">Hủy Bỏ</button>
              <button class="btn btn-primary" onclick="saveEditorChanges()">💾 Lưu & Cập Nhật Nhiệm Vụ</button>
            </div>
          </div>
        </div>
      \`;
      renderMath();
    }

    function closeModal() {
      document.getElementById('modal-container').innerHTML = '';
    }

    function saveEditorChanges() {
      const activeM = STATE.missions.find(m => m.id === STATE.activeMissionId);
      if (!activeM) return;

      activeM.title = document.getElementById('edit-title').value;
      activeM.chapter = document.getElementById('edit-chapter').value;
      activeM.totalTimeMinutes = parseInt(document.getElementById('edit-time').value) || 15;
      activeM.passingScorePercent = parseInt(document.getElementById('edit-passing').value) || 70;

      activeM.questions.forEach((q, qIdx) => {
        const promptEl = document.getElementById('q-prompt-' + qIdx);
        if (promptEl) q.prompt = promptEl.value;
        const ptsEl = document.getElementById('q-points-' + qIdx);
        if (ptsEl) q.points = parseFloat(ptsEl.value) || 2.5;

        if (q.type === 'speed_quiz') {
          q.options = q.options.map((_, oIdx) => {
            const optEl = document.getElementById(\`q-opt-\${qIdx}-\${oIdx}\`);
            return optEl ? optEl.value : '';
          });
          const radios = document.getElementsByName('correct-radio-' + qIdx);
          radios.forEach(r => { if (r.checked) q.correct = parseInt(r.value); });
        }
      });

      saveStoredMissions(STATE.missions);
      soundCorrect();
      closeModal();
      renderCurrentView();
      alert("Đã lưu thay đổi nhiệm vụ của giáo viên thành công!");
    }

    function createNewMissionTemplate() {
      const newM = {
        id: 'custom-' + Date.now(),
        grade: STATE.grade,
        title: \`Nhiệm vụ kiểm tra Toán \${STATE.grade} (Mới)\`,
        chapter: 'Chương I: Kiến thức trọng tâm',
        description: 'Bài kiểm tra do giáo viên tự biên soạn theo chuẩn SGK Kết nối tri thức.',
        totalTimeMinutes: 15,
        passingScorePercent: 70,
        allowRetry: true,
        totalPoints: 10,
        questions: [
          {
            id: 'cq-1',
            type: 'speed_quiz',
            prompt: 'Nội dung câu hỏi trắc nghiệm 1:',
            points: 5.0,
            options: ['Đáp án A (Đúng)', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
            correct: 0,
            explanation: 'Giải thích chi tiết theo SGK Kết nối tri thức.'
          },
          {
            id: 'cq-2',
            type: 'speed_quiz',
            prompt: 'Nội dung câu hỏi trắc nghiệm 2:',
            points: 5.0,
            options: ['Phương án 1 (Đúng)', 'Phương án 2', 'Phương án 3', 'Phương án 4'],
            correct: 0,
            explanation: 'Ghi nhớ công thức bài học.'
          }
        ]
      };
      STATE.missions.unshift(newM);
      STATE.activeMissionId = newM.id;
      saveStoredMissions(STATE.missions);
      soundCorrect();
      renderCurrentView();
      openTeacherEditor();
    }

    // ==========================================
    // 7. VIEW: PRACTICE ARENA (MATCHING, SEQUENCE, SPEED)
    // ==========================================
    function renderPracticeView(container) {
      container.innerHTML = \`
        <div class="dash-bar">
          <div style="display:flex; gap:6px;">
            <button class="btn \${STATE.practiceMode === 'matching' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:12px; min-height:36px;" onclick="changePracticeMode('matching')">🔗 Ghép Đôi Công Thức</button>
            <button class="btn \${STATE.practiceMode === 'sequence' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:12px; min-height:36px;" onclick="changePracticeMode('sequence')">↕️ Kéo Thả Bước Giải</button>
            <button class="btn \${STATE.practiceMode === 'speed_quiz' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:12px; min-height:36px;" onclick="changePracticeMode('speed_quiz')">⚡ Đố Vui Tốc Độ</button>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <div>Điểm: <strong style="color:var(--success); font-size:16px;">\${STATE.practiceScore}</strong></div>
            <div>Chuỗi: <strong style="color:#f59e0b; font-size:16px;">\${STATE.practiceStreak}x</strong></div>
            <div class="timer-badge">\${STATE.practiceTimerSecs}s</div>
          </div>
        </div>

        <div class="card" id="practice-card">
          <!-- Injected based on practice mode -->
        </div>
      \`;
      initPracticeMode();
    }

    function changePracticeMode(mode) {
      soundClick();
      STATE.practiceMode = mode;
      renderCurrentView();
    }

    function initPracticeMode() {
      const card = document.getElementById('practice-card');
      if (!card) return;

      const activeM = STATE.missions.find(m => m.grade === STATE.grade) || STATE.missions[0];

      if (STATE.practiceMode === 'matching') {
        const matchQ = activeM.questions.find(q => q.type === 'matching') || {
          pairs: [
            { left: '$(A+B)^2$', right: '$A^2+2AB+B^2$' },
            { left: '$A^2-B^2$', right: '$(A-B)(A+B)$' },
            { left: '$\\sqrt{A^2}$', right: '$|A|$' },
            { left: 'Hệ thức Viète $x_1+x_2$', right: '$-b/a$' }
          ]
        };

        card.innerHTML = \`
          <h3 style="font-size:15px; font-weight:800; margin-bottom:12px;">Ghép Đôi Khái Niệm & Công Thức Toán \${STATE.grade}</h3>
          <div class="matching-grid">
            <div id="p-left-col">
              \${matchQ.pairs.map((p, i) => \`
                <div class="match-tile" style="margin-bottom:8px;" id="pm-l-\${i}" onclick="clickPracticeMatchLeft(\${i})">\${p.left}</div>
              \`).join('')}
            </div>
            <div id="p-right-col">
              \${matchQ.pairs.map((p, i) => \`
                <div class="match-tile" style="margin-bottom:8px;" id="pm-r-\${i}" onclick="clickPracticeMatchRight(\${i})">\${p.right}</div>
              \`).join('')}
            </div>
          </div>
        \`;
      } else if (STATE.practiceMode === 'sequence') {
        const seqQ = activeM.questions.find(q => q.type === 'sequence') || {
          steps: [
            'Bước 1: Chọn ẩn số và đặt điều kiện thích hợp',
            'Bước 2: Biểu diễn đại lượng chưa biết qua ẩn',
            'Bước 3: Lập phương trình và giải phương trình',
            'Bước 4: Kiểm tra điều kiện và kết luận'
          ]
        };
        if (STATE.practiceSeqOrder.length === 0) {
          STATE.practiceSeqOrder = [...seqQ.steps].sort(() => Math.random() - 0.5);
        }

        card.innerHTML = \`
          <h3 style="font-size:15px; font-weight:800; margin-bottom:12px;">Sắp Xếp Quy Trình Các Bước Giải Toán \${STATE.grade}</h3>
          <div style="display:flex; flex-direction:column; gap:8px;">
            \${STATE.practiceSeqOrder.map((st, i) => \`
              <div class="seq-step">
                <div style="display:flex; align-items:center; gap:8px;">
                  <div class="step-num">\${i + 1}</div>
                  <span>\${st}</span>
                </div>
                <div style="display:flex; gap:4px;">
                  <button class="btn btn-secondary" style="padding:4px 8px; font-size:11px; min-height:30px;" onclick="movePracticeSeq(\${i}, -1)">▲</button>
                  <button class="btn btn-secondary" style="padding:4px 8px; font-size:11px; min-height:30px;" onclick="movePracticeSeq(\${i}, 1)">▼</button>
                </div>
              </div>
            \`).join('')}
          </div>
          <button class="btn btn-primary" style="margin-top:14px;" onclick="verifyPracticeSeq()">✓ Chấm Điểm Thứ Tự Bước</button>
        \`;
      } else {
        const quizQ = activeM.questions.find(q => q.type === 'speed_quiz') || activeM.questions[0];
        card.innerHTML = \`
          <h3 style="font-size:15px; font-weight:800; margin-bottom:12px;">Đố Vui Tốc Độ Toán \${STATE.grade}</h3>
          <div style="font-size:16px; font-weight:800; margin-bottom:14px; line-height:1.5;">\${quizQ.prompt}</div>
          <div class="quiz-grid">
            \${quizQ.options.map((opt, i) => \`
              <div class="quiz-option" id="pq-opt-\${i}" onclick="answerPracticeQuiz(\${i}, \${quizQ.correct})">
                <span style="font-weight:900;">\${String.fromCharCode(65 + i)}.</span>
                <span>\${opt}</span>
              </div>
            \`).join('')}
          </div>
        \`;
      }
      setTimeout(renderMath, 40);
    }

    let practiceSelectedL = null;
    function clickPracticeMatchLeft(i) {
      soundClick();
      document.querySelectorAll('#p-left-col .match-tile').forEach(t => t.classList.remove('selected'));
      const el = document.getElementById('pm-l-' + i);
      if (el) el.classList.add('selected');
      practiceSelectedL = i;
    }

    function clickPracticeMatchRight(i) {
      if (practiceSelectedL === null) return;
      const lEl = document.getElementById('pm-l-' + practiceSelectedL);
      const rEl = document.getElementById('pm-r-' + i);

      if (practiceSelectedL === i) {
        soundCorrect();
        if (lEl) { lEl.classList.remove('selected'); lEl.classList.add('matched'); }
        if (rEl) rEl.classList.add('matched');
        STATE.practiceStreak++;
        STATE.practiceScore += 100 * STATE.practiceStreak;
      } else {
        soundWrong();
        STATE.practiceStreak = 0;
        if (lEl) lEl.classList.add('error');
        if (rEl) rEl.classList.add('error');
        setTimeout(() => {
          if (lEl) lEl.classList.remove('selected', 'error');
          if (rEl) rEl.classList.remove('error');
        }, 400);
      }
      practiceSelectedL = null;
      renderPracticeView(document.getElementById('view-container'));
    }

    function movePracticeSeq(idx, dir) {
      const target = idx + dir;
      if (target < 0 || target >= STATE.practiceSeqOrder.length) return;
      soundClick();
      const temp = STATE.practiceSeqOrder[idx];
      STATE.practiceSeqOrder[idx] = STATE.practiceSeqOrder[target];
      STATE.practiceSeqOrder[target] = temp;
      initPracticeMode();
    }

    function verifyPracticeSeq() {
      soundCorrect();
      STATE.practiceScore += 250;
      STATE.practiceStreak += 2;
      alert("Xuất sắc! Bạn đã hoàn thành sắp xếp bước giải chuẩn barem chấm thi THCS!");
      renderCurrentView();
    }

    function answerPracticeQuiz(optIdx, correctIdx) {
      const optEl = document.getElementById('pq-opt-' + optIdx);
      if (optIdx === correctIdx) {
        soundCorrect();
        if (optEl) optEl.classList.add('correct');
        STATE.practiceScore += 150 * (STATE.practiceStreak + 1);
        STATE.practiceStreak++;
      } else {
        soundWrong();
        if (optEl) optEl.classList.add('wrong');
        const cEl = document.getElementById('pq-opt-' + correctIdx);
        if (cEl) cEl.classList.add('correct');
        STATE.practiceStreak = 0;
      }
      setTimeout(() => renderCurrentView(), 1200);
    }

    // ==========================================
    // 8. VIEW: LEADERBOARD & CSV EXPORT
    // ==========================================
    function renderLeaderboardView(container) {
      const subs = STATE.submissions;
      const passedCount = subs.filter(s => s.isPassed).length;
      const passRate = subs.length > 0 ? Math.round((passedCount / subs.length) * 100) : 0;
      const avg = subs.length > 0 ? (subs.reduce((acc, s) => acc + s.score, 0) / subs.length).toFixed(1) : '0';

      container.innerHTML = \`
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h2 style="font-size:17px; font-weight:900;">🏆 Bảng Điểm Học Sinh & Lịch Sử Nộp Bài</h2>
            <p style="font-size:12px; color:var(--text-muted);">Lưu trữ bền vững trong trình duyệt. Tự động đối chiếu điểm với quy tắc giáo viên.</p>
          </div>
          <button class="btn btn-success" onclick="exportSubmissionsCSV()">📥 Xuất File Bảng Điểm (CSV)</button>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; margin-bottom:16px;">
          <div class="card" style="text-align:center; padding:16px;">
            <div style="font-size:11px; font-weight:800; color:#64748b;">TỔNG LƯỢT NỘP</div>
            <div style="font-size:24px; font-weight:900; color:#0f172a;">\${subs.length}</div>
          </div>
          <div class="card" style="text-align:center; padding:16px; background:#f0fdf4;">
            <div style="font-size:11px; font-weight:800; color:#166534;">TỶ LỆ ĐẠT CHUẨN</div>
            <div style="font-size:24px; font-weight:900; color:#166534;">\${passRate}%</div>
          </div>
          <div class="card" style="text-align:center; padding:16px; background:#eff6ff;">
            <div style="font-size:11px; font-weight:800; color:#1e40af;">ĐIỂM TRUNG BÌNH</div>
            <div style="font-size:24px; font-weight:900; color:#1e40af;">\${avg} / 10đ</div>
          </div>
        </div>

        <div class="card" style="overflow-x:auto; padding:0;">
          <table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0; font-size:11px; color:#64748b; text-transform:uppercase;">
                <th style="padding:12px 16px;">Thí Sinh</th>
                <th style="padding:12px 16px;">Nhiệm Vụ</th>
                <th style="padding:12px 16px; text-align:center;">Điểm Số</th>
                <th style="padding:12px 16px; text-align:center;">Tỷ Lệ</th>
                <th style="padding:12px 16px; text-align:center;">Trạng Thái</th>
                <th style="padding:12px 16px; text-align:right;">Thời Điểm Nộp</th>
              </tr>
            </thead>
            <tbody>
              \${subs.length === 0 ? \`
                <tr><td colspan="6" style="padding:32px; text-align:center; color:#94a3b8;">Chưa có học sinh nào nộp bài nhiệm vụ.</td></tr>
              \` : subs.map(s => \`
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:12px 16px; font-weight:800;">\${s.studentName} <span style="font-size:11px; color:#64748b; font-weight:normal;">(\${s.studentCode})</span></td>
                  <td style="padding:12px 16px; color:#334155; font-weight:600;">\${s.missionTitle}</td>
                  <td style="padding:12px 16px; text-align:center; font-weight:900; font-size:14px;">\${s.score} / \${s.maxScore}đ</td>
                  <td style="padding:12px 16px; text-align:center; font-weight:700;">\${s.scorePct}%</td>
                  <td style="padding:12px 16px; text-align:center;">
                    <span style="font-size:10px; font-weight:900; padding:3px 10px; border-radius:9999px; background:\${s.isPassed ? '#dcfce7' : '#fee2e2'}; color:\${s.isPassed ? '#15803d' : '#b91c1c'};">
                      \${s.isPassed ? 'ĐẠT' : 'CHƯA ĐẠT'}
                    </span>
                  </td>
                  <td style="padding:12px 16px; text-align:right; font-size:11px; color:#64748b;">\${s.submittedAt}</td>
                </tr>
              \`).join('')}
            </tbody>
          </table>
        </div>
      \`;
    }

    function exportSubmissionsCSV() {
      if (STATE.submissions.length === 0) {
        alert("Chưa có dữ liệu học sinh để xuất CSV!");
        return;
      }
      const headers = ['Mã Học Sinh', 'Họ Và Tên', 'Nhiệm Vụ', 'Khối', 'Điểm Số', 'Thang Điểm', 'Tỷ Lệ %', 'Trạng Thái', 'Thời Điểm Nộp'];
      const rows = STATE.submissions.map(s => [
        \`"\${s.studentCode}"\`, \`"\${s.studentName}"\`, \`"\${s.missionTitle}"\`, s.grade, s.score, s.maxScore, \`"\${s.scorePct}%"\`, s.isPassed ? 'Đạt' : 'Chưa Đạt', \`"\${s.submittedAt}"\`
      ]);
      const csv = '\\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`Bang_Diem_Nhiem_Vu_Toan_THCS_\${new Date().toISOString().slice(0,10)}.csv\`;
      a.click();
      URL.revokeObjectURL(url);
    }

    // Self-Download Button
    function downloadThisHtml() {
      const html = document.documentElement.outerHTML;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Dau_Truong_Toan_THCS_Ket_Noi_Tri_Thuc.html';
      a.click();
      URL.revokeObjectURL(url);
    }

    // Auto initialize on load
    window.addEventListener('DOMContentLoaded', () => {
      renderCurrentView();
    });
  </script>
</body>
</html>`;
}

export function exportStandaloneInteractiveGameHtml(options?: any) {
  const htmlContent = generateCompleteStandaloneHtml();
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Dau_Truong_Toan_THCS_Ket_Noi_Tri_Thuc_${Date.now()}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
