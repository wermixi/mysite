const tabsEl = document.getElementById('tabs');
const worksEl = document.getElementById('works');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');

let activeSubject = 'all';

function getFileIcon(file) {
  const ext = (file.split('.').pop() || '').toLowerCase();
  const icons = {
    pdf: '📄',
    doc: '📝', docx: '📝', odt: '📝', rtf: '📝',
    png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', webp: '🖼️', svg: '🖼️',
    py: '🐍', js: '📜', html: '🌐', css: '🎨',
    xlsx: '📊', xls: '📊', csv: '📊',
    pptx: '🎞️', ppt: '🎞️',
    zip: '📦', rar: '📦',
  };
  return icons[ext] || '📎';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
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
      const haystack = (w.title + ' ' + (w.description || '')).toLowerCase();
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

  filtered.forEach(w => {
    const subjectName =
      (SUBJECTS.find(s => s.id === w.subject) || {}).name || w.subject;

    const card = document.createElement('a');
    card.className = 'work';
    card.href = w.file;
    card.target = '_blank';
    card.rel = 'noopener';

    card.innerHTML = `
      <div class="work-meta">
        <span class="work-subject">${subjectName}</span>
        <span class="work-date">${formatDate(w.date)}</span>
      </div>
      <h3 class="work-title">
        <span class="work-icon">${getFileIcon(w.file)}</span>
        <span>${w.title}</span>
      </h3>
      ${w.description ? `<p class="work-desc">${w.description}</p>` : ''}
    `;

    worksEl.appendChild(card);
  });
}

searchEl.addEventListener('input', renderWorks);
document.getElementById('year').textContent = new Date().getFullYear();

renderTabs();
renderWorks();