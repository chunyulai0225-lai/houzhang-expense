// 後端 API 測試：node patrol-system/tests/api.test.js
const assert = require("assert");
const { createGas } = require("./gasMock");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("✓", name);
}

const gas = createGas();
const ok = (res) => { assert.ok(res.ok, res.error); return res.data; };

let adminToken, patrolToken, patrolId;

test("首次使用需要建立管理員", () => {
  assert.strictEqual(ok(gas.call("bootstrap")).needsSetup, true);
  const r = ok(gas.call("setupAdmin", { username: "admin", name: "王組長", title: "教學組長", password: "secret1" }));
  adminToken = r.token;
  assert.strictEqual(r.user.role, "admin");
  assert.strictEqual(ok(gas.call("bootstrap")).needsSetup, false);
  assert.strictEqual(gas.call("setupAdmin", { username: "x", name: "x", password: "secret1" }).ok, false);
});

test("登入：密碼錯誤被拒，正確可登入", () => {
  assert.strictEqual(gas.call("login", { username: "admin", password: "wrong!" }).ok, false);
  assert.ok(ok(gas.call("login", { username: "ADMIN", password: "secret1" })).token);
});

test("未登入呼叫回傳 AUTH", () => {
  const r = gas.call("init", {}, "bad-token");
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.code, "AUTH");
});

test("管理員新增巡堂人員；帳號不可重複；巡堂人員不能管理", () => {
  const u = ok(gas.call("saveUser", { username: "t01", name: "李主任", title: "教務主任", role: "patrol", password: "pass123" }, adminToken));
  patrolId = u.id;
  assert.strictEqual(gas.call("saveUser", { username: "T01", name: "x", password: "pass123" }, adminToken).ok, false);
  patrolToken = ok(gas.call("login", { username: "t01", password: "pass123" })).token;
  assert.strictEqual(gas.call("listUsers", {}, patrolToken).ok, false);
  assert.strictEqual(gas.call("importTimetable", { rows: [[1, 1, 1, 1, "a", "b"]] }, patrolToken).ok, false);
});

const CLASSES = [
  { key: "1-1", name: "一甲", homeroom: "陳老師" },
  { key: "1-2", name: "一乙", homeroom: "林老師" },
  { key: "x-a", name: "培力班A", homeroom: "張老師", subject: "數學" },
];

test("匯入課表與班級並由 init 取回；預設設定存在", () => {
  const r = ok(gas.call("importTimetable", { rows: [[4, 3, 1, 1, "陳老師", "國語"], [4, 3, 1, 2, "林老師", "數學"]], classes: CLASSES }, adminToken));
  assert.strictEqual(r.classes.length, 3);
  const d = ok(gas.call("init", {}, patrolToken));
  assert.deepStrictEqual(d.timetable[0], [4, 3, 1, 1, "陳老師", "國語"]);
  assert.strictEqual(d.classes[2].name, "培力班A");
  assert.strictEqual(d.settings.checkItems, "正常,坐著上課,與課表不符");
  assert.strictEqual(JSON.parse(d.settings.dutyTitles)[2], "總務主任");
});

test("新增紀錄會帶入班名與級任；同日同節同班再存會更新而不重複", () => {
  const base = { date: "2026-11-19", period: 3, classKey: "1-1", subject: "國語", teacher: "陳老師", items: ["正常"] };
  const [r1] = ok(gas.call("saveRecords", { records: [base] }, patrolToken));
  assert.strictEqual(r1.weekday, 4);
  assert.strictEqual(r1.className, "一甲");
  assert.strictEqual(r1.homeroom, "陳老師");
  const [r2] = ok(gas.call("saveRecords", { records: [{ ...base, items: ["坐著上課"], note: "老師坐著講課" }] }, patrolToken));
  assert.strictEqual(r1.id, r2.id);
  const day = ok(gas.call("getDay", { date: "2026-11-19" }, patrolToken));
  assert.strictEqual(day.length, 1);
  assert.strictEqual(day[0].items, "坐著上課");
  assert.strictEqual(day[0].userName, "李主任");
});

test("不在設定中的項目會被濾掉；沒勾也沒說明會被拒；不存在的班級被拒", () => {
  const [r] = ok(gas.call("saveRecords", { records: [{ date: "2026-11-19", period: 3, classKey: "1-2", items: ["正常", "亂寫"] }] }, patrolToken));
  assert.strictEqual(r.items, "正常");
  assert.strictEqual(gas.call("saveRecords", { records: [{ date: "2026-11-19", period: 3, classKey: "x-a", items: [] }] }, patrolToken).ok, false);
  ok(gas.call("saveRecords", { records: [{ date: "2026-11-19", period: 3, classKey: "x-a", items: [], note: "教室無人" }] }, patrolToken));
  assert.strictEqual(gas.call("saveRecords", { records: [{ date: "2026-11-19", period: 3, classKey: "9-9", items: ["正常"] }] }, patrolToken).ok, false);
});

