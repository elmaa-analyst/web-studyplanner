const form = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const timeInput = document.getElementById('time-input');
const taskList = document.getElementById('task-list');

// Ambil data dari memori browser (localStorage)
let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

function saveAndRender() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span style="text-decoration: ${task.done ? 'line-through' : 'none'}">
        ${task.time ? `[${task.time}] ` : ''}${task.text}
      </span>
      <div>
        <button onclick="toggleTask(${index})">✔</button>
        <button onclick="deleteTask(${index})">🗑</button>
      </div>
    `;
    taskList.appendChild(li);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  tasks.push({
    text: taskInput.value,
    time: timeInput.value,
    done: false
  });
  taskInput.value = '';
  timeInput.value = '';
  saveAndRender();
});

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  saveAndRender();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveAndRender();
}

saveAndRender();
