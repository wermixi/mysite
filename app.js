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
    btn.className = 'tab' + (activeSubject === id ? ' active' : '');
    btn.textContent = name;
    btn.addEventListener('click', () => {
      activeSubject = id;
      renderTabs();
      renderWorks();
    });
    return btn;
  };

  tabsEl.appendChild(makeTab('all', 'Все'));
  SUBJECTS.forEach(s => tabsEl.appendChild(makeTab(s.id, s.name)));
}

// ─── URL файла ───
function getFileUrl(path) {
  return new URL(path, window.location.href).href;
}

// ─── Просмотр документа ───
function openViewer(work) {
  const subjectObj = SUBJECTS.find(s => s.id === work.subject);
  const subjectName = subjectObj ? subjectObj.name : work.subject;
  const fullUrl = getFileUrl(work.file);

  viewerSubject.textContent = subjectName;
  viewerTitle.textContent = work.title;
  viewerOriginal.href = fullUrl;
  viewerFallbackLink.href = fullUrl;

  viewerLoading.hidden = false;
  viewerContent.hidden = true;
  viewerContent.innerHTML = '';
  viewerError.hidden = true;

  viewerOverlay.hidden = false;
  document.body.style.overflow = 'hidden';

  const ext = (work.file.split('.').pop() || '').toLowerCase();

  if (ext === 'pdf') {
    viewerLoading.hidden = true;
    viewerContent.hidden = false;
    const iframe = document.createElement('iframe');
    iframe.className = 'pdf-frame';
    iframe.src = fullUrl;
    iframe.title = work.title;
    viewerContent.appendChild(iframe);
    return;
  }

  if (ext === 'docx' && window.docx && typeof window.docx.renderAsync === 'function') {
    fetch(fullUrl)
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(buffer => {
        return window.docx.renderAsync(buffer, viewerContent, null, {
          className: 'docx',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
        });
      })
      .then(() => {
        viewerLoading.hidden = true;
        viewerContent.hidden = false;
      })
      .catch(err => {
        console.warn('docx-preview failed:', err);
        showOfficeFallback(fullUrl, work.title);
      });
    return;
  }

  showOfficeFallback(fullUrl, work.title);
}

function showOfficeFallback(fullUrl, title) {
  viewerLoading.hidden = true;
  viewerContent.hidden = false;
  viewerContent.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.className = 'pdf-frame';
  iframe.src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(fullUrl);
  iframe.title = title;
  viewerContent.appendChild(iframe);
}

function closeViewer() {
  viewerOverlay.hidden = true;
  viewerContent.innerHTML = '';
  document.body.style.overflow = '';
}

viewerClose.addEventListener('click', closeViewer);
viewerOverlay.addEventListener('click', (e) => {
  if (e.target === viewerOverlay) closeViewer();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !viewerOverlay.hidden) closeViewer();
});

// ─── Карточки ───
function renderWorks() {
  const q = searchEl.value.trim().toLowerCase();
  const sortMode = sortEl.value;

  let filtered = WORKS.filter(w => {
    if (activeSubject !== 'all' && w.subject !== activeSubject) return false;
    if (q) {
      const haystack = `${w.title} ${w.description || ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (sortMode === 'az') {
    filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  } else if (sortMode === 'za') {
    filtered = [...filtered].sort((a, b) => b.title.localeCompare(a.title, 'ru'));
  }

  worksEl.innerHTML = '';

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  filtered.forEach((w, i) => {
    const subjectObj = SUBJECTS.find(s => s.id === w.subject);
    const subjectName = subjectObj ? subjectObj.name : w.subject;
    const fileInfo = getFileInfo(w.file);
    const num = String(i + 1).padStart(2, '0');

    const card = document.createElement('a');
    card.className = 'work';
    card.dataset.subject = w.subject;
    card.href = getFileUrl(w.file);
    card.style.animationDelay = `${Math.min(i * 25, 200)}ms`;

    card.addEventListener('click', (e) => {
      e.preventDefault();
      openViewer(w);
    });

    card.innerHTML = `
      <span class="work-num">${num}</span>

      <div class="work-meta">
        <span class="subject-dot"></span>
        <span class="work-subject">${subjectName}</span>
      </div>

      <div class="work-head">
        <div class="work-icon-box">${fileInfo.icon}</div>
        <h3 class="work-title">${w.title}</h3>
      </div>

      ${w.description ? `<p class="work-desc">${w.description}</p>` : ''}

      <div class="work-footer">
        <span class="work-ext">${fileInfo.label}</span>
        <span class="work-open">
          Открыть
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 17L17 7M17 7H8M17 7v9"></path>
          </svg>
        </span>
      </div>
    `;

    worksEl.appendChild(card);
  });
}

// ─── События ───
searchEl.addEventListener('input', renderWorks);
sortEl.addEventListener('change', renderWorks);

resetBtn.addEventListener('click', () => {
  searchEl.value = '';
  sortEl.value = 'default';
  activeSubject = 'all';
  renderTabs();
  renderWorks();
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchEl) {
    e.preventDefault();
    searchEl.focus();
  }
  if (e.key === 'Escape' && document.activeElement === searchEl) {
    searchEl.blur();
  }
});

function pluralWorks(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'работа';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'работы';
  return 'работ';
}

document.getElementById('year').textContent = new Date().getFullYear();
totalBadge.textContent = `${WORKS.length} ${pluralWorks(WORKS.length)}`;
footerCount.textContent = WORKS.length;

renderTabs();
renderWorks();