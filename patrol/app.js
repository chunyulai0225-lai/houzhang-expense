"use strict";

/* ============================================================
 * 教學巡堂紀錄系統 前端
 * 後端：Google Apps Script（patrol-system/gas/Code.gs），網址設定於 config.js
 * ============================================================ */

const API_URL = window.PATROL_API_URL || "";
const TOKEN_KEY = "patrol.token";
const WEEKDAY_NAMES = ["日", "一", "二", "三", "四", "五", "六"];
const GRADE_NAMES = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const STEMS = "甲乙丙丁戊己庚辛壬癸";
const NOTE_LABEL = "狀況說明";
// 依目前時間預選節次（只是預設值，老師仍可自行點選）。
const PERIOD_TIMES = [
  [1, "08:00", "09:25"], [2, "09:25", "10:25"], [3, "10:25", "11:15"], [4, "11:15", "12:30"],
  [5, "12:30", "14:15"], [6, "14:15", "15:15"], [7, "15:15", "17:00"],
];

const state = {
  token: localStorage.getItem(TOKEN_KEY) || "",
  user: null,
  settings: {},
  users: [],
  classes: [],            // [{ key, name, homeroom, teacher, subject }]
  tt: new Map(),          // "週|節|年|班" → { teacher, subject }
  ttRows: [],
  maxPeriod: 7,
  date: "",
  period: 1,
  dayRecords: [],
  dayRecordsDate: "",
  form: null,
  timetablePending: null,
};

/* ---------------- 小工具 ---------------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function pad2(n) { return String(n).padStart(2, "0"); }
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function thisMonth() { return todayStr().slice(0, 7); }
function weekdayOf(dateStr) { return new Date(dateStr + "T00:00:00").getDay(); }
function monthRange(month) { return { from: `${month}-01`, to: `${month}-31` }; }
function splitList(s) { return String(s || "").split(/[,，]/).map((x) => x.trim()).filter(Boolean); }
function shortDate(d) { return `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`; }
function userLabel(u) { return u ? `${u.title ? u.title + " " : ""}${u.name}` : ""; }

function checkItems() { return splitList(state.settings.checkItems); }
function normalItem() { return checkItems()[0] || "正常"; }
function itemsOf(rec) { return splitList(rec.items); }
function isFlagged(rec) { return !!rec.note || itemsOf(rec).some((x) => x !== normalItem()); }
function recordSummary(rec) { return [...itemsOf(rec), rec.note ? NOTE_LABEL : ""].filter(Boolean).join("、"); }

function parseClassKey(key) {
  const m = /^(\d+)-(\d+)$/.exec(key);
  return m ? { grade: Number(m[1]), classNo: Number(m[2]) } : null;
}
function defaultClassName(grade, classNo) { return `${GRADE_NAMES[grade] || grade}${STEMS[classNo - 1] || classNo}`; }

let toastTimer = null;
function toast(msg, isError = false) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.toggle("error", isError);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, isError ? 4500 : 2000);
}

let busyCount = 0;
function setBusy(on) {
  busyCount += on ? 1 : -1;
  $("#busy").hidden = busyCount <= 0;
}

async function api(action, payload = {}, { quiet = false } = {}) {
  if (!quiet) setBusy(true);
  try {
    let res;
    try {
      res = await fetch(API_URL, { method: "POST", body: JSON.stringify({ action, payload, token: state.token }) });
    } catch (err) {
      throw new Error("無法連線到伺服器，請確認網路是否正常");
    }
    const body = await res.json().catch(() => ({ ok: false, error: `伺服器回應格式錯誤（HTTP ${res.status}）` }));
    if (!body.ok) {
      if (body.code === "AUTH") {
        logoutLocal();
        throw new Error(body.error || "請重新登入");
      }
      throw new Error(body.error || "操作失敗");
    }
    return body.data;
  } finally {
    if (!quiet) setBusy(false);
  }
}

function formData(form) {
  const o = {};
  new FormData(form).forEach((v, k) => { o[k] = typeof v === "string" ? v.trim() : v; });
  return o;
}
function showFormError(form, msg) {
  const el = $("[data-error]", form);
  if (el) el.textContent = msg || "";
}

/* ---------------- 啟動與登入 ---------------- */

function showView(id) {
  ["viewLogin", "viewSetup", "viewConfig", "app"].forEach((v) => { $("#" + v).hidden = v !== id; });
}

async function start() {
  if (!API_URL) { showView("viewConfig"); return; }
  if (state.token) {
    try {
      await loadInit();
      enterApp();
      return;
    } catch (err) {
      if (state.token) toast(err.message, true);
    }
  }
  try {
    const b = await api("bootstrap");
    $$("[data-school]").forEach((el) => { el.textContent = b.schoolName || ""; });
    showView(b.needsSetup ? "viewSetup" : "viewLogin");
  } catch (err) {
    showView("viewLogin");
    toast(err.message, true);
  }
}

function logoutLocal() {
  state.token = "";
  localStorage.removeItem(TOKEN_KEY);
  state.user = null;
  showView("viewLogin");
}

async function afterAuth(result) {
  state.token = result.token;
  localStorage.setItem(TOKEN_KEY, result.token);
  await loadInit();
  enterApp();
}

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  showFormError(form, "");
  try {
    await afterAuth(await api("login", formData(form)));
    form.reset();
  } catch (err) { showFormError(form, err.message); }
});

$("#setupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  showFormError(form, "");
  try {
    await afterAuth(await api("setupAdmin", formData(form)));
  } catch (err) { showFormError(form, err.message); }
});

