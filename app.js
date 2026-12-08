'use strict';
/* ============================================================
   Mission Comeback — SSC 2027 routine tracker
   v4.0 — single-file app, SEED generated from official v3.2 PDF.
   ============================================================ */

const APP = {
  key: 'mission-comeback-state-v1',
  themeKey: 'mission-comeback-theme',
  file: 'mission-progress.json',
  version: '4.0',
  title: 'Mission Comeback',
  subtitle: 'SSC ২০২৭ • ৫৩ দিনের রুটিন • v' + '4.0',
};
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BN_MONTHS = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const BN_DAYS = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
const BN_DAYS_SHORT = ['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
const DAY_MS = 86400000;
const STAGES = [['read','বই পড়া'],['basic','Basic'],['cq','CQ'],['mcq','MCQ'],['sq','SQ']];
const STAGE_KEYS = STAGES.map(x => x[0]);
const STAGE_ICON = {read:'📖', basic:'🧠', cq:'✍️', mcq:'🅰️', sq:'📝'};
const KIND_LABEL = {main:'MAIN', english:'EXTRA', bgs:'EXTRA', islam:'EXTRA', appendix:'EXTRA', revision:'রিভিশন'};
const NOTE_TYPES = ['ভুল','সূত্র','গুরুত্বপূর্ণ','প্রশ্ন'];
const REV_STEPS = [1,3,7,14,30,60];
const NAV = [
  ['today','🏠','আজ'],['routine','🗓️','রুটিন'],['subjects','📚','বিষয়'],['cards','🎴','ফ্ল্যাশকার্ড'],
  ['focus','⏳','ফোকাস'],['revision','🔁','রিভিশন'],['stats','📈','পরিসংখ্যান'],['notes','📝','নোট'],['settings','⚙️','সেটিংস']
];
const QUOTES = [
  '“তুমি আজ যা করবে, তাই আগামীকালের তুমি।”',
  '“ছোট ছোট ধাপই একদিন পাহাড় জয় করে।”',
  '“আজ এক অধ্যায় — কাল আরও এক ধাপ।”',
  '“দুর্বলতা লুকিও না, সেটাই তোমার সেরা শিক্ষক।”',
  '“একটা টপিক শেষ করো — বাকিটা নিজেই এগিয়ে যাবে।”',
  '“মন খারাপ? শুধু বইটা খোলো, পাঁচ মিনিট।”',
  '“পুনরাবৃত্তি ছাড়া পড়া, বালুতে লেখার মতো।”',
];

const COLORS = {
  'Bangla 1st':'#e5484d', 'Bangla 2nd':'#f76b15', 'English':'#3e63dd',
  'English 1st':'#2563eb', 'English 2nd':'#6e56cf', 'Physics':'#0d9488',
  'BGS':'#d4a017', 'Math':'#c026d3', 'H.math':'#9333ea',
  'ধর্ম (ইসলাম)':'#0f9d58', 'Biology':'#16a34a', 'Chemistry':'#0891b2', 'ICT':'#2563eb',
  'Revision':'#64748b',
};

/* ---------- tiny helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const bn = n => String(n).replace(/\d/g, d => BN_DIGITS[+d]);
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const pad2 = n => String(n).padStart(2, '0');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const isoOf = d => d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate());
const parseISO = s => { const a = String(s || '').split('-').map(Number); return new Date(a[0], (a[1]||1)-1, a[2]||1); };
const todayISO = () => isoOf(new Date());
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return isoOf(d); };
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / DAY_MS);
const fmtDate = s => { const d = parseISO(s); return bn(d.getDate()) + ' ' + BN_MONTHS[d.getMonth()] + ', ' + bn(d.getFullYear()); };
const fmtShort = s => { const d = parseISO(s); return bn(d.getDate()) + ' ' + BN_MONTHS[d.getMonth()].slice(0, 3); };
const fmtClock = () => { const d = new Date(); return d.toLocaleTimeString('bn-BD', {hour:'2-digit', minute:'2-digit'}); };
const fmtTime = sec => sec < 60 ? bn(sec) + 'সে' : sec < 3600 ? bn(Math.floor(sec/60)) + 'মি' : bn(Math.floor(sec/3600)) + 'ঘ ' + bn(Math.floor((sec%3600)/60)) + 'মি';
const taskClock = sec => {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return bn((h ? h + ':' + pad2(m) : pad2(m)) + ':' + pad2(s));
};
const hms = sec => { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec/3600)) + ':' + pad2(Math.floor(sec/60)%60) + ':' + pad2(sec%60); };
const mmss = sec => { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec/60)) + ':' + pad2(sec%60); };
const colorOf = s => COLORS[s] || '#6366f1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ringStyle = (r, pct) => { const c = 2 * Math.PI * r; return 'stroke-dasharray:' + c.toFixed(2) + ';stroke-dashoffset:' + (c * (1 - clamp(pct,0,100) / 100)).toFixed(2); };

/* ---------- routine model ---------- */
const ROUTINE = SEED.days;
const TOTAL_DAYS = ROUTINE.length;
const ROWS = [];
ROUTINE.forEach(day => {
  day.r.forEach((row, i) => ROWS.push({day:day.d, dayObj:day, i, s:row[0], l:row[1], k:row[2], key:row[3]}));
});
const ROW_BY_KEY = {};
const ROWS_BY_KEY = {};
const ROW_BY_ID = {};
function rowId(row) { return row.day + ':' + row.i; }
ROWS.forEach(r => {
  if (!ROW_BY_KEY[r.key]) ROW_BY_KEY[r.key] = r;
  (ROWS_BY_KEY[r.key] = ROWS_BY_KEY[r.key] || []).push(r);
  ROW_BY_ID[rowId(r)] = r;
});
const ALL_KEYS = Object.keys(SEED.items || {});

function dayObj(n) { return ROUTINE[clamp(+n || 1, 1, TOTAL_DAYS) - 1]; }
function dateForDay(n) { return addDays(state.start, (+n || 1) - 1); }
function currentDayNo() { return clamp(daysBetween(state.start, todayISO()) + 1, 1, TOTAL_DAYS); }
function rowMeta(row) {
  const rid = rowId(row);
  const ro = (state.rowEdits && (state.rowEdits[rid] || state.rowEdits[row.key])) || {};
  const go = (state.edits && state.edits[row.key]) || {};
  return { s: ro.s || go.s || row.s, l: ro.l || go.l || row.l, k: row.k, key: row.key, rid };
}
function metaOf(key) {
  const rows = ROWS_BY_KEY[key] || [];
  if (rows.length) {
    const first = rowMeta(rows[0]);
    if (rows.every(r => { const m = rowMeta(r); return m.s === first.s && m.l === first.l; })) {
      return { s: first.s, l: first.l };
    }
  }
  const base = SEED.items[key] || {s:'অন্যান্য', l:key};
  const o = state.edits[key] || {};
  return { s: o.s || base.s, l: o.l || base.l };
}
function allKeysForMeta(key) { return ROWS_BY_KEY[key] || [ROW_BY_KEY[key]].filter(Boolean); }
function firstRowOf(key) { return ROWS_BY_KEY[key] ? ROWS_BY_KEY[key][0] : null; }

/* ---------- state ---------- */
function blankStages() { const o = {}; STAGE_KEYS.forEach(k => o[k] = false); return o; }
function blankItem() { return {st:blankStages(), t:0, last:null, doneAt:null}; }
function blankState() {
  return {
    v: 2,
    start: SEED.start,
    items: {},
    edits: {},
    rowEdits: {},
    notes: [],
    activity: {},
    focusLog: {},
    focusSessions: 0,
    bookmarks: {},
    cards: [],
    revision: {},
    cardsReviewed: 0,
    settings: {focus:25, short:5, long:15, theme:null, notify:false, dailyGoal:4, examDate:''},
    savedAt: null,
    createdAt: Date.now(),
  };
}
function normalize(raw) {
  const s = blankState();
  if (!raw || typeof raw !== 'object') return s;
  if (raw.start && /^\d{4}-\d{2}-\d{2}$/.test(raw.start)) s.start = raw.start;
  if (raw.items && typeof raw.items === 'object') {
    Object.keys(raw.items).forEach(k => {
      const it = raw.items[k] || {};
      const st = blankStages();
      if (it.st) STAGE_KEYS.forEach(x => st[x] = !!it.st[x]);
      s.items[k] = { st, t: Math.max(0, +it.t || 0), last: it.last || null, doneAt: it.doneAt || null };
    });
  }
  ['edits','rowEdits','activity','focusLog','bookmarks','revision'].forEach(k => {
    if (raw[k] && typeof raw[k] === 'object' && !Array.isArray(raw[k])) s[k] = raw[k];
  });
  if (Array.isArray(raw.notes)) s.notes = raw.notes.filter(n => n && n.text);
  if (Array.isArray(raw.cards)) s.cards = raw.cards.filter(c => c && c.front && c.back);
  s.focusSessions = Math.max(0, +raw.focusSessions || 0);
  s.cardsReviewed = Math.max(0, +raw.cardsReviewed || 0);
  if (raw.settings && typeof raw.settings === 'object') {
    const d = raw.settings;
    s.settings = {
      focus: clamp(+d.focus || 25, 1, 180),
      short: clamp(+d.short || 5, 1, 60),
      long: clamp(+d.long || 15, 1, 60),
      theme: d.theme || null,
      notify: !!d.notify,
      dailyGoal: clamp(+d.dailyGoal || 4, 1, 40),
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(d.examDate || '') ? d.examDate : '',
    };
  }
  s.savedAt = raw.savedAt || null;
  s.createdAt = raw.createdAt || Date.now();
  return s;
}
function loadState() {
  try { return normalize(JSON.parse(localStorage.getItem(APP.key) || 'null')); }
  catch (e) { return blankState(); }
}
let state = loadState();

function itemOf(key) {
  if (!state.items[key]) state.items[key] = blankItem();
  const it = state.items[key];
  if (!it.st) it.st = blankStages();
  return it;
}
function isComplete(key) { const it = itemOf(key); return STAGE_KEYS.every(k => it.st[k]); }
function doneStages(key) { const it = itemOf(key); return STAGE_KEYS.filter(k => it.st[k]).length; }
function statusOf(key) {
  const it = itemOf(key);
  if (STAGE_KEYS.every(k => it.st[k])) return 'done';
  let last = '';
  STAGE_KEYS.forEach(k => { if (it.st[k]) last = k; });
  return last;
}
function allSubjects() {
  const seen = new Set();
  ROWS.forEach(r => seen.add(rowMeta(r).s));
  return Array.from(seen);
}
function topicNumber(label) {
  const m = String(label || '').match(/[0-9০-৯]+/);
  if (!m) return null;
  let n = '';
  for (const ch of m[0]) n += BN_DIGITS.includes(ch) ? String(BN_DIGITS.indexOf(ch)) : ch;
  const v = parseInt(n, 10);
  return Number.isFinite(v) ? v : null;
}
function topicCompare(a, b) {
  const na = topicNumber(a), nb = topicNumber(b);
  if (na != null && nb != null) return na - nb;
  if (na != null) return -1;
  if (nb != null) return 1;
  return 0;
}
function subjectTopicLib() {
  const found = new Map();
  const add = (s, l) => {
    if (!s || !l) return;
    if (!found.has(s)) found.set(s, new Set());
    found.get(s).add(l);
  };
  ROWS.forEach(r => add(r.s, r.l));
  ROWS.forEach(r => { const m = rowMeta(r); add(m.s, m.l); });
  const out = new Map();
  found.forEach((set, s) => out.set(s, Array.from(set).sort(topicCompare)));
  return out;
}
function subjectChoices() {
  const lib = subjectTopicLib();
  const list = Array.from(lib.keys());
  allSubjects().forEach(s => { if (s && !list.includes(s)) list.push(s); });
  return list;
}
function topicsForSubject(subject) {
  const lib = subjectTopicLib();
  return (lib.get(subject) || []).slice();
}

/* ---------- stats ---------- */
function dayStats(day) {
  const total = day.r.length;
  let done = 0, stages = 0;
  day.r.forEach(row => {
    const key = Array.isArray(row) ? row[3] : row.key;
    if (isComplete(key)) done++;
    stages += doneStages(key);
  });
  return { total, done, got: stages, max: total * STAGE_KEYS.length, pct: total ? Math.round(done / total * 100) : 0 };
}
function overall() {
  let done = 0, got = 0, total = 0;
  ALL_KEYS.forEach(key => {
    total += STAGE_KEYS.length;
    const it = itemOf(key);
    STAGE_KEYS.forEach(k => { if (it.st[k]) got++; });
    if (STAGE_KEYS.every(k => it.st[k])) done++;
  });
  return { done, got, total, max: total, pct: total ? Math.round(got / total * 100) : 0, items: ALL_KEYS.length };
}
function topicGroups() {
  const map = new Map();
  ROWS.forEach(row => {
    const m = rowMeta(row);
    const id = row.key + '|' + m.s + '|' + m.l;
    let g = map.get(id);
    if (!g) {
      g = { key:row.key, s:m.s, l:m.l, k:m.k, color:colorOf(m.s), row, rows:0 };
      map.set(id, g);
    }
    g.rows++;
  });
  return Array.from(map.values());
}
function subjectStats() {
  const map = {};
  topicGroups().forEach(g => {
    if (!map[g.s]) map[g.s] = { s:g.s, rows:0, done:0, got:0, max:0, color:colorOf(g.s) };
    const o = map[g.s];
    o.rows++; o.max += STAGE_KEYS.length;
    if (isComplete(g.key)) o.done++;
    o.got += doneStages(g.key);
  });
  return Object.values(map).map(o => { o.pct = o.max ? Math.round(o.got / o.max * 100) : 0; return o; }).sort((a,b) => b.max - a.max);
}
function totalTime() { return Object.keys(state.items).reduce((n,k) => n + (state.items[k].t || 0), 0); }
function bumpActivity(n) { const iso = todayISO(); state.activity[iso] = (state.activity[iso] || 0) + (n || 1); }
function todayTouched() {
  return ROWS.some(r => isComplete(r.key) && itemOf(r.key).doneAt === todayISO()) ||
    Object.keys(state.items).some(k => state.items[k].last === todayISO());
}
function todayDoneCount() {
  const t = todayISO();
  return ALL_KEYS.filter(k => state.items[k] && state.items[k].doneAt === t).length;
}
function streak() {
  let n = 0, iso = todayISO();
  if (!state.activity[iso] && !todayTouched()) iso = addDays(iso, -1);
  while (state.activity[iso] && n < 500) { n++; iso = addDays(iso, -1); }
  return n;
}
function nextActions(day, limit) {
  const out = [], used = new Set();
  revisionDue().slice(0, 2).forEach(rev => {
    if (out.length < limit && !used.has(rev.key)) { out.push({ key:rev.key, rev:true, due:rev.due }); used.add(rev.key); }
  });
  const order = {main:0, revision:1, english:2, bgs:3, islam:4, appendix:5};
  const rows = ROWS.filter(row => row.day === day.d && !isComplete(row.key) && !used.has(row.key))
    .sort((a,b) => (order[a.k] == null ? 9 : order[a.k]) - (order[b.k] == null ? 9 : order[b.k]));
  rows.forEach(row => { if (out.length < limit && !used.has(row.key)) { out.push({ key:row.key, rev:false, row }); used.add(row.key); } });
  return out.slice(0, limit);
}

/* ---------- ui state ---------- */
const ui = {
  tab: 'today',
  day: currentDayNo(),
  q: '',
  filter: 'all',
  subjFilter: 'all',
  cardFilter: 'all',
  cardSubject: 'all',
  open: {},
  focusMode: 'focus',
  focusLeft: state.settings.focus * 60,
  focusRunning: false,
  focusEnd: 0,
  focusTopic: '',
  dndLeft: state.settings.focus * 60,
  dndTotal: state.settings.focus * 60,
  dndRunning: false,
  dndEnd: 0,
  ambientOn: false,
  runKey: null,
  runStart: 0,
  runBase: 0,
  study: null,
  palQ: '',
  palResults: [],
  palSel: 0,
  modal: null,
  viewKey: '',
};

/* ---------- persistence ---------- */
let saveTimer = null;
let dirHandle = null;
let toastTimer = null;
let toastUndo = null;
const IDB_NAME = 'mission-comeback-db';

function idbOpen() {
  return new Promise((res, rej) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv'); };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
async function idbGet(key) {
  try {
    const db = await idbOpen();
    return await new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readonly');
      const r = tx.objectStore('kv').get(key);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  } catch (e) { return null; }
}
async function idbSet(key, val) {
  try {
    const db = await idbOpen();
    return await new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    });
  } catch (e) { return false; }
}
async function idbDel(key) {
  try {
    const db = await idbOpen();
    return await new Promise((res, rej) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').delete(key);
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    });
  } catch (e) { return false; }
}

