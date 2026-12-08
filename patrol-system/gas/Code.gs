/**
 * 后庄國小 教學巡堂紀錄系統 — Google Apps Script 後端（單一檔案）
 *
 * 使用方式（詳見 patrol-system/README.md）：
 *   1. 建立一個新的 Google 試算表 → 擴充功能 → Apps Script。
 *   2. 把本檔全部內容貼到 Code.gs（取代原本內容）→ 儲存。
 *   3. 部署 → 新增部署作業 → 網頁應用程式；執行身分「我」、存取權「所有人」。
 *   4. 把部署得到的網址貼到前端 patrol/config.js。
 *
 * 所需分頁會在第一次呼叫時自動建立，不需要手動建立。
 *
 * 前端一律用 POST，body 為純文字 JSON：{ action, payload, token }。
 * 不設自訂 Content-Type，瀏覽器不會送 CORS preflight（Apps Script 無法處理 OPTIONS）。
 */

// 若此腳本不是從試算表「擴充功能 → Apps Script」建立的（獨立專案），
// 請在這裡填入試算表 ID；從試算表建立的話留空即可。
var SPREADSHEET_ID = "";

var TZ = "Asia/Taipei";
var SESSION_DAYS = 60;
var HASH_ROUNDS = 100;

var SCHEMAS = {
  Users: ["id", "username", "name", "title", "role", "active", "salt", "hash", "createdAt", "updatedAt"],
  Sessions: ["token", "userId", "expiresAt"],
  Settings: ["key", "value"],
  // key：一般班級為「年級-班號」（例如 1-1，對應課表）；其他班級（培力班等）為 x- 開頭。
  // teacher／subject 只用於其他班級（沒有課表時的固定任課老師與科目）。
  Classes: ["key", "name", "homeroom", "teacher", "subject", "sort"],
  Timetable: ["weekday", "period", "grade", "classNo", "teacher", "subject"],
  Records: [
    "id", "date", "weekday", "period", "classKey", "className", "homeroom", "subject", "teacher",
    "items", "note", "userId", "userName", "createdAt", "updatedAt",
  ],
  ChangeLog: ["at", "userName", "action", "detail"],
};

var DEFAULT_SETTINGS = {
  schoolName: "苗栗縣頭份市后庄國小",
  reportTitle: "115學年 苗栗縣后庄國小 教學巡堂記錄表",
  // 第一個項目視為「正常」，其餘項目為需關注。
  checkItems: "正常,坐著上課,與課表不符",
  signTitles: "巡堂人員,教學組長,教務主任,校長",
  reportNotes: "",
  duty: "{}",
  dutyTitles: JSON.stringify({ 1: "教務主任", 2: "總務主任", 3: "輔導主任", 4: "學務主任", 5: "教學組長" }),
};

// ---------------------------------------------------------------- 進入點

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return respond({ ok: false, error: "無法解析請求內容" });
  }
  return respond(handle(body.action, body.payload || {}, body.token || ""));
}

function doGet() {
  return respond({ ok: true, data: { message: "巡堂紀錄系統 API 運作中" } });
}

