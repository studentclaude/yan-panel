'use strict';
/* Yan Panel — arayüz mantığı. Electron dışında (tarayıcıda) localStorage'a düşer. */

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const DOW = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const HOLIDAYS = { '01-01': 'Yılbaşı', '04-23': 'Ulusal Egemenlik ve Çocuk Bayramı', '05-01': 'Emek ve Dayanışma Günü', '05-19': 'Atatürk’ü Anma, Gençlik ve Spor Bayramı', '07-15': 'Demokrasi ve Milli Birlik Günü', '08-30': 'Zafer Bayramı', '10-29': 'Cumhuriyet Bayramı' };
// Dini bayramlar yıla göre değişir; Diyanet takvimine göre yıllık güncellenmelidir.
const RELIGIOUS = {
  '2027-03-09': 'Ramazan Bayramı 1. gün', '2027-03-10': 'Ramazan Bayramı 2. gün', '2027-03-11': 'Ramazan Bayramı 3. gün',
  '2027-05-16': 'Kurban Bayramı 1. gün', '2027-05-17': 'Kurban Bayramı 2. gün', '2027-05-18': 'Kurban Bayramı 3. gün', '2027-05-19': 'Kurban Bayramı 4. gün',
};
const ACCENTS = ['#7c6cf0', '#3b82f6', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
const PRIO = ['Normal', 'Orta', 'Yüksek'];
const REPEAT = { '': 'Tekrarlama', daily: 'Her gün', weekly: 'Her hafta', monthly: 'Her ay' };

/* ------------------------------ Simgeler ------------------------------ */
const ICONS = {
  pin: '<path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  tag: '<path d="M20 12 12 20a2 2 0 0 1-3 0L3 14V4h10l7 7a2 2 0 0 1 0 1z"/><circle cx="7.5" cy="8.5" r="1"/>',
  snooze: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8M13 8l4 4-4 4"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
};
function icon(name, w = 2) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', w);
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.innerHTML = ICONS[name];
  return s;
}

/* ------------------------------ Yardımcılar ------------------------------ */
const $ = (id) => document.getElementById(id);
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => ymd(new Date());
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 9));
const lower = (s) => s.toLocaleLowerCase('tr');
function holidayOf(dateStr) { return RELIGIOUS[dateStr] || HOLIDAYS[dateStr.slice(5)] || null; }
function diffDays(a, b) { return Math.round((parseYmd(a) - parseYmd(b)) / 864e5); }