function saveNow(manual) {
  clearTimeout(saveTimer); saveTimer = null;
  state.savedAt = new Date().toISOString();
  try { localStorage.setItem(APP.key, JSON.stringify(state)); }
  catch (e) { setSaveStatus('error'); toast('সেভ করা যায়নি — স্টোরেজ পূর্ণ হতে পারে'); return; }
  setSaveStatus('saved');
  if (dirHandle) writeFolder().catch(() => setSaveStatus('folder-error'));
  if (manual) toast('সেভ হয়েছে ✓');
  if (window.MC_DEBUG) console.log('[save]', state.savedAt);
}
function saveSoon() {
  setSaveStatus('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveNow(false), 600);
}
function setSaveStatus(mode) {
  const el = $('#saveStatus');
  if (!el) return;
  if (mode === 'saving') { el.innerHTML = '<span class="dot"></span> সেভ হচ্ছে…'; return; }
  if (mode === 'error') { el.innerHTML = '<span class="dot"></span> ⚠️ সেভ ব্যর্থ'; return; }
  if (mode === 'folder-error') { el.innerHTML = '<span class="dot"></span> ⚠️ ফোল্ডারে লেখা যায়নি'; return; }
  const t = state.savedAt ? new Date(state.savedAt).toLocaleTimeString('bn-BD', {hour:'2-digit', minute:'2-digit'}) : '';
  el.innerHTML = '<span class="dot"></span> ' + (t ? 'সেভ হয়েছে ' + bn(t) : 'স্বয়ংক্রিয় সেভ চালু');
}
function renderSaveStatus() {
  setSaveStatus(state.savedAt ? 'saved' : 'idle');
  const fb = $('#folderBtn');
  if (fb) fb.innerHTML = '📁 ' + (dirHandle ? esc(dirHandle.name || 'ফোল্ডার') : 'ফোল্ডার');
}
async function ensurePermission(handle) {
  if (!handle || !handle.queryPermission) return false;
  const opts = {mode:'readwrite'};
  try {
    if (await handle.queryPermission(opts) === 'granted') return true;
    return (await handle.requestPermission(opts)) === 'granted';
  } catch (e) { return false; }
}
async function writeFolder() {
  if (!dirHandle) return false;
  if (!(await ensurePermission(dirHandle))) { setSaveStatus('folder-error'); return false; }
  const fh = await dirHandle.getFileHandle(APP.file, {create:true});
  const w = await fh.createWritable();
  await w.write(new Blob([JSON.stringify(state, null, 2)], {type:'application/json'}));
  await w.close();
  return true;
}
async function restoreFolder() {
  const h = await idbGet('dir');
  if (!h) return;
  try {
    if (h.queryPermission && await h.queryPermission({mode:'readwrite'}) !== 'granted') return;
    dirHandle = h;
    renderSaveStatus();
  } catch (e) { /* পুরোনো হ্যান্ডেল ব্যবহার করা যাচ্ছে না */ }
}
async function pickFolder() {
  if (!window.showDirectoryPicker) { toast('এই ব্রাউজারে ফোল্ডার সাপোর্ট নেই — Export/Import ব্যবহার করো'); return; }
  try {
    const h = await window.showDirectoryPicker({mode:'readwrite'});
    if (!(await ensurePermission(h))) { toast('ফোল্ডারে লেখার অনুমতি দরকার'); return; }
    dirHandle = h;
    await idbSet('dir', h);
    let loaded = false;
    try {
      const fh = await h.getFileHandle(APP.file);
      const f = await fh.getFile();
      if (f.size > 20) {
        const cand = normalize(JSON.parse(await f.text()));
        const candTime = new Date(cand.savedAt || 0).getTime();
        const localTime = new Date(state.savedAt || 0).getTime();
        if (candTime > localTime && confirm('এই ফোল্ডারে আরও নতুন প্রোগ্রেস আছে। সেটা লোড করবে?')) {
          state = cand; ui.day = currentDayNo(); ui.focusLeft = state.settings.focus * 60; loaded = true;
        }
      }
    } catch (e) { /* no file yet */ }
    saveNow(false);
    renderSaveStatus();
    render();
    toast(loaded ? '📂 ফোল্ডার থেকে প্রোগ্রেস লোড হয়েছে ✓' : '📁 ফোল্ডার যুক্ত হয়েছে ✓');
  } catch (e) {
    if (e && e.name !== 'AbortError') toast('ফোল্ডার খোলা যায়নি');
  }
}
async function removeFolder() {
  dirHandle = null;
  await idbDel('dir');
  renderSaveStatus();
  toast('ফোল্ডার সংযোগ বাদ দেওয়া হয়েছে');
}

/* ---------- feedback ---------- */
function toast(msg, undoFn) {
  const el = $('#toast');
  if (!el) return;
  clearTimeout(toastTimer);
  toastUndo = typeof undoFn === 'function' ? undoFn : null;
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (toastUndo ? '<button class="undo" data-act="toastUndo">আনডো</button>' : '');
  el.classList.add('show');
  toastTimer = setTimeout(() => { el.classList.remove('show'); toastUndo = null; }, toastUndo ? 6500 : 3200);
}
function celebrate(n) {
  const root = $('#confetti');
  if (!root || reduced()) return;
  const colors = ['#d9532b','#f0913f','#3e63dd','#16a34a','#c026d3','#d4a017'];
  for (let i = 0; i < (n || 28); i++) {
    const s = document.createElement('i');
    s.style.left = (Math.random() * 100) + '%';
    s.style.background = colors[i % colors.length];
    s.style.setProperty('--dx', (Math.random() * 220 - 110).toFixed(0) + 'px');
    s.style.setProperty('--rot', (Math.random() * 900 - 450).toFixed(0) + 'deg');
    s.style.animationDelay = (Math.random() * .18).toFixed(2) + 's';
    s.style.animationDuration = (.9 + Math.random() * .8).toFixed(2) + 's';
    root.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  }
}
function notify(title, body) {
  if (!state.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification(title, {body, tag:'mission-comeback'}); } catch (e) { /* ignore */ }
}
function chime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    [659.25, 880, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + i * .17);
      g.gain.linearRampToValueAtTime(.13, t0 + i * .17 + .02);
      g.gain.exponentialRampToValueAtTime(.001, t0 + i * .17 + .48);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + i * .17); o.stop(t0 + i * .17 + .55);
    });
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, 1800);
  } catch (e) { /* ignore */ }
}
let ambCtx = null, ambSrc = null, ambGain = null;
function stopAmbient() {
  try { if (ambSrc) ambSrc.stop(); } catch (e) {}
  try { if (ambCtx) ambCtx.close(); } catch (e) {}
  ambSrc = null; ambGain = null; ambCtx = null;
  ui.ambientOn = false;
}
function toggleAmbient() {
  if (ui.ambientOn) { stopAmbient(); render(); toast('🔇 ফোকাস সাউন্ড বন্ধ'); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { toast('এই ব্রাউজারে সাউন্ড সাপোর্ট নেই'); return; }
    const ctx = new AC();
    const sr = ctx.sampleRate || 44100;
    const buf = ctx.createBuffer(1, sr * 2, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + .02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const g = ctx.createGain(); g.gain.value = .05;
    src.connect(g).connect(ctx.destination);
    src.start();
    ambCtx = ctx; ambSrc = src; ambGain = g;
    ui.ambientOn = true;
    render();
    toast('🌧️ ফোকাস সাউন্ড চালু');
  } catch (e) { toast('সাউন্ড চালু করা যায়নি'); }
}

/* ---------- spaced revision ---------- */
function revisionOf(key) {
  if (!isComplete(key)) return null;
  const r = state.revision[key];
  if (r && r.due) return r;
  const it = itemOf(key);
  return {n:0, due:addDays(it.doneAt || it.last || todayISO(), 1)};
}
function ensureRevision(key) {
  if (!isComplete(key)) return;
  if (!state.revision[key]) state.revision[key] = {n:0, due:addDays(todayISO(), 1), created:todayISO()};
}
function revisionDoneCount() {
  return Object.keys(state.revision).reduce((n,k) => n + (+state.revision[k].n || 0), 0);
}
function revisionMastered() {
  return Object.keys(state.revision).filter(k => (+state.revision[k].n || 0) >= 3).length;
}
function markRevision(key) {
  const cur = state.revision[key] || {n:0};
  const n = (+cur.n || 0) + 1;
  const step = REV_STEPS[Math.min(n, REV_STEPS.length - 1)];
  state.revision[key] = {n, done:todayISO(), due:addDays(todayISO(), step), created:cur.created || todayISO()};
  bumpActivity(1);
  saveSoon();
  celebrate(16);
  render();
  toast('🔁 রিভিশন সম্পন্ন — পরের বার ' + bn(step) + ' দিন পর');
}
function revisionDue() {
  const t = todayISO();
  return ALL_KEYS.map(k => ({key:k, info:revisionOf(k)}))
    .filter(x => x.info && x.info.due <= t)
    .sort((a,b) => String(a.info.due).localeCompare(String(b.info.due)));
}
function revisionUpcoming(days) {
  const t = todayISO(), end = addDays(t, days || 7);
  return ALL_KEYS.map(k => ({key:k, info:revisionOf(k)}))
    .filter(x => x.info && x.info.due > t && x.info.due <= end)
    .sort((a,b) => String(a.info.due).localeCompare(String(b.info.due)));
}
function revisionChip(due) {
  const diff = daysBetween(todayISO(), due);
  if (diff < 0) return {cls:'', text:bn(-diff) + ' দিন দেরি'};
  if (diff === 0) return {cls:'today', text:'আজ'};
  if (diff <= 3) return {cls:'soon', text:bn(diff) + ' দিনে'};
  return {cls:'ok', text:bn(diff) + ' দিনে'};
}

/* ---------- flashcards ---------- */
function dueCards(subject) {
  const t = todayISO();
  return state.cards.filter(c => (!subject || subject === 'all' || c.subj === subject) && (c.due || t) <= t)
    .sort((a,b) => String(a.due || '').localeCompare(String(b.due || '')) || (a.box || 0) - (b.box || 0));
}
function cardsOf(subject) {
  return state.cards.filter(c => !subject || subject === 'all' || c.subj === subject);
}
function addCardObj(front, back, subj) {
  const c = {
    id: uid(), front: String(front).trim(), back: String(back).trim(),
    subj: subj || 'সাধারণ', box: 0, due: todayISO(), reps: 0, lapses: 0,
    created: todayISO(), last: null,
  };
  state.cards.unshift(c);
  saveSoon();
  return c;
}
function rateCard(id, rating) {
  const c = state.cards.find(x => x.id === id);
  if (!c) return;
  const today = todayISO();
  c.reps = (+c.reps || 0) + 1;
  c.last = today;
  if (rating === 0) {
    c.lapses = (+c.lapses || 0) + 1;
    c.box = 0;
    c.due = today;
  } else {
    const lvl = clamp((+c.box || 0) + (rating === 1 ? 0 : 1), 0, 5);
    const good = [1,2,4,7,15,30];
    const easy = [2,4,8,15,30,60];
    const hard = [1,1,2,3,5,7];
    c.box = lvl;
    c.due = addDays(today, (rating === 3 ? easy : rating === 2 ? good : hard)[lvl]);
  }
  state.cardsReviewed = (+state.cardsReviewed || 0) + 1;
  bumpActivity(1);
  saveSoon();
}
function cardDueChip(c) {
  const diff = daysBetween(todayISO(), c.due || todayISO());
  if (diff <= 0) return {cls:'today', text:'আজ পড়ো'};
  if (diff <= 3) return {cls:'soon', text:bn(diff) + ' দিনে'};
  return {cls:'ok', text:bn(diff) + ' দিনে'};
}

/* ---------- achievements ---------- */
function achievements() {
  const o = overall(), st = streak();
  const anyDay = ROUTINE.some(d => { const s = dayStats(d); return s.total > 0 && s.done === s.total; });
  return [
    {icon:'🌱', name:'প্রথম পদক্ষেপ', desc:'প্রথম ধাপ টিক দাও', on:o.got > 0},
    {icon:'✅', name:'প্রথম টপিক', desc:'একটি টপিক পুরো শেষ করো', on:o.done > 0},
    {icon:'📅', name:'এক দিন ফুল', desc:'একটি দিনের সব টপিক শেষ', on:anyDay},
    {icon:'🔥', name:'৭ দিনের স্ট্রিক', desc:'টানা ৭ দিন পড়ো', on:st >= 7},
    {icon:'🎯', name:'২৫% পথ', desc:'মোট অগ্রগতি ২৫%', on:o.pct >= 25},
    {icon:'⚡', name:'৫০% পথ', desc:'মোট অগ্রগতি ৫০%', on:o.pct >= 50},
    {icon:'🚀', name:'৭৫% পথ', desc:'মোট অগ্রগতি ৭৫%', on:o.pct >= 75},
    {icon:'🏆', name:'শতভাগ', desc:'পুরো রুটিন শেষ', on:o.pct >= 100},
    {icon:'⏳', name:'১০ ফোকাস সেশন', desc:'১০ বার পোমোডোরো শেষ', on:state.focusSessions >= 10},
    {icon:'🎴', name:'৫০ কার্ড', desc:'৫০ বার ফ্ল্যাশকার্ড রিভিউ', on:state.cardsReviewed >= 50},
    {icon:'🔁', name:'১০ রিভিশন', desc:'১০ বার স্পেসড রিভিশন', on:revisionDoneCount() >= 10},
    {icon:'📝', name:'১০ নোট', desc:'১০টি নোট সংগ্রহ করো', on:state.notes.length >= 10},
  ];
}

/* ---------- theme ---------- */
function applyTheme(mode) {
  const dark = mode ? mode === 'dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  try { localStorage.setItem(APP.themeKey, dark ? 'dark' : 'light'); } catch (e) {}
  const btn = $('[data-act="theme"]');
  if (btn) btn.textContent = dark ? '☀️' : '🌙';
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0d1424' : '#f5f1e7');
}
function toggleTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const next = dark ? 'light' : 'dark';
  applyTheme(next);
  state.settings.theme = next;
  saveSoon();
  toast(next === 'dark' ? '🌙 ডার্ক থিম চালু' : '☀️ লাইট থিম চালু');
}