function respond(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function handle(action, payload, token) {
  try {
    ensureSheets();
    var route = ROUTES[action];
    if (!route) throw new Error("未知的操作：" + action);
    var user = null;
    if (route.auth !== "none") {
      user = authenticate(token);
      if (route.auth === "admin" && user.role !== "admin") throw new Error("只有管理員可以執行此操作");
    }
    var run = function () { return route.fn(payload, user, token); };
    var data = route.write ? withLock(run) : run();
    return { ok: true, data: data === undefined ? null : data };
  } catch (err) {
    var msg = err && err.message ? err.message : String(err);
    return { ok: false, error: msg, code: err && err.code ? err.code : undefined };
  }
}

var ROUTES = {
  bootstrap: { auth: "none", fn: apiBootstrap },
  setupAdmin: { auth: "none", write: true, fn: apiSetupAdmin },
  login: { auth: "none", write: true, fn: apiLogin },
  logout: { auth: "user", write: true, fn: apiLogout },
  init: { auth: "user", fn: apiInit },
  changePassword: { auth: "user", write: true, fn: apiChangePassword },
  getDay: { auth: "user", fn: apiGetDay },
  saveRecords: { auth: "user", write: true, fn: apiSaveRecords },
  deleteRecord: { auth: "user", write: true, fn: apiDeleteRecord },
  listRecords: { auth: "user", fn: apiListRecords },
  listUsers: { auth: "admin", fn: apiListUsers },
  saveUser: { auth: "admin", write: true, fn: apiSaveUser },
  saveSettings: { auth: "admin", write: true, fn: apiSaveSettings },
  saveClasses: { auth: "admin", write: true, fn: apiSaveClasses },
  importTimetable: { auth: "admin", write: true, fn: apiImportTimetable },
};

function withLock(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error("系統忙碌中，請稍後再試一次");
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------- 試算表存取

var _ss = null;
function ss() {
  if (!_ss) _ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  return _ss;
}

function ensureSheets() {
  var existing = {};
  ss().getSheets().forEach(function (s) { existing[s.getName()] = true; });
  Object.keys(SCHEMAS).forEach(function (name) {
    if (existing[name]) return;
    var sh = ss().insertSheet(name);
    var cols = SCHEMAS[name].length;
    // 整欄設為純文字，避免「1-1」「2026-11-19」被試算表自動轉成日期。
    sh.getRange(1, 1, sh.getMaxRows(), cols).setNumberFormat("@");
    sh.getRange(1, 1, 1, cols).setValues([SCHEMAS[name]]).setFontWeight("bold");
    sh.setFrozenRows(1);
    if (name === "Settings") {
      writeAll("Settings", Object.keys(DEFAULT_SETTINGS).map(function (k) {
        return { key: k, value: DEFAULT_SETTINGS[k] };
      }));
    }
  });
}

function sheet(name) {
  return ss().getSheetByName(name);
}

function cellStr(v) {
  if (v === null || v === undefined) return "";
  if (Object.prototype.toString.call(v) === "[object Date]") return Utilities.formatDate(v, TZ, "yyyy-MM-dd");
  return String(v);
}

/** 讀整個分頁為物件陣列；每列帶 _row（試算表列號，從 2 開始）。 */
function readAll(name) {
  var sh = sheet(name);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var cols = SCHEMAS[name];
  var values = sh.getRange(2, 1, last - 1, cols.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (row.join("") === "") continue;
    var obj = { _row: i + 2 };
    for (var j = 0; j < cols.length; j++) obj[cols[j]] = cellStr(row[j]);
    out.push(obj);
  }
  return out;
}

function toRow(name, obj) {
  return SCHEMAS[name].map(function (c) {
    var v = obj[c];
    return v === null || v === undefined ? "" : String(v);
  });
}

function appendRows(name, objs) {
  if (!objs.length) return;
  var sh = sheet(name);
  var range = sh.getRange(sh.getLastRow() + 1, 1, objs.length, SCHEMAS[name].length);
  range.setNumberFormat("@");
  range.setValues(objs.map(function (o) { return toRow(name, o); }));
}

function updateRow(name, obj) {
  sheet(name).getRange(obj._row, 1, 1, SCHEMAS[name].length).setValues([toRow(name, obj)]);
}

/** 以 objs 取代整個分頁內容（保留表頭）。 */
function writeAll(name, objs) {
  var sh = sheet(name);
  var cols = SCHEMAS[name].length;
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, cols).clearContent();
  if (objs.length) {
    var range = sh.getRange(2, 1, objs.length, cols);
    range.setNumberFormat("@");
    range.setValues(objs.map(function (o) { return toRow(name, o); }));
  }
}

function logChange(user, action, detail) {
  appendRows("ChangeLog", [{ at: nowIso(), userName: user ? user.name : "", action: action, detail: detail || "" }]);
}

// ---------------------------------------------------------------- 工具

function nowIso() {
  return new Date().toISOString();
}

function newId() {
  return Utilities.getUuid();
}

function hashPassword(password, salt) {
  var data = salt + "|" + password;
  var bytes = null;
  for (var i = 0; i < HASH_ROUNDS; i++) {
    bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes ? Utilities.base64Encode(bytes) + data : data, Utilities.Charset.UTF_8);
  }
  return Utilities.base64Encode(bytes);
}

function fail(msg, code) {
  var e = new Error(msg);
  if (code) e.code = code;
  return e;
}

function requireStr(v, label) {
  var s = String(v === undefined || v === null ? "" : v).trim();
  if (!s) throw fail("請填寫" + label);
  return s;
}

function checkPassword(pw) {
  if (String(pw || "").length < 6) throw fail("密碼至少需要 6 個字元");
}

