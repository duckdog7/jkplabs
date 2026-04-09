// JKP LABS — Theme Toggle
// NOTE: loaded at bottom of <body> so DOM is already ready — no DOMContentLoaded needed

(function () {
  const STORAGE_KEY = 'jkplabs-theme';

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-toggle-label').forEach(el => {
      el.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
    });
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.setAttribute('aria-checked', theme === 'light' ? 'true' : 'false');
    });
  }

  // Apply saved preference (also set by inline script in <head> to prevent flash)
  apply(localStorage.getItem(STORAGE_KEY) || 'dark');

  // Wire click handlers — DOM is ready since this script is at end of <body>
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      apply(next);
      localStorage.setItem(STORAGE_KEY, next);
    });
  });
})();
