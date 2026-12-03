'use strict';
/* Hızlı yazım ayrıştırıcı: "yarın 15:00 rapor #iş !!" -> {title, due, time, prio, tag, repeat}
 * Tarayıcıda window.Quick, Node'da module.exports olarak kullanılır. */
(function (root) {
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const lower = (s) => s.toLocaleLowerCase('tr');
  const DAY_NAMES = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];

  /** @param {string} raw @param {string} today "YYYY-MM-DD" */
  function parseQuick(raw, today) {
    let s = ' ' + raw + ' ';
    const out = { title: '', due: null, time: '', prio: null, tag: '', repeat: '' };
    const take = (re, fn) => { const m = s.match(re); if (m) { fn(m); s = s.replace(re, ' '); } };
    const t = today;
    const todayDate = parseYmd(t);

    take(/\s#([^\s#!]+)/u, (m) => { out.tag = m[1]; });
    take(/\s!{1,3}(?=\s)/, (m) => { out.prio = Math.min(m[0].trim().length, 2); });
    take(/\s!(yüksek|acil)(?=\s)/iu, () => { out.prio = 2; });
    take(/\s!(orta)(?=\s)/iu, () => { out.prio = 1; });
    take(/\sher\s+gün(?=\s)/iu, () => { out.repeat = 'daily'; });
    take(/\sher\s+hafta(?=\s)/iu, () => { out.repeat = 'weekly'; });
    take(/\sher\s+ay(?=\s)/iu, () => { out.repeat = 'monthly'; });
    take(/\s(?:saat\s+)?(\d{1,2}):(\d{2})(?=\s)/iu, (m) => {
      const hh = +m[1], mm = +m[2];
      if (hh < 24 && mm < 60) out.time = `${pad(hh)}:${pad(mm)}`;
    });
    take(/\ssaat\s+(\d{1,2})(?=\s)/iu, (m) => { if (+m[1] < 24) out.time = `${pad(+m[1])}:00`; });

    const word = (w) => new RegExp(`\\s${w}(?=\\s)`, 'iu');
    const low = lower(s);
    if (word('bugün').test(low)) { out.due = t; s = s.replace(word('bugün'), ' '); }
    else if (word('yarın').test(low)) { out.due = addDays(t, 1); s = s.replace(word('yarın'), ' '); }
    else if (/\s(öbür|obur)\s+gün(?=\s)/iu.test(low)) { out.due = addDays(t, 2); s = s.replace(/\s(öbür|obur)\s+gün(?=\s)/iu, ' '); }
    else {
      take(/\s\+(\d{1,3})\s?(?:g|gün)(?=\s)/iu, (m) => { out.due = addDays(t, +m[1]); });
      if (!out.due) {
        take(/\s(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?(?=\s)/, (m) => {
          const dd = +m[1], mo = +m[2];
          if (dd < 1 || dd > 31 || mo < 1 || mo > 12) return;
          let y = m[3] ? +m[3] : todayDate.getFullYear();
          if (y < 100) y += 2000;
          let cand = ymd(new Date(y, mo - 1, dd));
          if (!m[3] && cand < t) cand = ymd(new Date(y + 1, mo - 1, dd));
          out.due = cand;
        });
      }
      if (!out.due) {
        for (let i = 0; i < 7; i++) {
          if (word(DAY_NAMES[i]).test(low)) {
            let add = (i - todayDate.getDay() + 7) % 7;
            if (add === 0) add = 7;
            out.due = addDays(t, add);
            s = s.replace(word(DAY_NAMES[i]), ' ');
            break;
          }
        }
      }
    }
    out.title = s.replace(/\s+/g, ' ').trim();
    return out;
  }

  const api = { parseQuick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Quick = api;
})(typeof window !== 'undefined' ? window : globalThis);
