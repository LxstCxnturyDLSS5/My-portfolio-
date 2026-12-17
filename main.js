// The theme and menu work the same way on all three pages.
const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const menuButton = document.querySelector('.toggle');
const navigation = document.querySelector('#navigation');

function setTheme(isDark) {
  root.classList.toggle('dark', isDark);
  const label = isDark ? 'Use light theme' : 'Use dark theme';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}

try {
  setTheme(localStorage.getItem('hd-theme') === 'dark');
} catch {
  setTheme(false);
}
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const isDark = !root.classList.contains('dark');
  setTheme(isDark);
  try {
    localStorage.setItem('hd-theme', isDark ? 'dark' : 'light');
  } catch {
    // Switching still works when a browser blocks local storage.
  }
});

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

root.classList.add('js');
menuButton.hidden = false;
menuButton.addEventListener('click', event => {
  const opening = !navigation.classList.contains('open');
  setMenu(opening);
  if (opening && event.detail === 0) navigation.querySelector('a').focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.bar')) setMenu(false);
});
window.matchMedia('(max-width: 45rem)').addEventListener('change', () => setMenu(false));
