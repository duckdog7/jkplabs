// JKP LABS — Theme Toggle

(function () {
  const STORAGE_KEY = 'jkplabs-theme';

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    // Update all toggle labels
    document.querySelectorAll('.theme-toggle-label').forEach(el => {
      el.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
    });
  }

  // Apply saved preference immediately (before paint)
  const saved = localStorage.getItem(STORAGE_KEY) || 'dark';
  apply(saved);

  // Wire up all toggle buttons after DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    apply(localStorage.getItem(STORAGE_KEY) || 'dark');

    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        apply(next);
        localStorage.setItem(STORAGE_KEY, next);
      });
    });
  });
})();
