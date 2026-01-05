// ==== TIMER STATE ====
const TOTAL_TIME = 10; 
const RECOVERY_TIME_MS = 10000; 

let timeLeft = TOTAL_TIME; 
let timerInterval;
let isFocused = true;
let lastReturnTime = 0; 
let distractionCount = 0;
let sessionHasDistraction = false; 

const timeDisplay = document.getElementById("timer");
const messageElem = document.getElementById("timer_message");
let canvas;


function startTimer() {
  timeLeft = TOTAL_TIME;
  distractionCount = 0;
  sessionHasDistraction = false;
  isFocused = true;
  lastReturnTime = 0; 
  
  messageElem.textContent = "Distractions: 0";
  timeDisplay.classList.remove("time-up");

  document.getElementById("canvas-ui").style.display = "block";
  
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTimerDisplay, 1000);
}

function updateTimerDisplay() {
  if (timeLeft <= 0) {
    timeDisplay.textContent = "Time's up!";
    timeDisplay.classList.add("time-up");
    clearInterval(timerInterval);
    return;
  }

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const mm = mins < 10 ? "0" + mins : mins;
  const ss = secs < 10 ? "0" + secs : secs;

  timeDisplay.textContent = `${mm}:${ss}`;
  timeLeft--;
}

document.addEventListener("visibilitychange", () => {
  if (timeLeft > 0 && timeLeft < TOTAL_TIME) {
    if (document.hidden) {
      isFocused = false;
      sessionHasDistraction = true;
      distractionCount++;
      messageElem.textContent = `Distractions: ${distractionCount}`;
    } else {
      isFocused = true;
      lastReturnTime = millis(); 
    }
  }
});

function setup() {
  canvas = createCanvas(400, 400);
  canvas.parent("canvas-ui");
  angleMode(RADIANS); 
}

function draw() {
  background("#EFECE3");

  if (timeLeft === TOTAL_TIME) {
    drawIdleState();    
  } else if (timeLeft > 0) {
    drawProgressCircle();
  } else {
    drawFinishedState();
  }
}

function drawIdleState() {
  fill(80);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(18);
  text("Click Start to begin focus session", width / 2, height / 2);
}

function drawProgressCircle() {
  const progress = timeLeft / TOTAL_TIME;

  let currentTime = millis();
  let timeSinceReturn = currentTime - lastReturnTime;
  
  // A user is "recovering" if they are back on the page but haven't stayed for 10s yet
  // We only check this if they have actually been distracted once (lastReturnTime > 0)
  let isRecovering = isFocused && (lastReturnTime > 0) && (timeSinceReturn < RECOVERY_TIME_MS);

  noFill();
  strokeWeight(12);
  stroke(220); 
  circle(width / 2, height / 2, 250);

  // 2. Draw Active Progress Arc
  const startAngle = -HALF_PI; 
  const endAngle = startAngle + (TWO_PI * progress);

  if (!isFocused || isRecovering) {
    stroke(255, 80, 80); // Red
  } else {
    stroke(0, 200, 120); // Green
  }
  
  arc(width / 2, height / 2, 250, 250, startAngle, endAngle);

  fill(50);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(16);
  
  let statusText = "Focused";
  if (!isFocused) {
    statusText = "Paused (Away)";
  } else if (isRecovering) {
    let countdown = Math.ceil((RECOVERY_TIME_MS - timeSinceReturn) / 1000);
    statusText = `Recovering... ${countdown}s`;
  }
  
  text(statusText, width / 2, height / 2);
}

function drawFinishedState() {
  fill(0);
  noStroke();
  textAlign(CENTER, CENTER);
  
  textSize(28);
  text("Session Complete!", width / 2, height / 2 - 20);

  textSize(16);
  const resultMsg = sessionHasDistraction
    ? `You had ${distractionCount} distraction(s).`
    : "Perfect focus! No distractions.";
  text(resultMsg, width / 2, height / 2 + 20);
}