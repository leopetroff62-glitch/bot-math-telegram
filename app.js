/* Матквест — логика мини-приложения */
'use strict';
{
const W = window.Telegram && window.Telegram.WebApp;
const tg = W && W.platform && W.platform !== 'unknown' ? W : null;   // открыто внутри Telegram
const KEY = 'mq_v1';
const LESSONS = [{ name: 'Урок 1', n: 8, d: 1 }, { name: 'Урок 2', n: 8, d: 2 }, { name: 'Урок 3', n: 8, d: 2 }, { name: 'Испытание', n: 10, d: 3 }];
const $app = document.getElementById('app');
let curTopicId = '';
const currentTopic = () => curTopicId;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- иконки ---------- */
const I = {
  fire: '<svg viewBox="0 0 24 24"><path fill="#ff7a1a" d="M12 2c1 3.5 5.5 5.6 5.5 11.2A5.6 5.6 0 0 1 12 19 5.6 5.6 0 0 1 6.5 13.4c0-2.4 1.2-4 2.4-5 .1 1.6.8 2.8 2 3.4C11 8.6 11.3 5.3 12 2z"/><path fill="#ffc94a" d="M12 11.5c.6 1.7 2.8 2.6 2.8 5.2A2.8 2.8 0 0 1 12 19.5a2.8 2.8 0 0 1-2.8-2.8c0-1.6 1.2-2.4 1.8-3.2.2.8.6 1.3 1 1.5-.2-1.2-.2-2.3 0-3.5z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path fill="#ffb300" d="M13.5 2 4.8 13.4h5.6L9.6 22l9-12h-5.8z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zm2.5 0h5V8a2.5 2.5 0 0 0-5 0z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19.3 18H4.7zM5 19.5h14V21H5z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  learn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 1.5 8.5 12 14l8.5-4.5V16h2V8.5z"/><path d="M5.5 12.3v4.2C7.2 18.4 9.5 19.5 12 19.5s4.8-1.1 6.5-3v-4.2L12 15.8z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.5"/><path d="M3.5 21c.6-4.6 4-7.5 8.5-7.5s7.9 2.9 8.5 7.5z"/></svg>',
  del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M8 5h12v14H8l-6-7z"/><path d="m11.5 9.5 5 5m0-5-5 5"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="#2f6bff" stroke-width="2.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="#2f6bff"/></svg>',
  medal: '<svg viewBox="0 0 24 24"><path fill="#ff6a3d" d="M7 2h4l2 5-3 2zM17 2h-4l-2 5 3 2z"/><circle cx="12" cy="15" r="6.5" fill="#ffb300"/><path fill="#fff" d="m12 11.4 1.1 2.3 2.5.3-1.8 1.7.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.7 2.5-.3z"/></svg>'
};

/* ---------- состояние и хранение ---------- */
const DEF = () => ({ v: 1, xp: 0, streak: 0, best: 0, last: '', days: {}, t: {}, st: { l: 0, c: 0, a: 0 }, goal: 30, lastTopic: '', subj: 'alg' });
let S0 = DEF();
const cloud = () => tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9') && tg.CloudStorage;
async function load() {
  let loc = null;
  try { loc = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* нет хранилища */ }
  const c = cloud();
  if (c) {
    const val = await new Promise(res => { const tm = setTimeout(() => res(null), 2500); try { c.getItem(KEY, (err, v) => { clearTimeout(tm); res(err ? null : v); }); } catch (e) { res(null); } });
    if (val) { try { const cv = JSON.parse(val); if (!loc || (cv.ts || 0) >= (loc.ts || 0)) loc = cv; } catch (e) { /* битые данные */ } }
  }
  S0 = Object.assign(DEF(), loc || {});
}
function save() {
  S0.ts = Date.now();
  const keys = Object.keys(S0.days).sort(); while (keys.length > 21) delete S0.days[keys.shift()];
  const str = JSON.stringify(S0);
  try { localStorage.setItem(KEY, str); } catch (e) { /* приватный режим */ }
  const c = cloud(); if (c) { try { c.setItem(KEY, str, () => {}); } catch (e) { /* нет облака */ } }
}

/* ---------- даты, уровни ---------- */
const dkey = (dt = new Date()) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const shift = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const curStreak = () => (S0.last === dkey() || S0.last === dkey(shift(-1)) ? S0.streak : 0);
const todayXp = () => S0.days[dkey()] || 0;
function level(xp) { let l = 1, need = 50, rest = xp; while (rest >= need) { rest -= need; l++; need = 50 * l; } return { l, rest, need }; }
const done = id => S0.t[id] || 0;
const topic = id => TOPICS.find(t => t.id === id);
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

/* ---------- Telegram ---------- */
const haptic = (k) => { try { if (!tg) return; if (k === 'tap') tg.HapticFeedback.selectionChanged(); else tg.HapticFeedback.notificationOccurred(k); } catch (e) { /* старый клиент */ } };
let backHandler = null;
function setBack(fn) {
  backHandler = fn;
  if (!tg || !tg.BackButton) return;
  try { fn ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) { /* */ }
}
function applyTheme() {
  if (!tg) return;
  document.documentElement.dataset.theme = tg.colorScheme === 'dark' ? 'dark' : 'light';
  try { const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); tg.setHeaderColor(bg); tg.setBackgroundColor(bg); } catch (e) { /* */ }
}
if (tg) {
  tg.ready(); tg.expand();
  try { tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) { /* */ }
  try { tg.BackButton.onClick(() => backHandler && backHandler()); } catch (e) { /* */ }
  try { tg.onEvent('themeChanged', applyTheme); } catch (e) { /* */ }
  applyTheme();
}
const userName = () => { try { return tg.initDataUnsafe.user.first_name || ''; } catch (e) { return ''; } };