async function loadInit() {
  const d = await api("init");
  state.user = d.user;
  state.settings = d.settings;
  state.users = d.users;
  state.classes = d.classes;
  setTimetable(d.timetable);
}

function setTimetable(rows) {
  state.tt = new Map();
  let maxP = 0;
  rows.forEach(([wd, p, g, c, teacher, subject]) => {
    state.tt.set(`${wd}|${p}|${g}|${c}`, { teacher, subject });
    if (p > maxP) maxP = p;
  });
  state.maxPeriod = maxP || 7;
  state.ttRows = rows;
}

/** 某班在某日某節的課（一般班級查課表；其他班級用固定的科目與老師）。 */
function lessonOf(cls, dateStr, period) {
  const k = parseClassKey(cls.key);
  if (k) return state.tt.get(`${weekdayOf(dateStr)}|${period}|${k.grade}|${k.classNo}`) || null;
  return null;
}
function prefillOf(cls, dateStr, period) {
  const l = lessonOf(cls, dateStr, period);
  if (l) return { subject: l.subject, teacher: l.teacher };
  if (!parseClassKey(cls.key)) return { subject: cls.subject || "", teacher: cls.teacher || cls.homeroom || "" };
  return { subject: "", teacher: "" };
}

function enterApp() {
  showView("app");
  const u = state.user;
  $("#topUser").textContent = `${state.settings.schoolName}・${userLabel(u)}`;
  $("[data-admin]").hidden = u.role !== "admin";
  $("#meName").textContent = userLabel(u);
  $("#meInfo").textContent = `帳號：${u.username}・${u.role === "admin" ? "管理員" : "巡堂人員"}`;
  // 換人登入時清掉上一位使用者的畫面狀態
  $$("#adminNav button").forEach((b) => b.classList.toggle("active", b.dataset.sub === "report"));
  $("#qUser").innerHTML = "";
  state.dayRecords = [];
  state.dayRecordsDate = "";
  if (!state.date) state.date = todayStr();
  $("#pDate").value = state.date;
  state.period = guessPeriod();
  switchTab("Patrol");
}

function guessPeriod() {
  const saved = Number(sessionStorage.getItem("patrol.period"));
  if (saved) return Math.min(saved, state.maxPeriod);
  const d = new Date();
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const hit = PERIOD_TIMES.find(([, s, e]) => hm >= s && hm < e);
  return hit ? Math.min(hit[0], state.maxPeriod) : 1;
}

/* ---------------- 分頁切換 ---------------- */

function switchTab(name) {
  $$(".tab").forEach((t) => { t.hidden = t.id !== "tab" + name; });
  $$("#tabbar button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  window.scrollTo(0, 0);
  if (name === "Patrol") loadDay(true);
  if (name === "Mine") loadMine();
  if (name === "Admin") switchSub($("#adminNav .active")?.dataset.sub || "report");
}

$("#tabbar").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (b) switchTab(b.dataset.tab);
});

/* ---------------- 值班 ---------------- */

function dutyMap() {
  let duty = {}, titles = {};
  try { duty = JSON.parse(state.settings.duty || "{}"); } catch (e) { /* ignore */ }
  try { titles = JSON.parse(state.settings.dutyTitles || "{}"); } catch (e) { /* ignore */ }
  const out = {};
  [1, 2, 3, 4, 5].forEach((wd) => {
    let u = state.users.find((x) => x.id === duty[wd] && x.active);
    // 沒有指定時，依職稱自動對應（例如星期一 → 職稱為「教務主任」的帳號）
    if (!u && titles[wd]) u = state.users.find((x) => x.active && x.title === titles[wd]);
    out[wd] = u || null;
  });
  return out;
}

/* ---------------- 巡堂 ---------------- */

$("#pDate").addEventListener("change", (e) => {
  state.date = e.target.value || todayStr();
  loadDay(true);
});

async function loadDay(force) {
  if (force || state.dayRecordsDate !== state.date) {
    renderPatrol();
    try {
      state.dayRecords = await api("getDay", { date: state.date }, { quiet: state.dayRecords.length > 0 });
      state.dayRecordsDate = state.date;
    } catch (err) { toast(err.message, true); }
  }
  renderPatrol();
}

function recordsFor(period) {
  return state.dayRecords.filter((r) => r.date === state.date && r.period === period);
}
function recordForClass(period, key) {
  const list = recordsFor(period).filter((r) => r.classKey === key);
  return list.find((r) => r.userId === state.user.id) || list[0] || null;
}

function classGroups() {
  const groups = new Map();
  state.classes.forEach((c) => {
    const k = parseClassKey(c.key);
    const g = k ? `${GRADE_NAMES[k.grade] || k.grade} 年級` : "其他";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(c);
  });
  return groups;
}

