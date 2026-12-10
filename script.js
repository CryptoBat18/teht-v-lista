const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let draggedIndex = null;

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.draggable = true;
    if (task.completed) {
      li.classList.add('completed');
    }

    const dragHandle = document.createElement('span');
    dragHandle.className = 'drag-handle';
    dragHandle.textContent = '☰';

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;
    span.addEventListener('click', () => toggleTask(index));

    const actions = document.createElement('div');
    actions.className = 'actions';

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'move-btn';
    upBtn.textContent = '↑';
    upBtn.disabled = index === 0;
    upBtn.addEventListener('click', () => moveTask(index, -1));

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'move-btn';
    downBtn.textContent = '↓';
    downBtn.disabled = index === tasks.length - 1;
    downBtn.addEventListener('click', () => moveTask(index, 1));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Poista';
    deleteBtn.addEventListener('click', () => deleteTask(index));

    actions.appendChild(upBtn);
    actions.appendChild(downBtn);
    actions.appendChild(deleteBtn);

    li.addEventListener('dragstart', () => {
      draggedIndex = index;
      li.classList.add('dragging');
    });

    li.addEventListener('dragend', () => {
      draggedIndex = null;
      li.classList.remove('dragging');
      document.querySelectorAll('#task-list li').forEach(item => item.classList.remove('drag-over'));
    });

    li.addEventListener('dragover', (event) => {
      event.preventDefault();
      if (draggedIndex !== null && draggedIndex !== index) {
        li.classList.add('drag-over');
      }
    });

    li.addEventListener('dragleave', () => {
      li.classList.remove('drag-over');
    });

    li.addEventListener('drop', (event) => {
      event.preventDefault();
      li.classList.remove('drag-over');
      if (draggedIndex !== null && draggedIndex !== index) {
        reorderTasks(draggedIndex, index);
      }
    });

    li.appendChild(dragHandle);
    li.appendChild(span);
    li.appendChild(actions);
    taskList.appendChild(li);
  });
}

function addTask(event) {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text !== '') {
    tasks.push({ text: text, completed: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
  }
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  saveTasks();
  renderTasks();
}

function moveTask(index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= tasks.length) return;

  const temp = tasks[index];
  tasks[index] = tasks[newIndex];
  tasks[newIndex] = temp;

  saveTasks();
  renderTasks();
}

function reorderTasks(fromIndex, toIndex) {
  const [movedItem] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, movedItem);
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', addTask);
renderTasks();

/* --- Lahjajahti-peli --- */
const gameBox = document.getElementById('game-box');
const gameHeader = document.getElementById('game-header');
const gameArea = document.getElementById('game-area');
const giftTarget = document.getElementById('gift-target');
const gameScoreEl = document.getElementById('game-score');
const gameMsgEl = document.getElementById('game-msg');
const resetScoreBtn = document.getElementById('reset-score-btn');

let score = Number(localStorage.getItem('christmasGameScore')) || 0;
let currentItem = '🎁';
gameScoreEl.textContent = score;

function moveTarget() {
  const maxX = Math.max(10, (gameArea.clientWidth || 280) - 50);
  const maxY = Math.max(10, (gameArea.clientHeight || 140) - 50);

  const randomX = Math.floor(Math.random() * maxX);
  const randomY = Math.floor(Math.random() * maxY);

  const roll = Math.random();
  if (roll < 0.7) {
    currentItem = '🎁';
  } else if (roll < 0.85) {
    currentItem = '🍪';
  } else {
    currentItem = '🪨';
  }

  giftTarget.textContent = currentItem;
  giftTarget.style.left = randomX + 'px';
  giftTarget.style.top = randomY + 'px';
}

giftTarget.addEventListener('click', () => {
  if (currentItem === '🎁') {
    score += 1;
    gameMsgEl.textContent = 'Hienoa! +1 lahjapiste!';
  } else if (currentItem === '🍪') {
    score += 2;
    gameMsgEl.textContent = 'Herkkupipari! +2 pistettä!';
  } else {
    score = Math.max(0, score - 2);
    gameMsgEl.textContent = 'Auts, hiili! -2 pistettä!';
  }

  gameScoreEl.textContent = score;
  localStorage.setItem('christmasGameScore', score);
  moveTarget();
});

resetScoreBtn.addEventListener('click', () => {
  score = 0;
  gameScoreEl.textContent = score;
  localStorage.setItem('christmasGameScore', 0);
  gameMsgEl.textContent = 'Pisteet nollattu! Nappaa lahjoja!';
});

setInterval(moveTarget, 1300);
moveTarget();

/* --- Pelin siirtäminen yläpalkista raahaamalla --- */
let isDraggingGame = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

function applyGamePosition(left, top) {
  gameBox.classList.add('floating');
  const maxLeft = Math.max(0, window.innerWidth - gameBox.offsetWidth);
  const maxTop = Math.max(0, window.innerHeight - gameBox.offsetHeight);

  const clampedLeft = Math.min(Math.max(0, left), maxLeft);
  const clampedTop = Math.min(Math.max(0, top), maxTop);

  gameBox.style.left = clampedLeft + 'px';
  gameBox.style.top = clampedTop + 'px';
}

// Palautetaan aiemmin tallennettu sijainti, jos peliä on siirretty
const savedGamePos = JSON.parse(localStorage.getItem('christmasGamePos'));
if (savedGamePos) {
  applyGamePosition(savedGamePos.left, savedGamePos.top);
}

gameHeader.addEventListener('pointerdown', (event) => {
  if (event.target.closest('button')) return;

  const rect = gameBox.getBoundingClientRect();
  isDraggingGame = true;
  dragOffsetX = event.clientX - rect.left;
  dragOffsetY = event.clientY - rect.top;

  applyGamePosition(rect.left, rect.top);
  gameHeader.setPointerCapture(event.pointerId);
});

gameHeader.addEventListener('pointermove', (event) => {
  if (!isDraggingGame) return;
  applyGamePosition(event.clientX - dragOffsetX, event.clientY - dragOffsetY);
});

function stopDraggingGame(event) {
  if (!isDraggingGame) return;
  isDraggingGame = false;
  if (gameHeader.hasPointerCapture(event.pointerId)) {
    gameHeader.releasePointerCapture(event.pointerId);
  }
  localStorage.setItem('christmasGamePos', JSON.stringify({
    left: parseInt(gameBox.style.left, 10) || 0,
    top: parseInt(gameBox.style.top, 10) || 0
  }));
}

gameHeader.addEventListener('pointerup', stopDraggingGame);
gameHeader.addEventListener('pointercancel', stopDraggingGame);