/* ---------- окна ---------- */
function sheet(html, cls = '') {
  const v = document.createElement('div'); v.className = 'veil';
  v.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', e => { if (e.target === v) close(); });
  const close = () => { v.remove(); };
  document.body.appendChild(v); v.close = close; return v;
}
function confirmSheet(title, text, yes, no, onYes, danger) {
  const v = sheet(`<h2>${title}</h2><p>${text}</p><button class="btn ${danger ? 'badb' : ''}" data-y>${yes}</button><button class="btn ghost" data-n>${no}</button>`);
  v.querySelector('[data-y]').onclick = () => { v.close(); onYes(); };
  v.querySelector('[data-n]').onclick = v.close;
}
function theory(t) {
  const v = sheet(`<div class="${t.subj === 'geo' ? 'geo' : ''}"><h2>${t.title}</h2><div class="theory">${t.theory}</div><button class="btn" data-n style="margin-top:16px">Понятно</button></div>`);
  v.querySelector('[data-n]').onclick = v.close;
}

/* ---------- главный экран ---------- */
function ring(v, max) {
  const r = 24, C = 2 * Math.PI * r, p = Math.min(1, v / max);
  return `<svg class="ring" viewBox="0 0 58 58"><circle class="rb" cx="29" cy="29" r="${r}"/><circle class="rf" cx="29" cy="29" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" transform="rotate(-90 29 29)"/>${p >= 1 ? `<g transform="translate(17 17)" style="color:var(--gold)"><g transform="scale(1)">${I.check.replace('<svg ', '<svg width="24" height="24" ')}</g></g>` : `<text x="29" y="30" text-anchor="middle" dominant-baseline="central">${Math.round(p * 100)}%</text>`}</svg>`;
}
function tabs(on) {
  return `<nav class="tabs"><button class="${on === 'home' ? 'on' : ''}" data-go="home">${I.learn}Учиться</button><button class="${on === 'profile' ? 'on' : ''}" data-go="profile">${I.user}Профиль</button></nav>`;
}
function topicCard(t) {
  const d = done(t.id), full = d >= LESSONS.length;
  return `<button class="tcard ${t.subj === 'geo' ? 'geo' : ''}" data-topic="${t.id}">
    <span class="ticon ${full ? 'full' : ''} ${t.icon.replace(/<[^>]+>/g, '').length > 4 ? 'sm' : ''}"><span>${t.icon}</span></span>
    <span class="tbody"><span class="tname">${t.title}</span>
      <span class="tmeta">${full ? 'Тема освоена' : d ? `${d} из ${LESSONS.length} уроков` : 'Не начата'}</span>
      <span class="bar"><i style="width:${(d / LESSONS.length) * 100}%"></i></span></span>
    <span class="tstate ${full ? 'done' : ''}">${full ? I.crown : I.go}</span></button>`;
}
function home() {
  setBack(null);
  const st = curStreak(), tx = todayXp(), name = userName(), subj = S0.subj;
  const last = S0.lastTopic && topic(S0.lastTopic);
  const resume = last && done(last.id) < LESSONS.length
    ? `<button class="resume ${last.subj === 'geo' ? 'geo' : ''}" data-topic="${last.id}"><span class="ri"><span>${last.icon}</span></span><span><small>Продолжить · ${LESSONS[done(last.id)].name}</small><b>${last.title}</b></span>${I.go}</button>` : '';
  const list = TOPICS.filter(t => t.subj === subj);
  const groups = [7, 8, 9].map(g => { const ts = list.filter(t => t.grade === g); return ts.length ? `<h3>${g} класс</h3>` + ts.map(topicCard).join('') : ''; }).join('');
  const left = Math.max(0, S0.goal - tx);
  $app.innerHTML = `<div class="screen">
    <header class="top"><div><div class="hi">${name ? 'Привет, ' + esc(name) + '!' : 'Привет!'}</div><h1>Матквест</h1></div>
      <div class="chips"><span class="chip ${st ? '' : 'off'}" title="Серия дней">${I.fire}${st}</span><span class="chip" title="Опыт">${I.bolt}${S0.xp}</span></div></header>
    <div class="goal">${ring(tx, S0.goal)}<div><b>Цель дня: ${tx} / ${S0.goal} XP</b><span>${left ? `Ещё ${left} XP — это ${Math.ceil(left / 10)} ${plural(Math.ceil(left / 10), 'урок', 'урока', 'уроков')}` : 'Выполнена! Серия продлена'}</span></div></div>
    ${resume}
    <div class="seg ${subj === 'geo' ? 'geo' : ''}" role="tablist"><button class="${subj === 'alg' ? 'on' : ''}" data-subj="alg">Алгебра</button><button class="${subj === 'geo' ? 'on' : ''}" data-subj="geo">Геометрия</button></div>
    ${groups}
  </div>${tabs('home')}`;
}

