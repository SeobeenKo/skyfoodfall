// ── 설정값 ──────────────────────────────────────────
const PLAYER_SPEED    = 18;    // 플레이어 이동 속도 (px)
const MAX_LIVES       = 3;     // 목숨 수
const SPAWN_INTERVAL  = 900;   // 음식 생성 주기 (ms)
const FALL_SPEED_MIN  = 2500;  // 낙하 최소 시간 (ms, 작을수록 빠름)
const FALL_SPEED_MAX  = 4500;  // 낙하 최대 시간 (ms)
const HIT_RADIUS      = 40;    // 충돌 판정 반경 (px)

const FOODS = ['🍔','🍕','🌮','🍜','🍣','🍩','🍪','🥐','🌭','🍗','🥞','🧆'];

// ── 상태 ────────────────────────────────────────────
let score        = 0;
let lives        = MAX_LIVES;
let gameRunning  = false;
let playerX      = 0;
let keys         = { left: false, right: false };
let spawnTimer   = null;
let animFrameId  = null;
let activeFood   = [];

// ── DOM ─────────────────────────────────────────────
const arena         = document.getElementById('arena');
const player        = document.getElementById('player');
const scoreEl       = document.getElementById('score-val');
const lifeEl        = document.getElementById('life-val');
const startOverlay  = document.getElementById('start-overlay');
const resultOverlay = document.getElementById('result-overlay');
const finalScoreEl  = document.getElementById('final-score');

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('retry-btn').addEventListener('click', startGame);

// ── 키 입력 ─────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft')  keys.left  = true;
  if (e.key === 'ArrowRight') keys.right = true;
});
document.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft')  keys.left  = false;
  if (e.key === 'ArrowRight') keys.right = false;
});

// ── 게임 시작 ────────────────────────────────────────
function startGame() {
  score       = 0;
  lives       = MAX_LIVES;
  gameRunning = true;
  activeFood  = [];

  scoreEl.textContent = 0;
  updateLives();

  // 기존 음식 제거
  arena.querySelectorAll('.food').forEach(f => f.remove());

  startOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');

  // 플레이어 초기 위치
  playerX = arena.clientWidth / 2 - 24;
  player.style.left = playerX + 'px';

  // 음식 생성 루프
  spawnTimer = setInterval(spawnFood, SPAWN_INTERVAL);

  // 게임 루프
  gameLoop();
}

// ── 게임 루프 ────────────────────────────────────────
function gameLoop() {
  if (!gameRunning) return;

  // 플레이어 이동
  const arenaW = arena.clientWidth;
  if (keys.left)  playerX = Math.max(0, playerX - PLAYER_SPEED);
  if (keys.right) playerX = Math.min(arenaW - 56, playerX + PLAYER_SPEED);
  player.style.left = playerX + 'px';

  // 점수 증가
  score++;
  scoreEl.textContent = Math.floor(score / 10);

  // 충돌 체크
  checkCollisions();

  animFrameId = requestAnimationFrame(gameLoop);
}

// ── 음식 생성 ────────────────────────────────────────
function spawnFood() {
  if (!gameRunning) return;

  const food = document.createElement('div');
  food.className = 'food';
  food.textContent = FOODS[Math.floor(Math.random() * FOODS.length)];

  const x = Math.random() * (arena.clientWidth - 60);
  food.style.left = x + 'px';

  const duration = FALL_SPEED_MIN + Math.random() * (FALL_SPEED_MAX - FALL_SPEED_MIN);
  food.style.animationDuration = duration + 'ms';

  arena.appendChild(food);
  activeFood.push(food);

  // 화면 밖으로 나가면 제거
  setTimeout(() => removeFood(food), duration + 200);
}

// ── 충돌 체크 ────────────────────────────────────────
function checkCollisions() {
  const playerRect = player.getBoundingClientRect();
  const playerCX   = playerRect.left + playerRect.width  / 2;
  const playerCY   = playerRect.top  + playerRect.height / 2;

  activeFood.forEach(food => {
    const rect = food.getBoundingClientRect();
    const foodCX = rect.left + rect.width  / 2;
    const foodCY = rect.top  + rect.height / 2;

    const dist = Math.hypot(playerCX - foodCX, playerCY - foodCY);
    if (dist < HIT_RADIUS) {
      removeFood(food);
      loseLife();
    }
  });
}

// ── 음식 제거 ────────────────────────────────────────
function removeFood(food) {
  if (!food.parentNode) return;
  food.parentNode.removeChild(food);
  activeFood = activeFood.filter(f => f !== food);
}

// ── 목숨 감소 ────────────────────────────────────────
function loseLife() {
  lives--;
  updateLives();
  flashRed();
  if (lives <= 0) endGame();
}

function updateLives() {
  lifeEl.textContent = '❤️'.repeat(Math.max(0, lives));
}

function flashRed() {
  const flash = document.createElement('div');
  flash.className = 'hit-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 400);
}

// ── 게임 종료 ────────────────────────────────────────
function endGame() {
  gameRunning = false;
  clearInterval(spawnTimer);
  cancelAnimationFrame(animFrameId);
  arena.querySelectorAll('.food').forEach(f => f.remove());
  activeFood = [];

  finalScoreEl.textContent = Math.floor(score / 10);
  resultOverlay.classList.remove('hidden');
}