function renderPatrol() {
  const wd = weekdayOf(state.date);
  $("#pWeekday").textContent = "星期" + WEEKDAY_NAMES[wd];
  const duty = dutyMap()[wd];
  const dutyEl = $("#pDuty");
  if (wd === 0 || wd === 6) {
    dutyEl.textContent = "假日沒有課表資料";
    dutyEl.className = "duty other";
  } else if (duty) {
    const mine = duty.id === state.user.id;
    dutyEl.innerHTML = `本日值班：<strong>${esc(userLabel(duty))}</strong>${mine ? "" : "（您目前為代巡，紀錄會記在您的名下）"}`;
    dutyEl.className = mine ? "duty" : "duty other";
  } else {
    dutyEl.textContent = "本日未設定值班人員";
    dutyEl.className = "duty";
  }

  const periodsEl = $("#pPeriods");
  periodsEl.style.gridTemplateColumns = `repeat(${state.maxPeriod}, 1fr)`;
  periodsEl.innerHTML = Array.from({ length: state.maxPeriod }, (_, i) => {
    const p = i + 1;
    const n = new Set(recordsFor(p).map((r) => r.classKey)).size;
    return `<button data-p="${p}" class="${p === state.period ? "active" : ""}">第${p}節<small>${n ? n + " 班" : "&nbsp;"}</small></button>`;
  }).join("");

  const grid = $("#pGrid");
  if (!state.classes.length) {
    grid.innerHTML = `<div class="card empty">尚未匯入課表。${state.user.role === "admin" ? "請到「管理 → 課表」匯入。" : "請管理員先匯入課表。"}</div>`;
    $("#pProgress").textContent = "";
    $("#pBulk").hidden = true;
    return;
  }

  let withClass = 0, doneWithClass = 0, done = 0;
  let html = "";
  classGroups().forEach((list, title) => {
    html += `<div class="grade"><div class="grade-title">${esc(title)}</div><div class="classes">`;
    list.forEach((c) => {
      const lesson = lessonOf(c, state.date, state.period);
      const rec = recordForClass(state.period, c.key);
      if (rec) done++;
      if (lesson) { withClass++; if (rec) doneWithClass++; }
      let cls = "cls", sub, mark = "";
      if (rec) {
        const flag = isFlagged(rec);
        cls += flag ? " flag" : " done";
        sub = recordSummary(rec);
        mark = flag ? "⚠" : "✓";
      } else if (lesson) {
        sub = lesson.subject;
      } else if (!parseClassKey(c.key)) {
        sub = c.subject || "";
      } else {
        sub = "無課";
        cls += " noclass";
      }
      html += `<button class="${cls}" data-key="${esc(c.key)}"><div class="cn">${esc(c.name)}</div><div class="cs">${esc(sub)}</div>${mark ? `<span class="mark">${mark}</span>` : ""}</button>`;
    });
    html += "</div></div>";
  });
  grid.innerHTML = html;
  $("#pProgress").textContent = `第 ${state.period} 節：已記錄 ${done} 班（本節有課 ${withClass} 班，已巡 ${doneWithClass} 班）`;
  const remaining = withClass - doneWithClass;
  $("#pBulk").hidden = remaining <= 0;
  $("#pBulk").textContent = `其餘 ${remaining} 個有課班級全部記為「${normalItem()}」`;
}

$("#pPeriods").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-p]");
  if (!b) return;
  state.period = Number(b.dataset.p);
  sessionStorage.setItem("patrol.period", state.period);
  renderPatrol();
});

$("#pGrid").addEventListener("click", (e) => {
  const b = e.target.closest("button.cls");
  if (!b) return;
  const cls = state.classes.find((c) => c.key === b.dataset.key);
  const rec = recordForClass(state.period, cls.key);
  if (rec && rec.userId !== state.user.id && state.user.role !== "admin") {
    toast(`此班本節已由 ${rec.userName} 記錄`);
    return;
  }
  openRecordForm(rec || {
    date: state.date, period: state.period, classKey: cls.key, className: cls.name,
    ...prefillOf(cls, state.date, state.period), items: normalItem(), note: "",
  }, () => renderPatrol());
});

$("#pBulk").addEventListener("click", async () => {
  const targets = state.classes.filter((c) => lessonOf(c, state.date, state.period) && !recordForClass(state.period, c.key));
  if (!targets.length) return;
  const names = targets.map((c) => c.name).join("、");
  if (!confirm(`將第 ${state.period} 節以下 ${targets.length} 個班級記為「${normalItem()}」：\n${names}\n\n確定嗎？`)) return;
  const records = targets.map((c) => ({
    date: state.date, period: state.period, classKey: c.key, ...prefillOf(c, state.date, state.period),
    items: [normalItem()], note: "",
  }));
  try {
    const saved = await api("saveRecords", { records });
    mergeDayRecords(saved);
    renderPatrol();
    toast(`已記錄 ${saved.length} 個班級`);
  } catch (err) { toast(err.message, true); }
});

function mergeDayRecords(saved) {
  saved.forEach((r) => {
    const i = state.dayRecords.findIndex((x) => x.id === r.id);
    if (i >= 0) state.dayRecords[i] = r; else if (r.date === state.dayRecordsDate) state.dayRecords.push(r);
  });
}

/* ---------------- 紀錄表單 ---------------- */

function openRecordForm(rec, onDone) {
  state.form = { rec, onDone, items: new Set(itemsOf(rec)) };
  const wd = weekdayOf(rec.date);
  $("#fTitle").textContent = `${rec.className}　第 ${rec.period} 節`;
  $("#fSub").textContent = `${shortDate(rec.date)}（${WEEKDAY_NAMES[wd]}）${rec.id && rec.userId !== state.user.id ? "・巡堂人員：" + rec.userName : ""}`;
  $("#fSubject").value = rec.subject || "";
  $("#fTeacher").value = rec.teacher || "";
  $("#fNote").value = rec.note || "";
  $("#fDelete").hidden = !rec.id;
  $("#fError").textContent = "";
  renderFormItems();
  $("#recSheet").hidden = false;
  $(".sheet-body", $("#recSheet")).scrollTop = 0;
}

function renderFormItems() {
  const f = state.form;
  const normal = normalItem();
  $("#fItems").innerHTML = checkItems().map((x) =>
    `<button type="button" class="chip${f.items.has(x) ? " on" : ""}${x === normal ? "" : " bad"}" data-item="${esc(x)}">${f.items.has(x) ? "☑" : "☐"} ${esc(x)}</button>`
  ).join("");
}

