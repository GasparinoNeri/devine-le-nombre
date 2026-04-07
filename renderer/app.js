const guessInput = document.getElementById("guessInput");
const checkBtn = document.getElementById("checkBtn");
const newGameBtn = document.getElementById("newGameBtn");
const attemptCount = document.getElementById("attemptCount");
const message = document.getElementById("message");
const historyList = document.getElementById("historyList");
const playerName = document.getElementById("playerName");
const saveScoreBtn = document.getElementById("saveScoreBtn");
const scoreList = document.getElementById("scoreList");

let gameWon = false;
let currentAttempts = 0;

function updateMessage(text, type) {
  message.textContent = text;
  message.classList.remove("error", "success");

  if (type === "error") {
    message.classList.add("error");
  }

  if (type === "success") {
    message.classList.add("success");
  }
}

function addHistory(guess, result, attempts) {
  const li = document.createElement("li");
  li.textContent = `Essai ${attempts} : ${guess} → ${result}`;
  historyList.appendChild(li);
}

async function loadScores() {
  const scores = await window.guessService.getScores();
  scoreList.innerHTML = "";

  scores.forEach((score) => {
    const li = document.createElement("li");
    li.textContent = `${score.name} - ${score.attempts} essais`;
    scoreList.appendChild(li);
  });
}

async function resetGame() {
  await window.guessService.startGame();
  currentAttempts = 0;
  gameWon = false;
  attemptCount.textContent = "0";
  message.textContent = "";
  message.classList.remove("error", "success");
  historyList.innerHTML = "";
  guessInput.value = "";
  guessInput.focus();
}

async function checkGuess() {
  const guess = Number(guessInput.value);
  const result = await window.guessService.checkGuess(guess);

  currentAttempts = result.attempts;
  attemptCount.textContent = result.attempts;

  if (result.status === "invalide") {
    updateMessage("Entre un nombre valide entre 1 et 100.", "error");
    return;
  }

  if (result.status === "trop_petit") {
    updateMessage("Trop petit", "error");
    addHistory(guess, "Trop petit", result.attempts);
  } else if (result.status === "trop_grand") {
    updateMessage("Trop grand", "error");
    addHistory(guess, "Trop grand", result.attempts);
  } else if (result.status === "gagne") {
    updateMessage(`Bravo ! Trouvé en ${result.attempts} essais`, "success");
    addHistory(guess, "Gagné", result.attempts);
    gameWon = true;
  }

  guessInput.value = "";
  guessInput.focus();
}

async function saveScore() {
  if (!gameWon) {
    updateMessage("Tu dois gagner avant de sauvegarder ton score.", "error");
    return;
  }

  const name = playerName.value.trim();

  if (!name) {
    updateMessage("Entre ton nom avant de sauvegarder.", "error");
    return;
  }

  await window.guessService.saveScore(name, currentAttempts);
  playerName.value = "";
  await loadScores();
}

checkBtn.addEventListener("click", checkGuess);

guessInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    checkGuess();
  }
});

newGameBtn.addEventListener("click", resetGame);
saveScoreBtn.addEventListener("click", saveScore);

resetGame();
loadScores();