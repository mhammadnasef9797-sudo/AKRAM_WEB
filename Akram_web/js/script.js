/* ========== تحديث الساعة ========== */
function updateClock() {
  const clock = document.getElementById("desktop-clock-display");
  if (!clock) return;
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  clock.textContent = now.toLocaleDateString('ar-EG', options);
}
setInterval(updateClock, 1000);
updateClock();

/* ========== عرض حديث عشوائي ========== */
const hadiths = [
  { text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", source: "البخاري ومسلم" },
  { text: "الدِّينُ النَّصِيحَةُ", source: "مسلم" },
  { text: "الطُّهُورُ شَطْرُ الإِيمَانِ", source: "مسلم" }
];

function displayRandomHadith(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const random = hadiths[Math.floor(Math.random() * hadiths.length)];
  container.innerHTML = `
    <p class="hadith-text">${random.text}</p>
    <p class="hadith-source">${random.source}</p>
  `;
}
displayRandomHadith("hadith-display-start");

/* ========== إدارة النوافذ (Modals) ========== */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("visible");
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("visible");
}
document.addEventListener("click", (e) => {
  if (e.target.matches("[data-action='open-modal']")) {
    openModal(e.target.dataset.modalId);
  }
  if (e.target.classList.contains("modal-close-btn")) {
    e.target.closest(".simple-modal").classList.remove("visible");
  }
});

/* ========== الأسئلة (Quiz) ========== */
let questions = [
  { type: "true-false", text: "صحيح أن البخاري صاحب كتاب الصحيح؟", correct: true },
  { type: "multiple-choice", text: "من هو إمام دار الهجرة؟", options: ["أبو حنيفة", "مالك", "الشافعي"], correct: 1 },
];
let currentIndex = 0;
let score = 0;

function renderQuestion() {
  const container = document.getElementById("quiz-container");
  if (!container) return;

  if (currentIndex >= questions.length) {
    showFinalScore();
    return;
  }

  const q = questions[currentIndex];
  let html = `<div class="question-card">`;
  html += `<div class="question-number">${currentIndex + 1}</div>`;
  html += `<div class="question-text">${q.text}</div>`;

  if (q.type === "true-false") {
    html += `
      <div class="card-actions">
        <button class="action-btn" onclick="checkAnswer(true)">صح</button>
        <button class="action-btn" onclick="checkAnswer(false)">خطأ</button>
      </div>`;
  } else if (q.type === "multiple-choice") {
    html += `<div class="mc-options-grid">`;
    q.options.forEach((opt, i) => {
      html += `<button class="action-btn" onclick="checkAnswer(${i})">${opt}</button>`;
    });
    html += `</div>`;
  }

  html += `</div>`;
  container.innerHTML = html;
}

function checkAnswer(ans) {
  const q = questions[currentIndex];
  let correct = false;

  if (q.type === "true-false" && ans === q.correct) correct = true;
  if (q.type === "multiple-choice" && ans === q.correct) correct = true;

  if (correct) {
    score++;
    notify("إجابة صحيحة ✔️", "success");
  } else {
    notify("إجابة خاطئة ❌", "error");
  }

  currentIndex++;
  renderQuestion();
}

/* ========== النتيجة النهائية ========== */
function showFinalScore() {
  const container = document.getElementById("quiz-container");
  container.innerHTML = `
    <div class="hadith-display">
      <i class="fa-solid fa-award"></i>
      <h2>أحسنت!</h2>
      <p>نتيجتك: ${score} من ${questions.length}</p>
      <button class="action-btn" onclick="restartQuiz()">إعادة المحاولة</button>
    </div>
  `;
  displayRandomHadith("quiz-container");
}
function restartQuiz() {
  currentIndex = 0;
  score = 0;
  renderQuestion();
}

/* ========== LocalStorage ========== */
function saveState() {
  localStorage.setItem("quizState", JSON.stringify({ currentIndex, score }));
}
function loadState() {
  const saved = localStorage.getItem("quizState");
  if (saved) {
    const state = JSON.parse(saved);
    currentIndex = state.currentIndex;
    score = state.score;
  }
}
window.addEventListener("beforeunload", saveState);
loadState();

/* ========== الإشعارات ========== */
function notify(message, type = "info") {
  let container = document.getElementById("notification-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "notification-container";
    document.body.appendChild(container);
  }

  const div = document.createElement("div");
  div.className = `notification ${type}`;
  div.innerHTML = `<i class="fa-solid fa-bell"></i> ${message}`;

  container.appendChild(div);

  setTimeout(() => {
    div.classList.add("fade-out");
    div.remove();
  }, 2000);
}

/* ========== الطباعة والتصدير ========== */
function printQuestions() {
  window.print();
}
function exportToTxt() {
  const content = questions.map(q => q.text).join("\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "quiz.txt";
  link.click();
}
