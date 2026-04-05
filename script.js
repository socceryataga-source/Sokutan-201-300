let currentMode = "order";
let fullQuiz = [];
let currentIndex = 0;
let currentRange = { start: 201, end: 300 };
let results = new Map();

const menuPanel = document.getElementById("menuPanel");
const quizPanel = document.getElementById("quizPanel");
const resultPanel = document.getElementById("resultPanel");
const startInput = document.getElementById("startNumber");
const endInput = document.getElementById("endNumber");
const progressText = document.getElementById("progressText");
const wordText = document.getElementById("wordText");
const choicesArea = document.getElementById("choicesArea");
const feedbackArea = document.getElementById("feedbackArea");
const scoreText = document.getElementById("scoreText");

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
  });
});

document.getElementById("startBtn").addEventListener("click", startQuiz);
document.getElementById("prevBtn").addEventListener("click", () => moveQuestion(-1));
document.getElementById("nextBtn").addEventListener("click", () => moveQuestion(1));
document.getElementById("restartBtn").addEventListener("click", restartSameCondition);
document.getElementById("restartFromResult").addEventListener("click", restartSameCondition);
document.getElementById("resetBtn").addEventListener("click", backToMenu);
document.getElementById("rangeRetryBtn").addEventListener("click", backToMenu);
document.getElementById("menuBackTop").addEventListener("click", backToMenu);
document.getElementById("menuBackBottom").addEventListener("click", backToMenu);
document.getElementById("menuBackResult").addEventListener("click", backToMenu);
document.getElementById("speakBtn").addEventListener("click", speakCurrentWord);

function startQuiz() {
  const start = Number(startInput.value);
  const end = Number(endInput.value);

  if (!Number.isInteger(start) || !Number.isInteger(end) || start > end) {
    alert("開始番号と終了番号を正しく入力してください。");
    return;
  }

  const filtered = data.filter(item => item.id >= start && item.id <= end);
  if (filtered.length === 0) {
    alert("指定範囲にデータがありません。");
    return;
  }

  currentRange = { start, end };
  fullQuiz = [...filtered];
  if (currentMode === "random") {
    shuffle(fullQuiz);
  }

  currentIndex = 0;
  results = new Map();

  menuPanel.classList.add("hidden");
  resultPanel.classList.add("hidden");
  quizPanel.classList.remove("hidden");

  renderQuestion();
}

function renderQuestion() {
  const item = fullQuiz[currentIndex];
  progressText.textContent = `${currentIndex + 1} / ${fullQuiz.length}　No.${item.id}`;
  wordText.textContent = item.word;
  choicesArea.innerHTML = "";
  feedbackArea.innerHTML = "";
  feedbackArea.className = "feedback hidden";

  const saved = results.get(item.id);

  item.choices.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = `${idx + 1}. ${choice}`;
    btn.disabled = !!saved;
    btn.addEventListener("click", () => selectChoice(idx));
    choicesArea.appendChild(btn);
  });

  if (saved) {
    paintAnsweredState(item, saved.selectedIndex, saved.isCorrect);
    showFeedback(item, saved.selectedIndex, saved.isCorrect);
  }

  document.getElementById("prevBtn").disabled = currentIndex === 0;
  document.getElementById("nextBtn").textContent = currentIndex === fullQuiz.length - 1 ? "結果を見る" : "次へ";
}

function selectChoice(selectedIndex) {
  const item = fullQuiz[currentIndex];
  if (results.has(item.id)) return;

  const isCorrect = selectedIndex === item.correct;
  results.set(item.id, { selectedIndex, isCorrect });
  paintAnsweredState(item, selectedIndex, isCorrect);
  showFeedback(item, selectedIndex, isCorrect);
}

function paintAnsweredState(item, selectedIndex, isCorrect) {
  const buttons = [...document.querySelectorAll(".choice-btn")];
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === item.correct) btn.classList.add("correct");
    if (!isCorrect && idx === selectedIndex) btn.classList.add("wrong");
  });
}

function showFeedback(item, selectedIndex, isCorrect) {
  const resultLabel = isCorrect ? "⭕ 正解！" : "❌ 不正解";
  feedbackArea.className = `feedback ${isCorrect ? "correct-state" : "wrong-state"}`;
  feedbackArea.innerHTML = `
    <strong>${resultLabel}</strong><br>
    正解：${item.choices[item.correct]}
    <div class="example">
      <div><strong>例文：</strong>${item.sentence}</div>
      <div><strong>和訳：</strong>${item.jp}</div>
    </div>
  `;
}

function moveQuestion(step) {
  if (step === 1 && currentIndex === fullQuiz.length - 1) {
    showResult();
    return;
  }
  const nextIndex = currentIndex + step;
  if (nextIndex < 0 || nextIndex >= fullQuiz.length) return;
  currentIndex = nextIndex;
  renderQuestion();
}

function showResult() {
  const correctCount = [...results.values()].filter(r => r.isCorrect).length;
  scoreText.innerHTML = `得点：<strong>${correctCount} / ${fullQuiz.length}</strong><br>未解答の問題は不正解として数えていません。必要なら戻って確認してから再度取り組めます。`;
  quizPanel.classList.add("hidden");
  resultPanel.classList.remove("hidden");
}

function restartSameCondition() {
  if (currentRange.start == null) return;
  startInput.value = currentRange.start;
  endInput.value = currentRange.end;
  startQuiz();
}

function backToMenu() {
  quizPanel.classList.add("hidden");
  resultPanel.classList.add("hidden");
  menuPanel.classList.remove("hidden");
}

function speakCurrentWord() {
  if (!fullQuiz.length) return;
  const utterance = new SpeechSynthesisUtterance(fullQuiz[currentIndex].word);
  utterance.lang = "en-US";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}