/* ---------- per-topic stopwatch ---------- */
function elapsedOf(key) {
  const it = itemOf(key);
  return (it.t || 0) + (ui.runKey === key && ui.runStart ? Math.floor((Date.now() - ui.runStart) / 1000) : 0);
}
function toggleTaskTimer(key) {
  if (ui.runKey === key && ui.runStart) { stopTaskTimer(); return; }
  if (ui.runKey) stopTaskTimer(true);
  const it = itemOf(key);
  it.last = todayISO();
  ui.runKey = key;
  ui.runBase = it.t || 0;
  ui.runStart = Date.now();
  saveSoon();
  render();
  toast('⏱️ টাইমার চালু — ' + metaOf(key).s);
}
function stopTaskTimer(silent) {
  if (!ui.runKey) return;
  const key = ui.runKey;
  const total = elapsedOf(key);
  const it = itemOf(key);
  it.t = total;
  it.last = todayISO();
  ui.runKey = null; ui.runStart = 0; ui.runBase = 0;
  saveSoon();
  renderMiniTimer();
  if (!silent) render();
  else toast('⏱️ টাইমার সেভ হয়েছে');
}
function renderMiniTimer() {
  const el = $('#miniTimer');
  if (!el) return;
  if (!ui.runKey) { el.hidden = true; return; }
  el.hidden = false;
  const m = metaOf(ui.runKey);
  const txt = $('#miniTimerText'), time = $('#miniTimerTime');
  if (txt) txt.textContent = m.s + ' • ' + m.l;
  if (time) time.textContent = bn(hms(elapsedOf(ui.runKey)));
}
function tickTasks() {
  if (!ui.runKey) return;
  const el = $('#miniTimerTime');
  if (el) el.textContent = bn(hms(elapsedOf(ui.runKey)));
  $$('[data-time]').forEach(x => {
    if (x.dataset.time === ui.runKey) x.textContent = taskClock(elapsedOf(ui.runKey));
  });
}

/* ---------- pomodoro focus ---------- */
function focusModeSecs(mode) {
  return (mode === 'short' ? state.settings.short : mode === 'long' ? state.settings.long : state.settings.focus) * 60;
}
function focusModeLabel(mode) {
  return mode === 'short' ? 'ছোট বিরতি' : mode === 'long' ? 'বড় বিরতি' : 'ফোকাস';
}
function focusSetMode(mode) {
  if (ui.focusRunning) return;
  ui.focusMode = mode;
  ui.focusLeft = focusModeSecs(mode);
  render();
}
function focusStart() {
  if (ui.focusRunning) {
    ui.focusRunning = false;
    ui.focusEnd = 0;
    render(); renderFocusClock();
    toast('⏸️ টাইমার বিরতিতে');
    return;
  }
  if (ui.focusLeft <= 0) ui.focusLeft = focusModeSecs(ui.focusMode);
  ui.focusRunning = true;
  ui.focusEnd = Date.now() + ui.focusLeft * 1000;
  render(); renderFocusClock();
  toast(ui.focusMode === 'focus' ? '▶️ ফোকাস শুরু — ফোন দূরে রাখো' : '☕ বিরতি শুরু');
}
function focusReset() {
  ui.focusRunning = false; ui.focusEnd = 0;
  ui.focusLeft = focusModeSecs(ui.focusMode);
  render();
}
function focusComplete() {
  ui.focusRunning = false; ui.focusEnd = 0;
  const mode = ui.focusMode;
  if (mode === 'focus') {
    const mins = state.settings.focus;
    const iso = todayISO();
    state.focusLog[iso] = +(state.focusLog[iso] || 0) + mins;
    state.focusSessions = (+state.focusSessions || 0) + 1;
    if (ui.focusTopic) {
      const it = itemOf(ui.focusTopic);
      it.t = (it.t || 0) + mins * 60;
      it.last = iso;
    }
    bumpActivity(1);
    saveSoon();
    celebrate(44); chime();
    notify('ফোকাস সেশন শেষ! 🎉', bn(mins) + ' মিনিট একাগ্রতা যোগ হয়েছে। এখন একটু বিরতি নাও।');
    ui.focusMode = state.focusSessions % 4 === 0 ? 'long' : 'short';
    ui.focusLeft = focusModeSecs(ui.focusMode);
    toast('🎉 ' + bn(mins) + ' মিনিট ফোকাস শেষ — বিরতি নাও');
  } else {
    chime();
    notify('বিরতি শেষ ☕', 'আবার ফোকাস শুরু করার সময়।');
    ui.focusMode = 'focus';
    ui.focusLeft = focusModeSecs('focus');
    toast('☕ বিরতি শেষ — আবার শুরু করো');
  }
  render();
}
function focusTick() {
  if (!ui.focusRunning) return;
  ui.focusLeft = Math.max(0, Math.round((ui.focusEnd - Date.now()) / 1000));
  renderFocusClock();
  if (ui.focusLeft <= 0) focusComplete();
}
function renderFocusClock() {
  const clock = $('#focusClock');
  if (clock) clock.textContent = mmss(ui.focusLeft);
  const lbl = $('#focusModeLabel');
  if (lbl) lbl.textContent = focusModeLabel(ui.focusMode);
  const btn = $('#focusToggle');
  if (btn) btn.innerHTML = ui.focusRunning ? '⏸ বিরতি' : '▶ শুরু';
  const ring = $('#focusRingFill');
  if (ring) {
    const total = focusModeSecs(ui.focusMode);
    const pct = total ? (1 - ui.focusLeft / total) * 100 : 0;
    ring.setAttribute('style', ringStyle(46, pct));
  }
}
function startFocusFor(key) {
  closeDnd();
  ui.focusTopic = key;
  ui.tab = 'focus';
  ui.focusMode = 'focus';
  ui.focusLeft = state.settings.focus * 60;
  ui.focusRunning = true;
  ui.focusEnd = Date.now() + ui.focusLeft * 1000;
  render();
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
  toast('▶️ ফোকাস শুরু — ' + metaOf(key).l);
}

/* ---------- DND full screen ---------- */
function openDnd() {
  if (ui.runKey) stopTaskTimer(true);
  if (ui.dndLeft <= 0) { ui.dndLeft = state.settings.focus * 60; ui.dndTotal = ui.dndLeft; }
  const ov = $('#dnd');
  if (!ov) return;
  ov.hidden = false;
  const presets = $('#dndPresets');
  if (presets && !presets.dataset.built) {
    presets.innerHTML = [15,25,50,90].map(m => '<button class="btn small ghost" data-act="dndPreset" data-m="' + m + '">' + bn(m) + ' মি</button>').join('');
    presets.dataset.built = '1';
  }
  dndUpdate();
  syncBodyLock();
}
function closeDnd() {
  const ov = $('#dnd');
  if (ov) ov.hidden = true;
  syncBodyLock();
}
function dndStart() {
  if (ui.dndRunning) {
    ui.dndRunning = false; ui.dndEnd = 0; dndUpdate();
    toast('⏸️ DND টাইমার বিরতিতে');
    return;
  }
  if (ui.dndLeft <= 0) { ui.dndLeft = state.settings.focus * 60; ui.dndTotal = ui.dndLeft; }
  ui.dndRunning = true;
  ui.dndEnd = Date.now() + ui.dndLeft * 1000;
  dndUpdate();
}
function dndReset() {
  ui.dndRunning = false; ui.dndEnd = 0;
  ui.dndLeft = state.settings.focus * 60;
  ui.dndTotal = ui.dndLeft;
  dndUpdate();
}
function dndPreset(m) {
  ui.dndRunning = false; ui.dndEnd = 0;
  ui.dndLeft = (+m || 25) * 60;
  ui.dndTotal = ui.dndLeft;
  dndUpdate();
  toast('⏱️ ' + bn(+m || 25) + ' মিনিট সেট হয়েছে');
}
function dndComplete() {
  ui.dndRunning = false; ui.dndEnd = 0;
  const spent = Math.max(1, Math.round((ui.dndTotal || state.settings.focus * 60) / 60));
  const iso = todayISO();
  state.focusLog[iso] = +(state.focusLog[iso] || 0) + spent;
  state.focusSessions = (+state.focusSessions || 0) + 1;
  if (ui.focusTopic) {
    const it = itemOf(ui.focusTopic);
    it.t = (it.t || 0) + spent * 60;
    it.last = iso;
  }
  bumpActivity(1);
  saveSoon();
  chime(); celebrate(40);
  notify('DND সেশন শেষ 🎉', bn(spent) + ' মিনিট যোগ হয়েছে।');
  ui.dndLeft = ui.dndTotal || state.settings.focus * 60;
  dndUpdate();
  toast('🎉 DND সেশন শেষ — ' + bn(spent) + ' মিনিট যোগ');
}
function dndTick() {
  if (!ui.dndRunning) return;
  ui.dndLeft = Math.max(0, Math.round((ui.dndEnd - Date.now()) / 1000));
  dndUpdate();
  if (ui.dndLeft <= 0) dndComplete();
}
function dndUpdate() {
  const clock = $('#dndClock');
  if (clock) clock.textContent = mmss(ui.dndLeft);
  const tog = $('#dndToggle');
  if (tog) tog.innerHTML = ui.dndRunning ? '⏸ বিরতি' : '▶ শুরু করো';
  const topic = $('#dndTopic');
  if (topic) topic.innerHTML = ui.focusTopic
    ? '🎯 ' + esc(metaOf(ui.focusTopic).l) + ' <span class="small">(' + esc(metaOf(ui.focusTopic).s) + ')</span>'
    : 'এখন শুধু একটা টপিক — ফোন উল্টো রাখো';
  const q = $('#dndQuote');
  if (q) q.textContent = QUOTES[Math.abs(daysBetween(state.start, todayISO())) % QUOTES.length];
  const now = $('#dndNow');
  if (now) now.textContent = '🕐 ' + fmtClock() + ' • ' + BN_DAYS[new Date().getDay()];
  const mins = Math.round((ui.dndTotal || ui.dndLeft) / 60);
  $$('#dndPresets [data-act="dndPreset"]').forEach(b => b.classList.toggle('on', +b.dataset.m === mins));
}

/* ---------- body lock ---------- */
function syncBodyLock() {
  const locked = !$('#dnd')?.hidden || !$('#cardOverlay')?.hidden ||
    !!($('#paletteRoot') && $('#paletteRoot').children.length) ||
    !!($('#moreRoot') && $('#moreRoot').children.length) ||
    !!ui.modal;
  document.body.style.overflow = locked ? 'hidden' : '';
}

/* ---------- edit modal / shortcuts ---------- */
function openEdit(key, rowKey) {
  const row = rowKey ? ROW_BY_ID[rowKey] : null;
  const base = row ? rowMeta(row) : metaOf(key);
  ui.modal = {type:'edit', key, rowKey: row ? rowKey : null, scope: row ? 'one' : 'all', draftS:base.s, draftL:base.l};
  renderModal();
  syncBodyLock();
}
function editRowsFor(key, rowKey) {
  const rows = (ROWS_BY_KEY[key] || []).slice();
  const row = rowKey ? ROW_BY_ID[rowKey] : null;
  if (row && !rows.some(r => rowId(r) === rowId(row))) rows.push(row);
  return rows;
}
function uniqueDaysOf(rows) {
  return Array.from(new Set(rows.map(r => r.day))).sort((a, b) => a - b);
}
function editScopeInfo() {
  const m = ui.modal;
  const rows = editRowsFor(m.key, m.rowKey);
  const days = uniqueDaysOf(rows);
  const row = m.rowKey ? ROW_BY_ID[m.rowKey] : null;
  const overridden = rows.filter(r => (state.rowEdits[rowId(r)] || state.rowEdits[m.key]));
  return {rows, days, row, day: row ? row.day : ui.day, overridden, global: !!(state.edits[m.key])};
}
function scopeDayList(days) {
  const list = days.slice(0, 6).map(d => 'দিন ' + bn(d));
  if (days.length > 6) list.push('+' + bn(days.length - 6) + ' আরও');
  return list.join(' · ');
}
function closeModal() {
  ui.modal = null;
  const root = $('#modalRoot');
  if (root) root.innerHTML = '';
  syncBodyLock();
}
function openShortcuts() {
  ui.modal = {type:'shortcuts'};
  renderModal();
  syncBodyLock();
}
function renderModal() {
  const root = $('#modalRoot');
  if (!root) return;
  if (!ui.modal) { root.innerHTML = ''; return; }
  if (ui.modal.type === 'shortcuts') {
    const rows = [
      ['Ctrl / ⌘ + K', 'দ্রুত কমান্ড প্যালেট'],
      ['?', 'শর্টকাট তালিকা'],
      ['← / →', 'আগের / পরের দিন'],
      ['Esc', 'খোলা উইন্ডো বন্ধ'],
      ['F', 'ফোকাস ট্যাব'],
      ['C', 'ফ্ল্যাশকার্ড ট্যাব'],
      ['N', 'নোট ট্যাব'],
      ['T', 'আজকের ট্যাব'],
      ['D', 'DND মোড'],
    ];
    root.innerHTML = '<div class="modalWrap" data-mact="backdrop"><div class="modal">' +
      '<h3>⌨️ কীবোর্ড শর্টকাট</h3>' +
      rows.map(r => '<div class="setrow"><div><b>' + esc(r[1]) + '</b></div><span class="kbd">' + esc(r[0]) + '</span></div>').join('') +
      '<div class="actions"><button class="btn primary" data-mact="close">বুঝেছি</button></div></div></div>';
    return;
  }
  const m = {s:ui.modal.draftS || '', l:ui.modal.draftL || ''};
  const si = editScopeInfo();
  const canOne = !!ui.modal.rowKey;
  const oneOn = canOne && ui.modal.scope !== 'all';
  const allOn = !oneOn;
  const overrideDays = uniqueDaysOf(si.overridden).length;
  const otherDays = Math.max(0, si.days.length - 1);
  const subjects = subjectChoices();
  if (m.s && !subjects.includes(m.s)) subjects.unshift(m.s);
  const topics = topicsForSubject(m.s);
  if (m.l && !topics.includes(m.l)) topics.unshift(m.l);
  const oneDesc = canOne
    ? (otherDays ? 'শুধু দিন ' + bn(si.day) + ' · বাকি ' + bn(otherDays) + ' দিন অপরিবর্তিত' : 'শুধু দিন ' + bn(si.day) + '-এর টাস্ক বদলাবে')
    : 'আগে টাস্ক কার্ড থেকে এডিট করো';
  const allDesc = si.days.length > 1
    ? 'এই টপিক ' + bn(si.days.length) + ' দিনে আছে — সবগুলোতে একই হবে'
    : (si.days.length ? 'এই টপিক শুধু এই দিনেই আছে' : 'কোনো দিন পাওয়া যায়নি');
  let preview;
  if (allOn) {
    preview = '<b>প্রভাব:</b> ' + (si.days.length ? scopeDayList(si.days) : 'কোনো দিন পাওয়া যায়নি') + '। ' +
      (si.days.length > 1 ? 'সব জায়গায় একই বিষয় ও টপিক সেভ হবে।' : 'এই দিনেই সেভ হবে।');
    if (overrideDays) preview += ' <span class="warnTxt">⚠️ ' + bn(overrideDays) + ' দিনের আলাদা এডিট মুছে যাবে।</span>';
  } else {
    preview = '<b>প্রভাব:</b> শুধু দিন ' + bn(si.day) + '। ' +
      (otherDays ? 'বাকি ' + bn(otherDays) + ' দিন অপরিবর্তিত থাকবে।' : '');
    if (si.global && otherDays) preview += ' বাকি দিনে আগের “সব দিন” এডিটই থাকবে।';
  }
  root.innerHTML = '<div class="modalWrap" data-mact="backdrop"><div class="modal">' +
    '<h3>✏️ টপিক এডিট</h3>' +
    '<div class="field"><label>বিষয়</label><select id="editSubject">' +
      subjects.map(s => '<option value="' + esc(s) + '"' + (s === m.s ? ' selected' : '') + '>' + esc(s) + '</option>').join('') +
    '</select></div>' +
    '<div class="field"><label>টপিক / অধ্যায় <span class="small">(' + bn(topics.length) + 'টি)</span></label><select id="editTopic">' +
      (topics.length ? topics.map(l => '<option value="' + esc(l) + '"' + (l === m.l ? ' selected' : '') + '>' + esc(l) + '</option>').join('') : '<option value="">কোনো টপিক পাওয়া যায়নি</option>') +
    '</select></div>' +
    '<p class="mhint">বিষয় বাছলে নিচে সেই বিষয়ের সব টপিক সিরিয়ালে আসবে।</p>' +
    '<div class="scopeLabel">কোথায় বদলাবে?</div>' +
    '<div class="scope">' +
      '<button type="button" class="scopeopt ' + (oneOn ? 'on' : '') + '" data-mact="scope" data-scope="one" aria-pressed="' + oneOn + '" ' + (canOne ? '' : 'disabled') + '>' +
        '<span class="soico">📅</span><span class="sobody"><b>শুধু এই দিন</b><small>' + esc(oneDesc) + '</small></span><span class="sobadge">১ দিন</span>' +
      '</button>' +
      '<button type="button" class="scopeopt ' + (allOn ? 'on' : '') + '" data-mact="scope" data-scope="all" aria-pressed="' + allOn + '">' +
        '<span class="soico">🗂️</span><span class="sobody"><b>সব দিন</b><small>' + esc(allDesc) + '</small></span><span class="sobadge">' + bn(si.days.length) + ' দিন</span>' +
      '</button>' +
    '</div>' +
    '<div class="scopePreview' + (allOn && overrideDays ? ' warn' : '') + '">' + preview + '</div>' +
    '<div class="actions"><button class="btn" data-mact="close">বাতিল</button><button class="btn primary" data-mact="saveEdit">সেভ</button></div>' +
  '</div></div>';
}
function saveEditModal() {
  if (!ui.modal || ui.modal.type !== 'edit') return;
  const s = ($('#editSubject')?.value || '').trim();
  const l = ($('#editTopic')?.value || '').trim();
  if (!s || !l) { toast('বিষয় ও টপিক দুটোই লিখতে হবে'); return; }
  const beforeEdits = JSON.parse(JSON.stringify(state.edits || {}));
  const beforeRowEdits = JSON.parse(JSON.stringify(state.rowEdits || {}));
  const si = editScopeInfo();
  const one = ui.modal.scope !== 'all' && !!ui.modal.rowKey;
  if (one) {
    state.rowEdits[ui.modal.rowKey] = {s, l};
  } else {
    Object.keys(state.rowEdits).forEach(k => {
      const row = ROW_BY_ID[k];
      if (k === ui.modal.key || (row && row.key === ui.modal.key)) delete state.rowEdits[k];
    });
    state.edits[ui.modal.key] = {s, l};
  }
  saveSoon();
  closeModal();
  render();
  const msg = one
    ? '✏️ দিন ' + bn(si.day) + ' আপডেট হয়েছে'
    : (si.days.length > 1 ? '✏️ ' + bn(si.days.length) + ' দিনে আপডেট হয়েছে' : '✏️ আপডেট হয়েছে');
  toast(msg, () => {
    state.edits = beforeEdits;
    state.rowEdits = beforeRowEdits;
    saveSoon();
    render();
    toast('↩️ আগের অবস্থায় ফিরে গেছে');
  });
}