function niceDate(s) {
  const t = todayStr();
  const diff = diffDays(s, t);
  if (diff === 0) return 'Bugün';
  if (diff === 1) return 'Yarın';
  if (diff === -1) return 'Dün';
  const d = parseYmd(s);
  const base = `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  if (diff > 1 && diff < 7) return `${DAYS[d.getDay()]} · ${base}`;
  return d.getFullYear() === new Date().getFullYear() ? base : `${base} ${d.getFullYear()}`;
}

/* ------------------------------ Depolama ------------------------------ */
const LS_KEY = 'yan-panel-veri';
const api = window.api || {
  load: async () => { try { return JSON.parse(localStorage.getItem(LS_KEY)); } catch { return null; } },
  save: async (d) => { localStorage.setItem(LS_KEY, JSON.stringify(d)); return true; },
  hide() {}, notify() {}, onShown() {},
  exportData: async (d) => {
    const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })), download: 'yan-panel-yedek.json' });
    a.click(); return true;
  },
  importData: async () => null, openDataFolder() {},
};

let data = { version: 1, tasks: [], notes: '', settings: { theme: 'auto', accent: '#7c6cf0', side: 'right', alwaysOnTop: true, autoHide: false, autostart: false, leadMin: 0, panelWidth: 'normal' } };
const ui = { view: 'tasks', filter: 'pending', selected: null, month: new Date(), calOpen: true, editing: null, search: '', draft: { due: null, time: '', prio: 0 } };

let saveTimer = null;
let saveChain = Promise.resolve();
function persist(now = false) {
  clearTimeout(saveTimer);
  const run = () => {
    const snapshot = JSON.parse(JSON.stringify(data));
    saveChain = saveChain.then(() => api.save(snapshot)).catch((e) => console.error('Kayıt hatası', e));
    return saveChain;
  };
  if (now) return run();
  saveTimer = setTimeout(run, 120);
}
window.addEventListener('beforeunload', () => persist(true));

/* ------------------------------ Görev mantığı ------------------------------ */
const live = () => data.tasks.filter((t) => !t.deleted);
function taskStatus(t) {
  if (t.done || !t.due) return '';
  const now = new Date();
  const today = todayStr();
  if (t.due < today) return 'late';
  if (t.due === today) {
    if (t.time) {
      const [hh, mm] = t.time.split(':').map(Number);
      if (hh * 60 + mm < now.getHours() * 60 + now.getMinutes()) return 'late';
    }
    return 'soon';
  }
  return '';
}
function sortTasks(list) {
  return list.slice().sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.done) return (b.doneAt || 0) - (a.doneAt || 0);
    const ad = a.due ? a.due + (a.time || '99:99') : '9999';
    const bd = b.due ? b.due + (b.time || '99:99') : '9999';
    if (ad !== bd) return ad < bd ? -1 : 1;
    if (a.prio !== b.prio) return b.prio - a.prio;
    return a.createdAt - b.createdAt;
  });
}
function nextDue(t) {
  const base = t.due || todayStr();
  const d = parseYmd(base);
  if (t.repeat === 'daily') d.setDate(d.getDate() + 1);
  else if (t.repeat === 'weekly') d.setDate(d.getDate() + 7);
  else if (t.repeat === 'monthly') {
    const day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + 1);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  }
  return ymd(d);
}
function addTask(fields) {
  const t = { id: uid(), title: '', done: false, prio: 0, due: null, time: '', tag: '', repeat: '', desc: '', createdAt: Date.now(), doneAt: null, deleted: false, deletedAt: null, notified: false, ...fields };
  data.tasks.push(t);
  persist();
  return t;
}
function toggleDone(t) {
  t.done = !t.done;
  t.doneAt = t.done ? Date.now() : null;
  if (t.done && t.repeat) {
    addTask({ title: t.title, prio: t.prio, due: nextDue(t), time: t.time, tag: t.tag, repeat: t.repeat, desc: t.desc });
    toast('Tekrarlayan görev bir sonraki tarihe eklendi');
  }
  persist(); render();
}
function snooze(t) {
  const today = todayStr();
  const prev = { due: t.due, notified: t.notified };
  t.due = addDays(t.due && t.due >= today ? t.due : today, 1);
  t.notified = false;
  persist(); render();
  toast(`Ertelendi → ${niceDate(t.due)}`, 'Geri al', () => { Object.assign(t, prev); persist(); render(); });
}
function softDelete(t) {
  t.deleted = true; t.deletedAt = Date.now();
  persist(); render();
  toast('Çöp kutusuna taşındı', 'Geri al', () => { t.deleted = false; t.deletedAt = null; persist(); render(); });
}

/* Hızlı yazım ayrıştırıcı: renderer/quick.js */
const parseQuick = (raw) => Quick.parseQuick(raw, todayStr());

/* ------------------------------ Bildirim ------------------------------ */
let toastTimer = null;
function toast(msg, actionLabel, action) {
  const el = $('toast');
  el.replaceChildren(h('span', { text: msg }));
  if (actionLabel) el.append(h('button', { text: actionLabel, onClick: () => { action(); el.hidden = true; } }));
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5500);
}

function checkReminders() {
  const now = Date.now();
  let changed = false;
  for (const t of live()) {
    if (t.done || t.notified || !t.due || !t.time) continue;
    const [hh, mm] = t.time.split(':').map(Number);
    const at = parseYmd(t.due); at.setHours(hh, mm, 0, 0);
    const lead = (data.settings.leadMin || 0) * 60000;
    if (at.getTime() - lead <= now) {
      t.notified = true; changed = true;
      if (now - at.getTime() < 60 * 60 * 1000) {
        const mins = Math.round((at.getTime() - now) / 60000);
        const when = mins > 0 ? `${mins} dk sonra · ${t.time}` : `${niceDate(t.due)} ${t.time}`;
        api.notify('⏰ ' + t.title, `${when}${t.tag ? ' · #' + t.tag : ''}`);
      }
    }
  }
  if (changed) { persist(); render(); }
}

/* ------------------------------ Görsel parçalar ------------------------------ */
function renderHeader() {
  const now = new Date();
  $('weekday').textContent = DAYS[now.getDay()];
  $('fulldate').textContent = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const t = todayStr();
  const todays = live().filter((x) => x.due === t);
  const done = todays.filter((x) => x.done).length;
  const ratio = todays.length ? done / todays.length : 0;
  const C = 2 * Math.PI * 16;
  $('ring').innerHTML = `<svg viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16" fill="none" stroke-width="4"/><circle class="fg" cx="20" cy="20" r="16" fill="none" stroke-width="4" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - ratio)}"/></svg><span>${todays.length ? `${done}/${todays.length}` : '—'}</span>`;
  $('ring').title = todays.length ? `Bugün ${done}/${todays.length} görev tamamlandı` : 'Bugün için görev yok';
}

function renderCalendar() {
  const root = $('calendar');
  const m = ui.month;
  const y = m.getFullYear(), mo = m.getMonth();
  const first = new Date(y, mo, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(y, mo, 1 - offset);
  const t = todayStr();

  const byDate = {};
  for (const task of live()) if (task.due && !task.done) (byDate[task.due] ||= []).push(task);

  const head = h('div', { class: 'cal-head' },
    h('div', { class: 'cal-title' },
      h('button', { title: 'Takvimi daralt / genişlet', onClick: () => { ui.calOpen = !ui.calOpen; renderCalendar(); } }, `${MONTHS[mo]} ${y}`),
    ),
    h('div', { class: 'cal-nav' },
      h('button', { class: 'today-btn', text: 'Bugün', onClick: () => { ui.month = new Date(); ui.selected = t; render(); } }),
      h('button', { class: 'icon-btn', title: 'Önceki ay', onClick: () => { ui.month = new Date(y, mo - 1, 1); renderCalendar(); } }, icon('chevL')),
      h('button', { class: 'icon-btn', title: 'Sonraki ay', onClick: () => { ui.month = new Date(y, mo + 1, 1); renderCalendar(); } }, icon('chevR')),
    ),
  );
  const grid = h('div', { class: 'cal-grid' }, DOW.map((d) => h('div', { class: 'cal-dow', text: d })));
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const s = ymd(d);
    const items = byDate[s] || [];
    const hol = holidayOf(s);
    const dots = items.slice(0, 3).map((x) => h('i', { class: `dot p${x.prio}${s < t ? ' late' : ''}` }));
    const cls = ['cal-day'];
    if (d.getMonth() !== mo) cls.push('out');
    if ([0, 6].includes(d.getDay())) cls.push('weekend');
    if (hol) cls.push('holiday');
    if (s === t) cls.push('today');
    if (s === ui.selected) cls.push('selected');
    grid.append(h('button', {
      class: cls.join(' '),
      title: [hol, items.length ? `${items.length} görev` : ''].filter(Boolean).join(' · ') || undefined,
      onClick: () => {
        ui.selected = ui.selected === s ? null : s;
        if (d.getMonth() !== mo) ui.month = new Date(d.getFullYear(), d.getMonth(), 1);
        if (ui.filter === 'trash') ui.filter = 'pending';
        render();
      },
      onDblclick: () => { ui.selected = s; render(); $('add-input').focus(); },
    }, h('span', { text: d.getDate() }), h('span', { class: 'dots' }, dots)));
  }
  root.className = 'calendar' + (ui.calOpen ? '' : ' cal-collapsed');
  root.replaceChildren(head, grid);
}

function renderAddOpts() {
  const dr = ui.draft;
  const dateInput = h('input', { type: 'date', value: dr.due || '', onChange: (e) => { dr.due = e.target.value || null; renderAddOpts(); } });
  const timeInput = h('input', { type: 'time', value: dr.time || '', onChange: (e) => { dr.time = e.target.value; renderAddOpts(); } });
  const effDue = dr.due || ui.selected;
  const row = $('add-opts');
  row.replaceChildren(
    h('span', { class: 'pill' + (effDue ? ' set' : ''), title: 'Tarih seç' }, icon('cal'), effDue ? niceDate(effDue) : 'Tarih', dateInput),
    h('span', { class: 'pill' + (dr.time ? ' set' : ''), title: 'Saat seç (hatırlatma için)' }, icon('clock'), dr.time || 'Saat', timeInput),
    h('button', { type: 'button', class: 'pill' + (dr.prio ? ' set' : ''), title: 'Öncelik', onClick: () => { dr.prio = (dr.prio + 1) % 3; renderAddOpts(); } }, icon('flag'), PRIO[dr.prio]),
  );
}

function counts() {
  const l = live();
  const t = todayStr();
  return {
    pending: l.filter((x) => !x.done).length,
    today: l.filter((x) => !x.done && x.due && x.due <= t).length,
    done: l.filter((x) => x.done).length,
    trash: data.tasks.filter((x) => x.deleted).length,
  };
}
function renderChips() {
  const c = counts();
  const defs = [['pending', 'Bekleyen', c.pending], ['today', 'Bugün', c.today], ['done', 'Biten', c.done], ['trash', 'Çöp', c.trash]];
  $('chips').replaceChildren(...defs.map(([k, label, n]) =>
    h('button', { class: 'chip' + (ui.filter === k ? ' active' : ''), onClick: () => { ui.filter = k; if (k === 'trash') ui.selected = null; render(); } }, label, h('b', { text: n }))));
}

function visibleTasks() {
  const t = todayStr();
  let list;
  const q = lower(ui.search.trim());
  const match = (x) => !q || lower(x.title).includes(q) || lower(x.tag || '').includes(q.replace(/^#/, ''));
  if (ui.filter === 'trash') return data.tasks.filter((x) => x.deleted && match(x)).sort((a, b) => b.deletedAt - a.deletedAt);
  list = live().filter(match);
  if (q && !ui.selected && ui.filter !== 'done') return sortTasks(list); // arama tüm görevlerde çalışır
  if (ui.selected) return sortTasks(list.filter((x) => x.due === ui.selected));
  if (ui.filter === 'pending') list = list.filter((x) => !x.done);
  else if (ui.filter === 'today') list = list.filter((x) => !x.done && x.due && x.due <= t);
  else if (ui.filter === 'done') list = list.filter((x) => x.done);
  return sortTasks(list);
}

function taskNode(t) {
  if (ui.editing === t.id) return editorNode(t);
  const st = taskStatus(t);
  const meta = [];
  if (t.due) meta.push(h('span', { class: `m ${st}` }, icon('cal'), niceDate(t.due)));
  if (t.time) meta.push(h('span', { class: `m ${st}` }, icon('clock'), t.time));
  if (t.repeat) meta.push(h('span', { class: 'm', title: REPEAT[t.repeat] }, icon('repeat')));
  if (t.tag) meta.push(h('span', { class: 'tag', text: '#' + t.tag }));
  if (st === 'late') meta.push(h('span', { class: 'm late', text: 'Gecikti' }));

  const actions = ui.filter === 'trash' && t.deleted
    ? [
      h('button', { class: 'icon-btn ok', title: 'Geri yükle', onClick: () => { t.deleted = false; t.deletedAt = null; persist(); render(); } }, icon('restore')),
      h('button', { class: 'icon-btn danger', title: 'Kalıcı olarak sil', onClick: () => confirmPermanent([t]) }, icon('x')),
    ]
    : [
      t.done ? null : h('button', { class: 'icon-btn', title: 'Bir gün ertele', onClick: () => snooze(t) }, icon('snooze')),
      h('button', { class: 'icon-btn', title: 'Düzenle', onClick: () => { ui.editing = t.id; render(); } }, icon('edit')),
      h('button', { class: 'icon-btn danger', title: 'Sil', onClick: () => softDelete(t) }, icon('trash')),
    ];

  return h('li', { class: `task p${t.prio}${t.done ? ' done' : ''}`, onDblclick: (e) => { if (!e.target.closest('button') && !t.deleted) { ui.editing = t.id; render(); } } },
    h('button', { class: 'check', title: t.done ? 'Geri al' : 'Tamamla', disabled: t.deleted || null, onClick: () => toggleDone(t) }, icon('check', 3)),
    h('div', { class: 'task-body' }, h('div', { class: 'task-title', text: t.title }), t.desc ? h('div', { class: 'desc', text: t.desc, title: t.desc }) : null, meta.length ? h('div', { class: 'meta' }, meta) : null),
    h('div', { class: 'task-actions' }, actions),
  );
}

function editorNode(t) {
  const title = h('input', { type: 'text', value: t.title, maxlength: 300 });
  const desc = h('textarea', { rows: 2, maxlength: 2000, placeholder: 'Not / ayrıntı ekle…' }); desc.value = t.desc || '';
  const date = h('input', { type: 'date', value: t.due || '' });
  const time = h('input', { type: 'time', value: t.time || '' });
  const tag = h('input', { type: 'text', value: t.tag || '', placeholder: 'etiket', maxlength: 24 });
  const prio = h('select', {}, PRIO.map((p, i) => h('option', { value: i, text: p, selected: i === t.prio || null })));
  const rep = h('select', {}, Object.entries(REPEAT).map(([k, v]) => h('option', { value: k, text: v, selected: k === (t.repeat || '') || null })));
  const save = () => {
    const nt = title.value.trim();
    if (!nt) { title.focus(); return; }
    const timeChanged = t.due !== (date.value || null) || t.time !== time.value;
    Object.assign(t, { title: nt, due: date.value || null, time: time.value, tag: tag.value.trim().replace(/^#/, '').replace(/\s+/g, '-'), prio: +prio.value, repeat: rep.value, desc: desc.value.trim() });
    if (timeChanged) t.notified = false;
    ui.editing = null; persist(); render();
  };
  const form = h('form', { class: 'editor', onSubmit: (e) => { e.preventDefault(); save(); } },
    title, desc,
    h('div', { class: 'row' }, date, time),
    h('div', { class: 'row3' }, prio, rep, tag),
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn', text: 'Vazgeç', onClick: () => { ui.editing = null; render(); } }),
      h('button', { type: 'submit', class: 'btn primary', text: 'Kaydet' })),
  );
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); ui.editing = null; render(); } });
  setTimeout(() => title.focus(), 0);
  return h('li', { class: `task p${t.prio}` }, form);
}

function confirmPermanent(tasks) {
  const root = $('modal-root');
  const close = () => root.replaceChildren();
  root.replaceChildren(h('div', { class: 'modal-bg', onClick: (e) => { if (e.target.classList.contains('modal-bg')) close(); } },
    h('div', { class: 'modal' },
      h('h2', { text: 'Kalıcı olarak silinsin mi?' }),
      h('p', { style: 'color:var(--muted);margin-bottom:14px', text: `${tasks.length} görev geri getirilemeyecek şekilde silinecek.` }),
      h('div', { class: 'editor' }, h('div', { class: 'btns' },
        h('button', { class: 'btn', text: 'Vazgeç', onClick: close }),
        h('button', { class: 'btn danger', text: 'Kalıcı sil', onClick: () => { const ids = new Set(tasks.map((x) => x.id)); data.tasks = data.tasks.filter((x) => !ids.has(x.id)); persist(); close(); render(); } }))))));
}

function renderList() {
  const list = visibleTasks();
  const ul = $('list');
  ul.replaceChildren(...list.map(taskNode));

  const banner = $('day-banner');
  if (ui.selected && ui.filter !== 'trash') {
    const hol = holidayOf(ui.selected);
    banner.replaceChildren(
      h('span', {}, `📅 ${niceDate(ui.selected)}`, hol ? h('span', { class: 'holiday-note', text: ` · ${hol}` }) : null),
      h('button', { title: 'Seçimi kaldır', onClick: () => { ui.selected = null; render(); } }, icon('x')),
    );
    banner.querySelector('button svg').style.cssText = 'width:13px;height:13px';
  } else if (ui.filter === 'today' && list.some((x) => x.due < todayStr()) && !ui.search.trim()) {
    const late = list.filter((x) => x.due < todayStr());
    banner.replaceChildren(h('div', { class: 'trash-bar', style: 'width:100%' },
      h('span', { class: 'late-note', text: `${late.length} geciken görev` }),
      h('button', { class: 'btn', text: 'Bugüne taşı', onClick: () => {
        const prev = late.map((x) => ({ x, due: x.due, time: x.time, notified: x.notified }));
        const today = todayStr();
        late.forEach((x) => { x.due = today; x.time = ''; x.notified = false; });
        persist(); render();
        toast(`${late.length} görev bugüne taşındı`, 'Geri al', () => { prev.forEach((r) => Object.assign(r.x, { due: r.due, time: r.time, notified: r.notified })); persist(); render(); });
      } })));
  } else if (ui.filter === 'done' && list.length && !ui.search.trim()) {
    banner.replaceChildren(h('div', { class: 'trash-bar', style: 'width:100%' },
      h('span', { text: `${list.length} biten görev` }),
      h('button', { class: 'btn', text: 'Bitenleri çöpe taşı', onClick: () => {
        const now = Date.now();
        list.forEach((x) => { x.deleted = true; x.deletedAt = now; });
        persist(); render();
        toast(`${list.length} görev çöp kutusuna taşındı`, 'Geri al', () => { list.forEach((x) => { x.deleted = false; x.deletedAt = null; }); persist(); render(); });
      } })));
  } else if (ui.filter === 'trash' && list.length) {
    banner.replaceChildren(h('div', { class: 'trash-bar', style: 'width:100%' },
      h('span', { text: 'Silinen görevler burada saklanır.' }),
      h('button', { class: 'btn danger', text: 'Çöpü boşalt', onClick: () => confirmPermanent(list) })));
  } else banner.replaceChildren();

  const empty = $('empty');
  empty.hidden = list.length > 0;
  if (!list.length) {
    const msgs = {
      pending: ['Her şey tamam!', 'Bekleyen görev yok. Yukarıdan yenisini ekleyebilirsin.'],
      today: ['Bugün sakin', 'Bugün için bekleyen görev yok.'],
      done: ['Henüz biten yok', 'Tamamladığın görevler burada görünür.'],
      trash: ['Çöp kutusu boş', 'Sildiğin görevler sen kalıcı silene kadar burada saklanır.'],
    };
    const [a, b] = ui.search.trim() ? ['Sonuç yok', `“${ui.search.trim()}” ile eşleşen görev bulunamadı.`] : ui.selected && ui.filter !== 'trash' ? ['Bu gün boş', 'Bu tarihe görev eklemek için yukarı yaz.'] : msgs[ui.filter];
    empty.replaceChildren(icon('sparkle', 1.5), h('b', { text: a }), h('span', { text: b }));
  }
}

function render() {
  renderHeader(); renderCalendar(); renderAddOpts(); renderChips(); renderList();
}

/* ------------------------------ Ayarlar ------------------------------ */
function applyTheme() {
  const s = data.settings;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.style.setProperty('--accent', s.accent);
  $('btn-pin').classList.toggle('on', !!s.alwaysOnTop);
}
function setSetting(k, v) { data.settings[k] = v; applyTheme(); persist(true); }

function openSettings() {
  const root = $('modal-root');
  const close = () => { root.replaceChildren(); };
  const s = data.settings;
  const build = () => {
    const seg = (key, opts) => h('div', { class: 'seg' }, opts.map(([v, l]) => h('button', { class: s[key] === v ? 'active' : '', text: l, onClick: () => { setSetting(key, v); build(); } })));
    const sw = (key, title, sub) => h('div', { class: 'set-row' }, h('div', {}, title, sub ? h('small', { text: sub }) : null), h('button', { class: 'switch' + (s[key] ? ' on' : ''), role: 'switch', 'aria-checked': !!s[key], onClick: () => { setSetting(key, !s[key]); build(); } }));
    const modal = h('div', { class: 'modal' },
      h('h2', {}, 'Ayarlar', h('button', { class: 'icon-btn', onClick: close, title: 'Kapat' }, icon('x'))),
      h('div', { class: 'set-group' },
        h('div', { class: 'set-row' }, 'Tema', seg('theme', [['auto', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']])),
        h('div', { class: 'set-row' }, 'Vurgu rengi', h('div', { class: 'swatches' }, ACCENTS.map((c) => h('button', { class: 'swatch' + (s.accent === c ? ' active' : ''), style: `background:${c}`, 'aria-label': c, onClick: () => { setSetting('accent', c); build(); } })))),
        h('div', { class: 'set-row' }, 'Panel konumu', seg('side', [['left', 'Sol'], ['right', 'Sağ']])),
        h('div', { class: 'set-row' }, 'Panel genişliği', seg('panelWidth', [['narrow', 'Dar'], ['normal', 'Normal'], ['wide', 'Geniş']])),
        h('div', { class: 'set-row' }, h('div', {}, 'Hatırlatma zamanı', h('small', { text: 'Saatli görevler için bildirim' })), seg('leadMin', [[0, 'Zamanında'], [5, '5 dk'], [10, '10 dk'], [30, '30 dk']])),
      ),
      h('div', { class: 'set-group' },
        sw('alwaysOnTop', 'Her zaman üstte', 'Diğer pencerelerin önünde kalır'),
        sw('autoHide', 'Odak kaybolunca gizle', 'Başka yere tıklayınca panel kapanır'),
        sw('autostart', 'Bilgisayarla birlikte başlat'),
      ),
      h('div', { class: 'set-group' },
        h('div', { class: 'set-row' }, h('div', {}, 'Aç / kapat kısayolu'), h('span', { class: 'kbd', text: 'Ctrl + Alt + Boşluk' })),
        h('div', { class: 'set-row' }, h('div', {}, 'Hızlı yazım', h('small', { text: 'yarın 15:00 rapor #iş !!  ·  her hafta  ·  25.12  ·  cuma' }))),
      ),
      h('div', { class: 'set-group' },
        h('div', { class: 'set-row' }, h('div', {}, 'Verileri dışa aktar', h('small', { text: 'Tüm görev ve notları JSON olarak kaydet' })), h('button', { class: 'btn', text: 'Dışa aktar', onClick: async () => { if (await api.exportData(JSON.parse(JSON.stringify(data)))) toast('Yedek kaydedildi'); } })),
        h('div', { class: 'set-row' }, h('div', {}, 'Yedekten içe aktar', h('small', { text: 'Mevcut verilerin silinmez, birleştirilir' })), h('button', { class: 'btn', text: 'İçe aktar', onClick: async () => { const d = await api.importData(); if (d) { mergeImport(d); close(); } else toast('İçe aktarılacak geçerli dosya seçilmedi'); } })),
        h('div', { class: 'set-row' }, h('div', {}, 'Veri klasörü', h('small', { text: 'Otomatik günlük yedekler burada' })), h('button', { class: 'btn', text: 'Aç', onClick: () => api.openDataFolder() })),
      ),
      h('div', { class: 'about', text: 'Yan Panel · tüm verilerin yalnızca bu bilgisayarda saklanır' }),
    );
    root.replaceChildren(h('div', { class: 'modal-bg', onClick: (e) => { if (e.target.classList.contains('modal-bg')) close(); } }, modal));
  };
  build();
}
function mergeImport(d) {
  const have = new Set(data.tasks.map((t) => t.id));
  let n = 0;
  for (const t of d.tasks || []) if (t && t.id && t.title && !have.has(t.id)) { data.tasks.push({ done: false, prio: 0, due: null, time: '', tag: '', repeat: '', createdAt: Date.now(), doneAt: null, deleted: false, deletedAt: null, notified: true, ...t }); n++; }
  if (typeof d.notes === 'string' && d.notes.trim() && d.notes !== data.notes) data.notes = data.notes.trim() ? `${data.notes}\n\n— içe aktarılan not —\n${d.notes}` : d.notes;
  $('notes').value = data.notes; updateNotesMeta();
  persist(true); render(); toast(`${n} görev içe aktarıldı`);
}

/* ------------------------------ Notlar ------------------------------ */
let notesTimer = null;
function updateNotesMeta(saved) {
  const v = $('notes').value;
  const words = v.trim() ? v.trim().split(/\s+/).length : 0;
  $('notes-count').textContent = `${words} kelime · ${v.length} karakter`;
  if (saved !== undefined) $('notes-saved').textContent = saved ? '✓ Kaydedildi' : 'Kaydediliyor…';
}
function setView(v) {
  ui.view = v;
  $('tabs').dataset.view = v;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  $('view-tasks').hidden = v !== 'tasks';
  $('view-notes').hidden = v !== 'notes';
  (v === 'tasks' ? $('add-input') : $('notes')).focus();
}

/* ------------------------------ Başlatma ------------------------------ */
function bind() {
  $('btn-pin').append(icon('pin'));
  $('btn-settings').append(icon('gear'));
  $('btn-hide').append(icon('x'));
  document.querySelector('.add-btn').append(icon('plus', 2.5));

  $('search').addEventListener('input', (e) => { ui.search = e.target.value; renderList(); });
  $('search').addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.value) { e.stopPropagation(); e.target.value = ''; ui.search = ''; renderList(); } });
  $('btn-pin').onclick = () => { setSetting('alwaysOnTop', !data.settings.alwaysOnTop); toast(data.settings.alwaysOnTop ? 'Panel her zaman üstte' : 'Panel normal pencere gibi davranacak'); };
  $('btn-settings').onclick = openSettings;
  $('btn-hide').onclick = () => api.hide();
  document.querySelectorAll('.tab').forEach((b) => { b.onclick = () => setView(b.dataset.view); });

  $('add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('add-input');
    const p = parseQuick(input.value);
    if (!p.title) { input.focus(); return; }
    const dr = ui.draft;
    const due = p.due || dr.due || ui.selected || null;
    const time = p.time || dr.time || '';
    addTask({ title: p.title, due, time, prio: p.prio ?? dr.prio, tag: p.tag, repeat: p.repeat, notified: false });
    input.value = '';
    ui.draft = { due: null, time: '', prio: 0 };
    if (ui.filter === 'done' || ui.filter === 'trash') ui.filter = 'pending';
    render();
  });

  $('notes').value = data.notes || '';
  updateNotesMeta();
  $('notes').addEventListener('input', () => {
    data.notes = $('notes').value; updateNotesMeta(false);
    clearTimeout(notesTimer);
    notesTimer = setTimeout(async () => { await persist(true); updateNotesMeta(true); }, 400);
  });
  $('notes').addEventListener('blur', () => { clearTimeout(notesTimer); persist(true).then(() => updateNotesMeta(true)); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('modal-root').firstChild) { $('modal-root').replaceChildren(); return; }
      if (ui.editing) { ui.editing = null; render(); return; }
      api.hide();
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); setView('tasks'); $('search').focus(); $('search').select(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') { e.preventDefault(); setView('tasks'); $('add-input').focus(); }
  });
  api.onShown(() => {
    if (!ui.selected) ui.month = new Date();
    render();
    setView(ui.view);
  });
}

async function init() {
  const loaded = await api.load();
  if (loaded && Array.isArray(loaded.tasks)) {
    data = loaded;
    data.settings = { ...data.settings, ...(loaded.settings || {}) };
  }
  applyTheme();
  bind();
  render();
  $('add-input').focus();
  checkReminders();
  let lastDay = todayStr();
  setInterval(() => {
    checkReminders();
    if (todayStr() !== lastDay) { lastDay = todayStr(); ui.month = new Date(); render(); }
  }, 20000);
}
init();