$("#fItems").addEventListener("click", (e) => {
  const b = e.target.closest("[data-item]");
  if (!b) return;
  const s = state.form.items, x = b.dataset.item, normal = normalItem();
  if (s.has(x)) s.delete(x);
  else {
    // 「正常」與其他項目互斥
    if (x === normal) s.clear(); else s.delete(normal);
    s.add(x);
  }
  renderFormItems();
});

$("#fSave").addEventListener("click", async () => {
  const f = state.form;
  const items = checkItems().filter((x) => f.items.has(x));
  const note = $("#fNote").value.trim();
  if (!items.length && !note) { $("#fError").textContent = "請勾選巡堂記錄，或填寫狀況說明"; return; }
  if (items.some((x) => x !== normalItem()) && !note) {
    if (!confirm("建議在「狀況說明」記錄對象與處理情形。\n\n仍要直接儲存嗎？")) return;
  }
  const rec = {
    id: f.rec.id || undefined, date: f.rec.date, period: f.rec.period, classKey: f.rec.classKey,
    subject: $("#fSubject").value, teacher: $("#fTeacher").value, items, note,
  };
  try {
    const saved = await api("saveRecords", { records: [rec] });
    mergeDayRecords(saved);
    closeSheet("#recSheet");
    toast(`已儲存 ${f.rec.className}`);
    f.onDone && f.onDone(saved[0]);
  } catch (err) { $("#fError").textContent = err.message; }
});

$("#fDelete").addEventListener("click", async () => {
  const f = state.form;
  if (!confirm(`確定刪除 ${f.rec.className} 第 ${f.rec.period} 節的紀錄？`)) return;
  try {
    await api("deleteRecord", { id: f.rec.id });
    state.dayRecords = state.dayRecords.filter((r) => r.id !== f.rec.id);
    closeSheet("#recSheet");
    toast("已刪除");
    f.onDone && f.onDone(null);
  } catch (err) { $("#fError").textContent = err.message; }
});

function closeSheet(sel) { $(sel).hidden = true; }
$$(".sheet-backdrop").forEach((bd) => {
  bd.addEventListener("click", (e) => {
    if (e.target === bd || e.target.closest("[data-close]")) bd.hidden = true;
  });
});

/* ---------------- 紀錄清單（我的紀錄／紀錄查詢） ---------------- */