/* ---------- flashcard study overlay ---------- */
function openCardStudy(subject, all) {
  if (!state.cards.length) { toast('আগে একটি কার্ড তৈরি করো'); return; }
  const subj = subject || ui.cardSubject || 'all';
  const list = all ? cardsOf(subj) : dueCards(subj);
  if (!list.length) { toast('এখন পড়ার মতো কার্ড নেই — নতুন কার্ড বানাও'); return; }
  ui.study = {queue:list.map(c => c.id), idx:0, flipped:false, done:0, all:!!all, subject:subj};
  renderCardOverlay();
  syncBodyLock();
}
function closeCardStudy() {
  ui.study = null;
  const ov = $('#cardOverlay');
  if (ov) { ov.hidden = true; ov.innerHTML = ''; }
  syncBodyLock();
  render();
}
function renderCardOverlay() {
  const ov = $('#cardOverlay');
  if (!ov) return;
  if (!ui.study) { ov.hidden = true; ov.innerHTML = ''; return; }
  ov.hidden = false;
  const st = ui.study, total = st.queue.length;
  if (st.idx >= total) {
    ov.innerHTML = '<div class="fcWrap"><div class="fcEmpty">' +
      '<div style="font-size:48px">🎉</div><h3>সব কার্ড দেখা শেষ!</h3>' +
      '<p class="small">' + bn(st.done) + 'টি কার্ড রিভিউ করেছ। পুনরাবৃত্তিই মনে রাখার চাবি।</p>' +
      '<div class="actions" style="justify-content:center"><button class="btn primary" data-cact="restart">↺ আবার</button><button class="btn" data-cact="close">বন্ধ করো</button></div>' +
      '</div></div>';
    return;
  }
  const c = state.cards.find(x => x.id === st.queue[st.idx]);
  if (!c) { st.idx++; renderCardOverlay(); return; }
  const pct = Math.round(st.idx / total * 100);
  ov.innerHTML = '<div class="fcWrap">' +
    '<div class="fcTop"><span class="small" style="color:' + colorOf(c.subj) + '">' + esc(c.subj) + '</span>' +
      '<div class="fcbar"><i style="width:' + pct + '%"></i></div>' +
      '<span class="small">' + bn(st.idx + 1) + ' / ' + bn(total) + '</span>' +
      '<button class="fcclose" data-cact="close" aria-label="বন্ধ">✕</button></div>' +
    '<div class="fcCard' + (st.flipped ? ' flip' : '') + '" data-cact="flip">' +
      '<div class="fcInner">' +
        '<div class="fcFace fcFront"><span class="fcsubject">' + esc(c.subj) + '</span><span class="fclabel">প্রশ্ন</span><div class="fctext">' + esc(c.front) + '</div><span class="fchint">কার্ডে ট্যাপ করে উত্তর দেখো</span></div>' +
        '<div class="fcFace fcBack"><span class="fcsubject">' + esc(c.subj) + '</span><span class="fclabel">উত্তর</span><div class="fctext">' + esc(c.back) + '</div><span class="fchint">' + esc(c.front) + '</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="fcControls">' + (!st.flipped
      ? '<button class="btn primary flipbtn" data-cact="flip">👀 উত্তর দেখাও</button>'
      : '<button class="btn again" data-cact="rate" data-r="0">আবার</button>' +
        '<button class="btn hard" data-cact="rate" data-r="1">কঠিন</button>' +
        '<button class="btn good" data-cact="rate" data-r="2">ভালো</button>' +
        '<button class="btn easy" data-cact="rate" data-r="3">সহজ</button>') +
    '</div>' +
  '</div>';
}

/* ---------- shared html ---------- */
function statusLabel(key) {
  const s = statusOf(key);
  return {done:'শেষ ✓', read:'পড়া', basic:'Basic', cq:'CQ', mcq:'MCQ', sq:'SQ'}[s] || 'শুরু করো';
}
function taskHTML(row, opts) {
  const m = rowMeta(row);
  const key = row.key;
  const it = itemOf(key);
  const complete = STAGE_KEYS.every(k => it.st[k]);
  const st = statusOf(key);
  const book = !!state.bookmarks[key];
  const color = colorOf(m.s);
  const running = ui.runKey === key;
  const kind = m.k === 'main' ? 'MAIN' : m.k === 'revision' ? 'রিভিশন' : 'EXTRA';
  const kindCls = m.k === 'main' ? 'main' : 'rev';
  const showEdit = !opts || opts.edit !== false;
  return '<article class="task' + (complete ? ' doneCard' : '') + '" style="--c:' + color + '">' +
    '<div class="thead">' +
      '<span class="badge" style="background:' + color + '1f;color:' + color + '">' + esc(m.s) + '</span>' +
      '<span class="kindtag ' + kindCls + '">' + kind + '</span>' +
      '<span class="status ' + (st || 'read') + '">' + statusLabel(key) + '</span>' +
      '<button class="star' + (book ? ' on' : '') + '" data-act="star" data-key="' + esc(key) + '" title="সংগ্রহে রাখো" aria-label="সংগ্রহে রাখো">' + (book ? '★' : '☆') + '</button>' +
    '</div>' +
    '<h4>' + esc(m.l) + '</h4>' +
    '<div class="stages">' + STAGES.map(s => {
      const on = !!it.st[s[0]];
      return '<button class="stage' + (on ? ' on' : '') + '" data-act="stage" data-key="' + esc(key) + '" data-stage="' + s[0] + '" aria-pressed="' + on + '">' +
        '<span class="box">' + (on ? '✓' : STAGE_ICON[s[0]]) + '</span><span>' + esc(s[1]) + '</span></button>';
    }).join('') + '</div>' +
    '<div class="taskfoot">' +
      '<button class="tbtn' + (running ? ' run' : '') + '" data-act="taskTimer" data-key="' + esc(key) + '">' + (running ? '⏸ থামাও' : '▶ টাইমার') + '</button>' +
      '<span class="topicClock' + (running ? ' on' : '') + '" title="' + (running ? 'টাইমার চলছে' : 'এই টপিকে মোট সময়') + '">' +
        '<i class="cdot" aria-hidden="true"></i>' +
        '<span class="clabel">' + (running ? 'চলছে' : 'সময়') + '</span>' +
        '<b class="ctime" data-time="' + esc(key) + '">' + taskClock(elapsedOf(key)) + '</b>' +
      '</span>' +
      '<span class="spacer"></span>' +
      (showEdit ? '<button class="tbtn" data-act="edit" data-key="' + esc(key) + '" data-row="' + esc(rowId(row)) + '" title="এডিট">✏️</button>' : '') +
      '<span class="miniCount">' + bn(doneStages(key)) + '/৫</span>' +
    '</div>' +
  '</article>';
}
function filterChipsHTML(extra) {
  const items = [['all','সব'],['todo','বাকি'],['done','শেষ'],['star','⭐ সংগ্রহ']];
  return '<div class="chips">' + items.map(x =>
    '<button class="chip' + (ui.filter === x[0] ? ' on' : '') + '" data-filter="' + x[0] + '">' + x[1] + '</button>'
  ).join('') + (extra || '') + '</div>';
}
function matchFilter(key) {
  if (ui.filter === 'todo') return !isComplete(key);
  if (ui.filter === 'done') return isComplete(key);
  if (ui.filter === 'star') return !!state.bookmarks[key];
  return true;
}
function ringSVG(r, pct, view) {
  return '<svg viewBox="0 0 ' + view + ' ' + view + '">' +
    '<circle class="track" cx="' + view/2 + '" cy="' + view/2 + '" r="' + r + '" fill="none" stroke-width="' + (view > 100 ? 7 : 6) + '"></circle>' +
    '<circle class="fill" cx="' + view/2 + '" cy="' + view/2 + '" r="' + r + '" fill="none" stroke-width="' + (view > 100 ? 8 : 7) + '" style="' + ringStyle(r, pct) + '"></circle>' +
  '</svg>';
}
function emptyHTML(icon, title, sub) {
  return '<div style="text-align:center;padding:26px 12px"><div style="font-size:38px">' + icon + '</div>' +
    '<b style="display:block;margin-top:6px">' + title + '</b><p class="small" style="margin:6px 0 0">' + (sub || '') + '</p></div>';
}

