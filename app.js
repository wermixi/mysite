const tabsEl = document.getElementById('tabs');
const worksEl = document.getElementById('works');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');
const statsEl = document.getElementById('stats');
const resetBtn = document.getElementById('resetBtn');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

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

// ─── Иконки файлов ───
function getFileInfo(file) {
  const ext = (file.split('.').pop() || '').toLowerCase();
  const map = {
    pdf: { icon: '📄', label: 'PDF' },
    doc: { icon: '📝', label: 'DOC' },
    docx: { icon: '📝', label: 'DOCX' },
    odt: { icon: '📝', label: 'ODT' },
    png: { icon: '🖼️', label: 'PNG' },
    jpg: { icon: '🖼️', label: 'JPG' },
    jpeg: { icon: '🖼️', label: 'JPEG' },
    gif: { icon: '🖼️', label: 'GIF' },
    webp: { icon: '🖼️', label: 'WEBP' },
    svg: { icon: '🖼️', label: 'SVG' },
    pptx: { icon: '🎞️', label: 'PPTX' },
    ppt: { icon: '🎞️', label: 'PPT' },
    xlsx: { icon: '📊', label: 'XLSX' },
    xls: { icon: '📊', label: 'XLS' },
    py: { icon: '🐍', label: 'PY' },
    js: { icon: '📜', label: 'JS' },
    html: { icon: '🌐', label: 'HTML' },
    css: { icon: '🎨', label: 'CSS' },
    zip: { icon: '📦', label: 'ZIP' },
    rar: { icon: '📦', label: 'RAR' },
  };
  return map[ext] || { icon: '📎', label: ext.toUpperCase() || 'FILE' };
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Статистика ───
function renderStats() {
  statsEl.innerHTML = '';

  const totalPill = document.createElement('span');
  totalPill.className = 'stat-pill';
  totalPill.innerHTML = `Всего работ: <b>${WORKS.length}</b>`;
  statsEl.appendChild(totalPill);

  SUBJECTS.forEach(s => {
    const count = WORKS.filter(w => w.subject === s.id).length;
    const pill = document.createElement('span');
    pill.className = 'stat-pill ' + (s.id === 'mdk0603' ? 'pill-ink' : 'pill-slate');
    pill.innerHTML = `${s.name}: <b>${count}</b>`;
    statsEl.appendChild(pill);
  });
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

// ─── URL файла с правильным кодированием ───
function getFileUrl(path) {
  return new URL(path, window.location.href).href;
}

// ─── Просмотр документа на сайте ───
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

  // PDF — нативно через iframe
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

  // DOCX — сначала docx-preview, при неудаче — Office Online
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
        console.warn('docx-preview failed, fallback to Office viewer:', err);
        showOfficeFallback(fullUrl, work.title);
      });
    return;
  }

  // Фоллбэк для .doc и остальных форматов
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

  const filtered = WORKS.filter(w => {
    if (activeSubject !== 'all' && w.subject !== activeSubject) return false;
    if (q) {
      const haystack = `${w.title} ${w.description || ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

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

    const card = document.createElement('a');
    card.className = 'work';
    card.dataset.subject = w.subject;
    card.href = getFileUrl(w.file);
    card.style.animationDelay = `${Math.min(i * 30, 210)}ms`;

    card.addEventListener('click', (e) => {
      e.preventDefault();
      openViewer(w);
    });

    card.innerHTML = `
      <div class="work-meta">
        <span class="work-subject">${subjectName}</span>
        ${w.date ? `<span class="work-date">${formatDate(w.date)}</span>` : ''}
      </div>

      <div class="work-head">
        <div class="work-icon-box">${fileInfo.icon}</div>
        <h3 class="work-title">${w.title}</h3>
      </div>

      ${w.description ? `<p class="work-desc">${w.description}</p>` : ''}

      <div class="work-footer">
        <span class="work-ext">${fileInfo.label}</span>
        <span class="work-open">Смотреть →</span>
      </div>
    `;

    worksEl.appendChild(card);
  });
}

searchEl.addEventListener('input', renderWorks);

resetBtn.addEventListener('click', () => {
  searchEl.value = '';
  activeSubject = 'all';
  renderTabs();
  renderWorks();
});

document.getElementById('year').textContent = new Date().getFullYear();

renderStats();
renderTabs();
renderWorks();