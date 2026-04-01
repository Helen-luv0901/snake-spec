const GRID_SIZE = 30;
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = null;
let score = 0;
let speed = 200; // ms
let gameInterval = null;
let isRunning = false;
const MIN_SPEED = 60;
const SPEED_STEP = 10;

const boardEl = document.getElementById('gameBoard');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

// map of cells for fast access: key = "x,y"
const cells = new Map();

function initBoard() {
  boardEl.innerHTML = '';
  cells.clear();
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = x;
      cell.dataset.y = y;
      boardEl.appendChild(cell);
      cells.set(`${x},${y}`, cell);
    }
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFood() {
  while (true) {
    const x = randomInt(0, GRID_SIZE - 1);
    const y = randomInt(0, GRID_SIZE - 1);
    if (!snake.some(seg => seg.x === x && seg.y === y)) {
      return { x, y };
    }
  }
}

function wrapPosition(pos) {
  let { x, y } = pos;
  if (x < 0) x = GRID_SIZE - 1;
  if (x >= GRID_SIZE) x = 0;
  if (y < 0) y = GRID_SIZE - 1;
  if (y >= GRID_SIZE) y = 0;
  return { x, y };
}

function moveSnake() {
  // apply nextDirection if not opposite
  if (!(direction.x + nextDirection.x === 0 && direction.y + nextDirection.y === 0)) {
    direction = { ...nextDirection };
  }
  const head = snake[0];
  const newHead = wrapPosition({ x: head.x + direction.x, y: head.y + direction.y });
  return newHead;
}

function update() {
  const newHead = moveSnake();
  const willEat = (newHead.x === food.x && newHead.y === food.y);

  // collision check
  const index = snake.findIndex(s => s.x === newHead.x && s.y === newHead.y);
  const tail = snake[snake.length - 1];
  const steppingIntoTailAllowed = index === snake.length - 1 && !willEat;
  if (index !== -1 && !steppingIntoTailAllowed) {
    // death
    gameOver();
    return;
  }

  snake.unshift(newHead);
  if (!willEat) {
    snake.pop();
  } else {
    score++;
    scoreEl.textContent = String(score);
    food = randomFood();
    // speed up
    speed = Math.max(MIN_SPEED, speed - SPEED_STEP);
    resetInterval();
  }
  draw();
}

function draw() {
  // remove classes
  for (const cell of cells.values()) {
    cell.classList.remove('snake', 'food');
  }
  // draw food
  const foodCell = cells.get(`${food.x},${food.y}`);
  if (foodCell) foodCell.classList.add('food');
  // draw snake
  for (const seg of snake) {
    const c = cells.get(`${seg.x},${seg.y}`);
    if (c) c.classList.add('snake');
  }
}

function handleKey(e) {
  const key = e.key;
  const dirMap = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  };
  if (key in dirMap) {
    const nd = dirMap[key];
    // ignore reverse
    if (!(direction.x + nd.x === 0 && direction.y + nd.y === 0)) {
      nextDirection = nd;
    }
    e.preventDefault();
  }
}

function startGame() {
  // reset state
  snake = [ { x: 2, y: 1 }, { x: 1, y: 1 }, { x: 0, y: 1 } ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = 200;
  scoreEl.textContent = String(score);
  food = randomFood();
  isRunning = true;
  resetInterval();
  draw();
  pauseBtn.textContent = 'Pause';
}

function resetInterval() {
  if (gameInterval) clearInterval(gameInterval);
  if (isRunning) {
    gameInterval = setInterval(update, speed);
  }
}

function togglePause() {
  if (!isRunning) return; // can't pause when not started
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
    pauseBtn.textContent = 'Resume';
  } else {
    gameInterval = setInterval(update, speed);
    pauseBtn.textContent = 'Pause';
  }
}

function gameOver() {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
  isRunning = false;
  alert('Game Over! Score: ' + score);
}

// init
initBoard();
startBtn.addEventListener('click', () => {
  startGame();
});
pauseBtn.addEventListener('click', () => togglePause());
window.addEventListener('keydown', handleKey);
// generate food for first time if user hasn't started yet
food = randomFood();
draw();