/* ---------- chrome ---------- */
function renderChrome() {
  const o = overall();
  const sub = $('#subtitle');
  if (sub) sub.textContent = APP.subtitle;
  const clock = $('#clock');
  if (clock) clock.textContent = fmtClock();
  const ps = $('#pillStreak');
  if (ps) ps.innerHTML = '🔥 <b>' + bn(streak()) + '</b>';
  const pp = $('#pillPct');
  if (pp) pp.innerHTML = '🎯 <b>' + bn(o.pct) + '%</b>';
  const pd = $('#pillDay');
  if (pd) pd.textContent = 'Day ' + bn(ui.day) + ' / ' + bn(TOTAL_DAYS);
  $$('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  $$('#bottomnav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  const more = $('#bottomnav [data-act="more"]');
  if (more) more.classList.toggle('on', !['today','routine','subjects','cards'].includes(ui.tab));
  renderSaveStatus();
  renderMiniTimer();
  document.title = APP.title + ' — Day ' + bn(ui.day);
}
function render() {
  renderChrome();
  const el = $('#view');
  if (!el) return;
  const key = ui.tab + '|' + ui.day + '|' + ui.filter + '|' + ui.subjFilter + '|' + ui.cardFilter;
  el.innerHTML = viewHTML();
  if (key !== ui.viewKey) {
    ui.viewKey = key;
    el.classList.remove('viewin');
    void el.offsetWidth;
    el.classList.add('viewin');
  }
}
function viewHTML() {
  if (ui.tab === 'routine') return routineHTML();
  if (ui.tab === 'subjects') return subjectsHTML();
  if (ui.tab === 'cards') return cardsHTML();
  if (ui.tab === 'focus') return focusHTML();
  if (ui.tab === 'revision') return revisionHTML();
  if (ui.tab === 'stats') return statsHTML();
  if (ui.tab === 'notes') return notesHTML();
  if (ui.tab === 'settings') return settingsHTML();
  return todayHTML();
}

/* ---------- today ---------- */
function heroHTML(day) {
  const st = dayStats(day);
  const date = dateForDay(day.d);
  const isToday = date === todayISO();
  const left = Math.max(0, daysBetween(todayISO(), dateForDay(TOTAL_DAYS)));
  const exam = state.settings.examDate ? Math.max(0, daysBetween(todayISO(), state.settings.examDate)) : null;
  const o = overall();
  const quote = QUOTES[Math.abs(daysBetween(state.start, date)) % QUOTES.length].replace(/[“”]/g, '');
  return '<section class="hero">' +
    '<div style="flex:1 1 240px;min-width:0">' +
      '<div class="kicker">' + (isToday ? '📍 আজকের মিশন' : '📅 ' + BN_DAYS[parseISO(date).getDay()]) + ' • ' + fmtDate(date) + '</div>' +
      '<h2 class="dayno">Day ' + bn(day.d) + ' <small>/ ' + bn(TOTAL_DAYS) + '</small></h2>' +
      '<p class="date">' + bn(st.total) + 'টি টপিক • ' + bn(st.done) + 'টি শেষ • ' + bn(st.max - st.got) + 'টি ধাপ বাকি' +
        (exam != null ? ' • 🎯 পরীক্ষা ' + bn(exam) + ' দিন পর' : '') + '</p>' +
      '<div class="tagrow">' +
        '<span class="htag' + (isToday ? ' today' : '') + '">⚡ এই দিন ' + bn(st.pct) + '%</span>' +
        '<span class="htag">📈 মোট ' + bn(o.pct) + '%</span>' +
        '<span class="htag' + (day.rv ? ' rev' : '') + '">' + (day.rv ? '🔁 রিভিশন দিন' : '➕ ' + bn(left) + ' দিন বাকি') + '</span>' +
      '</div>' +
      '<div class="motiv">💬 <span>“' + esc(quote) + '”</span></div>' +
    '</div>' +
    '<div class="ring" role="img" aria-label="এই দিনের অগ্রগতি ' + st.pct + '%">' + ringSVG(52, st.pct, 120) +
      '<div class="ringlabel"><b>' + bn(st.got) + '/' + bn(st.max) + '</b><span>' + bn(st.pct) + '% ধাপ</span></div></div>' +
  '</section>';
}
function weekStripHTML() {
  const date = dateForDay(ui.day);
  const dow = parseISO(date).getDay();
  const start = addDays(date, -dow);
  let cells = '';
  for (let i = 0; i < 7; i++) {
    const iso = addDays(start, i);
    const n = daysBetween(state.start, iso) + 1;
    if (n < 1 || n > TOTAL_DAYS) {
      cells += '<div class="wday" style="opacity:.25"><span class="wd">' + BN_DAYS_SHORT[i] + '</span><span class="wn">—</span><span class="wp"><i style="width:0"></i></span></div>';
      continue;
    }
    const d = dayObj(n), s = dayStats(d);
    const isToday = iso === todayISO();
    cells += '<button class="wday' + (n === ui.day ? ' on' : '') + (isToday ? ' today' : '') + '" data-act="goday" data-d="' + n + '" title="Day ' + n + ' • ' + s.pct + '%">' +
      '<span class="wd">' + BN_DAYS_SHORT[i] + '</span><span class="wn">' + bn(parseISO(iso).getDate()) + '</span>' +
      '<span class="wp"><i style="width:' + s.pct + '%"></i></span></button>';
  }
  return '<div class="week">' + cells + '</div>';
}
function goalCardHTML() {
  const done = todayDoneCount();
  const goal = Math.max(1, +state.settings.dailyGoal || 4);
  const pct = clamp(Math.round(done / goal * 100), 0, 100);
  return '<section class="card" style="padding:14px 16px">' +
    '<div class="goal">' +
      '<div class="gring">' + ringSVG(27, pct, 64) + '<b>' + bn(done) + '</b></div>' +
      '<div class="gbody">' +
        '<div class="spread"><b>আজকের লক্ষ্য</b><span class="small">' + bn(done) + ' / ' + bn(goal) + ' টপিক</span></div>' +
        '<div class="bar mt8"><i style="width:' + pct + '%"></i></div>' +
        '<p class="small" style="margin:7px 0 0">' + (done >= goal ? '🎉 আজকের লক্ষ্য পূরণ! আরও এগিয়ে যাও।' : 'আরও ' + bn(goal - done) + 'টি টপিক শেষ করলেই আজকের লক্ষ্য পূরণ হবে।') + '</p>' +
      '</div>' +
      '<button class="btn small ghost" data-act="settings" title="লক্ষ্য বদলাও">⚙️</button>' +
    '</div>' +
  '</section>';
}
function planCardHTML(day) {
  const acts = nextActions(day, 4);
  const dueN = revisionDue().length;
  return '<section class="card">' +
    '<div class="spread"><h3 style="margin:0">🎯 এখন যা করবে</h3><span class="small">' + (dueN ? '🔁 ' + bn(dueN) + 'টি রিভিশন বাকি' : 'রুটিন অনুযায়ী') + '</span></div>' +
    '<div class="plan mt8">' + (acts.length ? acts.map((a, i) => {
      const row = a.row || firstRowOf(a.key);
      const m = row ? rowMeta(row) : metaOf(a.key);
      const color = colorOf(m.s);
      const kind = m.k || 'main';
      return '<div class="planrow' + (a.rev ? ' rev' : '') + '">' +
        '<span class="pnum">' + bn(i + 1) + '</span>' +
        '<div class="pbody">' +
          '<div class="pmeta"><span class="badge" style="background:' + color + '1f;color:' + color + '">' + esc(m.s) + '</span>' +
            (a.rev ? '<span class="why">রিভিশন</span>' : '<span class="why">' + (kind === 'main' ? 'MAIN' : 'EXTRA') + '</span>') +
            '<span class="duechip ' + (a.rev ? '' : 'ok') + '">' + (a.rev ? revisionChip(a.due).text : 'আজ') + '</span></div>' +
          '<div class="ptopic">' + esc(m.l) + '</div>' +
        '</div>' +
        '<button class="btn primary small pgo" data-act="startTopic" data-key="' + esc(a.key) + '">▶ শুরু</button>' +
      '</div>';
    }).join('') : emptyHTML('🎉','আজকের সব টপিক শেষ!','এখন রিভিশন বা ফ্ল্যাশকার্ড দিয়ে পড়া পাকা করো।')) + '</div>' +
  '</section>';
}
function todayHTML() {
  const day = dayObj(ui.day);
  const st = dayStats(day);
  const dayRows = ROWS.filter(r => r.day === day.d);
  const subs = [];
  dayRows.forEach(row => {
    const m = rowMeta(row);
    let o = subs.find(x => x.s === m.s);
    if (!o) { o = {s:m.s, total:0, done:0, color:colorOf(m.s)}; subs.push(o); }
    o.total++; if (isComplete(row.key)) o.done++;
  });
  const focusMin = +(state.focusLog[todayISO()] || 0);
  const tiles = '<div class="tiles mt12">' +
    '<div class="tile"><div class="tico">✅</div><div class="tbody"><b>' + (todayTouched() ? 'হয়েছে' : '—') + '</b><span>আজ ছোঁয়া</span></div></div>' +
    '<div class="tile"><div class="tico">🧩</div><div class="tbody"><b>' + bn(st.got) + ' / ' + bn(st.max) + '</b><span>ধাপ সম্পন্ন</span></div></div>' +
    '<div class="tile"><div class="tico">🔥</div><div class="tbody"><b>' + bn(streak()) + ' দিন</b><span>টানা স্ট্রিক</span></div></div>' +
    '<div class="tile"><div class="tico">⏳</div><div class="tbody"><b>' + bn(focusMin) + ' মিনিট</b><span>আজ ফোকাস</span></div></div>' +
  '</div>';
  const strip = '<div class="strip mt12">' + subs.map(s => {
    const pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    return '<div class="schip" style="--c:' + s.color + '">' +
      '<div class="srow"><span class="sdot" style="background:' + s.color + '"></span><span>' + esc(s.s) + '</span></div>' +
      '<div class="scount">' + bn(s.done) + '/' + bn(s.total) + ' • ' + bn(pct) + '%</div>' +
      '<div class="sbar"><i style="width:' + pct + '%;background:' + s.color + '"></i></div></div>';
  }).join('') + '</div>';
  const groups = [['main','📘 MAIN — মূল পড়া'],['revision','🔁 রিভিশন'],['extra','✨ EXTRA — বাড়তি']];
  let groupHTML = '';
  groups.forEach(g => {
    const rows = dayRows.filter(row => {
      const k = rowMeta(row).k;
      const bucket = k === 'main' ? 'main' : k === 'revision' ? 'revision' : 'extra';
      return bucket === g[0] && matchFilter(row.key);
    });
    if (!rows.length) return;
    groupHTML += '<div class="mt16"><div class="spread"><h3 style="margin:0;font-size:16px">' + g[1] + '</h3><span class="small">' + bn(rows.length) + ' টপিক</span></div>' +
      '<div class="stack mt8">' + rows.map(r => taskHTML(r)).join('') + '</div></div>';
  });
  return heroHTML(day) + weekStripHTML() + '<div class="mt12">' + goalCardHTML() + '</div>' +
    '<div class="mt12">' + planCardHTML(day) + '</div>' + tiles +
    (subs.length ? strip : '') +
    '<div class="toolbar mt16">' + filterChipsHTML() + '<span class="spacer"></span>' +
      '<button class="btn small soft" data-act="dayAll" data-on="1">✓ সব টিক</button>' +
      '<button class="btn small ghost" data-act="dayAll" data-on="0">↺ খালি</button>' +
    '</div>' + groupHTML;
}

/* ---------- routine ---------- */
function routineHTML() {
  const o = overall();
  let weeks = '';
  for (let start = 1; start <= TOTAL_DAYS; start += 7) {
    const end = Math.min(TOTAL_DAYS, start + 6);
    let cards = '';
    for (let n = start; n <= end; n++) {
      const d = dayObj(n), s = dayStats(d);
      const date = dateForDay(n);
      const cls = s.pct >= 100 ? ' good' : d.rv ? ' rev' : s.got > 0 ? ' partial' : '';
      const isToday = date === todayISO();
      cards += '<button class="dcard' + cls + (isToday ? ' today' : '') + '" data-act="goday" data-d="' + n + '">' +
        '<div class="dn">Day ' + bn(n) + '</div>' +
        '<div class="dd">' + fmtShort(date) + '</div>' +
        '<div class="dp">' + bn(s.pct) + '%</div>' +
        '<div class="dbar"><i style="width:' + s.pct + '%"></i></div>' +
        '<div class="axb">' + (isToday ? '📍 আজ' : d.ax ? '➕ EXTRA' : d.rv ? '🔁 রিভিশন' : ' ') + '</div>' +
      '</button>';
    }
    weeks += '<div class="weekgroup"><div class="spread"><b>সপ্তাহ ' + bn(Math.floor((start - 1) / 7) + 1) + '</b><span class="small">Day ' + bn(start) + '–' + bn(end) + '</span></div>' +
      '<div class="grid mt8">' + cards + '</div></div>';
  }
  return '<section class="card">' +
    '<div class="spread"><div><h2 style="margin:0">🗓️ ৫৩ দিনের রুটিন</h2><p class="small" style="margin:4px 0 0">' + esc(SEED.title || '') + ' • ' + fmtDate(state.start) + ' থেকে শুরু</p></div>' +
      '<div class="ring" style="width:78px;height:78px">' + ringSVG(34, o.pct, 80) + '<div class="ringlabel"><b>' + bn(o.pct) + '%</b></div></div></div>' +
    '<div class="bar mt12"><i style="width:' + o.pct + '%"></i></div>' +
    '<div class="legend mt12"><span><i style="background:var(--good)"></i> শেষ</span><span><i style="background:var(--accent2)"></i> চলছে</span><span><i style="background:#8b93a7"></i> রিভিশন</span><span><i style="background:var(--accent)"></i> আজ</span></div>' +
    '<div class="actions mt12"><button class="btn primary small" data-act="goday" data-d="' + currentDayNo() + '">📍 আজকের দিনে যাও</button><button class="btn small" data-act="today">🏠 আজকের প্ল্যান</button></div>' +
  '</section>' + weeks;
}

/* ---------- subjects ---------- */
function subjectsHTML() {
  const q = ui.q.trim().toLowerCase();
  const stats = subjectStats();
  let html = '<section class="card">' +
    '<div class="spread"><h2 style="margin:0">📚 বিষয়ভিত্তিক অগ্রগতি</h2><span class="small">' + bn(stats.length) + ' বিষয়</span></div>' +
    '<input class="search mt12" id="q" placeholder="🔎 বিষয় বা টপিক খোঁজো…" value="' + esc(ui.q) + '" autocomplete="off">' +
    '<div class="toolbar mt12">' + filterChipsHTML() + '<span class="spacer"></span>' +
      '<button class="btn small ghost" data-act="openAll">সব খোলো</button><button class="btn small ghost" data-act="closeAll">সব বন্ধ</button></div>' +
  '</section>';
  let shown = 0;
  const groups = topicGroups();
  stats.forEach(ss => {
    const items = groups.filter(g => g.s === ss.s);
    const visible = items.filter(g => {
      if (!matchFilter(g.key)) return false;
      if (!q) return true;
      return (g.l + ' ' + g.s).toLowerCase().includes(q);
    });
    if (q && !visible.length && !ss.s.toLowerCase().includes(q)) return;
    shown++;
    const open = !!ui.open[ss.s] || !!q;
    const done = ss.done;
    const pct = ss.pct;
    html += '<section class="card" style="padding:0;overflow:hidden">' +
      '<button class="subjHead" data-act="toggleSubj" data-s="' + esc(ss.s) + '">' +
        '<span class="chname" style="color:' + ss.color + '">' + esc(ss.s) + '</span>' +
        '<span class="mini">' + bn(done) + '/' + bn(items.length) + ' • ' + bn(pct) + '%</span>' +
        '<span class="chev' + (open ? ' open' : '') + '">›</span>' +
      '</button>' +
      '<div class="bar" style="border-radius:0;height:4px"><i style="width:' + pct + '%;background:' + ss.color + '"></i></div>' +
      (open ? '<div style="padding:12px">' + (visible.length ? '<div class="stack">' +
        visible.map(g => taskHTML(g.row)).join('') + '</div>' :
        emptyHTML('🔎','কিছু পাওয়া যায়নি','অন্য শব্দ দিয়ে খোঁজো')) + '</div>' : '') +
    '</section>';
  });
  if (!shown) html += '<section class="card">' + emptyHTML('🔎','কিছু পাওয়া যায়নি','ফিল্টার বা সার্চ বদলে দেখো') + '</section>';
  return html;
}

/* ---------- flashcards view ---------- */
function cardsHTML() {
  const total = state.cards.length;
  const due = dueCards(ui.cardSubject).length;
  const learned = state.cards.filter(c => (+c.box || 0) >= 3).length;
  const fresh = state.cards.filter(c => !c.reps).length;
  let list = ui.cardFilter === 'due' ? dueCards(ui.cardSubject)
    : ui.cardFilter === 'learned' ? state.cards.filter(c => (+c.box || 0) >= 3 && (ui.cardSubject === 'all' || c.subj === ui.cardSubject))
    : cardsOf(ui.cardSubject);
  const subjects = ['সাধারণ'].concat(allSubjects());
  return '<section class="card">' +
    '<div class="spread"><div><h2 style="margin:0">🎴 ফ্ল্যাশকার্ড ডেক</h2><p class="small" style="margin:4px 0 0">নিজের প্রশ্ন-উত্তর বানাও, স্পেসড রিপিটিশনে মনে রাখো।</p></div>' +
      '<button class="btn primary" data-act="cardStudy" data-mode="due">▶ আজকের কার্ড</button></div>' +
    '<div class="deckbar mt12">' +
      '<div class="deckstat"><b>' + bn(total) + '</b><span>মোট</span></div>' +
      '<div class="deckstat"><b>' + bn(due) + '</b><span>আজ বাকি</span></div>' +
      '<div class="deckstat"><b>' + bn(learned) + '</b><span>শেখা</span></div>' +
      '<div class="deckstat"><b>' + bn(state.cardsReviewed || 0) + '</b><span>রিভিউ</span></div>' +
    '</div>' +
    '<div class="toolbar mt12"><div class="chips">' +
      [['all','সব'],['due','আজকের'],['learned','শেখা']].map(x => '<button class="chip' + (ui.cardFilter === x[0] ? ' on' : '') + '" data-cfilter="' + x[0] + '">' + x[1] + '</button>').join('') +
    '</div><span class="spacer"></span>' +
    '<select id="cardSubjectFilter" class="input" style="max-width:160px"><option value="all">সব বিষয়</option>' +
      subjects.map(s => '<option value="' + esc(s) + '"' + (ui.cardSubject === s ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select>' +
    '</div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">➕ নতুন কার্ড</h3>' +
    '<div class="formrow"><div class="field"><label>প্রশ্ন (সামনে)</label><input id="cardFront" placeholder="যেমন: পদার্থের SI একক কী?"></div>' +
    '<div class="field"><label>উত্তর (পেছনে)</label><input id="cardBack" placeholder="উত্তর লিখো…"></div></div>' +
    '<div class="formrow mt8"><div class="field"><label>বিষয়</label><select id="cardSubj">' +
      subjects.map(s => '<option value="' + esc(s) + '">' + esc(s) + '</option>').join('') + '</select></div>' +
      '<button class="btn primary" data-act="cardAdd">➕ কার্ড যোগ করো</button></div>' +
  '</section>' +
  (total ? '<section class="card"><div class="spread"><h3 style="margin:0">' + (ui.cardFilter === 'due' ? 'আজ পড়ার কার্ড' : 'কার্ডসমূহ') + '</h3><span class="small">' + bn(list.length) + 'টি</span></div>' +
    '<div class="cardgrid mt12">' + (list.length ? list.map(c => {
      const chip = cardDueChip(c);
      return '<div class="carditem" style="--c:' + colorOf(c.subj) + '">' +
        '<div class="cfront">' + esc(c.front) + '</div>' +
        '<div class="cback">' + esc(c.back) + '</div>' +
        '<div class="cmeta"><span class="badge">' + esc(c.subj) + '</span><span class="due ' + chip.cls + '">' + chip.text + '</span><span>বক্স ' + bn(c.box || 0) + '/৫</span></div>' +
        '<button class="del" data-act="cardDel" data-id="' + c.id + '" title="মুছে ফেলো">✕</button>' +
      '</div>';
    }).join('') : emptyHTML('🗂️','এই ফিল্টারে কার্ড নেই','নতুন কার্ড বানাও বা ফিল্টার বদলাও')) + '</div>' +
    '<div class="actions mt12"><button class="btn" data-act="cardStudy" data-mode="due">🎴 আজকের কার্ড (' + bn(due) + ')</button>' +
      '<button class="btn" data-act="cardStudy" data-mode="all">📚 সব কার্ড</button>' +
      '<button class="btn ghost" data-act="cardStudy" data-mode="due" data-subject="' + esc(ui.cardSubject) + '">🎯 এই বিষয়</button></div>' +
  '</section>' : '<section class="card">' + emptyHTML('🎴','এখনও কোনো কার্ড নেই','উপরের ফর্ম দিয়ে প্রথম কার্ড বানাও। নোট থেকেও কার্ড বানানো যায়।') + '</section>');
}

/* ---------- focus view ---------- */
function focusHTML() {
  const total = focusModeSecs(ui.focusMode);
  const pct = total ? (1 - ui.focusLeft / total) * 100 : 0;
  const todayMin = +(state.focusLog[todayISO()] || 0);
  const bySub = {};
  ALL_KEYS.forEach(k => {
    const it = itemOf(k);
    if (it.t > 0) {
      const s = metaOf(k).s;
      bySub[s] = (bySub[s] || 0) + it.t;
    }
  });
  const subjects = Object.keys(bySub).map(s => ({s, sec:bySub[s], color:colorOf(s)}))
    .sort((a, b) => b.sec - a.sec).slice(0, 8);
  const maxSec = Math.max(1, ...subjects.map(x => x.sec));
  const topicOpts = '<option value="">— লিংক ছাড়া —</option>' + allSubjects().map(s =>
    '<optgroup label="' + esc(s) + '">' + ALL_KEYS.filter(k => metaOf(k).s === s).map(k =>
      '<option value="' + esc(k) + '"' + (ui.focusTopic === k ? ' selected' : '') + '>' + esc(metaOf(k).l) + '</option>'
    ).join('') + '</optgroup>').join('');
  return '<section class="card">' +
    '<div class="modes">' +
      [['focus','🎯 ফোকাস'],['short','☕ ছোট বিরতি'],['long','🛋️ বড় বিরতি']].map(m =>
        '<button class="mode' + (ui.focusMode === m[0] ? ' on' : '') + '" data-act="focusMode" data-m="' + m[0] + '"' + (ui.focusRunning ? ' disabled' : '') + '>' + m[1] + '</button>').join('') +
    '</div>' +
    '<div class="focusStage">' +
      '<div class="halo"></div>' +
      '<div class="focusRing">' + ringSVG(46, pct, 100) + '</div>' +
      '<div class="fclock"><span id="focusClock">' + mmss(ui.focusLeft) + '</span><small id="focusModeLabel">' + focusModeLabel(ui.focusMode) + '</small></div>' +
    '</div>' +
    '<div class="center mt8"><button class="btn primary" id="focusToggle" data-act="focusToggle">' + (ui.focusRunning ? '⏸ বিরতি' : '▶ শুরু') + '</button>' +
      '<button class="btn" data-act="focusReset">↺ রিসেট</button>' +
      '<button class="btn' + (ui.ambientOn ? ' ok' : '') + '" data-act="ambient">' + (ui.ambientOn ? '🔇 সাউন্ড বন্ধ' : '🌧️ ফোকাস সাউন্ড') + '</button>' +
      '<button class="btn" data-act="dnd">🔕 DND</button></div>' +
    '<div class="focusTopic mt16"><label for="linkTopic">🎯 কোন টপিকের জন্য এই সেশন?</label><select id="linkTopic">' + topicOpts + '</select>' +
      '<p class="small">সেশন শেষ হলে এই টপিকে ' + bn(state.settings.focus) + ' মিনিট সময় যোগ হবে।</p></div>' +
  '</section>' +
  '<div class="tiles mt12">' +
    '<div class="tile"><div class="tico">⏳</div><div class="tbody"><b>' + bn(todayMin) + ' মিনিট</b><span>আজ ফোকাস</span></div></div>' +
    '<div class="tile"><div class="tico">🎯</div><div class="tbody"><b>' + bn(state.focusSessions || 0) + '</b><span>মোট সেশন</span></div></div>' +
    '<div class="tile"><div class="tico">📚</div><div class="tbody"><b>' + fmtTime(totalTime()) + '</b><span>মোট পড়ার সময়</span></div></div>' +
  '</div>' +
  '<section class="card"><h3 style="margin-top:0">⚙️ টাইমার সেটিং</h3>' +
    '<div class="formrow"><div class="field"><label>ফোকাস (মিনিট)</label><input id="focusMin" type="number" min="1" max="180" value="' + state.settings.focus + '"></div>' +
    '<div class="field"><label>ছোট বিরতি</label><input id="shortMin" type="number" min="1" max="60" value="' + state.settings.short + '"></div>' +
    '<div class="field"><label>বড় বিরতি</label><input id="longMin" type="number" min="1" max="60" value="' + state.settings.long + '"></div></div>' +
    '<button class="btn primary small mt8" data-act="focusSettings">সেভ করো</button>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">📊 বিষয়ভিত্তিক সময়</h3>' +
    (subjects.length ? subjects.map(x => '<div class="mt8"><div class="spread"><span class="small">' + esc(x.s) + '</span><span class="small">' + fmtTime(x.sec) + '</span></div><div class="bar mt8"><i style="width:' + Math.round(x.sec / maxSec * 100) + '%;background:' + x.color + '"></i></div></div>').join('') : '<p class="small">এখনও সময় যোগ হয়নি — টাইমার চালাও।</p>') +
  '</section>';
}

/* ---------- revision view ---------- */
function revRowHTML(key, info, canDo) {
  const m = metaOf(key);
  const chip = revisionChip(info.due);
  const color = colorOf(m.s);
  return '<div class="revrow" style="--c:' + color + '">' +
    '<div class="rb"><div class="rt">' + esc(m.l) + '</div><div class="rm">' +
      '<span class="badge" style="background:' + color + '1f;color:' + color + '">' + esc(m.s) + '</span>' +
      '<span class="duechip ' + chip.cls + '">' + chip.text + '</span>' +
      '<span class="small">ধাপ ' + bn(info.n || 0) + ' / ' + bn(REV_STEPS.length) + '</span>' +
    '</div></div>' +
    '<button class="btn small soft" data-act="startTopic" data-key="' + esc(key) + '">▶ পড়ো</button>' +
    '<button class="btn small primary" data-act="revisionDone" data-key="' + esc(key) + '">' + (canDo ? '✓ রিভিশন' : '⏩ আগে করি') + '</button>' +
  '</div>';
}
function revisionHTML() {
  const due = revisionDue();
  const soon = revisionUpcoming(7);
  const total = Object.keys(state.revision).length;
  return '<section class="card">' +
    '<div class="spread"><div><h2 style="margin:0">🔁 স্পেসড রিভিশন</h2><p class="small" style="margin:4px 0 0">১ → ৩ → ৭ → ১৪ → ৩০ → ৬০ দিন পর পর রিভিশন — এভাবেই মনে থাকে।</p></div>' +
      '<button class="btn primary" data-act="startTopic" data-key="' + (due[0] ? esc(due[0].key) : '') + '"' + (due.length ? '' : ' disabled') + '>▶ এখন রিভিশন</button></div>' +
    '<div class="deckbar mt12">' +
      '<div class="deckstat"><b>' + bn(due.length) + '</b><span>আজ বাকি</span></div>' +
      '<div class="deckstat"><b>' + bn(soon.length) + '</b><span>৭ দিনে</span></div>' +
      '<div class="deckstat"><b>' + bn(total) + '</b><span>শিডিউলে</span></div>' +
      '<div class="deckstat"><b>' + bn(revisionMastered()) + '</b><span>পাকা</span></div>' +
    '</div>' +
    '<div class="chips mt12"><span class="chip on">আজ</span><span class="chip">আগামী ৭ দিন</span><span class="chip">' + bn(revisionDoneCount()) + ' রিভিশন সম্পন্ন</span></div>' +
  '</section>' +
  '<section class="card"><div class="spread"><h3 style="margin:0">🔥 আজকের রিভিশন</h3><span class="small">' + bn(due.length) + 'টি</span></div>' +
    '<div class="stack mt12">' + (due.length ? due.map(x => revRowHTML(x.key, x.info, true)).join('') : emptyHTML('🎉','আজ কোনো রিভিশন বাকি নেই!','নতুন টপিক শেষ করলে আগামীকাল থেকে রিভিশন শুরু হবে।')) + '</div>' +
  '</section>' +
  '<section class="card"><div class="spread"><h3 style="margin:0">📅 আগামী ৭ দিন</h3><span class="small">' + bn(soon.length) + 'টি</span></div>' +
    '<div class="stack mt12">' + (soon.length ? soon.map(x => revRowHTML(x.key, x.info, false)).join('') : '<p class="small">আগামী ৭ দিনে নতুন রিভিশন শিডিউল নেই।</p>') + '</div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">💡 কীভাবে কাজ করে</h3>' +
    '<p class="small">কোনো টপিকের পাঁচটি ধাপ শেষ করলে সেটি আবার ১ দিন পর রিভিশনে আসে। প্রতিবার রিভিশন করলে বিরতি বাড়তে থাকে। রিভিশনের সময় “পড়ো” চাপলে ফোকাস টাইমার শুরু হবে, শেষে “✓ রিভিশন” চাপো।</p>' +
    '<div class="chips mt8">' + REV_STEPS.map((n, i) => '<span class="chip">' + (i === 0 ? 'আজ' : bn(n) + ' দিন') + '</span>').join('') + '</div>' +
  '</section>';
}

/* ---------- stats view ---------- */
function focusTrendHTML() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const iso = addDays(todayISO(), -i);
    days.push({iso, min:+(state.focusLog[iso] || 0)});
  }
  const max = Math.max(30, ...days.map(d => d.min));
  return '<div class="mt12" style="display:flex;gap:8px;align-items:flex-end;height:110px">' +
    days.map(d => '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;height:100%">' +
      '<span class="small">' + bn(d.min) + '</span>' +
      '<i style="display:block;width:100%;max-width:34px;border-radius:8px 8px 3px 3px;background:var(--grad);height:' + Math.max(4, Math.round(d.min / max * 72)) + 'px"></i>' +
      '<span class="small">' + BN_DAYS_SHORT[parseISO(d.iso).getDay()] + '</span></div>').join('') +
  '</div>';
}
function heatmapHTML() {
  const cells = [];
  for (let i = 69; i >= 0; i--) {
    const iso = addDays(todayISO(), -i);
    const n = +(state.activity[iso] || 0);
    const lvl = n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4;
    const bg = ['rgba(120,120,140,.12)','rgba(217,83,43,.22)','rgba(217,83,43,.42)','rgba(217,83,43,.66)','#d9532b'][lvl];
    cells.push('<i title="' + fmtShort(iso) + ' • ' + bn(n) + ' কাজ" style="display:block;aspect-ratio:1;border-radius:4px;background:' + bg + '"></i>');
  }
  return '<div class="mt12" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(16px,1fr));gap:5px">' + cells.join('') + '</div>' +
    '<div class="legend mt12"><span><i style="background:rgba(120,120,140,.12)"></i> কম</span><span><i style="background:rgba(217,83,43,.42)"></i> মাঝারি</span><span><i style="background:#d9532b"></i> বেশি</span></div>';
}
function statsHTML() {
  const o = overall();
  const st = streak();
  const subj = subjectStats();
  const statuses = [
    ['done','শেষ',0],['read','পড়া',0],['basic','Basic',0],['cq','CQ',0],['mcq','MCQ',0],['sq','SQ',0]
  ];
  ALL_KEYS.forEach(k => { statuses.find(x => x[0] === (statusOf(k) || 'read'))[2]++; });
  const ach = achievements();
  return '<section class="card">' +
    '<div class="spread"><div><h2 style="margin:0">📈 পরিসংখ্যান</h2><p class="small" style="margin:4px 0 0">' + bn(o.done) + ' / ' + bn(o.items) + ' টপিক শেষ • ' + bn(o.got) + ' / ' + bn(o.max) + ' ধাপ</p></div>' +
      '<div class="ring" style="width:86px;height:86px">' + ringSVG(37, o.pct, 86) + '<div class="ringlabel"><b>' + bn(o.pct) + '%</b></div></div></div>' +
    '<div class="bar mt12"><i style="width:' + o.pct + '%"></i></div>' +
  '</section>' +
  '<div class="tiles mt12">' +
    '<div class="tile"><div class="tico">🔥</div><div class="tbody"><b>' + bn(st) + ' দিন</b><span>স্ট্রিক</span></div></div>' +
    '<div class="tile"><div class="tico">⏱️</div><div class="tbody"><b>' + fmtTime(totalTime()) + '</b><span>মোট সময়</span></div></div>' +
    '<div class="tile"><div class="tico">⏳</div><div class="tbody"><b>' + bn(state.focusSessions || 0) + '</b><span>ফোকাস সেশন</span></div></div>' +
    '<div class="tile"><div class="tico">🎴</div><div class="tbody"><b>' + bn(state.cardsReviewed || 0) + '</b><span>কার্ড রিভিউ</span></div></div>' +
  '</div>' +
  '<section class="card"><h3 style="margin-top:0">⏳ শেষ ৭ দিনের ফোকাস (মিনিট)</h3>' + focusTrendHTML() + '</section>' +
  '<section class="card"><div class="spread"><h3 style="margin:0">🏅 অর্জন</h3><span class="small">' + bn(ach.filter(a => a.on).length) + ' / ' + bn(ach.length) + ' আনলক</span></div>' +
    '<div class="achgrid mt12">' + ach.map(a => '<div class="ach' + (a.on ? ' on' : '') + '"><div class="aico">' + a.icon + '</div><div class="abody"><b>' + a.name + '</b><span>' + a.desc + '</span></div></div>').join('') + '</div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">🧩 ধাপভিত্তিক অবস্থা</h3><div class="chips">' +
    statuses.map(x => '<span class="chip' + (x[0] === 'done' ? ' on' : '') + '">' + x[1] + ' • ' + bn(x[2]) + '</span>').join('') + '</div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">📚 বিষয়ভিত্তিক অগ্রগতি</h3>' +
    subj.map(x => '<div class="mt12"><div class="spread"><span><b>' + esc(x.s) + '</b> <span class="small">' + bn(x.done) + '/' + bn(x.rows) + '</span></span><span class="small">' + bn(x.pct) + '%</span></div>' +
      '<div class="bar mt8"><i style="width:' + x.pct + '%;background:' + x.color + '"></i></div></div>').join('') +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">🗓️ ৭০ দিনের অ্যাক্টিভিটি</h3>' + heatmapHTML() + '</section>';
}

/* ---------- notes view ---------- */
function notesHTML() {
  ui.noteType = ui.noteType || 'all';
  const filtered = state.notes.filter(n => ui.noteType === 'all' || n.type === ui.noteType);
  const subjects = ['সাধারণ'].concat(allSubjects());
  return '<section class="card">' +
    '<div class="spread"><div><h2 style="margin:0">📝 নোটবুক</h2><p class="small" style="margin:4px 0 0">ভুল, সূত্র, গুরুত্বপূর্ণ পয়েন্ট — লিখে রাখো, পরে কার্ড বানাও।</p></div><span class="pill warm">' + bn(state.notes.length) + ' নোট</span></div>' +
    '<div class="formrow mt12"><div class="field"><label>ধরন</label><select id="noteType">' + NOTE_TYPES.map(t => '<option>' + t + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>বিষয়</label><select id="noteSubj">' + subjects.map(s => '<option>' + esc(s) + '</option>').join('') + '</select></div></div>' +
    '<div class="field mt8"><label>নোট</label><textarea id="noteText" rows="3" placeholder="যেমন: গতিবেগ = সরণ / সময় — একক m/s"></textarea></div>' +
    '<div class="actions mt8"><button class="btn primary" data-act="addNote">➕ নোট যোগ করো</button></div>' +
    '<div class="chips mt12">' +
      '<button class="chip' + (ui.noteType === 'all' ? ' on' : '') + '" data-act="noteFilter" data-t="all">সব</button>' +
      NOTE_TYPES.map(t => '<button class="chip' + (ui.noteType === t ? ' on' : '') + '" data-act="noteFilter" data-t="' + t + '">' + t + '</button>').join('') +
    '</div>' +
  '</section>' +
  (filtered.length ? filtered.map(n => '<div class="note" style="--c:' + colorOf(n.subj || 'সাধারণ') + '">' +
    '<div class="nhead"><span class="chip on">' + esc(n.type || 'নোট') + '</span><span class="badge">' + esc(n.subj || 'সাধারণ') + '</span>' +
      '<span class="small">' + (n.at ? fmtShort(n.at.slice(0, 10)) : '') + '</span><span class="spacer"></span>' +
      '<button class="tbtn" data-act="noteToCard" data-id="' + esc(n.id) + '" title="ফ্ল্যাশকার্ড বানাও">🎴 কার্ড</button>' +
      '<button class="tbtn" data-act="delNote" data-id="' + esc(n.id) + '" title="মুছে ফেলো">🗑</button></div>' +
    '<p style="white-space:pre-line">' + esc(n.text) + '</p></div>').join('') :
    '<section class="card">' + emptyHTML('📝','এই ফিল্টারে নোট নেই','উপরের ফর্ম দিয়ে প্রথম নোট লেখো') + '</section>');
}

/* ---------- settings view ---------- */
function settingsHTML() {
  const themeDark = document.documentElement.dataset.theme === 'dark';
  return '<section class="card">' +
    '<h2 style="margin-top:0">⚙️ সেটিংস</h2>' +
    '<div class="setrow"><div><b>রুটিন শুরুর তারিখ</b><p class="small">এই তারিখ থেকে Day ১ গণনা হবে</p></div><input type="date" id="startDate" value="' + state.start + '"></div>' +
    '<div class="setrow"><div><b>পরীক্ষার তারিখ</b><p class="small">হিরোতে কাউন্টডাউন দেখাবে</p></div><input type="date" id="examDate" value="' + (state.settings.examDate || '') + '"></div>' +
    '<div class="setrow"><div><b>দৈনিক লক্ষ্য</b><p class="small">দিনে কতটি টপিক শেষ করবে</p></div><div class="actions"><input type="number" id="goalInput" min="1" max="40" style="width:80px" value="' + state.settings.dailyGoal + '"><button class="btn small primary" data-act="saveGoal">সেভ</button></div></div>' +
    '<div class="setrow"><div><b>ডার্ক থিম</b><p class="small">চোখের আরামের জন্য</p></div><button class="switch' + (themeDark ? ' on' : '') + '" data-act="theme" aria-label="থিম"><i></i></button></div>' +
    '<div class="setrow"><div><b>নোটিফিকেশন</b><p class="small">টাইমার শেষে ব্রাউজার নোটিফিকেশন</p></div><button class="switch' + (state.settings.notify ? ' on' : '') + '" data-act="notify" aria-label="নোটিফিকেশন"><i></i></button></div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">💾 ডেটা ও ব্যাকআপ</h3>' +
    '<div class="setrow"><div><b>প্রোগ্রেস ফোল্ডার</b><p class="small">' + (dirHandle ? 'সংযুক্ত: ' + esc(dirHandle.name || '') : 'একটি ফোল্ডারে অটো-সেভ করো') + '</p></div>' +
      '<div class="actions">' + (dirHandle ? '<button class="btn small danger" data-act="removeFolder">সংযোগ বাদ</button>' : '') + '<button class="btn small primary" data-act="folder">📁 বেছে নাও</button></div></div>' +
    '<div class="actions mt12"><button class="btn" data-act="export">⬇ JSON এক্সপোর্ট</button><button class="btn" data-act="import">⬆ JSON ইমপোর্ট</button>' +
      '<button class="btn" data-act="csv">📄 CSV এক্সপোর্ট</button><button class="btn ghost" data-act="shortcuts">⌨️ শর্টকাট</button></div>' +
    '<p class="small mt8">ব্রাউজারে অটো-সেভ চালু আছে। ফোল্ডার যুক্ত করলে <b>' + esc(APP.file) + '</b> ফাইলে আলাদা কপি থাকবে।</p>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">🧹 রিসেট</h3>' +
    '<div class="setrow"><div><b>শুধু প্রোগ্রেস মুছো</b><p class="small">রুটিন ও নোট থাকবে, টিকগুলো যাবে</p></div><button class="btn small danger" data-act="resetProgress">রিসেট</button></div>' +
    '<div class="setrow"><div><b>রুটিন এডিট মুছো</b><p class="small">নিজের বদলানো বিষয়/টপিক আগের অবস্থায়</p></div><button class="btn small danger" data-act="resetRoutine">রিসেট</button></div>' +
    '<div class="setrow"><div><b>সবকিছু মুছো</b><p class="small">প্রোগ্রেস, নোট, কার্ড, সেটিংস — সব</p></div><button class="btn small danger" data-act="resetAll">সব রিসেট</button></div>' +
  '</section>' +
  '<section class="card"><h3 style="margin-top:0">ℹ️ অ্যাপ</h3>' +
    '<p class="small"><b>' + esc(APP.title) + ' v' + esc(APP.version) + '</b> — SSC ২০২৭ রুটিন ট্র্যাকার।<br>রুটিন ডেটা v' + esc(SEED.version || '3.2') + ' • ' + bn(TOTAL_DAYS) + ' দিন • ' + bn(ALL_KEYS.length) + ' টপিক।<br>সব ডেটা তোমার ব্রাউজারেই থাকে — কোনো সার্ভারে যায় না।</p>' +
    '<p class="small">তৈরি হয়েছে পড়ার গতি বাড়ানোর জন্য: টপিক ট্র্যাকিং, ফ্ল্যাশকার্ড, স্পেসড রিভিশন, পোমোডোরো, অ্যাম্বিয়েন্ট সাউন্ড ও পরিসংখ্যান।</p>' +
  '</section>';
}

/* ---------- navigation ---------- */
function switchTab(tab) {
  closePalette(); closeMore();
  ui.tab = tab;
  ui.filter = 'all';
  render();
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
}
function gotoDay(n) {
  closePalette(); closeMore();
  ui.day = clamp(+n || 1, 1, TOTAL_DAYS);
  ui.tab = 'today';
  ui.filter = 'all';
  render();
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
}
function gotoTopic(key) {
  const row = firstRowOf(key);
  closePalette(); closeMore();
  if (row) { ui.tab = 'today'; ui.day = row.day; ui.filter = 'all'; }
  else { ui.tab = 'subjects'; ui.q = metaOf(key).l; ui.open[metaOf(key).s] = true; }
  render();
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
  toast('📚 ' + metaOf(key).l);
}

/* ---------- command palette ---------- */
function paletteItems() {
  const q = ui.palQ.trim().toLowerCase();
  const out = [];
  const tabs = NAV.map(n => ({
    icon:n[1], title:n[2], sub:'ট্যাবে যাও', run:() => switchTab(n[0]),
  }));
  const actions = [
    {icon:'💾', title:'সেভ করো', sub:'এখনই প্রোগ্রেস সেভ', run:() => saveNow(true)},
    {icon:'⬇️', title:'JSON এক্সপোর্ট', sub:'ব্যাকআপ ডাউনলোড', run:exportJSON},
    {icon:'⬆️', title:'JSON ইমপোর্ট', sub:'ব্যাকআপ থেকে লোড', run:() => $('#fileImport')?.click()},
    {icon:'🎴', title:'আজকের ফ্ল্যাশকার্ড', sub:'ডিউ কার্ড পড়া শুরু', run:() => openCardStudy('all', false)},
    {icon:'🔁', title:'আজকের রিভিশন', sub:bn(revisionDue().length) + 'টি বাকি', run:() => switchTab('revision')},
    {icon:'🌙', title:'থিম বদলাও', sub:'ডার্ক / লাইট', run:toggleTheme},
    {icon:'🔕', title:'DND মোড', sub:'শুধু টাইমার, ফোন দূরে', run:openDnd},
    {icon:'⌨️', title:'শর্টকাট দেখো', sub:'কীবোর্ড হেল্প', run:openShortcuts},
  ];
  if (!q) return tabs.concat(actions);
  tabs.forEach(x => { if ((x.title + ' ' + x.sub).toLowerCase().includes(q)) out.push(x); });
  actions.forEach(x => { if ((x.title + ' ' + x.sub).toLowerCase().includes(q)) out.push(x); });
  ROUTINE.forEach(d => {
    const hay = ('day ' + d.d + ' দিন ' + bn(d.d) + ' ' + fmtShort(dateForDay(d.d)) + ' ' + fmtDate(dateForDay(d.d))).toLowerCase();
    if (hay.includes(q)) {
      const s = dayStats(d);
      out.push({icon:'📅', title:'Day ' + bn(d.d) + ' — ' + fmtShort(dateForDay(d.d)), sub:bn(s.done) + '/' + bn(s.total) + ' টপিক শেষ', run:() => gotoDay(d.d)});
    }
  });
  if (q.length > 1) {
    let n = 0;
    ALL_KEYS.forEach(k => {
      if (n >= 10) return;
      const m = metaOf(k);
      if ((m.s + ' ' + m.l).toLowerCase().includes(q)) {
        out.push({icon:'📘', title:m.l, sub:m.s, run:() => gotoTopic(k)});
        n++;
      }
    });
    n = 0;
    state.notes.forEach(nt => {
      if (n >= 5) return;
      if ((nt.text + ' ' + (nt.subj || '')).toLowerCase().includes(q)) {
        out.push({icon:'📝', title:nt.text.slice(0, 46), sub:(nt.type || 'নোট') + ' • ' + (nt.subj || ''), run:() => switchTab('notes')});
        n++;
      }
    });
  }
  return out.slice(0, 26);
}
function openPalette() {
  ui.palQ = ''; ui.palSel = 0;
  const root = $('#paletteRoot');
  if (!root) return;
  root.innerHTML = '<div class="paletteWrap" data-pact="backdrop"><div class="palette" role="dialog" aria-label="কমান্ড প্যালেট">' +
    '<div class="pin">🔎<input id="palInput" placeholder="কমান্ড, দিন, টপিক বা নোট খোঁজো…" autocomplete="off"><span class="kbd">Esc</span></div>' +
    '<div class="palresults" id="palResults"></div>' +
  '</div></div>';
  updatePaletteResults();
  syncBodyLock();
  setTimeout(() => { const inp = $('#palInput'); if (inp) inp.focus(); }, 30);
}
function closePalette() {
  const root = $('#paletteRoot');
  if (root) root.innerHTML = '';
  syncBodyLock();
}
function updatePaletteResults() {
  ui.palResults = paletteItems();
  ui.palSel = clamp(ui.palSel, 0, Math.max(0, ui.palResults.length - 1));
  const box = $('#palResults');
  if (!box) return;
  box.innerHTML = ui.palResults.length ? ui.palResults.map((it, i) =>
    '<button class="palitem' + (i === ui.palSel ? ' sel' : '') + '" data-pi="' + i + '">' +
      '<span class="pico">' + it.icon + '</span>' +
      '<span class="pbody"><b>' + esc(it.title) + '</b><span>' + esc(it.sub || '') + '</span></span>' +
      '<span class="pgo">↵</span></button>'
  ).join('') : '<div class="palempty">কিছু পাওয়া যায়নি — অন্য শব্দ দিয়ে খোঁজো</div>';
}
function runPaletteIndex(i) {
  const it = ui.palResults[i];
  if (!it) return;
  closePalette();
  try { it.run(); } catch (e) { console.error(e); toast('কমান্ডটি চালানো যায়নি'); }
}
function openMore() {
  const root = $('#moreRoot');
  if (!root) return;
  const items = [['focus','⏳','ফোকাস'],['revision','🔁','রিভিশন'],['stats','📈','পরিসংখ্যান'],['notes','📝','নোট'],['settings','⚙️','সেটিংস']];
  root.innerHTML = '<div class="sheetWrap" data-sheet="backdrop"><div class="sheet">' +
    '<div class="handle"></div><div class="sgrip">' +
      items.map(x => '<button class="sitem" data-tab="' + x[0] + '"><span class="si">' + x[1] + '</span>' + x[2] + '</button>').join('') +
    '</div><div class="sgrip">' +
      '<button class="sitem" data-act="palette"><span class="si">⌘</span>দ্রুত খোঁজো</button>' +
      '<button class="sitem" data-act="theme"><span class="si">🌓</span>থিম</button>' +
      '<button class="sitem" data-act="dnd"><span class="si">🔕</span>DND</button>' +
      '<button class="sitem" data-act="shortcuts"><span class="si">⌨️</span>শর্টকাট</button>' +
      '<button class="sitem" data-act="export"><span class="si">⬇️</span>এক্সপোর্ট</button>' +
      '<button class="sitem" data-act="save"><span class="si">💾</span>সেভ</button>' +
    '</div></div></div>';
  syncBodyLock();
}
function closeMore() {
  const root = $('#moreRoot');
  if (root) root.innerHTML = '';
  syncBodyLock();
}

/* ---------- actions ---------- */
function toggleStage(key, stage) {
  if (!STAGE_KEYS.includes(stage)) return;
  const was = isComplete(key);
  const it = itemOf(key);
  it.st[stage] = !it.st[stage];
  it.last = todayISO();
  if (!was && isComplete(key)) {
    it.doneAt = todayISO();
    ensureRevision(key);
    bumpActivity(1);
    celebrate(22);
    toast('🎉 টপিক শেষ! রিভিশন আগামীকাল থেকে');
  } else if (isComplete(key)) {
    it.doneAt = it.doneAt || todayISO();
  } else {
    it.doneAt = null;
  }
  saveSoon();
  render();
}
function toggleAll(key, on) {
  const it = itemOf(key);
  STAGE_KEYS.forEach(k => it.st[k] = !!on);
  it.last = todayISO();
  if (on) { it.doneAt = todayISO(); ensureRevision(key); bumpActivity(1); }
  else it.doneAt = null;
  saveSoon(); render();
}
function toggleStar(key) {
  if (state.bookmarks[key]) delete state.bookmarks[key];
  else state.bookmarks[key] = true;
  saveSoon(); render();
  toast(state.bookmarks[key] ? '⭐ সংগ্রহে রাখা হয়েছে' : 'সংগ্রহ থেকে বাদ দেওয়া হয়েছে');
}
function markDayAll(on) {
  const dayRows = ROWS.filter(r => r.day === ui.day);
  const snap = dayRows.map(r => {
    const it = itemOf(r.key);
    return {key:r.key, st:Object.assign({}, it.st), t:it.t, last:it.last, doneAt:it.doneAt};
  });
  dayRows.forEach(row => {
    const it = itemOf(row.key);
    STAGE_KEYS.forEach(k => it.st[k] = !!on);
    it.last = todayISO();
    if (on) {
      it.doneAt = todayISO();
      ensureRevision(row.key);
    } else {
      it.doneAt = null;
    }
  });
  if (on) { bumpActivity(dayRows.length); celebrate(26); }
  saveSoon(); render();
  toast(on ? '✅ এই দিনের সব টপিক টিক হয়েছে' : '↺ এই দিনের টিক মুছে ফেলা হয়েছে', () => {
    snap.forEach(s => { state.items[s.key] = {st:s.st, t:s.t, last:s.last, doneAt:s.doneAt}; });
    saveSoon(); render();
  });
}
function saveGoal() {
  const v = clamp(+($('#goalInput')?.value || 4), 1, 40);
  state.settings.dailyGoal = v;
  saveSoon(); render(); toast('🎯 দৈনিক লক্ষ্য ' + bn(v) + ' টপিক');
}
function saveFocusSettings() {
  state.settings.focus = clamp(+($('#focusMin')?.value || 25), 1, 180);
  state.settings.short = clamp(+($('#shortMin')?.value || 5), 1, 60);
  state.settings.long = clamp(+($('#longMin')?.value || 15), 1, 60);
  if (!ui.focusRunning) ui.focusLeft = focusModeSecs(ui.focusMode);
  ui.dndLeft = state.settings.focus * 60;
  saveSoon(); render(); toast('⚙️ টাইমার সেটিং সেভ হয়েছে');
}
function addNote() {
  const text = ($('#noteText')?.value || '').trim();
  if (!text) { toast('নোট লিখতে হবে'); return; }
  const type = $('#noteType')?.value || NOTE_TYPES[0];
  const subj = $('#noteSubj')?.value || 'সাধারণ';
  state.notes.unshift({id:uid(), type, subj, text, at:new Date().toISOString()});
  bumpActivity(1);
  saveSoon(); render();
  toast('📝 নোট যোগ হয়েছে');
}
function deleteNote(id) {
  const idx = state.notes.findIndex(n => n.id === id);
  if (idx < 0) return;
  const [note] = state.notes.splice(idx, 1);
  saveSoon(); render();
  toast('নোট মুছে ফেলা হয়েছে', () => {
    state.notes.splice(idx, 0, note);
    saveSoon(); render();
    toast('নোট ফিরিয়ে আনা হয়েছে');
  });
}
function noteToCard(id) {
  const n = state.notes.find(x => x.id === id);
  if (!n) return;
  const first = n.text.split('\n')[0].slice(0, 100);
  addCardObj(first, n.text, n.subj || 'সাধারণ');
  saveSoon();
  toast('🎴 কার্ড তৈরি হয়েছে — ফ্ল্যাশকার্ড ট্যাবে পড়ো');
}
function addCardFromForm() {
  const f = ($('#cardFront')?.value || '').trim();
  const b = ($('#cardBack')?.value || '').trim();
  if (!f || !b) { toast('প্রশ্ন ও উত্তর দুটোই লিখতে হবে'); return; }
  const subj = $('#cardSubj')?.value || 'সাধারণ';
  addCardObj(f, b, subj);
  saveSoon(); render();
  toast('🎴 নতুন কার্ড যোগ হয়েছে');
}
function deleteCard(id) {
  const idx = state.cards.findIndex(c => c.id === id);
  if (idx < 0) return;
  const [card] = state.cards.splice(idx, 1);
  saveSoon(); render();
  toast('কার্ড মুছে ফেলা হয়েছে', () => {
    state.cards.splice(idx, 0, card);
    saveSoon(); render();
  });
}
async function toggleNotify() {
  if (!('Notification' in window)) { toast('এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই'); return; }
  if (state.settings.notify) {
    state.settings.notify = false; saveSoon(); render();
    toast('🔕 নোটিফিকেশন বন্ধ');
    return;
  }
  try {
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      state.settings.notify = true; saveSoon(); render();
      toast('🔔 নোটিফিকেশন চালু');
    } else toast('নোটিফিকেশনের অনুমতি পাওয়া যায়নি');
  } catch (e) { toast('নোটিফিকেশন চালু করা যায়নি'); }
}

/* ---------- data ---------- */
function download(name, text, type) {
  const blob = new Blob([text], {type:type || 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
}
function exportJSON() {
  saveNow(false);
  download('mission-progress-' + todayISO() + '.json', JSON.stringify(state, null, 2), 'application/json');
  toast('⬇️ JSON ব্যাকআপ ডাউনলোড হয়েছে');
}
function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
function exportCSV() {
  const lines = [['Day','Date','Subject','Topic','Kind','Read','Basic','CQ','MCQ','SQ','Done','Seconds'].map(csvCell).join(',')];
  ROWS.forEach(row => {
    const m = rowMeta(row), it = itemOf(row.key);
    lines.push([row.day, dateForDay(row.day), m.s, m.l, m.k,
      it.st.read ? 1 : 0, it.st.basic ? 1 : 0, it.st.cq ? 1 : 0, it.st.mcq ? 1 : 0, it.st.sq ? 1 : 0,
      STAGE_KEYS.every(k => it.st[k]) ? 1 : 0, it.t || 0].map(csvCell).join(','));
  });
  download('mission-progress-' + todayISO() + '.csv', '\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8');
  toast('📄 CSV ডাউনলোড হয়েছে');
}
function importFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(String(reader.result || ''));
      if (!raw || typeof raw !== 'object' || !raw.items) throw new Error('bad');
      state = normalize(raw);
      ui.day = currentDayNo();
      ui.focusLeft = state.settings.focus * 60;
      ui.dndLeft = state.settings.focus * 60;
      applyTheme(state.settings.theme || null);
      saveNow(false);
      render();
      toast('⬆️ প্রোগ্রেস ইমপোর্ট হয়েছে ✓');
    } catch (e) {
      toast('ফাইলটি সঠিক ব্যাকআপ নয়');
    }
  };
  reader.readAsText(file);
}
function resetProgress() {
  if (!confirm('শুধু প্রোগ্রেস (সব টিক, সময়, রিভিশন, ফোকাস লগ) মুছে যাবে। নোট, কার্ড ও সেটিংস থাকবে। চালিয়ে যাবে?')) return;
  state.items = {};
  state.activity = {};
  state.focusLog = {};
  state.revision = {};
  state.focusSessions = 0;
  state.cardsReviewed = 0;
  ui.focusRunning = false; ui.runKey = null;
  saveNow(false); render();
  toast('🧹 প্রোগ্রেস রিসেট হয়েছে');
}
function resetRoutine() {
  if (!confirm('নিজের বদলানো বিষয় ও টপিকের নাম আগের অবস্থায় ফিরবে। চালিয়ে যাবে?')) return;
  state.edits = {}; state.rowEdits = {};
  saveNow(false); render();
  toast('↺ রুটিন এডিট রিসেট হয়েছে');
}
function resetAll() {
  if (!confirm('সবকিছু — প্রোগ্রেস, নোট, কার্ড, সেটিংস — মুছে যাবে। এটা ফেরানো যাবে না। নিশ্চিত?')) return;
  try { localStorage.removeItem(APP.key); } catch (e) {}
  state = blankState();
  ui.day = currentDayNo();
  ui.tab = 'today';
  ui.focusLeft = state.settings.focus * 60;
  ui.dndLeft = state.settings.focus * 60;
  ui.focusRunning = false; ui.dndRunning = false; ui.runKey = null; ui.study = null;
  ui.open = {}; ui.q = ''; ui.filter = 'all'; ui.noteType = 'all';
  stopAmbient(); closeDnd(); closeCardStudy(); closePalette(); closeMore(); closeModal();
  applyTheme(state.settings.theme || null);
  saveNow(false); render();
  toast('🧨 সব রিসেট হয়েছে');
}

