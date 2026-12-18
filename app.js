const tabsEl = document.getElementById('tabs');
const worksEl = document.getElementById('works');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');
const statsEl = document.getElementById('stats');
const resetBtn = document.getElementById('resetBtn');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

let activeSubject = 'all';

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
    card.href = w.file;
    card.target = '_blank';
    card.rel = 'noopener';
    card.style.animationDelay = `${Math.min(i * 30, 210)}ms`;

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
        <span class="work-open">Открыть ↗</span>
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