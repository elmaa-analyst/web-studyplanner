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

const MOCHI_KEY = "study_planner_mochi_v2";

const mochiEl = {
  level: document.getElementById("mochi-level"),
  energyBar: document.getElementById("mochi-energy-bar"),
  happyBar: document.getElementById("mochi-happy-bar"),
  avatar: document.getElementById("mochi-avatar"),
  status: document.getElementById("mochi-status"),
  feedBtn: document.getElementById("mochi-feed-btn"),
  petBtn: document.getElementById("mochi-pet-btn"),
  playBtn: document.getElementById("mochi-play-btn"),
  sleepBtn: document.getElementById("mochi-sleep-btn")
};

let mochi = JSON.parse(localStorage.getItem(MOCHI_KEY) || "null") || {
  energy: 80,
  happy: 80,
  xp: 0,
  level: 1,
  mood: "Semangat",
  face: "(｡•̀ᴗ-)✧",
  text: "Siap nemenin belajar.",
  anim: "walk"
};

function clamp(v) {
  return Math.max(0, Math.min(100, v));
}

function saveAndRenderMochi() {
  if (mochi.xp >= 100) {
    mochi.xp -= 100;
    mochi.level += 1;
    mochi.text = `Yeay! Mochi naik ke Level ${mochi.level}!`;
  }
  localStorage.setItem(MOCHI_KEY, JSON.stringify(mochi));

  if (mochiEl.level) mochiEl.level.textContent = `Lv. ${mochi.level} • ${mochi.mood}`;
  if (mochiEl.energyBar) mochiEl.energyBar.style.width = `${mochi.energy}%`;
  if (mochiEl.happyBar) mochiEl.happyBar.style.width = `${mochi.happy}%`;
  if (mochiEl.avatar) {
    mochiEl.avatar.textContent = mochi.face;
    mochiEl.avatar.className = `mochi-avatar ${mochi.anim}`;
  }
  if (mochiEl.status) mochiEl.status.textContent = mochi.text;
}

mochiEl.feedBtn?.addEventListener("click", () => {
  mochi.energy = clamp(mochi.energy + 20);
  mochi.happy = clamp(mochi.happy + 5);
  mochi.xp += 15;
  mochi.mood = "Kenyang";
  mochi.face = "(๑´ڡ`๑)";
  mochi.text = "Nyam! Energi Mochi naik.";
  mochi.anim = "walk";
  saveAndRenderMochi();
});

mochiEl.petBtn?.addEventListener("click", () => {
  mochi.happy = clamp(mochi.happy + 15);
  mochi.xp += 10;
  mochi.mood = "Senang";
  mochi.face = "( ˘ ³˘)♥";
  mochi.text = "Mochi senang dielus!";
  mochi.anim = "walk";
  saveAndRenderMochi();
});

mochiEl.playBtn?.addEventListener("click", () => {
  if (mochi.energy < 15) {
    mochi.mood = "Capek";
    mochi.face = "(×_×)";
    mochi.text = "Mochi capek, kasih snack atau tidur dulu ya.";
    saveAndRenderMochi();
    return;
  }
  mochi.energy = clamp(mochi.energy - 15);
  mochi.happy = clamp(mochi.happy + 20);
  mochi.xp += 25;
  mochi.mood = "Aktif";
  mochi.face = "＼(＾▽＾)／";
  mochi.text = "Asyik! Mochi lari-lari senang.";
  mochi.anim = "walk";
  saveAndRenderMochi();
});

mochiEl.sleepBtn?.addEventListener("click", () => {
  mochi.energy = clamp(mochi.energy + 35);
  mochi.mood = "Tidur";
  mochi.face = "(－_－) zzZ";
  mochi.text = "Sstt... Mochi lagi isi ulang tenaga.";
  mochi.anim = "sleep";
  saveAndRenderMochi();
});

saveAndRenderMochi();

syncTimerFromInputs();
saveAndRenderTasks();