/* ---------- events ---------- */
function handleCardAct(b) {
  if (!ui.study) return;
  const act = b.dataset.cact;
  if (act === 'close') { closeCardStudy(); return; }
  if (act === 'flip') { ui.study.flipped = !ui.study.flipped; renderCardOverlay(); return; }
  if (act === 'restart') { ui.study.idx = 0; ui.study.done = 0; ui.study.flipped = false; renderCardOverlay(); return; }
  if (act === 'rate') {
    const id = ui.study.queue[ui.study.idx];
    if (!id) return;
    rateCard(id, +b.dataset.r);
    ui.study.idx++;
    ui.study.done++;
    ui.study.flipped = false;
    renderCardOverlay();
  }
}
function handleAct(el) {
  const act = el.dataset.act;
  switch (act) {
    case 'save': saveNow(true); break;
    case 'folder': pickFolder(); break;
    case 'removeFolder': removeFolder(); break;
    case 'export': exportJSON(); break;
    case 'import': { const f = $('#fileImport'); if (f) f.click(); break; }
    case 'csv': exportCSV(); break;
    case 'theme': toggleTheme(); break;
    case 'notify': toggleNotify(); break;
    case 'dnd': openDnd(); break;
    case 'palette': openPalette(); break;
    case 'more': openMore(); break;
    case 'shortcuts': openShortcuts(); break;
    case 'today': switchTab('today'); break;
    case 'routine': switchTab('routine'); break;
    case 'settings': switchTab('settings'); break;
    case 'goday': gotoDay(+el.dataset.d); break;
    case 'prev': gotoDay(ui.day - 1); break;
    case 'next': gotoDay(ui.day + 1); break;
    case 'stage': toggleStage(el.dataset.key, el.dataset.stage); break;
    case 'star': toggleStar(el.dataset.key); break;
    case 'edit': openEdit(el.dataset.key, el.dataset.row); break;
    case 'taskTimer': toggleTaskTimer(el.dataset.key); break;
    case 'dayAll': markDayAll(+el.dataset.on === 1); break;
    case 'markAll': toggleAll(el.dataset.key, el.dataset.on === '1'); break;
    case 'toggleSubj': ui.open[el.dataset.s] = !ui.open[el.dataset.s]; render(); break;
    case 'openAll': allSubjects().forEach(s => ui.open[s] = true); render(); break;
    case 'closeAll': ui.open = {}; render(); break;
    case 'focusToggle': focusStart(); break;
    case 'focusReset': focusReset(); break;
    case 'focusMode': focusSetMode(el.dataset.m); break;
    case 'focusSettings': saveFocusSettings(); break;
    case 'ambient': toggleAmbient(); break;
    case 'startTopic': if (el.dataset.key) startFocusFor(el.dataset.key); break;
    case 'revisionDone': if (el.dataset.key) markRevision(el.dataset.key); break;
    case 'addNote': addNote(); break;
    case 'noteFilter': ui.noteType = el.dataset.t || 'all'; render(); break;
    case 'delNote': deleteNote(el.dataset.id); break;
    case 'noteToCard': noteToCard(el.dataset.id); break;
    case 'cardAdd': addCardFromForm(); break;
    case 'cardStudy': openCardStudy(el.dataset.subject || ui.cardSubject, el.dataset.mode === 'all'); break;
    case 'cardDel': deleteCard(el.dataset.id); break;
    case 'dndStart': dndStart(); break;
    case 'dndReset': dndReset(); break;
    case 'dndClose': closeDnd(); break;
    case 'dndPreset': dndPreset(el.dataset.m); break;
    case 'miniStop': stopTaskTimer(); break;
    case 'toastUndo':
      if (toastUndo) {
        const fn = toastUndo; toastUndo = null;
        const t = $('#toast'); if (t) t.classList.remove('show');
        fn();
      }
      break;
    case 'saveGoal': saveGoal(); break;
    case 'resetProgress': resetProgress(); break;
    case 'resetRoutine': resetRoutine(); break;
    case 'resetAll': resetAll(); break;
    default: break;
  }
}