/* ---------- экран темы ---------- */
function topicView(id) {
  const t = topic(id), d = done(id);
  curTopicId = id;
  setBack(() => go('home'));
  const nodes = LESSONS.map((L, i) => {
    const st = i < d ? 'done' : i === d ? 'cur' : 'lock', x = [0, 62, 0, -62][i];
    const ic = st === 'lock' ? I.lock : st === 'done' ? I.check : i === 3 ? I.crown : I.star;
    return `<div class="step" style="transform:translateX(${x}px)">${st === 'cur' ? `<span class="bubble">${d ? 'Дальше' : 'Начать'}</span>` : ''}
      <button class="node ${st}" data-lesson="${i}" ${st === 'lock' ? 'aria-disabled="true"' : ''} aria-label="${L.name}">${ic}</button><span class="nlabel">${L.name}</span></div>`;
  }).join('');
  const full = d >= LESSONS.length;
  $app.innerHTML = `<div class="screen ${t.subj === 'geo' ? 'geo' : ''}">
    ${tg ? '' : `<div class="thead"><button class="iconbtn" data-go="home" aria-label="Назад">${I.back}</button></div>`}
    <section class="hero"><span class="glyph">${t.icon}</span><small>${t.grade} класс · ${t.subj === 'geo' ? 'геометрия' : 'алгебра'}</small><h2>${t.title}</h2>
      <button class="btn" data-theory>${I.book}Теория</button></section>
    <div class="path">${nodes}</div>
    ${full ? `<button class="btn gold" data-practice>Тренировка · +5 XP</button><p class="note">Тема освоена. Тренировка даёт задачи всех уровней вперемешку.</p>`
      : `<p class="note">Пройдите уроки по порядку. «Испытание» — самые сложные задачи темы.</p>`}
  </div>${tabs('home')}`;
}