function renderRecordList(container, records, { showUser = false } = {}) {
  if (!records.length) { container.innerHTML = `<div class="card empty">沒有紀錄</div>`; container.onclick = null; return; }
  const groups = new Map();
  records.forEach((r) => {
    const k = `${r.date}|${r.period}|${showUser ? r.userName : ""}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  });
  let html = "";
  [...groups.keys()].sort().reverse().forEach((k) => {
    const list = groups.get(k);
    const [d, p, who] = k.split("|");
    const flagged = list.filter(isFlagged).length;
    html += `<div class="day-group"><div class="day-title">${shortDate(d)}（${WEEKDAY_NAMES[weekdayOf(d)]}）第${p}節${who ? "・" + esc(who) : ""}
      <span class="muted">共 ${list.length} 班${flagged ? `，<b class="warn">${flagged} 班需關注</b>` : ""}</span></div>`;
    const show = list.filter(isFlagged);
    const normal = list.length - show.length;
    show.forEach((r) => {
      html += `<div class="rec flag" data-id="${esc(r.id)}">
        <div class="rc">${esc(r.className)}</div>
        <div class="rd"><div>${esc(recordSummary(r))}　<span class="rm">${esc(r.subject)} ${esc(r.teacher)}</span></div>
        ${r.note ? `<div class="rm">${esc(r.note)}</div>` : ""}</div></div>`;
    });
    if (normal) {
      html += `<details class="normal-list"><summary>${normal} 班「${esc(normalItem())}」</summary>${list.filter((r) => !isFlagged(r)).map((r) =>
        `<div class="rec" data-id="${esc(r.id)}"><div class="rc">${esc(r.className)}</div><div class="rd rm">${esc(r.subject)} ${esc(r.teacher)}</div></div>`).join("")}</details>`;
    }
    html += "</div>";
  });
  container.innerHTML = html;
  container.onclick = (e) => {
    const el = e.target.closest(".rec");
    if (!el) return;
    const rec = records.find((r) => r.id === el.dataset.id);
    if (rec.userId !== state.user.id && state.user.role !== "admin") return;
    openRecordForm(rec, (saved) => {
      const i = records.findIndex((r) => r.id === rec.id);
      if (saved) records[i] = saved; else records.splice(i, 1);
      renderRecordList(container, records, { showUser });
      state.dayRecordsDate = "";
    });
  };
}

$("#mMonth").addEventListener("change", loadMine);
async function loadMine() {
  if (!$("#mMonth").value) $("#mMonth").value = thisMonth();
  try {
    renderRecordList($("#mList"), await api("listRecords", monthRange($("#mMonth").value)));
  } catch (err) { toast(err.message, true); }
}

/* ---------------- 管理 ---------------- */

$("#adminNav").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-sub]");
  if (b) switchSub(b.dataset.sub);
});

function switchSub(name) {
  $$("#adminNav button").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
  $$("#tabAdmin .sub").forEach((s) => { s.hidden = s.dataset.sub !== name; });
  ({
    report: initReport, records: loadQuery, users: loadUsers, duty: renderDuty,
    classes: () => renderClassEditor(state.classes), timetable: renderTimetableInfo, settings: renderSettings,
  })[name]();
}

function userOptions(includeAll, allLabel) {
  return (includeAll ? `<option value="">${allLabel}</option>` : "") +
    state.users.filter((u) => u.active).map((u) => `<option value="${esc(u.id)}">${esc(userLabel(u))}</option>`).join("");
}

async function refreshUsers() {
  state.users = (await api("init", {}, { quiet: true })).users;
}

/* 紀錄查詢 */
["#qMonth", "#qUser", "#qAbnormal"].forEach((s) => $(s).addEventListener("change", loadQuery));
async function loadQuery() {
  if (!$("#qMonth").value) $("#qMonth").value = thisMonth();
  if (!$("#qUser").options.length) $("#qUser").innerHTML = userOptions(true, "全部人員");
  try {
    let recs = await api("listRecords", { ...monthRange($("#qMonth").value), userId: $("#qUser").value });
    if ($("#qAbnormal").checked) recs = recs.filter(isFlagged);
    renderRecordList($("#qList"), recs, { showUser: true });
  } catch (err) { toast(err.message, true); }
}

/* 帳號 */
let usersCache = [];
async function loadUsers() {
  try {
    usersCache = await api("listUsers");
    $("#uList").innerHTML = usersCache.map((u) => `
      <div class="list-item">
        <div><strong>${esc(u.name)}</strong>${u.title ? `　${esc(u.title)}` : ""}
          ${u.role === "admin" ? '<span class="tag admin">管理員</span>' : ""}${u.active ? "" : '<span class="tag off">停用</span>'}
          <div class="muted">帳號：${esc(u.username)}</div></div>
        <button class="btn sm" data-uid="${esc(u.id)}">編輯</button>
      </div>`).join("") || `<div class="empty">尚無帳號</div>`;
  } catch (err) { toast(err.message, true); }
}

$("#uAdd").addEventListener("click", () => openUserForm(null));
$("#uList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-uid]");
  if (b) openUserForm(usersCache.find((u) => u.id === b.dataset.uid));
});

let editingUser = null;
function openUserForm(u) {
  editingUser = u;
  const form = $("#userForm");
  form.reset();
  showFormError(form, "");
  $("#uTitle").textContent = u ? "編輯帳號" : "新增帳號";
  $("#uPwLabel").textContent = u ? "重設密碼（不改請留空）" : "密碼（至少 6 字元）";
  $("#uActiveWrap").hidden = !u;
  if (u) {
    form.username.value = u.username;
    form.name.value = u.name;
    form.title.value = u.title;
    form.role.value = u.role;
    form.active.checked = u.active;
  }
  $("#userSheet").hidden = false;
}

$("#userForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const payload = { ...formData(form), active: editingUser ? form.active.checked : true };
  if (editingUser) payload.id = editingUser.id;
  if (!payload.password) delete payload.password;
  try {
    await api("saveUser", payload);
    closeSheet("#userSheet");
    toast("已儲存帳號");
    await loadUsers();
    await refreshUsers();
    $("#qUser").innerHTML = "";
  } catch (err) { showFormError(form, err.message); }
});

/* 值班 */
function renderDuty() {
  const auto = dutyMap();
  let titles = {};
  try { titles = JSON.parse(state.settings.dutyTitles || "{}"); } catch (e) { /* ignore */ }
  $("#dList").innerHTML = [1, 2, 3, 4, 5].map((wd) => `
    <label>星期${WEEKDAY_NAMES[wd]}${titles[wd] ? `（${esc(titles[wd])}）` : ""}
      <select data-wd="${wd}"><option value="">（未指定）</option>${userOptions(false)}</select></label>`).join("");
  $$("#dList select").forEach((s) => { s.value = auto[s.dataset.wd]?.id || ""; });
}

$("#dSave").addEventListener("click", async () => {
  const duty = {};
  $$("#dList select").forEach((s) => { if (s.value) duty[s.dataset.wd] = s.value; });
  try {
    state.settings = await api("saveSettings", { duty: JSON.stringify(duty) });
    toast("已儲存值班表");
  } catch (err) { toast(err.message, true); }
});

/* 班級 */
function renderClassEditor(classes) {
  $("#clsList").innerHTML = `<div class="cls-edit head"><span>班級</span><span>級任</span><span>科目</span><span>任課老師</span><span></span></div>` +
    classes.map((c) => {
      const regular = !!parseClassKey(c.key);
      return `<div class="cls-edit" data-key="${esc(c.key)}">
        <input data-k="name" value="${esc(c.name)}" aria-label="班級名稱">
        <input data-k="homeroom" value="${esc(c.homeroom)}" aria-label="級任">
        ${regular ? `<span class="muted small">依課表</span><span></span><span></span>` :
          `<input data-k="subject" value="${esc(c.subject)}" aria-label="科目"><input data-k="teacher" value="${esc(c.teacher)}" aria-label="任課老師">
           <button class="icon-btn" data-del title="刪除">✕</button>`}
      </div>`;
    }).join("");
}
function readClassEditor() {
  return $$("#clsList .cls-edit[data-key]").map((row) => {
    const o = { key: row.dataset.key };
    $$("input", row).forEach((i) => { o[i.dataset.k] = i.value.trim(); });
    return o;
  });
}
$("#clsList").addEventListener("click", (e) => {
  if (e.target.closest("[data-del]")) e.target.closest(".cls-edit").remove();
});
$("#clsAdd").addEventListener("click", () => {
  const list = readClassEditor();
  list.push({ key: "x-" + Date.now().toString(36), name: "", homeroom: "", subject: "", teacher: "" });
  renderClassEditor(list);
  $$("#clsList .cls-edit input[data-k=name]").pop().focus();
});
$("#clsSave").addEventListener("click", async () => {
  try {
    state.classes = await api("saveClasses", { classes: readClassEditor() });
    renderClassEditor(state.classes);
    toast("已儲存班級設定");
  } catch (err) { toast(err.message, true); }
});

/* 設定 */
function renderSettings() {
  const s = state.settings;
  $("#sTitle").value = s.reportTitle || "";
  $("#sSchool").value = s.schoolName || "";
  $("#sItems").value = s.checkItems || "";
  $("#sSign").value = s.signTitles || "";
  $("#sNotes").value = s.reportNotes || "";
}

$("#sSave").addEventListener("click", async () => {
  try {
    state.settings = await api("saveSettings", {
      reportTitle: $("#sTitle").value.trim(), schoolName: $("#sSchool").value.trim(), checkItems: $("#sItems").value.trim(),
      signTitles: $("#sSign").value.trim(), reportNotes: $("#sNotes").value.trim(),
    });
    $("#topUser").textContent = `${state.settings.schoolName}・${userLabel(state.user)}`;
    toast("已儲存設定");
  } catch (err) { toast(err.message, true); }
});

/* ---------------- 課表匯入 ---------------- */

const CN_NUM = { "零": 0, "〇": 0, "一": 1, "ㄧ": 1, "二": 2, "兩": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10, "日": 7, "天": 7 };
function parseNum(s) {
  s = String(s ?? "").trim();
  const m = s.match(/\d+/);
  if (m) return Number(m[0]);
  const chars = s.replace(/[第週周星期年級班節禮拜\s]/g, "");
  if (!chars) return NaN;
  if (chars === "十") return 10;
  if (chars.startsWith("十")) return 10 + (CN_NUM[chars[1]] || 0);
  if (chars.length === 2 && chars[1] === "十") return CN_NUM[chars[0]] * 10;
  if (chars.length === 3 && chars[1] === "十") return CN_NUM[chars[0]] * 10 + CN_NUM[chars[2]];
  if (STEMS.includes(chars[0])) return STEMS.indexOf(chars[0]) + 1;
  return CN_NUM[chars[0]] ?? NaN;
}
function parseWeekday(s) {
  const t = String(s ?? "").trim().toLowerCase();
  const en = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].findIndex((d) => t.startsWith(d));
  if (en >= 0) return en;
  return parseNum(t);
}

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c).trim()));
}

function decodeText(buf) {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf).replace(/^﻿/, ""); }
  catch (e) { return new TextDecoder("big5").decode(buf); }
}

function loadSheetJS() {
  if (window.XLSX) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    s.onload = resolve;
    s.onerror = () => reject(new Error("無法載入 Excel 讀取元件，請改用 CSV 檔"));
    document.head.appendChild(s);
  });
}

const TT_FIELDS = [
  ["weekday", /星期|週次|週別|weekday|day/i, "星期"],
  ["period", /節/, "節次"],
  ["grade", /年級/, "年級"],
  ["classNo", /班/, "班級"],
  ["teacher", /教師|老師|teacher/i, "教師姓名"],
  ["subject", /課程|科目|課名|subject/i, "課程名稱"],
];

function parseTimetable(rows) {
  const header = rows[0].map((h) => String(h).trim());
  const idx = {}, used = new Set();
  TT_FIELDS.forEach(([key, re]) => {
    const i = header.findIndex((h, j) => !used.has(j) && re.test(h));
    if (i >= 0) { idx[key] = i; used.add(i); }
  });
  const missing = TT_FIELDS.filter(([k]) => idx[k] === undefined).map((f) => f[2]);
  if (missing.length) throw new Error(`找不到這些欄位：${missing.join("、")}。目前的表頭是：${header.join("、")}`);
  const out = [], errors = [], seen = new Map();
  rows.slice(1).forEach((r, n) => {
    const wd = parseWeekday(r[idx.weekday]), p = parseNum(r[idx.period]), g = parseNum(r[idx.grade]), c = parseNum(r[idx.classNo]);
    if (!(wd >= 1 && wd <= 5) || !(p >= 1 && p <= 10) || !(g >= 1) || !(c >= 1)) {
      errors.push(`第 ${n + 2} 列：${r.join(" / ")}`);
      return;
    }
    const key = `${wd}|${p}|${g}|${c}`;
    const teacher = String(r[idx.teacher] ?? "").trim(), subject = String(r[idx.subject] ?? "").trim();
    if (seen.has(key)) {
      // 同一班同一節有兩筆（例如分組上課）：合併教師與科目。
      const prev = out[seen.get(key)];
      if (teacher && !prev[4].split("、").includes(teacher)) prev[4] += "、" + teacher;
      if (subject && !prev[5].split("、").includes(subject)) prev[5] += "、" + subject;
      return;
    }
    seen.set(key, out.length);
    out.push([wd, p, g, c, teacher, subject]);
  });
  return { rows: out, errors };
}

/** 由課表產生一般班級清單：班名用甲乙丙…，級任為該班上課節數最多的老師。 */
function classesFromTimetable(rows) {
  const counts = new Map();
  rows.forEach(([, , g, c, teacher]) => {
    const key = `${g}-${c}`;
    if (!counts.has(key)) counts.set(key, new Map());
    teacher.split("、").filter(Boolean).forEach((t) => counts.get(key).set(t, (counts.get(key).get(t) || 0) + 1));
  });
  return [...counts.keys()]
    .map((key) => {
      const { grade, classNo } = parseClassKey(key);
      const top = [...counts.get(key).entries()].sort((a, b) => b[1] - a[1])[0];
      return { key, grade, classNo, name: defaultClassName(grade, classNo), homeroom: top ? top[0] : "" };
    })
    .sort((a, b) => a.grade - b.grade || a.classNo - b.classNo)
    .map(({ key, name, homeroom }) => ({ key, name, homeroom, subject: "", teacher: "" }));
}

$("#tFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const prev = $("#tPreview");
  prev.innerHTML = "";
  try {
    const buf = await file.arrayBuffer();
    let rows;
    if (/\.xlsx?$/i.test(file.name)) {
      await loadSheetJS();
      const wb = window.XLSX.read(buf, { type: "array" });
      rows = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false });
    } else {
      rows = parseCSV(decodeText(buf));
    }
    if (rows.length < 2) throw new Error("檔案沒有資料");
    const result = parseTimetable(rows);
    const classes = classesFromTimetable(result.rows);
    const others = state.classes.filter((c) => !parseClassKey(c.key));
    state.timetablePending = { rows: result.rows, classes: [...classes, ...others] };
    prev.innerHTML = `
      <p>讀取到 <strong>${result.rows.length}</strong> 筆課程、<strong>${classes.length}</strong> 個班級${others.length ? `（另保留 ${others.length} 個其他班級）` : ""}。自動判斷的級任如下，匯入後可到「班級」修改：</p>
      <div class="hr-preview">${classes.map((c) => `<span><b>${esc(c.name)}</b> ${esc(c.homeroom)}</span>`).join("")}</div>
      ${result.errors.length ? `<p class="form-error">有 ${result.errors.length} 列無法辨識，將略過：<br>${result.errors.slice(0, 5).map(esc).join("<br>")}</p>` : ""}
      <button class="btn primary block" id="tConfirm">確認匯入（取代目前課表）</button>`;
  } catch (err) {
    state.timetablePending = null;
    prev.innerHTML = `<p class="form-error">${esc(err.message)}</p>`;
  }
});

$("#tPreview").addEventListener("click", async (e) => {
  if (!e.target.closest("#tConfirm") || !state.timetablePending) return;
  try {
    const r = await api("importTimetable", state.timetablePending);
    setTimetable(state.timetablePending.rows);
    state.classes = r.classes;
    state.timetablePending = null;
    $("#tPreview").innerHTML = `<p>✓ 已匯入 ${r.rows} 筆課程、${r.classes.length} 個班級。</p>`;
    $("#tFile").value = "";
    renderTimetableInfo();
  } catch (err) { toast(err.message, true); }
});

function renderTimetableInfo() {
  const el = $("#tCurrent");
  const regular = state.classes.filter((c) => parseClassKey(c.key));
  if (!state.ttRows.length) { el.innerHTML = `<p class="muted">尚未匯入課表。</p>`; return; }
  el.innerHTML = `<p class="muted">共 ${state.ttRows.length} 筆課程。選擇班級查看週課表：</p>
    <select id="tClass">${regular.map((c) => `<option value="${esc(c.key)}">${esc(c.name)}（${esc(c.homeroom)}）</option>`).join("")}</select>
    <div id="tGrid" style="overflow-x:auto;margin-top:8px"></div>`;
  const draw = () => {
    const { grade, classNo } = parseClassKey($("#tClass").value);
    let html = `<table class="simple"><tr><th>節</th>${[1, 2, 3, 4, 5].map((d) => `<th>${WEEKDAY_NAMES[d]}</th>`).join("")}</tr>`;
    for (let p = 1; p <= state.maxPeriod; p++) {
      html += `<tr><td>${p}</td>${[1, 2, 3, 4, 5].map((d) => {
        const t = state.tt.get(`${d}|${p}|${grade}|${classNo}`);
        return `<td>${t ? `${esc(t.subject)}<div class="muted">${esc(t.teacher)}</div>` : ""}</td>`;
      }).join("")}</tr>`;
    }
    $("#tGrid").innerHTML = html + "</table>";
  };
  $("#tClass").addEventListener("change", draw);
  if (regular.length) draw();
}

/* ---------------- 報表 ---------------- */

function initReport() {
  if (!$("#rMonth").value) $("#rMonth").value = thisMonth();
  const cur = $("#rUser").value;
  $("#rUser").innerHTML = userOptions(true, "全部人員");
  $("#rUser").value = cur;
}

$("#rMake").addEventListener("click", async () => {
  const month = $("#rMonth").value;
  if (!month) { toast("請選擇月份", true); return; }
  const userId = $("#rUser").value;
  try {
    const recs = await api("listRecords", { ...monthRange(month), userId });
    if (!recs.length) { toast("這個月份沒有巡堂紀錄", true); return; }
    $("#printPages").innerHTML = $("#rType").value === "list" ? renderListReport(month, recs) : renderFormReport(recs);
    document.body.classList.add("printing");
    $("#printView").hidden = false;
    $("#app").hidden = true;
    window.scrollTo(0, 0);
  } catch (err) { toast(err.message, true); }
});

$("#printBack").addEventListener("click", () => {
  document.body.classList.remove("printing");
  $("#printView").hidden = true;
  $("#app").hidden = false;
});
$("#printGo").addEventListener("click", () => window.print());

function rocDate(d) {
  return { y: Number(d.slice(0, 4)) - 1911, m: Number(d.slice(5, 7)), day: Number(d.slice(8)) };
}

function signRow() {
  const titles = splitList(state.settings.signTitles);
  return `<table class="rpt-sign"><tr>${titles.map((t) => `<td><span>${esc(t)}：</span></td>`).join("")}</tr></table>`;
}
function notesBlock() {
  const notes = (state.settings.reportNotes || "").split("\n").map((x) => x.trim()).filter(Boolean);
  if (!notes.length) return "";
  return `<div class="rpt-notes">說明：<ol>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ol></div>`;
}

/** 學校格式：每一次巡堂（日期＋節次＋巡堂人員）一份，列出全部班級。 */
function renderFormReport(recs) {
  const sessions = new Map();
  recs.forEach((r) => {
    const k = `${r.date}|${pad2(r.period)}|${r.userId}`;
    if (!sessions.has(k)) sessions.set(k, []);
    sessions.get(k).push(r);
  });
  const items = checkItems();
  const box = (on, label) => `<span class="ck">${on ? "☑" : "☐"}${esc(label)}</span>`;
  return [...sessions.keys()].sort().map((k) => {
    const list = sessions.get(k);
    const { date, period } = list[0];
    const d = rocDate(date);
    const byKey = new Map(list.map((r) => [r.classKey, r]));
    const rows = [...state.classes];
    // 已不在班級設定中的班級（例如被刪除的培力班）仍要印出
    list.forEach((r) => { if (!rows.some((c) => c.key === r.classKey)) rows.push({ key: r.classKey, name: r.className, homeroom: r.homeroom }); });
    const body = rows.map((c) => {
      const r = byKey.get(c.key);
      const other = !parseClassKey(c.key);
      const has = new Set(r ? itemsOf(r) : []);
      return `<tr><td>${esc(c.name)}</td><td>${esc(r ? r.homeroom || c.homeroom : c.homeroom)}</td>
        <td>${esc(r ? r.subject : other ? c.subject : "")}</td><td>${esc(r ? r.teacher : other ? c.teacher : "")}</td>
        <td class="l">${items.map((x) => box(has.has(x), x)).join("")}${box(r && r.note, NOTE_LABEL + "：")}${r && r.note ? `<span class="note">${esc(r.note)}</span>` : ""}</td></tr>`;
    }).join("");
    return `<div class="page form">
      <table class="rpt">
        <colgroup><col style="width:10%"><col style="width:11%"><col style="width:11%"><col style="width:12%"><col></colgroup>
        <thead>
          <tr><th colspan="5" class="rpt-title">${esc(state.settings.reportTitle)}</th></tr>
          <tr><th colspan="5" class="rpt-sub">日期：<u>${d.y}</u> 年 <u>${d.m}</u> 月 <u>${d.day}</u> 日　星期&lt;<u>${WEEKDAY_NAMES[weekdayOf(date)]}</u>&gt;　節數：第 <u>${period}</u> 節</th></tr>
          <tr><th rowspan="2" class="h">班級</th><th colspan="3" class="h">教　學　者</th><th rowspan="2" class="h">巡堂記錄</th></tr>
          <tr><th class="h">級任</th><th class="h">科目</th><th class="h">任課老師</th></tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
      ${notesBlock()}${signRow()}
    </div>`;
  }).join("");
}

/** 月彙整清單：每位巡堂人員一份，只列有記錄的班級。 */
function renderListReport(month, recs) {
  const [y, m] = month.split("-").map(Number);
  const byUser = new Map();
  recs.forEach((r) => {
    if (!byUser.has(r.userId)) byUser.set(r.userId, []);
    byUser.get(r.userId).push(r);
  });
  return [...byUser.values()].map((list) => {
    const person = state.users.find((u) => u.id === list[0].userId) || { name: list[0].userName };
    const body = list.map((r) => `<tr><td>${shortDate(r.date)}</td><td>${WEEKDAY_NAMES[weekdayOf(r.date)]}</td><td>${r.period}</td>
      <td>${esc(r.className)}</td><td>${esc(r.homeroom)}</td><td>${esc(r.subject)}</td><td>${esc(r.teacher)}</td>
      <td>${esc(itemsOf(r).join("、"))}</td><td class="l">${esc(r.note)}</td></tr>`).join("");
    return `<div class="page list">
      <table class="rpt">
        <colgroup><col style="width:7%"><col style="width:5%"><col style="width:5%"><col style="width:9%"><col style="width:10%"><col style="width:11%"><col style="width:10%"><col style="width:14%"><col></colgroup>
        <thead>
          <tr><th colspan="9" class="rpt-title">${esc(state.settings.reportTitle)}（月彙整）</th></tr>
          <tr><th colspan="9" class="rpt-sub">巡堂人員：${esc(userLabel(person))}　　期間：${y - 1911} 年 ${m} 月　　共 ${list.length} 筆，需關注 ${list.filter(isFlagged).length} 筆</th></tr>
          <tr><th class="h">日期</th><th class="h">星期</th><th class="h">節</th><th class="h">班級</th><th class="h">級任</th><th class="h">科目</th><th class="h">任課老師</th><th class="h">巡堂記錄</th><th class="h">狀況說明</th></tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
      ${notesBlock()}${signRow()}
    </div>`;
  }).join("");
}

/* ---------------- 帳號 ---------------- */

$("#pwForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  showFormError(form, "");
  try {
    await api("changePassword", formData(form));
    form.reset();
    toast("密碼已變更");
  } catch (err) { showFormError(form, err.message); }
});

$("#logoutBtn").addEventListener("click", async () => {
  if (!confirm("確定要登出嗎？")) return;
  try { await api("logout"); } catch (e) { /* 即使失敗也清除本機登入 */ }
  logoutLocal();
});

start();
