const storageKey = 'focus-list-tasks-v1';
const addForm = document.querySelector('#add-form');
const input = document.querySelector('#task-input');
const message = document.querySelector('#form-message');
const list = document.querySelector('#task-list');
const template = document.querySelector('#task-template');
const filters = [...document.querySelectorAll('[data-filter]')];
const warning = document.querySelector('#storage-warning');
let currentFilter = 'all';
let nextId = 0;

function makeTask(text, done = false) {
  nextId += 1;
  return { id: `${Date.now()}-${nextId}`, text, done };
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) {
      return [
        makeTask('Préparer mon exposé'),
        makeTask('Relire les notes du cours'),
        makeTask('Organiser mon planning', true)
      ];
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error('Format invalide');
    return parsed.filter((task) => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.done === 'boolean');
  } catch {
    warning.hidden = false;
    return [];
  }
}

let tasks = loadTasks();

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
}

function selectFilter(filter) {
  currentFilter = filter;
  filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  render();
}

function createRow(task) {
  const row = template.content.firstElementChild.cloneNode(true);
  const view = row.querySelector('.task-view');
  const checkbox = row.querySelector('.check');
  const editButton = row.querySelector('.edit');
  const deleteButton = row.querySelector('.delete');
  const editForm = row.querySelector('.edit-form');
  const editInput = row.querySelector('.edit-input');
  row.classList.toggle('completed', task.done);
  row.querySelector('.task-text').textContent = task.text;
  checkbox.checked = task.done;
  editButton.setAttribute('aria-label', `Modifier ${task.text}`);
  deleteButton.setAttribute('aria-label', `Supprimer ${task.text}`);
  editInput.id = `edit-${task.id}`;
  row.querySelector('.edit-form label').htmlFor = editInput.id;

  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveTasks();
    render(task.id);
  });
  deleteButton.addEventListener('click', () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    render();
    input.focus();
  });
  function closeEdit() {
    editForm.hidden = true;
    view.hidden = false;
    editButton.focus();
  }
  editButton.addEventListener('click', () => {
    editInput.value = task.text;
    editInput.setCustomValidity('');
    view.hidden = true;
    editForm.hidden = false;
    editInput.focus();
    editInput.select();
  });
  row.querySelector('.cancel').addEventListener('click', closeEdit);
  editInput.addEventListener('input', () => editInput.setCustomValidity(''));
  editInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeEdit();
  });
  editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = editInput.value.trim();
    if (!text) {
      editInput.setCustomValidity('Saisissez une tâche.');
      editInput.reportValidity();
      return;
    }
    task.text = text;
    saveTasks();
    render(task.id, 'edit');
  });
  return row;
}

function render(focusId, focusButton = 'check') {
  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  document.querySelector('#percent').textContent = `${percent} %`;
  document.querySelector('#progress').value = percent;
  document.querySelector('#summary-text').textContent = `${completed} tâche${completed === 1 ? '' : 's'} terminée${completed === 1 ? '' : 's'}`;
  document.querySelector('#remaining').textContent = `${remaining} restante${remaining === 1 ? '' : 's'}`;
  const visible = tasks.filter((task) => currentFilter === 'all' || (currentFilter === 'done' ? task.done : !task.done));
  list.replaceChildren();
  let focusTarget;
  visible.forEach((task) => {
    const row = createRow(task);
    list.append(row);
    if (task.id === focusId) focusTarget = row.querySelector(`.${focusButton}`);
  });
  document.querySelector('#empty').hidden = visible.length > 0;
  if (focusTarget) focusTarget.focus();
  else if (focusId) filters.find((button) => button.dataset.filter === currentFilter).focus();
}

addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    message.textContent = 'Saisis une tâche avant de l’ajouter.';
    input.focus();
    return;
  }
  tasks.push(makeTask(text));
  saveTasks();
  input.value = '';
  message.textContent = '';
  selectFilter('all');
  input.focus();
});
input.addEventListener('input', () => { message.textContent = ''; });
filters.forEach((button) => button.addEventListener('click', () => selectFilter(button.dataset.filter)));

document.querySelector('#today').textContent = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
}).format(new Date());
render();
