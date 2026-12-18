const tabsEl = document.getElementById('tabs');
const worksEl = document.getElementById('works');
const searchEl = document.getElementById('search');
const sortEl = document.getElementById('sort');
const emptyEl = document.getElementById('empty');
const resetBtn = document.getElementById('resetBtn');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const totalBadge = document.getElementById('totalBadge');
const footerCount = document.getElementById('footerCount');

const viewerOverlay = document.getElementById('viewerOverlay');
const viewerSubject = document.getElementById('viewerSubject');
const viewerTitle = document.getElementById('viewerTitle');
const viewerOriginal = document.getElementById('viewerOriginal');
const viewerClose = document.getElementById('viewerClose');
const viewerLoading = document.getElementById('viewerLoading');
const viewerContent = document.getElementById('viewerContent');
const viewerError = document.getElementById('viewerError');
const viewerFallbackLink = document.getElementById('viewerFallbackLink');

let activeSubject = 'all';

// ─── Тема ───
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('theme', theme);
}

const savedTheme = localStorage.getItem('theme') ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ─── Иконки файлов (SVG) ───
function getFileInfo(file) {
  const ext = (file.split('.').pop() || '').toLowerCase();

  const docIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <path d="M14 2v6h6"></path>
      <path d="M8 13h8M8 17h5"></path>
    </svg>`;

  const imgIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"></rect>
      <circle cx="8.5" cy="8.5" r="1.5"></circle>
      <path d="M21 15l-5-5L5 21"></path>
    </svg>`;

  const tableIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"></rect>
      <path d="M3 9h18M3 15h18M9 3v18M15 3v18"></path>
    </svg>`;

  const archiveIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="4" width="18" height="5" rx="1"></rect>
      <path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"></path>
      <path d="M10 13h4"></path>
    </svg>`;

  const codeIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 18l6-6-6-6M8 6l-6 6 6 6"></path>
    </svg>`;

  const fileIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <path d="M14 2v6h6"></path>
    </svg>`;

  if (ext === 'pdf') return { icon: docIcon, label: 'PDF' };
  if (['doc', 'docx', 'odt', 'rtf'].includes(ext)) return { icon: docIcon, label: ext.toUpperCase() };
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return { icon: imgIcon, label: ext.toUpperCase() };
  if (['xls', 'xlsx', 'csv'].includes(ext)) return { icon: tableIcon, label: ext.toUpperCase() };
  if (['zip', 'rar', '7z'].includes(ext)) return { icon: archiveIcon, label: ext.toUpperCase() };
  if (['py', 'js', 'html', 'css', 'json'].includes(ext)) return { icon: codeIcon, label: ext.toUpperCase() };
  return { icon: fileIcon, label: ext ? ext.toUpperCase() : 'FILE' };
}

// ─── Вкладки ───
function renderTabs() {
  tabsEl.innerHTML = '';

  const makeTab = (id, name) => {
    const btn = document.createElement('button');
    btn.className = 'tab