function isDateStr(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s));
}

function splitList(s) {
  return String(s || "").split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean);
}

function publicUser(u) {
  return { id: u.id, username: u.username, name: u.name, title: u.title, role: u.role, active: u.active === "1" };
}

function getSettings() {
  var out = {};
  Object.keys(DEFAULT_SETTINGS).forEach(function (k) { out[k] = DEFAULT_SETTINGS[k]; });
  readAll("Settings").forEach(function (r) { out[r.key] = r.value; });
  return out;
}

function getClasses() {
  return readAll("Classes")
    .map(function (c) {
      return { key: c.key, name: c.name, homeroom: c.homeroom, teacher: c.teacher, subject: c.subject, sort: Number(c.sort) || 0 };
    })
    .sort(function (a, b) { return a.sort - b.sort; });
}

// ---------------------------------------------------------------- 驗證

function authenticate(token) {
  if (!token) throw fail("請先登入", "AUTH");
  var cache = CacheService.getScriptCache();
  var cached = cache.get("s:" + token);
  var userId = null;
  if (cached) {
    userId = cached;
  } else {
    var now = nowIso();
    readAll("Sessions").forEach(function (s) {
      if (s.token === token && s.expiresAt > now) userId = s.userId;
    });
    if (userId) cache.put("s:" + token, userId, 600);
  }
  if (!userId) throw fail("登入已過期，請重新登入", "AUTH");
  var user = null;
  readAll("Users").forEach(function (u) { if (u.id === userId) user = u; });
  if (!user || user.active !== "1") {
    cache.remove("s:" + token);
    throw fail("此帳號已停用，請洽管理員", "AUTH");
  }
  return user;
}

function createSession(userId) {
  var token = newId().replace(/-/g, "") + newId().replace(/-/g, "");
  var now = nowIso();
  var keep = readAll("Sessions").filter(function (s) { return s.expiresAt > now; });
  keep.push({ token: token, userId: userId, expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString() });
  writeAll("Sessions", keep);
  return token;
}

function apiBootstrap() {
  var s = getSettings();
  return { needsSetup: readAll("Users").length === 0, schoolName: s.schoolName };
}

function apiSetupAdmin(p) {
  if (readAll("Users").length > 0) throw fail("系統已設定過管理員，請直接登入");
  var username = requireStr(p.username, "帳號");
  var name = requireStr(p.name, "姓名");
  checkPassword(p.password);
  var salt = newId();
  var user = {
    id: newId(), username: username, name: name, title: String(p.title || "").trim(), role: "admin", active: "1",
    salt: salt, hash: hashPassword(p.password, salt), createdAt: nowIso(), updatedAt: nowIso(),
  };
  appendRows("Users", [user]);
  logChange(user, "建立管理員", username);
  return { token: createSession(user.id), user: publicUser(user) };
}

function apiLogin(p) {
  var username = requireStr(p.username, "帳號");
  var cache = CacheService.getScriptCache();
  var failKey = "f:" + username.toLowerCase();
  var fails = Number(cache.get(failKey) || 0);
  if (fails >= 5) throw fail("密碼錯誤次數過多，請 5 分鐘後再試");
  var user = null;
  readAll("Users").forEach(function (u) { if (u.username.toLowerCase() === username.toLowerCase()) user = u; });
  if (!user || hashPassword(String(p.password || ""), user.salt) !== user.hash) {
    cache.put(failKey, String(fails + 1), 300);
    throw fail("帳號或密碼錯誤");
  }
  if (user.active !== "1") throw fail("此帳號已停用，請洽管理員");
  cache.remove(failKey);
  return { token: createSession(user.id), user: publicUser(user) };
}

function apiLogout(p, user, token) {
  CacheService.getScriptCache().remove("s:" + token);
  writeAll("Sessions", readAll("Sessions").filter(function (s) { return s.token !== token; }));
  return true;
}

function apiChangePassword(p, user) {
  if (hashPassword(String(p.oldPassword || ""), user.salt) !== user.hash) throw fail("目前密碼不正確");
  checkPassword(p.newPassword);
  user.salt = newId();
  user.hash = hashPassword(p.newPassword, user.salt);
  user.updatedAt = nowIso();
  updateRow("Users", user);
  logChange(user, "變更密碼", user.username);
  return true;
}

// ---------------------------------------------------------------- 主要資料

