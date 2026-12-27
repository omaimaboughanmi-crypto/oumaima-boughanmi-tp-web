const themeButton = document.querySelector('.theme-toggle');
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const skills = document.querySelector('.skills');
const form = document.querySelector('#contact-form');
const feedback = document.querySelector('#form-feedback');

// Le thème choisi reste actif après le rechargement de la page.
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'dark') setDarkTheme(true);
themeButton.addEventListener('click', () => setDarkTheme(!document.body.classList.contains('dark')));
function setDarkTheme(enabled) {
  document.body.classList.toggle('dark', enabled);
  themeButton.setAttribute('aria-pressed', String(enabled));
  themeButton.setAttribute('aria-label', enabled ? 'Activer le mode clair' : 'Activer le mode sombre');
  themeButton.textContent = enabled ? '☀' : '☾';
  localStorage.setItem('portfolio-theme', enabled ? 'dark' : 'light');
}

// Le menu mobile peut être ouvert et fermé au clavier ou au toucher.
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Ouvrir le menu' : 'Fermer le menu');
  navLinks.classList.toggle('open', !isOpen);
});
navLinks.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
  }
});

document.querySelector('#animate-skills').addEventListener('click', () => {
  skills.classList.remove('animate');
  void skills.offsetWidth;
  skills.classList.add('animate');
});

// Vérification des champs côté client ; ce formulaire de démonstration n'envoie pas d'e-mail.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  feedback.className = 'form-feedback';
  if (!form.reportValidity()) {
    feedback.textContent = 'Veuillez vérifier les champs indiqués.';
    feedback.classList.add('error');
    return;
  }
  feedback.textContent = 'Merci ! Tous les champs sont valides. Remplacez ce formulaire par un service d’envoi pour recevoir les messages.';
  feedback.classList.add('success');
});

document.querySelector('#year').textContent = new Date().getFullYear();