/* ---------- урок ---------- */
let L = null;
function genTask(g, d, avoid) {
  let t; for (let k = 0; k < 6; k++) { t = g.f(d); if (!avoid.has(t.q + (t.fig || ''))) break; }
  avoid.add(t.q + (t.fig || ''));
  if (t.type === 'choice') t.order = shuffle(t.options);
  return t;
}
function startLesson(id, idx) {
  const t = topic(id), cfg = idx < 0 ? { n: 8, d: 3, name: 'Тренировка' } : LESSONS[idx];
  const pool = t.gens.filter(g => g.lvl <= cfg.d), weighted = pool.flatMap(g => (g.lvl === cfg.d && cfg.d > 1 ? [g, g] : [g]));
  let seq = []; while (seq.length < cfg.n) seq = seq.concat(shuffle(seq.length ? weighted : pool));
  const avoid = new Set();
  L = { id, idx, d: cfg.d, total: cfg.n, ok: 0, bad: 0, combo: 0, start: Date.now(), avoid,
    queue: seq.slice(0, cfg.n).map(g => ({ g, t: genTask(g, cfg.d, avoid), re: false })) };
  S0.lastTopic = id; save();
  try { tg && tg.enableClosingConfirmation(); } catch (e) { /* */ }
  setBack(quitAsk);
  next();
}
function quitAsk() {
  if (document.querySelector('.veil')) return;
  const id = L.id;
  confirmSheet('Выйти из урока?', 'Прогресс этого урока не сохранится.', 'Продолжить урок', 'Выйти', () => {}, false);
  const v = document.querySelector('.veil:last-child');
  v.querySelector('[data-n]').onclick = () => { v.close(); L = null; try { tg && tg.disableClosingConfirmation(); } catch (e) { /* */ } go('topic', id); };
}
function next() {
  L.cur = L.queue.shift(); L.sel = null; L.val = ''; L.checked = false;
  renderLesson();
}
function renderLesson() {
  const t = topic(L.id), it = L.cur, task = it.t, pct = (L.ok / L.total) * 100;
  const short = task.type === 'choice' && task.order.every(o => o.replace(/<[^>]+>/g, '').length <= 9);
  let ans;
  if (task.type === 'choice') {
    ans = `<div class="answers ${short ? 'two' : ''}">${task.order.map((o, i) => {
      let c = L.sel === o ? 'sel' : '';
      if (L.checked) c = o === task.answer ? 'right' : L.sel === o ? 'wrong' : '';
      return `<button class="opt ${c}" data-opt="${i}" ${L.checked ? 'disabled' : ''}>${o}</button>`;
    }).join('')}</div>`;
  } else {
    const st = L.checked ? (L.res ? 'right' : 'wrong') : '';
    ans = `<div class="display ${st}" aria-live="polite"><span class="val">${L.val ? `<span>${L.val.replace('-', '−')}</span>${task.unit ? `<span class="unit">${task.unit}</span>` : ''}` : '<span class="ph">Ваш ответ</span>'}${L.checked ? '' : '<span class="caret"></span>'}</span>${L.checked ? '' : `<button class="bs" data-k="bs" aria-label="Стереть">${I.del}</button>`}</div>`;
  }
  const kp = task.type === 'input' && !L.checked
    ? `<div class="kp">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', ','].map(k => `<button data-k="${k}" ${'-,'.includes(k) ? 'class="fn"' : ''}>${k === '-' ? '−' : k}</button>`).join('')}</div>` : '';
  let foot;
  if (!L.checked) foot = `<footer class="lfoot"><button class="btn okb" data-check ${(task.type === 'choice' ? L.sel != null : L.val && L.val !== '-') ? '' : 'disabled'}>Проверить</button></footer>`;
  else if (L.res) foot = `<footer class="lfoot ok"><div class="fbh">${I.check}${pick(['Отлично!', 'Верно!', 'Так держать!', 'Правильно!'])}</div>
    ${L.showSol ? `<ol class="steps">${task.explain.map(s => `<li>${s}</li>`).join('')}</ol>` : `<button class="linkbtn" data-sol>Показать решение</button>`}
    <button class="btn okb" data-next>Дальше</button></footer>`;
  else foot = `<footer class="lfoot bad"><div class="fbh">${I.cross}Не совсем</div>
    <div class="fba">Правильный ответ: <b>${task.type === 'input' ? N(task.answer) + (task.unit || '') : task.answer}</b></div>
    <ol class="steps">${task.explain.map(s => `<li>${s}</li>`).join('')}</ol>
    <button class="btn badb" data-next>Понятно</button></footer>`;
  $app.innerHTML = `<div class="lesson ${t.subj === 'geo' ? 'geo' : ''}">
    <div class="lbar"><button class="iconbtn" data-quit aria-label="Выйти">${I.cross}</button><div class="prog" role="progressbar" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div><span class="combo">${L.combo >= 3 ? L.combo + ' подряд' : ''}</span></div>
    <div class="lbody">
      <div class="tag ${it.re ? 're' : ''}">${it.re ? 'Исправляем ошибку' : L.idx === 3 ? 'Испытание' : t.title}</div>
      <div class="q">${task.q}</div>
      ${task.fig ? `<div class="figbox">${task.fig}</div>` : ''}
      ${ans}
    </div>${kp}${foot}</div>`;
  if (L.checked) { const f = $app.querySelector('.lfoot'); f && f.scrollIntoView({ block: 'end' }); }
}
function check() {
  const task = L.cur.t;
  if (task.type === 'choice') { if (L.sel == null) return; L.res = L.sel === task.answer; }
  else { if (!L.val || L.val === '-') return; const v = parseFloat(L.val.replace(',', '.')); L.res = Number.isFinite(v) && Math.abs(v - task.answer) < 1e-6; }
  L.checked = true; L.showSol = false;
  if (L.res) { L.ok++; L.combo++; haptic('success'); }
  else { L.bad++; L.combo = 0; haptic('error'); L.queue.push({ g: L.cur.g, t: genTask(L.cur.g, L.d, L.avoid), re: true }); }
  renderLesson();
}
function proceed() {
  if (L.ok >= L.total) return finish();
  next();
}
function finish() {
  const perfect = L.bad === 0, base = L.idx < 0 ? 5 : L.idx === 3 ? 15 : 10, xp = base + (perfect ? 5 : 0);
  const before = done(L.id), wasGoal = todayXp() >= S0.goal;
  if (L.idx >= 0 && L.idx === before) S0.t[L.id] = before + 1;
  S0.xp += xp; S0.st.l++; S0.st.c += L.total; S0.st.a += L.total + L.bad;
  const today = dkey(); let up = false;
  if (S0.last !== today) { S0.streak = S0.last === dkey(shift(-1)) ? S0.streak + 1 : 1; S0.last = today; S0.best = Math.max(S0.best, S0.streak); up = true; }
  S0.days[today] = (S0.days[today] || 0) + xp;
  save();
  try { tg && tg.disableClosingConfirmation(); } catch (e) { /* */ }
  haptic('success');
  const t = topic(L.id), secs = Math.round((Date.now() - L.start) / 1000), acc = Math.round(L.total / (L.total + L.bad) * 100);
  const mastered = L.idx === 3 && before === 3, goalNow = !wasGoal && todayXp() >= S0.goal;
  const res = { id: L.id };
  L = null;
  setBack(() => go('topic', res.id));
  $app.innerHTML = `<div class="result ${t.subj === 'geo' ? 'geo' : ''}">
    <svg class="art" viewBox="0 0 190 170"><g fill="var(--c)" opacity=".25"><circle cx="20" cy="40" r="5"/><circle cx="170" cy="30" r="7"/><circle cx="160" cy="130" r="4"/><circle cx="30" cy="135" r="6"/><rect x="150" y="70" width="10" height="10" rx="2" transform="rotate(20 155 75)"/><rect x="25" y="80" width="9" height="9" rx="2" transform="rotate(-25 30 85)"/></g>
      <path d="M68 18h54l-6 46a21 21 0 0 1-42 0z" fill="var(--gold)"/><path d="M68 26H50c0 18 10 28 22 30M122 26h18c0 18-10 28-22 30" fill="none" stroke="var(--gold-d)" stroke-width="7" stroke-linecap="round"/>
      <rect x="86" y="84" width="18" height="22" fill="var(--gold-d)"/><rect x="62" y="104" width="66" height="16" rx="6" fill="var(--c)"/><rect x="54" y="118" width="82" height="16" rx="6" fill="var(--cd)"/>
      <path d="m95 32 5 10 11 1.6-8 7.7 2 11L95 57l-10 5.3 2-11-8-7.7 11-1.6z" fill="#fff" opacity=".9"/></svg>
    <h1>${mastered ? 'Тема освоена!' : perfect ? 'Без единой ошибки!' : 'Урок пройден!'}</h1>
    <p>${mastered ? `«${t.title}» полностью пройдена. Можно тренироваться дальше.` : perfect ? 'Идеальный результат — бонус +5 XP.' : 'Ошибки разобраны и закреплены. Так и учатся.'}</p>
    <div class="stats3"><div class="stat" style="--sc:var(--gold)"><small>Опыт</small><b>+${xp}</b></div><div class="stat" style="--sc:var(--ok)"><small>Точность</small><b>${acc}%</b></div><div class="stat" style="--sc:var(--alg)"><small>Время</small><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div></div>
    ${up ? `<span class="streakup">${I.fire}Серия: ${S0.streak} ${plural(S0.streak, 'день', 'дня', 'дней')}</span>` : ''}
    ${goalNow ? `<span class="streakup" style="color:var(--gold-d);background:rgba(255,179,0,.15)">${I.bolt}Цель дня выполнена</span>` : ''}
    <button class="btn" data-go="topic" data-id="${res.id}">Продолжить</button></div>`;
}