document.addEventListener('click', e => {
  const pi = e.target.closest('[data-pi]');
  if (pi) { runPaletteIndex(+pi.dataset.pi); return; }
  const pact = e.target.closest('[data-pact]');
  if (pact) { if (e.target === pact) closePalette(); return; }
  const sheet = e.target.closest('[data-sheet="backdrop"]');
  if (sheet) { if (e.target === sheet) closeMore(); return; }
  const mact = e.target.closest('[data-mact]');
  if (mact) {
    const m = mact.dataset.mact;
    if (m === 'close') closeModal();
    else if (m === 'saveEdit') saveEditModal();
    else if (m === 'scope' && ui.modal && ui.modal.type === 'edit') {
      const es = $('#editSubject'), et = $('#editTopic');
      if (es) ui.modal.draftS = es.value;
      if (et) ui.modal.draftL = et.value;
      ui.modal.scope = mact.dataset.scope;
      renderModal();
    }
    else if (m === 'backdrop' && e.target === mact) closeModal();
    return;
  }
  const cact = e.target.closest('[data-cact]');
  if (cact) { handleCardAct(cact); return; }
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { switchTab(tabBtn.dataset.tab); return; }
  const fBtn = e.target.closest('[data-filter]');
  if (fBtn) { ui.filter = fBtn.dataset.filter; render(); return; }
  const cfBtn = e.target.closest('[data-cfilter]');
  if (cfBtn) { ui.cardFilter = cfBtn.dataset.cfilter; render(); return; }
  const actEl = e.target.closest('[data-act]');
  if (!actEl) return;
  if (actEl.closest('.sheetWrap')) closeMore();
  handleAct(actEl);
});