function apiInit(p, user) {
  return {
    user: publicUser(user),
    settings: getSettings(),
    classes: getClasses(),
    // 只給前端需要的欄位（姓名、職稱），值班表與報表要用。
    users: readAll("Users").map(publicUser).map(function (u) { return { id: u.id, name: u.name, title: u.title, active: u.active }; }),
    timetable: readAll("Timetable").map(function (t) {
      return [Number(t.weekday), Number(t.period), Number(t.grade), Number(t.classNo), t.teacher, t.subject];
    }),
  };
}

function publicRecord(r) {
  var o = {};
  SCHEMAS.Records.forEach(function (c) { o[c] = r[c]; });
  o.period = Number(r.period);
  o.weekday = Number(r.weekday);
  return o;
}

function apiGetDay(p) {
  if (!isDateStr(p.date)) throw fail("日期格式錯誤");
  return readAll("Records").filter(function (r) { return r.date === p.date; }).map(publicRecord);
}

function apiListRecords(p, user) {
  var from = p.from, to = p.to;
  if (!isDateStr(from) || !isDateStr(to)) throw fail("日期格式錯誤");
  var userId = user.role === "admin" ? (p.userId || "") : user.id;
  return readAll("Records")
    .filter(function (r) { return r.date >= from && r.date <= to && (!userId || r.userId === userId); })
    .map(publicRecord)
    .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.period - b.period; });
}

/**
 * 新增或更新多筆巡堂紀錄。
 * 有 id → 更新該筆；沒有 id → 依（日期、節次、班級、巡堂人員）找既有紀錄，有就更新、沒有就新增。
 * 班級名稱、級任會從班級設定帶入並存成快照，之後改班級設定不影響舊紀錄。
 */
function apiSaveRecords(p, user) {
  var items = p.records || [];
  if (!items.length) return [];
  var allowed = {};
  splitList(getSettings().checkItems).forEach(function (x) { allowed[x] = true; });
  var classes = {};
  getClasses().forEach(function (c) { classes[c.key] = c; });
  var all = readAll("Records");
  var byId = {}, byKey = {};
  all.forEach(function (r) {
    byId[r.id] = r;
    byKey[[r.date, r.period, r.classKey, r.userId].join("|")] = r;
  });
  var now = nowIso();
  var toAppend = [], saved = [];
  items.forEach(function (it) {
    if (!isDateStr(it.date)) throw fail("日期格式錯誤");
    var period = Number(it.period);
    if (!(period >= 1 && period <= 10)) throw fail("節次錯誤");
    var existing = it.id ? byId[it.id] : null;
    if (it.id && !existing) throw fail("找不到要修改的紀錄（可能已被刪除），請重新整理");
    if (existing && user.role !== "admin" && existing.userId !== user.id) throw fail("只能修改自己的紀錄");
    var cls = classes[it.classKey];
    if (!cls && !existing) throw fail("找不到班級：" + it.classKey);
    var ownerId = existing ? existing.userId : user.id;
    var ownerName = existing ? existing.userName : user.name;
    if (!existing) existing = byKey[[it.date, period, it.classKey, ownerId].join("|")] || null;
    var checked = (it.items || []).filter(function (x) { return allowed[x]; });
    var note = String(it.note || "").trim();
    if (!checked.length && !note) throw fail("請至少勾選一個項目或填寫狀況說明");
    var rec = {
      id: existing ? existing.id : newId(),
      date: it.date, weekday: new Date(it.date + "T00:00:00Z").getUTCDay(), period: period,
      classKey: it.classKey,
      className: cls ? cls.name : existing.className,
      homeroom: cls ? cls.homeroom : existing.homeroom,
      subject: String(it.subject || "").trim(), teacher: String(it.teacher || "").trim(),
      items: checked.join(","), note: note,
      userId: ownerId, userName: ownerName,
      createdAt: existing ? existing.createdAt : now, updatedAt: now,
    };
    if (existing) {
      rec._row = existing._row;
      updateRow("Records", rec);
    } else {
      toAppend.push(rec);
      byKey[[rec.date, period, rec.classKey, ownerId].join("|")] = rec;
    }
    saved.push(rec);
  });
  appendRows("Records", toAppend);
  return saved.map(publicRecord);
}