/* ---------- профиль ---------- */
function profile() {
  setBack(() => go('home'));
  const lv = level(S0.xp), name = userName() || 'Ученик', st = curStreak();
  const mastered = TOPICS.filter(t => done(t.id) >= LESSONS.length).length, acc = S0.st.a ? Math.round(S0.st.c / S0.st.a * 100) : 0;
  const dn = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const week = Array.from({ length: 7 }, (_, i) => { const d = shift(i - 6), k = dkey(d), on = (S0.days[k] || 0) > 0; return `<div class="day ${on ? 'on' : ''} ${i === 6 ? 'today' : ''}"><small>${dn[d.getDay()]}</small><i>${on ? I.fire.replace(/#ff7a1a/, '#fff').replace(/#ffc94a/, '#ffd98a') : ''}</i></div>`; }).join('');
  $app.innerHTML = `<div class="screen">
    <div class="pcard"><div class="ava">${esc(name[0].toUpperCase())}</div><div class="lvl"><b>${esc(name)}</b><span>Уровень ${lv.l} · ещё ${lv.need - lv.rest} XP до ${lv.l + 1}-го</span><div class="bar"><i style="width:${lv.rest / lv.need * 100}%"></i></div></div></div>
    <h3>Статистика</h3>
    <div class="grid2">
      <div class="sbox">${I.fire}<div><b>${st}</b><span>серия дней</span></div></div>
      <div class="sbox">${I.medal}<div><b>${S0.best}</b><span>рекорд серии</span></div></div>
      <div class="sbox">${I.bolt}<div><b>${S0.xp}</b><span>всего XP</span></div></div>
      <div class="sbox">${I.target}<div><b>${acc}%</b><span>точность</span></div></div>
      <div class="sbox" style="color:var(--alg)">${I.star}<div style="color:var(--ink)"><b>${S0.st.l}</b><span>уроков пройдено</span></div></div>
      <div class="sbox" style="color:var(--gold)">${I.crown}<div style="color:var(--ink)"><b>${mastered} / ${TOPICS.length}</b><span>тем освоено</span></div></div>
    </div>
    <h3>Последние 7 дней</h3><div class="week">${week}</div>
    <h3>Цель дня</h3><div class="goals">${[10, 20, 30, 50].map(g => `<button class="${S0.goal === g ? 'on' : ''}" data-goal="${g}">${g} XP</button>`).join('')}</div>
    <p class="small">${cloud() ? 'Прогресс хранится в облаке Telegram и доступен на всех ваших устройствах.' : 'Прогресс хранится на этом устройстве. Внутри Telegram он сохраняется в облаке.'}</p>
    <button class="danger" data-reset>Сбросить прогресс</button>
  </div>${tabs('profile')}`;
}

