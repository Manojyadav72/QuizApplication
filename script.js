const homeDiv = document.getElementById("home");
const quizBox = document.getElementById("quiz-box");
const resultDiv = document.getElementById("result");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const feedbackEl = document.getElementById("feedback");
const progressEl = document.getElementById("progress");
const timerEl = document.getElementById("timer");
const resultText = document.getElementById("resultText");

const startBtn = document.getElementById("startBtn");
const homeBtn = document.getElementById("homeBtn");
const categorySelect = document.getElementById("category");

let questions = [];
let currentIndex = 0;
let score = 0;
let timer;
let timeLeft = 40;

startBtn.addEventListener("click", () => {
  const category = categorySelect.value;
  startQuiz(category);
});

homeBtn.addEventListener("click", () => {
  resultDiv.style.display = "none";
  homeDiv.style.display = "block";
});

async function startQuiz(category) {
  homeDiv.style.display = "none";
  quizBox.style.display = "block";
  score = 0;
  currentIndex = 0;

  try {
    const res = await fetch(`https://opentdb.com/api.php?amount=10&type=multiple&category=${category}`);
    const data = await res.json();
    questions = data.results.map(q => ({
      question: q.question,
      correct: q.correct_answer,
      options: shuffle([q.correct_answer, ...q.incorrect_answers])
    }));
    showQuestion();
  } catch (err) {
    // questionEl.textContent = "Failed to load questions. Try again.";
  }
}

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function showQuestion() {
  resetState();
  const q = questions[currentIndex];
  questionEl.innerHTML = q.question;

  q.options.forEach(option => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = option;
    btn.addEventListener("click", () => selectAnswer(btn, q.correct));
    li.appendChild(btn);
    optionsEl.appendChild(li);
  });

  progressEl.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  startTimer();
}

function resetState() {
  clearInterval(timer);
  timeLeft = 30;
  timerEl.textContent = `Time: ${timeLeft}s`;
  nextBtn.disabled = true;
  feedbackEl.textContent = "";
  optionsEl.innerHTML = "";
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `Time: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      showCorrectAnswer();
    }
  }, 1000);
}

function selectAnswer(button, correct) {
  clearInterval(timer);
  const selected = button.textContent;
  const buttons = optionsEl.querySelectorAll("button");

  buttons.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correct) {
      btn.classList.add("correct");
    } else if (btn.textContent === selected) {
      btn.classList.add("wrong");
    }
  });

  if (selected === correct) {
    score++;
    feedbackEl.textContent = "Correct!";
  } else {
    feedbackEl.textContent = `Wrong! Correct: ${correct}`;
  }
  nextBtn.disabled = false;
}

function showCorrectAnswer() {
  const q = questions[currentIndex];
  optionsEl.querySelectorAll("button").forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === q.correct) btn.classList.add("correct");
  });
  feedbackEl.textContent = `Time's up! Correct: ${q.correct}`;
  nextBtn.disabled = false;
}

const tryAgainBtn = document.getElementById("tryAgainBtn");

let lastCategory = null; // store last selected quiz category

startBtn.addEventListener("click", () => {
  const category = categorySelect.value;
  lastCategory = category; // save category
  startQuiz(category);
});

tryAgainBtn.addEventListener("click", () => {
  startQuiz(lastCategory); // restart same quiz
  resultDiv.style.display = "none";
  quizBox.style.display = "block";
});


nextBtn.addEventListener("click", () => {
  currentIndex++;
  if (currentIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

function showResult() {
  quizBox.style.display = "none";
  resultDiv.style.display = "block";
  resultText.innerHTML = `Quiz finished!<br>Score: ${score}/${questions.length}`;
}