document.addEventListener('input', e => {
  if (e.target.id === 'q') {
    ui.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = $('#q');
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (err) {} }
    return;
  }
  if (e.target.id === 'palInput') {
    ui.palQ = e.target.value;
    ui.palSel = 0;
    updatePaletteResults();
  }
});

document.addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'editSubject' && ui.modal && ui.modal.type === 'edit') {
    ui.modal.draftS = e.target.value;
    const topics = topicsForSubject(ui.modal.draftS);
    ui.modal.draftL = topics[0] || '';
    renderModal();
    return;
  }
  if (id === 'editTopic' && ui.modal && ui.modal.type === 'edit') {
    ui.modal.draftL = e.target.value;
    return;
  }
  if (id === 'startDate' && e.target.value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) return;
    state.start = e.target.value;
    ui.day = currentDayNo();
    saveSoon(); render();
    toast('📅 শুরুর তারিখ আপডেট হয়েছে');
  } else if (id === 'examDate') {
    state.settings.examDate = e.target.value || '';
    saveSoon(); render();
    toast(state.settings.examDate ? '🎯 পরীক্ষার তারিখ সেভ হয়েছে' : 'পরীক্ষার তারিখ মুছে ফেলা হয়েছে');
  } else if (id === 'cardSubjectFilter') {
    ui.cardSubject = e.target.value || 'all';
    render();
  } else if (id === 'linkTopic') {
    ui.focusTopic = e.target.value || '';
    toast(ui.focusTopic ? '🎯 টপিক লিংক করা হয়েছে' : 'লিংক বাদ দেওয়া হয়েছে');
  } else if (id === 'fileImport') {
    importFile(e.target.files && e.target.files[0]);
    e.target.value = '';
  }
});

function escapeTop() {
  if ($('#paletteRoot') && $('#paletteRoot').children.length) { closePalette(); return true; }
  if ($('#moreRoot') && $('#moreRoot').children.length) { closeMore(); return true; }
  if (ui.study) { closeCardStudy(); return true; }
  if ($('#dnd') && !$('#dnd').hidden) { closeDnd(); return true; }
  if (ui.modal) { closeModal(); return true; }
  return false;
}
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if ($('#paletteRoot')?.children.length) closePalette(); else openPalette();
    return;
  }
  if (e.key === 'Escape') { if (escapeTop()) e.preventDefault(); return; }
  if (e.target.id === 'palInput') {
    const n = ui.palResults.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (n) ui.palSel = (ui.palSel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      updatePaletteResults();
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); runPaletteIndex(ui.palSel); return; }
  }
  if (e.target && e.target.matches && e.target.matches('input,textarea,select,[contenteditable="true"]')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (e.key === '?') { e.preventDefault(); openShortcuts(); return; }
  if (k === 'f') { switchTab('focus'); return; }
  if (k === 'c') { switchTab('cards'); return; }
  if (k === 'n') { switchTab('notes'); return; }
  if (k === 't') { switchTab('today'); return; }
  if (k === 'd') { openDnd(); return; }
  if (e.key === 'ArrowLeft' && ui.tab === 'today' && !ui.modal) { e.preventDefault(); gotoDay(ui.day - 1); return; }
  if (e.key === 'ArrowRight' && ui.tab === 'today' && !ui.modal) { e.preventDefault(); gotoDay(ui.day + 1); return; }
});

/* ---------- init ---------- */
function init() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(state.start)) state.start = SEED.start;
  applyTheme(state.settings.theme || localStorage.getItem(APP.themeKey) || null);
  ui.day = currentDayNo();
  ui.focusLeft = focusModeSecs(ui.focusMode);
  ui.dndLeft = state.settings.focus * 60;
  render();
  restoreFolder();
  setInterval(focusTick, 400);
  setInterval(dndTick, 500);
  setInterval(tickTasks, 1000);
  setInterval(() => { const c = $('#clock'); if (c) c.textContent = fmtClock(); }, 20000);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('reduce');
  }
  setTimeout(() => toast('👋 স্বাগতম! “এখন যা করবে” থেকে শুরু করো'), 900);
}
window.addEventListener('beforeunload', () => {
  if (ui.runKey) { try { itemOf(ui.runKey).t = elapsedOf(ui.runKey); } catch (e) {} }
  clearTimeout(saveTimer);
  try { state.savedAt = new Date().toISOString(); localStorage.setItem(APP.key, JSON.stringify(state)); } catch (e) {}
});
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(false); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