/* ---------- навигация и события ---------- */
function go(view, arg) {
  window.scrollTo(0, 0);
  if (view === 'home') home(); else if (view === 'topic') topicView(arg); else if (view === 'profile') profile();
}
function key(k) {
  if (!L || L.checked || L.cur.t.type !== 'input') return;
  if (k === 'bs') L.val = L.val.slice(0, -1);
  else if (k === '-') L.val = L.val.startsWith('-') ? L.val.slice(1) : '-' + L.val;
  else if (k === ',') { if (!L.val.includes(',')) L.val = (L.val === '' || L.val === '-' ? L.val + '0' : L.val) + ','; }
  else if (L.val.replace(/[-,]/g, '').length < 7) L.val = (L.val === '0' ? '' : L.val === '-0' ? '-' : L.val) + k;
  haptic('tap'); renderLesson();
}
$app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ds = b.dataset;
  if (ds.subj) { S0.subj = ds.subj; save(); home(); return; }
  if (ds.topic) { haptic('tap'); go('topic', ds.topic); return; }
  if (ds.go) { go(ds.go, ds.id); return; }
  if ('theory' in ds) { theory(topic(currentTopic())); return; }
  if (ds.lesson != null) { if (b.classList.contains('lock')) { haptic('warning'); return; } startLesson(currentTopic(), +ds.lesson); return; }
  if ('practice' in ds) { startLesson(currentTopic(), -1); return; }
  if (ds.goal) { S0.goal = +ds.goal; save(); profile(); return; }
  if ('reset' in ds) { confirmSheet('Сбросить прогресс?', 'Опыт, серия и пройденные уроки будут удалены. Отменить нельзя.', 'Сбросить', 'Отмена', () => { S0 = DEF(); save(); go('home'); }, true); return; }
  if (!L) return;
  if ('quit' in ds) { quitAsk(); return; }
  if (ds.opt != null && !L.checked) { L.sel = L.cur.t.order[+ds.opt]; haptic('tap'); renderLesson(); return; }
  if (ds.k) { key(ds.k); return; }
  if ('check' in ds) { check(); return; }
  if ('sol' in ds) { L.showSol = true; renderLesson(); return; }
  if ('next' in ds) { proceed(); return; }
});
document.addEventListener('keydown', e => {
  if (document.querySelector('.veil')) { if (e.key === 'Escape') document.querySelector('.veil').close(); return; }
  if (!L) return;
  if (e.key === 'Enter') { e.preventDefault(); L.checked ? proceed() : check(); return; }
  if (L.checked) return;
  if (L.cur.t.type === 'input') {
    if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('bs'); else if (e.key === '-') key('-'); else if (e.key === ',' || e.key === '.') key(',');
  } else if (/^[1-4]$/.test(e.key) && L.cur.t.order[+e.key - 1]) { L.sel = L.cur.t.order[+e.key - 1]; renderLesson(); }
});

if (/[?&]test\b/.test(location.search)) window.__mq = () => L;   // для автотестов
load().then(() => go('home'));
}
