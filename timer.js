let countDownTime = 30;
let rounds = 4;
let breakLength = 5;
const allRight = new Audio('AllRightGoodForNow.mp3');
const letsGo = new Audio('LetsGo.mp3');
const youreDone = new Audio('You-reDone.mp3');

let totalTimeLeft = 0;
let lastSecond = true;
let timerStarted = false;
let timerTimeouts = [];

function countDown() {
  if (timerStarted) {
    return;
  }

  const roundsInput = document.getElementById("roundsInput");
  const roundLengthInput = document.getElementById("roundLengthInput");
  const breakLengthInput = document.getElementById("breakLengthInput");
  const inputs = [roundsInput, roundLengthInput, breakLengthInput];
  if (inputs.some(input => !input.reportValidity())) {
    return;
  }

  rounds = roundsInput.valueAsNumber;
  countDownTime = roundLengthInput.valueAsNumber;
  breakLength = breakLengthInput.valueAsNumber;
  totalTimeLeft = (countDownTime + 1) * rounds + breakLength * rounds;
  timerStarted = true;
  lastSecond = true;
  inputs.forEach(input => input.disabled = true);

  document.getElementById("timer").textContent = countDownTime;
  setSettingsVisible(false);
  document.getElementById("settingsButton").style.display = "none";
  document.getElementById("startButton").style.display = "none";
  document.getElementById("resetButton").style.display = "inline-block";

  // Generate timeouts from end to start
  for (let round = rounds; round >= 1; round--) {
    generateRoundTimer(round);
    generateRoundBreak(round);
  }
}

function toggleSettings() {
  const settingsButton = document.getElementById("settingsButton");
  const settingsVisible = settingsButton.classList.contains("active");
  const roundLengthInput = document.getElementById("roundLengthInput");
  if (settingsVisible && roundLengthInput.validity.valid) {
    document.getElementById("timer").textContent = roundLengthInput.value;
  }
  setSettingsVisible(!settingsVisible);
}

function applyPreset(roundCount, roundLength, restLength) {
  document.getElementById("roundsInput").value = roundCount;
  document.getElementById("roundLengthInput").value = roundLength;
  document.getElementById("breakLengthInput").value = restLength;
  document.getElementById("timer").textContent = roundLength;
  updateTimerDescription();
  toggleSettings();
}

function setSettingsVisible(visible) {
  const settingsButton = document.getElementById("settingsButton");
  document.getElementById("timerSettings").style.display = visible ? "grid" : "none";
  document.getElementById("timerDescription").style.display = visible ? "none" : "";
  document.getElementById("timer").style.display = visible ? "none" : "";
  settingsButton.classList.toggle("active", visible);
  settingsButton.setAttribute("aria-pressed", visible);
}

function updateTimerDescription() {
  const inputs = [
    document.getElementById("roundsInput"),
    document.getElementById("roundLengthInput"),
    document.getElementById("breakLengthInput")
  ];
  if (inputs.some(input => !input.validity.valid)) {
    return;
  }

  const [roundCount, roundLength, restLength] = inputs.map(input => input.valueAsNumber);
  const roundWord = roundCount === 1 ? "round" : "rounds";
  const durationWord = roundLength === 1 ? "second" : "seconds";
  const restDescription = restLength === 0 ? "no break" : "a " + restLength + " second break";
  document.getElementById("timerDescription").textContent =
    roundCount + " " + roundWord + " of " + roundLength + " " + durationWord + " with " + restDescription;
}

function generateRoundTimer(round) {
  for (let timer = 0; timer <= countDownTime; timer++) {
    if (lastSecond) {
      // special case: very last count down, done
      timerTimeouts.push(window.setTimeout(setTimerDisplay, totalTimeLeft * 1000, "&#x2714;", "<div class=\"centered-message\">Round number: " + round + "</div>"));
      lastSecond = false;
    } else {
      timerTimeouts.push(window.setTimeout(setTimerDisplay, totalTimeLeft * 1000, timer, "<div class=\"centered-message\">Round number: " + round + "</div>"));
    }
    totalTimeLeft--;
  }
}

function generateRoundBreak(round) {
  for (let b = breakLength; b >= 1; b--) {
    let leftInBreak = breakLength - b + 1;
    let breakLabel = b === totalTimeLeft ? "Get ready" : "Left in break";
    scheduleBreakTimer(round, breakLabel, leftInBreak);
    totalTimeLeft--;
  }
}

function scheduleBreakTimer(round, breakLabel, leftInBreak) {
  let message = "<div class=\"centered-message\">Round number: " + round + "</div>" +
    "<div class=\"centered-message\">" + breakLabel + ": " + leftInBreak + "</div>";
  timerTimeouts.push(window.setTimeout(setTimerDisplay, totalTimeLeft * 1000, "&#x23F3;", message));
}

function setTimerDisplay(timerText, message) {
  document.getElementById("timer").innerHTML = timerText;
  document.getElementById("message").innerHTML = message;
  document.getElementById("resetButton").style.display = "inline-block";
  document.getElementById("startButton").style.display = "none";

  if (timerText === 0) {
    allRight.play();
  } else if (timerText === countDownTime) {
    letsGo.play();
  } else if (timerText === "&#x2714;") {
    youreDone.play();
    timerTimeouts = [];
    timerStarted = false;
    lastSecond = true;
    ["roundsInput", "roundLengthInput", "breakLengthInput"].forEach(id => {
      document.getElementById(id).disabled = false;
    });
    setSettingsVisible(false);
    document.getElementById("settingsButton").style.display = "inline-block";
    document.getElementById("resetButton").style.display = "none";
    document.getElementById("startButton").style.display = "inline-block";
  }
}

function resetTimer() {
  timerTimeouts.forEach(timeout => window.clearTimeout(timeout));
  timerTimeouts = [];
  totalTimeLeft = 0;
  timerStarted = false;
  lastSecond = true;

  ["roundsInput", "roundLengthInput", "breakLengthInput"].forEach(id => {
    document.getElementById(id).disabled = false;
  });
  document.getElementById("timer").textContent = countDownTime;
  document.getElementById("message").textContent = "";
  setSettingsVisible(false);
  document.getElementById("settingsButton").style.display = "inline-block";
  document.getElementById("startButton").style.display = "inline-block";
  document.getElementById("resetButton").style.display = "none";
}
