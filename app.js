const form = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const timeInput = document.getElementById('time-input');
const taskList = document.getElementById('task-list');
const progressBar = document.getElementById('progress-bar');
const progressLabel = document.getElementById('progress-label');

const focusMinutesInput = document.getElementById('focus-minutes');
const breakMinutesInput = document.getElementById('break-minutes');
const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

const journalDateInput = document.getElementById('journal-date');
const journalInput = document.getElementById('journal-input');
const saveJournalBtn = document.getElementById('save-journal-btn');
const notesInput = document.getElementById('notes-input');

let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];
let journals = JSON.parse(localStorage.getItem('studyJournals')) || {};
notesInput.value = localStorage.getItem('studyNotes') || '';

function updateProgress() {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  progressBar.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}% selesai (${doneCount}/${total})`;
}

function saveAndRenderTasks() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.done ? 'done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(task.done);
    checkbox.addEventListener('change', () => {
      tasks[index].done = checkbox.checked;
      saveAndRenderTasks();
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.time ? `[${task.time}] ${task.text}` : task.text;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveAndRenderTasks();
    });

    li.append(checkbox, span, delBtn);
    taskList.appendChild(li);
  });

  updateProgress();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ text, time: timeInput.value, done: false });
  taskInput.value = '';
  timeInput.value = '';
  saveAndRenderTasks();
});

// Timer Pomodoro yang bisa diatur sendiri
let mode = 'focus'; // 'focus' | 'break'
let remainingSeconds = Number(focusMinutesInput.value) * 60;
let timerId = null;

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function syncTimerFromInputs() {
  const mins = mode === 'focus'
    ? Math.max(1, Number(focusMinutesInput.value) || 20)
    : Math.max(1, Number(breakMinutesInput.value) || 10);
  remainingSeconds = mins * 60;
  timerDisplay.textContent = formatTime(remainingSeconds);
}

startBtn.addEventListener('click', () => {
  if (timerId) return;
  timerId = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      timerDisplay.textContent = formatTime(remainingSeconds);
    } else {
      mode = mode === 'focus' ? 'break' : 'focus';
      syncTimerFromInputs();
    }
  }, 1000);
});

pauseBtn.addEventListener('click', () => {
  clearInterval(timerId);
  timerId = null;
});

resetBtn.addEventListener('click', () => {
  clearInterval(timerId);
  timerId = null;
  mode = 'focus';
  syncTimerFromInputs();
});

focusMinutesInput.addEventListener('change', () => {
  if (!timerId && mode === 'focus') syncTimerFromInputs();
});

// Jurnal malam per tanggal
const todayStr = new Date().toISOString().slice(0, 10);
journalDateInput.value = todayStr;
journalInput.value = journals[todayStr] || '';

journalDateInput.addEventListener('change', () => {
  journalInput.value = journals[journalDateInput.value] || '';
});

saveJournalBtn.addEventListener('click', () => {
  const dateKey = journalDateInput.value || todayStr;
  journals[dateKey] = journalInput.value;
  localStorage.setItem('studyJournals', JSON.stringify(journals));
});

// Rangkuman & link referensi otomatis tersimpan
notesInput.addEventListener('input', () => {
  localStorage.setItem('studyNotes', notesInput.value);
});

function saveAndRenderTasks() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.done ? 'done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(task.done);
    checkbox.addEventListener('change', () => {
      tasks[index].done = checkbox.checked;
      saveAndRenderTasks();
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.time ? `[${task.time}] ${task.text}` : task.text;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
      startInlineEdit(li, task, index);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveAndRenderTasks();
    });

    actions.append(editBtn, delBtn);
    li.append(checkbox, span, actions);
    taskList.appendChild(li);
  });

  updateProgress();
}

function startInlineEdit(li, task, index) {
  li.innerHTML = '';

  const textEdit = document.createElement('input');
  textEdit.type = 'text';
  textEdit.value = task.text;

  const timeEdit = document.createElement('input');
  timeEdit.type = 'time';
  timeEdit.value = task.time || '';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.textContent = 'Simpan';
  saveBtn.addEventListener('click', () => {
    const updatedText = textEdit.value.trim();
    if (!updatedText) return;
    tasks[index] = {
      ...task,
      text: updatedText,
      time: timeEdit.value,
    };
    saveAndRenderTasks();
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.textContent = 'Batal';
  cancelBtn.addEventListener('click', () => {
    saveAndRenderTasks();
  });

  li.append(textEdit, timeEdit, saveBtn, cancelBtn);
  textEdit.focus();
}

syncTimerFromInputs();
saveAndRenderTasks();