test("改班級設定不影響舊紀錄的班名與級任", () => {
  ok(gas.call("saveClasses", { classes: CLASSES.map((c) => (c.key === "1-1" ? { ...c, homeroom: "新導師" } : c)) }, adminToken));
  const day = ok(gas.call("getDay", { date: "2026-11-19" }, adminToken));
  assert.strictEqual(day.find((r) => r.classKey === "1-1").homeroom, "陳老師");
  assert.strictEqual(gas.call("saveClasses", { classes: [CLASSES[0], CLASSES[0]] }, adminToken).ok, false);
});

test("巡堂人員只看得到、改得到自己的紀錄；管理員可看全部", () => {
  ok(gas.call("saveRecords", { records: [{ date: "2026-11-20", period: 1, classKey: "1-1", items: ["正常"] }] }, adminToken));
  const mine = ok(gas.call("listRecords", { from: "2026-11-01", to: "2026-11-31" }, patrolToken));
  assert.ok(mine.every((r) => r.userId === patrolId));
  const all = ok(gas.call("listRecords", { from: "2026-11-01", to: "2026-11-31" }, adminToken));
  assert.strictEqual(all.length, 4);
  const adminRec = all.find((r) => r.userName === "王組長");
  assert.strictEqual(gas.call("deleteRecord", { id: adminRec.id }, patrolToken).ok, false);
  assert.strictEqual(gas.call("saveRecords", { records: [{ ...adminRec, items: ["坐著上課"] }] }, patrolToken).ok, false);
  // 管理員修改別人的紀錄，紀錄仍屬於原巡堂人員
  const pRec = all.find((r) => r.userId === patrolId && r.classKey === "1-1");
  const [edited] = ok(gas.call("saveRecords", { records: [{ ...pRec, items: ["與課表不符"], note: "改上數學" }] }, adminToken));
  assert.strictEqual(edited.userId, patrolId);
  const filtered = ok(gas.call("listRecords", { from: "2026-11-01", to: "2026-11-31", userId: patrolId }, adminToken));
  assert.strictEqual(filtered.length, 3);
});

test("刪除紀錄", () => {
  const all = ok(gas.call("listRecords", { from: "2026-11-01", to: "2026-11-31" }, adminToken));
  ok(gas.call("deleteRecord", { id: all[0].id }, adminToken));
  assert.strictEqual(ok(gas.call("listRecords", { from: "2026-11-01", to: "2026-11-31" }, adminToken)).length, 3);
});

test("設定可修改；巡堂項目不可為空", () => {
  const s = ok(gas.call("saveSettings", { reportNotes: "第一點\n第二點", duty: JSON.stringify({ 1: patrolId }) }, adminToken));
  assert.strictEqual(s.reportNotes, "第一點\n第二點");
  assert.strictEqual(JSON.parse(ok(gas.call("init", {}, patrolToken)).settings.duty)[1], patrolId);
  assert.strictEqual(gas.call("saveSettings", { checkItems: " , " }, adminToken).ok, false);
});

test("停用帳號後無法使用；重設密碼生效；變更密碼", () => {
  ok(gas.call("saveUser", { id: patrolId, username: "t01", name: "李主任", role: "patrol", active: false }, adminToken));
  // 快取中的 session 仍會在讀取使用者時被擋下
  assert.strictEqual(gas.call("init", {}, patrolToken).code, "AUTH");
  assert.strictEqual(gas.call("login", { username: "t01", password: "pass123" }).ok, false);
  ok(gas.call("saveUser", { id: patrolId, username: "t01", name: "李主任", role: "patrol", active: true, password: "newpass1" }, adminToken));
  const t = ok(gas.call("login", { username: "t01", password: "newpass1" })).token;
  assert.strictEqual(gas.call("changePassword", { oldPassword: "nope", newPassword: "abcdef" }, t).ok, false);
  ok(gas.call("changePassword", { oldPassword: "newpass1", newPassword: "abcdef" }, t));
  ok(gas.call("login", { username: "t01", password: "abcdef" }));
});

test("管理員不能停用自己", () => {
  const me = ok(gas.call("init", {}, adminToken)).user;
  assert.strictEqual(gas.call("saveUser", { id: me.id, username: "admin", name: "王組長", role: "admin", active: false }, adminToken).ok, false);
});

test("登出後 token 失效", () => {
  const t = ok(gas.call("login", { username: "admin", password: "secret1" })).token;
  ok(gas.call("logout", {}, t));
  assert.strictEqual(gas.call("init", {}, t).code, "AUTH");
});

test("連續輸錯 5 次密碼會暫時鎖定", () => {
  for (let i = 0; i < 5; i++) gas.call("login", { username: "admin", password: "bad" });
  const r = gas.call("login", { username: "admin", password: "secret1" });
  assert.strictEqual(r.ok, false);
  assert.match(r.error, /過多/);
});

test("不合法的請求內容", () => {
  assert.strictEqual(JSON.parse(gas.raw("not json")).ok, false);
  assert.strictEqual(gas.call("nope", {}).ok, false);
});

console.log(`\n全部 ${passed} 項測試通過`);