function apiDeleteRecord(p, user) {
  var target = null;
  readAll("Records").forEach(function (r) { if (r.id === p.id) target = r; });
  if (!target) throw fail("找不到這筆紀錄，可能已被刪除");
  if (user.role !== "admin" && target.userId !== user.id) throw fail("只能刪除自己的紀錄");
  sheet("Records").deleteRow(target._row);
  logChange(user, "刪除紀錄", [target.date, "第" + target.period + "節", target.className, target.userName, target.items, target.note].join(" "));
  return true;
}

// ---------------------------------------------------------------- 管理

function apiListUsers() {
  return readAll("Users").map(publicUser);
}

function apiSaveUser(p, admin) {
  var users = readAll("Users");
  var username = requireStr(p.username, "帳號");
  var name = requireStr(p.name, "姓名");
  var role = p.role === "admin" ? "admin" : "patrol";
  users.forEach(function (u) {
    if (u.id !== p.id && u.username.toLowerCase() === username.toLowerCase()) throw fail("帳號「" + username + "」已經有人使用");
  });
  var now = nowIso();
  if (p.id) {
    var u = null;
    users.forEach(function (x) { if (x.id === p.id) u = x; });
    if (!u) throw fail("找不到此帳號");
    var active = p.active === false ? "0" : "1";
    if (u.id === admin.id && (role !== "admin" || active !== "1")) throw fail("不能停用自己或取消自己的管理員權限");
    u.username = username; u.name = name; u.title = String(p.title || "").trim(); u.role = role; u.active = active;
    if (p.password) {
      checkPassword(p.password);
      u.salt = newId();
      u.hash = hashPassword(p.password, u.salt);
    }
    u.updatedAt = now;
    updateRow("Users", u);
    logChange(admin, "修改帳號", username + (p.password ? "（重設密碼）" : ""));
    return publicUser(u);
  }
  checkPassword(p.password);
  var salt = newId();
  var nu = {
    id: newId(), username: username, name: name, title: String(p.title || "").trim(), role: role, active: "1",
    salt: salt, hash: hashPassword(p.password, salt), createdAt: now, updatedAt: now,
  };
  appendRows("Users", [nu]);
  logChange(admin, "新增帳號", username);
  return publicUser(nu);
}

function apiSaveSettings(p, admin) {
  var cur = getSettings();
  Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
    if (p[k] !== undefined) cur[k] = typeof p[k] === "string" ? p[k] : JSON.stringify(p[k]);
  });
  if (!splitList(cur.checkItems).length) throw fail("巡堂項目至少需要一個");
  writeAll("Settings", Object.keys(cur).map(function (k) { return { key: k, value: cur[k] }; }));
  logChange(admin, "修改設定", Object.keys(p).join(","));
  return cur;
}

function normalizeClasses(list) {
  var seen = {};
  return (list || []).map(function (c, i) {
    var key = requireStr(c.key, "班級代號");
    if (seen[key]) throw fail("班級代號重複：" + key);
    seen[key] = true;
    return {
      key: key, name: requireStr(c.name, "班級名稱"), homeroom: String(c.homeroom || "").trim(),
      teacher: String(c.teacher || "").trim(), subject: String(c.subject || "").trim(), sort: i + 1,
    };
  });
}

function apiSaveClasses(p, admin) {
  var rows = normalizeClasses(p.classes);
  writeAll("Classes", rows);
  logChange(admin, "修改班級設定", rows.length + " 個班級");
  return getClasses();
}

/** 匯入課表：取代整份課表，並同時更新班級清單（前端依課表推算好班名與級任）。 */
function apiImportTimetable(p, admin) {
  var rows = (p.rows || []).map(function (r) {
    var o = { weekday: Number(r[0]), period: Number(r[1]), grade: Number(r[2]), classNo: Number(r[3]), teacher: String(r[4] || ""), subject: String(r[5] || "") };
    if (!(o.weekday >= 1 && o.weekday <= 5) || !(o.period >= 1 && o.period <= 10) || !(o.grade >= 1) || !(o.classNo >= 1)) {
      throw fail("課表資料有誤：" + JSON.stringify(r));
    }
    return o;
  });
  if (!rows.length) throw fail("課表沒有任何資料");
  var classes = normalizeClasses(p.classes);
  writeAll("Timetable", rows);
  writeAll("Classes", classes);
  logChange(admin, "匯入課表", rows.length + " 筆，" + classes.length + " 個班級");
  return { rows: rows.length, classes: getClasses() };
}
