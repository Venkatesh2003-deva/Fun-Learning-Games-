// ======= GLOBAL VARIABLES =======
let currentGame = '';
let progress = JSON.parse(localStorage.getItem('gameProgress')) || {
  total: 0,
  correct: 0,
  color: { total: 0, correct: 0 },
  math: { total: 0, correct: 0 },
  memory: { total: 0, correct: 0 }
};

let timerInterval;
let timeLeft = 5 * 60; // 5 minutes
let isTimerRunning = false;

// ======= START GAME =======
function startGame(game) {
  document.querySelectorAll('.game-section').forEach(g => g.classList.remove('visible'));
  document.getElementById('menu').style.display = 'none';
  document.getElementById(game).classList.add('visible');
  currentGame = game;

  if (game === 'color') nextColor();
  if (game === 'memory') setupMemory();
  resetTimer();
  updateProgress();
}

// ======= TIMER =======
function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  document.getElementById('timerDisplay').textContent = 
    `${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
}

function startTimer() {
  if (!isTimerRunning) {
    isTimerRunning = true;
    document.getElementById('startTimerBtn').textContent = 'Pause';
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        document.getElementById('startTimerBtn').textContent = 'Start';
        timeLeft = 5*60;
        updateTimerDisplay();
        alert('🎉 Game session complete! Great job!');
      }
    }, 1000);
  } else {
    clearInterval(timerInterval);
    isTimerRunning = false;
    document.getElementById('startTimerBtn').textContent = 'Start';
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  document.getElementById('startTimerBtn').textContent = 'Start';
  timeLeft = 5*60;
  updateTimerDisplay();
}

// ======= PROGRESS TRACKING =======
function updateProgress() {
  const percentage = progress.total ? (progress.correct/progress.total)*100 : 0;
  document.getElementById('progressFill').style.width = `${percentage}%`;
  document.getElementById('progressText').textContent = `${Math.round(percentage)}% Correct`;
  document.getElementById('colorScore').textContent = progress.color.correct;
  document.getElementById('mathScore').textContent = progress.math.correct;
  document.getElementById('memoryScore').textContent = progress.memory.correct;
  localStorage.setItem('gameProgress', JSON.stringify(progress));
}

function resetProgress() {
  progress = {
    total: 0,
    correct: 0,
    color: { total:0, correct:0 },
    math: { total:0, correct:0 },
    memory: { total:0, correct:0 }
  };
  updateProgress();
}

// ======= COLOR MATCH =======
const colors = ['red','blue','green','yellow'];
let currentColor = '';

function nextColor() {
  const textColors = ['Red','Blue','Green','Yellow'];
  const randomText = textColors[Math.floor(Math.random()*textColors.length)];
  const randomColor = colors[Math.floor(Math.random()*colors.length)];
  document.getElementById('colorText').innerText = randomText;
  document.getElementById('colorText').style.color = randomColor;
  currentColor = randomText.toLowerCase();
  document.getElementById('colorResult').innerText = '';
}

function checkColor(selected) {
  progress.total++;
  progress.color.total++;
  if (selected === currentColor) {
    progress.correct++;
    progress.color.correct++;
    document.getElementById('colorResult').innerText = '✅ Correct!';
  } else {
    document.getElementById('colorResult').innerText = '❌ Try again!';
  }
  updateProgress();
}

// ======= MATH QUEST =======
let num1, num2;
function nextQuestion() {
  num1 = Math.floor(Math.random()*10)+1;
  num2 = Math.floor(Math.random()*10)+1;
  document.getElementById('question').innerText = `${num1} + ${num2} = ?`;
  document.getElementById('answer').value = '';
  document.getElementById('mathResult').innerText = '';
}

function checkMath() {
  let userAns = parseInt(document.getElementById('answer').value);
  if (isNaN(userAns)) {
    document.getElementById('mathResult').innerText = '⚠️ Enter a number!';
    return;
  }
  progress.total++;
  progress.math.total++;
  if (userAns === num1 + num2) {
    progress.correct++;
    progress.math.correct++;
    document.getElementById('mathResult').innerText = '🎉 Great job!';
  } else {
    document.getElementById('mathResult').innerText = '😅 Wrong, try again!';
  }
  updateProgress();
}

// ======= MEMORY FLIP =======
let cards = ['🐶','🐱','🐸','🐵','🐶','🐱','🐸','🐵'];
let flipped = [];

function setupMemory() {
  const grid = document.getElementById('memoryGrid');
  grid.innerHTML = '';
  let shuffled = cards.sort(() => 0.5 - Math.random());
  shuffled.forEach(icon => {
    const div = document.createElement('div');
    div.className = 'card';
    div.dataset.icon = icon;
    div.addEventListener('click', flipCard);
    grid.appendChild(div);
  });
}

function flipCard(e) {
  const card = e.target;
  if (flipped.length < 2 && !card.classList.contains('flipped')) {
    card.innerText = card.dataset.icon;
    card.classList.add('flipped');
    flipped.push(card);
    if (flipped.length === 2) setTimeout(checkMatch, 600);
  }
}

function checkMatch() {
  const [a,b] = flipped;
  progress.total++;
  progress.memory.total++;
  if (a.dataset.icon === b.dataset.icon) {
    progress.correct++;
    progress.memory.correct++;
    a.style.background = '#A5D6A7';
    b.style.background = '#A5D6A7';
  } else {
    a.innerText = '';
    b.innerText = '';
    a.classList.remove('flipped');
    b.classList.remove('flipped');
  }
  flipped = [];
  updateProgress();
}

// ======= BACK TO MENU =======
function backToMenu() {
  document.querySelectorAll('.game-section').forEach(g => g.classList.remove('visible'));
  document.getElementById('menu').style.display = 'block';
  resetTimer();
}

// ======= EVENT LISTENERS =======
document.getElementById('startTimerBtn').addEventListener('click', startTimer);
document.getElementById('resetTimerBtn').addEventListener('click', resetTimer);
document.getElementById('resetProgressBtn').addEventListener('click', resetProgress);

// Initialize first rounds
nextColor();
nextQuestion();
