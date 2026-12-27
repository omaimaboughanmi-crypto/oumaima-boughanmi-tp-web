const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
const form = document.querySelector('#booking-form');
const nameField = document.querySelector('#nom');
const dateField = document.querySelector('#date');
const peopleField = document.querySelector('#personnes');
const feedback = document.querySelector('#feedback');

function closeMenu() {
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

function localToday() {
  const today = new Date();
  return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
}

dateField.min = localToday();

form.addEventListener('input', (event) => {
  event.target.removeAttribute('aria-invalid');
  feedback.textContent = '';
  feedback.className = 'feedback';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameField.value.trim();
  const date = dateField.value;
  const count = peopleField.valueAsNumber;
  const today = localToday();
  dateField.min = today;
  const fields = [nameField, dateField, peopleField];
  fields.forEach((field) => field.removeAttribute('aria-invalid'));
  let invalidField;
  let message;

  if (name.length < 2) {
    invalidField = nameField;
    message = 'Saisissez un nom d’au moins deux caractères.';
  } else if (!date || date < today) {
    invalidField = dateField;
    message = 'Choisissez une date aujourd’hui ou plus tard.';
  } else if (!Number.isInteger(count) || count < 1 || count > 12) {
    invalidField = peopleField;
    message = 'Indiquez un nombre entier de personnes entre 1 et 12.';
  }

  if (invalidField) {
    invalidField.setAttribute('aria-invalid', 'true');
    feedback.className = 'feedback error';
    feedback.textContent = message;
    invalidField.focus();
    return;
  }

  const formattedDate = date.split('-').reverse().join('/');
  feedback.className = 'feedback';
  feedback.textContent = `Demande valide pour ${name}, ${count} personne(s), le ${formattedDate}. Aucune réservation n’a été envoyée.`;
});
